/**
 * Servidor de EMPAM a domicilio.
 * - Recibe informes solo de equipos vinculados.
 * - Guarda cada informe en PDF en la carpeta "Empam" y lo borra en forma definitiva a las 48 horas.
 * - Conserva solo nombre, RUT y teléfono en "Registro EMPAM".
 * - Avisa por correo cada vez que borra.
 * Permiso de Drive: solo los archivos creados por este servidor.
 *
 * Instalación: ejecuta "instalar". Luego Implementar > Nueva implementación > Aplicación web,
 * ejecutar como "Yo", acceso "Cualquier persona". Nada se entrega sin un equipo vinculado.
 */
var CARPETA = 'Empam';
var REGISTRO = 'Registro EMPAM';
var HORAS = 48;
var MAX_EQUIPOS = 5;

function instalar() {
  props_().setProperty('correo', Session.getEffectiveUser().getEmail());
  carpeta_();
  registro_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'borrarVencidos') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('borrarVencidos').timeBased().everyMinutes(30).create();
  nuevoCodigo();
}

/** Crea un código de un solo uso, válido por 60 minutos, para vincular un equipo. */
function nuevoCodigo() {
  var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()), c = '';
  for (var i = 0; i < 10; i++) c += abc.charAt((bytes[i] + 256) % 256 % abc.length);
  props_().setProperty('codigo', JSON.stringify({ h: hash_(c), v: Date.now() + 3600000, i: 0 }));
  Logger.log('Código para vincular tu equipo: ' + c + '  (sirve una vez y vence en 60 minutos)');
}

/** Desvincula todos los equipos. Úsala si pierdes el celular. */
function desvincularEquipos() { props_().deleteProperty('equipos'); Logger.log('Listo: ningún equipo puede enviar informes hasta vincularlo de nuevo.'); }

function doGet() { return ContentService.createTextOutput('Servidor EMPAM activo. Esta dirección no entrega datos.'); }

function doPost(e) {
  try {
    var txt = e && e.postData && e.postData.contents || '';
    if (!txt || txt.length > 200000) return json_({ ok: false, error: 'Solicitud no válida' });
    var p = JSON.parse(txt);
    if (p.accion === 'vincular') return json_(vincular_(p));
    if (!equipoValido_(p.token)) return json_({ ok: false, error: 'Equipo no vinculado', vincular: true });
    if (p.accion === 'enviar') return json_(recibir_(p.informe));
    if (p.accion === 'estado') return json_({ ok: true, pendientes: cola_().length });
    return json_({ ok: false, error: 'Acción desconocida' });
  } catch (err) {
    console.error(err && err.message);
    return json_({ ok: false, error: 'El servidor no pudo completar la solicitud' });
  }
}

function vincular_(p) {
  return conCandado_(function () {
    var c = JSON.parse(props_().getProperty('codigo') || 'null');
    if (!c || Date.now() > c.v || c.i >= 5) return { ok: false, error: 'El código venció. Ejecuta nuevoCodigo y prueba otra vez' };
    if (hash_(String(p.codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '')) !== c.h) { c.i++; props_().setProperty('codigo', JSON.stringify(c)); return { ok: false, error: 'Código incorrecto' }; }
    var eq = JSON.parse(props_().getProperty('equipos') || '[]');
    if (eq.length >= MAX_EQUIPOS) return { ok: false, error: 'Ya hay ' + MAX_EQUIPOS + ' equipos vinculados. Ejecuta desvincularEquipos' };
    var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    eq.push({ h: hash_(token), t: Date.now() });
    props_().setProperty('equipos', JSON.stringify(eq));
    props_().deleteProperty('codigo');
    return { ok: true, token: token };
  });
}

function equipoValido_(token) {
  if (typeof token !== 'string' || token.length !== 64) return false;
  var h = hash_(token);
  return JSON.parse(props_().getProperty('equipos') || '[]').some(function (x) { return x.h === h; });
}

function recibir_(r) {
  if (!r || !/^[a-z0-9-]{16,40}$/i.test(r.id || '') || !r.nombre || !r.rut || !r.telefono || !Array.isArray(r.secciones)) return { ok: false, error: 'El informe está incompleto' };
  return conCandado_(function () {
    var previo = props_().getProperty('inf_' + r.id);
    if (previo) return { ok: true, repetido: true, borrarEn: JSON.parse(previo).b };
    var nombre = 'EMPAM ' + Utilities.formatDate(new Date(), 'America/Santiago', 'yyyy-MM-dd HHmm') + ' ' + String(r.nombre).slice(0, 80);
    var pdf = Utilities.newBlob(html_(r), 'text/html', nombre + '.html').getAs('application/pdf').setName(nombre + '.pdf');
    var archivo = Drive.Files.create({ name: nombre + '.pdf', mimeType: 'application/pdf', parents: [carpeta_()] }, pdf, { fields: 'id' });
    var borrarEn = Date.now() + HORAS * 3600000;
    try {
      props_().setProperty('inf_' + r.id, JSON.stringify({ f: archivo.id, b: borrarEn }));
      anotar_(r);
    } catch (err) {
      Drive.Files.remove(archivo.id);
      props_().deleteProperty('inf_' + r.id);
      throw err;
    }
    return { ok: true, borrarEn: borrarEn };
  });
}

