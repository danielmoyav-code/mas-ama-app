/* Pauta EMPAM y cálculos. Solo datos y funciones puras: se prueba con node test/pauta.test.js
   Fuente: Manual de Aplicación del Examen de Medicina Preventiva del Adulto Mayor, MINSAL. */
(function (g) {
'use strict';
const SN = [['si', 'Sí'], ['no', 'No']];
const AYUDA = [[0, 'Incapaz'], [3, 'Con alguna ayuda'], [6, 'Sin ayuda']];
const FREC = [[0, 'Casi todo el tiempo'], [2, 'Bastante seguido'], [7, 'Casi nunca'], [9, 'Nunca']];
const AF = [[0, 'Nunca'], [1, 'Menos de una vez al mes'], [2, 'Mensualmente'], [3, 'Semanalmente'], [4, 'A diario o casi a diario']];
const A3 = [[0, 'No'], [2, 'Sí, pero no en el último año'], [4, 'Sí, en el último año']];
const PF = [[0, 'Es capaz'], [0.1, 'Nunca lo ha hecho, pero podría'], [1, 'Con alguna dificultad, pero puede'], [1.1, 'Nunca lo ha hecho y tendría dificultad'], [2, 'Necesita ayuda'], [3, 'No es capaz']];
const COND = [['silla', 'Usa silla de ruedas'], ['acv', 'Secuela importante de ACV'], ['ceguera', 'Ceguera'], ['psiquica', 'Discapacidad psíquica o demencia'], ['tercero', 'Necesita ayuda de otra persona para ser atendida'], ['ninguna', 'Ninguna']];
const n = v => { if (v === undefined || v === null || v === '') return null; const x = Number(String(v).replace(',', '.')); return Number.isFinite(x) ? x : null; };
const hay = v => Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== '';
const r1 = x => Math.round(x * 10) / 10;

/* ---------- pasos ---------- */
const gds = [['¿Se considera satisfecho de su vida?', 1], ['¿Ha ido abandonando muchas de sus actividades e intereses?', 0], ['¿Se aburre a menudo?', 0], ['¿Siente que su vida está vacía?', 0], ['¿Está de buen ánimo la mayor parte del tiempo?', 1], ['¿Tiene miedo de que le pueda ocurrir algo malo?', 0], ['¿Está contento la mayor parte del tiempo?', 1], ['¿Se siente a menudo desvalido?', 0], ['¿Prefiere quedarse en casa en vez de hacer otras cosas?', 0], ['¿Siente que tiene más problemas con su memoria que la mayoría?', 0], ['¿Piensa que es maravilloso estar vivo?', 1], ['¿Se siente muy inútil como está en este momento?', 0], ['¿Se siente lleno de energías?', 1], ['¿Siente su situación como sin esperanzas?', 0], ['¿Cree que la mayoría está mejor que usted?', 0]];
const pfe = ['Manejar su propio dinero', 'Comprar solo ropa, cosas para la casa y comestibles', 'Calentar agua para café o té y apagar la cocina', 'Preparar una comida', 'Mantenerse al tanto de lo que pasa en la comunidad o el vecindario', 'Poner atención, entender y comentar un programa, diario o revista', 'Recordar compromisos y acontecimientos familiares', 'Manejar sus propios medicamentos', 'Pasear por el vecindario y encontrar el camino de vuelta', 'Saludar a sus amigos adecuadamente', 'Quedarse en casa solo en forma segura'];
const bar = [['Comer', [[10, 'Totalmente independiente'], [5, 'Necesita ayuda para cortar carne, pan, etc.'], [0, 'Dependiente']]], ['Lavarse', [[5, 'Independiente: entra y sale solo del baño'], [0, 'Dependiente']]], ['Vestirse', [[10, 'Independiente'], [5, 'Necesita ayuda'], [0, 'Dependiente']]], ['Arreglarse', [[5, 'Independiente'], [0, 'Dependiente']]], ['Deposiciones (última semana)', [[10, 'Continencia normal'], [5, 'Algún episodio ocasional o necesita ayuda'], [0, 'Incontinencia']]], ['Micción (última semana)', [[10, 'Continencia normal o cuida su sonda'], [5, 'Máximo un episodio diario o ayuda con la sonda'], [0, 'Incontinencia']]], ['Usar el retrete', [[10, 'Independiente'], [5, 'Necesita ayuda, pero se limpia solo'], [0, 'Dependiente']]], ['Trasladarse del sillón a la cama', [[15, 'Independiente'], [10, 'Mínima ayuda o supervisión'], [5, 'Gran ayuda, pero se mantiene sentado solo'], [0, 'Dependiente']]], ['Deambular', [[15, 'Camina solo 50 metros'], [10, 'Ayuda física o supervisión para 50 metros'], [5, 'Independiente en silla de ruedas'], [0, 'Dependiente']]], ['Escalones', [[10, 'Independiente'], [5, 'Ayuda física o supervisión'], [0, 'Dependiente']]]];
const aud = [['¿Con qué frecuencia consume bebidas alcohólicas?', [[0, 'Nunca'], [1, 'Una vez al mes o menos'], [2, '2 a 4 veces al mes'], [3, '2 a 3 veces por semana'], [4, '4 o más veces por semana']]], ['¿Cuántos tragos toma en un día de consumo normal?', [[0, '1 o 2'], [1, '3 o 4'], [2, '5 o 6'], [3, '7 a 9'], [4, '10 o más']]], ['¿Con qué frecuencia toma 6 o más tragos en una ocasión?', AF], ['En el último año, ¿con qué frecuencia no pudo parar de beber una vez que empezó?', AF], ['¿Con qué frecuencia no pudo hacer lo que se esperaba de usted por beber?', AF], ['¿Con qué frecuencia necesitó beber en ayunas para recuperarse?', AF], ['¿Con qué frecuencia tuvo remordimientos o culpa después de beber?', AF], ['¿Con qué frecuencia no recordó lo que pasó la noche anterior por beber?', AF], ['¿Usted u otra persona ha resultado herido porque usted bebió?', A3], ['¿Alguien ha mostrado preocupación por su consumo o le sugirió beber menos?', A3]];
const F = (k, t, l, x) => Object.assign({ k, t, l }, x || {});
const op = (k, l, o, x) => F(k, 'op', l, Object.assign({ o, req: 1 }, x || {}));

const PASOS = {
  ident: { t: 'Identificación', c: [
    F('nombre', 'texto', 'Nombre completo', { req: 1, auto: 'off' }), F('rut', 'rut', 'RUT', { req: 1 }), F('fono', 'tel', 'Teléfono', { req: 1 }),
    F('fnac', 'fecha', 'Fecha de nacimiento', { req: 1 }), op('sexo', 'Sexo', [['F', 'Mujer'], ['M', 'Hombre']]), F('prevision', 'texto', 'Previsión'),
    op('acepta', '¿Acepta el examen y el registro temporal de sus datos?', SN, { ay: 'Explícale que el informe se borra a las 48 horas y que se conservan su nombre, RUT y teléfono.' })] },
  entrevista: { t: 'Mini entrevista', c: [
    F('vive', 'multi', '¿Con quién vive?', { req: 1, o: [['solo', 'Solo o sola'], ['pareja', 'Pareja'], ['hijos', 'Hijos'], ['nietos', 'Nietos'], ['otros', 'Otros familiares'], ['cuidador', 'Cuidador o cuidadora'], ['no_fam', 'No familiares']], sola: ['solo'] }),
    F('hijos', 'num', '¿Cuántos hijos tiene?', { min: 0, max: 25, req: 1, ay: 'Escribe 0 si no tiene.' }),
    op('hijos_contacto', '¿Cada cuánto tiene contacto con ellos?', [['diario', 'Todos los días'], ['semanal', 'Cada semana'], ['mensual', 'Cada mes'], ['casi_nunca', 'Casi nunca o nunca']], { si: d => n(d.hijos) > 0 }),
    F('redes', 'multi', 'Red de apoyo', { req: 1, ay: 'Marca todas las que correspondan.', o: [['familia', 'Familia'], ['amigos', 'Amigos'], ['vecinos', 'Vecinos'], ['org', 'Club, iglesia u organización'], ['ninguna', 'No tiene apoyo']], sola: ['ninguna'] }),
    F('emergencia', 'texto', '¿Quién le ayuda si se enferma?', { ay: 'Nombre o parentesco.' }), F('trabajo', 'texto', '¿En qué trabajó?', { req: 1 }),
    op('trabaja', '¿Trabaja actualmente?', SN), F('escol', 'num', 'Años de escolaridad completos', { min: 0, max: 30, req: 1, ay: 'Solo educación formal y continua. Este dato puntúa en el EFAM A.' }), F('entrevista_obs', 'area', 'Observaciones')] },
  medidas: { t: 'EMP: mediciones', c: [
    F('pas', 'num', 'Presión sistólica (mmHg)', { min: 60, max: 280, req: 1, par: 1, ay: 'Con sus medicamentos habituales.' }), F('pad', 'num', 'Presión diastólica (mmHg)', { min: 30, max: 160, req: 1, par: 1 }),
    F('pulso', 'num', 'Pulso (lpm)', { min: 30, max: 220, req: 1, par: 1 }), op('ritmo', 'Ritmo del pulso', [['regular', 'Regular'], ['irregular', 'Irregular']], { par: 1 }),
    F('peso', 'num', 'Peso (kg)', { min: 25, max: 250, par: 1 }), F('talla', 'num', 'Talla (cm)', { min: 110, max: 210, par: 1 }), F('cintura', 'num', 'Cintura (cm)', { min: 40, max: 200 }),
    op('bajapeso', '¿Bajó más de 5% de su peso en 6 meses sin hacer dieta?', [['si', 'Sí'], ['no', 'No'], ['nose', 'No sabe']])] },
  antec: { t: 'EMP: salud y medicamentos', c: [
    op('hta', '¿Tiene diagnóstico de hipertensión?', SN), op('hta_ctrl', '¿Está en control por hipertensión?', SN, { si: d => d.hta === 'si' }), op('hta_med', '¿Toma los medicamentos indicados para la presión?', SN, { si: d => d.hta === 'si' }),
    op('dm', '¿Tiene diagnóstico de diabetes?', SN), op('dm_ctrl', '¿Está en control por diabetes?', SN, { si: d => d.dm === 'si' }), op('dm_med', '¿Toma los medicamentos indicados para la diabetes?', SN, { si: d => d.dm === 'si' }),
    F('otros_dx', 'area', 'Otros diagnósticos'), F('nmed', 'num', '¿Cuántos medicamentos toma al día?', { min: 0, max: 40, req: 1 }), F('meds', 'area', 'Medicamentos, dosis y horario', { ay: 'Copia los nombres desde las cajas.' }),
    op('sedantes', '¿Usa benzodiacepinas u otros sedantes?', SN), op('vision', '¿Tiene la visión deteriorada?', SN), F('caidas', 'num', '¿Cuántas caídas tuvo en los últimos 12 meses?', { min: 0, max: 99, req: 1 }), op('orina', '¿Ha tenido escapes de orina en el último año?', SN)] },
  habitos: { t: 'EMP: hábitos y prevención', c: [
    op('actividad', '¿Hace ejercicio más de 3 veces por semana y más de 30 minutos cada vez?', SN), op('fuma', '¿Fuma?', SN),
    ...aud.map((a, i) => op('au' + i, a[0], a[1], i ? { si: d => n(d.au0) > 0 } : {})),
    F('glicemia', 'texto', 'Última glicemia (valor y fecha)', { par: 1 }), F('colesterol', 'texto', 'Último colesterol total (valor y fecha)', { par: 1 }), op('examenes', '¿Glicemia, colesterol y VDRL al día este año?', [['si', 'Sí'], ['no', 'No, solicitar'], ['nose', 'Por revisar en ficha']]),
    op('tos', '¿Tos con flema por más de 15 días?', SN), op('vac_inf', 'Vacuna influenza de este año', [['si', 'Al día'], ['no', 'Pendiente'], ['nose', 'Por revisar']]), op('vac_neu', 'Vacuna neumocócica', [['si', 'Al día'], ['no', 'Pendiente'], ['nose', 'Por revisar']]),
    F('mal_riesgo', 'multi', 'Factores de riesgo de maltrato', { req: 1, ay: 'Observa el hogar. Si puedes, pregunta a solas.', o: [['estres', 'Estrés del cuidador'], ['violencia', 'Historia de violencia familiar'], ['dinero', 'Dificultades personales o económicas del cuidador'], ['adiccion', 'Alcoholismo u otra adicción'], ['aislamiento', 'Aislamiento o falta de respiro del cuidador'], ['ninguno', 'Ninguno']], sola: ['ninguno'] }),
    F('mal_indic', 'multi', 'Indicadores de posible abuso o negligencia', { req: 1, o: [['lesiones', 'Lesiones o fracturas sin explicación'], ['ataduras', 'Señales de amarras o golpes'], ['desnut', 'Deshidratación o desnutrición'], ['higiene', 'Higiene muy deficiente'], ['upp', 'Úlceras por presión sin atención'], ['economico', 'Uso de su dinero o bienes sin permiso'], ['ninguno', 'Ninguno']], sola: ['ninguno'] })] },
  aplica: { t: '¿Corresponde aplicar EFAM?', c: [F('cond', 'multi', '¿Observas alguna de estas condiciones?', { req: 1, o: COND, sola: ['ninguna'], ay: 'El manual indica no aplicar EFAM a personas con discapacidad evidente. En ese caso se usa Barthel.' })] },
  barthel: { t: 'Índice de Barthel', c: bar.map((b, i) => op('ba' + i, b[0], b[1], { pts: 1 })) },
  efama1: { t: 'EFAM A: preguntas 1 a 5', c: [
    op('a1', '1. ¿Puede bañarse o ducharse?', AYUDA, { pts: 1, ay: 'Evalúa si es capaz. En zona rural equivale a lavarse solo.' }), op('a2', '2. ¿Es capaz de manejar su propio dinero?', AYUDA, { pts: 1, ay: 'Aunque otra persona cobre su pensión. 3 puntos si le falla la memoria pero planifica el gasto.' }),
    op('a3', '3. ¿Puede tomar sus propios medicamentos?', AYUDA, { pts: 1, ay: '6 puntos si sabe para qué son y respeta dosis y horario.' }), op('a4', '4. ¿Prepara su comida?', AYUDA, { pts: 1, ay: 'Si no cocina porque otro lo hace, pregunta si podría hacerlo. Si podría, son 6 puntos.' }), op('a5', '5. ¿Puede hacer las tareas de la casa?', AYUDA, { pts: 1, ay: 'Si otro las hace, pregunta si podría hacerlas. Si podría, son 6 puntos.' })] },
  mmse: { t: 'EFAM A: 6. Minimental abreviado', c: [
    F('m_or', 'multi', 'Dígame la fecha de hoy', { cero: 1, ay: 'Marca cada respuesta correcta.', o: [['mes', 'Mes'], ['dia', 'Día del mes'], ['ano', 'Año'], ['sem', 'Día de la semana']] }),
    F('m_me', 'multi', 'Repita estas tres palabras: árbol, mesa, avión', { cero: 1, ay: 'Léelas lento, una cada dos segundos. Puntúa solo el primer intento. Luego repítelas hasta 5 veces para que las aprenda.', o: [['arbol', 'Árbol'], ['mesa', 'Mesa'], ['avion', 'Avión']] }), F('m_rep', 'num', 'Número de repeticiones', { min: 0, max: 5 }),
    op('m_nu', 'Le diré unos números: 1, 3, 5, 7, 9. Repítalos al revés', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], { fila: 1, ay: 'Se dice una sola vez. Correcto: 9, 7, 5, 3, 1. Un punto por cada dígito en orden correcto. Ejemplos: 9-8-5-3-1 y 9-5-3-1 son 4; 9-7-4-2-1 son 2.' }),
    F('m_pa', 'multi', 'Tome este papel con la mano derecha, dóblelo por la mitad con ambas manos y colóquelo sobre las piernas', { cero: 1, ay: 'Da la instrucción completa, lento y una sola vez.', o: [['toma', 'Toma con la mano derecha'], ['dobla', 'Dobla por la mitad con ambas manos'], ['pone', 'Coloca sobre las piernas']] }),
    F('m_ev', 'multi', '¿Qué tres palabras le pedí recordar?', { cero: 1, ay: 'No importa el orden.', o: [['arbol', 'Árbol'], ['mesa', 'Mesa'], ['avion', 'Avión']] }),
    op('m_di', 'Copie este dibujo', [[1, 'Correcto'], [0, 'Incorrecto o no responde']], { dibujo: 1, ay: 'Correcto si los círculos no se cruzan más de la mitad.' }), F('m_ok', 'check', 'Terminé de aplicar el Minimental', { req: 1 })] },
  efama2: { t: 'EFAM A: preguntas 7 a 9', c: [
    F('a7info', 'calc', '7. Años de escolaridad', { v: d => hay(d.escol) ? d.escol + ' años: ' + ptsEscolaridad(d.escol) + ' puntos' : 'Falta en la mini entrevista' }),
    op('a8', '8. De pie, con los brazos extendidos al máximo sobre los hombros, tomar un objeto con ambas manos', [[0, 'No lo logra'], [2, 'Presenta dificultad con ambas manos para lograrlo'], [4, 'Lo logra sin dificultad con una mano'], [6, 'Lo logra sin dificultad con ambas manos']], { pts: 1, ay: 'Demuestra tú primero. Pies levemente separados.' }),
    op('a9', '9. De pie, agacharse, tomar un objeto del suelo y levantarse', [[0, 'Le cuesta mucho encuclillarse y no lo logra'], [2, 'Se encuclilla bien, pero tiene dificultad para tomar el objeto y levantarse'], [4, 'Toma el objeto sin dificultad, pero le cuesta levantarse'], [6, 'Se encuclilla, toma el objeto y se levanta sin dificultad']], { pts: 1, ay: 'Demuestra tú primero. Ten una silla o mesa al lado por seguridad.' })] },
  resa: { t: 'Resultado EFAM A', res: 'A', c: [] },
  efamb: { t: 'EFAM B', c: [
    F('b1info', 'calc', '1. Presión arterial', { v: d => { const x = ptsB1(d); return x ? x.txt + ': ' + x.p + ' puntos' : 'Faltan datos del EMP'; } }), F('b2info', 'calc', '2. Diabetes', { v: d => { const x = ptsB2(d); return x ? x.txt + ': ' + x.p + ' puntos' : 'Faltan datos del EMP'; } }),
    op('b3', '3. ¿Lee diario, revista o libro?', [[0, 'Casi nunca o nunca'], [2, 'De vez en cuando'], [5, 'Una vez por semana'], [7, '2 o 3 veces por semana'], [9, 'Todos los días']], { pts: 1, ay: 'Leer solo titulares no cuenta.' }), F('b4info', 'calc', '4. Minimental', { v: d => mmse(d) + ' de 19: ' + ptsB4(mmse(d)) + ' puntos' }),
    op('b5', '5. En el último mes, ¿se ha sentido deprimido o "bajoneado" y que nada logra animarlo?', FREC, { pts: 1, ay: 'Sitúalo en los últimos 30 días.' }), op('b6', '6. En el último mes, ¿se ha sentido muy nervioso, ansioso o angustiado?', FREC, { pts: 1 })] },
  resb: { t: 'Resultado EFAM B', res: 'B', c: [] },
  tamiz: { t: 'Tamizajes', c: [
    op('caidas_hace', 'Riesgo de caídas: ¿aplicarás las pruebas?', [['si', 'Sí'], ['no', 'No se realiza']]),
    F('eup_d', 'crono', 'Estación unipodal derecha (segundos)', { mejor: 1, si: d => d.caidas_hace === 'si' && d.ayudatec !== 'si', ay: 'Brazos cruzados sobre el tórax, rodilla y cadera a 90 grados. Tres intentos: queda el mejor. Ponte a su lado.' }), F('eup_i', 'crono', 'Estación unipodal izquierda (segundos)', { mejor: 1, si: d => d.caidas_hace === 'si' && d.ayudatec !== 'si' }),
    op('ayudatec', '¿Usa ayuda técnica para caminar?', SN, { si: d => d.caidas_hace === 'si', ay: 'Si la usa, no se aplica estación unipodal.' }),
    op('tug_ayuda', 'TUG: ¿necesitó ayuda para ponerse de pie?', SN, { si: d => d.caidas_hace === 'si' }), F('tug', 'crono', 'Timed Up and Go (segundos)', { si: d => d.caidas_hace === 'si' && d.tug_ayuda === 'no', ay: 'Silla sin brazos, tres metros, ida y vuelta. Parte al despegar la espalda y termina al volver a sentarse.' }),
    op('gds_hace', 'Yesavage: ¿se aplica?', [['si', 'Sí'], ['no', 'No se realiza']], { si: d => pideGDS(d), ay: 'Corresponde por la respuesta de ánimo o ansiedad en EFAM B.' }), ...gds.map((x, i) => op('g' + i, (i + 1) + '. ' + x[0], SN, { si: d => pideGDS(d) && d.gds_hace === 'si' })),
    op('pf_hace', 'Pfeffer: ¿hay un acompañante que conviva con la persona?', [['si', 'Sí, se aplica'], ['no', 'No se realiza']], { si: d => pidePfeffer(d), ay: 'Corresponde porque el Minimental está alterado. Se pregunta al acompañante.' }), ...pfe.map((x, i) => op('p' + i, (i + 1) + '. ' + x, PF, { si: d => pidePfeffer(d) && d.pf_hace === 'si' }))] },
  cierre: { t: 'Cierre e informe', cierre: 1, c: [
    op('confirma', '¿Confirmas la clasificación sugerida?', [['si', 'Sí, la confirmo'], ['no', 'No, la cambio']]), op('clas_prof', 'Clasificación del profesional', [['Autovalente sin riesgo', 'Autovalente sin riesgo'], ['Autovalente con riesgo', 'Autovalente con riesgo'], ['Riesgo de dependencia', 'Riesgo de dependencia'], ['Dependiente', 'Dependiente']], { si: d => d.confirma === 'no' }), F('clas_motivo', 'area', 'Motivo del cambio', { req: 1, si: d => d.confirma === 'no' }),
    F('plan_obs', 'area', 'Plan de atención y acuerdos con la persona'), F('prof', 'texto', 'Profesional que realiza el examen', { req: 1 })] }
};

/* ---------- cálculos ---------- */
function edad(d, hoy) { if (!d.fnac) return null; const b = new Date(d.fnac + 'T00:00:00'); if (isNaN(b)) return null; hoy = hoy || new Date(); let a = hoy.getFullYear() - b.getFullYear(); const m = hoy.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && hoy.getDate() < b.getDate())) a--; return a; }
function rutLimpio(s) { return String(s || '').replace(/[^0-9kK]/g, '').toUpperCase(); }
function rutValido(s) { const r = rutLimpio(s); if (r.length < 7 || r.length > 9 || !/^\d+[\dK]$/.test(r)) return false; let m = 2, t = 0; for (let i = r.length - 2; i >= 0; i--) { t += +r[i] * m; m = m === 7 ? 2 : m + 1; } const v = 11 - t % 11; return r.slice(-1) === (v === 11 ? '0' : v === 10 ? 'K' : String(v)); }
function rutFormato(s) { const r = rutLimpio(s); if (r.length < 2) return r; return r.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + r.slice(-1); }
function imc(d) { const p = n(d.peso), t = n(d.talla); if (!p || !t) return null; const v = r1(p / Math.pow(t / 100, 2)); return { v, txt: v < 23 ? 'Enflaquecido/a' : v < 28 ? 'Normal' : v < 32 ? 'Sobrepeso' : 'Obesidad' }; }
function cinturaRiesgo(d) { const c = n(d.cintura); return c && d.sexo ? c > (d.sexo === 'F' ? 88 : 102) || c === (d.sexo === 'F' ? 88 : 102) : null; }
function paElevada(d) { const s = n(d.pas), i = n(d.pad); return s === null || i === null ? null : s >= 140 || i >= 90; }
function mmse(d) { const c = k => (d[k] || []).length; return c('m_or') + c('m_me') + (n(d.m_nu) || 0) + c('m_pa') + c('m_ev') + (n(d.m_di) || 0); }
function ptsMMSE(t) { return t < 13 ? 0 : t <= 14 ? 3 : t <= 17 ? 4 : 6; }
function ptsEscolaridad(v) { const a = Math.floor(n(v)); return a <= 1 ? 0 : a <= 3 ? 1 : a <= 5 ? 2 : a <= 8 ? 3 : a <= 10 ? 4 : a <= 12 ? 5 : 6; }
function efamA(d) {
  const ks = ['a1', 'a2', 'a3', 'a4', 'a5', 'a8', 'a9'], completo = ks.every(k => hay(d[k])) && hay(d.escol) && hay(d.m_nu) && hay(d.m_di) && !!d.m_ok;
  const m = mmse(d), pm = ptsMMSE(m), pe = hay(d.escol) ? ptsEscolaridad(d.escol) : 0, total = ks.reduce((s, k) => s + (n(d[k]) || 0), 0) + pm + pe;
  return { completo, mmse: m, pm, pe, total, clas: !completo ? null : total <= 42 ? 'Riesgo de dependencia' : 'Autovalente' };
}
function ptsB1(d) {
  const e = paElevada(d); if (e === null || !d.hta || (d.hta === 'si' && (!d.hta_ctrl || !d.hta_med))) return null; const dx = d.hta === 'si', c = d.hta_ctrl === 'si', m = d.hta_med === 'si';
  if (e) return dx ? { p: 0, txt: 'PA elevada, con diagnóstico previo' } : { p: 3, txt: 'PA elevada, sin antecedentes de HTA' };
  if (!dx) return { p: 13, txt: 'PA normal, sin antecedentes de HTA' };
  if (!m) return { p: 6, txt: 'PA normal, con diagnóstico y sin medicamentos' };
  return c ? { p: 13, txt: 'PA normal, con diagnóstico, en control y con medicamentos' } : { p: 9, txt: 'PA normal, con diagnóstico, sin control pero con medicamentos' };
}
function ptsB2(d) { if (!d.dm) return null; if (d.dm === 'no') return { p: 13, txt: 'Sin diabetes' }; if (!d.dm_ctrl || !d.dm_med) return null; const c = d.dm_ctrl === 'si', m = d.dm_med === 'si'; return c && m ? { p: 6, txt: 'Diabetes, en control y con medicamentos' } : !c && !m ? { p: 0, txt: 'Diabetes, sin control y sin medicamentos' } : { p: 3, txt: c ? 'Diabetes, en control pero sin medicamentos' : 'Diabetes, sin control pero con medicamentos' }; }
function ptsB4(t) { return t < 13 ? 0 : t <= 14 ? 5 : t <= 18 ? 7 : 9; }
function efamB(d) { const x = ptsB1(d), y = ptsB2(d), completo = !!(x && y) && ['b3', 'b5', 'b6'].every(k => hay(d[k])), total = (x ? x.p : 0) + (y ? y.p : 0) + ptsB4(mmse(d)) + ['b3', 'b5', 'b6'].reduce((s, k) => s + (n(d[k]) || 0), 0); return { completo, total, clas: !completo ? null : total >= 46 ? 'Autovalente sin riesgo' : 'Autovalente con riesgo' }; }
const bajo = v => hay(v) && n(v) <= 2;
function pideGDS(d) { return bajo(d.b5) || bajo(d.b6); }
function pidePfeffer(d) { return !!d.m_ok && mmse(d) <= 13; }
function serie(d, p, c, f) { let t = 0, r = 0; for (let i = 0; i < c; i++) if (hay(d[p + i])) { r++; t += f(d[p + i], i); } return { completo: r === c, t }; }
function yesavage(d) { const s = serie(d, 'g', 15, (v, i) => gds[i][1] ? +(v === 'no') : +(v === 'si')); return !pideGDS(d) || d.gds_hace !== 'si' || !s.completo ? null : { t: s.t, txt: s.t <= 5 ? 'Normal' : s.t <= 9 ? 'Depresión leve' : 'Depresión establecida' }; }
function pfeffer(d) { const s = serie(d, 'p', 11, v => Math.floor(n(v))); return !pidePfeffer(d) || d.pf_hace !== 'si' || !s.completo ? null : { t: s.t, txt: s.t >= 6 ? 'Tamizaje positivo' : 'Tamizaje negativo' }; }
function audit(d) { if (!hay(d.au0)) return null; if (n(d.au0) === 0) return { t: 0, txt: 'No consume alcohol' }; const s = serie(d, 'au', 10, v => n(v)); return s.completo ? { t: s.t, txt: s.t >= 7 ? 'Consumo de riesgo' : 'Bajo riesgo' } : null; }
function barthel(d) { const s = serie(d, 'ba', 10, v => n(v)); return s.completo ? { t: s.t, txt: s.t < 20 ? 'Dependencia total' : s.t <= 35 ? 'Dependencia severa' : s.t <= 55 ? 'Dependencia moderada' : s.t < 100 ? 'Dependencia leve' : 'Independiente' } : null; }
function caidas(d) {
  if (d.caidas_hace !== 'si') return null; const o = {}; const a = n(d.eup_d), b = n(d.eup_i), t = n(d.tug);
  if (d.ayudatec === 'si') o.eup = 'No se aplica: usa ayuda técnica'; else if (a !== null && b !== null) { o.eupAlt = Math.min(a, b) < 5; o.eup = o.eupAlt ? 'Alterada' : 'Normal'; }
  if (d.tug_ayuda === 'si') { o.tugAlt = true; o.tug = 'Alto riesgo de caída: necesitó ayuda para pararse'; } else if (t !== null) { o.tugAlt = t > 10; o.tug = t <= 10 ? 'Normal' : t <= 20 ? 'Riesgo leve de caída' : 'Alto riesgo de caída'; }
  return o;
}
function ruta(d) { const c = d.cond || []; return !c.length ? null : c.includes('ninguna') ? 'efam' : 'barthel'; }
function pasos(d) {
  const p = ['ident', 'entrevista', 'medidas', 'antec', 'habitos', 'aplica'], r = ruta(d);
  if (r === 'barthel') return p.concat('barthel', 'cierre'); if (!r) return p;
  p.push('efama1', 'mmse', 'efama2', 'resa'); const a = efamA(d); if (!a.completo) return p;
  if (a.clas === 'Riesgo de dependencia') return p.concat(d.tamiz_extra ? ['tamiz'] : [], 'cierre');
  p.push('efamb', 'resb'); return efamB(d).completo ? p.concat('tamiz', 'cierre') : p;
}
function clasificacion(d) { if (ruta(d) === 'barthel') { const b = barthel(d); return b ? (b.t === 100 ? 'Independiente según Barthel' : 'Dependiente: ' + b.txt.toLowerCase()) : null; } if (ruta(d) !== 'efam') return null; const a = efamA(d); if (!a.completo) return null; return a.clas === 'Riesgo de dependencia' ? a.clas : efamB(d).clas; }
function visibles(paso, d) { return PASOS[paso].c.filter(f => !f.si || f.si(d)); }
function error(f, d) {
  const v = d[f.k];
  if (f.t === 'calc') return null; if (f.t === 'check') return f.req && !v ? 'Marca esta casilla para continuar' : null;
  if (!hay(v)) return f.req && !f.cero ? 'Falta responder' : null;
  if (f.t === 'rut' && !rutValido(v)) return 'El RUT no es válido. Revisa el dígito verificador';
  if (f.t === 'tel' && String(v).replace(/\D/g, '').replace(/^56/, '').length !== 9) return 'Debe tener 9 dígitos';
  if (f.t === 'num' || f.t === 'crono') { const x = n(v); if (x === null) return 'Escribe solo números'; if (f.min !== undefined && (x < f.min || x > f.max)) return 'Revisa el valor: debe estar entre ' + f.min + ' y ' + f.max; if (x < 0) return 'Revisa el valor'; }
  if (f.t === 'fecha') { const e = edad(d); if (e === null || e < 0 || e > 120) return 'Revisa la fecha'; }
  return null;
}
function errores(paso, d) {
  const e = {}; visibles(paso, d).forEach(f => { const x = error(f, d); if (x) e[f.k] = x; });
  if (paso === 'ident' && d.acepta === 'no') e.acepta = 'Sin su aceptación no se puede registrar el examen';
  if (paso === 'medidas' && !e.pas && !e.pad && n(d.pas) <= n(d.pad)) e.pad = 'La diastólica debe ser menor que la sistólica';
  return e;
}
function alertas(d) {
  const a = [], add = (u, t) => a.push({ u, t }), s = n(d.pas), i = n(d.pad), e = edad(d);
  if (e !== null && e < 65) add(0, 'Tiene ' + e + ' años. El EMPAM corresponde desde los 65.');
  if (s >= 180 || i >= 110) add(1, 'Presión muy alta (' + s + '/' + i + '). Repite la toma, pregunta por síntomas y sigue hoy el protocolo de tu CESFAM.'); else if (paElevada(d)) add(0, 'Presión elevada (' + s + '/' + i + '). Requiere confirmación o control.');
  if (d.ritmo === 'irregular') add(0, 'Pulso irregular: derivar a médico.'); if (d.bajapeso === 'si') add(0, 'Baja de peso mayor a 5% en 6 meses: derivar a médico y revisar alimentación.');
  const m = imc(d); if (m && m.txt !== 'Normal') add(0, 'IMC ' + m.v + ': ' + m.txt.toLowerCase() + '.'); if (cinturaRiesgo(d)) add(0, 'Cintura en rango de riesgo cardiovascular.');
  if (n(d.nmed) >= 5) add(0, 'Polifarmacia: ' + d.nmed + ' medicamentos. Revisar con médico o químico farmacéutico.'); if (d.tos === 'si') add(0, 'Tos con flema por más de 15 días: solicitar baciloscopía.');
  if (d.fuma === 'si') add(0, 'Fuma: realizar consejería breve.'); const u = audit(d); if (u && u.t >= 7) add(0, 'AUDIT ' + u.t + ': consumo de alcohol de riesgo.');
  if (d.actividad === 'no') add(0, 'No cumple el criterio de actividad física.'); if (d.examenes === 'no') add(0, 'Solicitar glicemia, colesterol total y VDRL.'); if (d.vac_inf === 'no') add(0, 'Vacuna influenza pendiente.'); if (d.vac_neu === 'no') add(0, 'Vacuna neumocócica pendiente.');
  if (n(d.caidas) > 0) add(0, 'Caídas en 12 meses: ' + d.caidas + '.');
  if ((d.redes || []).includes('ninguna')) add(0, 'Sin red de apoyo: coordinar con asistente social.');
  const ind = (d.mal_indic || []).filter(x => x !== 'ninguno').length, fr = (d.mal_riesgo || []).filter(x => x !== 'ninguno').length; if (ind || fr > 1) add(1, 'Posible maltrato: evaluación médica y visita de asistente social.');
  if (ruta(d) === 'efam' && d.m_ok) { if (n(d.m_di) === 0) add(1, 'Copia del dibujo alterada: el manual indica derivar urgente a médico por sospecha de estado confusional agudo.'); if (mmse(d) <= 13) add(0, 'Minimental alterado (' + mmse(d) + ' de 19)' + (pfeffer(d) ? '.' : ': falta Pfeffer.')); }
  const f = pfeffer(d); if (f && f.t >= 6) add(0, 'Pfeffer ' + f.t + ': tamizaje positivo. Derivar a médico.');
  const y = yesavage(d); if (y && y.t >= 6) add(0, 'Yesavage ' + y.t + ': ' + y.txt.toLowerCase() + '. Derivar a médico.'); else if (pideGDS(d) && !y && efamB(d).completo && efamA(d).clas === 'Autovalente') add(0, 'Ánimo o ansiedad alterados en EFAM B: falta Yesavage.');
  const c = caidas(d); if (c) { if (c.tugAlt && (c.eupAlt || d.ayudatec === 'si')) { const urg = d.vision === 'si' && d.sedantes === 'si' && n(d.nmed) > 4; add(urg ? 1 : 0, 'Pruebas de equilibrio alteradas: derivar a médico y a Taller de Prevención de Caídas.' + (urg ? ' Además tiene visión deteriorada, usa sedantes y toma más de 4 fármacos: el manual lo considera urgencia.' : '')); } else if (c.tugAlt || c.eupAlt) add(0, 'Una prueba de equilibrio alterada: reforzar prevención de caídas.'); }
  return a.sort((x, y) => y.u - x.u);
}
function conducta(c) {
  if (!c) return []; if (c === 'Riesgo de dependencia') return ['Derivar a médico para diagnosticar y tratar los factores de riesgo.', 'Repetir EFAM en 6 meses.', 'Evaluar ingreso a Más Adultos Mayores Autovalentes.'];
  if (c === 'Autovalente con riesgo') return ['Derivar a médico y/o educar en la adherencia al programa que corresponda.', 'Repetir EFAM en 6 meses.', 'Evaluar ingreso a Más Adultos Mayores Autovalentes.'];
  if (c === 'Autovalente sin riesgo') return ['Acciones de promoción y prevención.', 'Repetir EMPAM en un año.', 'Evaluar ingreso a Más Adultos Mayores Autovalentes.'];
  return ['Evaluar con el equipo de cabecera según grado de dependencia.', 'Revisar necesidades del cuidador y red de apoyo.'];
}
function valor(f, d) {
  const v = d[f.k]; if (f.t === 'calc') return f.v(d); if (f.t === 'check') return v ? 'Sí' : 'No';
  if (!hay(v)) return f.cero ? 'Ninguna correcta' : 'Sin dato'; if (f.t === 'rut') return rutFormato(v);
  if (f.t === 'fecha') return v.split('-').reverse().join('-') + (edad(d) !== null ? ' (' + edad(d) + ' años)' : '');
  if (f.t === 'op') { const o = f.o.find(o => String(o[0]) === String(v)); return (o ? o[1] : String(v)) + (f.pts ? ' (' + v + ' puntos)' : ''); }
  if (f.t === 'multi') return v.map(x => (f.o.find(o => o[0] === x) || [x, x])[1]).join(', '); return String(v);
}
function informe(d) {
  const S = [], c = clasificacion(d), fin = d.confirma === 'no' && d.clas_prof ? d.clas_prof : c, a = efamA(d), b = efamB(d), rt = ruta(d);
  const res = [['Clasificación', fin || 'Incompleta']]; if (d.confirma === 'no') res.push(['Sugerida por puntaje', c], ['Motivo del cambio', d.clas_motivo || 'Sin dato']);
  if (rt === 'efam') { res.push(['EFAM parte A', a.total + ' puntos: ' + (a.clas || 'incompleto') + ' (corte: 43 o más es autovalente)'], ['Minimental abreviado', a.mmse + ' de 19: ' + (a.mmse <= 13 ? 'alterado' : 'normal')]); if (a.clas === 'Autovalente') res.push(['EFAM parte B', b.total + ' puntos: ' + (b.clas || 'incompleto') + ' (corte: 46 o más es sin riesgo)']); else if (a.clas) res.push(['EFAM parte B', 'No se aplica: el EMPAM termina por riesgo de dependencia']); }
  const ba = barthel(d); if (rt === 'barthel' && ba) res.push(['Barthel', ba.t + ' puntos: ' + ba.txt]);
  S.push({ t: 'Resultado', f: res }); const al = alertas(d); if (al.length) S.push({ t: 'Alertas y derivaciones', f: al.map(x => [x.u ? 'Prioritario' : 'Atención', x.t]) });
  S.push({ t: 'Plan de atención', f: conducta(fin && /^Depend/.test(fin) ? 'Dependiente' : fin).map(x => ['Conducta', x]).concat(d.plan_obs ? [['Plan y acuerdos', d.plan_obs]] : []) });
  pasos(d).forEach(p => {
    if (PASOS[p].res || p === 'cierre') return; const f = visibles(p, d).filter(x => x.t !== 'check').map(x => [x.l, valor(x, d)]);
    if (p === 'medidas') { const m = imc(d); if (m) f.push(['IMC', m.v + ': ' + m.txt]); if (n(d.cintura) && d.sexo) f.push(['Riesgo por cintura', cinturaRiesgo(d) ? 'Sí' : 'No']); }
    if (p === 'habitos' && audit(d)) f.push(['AUDIT', audit(d).t + ' puntos: ' + audit(d).txt]); if (p === 'mmse') f.push(['Total Minimental', a.mmse + ' de 19 (' + a.pm + ' puntos EFAM)']);
    if (p === 'tamiz') { const k = caidas(d), y = yesavage(d), q = pfeffer(d); if (k && k.eup) f.push(['Resultado estación unipodal', k.eup]); if (k && k.tug) f.push(['Resultado TUG', k.tug]); if (y) f.push(['Total Yesavage', y.t + ': ' + y.txt]); if (q) f.push(['Total Pfeffer', q.t + ': ' + q.txt]); }
    S.push({ t: PASOS[p].t, f });
  });
  return { clasificacion: fin, secciones: S, profesional: d.prof || '' };
}
function textoRayen(d) { const i = informe(d), hoy = d.fecha ? new Date(d.fecha) : new Date(); return ['EMPAM a domicilio, ' + hoy.toLocaleDateString('es-CL')].concat(i.secciones.map(s => '\n' + s.t.toUpperCase() + '\n' + s.f.map(x => '- ' + x[0] + ': ' + x[1]).join('\n'))).concat('\nProfesional: ' + i.profesional).join('\n'); }
const API = { PASOS, n, hay, edad, rutValido, rutFormato, rutLimpio, imc, paElevada, mmse, ptsMMSE, ptsEscolaridad, efamA, efamB, ptsB1, ptsB2, ptsB4, yesavage, pfeffer, audit, barthel, caidas, ruta, pasos, clasificacion, visibles, errores, alertas, conducta, informe, textoRayen, pideGDS, pidePfeffer };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.Pauta = API;
})(typeof self !== 'undefined' ? self : this);