/** Se ejecuta sola cada 30 minutos. */
function borrarVencidos() {
  var borrados = 0, fallas = 0, ahora = Date.now();
  conCandado_(function () {
    cola_().forEach(function (x) {
      if (x.b > ahora) return;
      try { Drive.Files.remove(x.f); }
      catch (err) { if (!/not found|no se encontr|404/i.test(String(err && err.message))) { fallas++; return; } }
      props_().deleteProperty(x.k);
      borrados++;
    });
  });
  if (borrados) correo_('EMPAM: ' + (borrados === 1 ? 'se borró 1 informe' : 'se borraron ' + borrados + ' informes'),
    'Se cumplieron 48 horas y ' + (borrados === 1 ? 'se borró 1 informe' : 'se borraron ' + borrados + ' informes') + ' de la carpeta Empam, en forma definitiva.\n\nSe conservan solo nombre, RUT y teléfono en "' + REGISTRO + '".\nInformes que siguen guardados: ' + cola_().length + '.');
  if (fallas) {
    var ult = Number(props_().getProperty('avisoFalla') || 0);
    if (ahora - ult > 12 * 3600000) { props_().setProperty('avisoFalla', String(ahora)); correo_('EMPAM: no se pudieron borrar ' + fallas + ' informes', 'Pasaron las 48 horas y Drive no permitió borrar ' + fallas + ' informes. El servidor lo intentará otra vez cada 30 minutos. Revisa la carpeta Empam.'); }
  }
  return { borrados: borrados, fallas: fallas };
}

/* ---------- internas ---------- */
function props_() { return PropertiesService.getScriptProperties(); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function hash_(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))); }
function correo_(asunto, texto) { MailApp.sendEmail(props_().getProperty('correo'), asunto, texto); }
function conCandado_(fn) { var l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }
function cola_() { var t = props_().getProperties(); return Object.keys(t).filter(function (k) { return k.indexOf('inf_') === 0; }).map(function (k) { var v = JSON.parse(t[k]); return { k: k, f: v.f, b: v.b }; }); }

function vigente_(id) { try { return Drive.Files.get(id, { fields: 'id,trashed' }).trashed ? null : id; } catch (e) { return null; } }
function carpeta_() {
  var id = props_().getProperty('carpeta');
  if (id && vigente_(id)) return id;
  id = Drive.Files.create({ name: CARPETA, mimeType: 'application/vnd.google-apps.folder' }, null, { fields: 'id' }).id;
  props_().setProperty('carpeta', id);
  return id;
}
function registro_() {
  var id = props_().getProperty('registro');
  if (id && vigente_(id)) return id;
  id = Drive.Files.create({ name: REGISTRO, mimeType: 'application/vnd.google-apps.spreadsheet', parents: [carpeta_()] }, null, { fields: 'id' }).id;
  props_().setProperty('registro', id);
  Sheets.Spreadsheets.Values.append({ values: [['Nombre', 'RUT', 'Teléfono']] }, id, 'A1', { valueInputOption: 'RAW' });
  return id;
}
function anotar_(r) {
  var id = registro_(), fila = [[String(r.nombre), String(r.rut), String(r.telefono)]];
  var filas = Sheets.Spreadsheets.Values.get(id, 'A1:C').values || [];
  for (var i = 1; i < filas.length; i++) if (filas[i][1] === fila[0][1]) { Sheets.Spreadsheets.Values.update({ values: fila }, id, 'A' + (i + 1) + ':C' + (i + 1), { valueInputOption: 'RAW' }); return; }
  Sheets.Spreadsheets.Values.append({ values: fila }, id, 'A1', { valueInputOption: 'RAW', insertDataOption: 'INSERT_ROWS' });
}
function esc_(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '<br>'); }
function html_(r) {
  var h = '<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:11pt;color:#1b2a33}h1{font-size:17pt;margin:0}h2{font-size:12pt;margin:14pt 0 4pt;border-bottom:1pt solid #0b5563;color:#0b5563}table{width:100%;border-collapse:collapse}td{padding:3pt 4pt;border-bottom:.5pt solid #d5dde0;vertical-align:top}td.a{width:46%;color:#44545c}.r{font-size:14pt;font-weight:bold;margin:8pt 0}.p{color:#44545c;font-size:10pt}</style></head><body>';
  h += '<h1>Examen de Medicina Preventiva del Adulto Mayor</h1><div class="p">EMPAM a domicilio. CESFAM Dr. Félix de Amesti, Macul. ' + esc_(r.fecha) + '</div>';
  h += '<div class="r">' + esc_(r.clasificacion) + '</div><div>' + esc_(r.nombre) + ' | RUT ' + esc_(r.rut) + ' | Tel. ' + esc_(r.telefono) + '</div>';
  r.secciones.slice(0, 40).forEach(function (s) { h += '<h2>' + esc_(s.t) + '</h2><table>' + (s.f || []).slice(0, 80).map(function (x) { return '<tr><td class="a">' + esc_(x[0]) + '</td><td>' + esc_(x[1]) + '</td></tr>'; }).join('') + '</table>'; });
  return h + '<p style="margin-top:28pt">Profesional: ' + esc_(r.profesional) + '</p><p class="p">Copia temporal: se borra a las 48 horas. El registro oficial es la ficha clínica (RAYEN).</p></body></html>';
}
