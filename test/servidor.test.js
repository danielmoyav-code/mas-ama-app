const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert');
function mundo(){let now=1.8e12,seq=0;const P={},F={},S={},mails=[],logs=[],trig=[];let fallaBorrar=false,fallaHoja=false;
const D=class extends Date{constructor(...a){a.length?super(...a):super(now);}static now(){return now;}};
const ctx={Date:D,console:{error(){}},JSON,Object,Array,String,Number,Error,
PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in P?P[k]:null,setProperty:(k,v)=>{P[k]=String(v);},deleteProperty:k=>{delete P[k];},getProperties:()=>({...P})})},
ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this;}})},
Utilities:{DigestAlgorithm:{SHA_256:1},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(b=>b>127?b-256:b),base64Encode:b=>Buffer.from(b).toString('base64'),getUuid:()=>crypto.randomUUID(),formatDate:()=>'2027-01-15 1000',newBlob:(c)=>({getAs:()=>({c,setName(n){this.n=n;return this;}})})},
LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},Logger:{log:x=>logs.push(x)},Session:{getEffectiveUser:()=>({getEmail:()=>'yo@ejemplo.cl'})},
MailApp:{sendEmail:(a,b,c)=>mails.push([a,b,c])},
ScriptApp:{getProjectTriggers:()=>trig,deleteTrigger:t=>trig.splice(trig.indexOf(t),1),newTrigger:h=>({timeBased:()=>({everyMinutes:m=>({create:()=>trig.push({getHandlerFunction:()=>h,m})})})})},
Drive:{Files:{create:(m,b)=>{const id='f'+(++seq);F[id]={...m,b,trashed:false};return{id};},get:id=>{if(!F[id])throw new Error('File not found');return F[id];},remove:id=>{if(fallaBorrar)throw new Error('Rate limit');if(!F[id])throw new Error('File not found: '+id);delete F[id];}}},
Sheets:{Spreadsheets:{Values:{append:(r,id)=>{if(fallaHoja&&r.values[0][0]!=='Nombre')throw new Error('x');(S[id]=S[id]||[]).push(...r.values);},get:id=>({values:S[id]}),update:(r,id,rg)=>{S[id][+rg.match(/A(\d+)/)[1]-1]=r.values[0];}}}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../servidor/Codigo.gs','utf8'),ctx);
const post=o=>JSON.parse(ctx.doPost({postData:{contents:typeof o==='string'?o:JSON.stringify(o)}}).t);
return{ctx,P,F,S,mails,logs,trig,post,avanza:h=>now+=h*36e5,falla:(b,h)=>{fallaBorrar=b;fallaHoja=h;},codigo:()=>logs.at(-1).match(/: (\w{10})/)[1],pdfs:()=>Object.values(F).filter(f=>f.mimeType==='application/pdf')};}
const inf=(x={})=>({id:crypto.randomUUID(),nombre:'Persona <b>Inventada</b>',rut:'11.111.111-1',telefono:'912345678',fecha:'hoy',clasificacion:'Autovalente con riesgo',profesional:'Kine',secciones:[{t:'Resultado',f:[['EFAM A','45']]}],...x});
let m=mundo();m.ctx.instalar();m.ctx.instalar();assert.equal(m.trig.length,1);assert.equal(Object.values(m.F).filter(f=>f.name==='Empam').length,1);
assert(!m.post({accion:'enviar',informe:inf()}).ok,'sin token');assert(!m.post({accion:'enviar',token:'x'.repeat(64),informe:inf()}).ok);assert(!m.post('{mal').ok);assert(!/\{/.test(m.ctx.doGet().t));
assert(!m.post({accion:'vincular',codigo:'AAAAAAAAAA'}).ok);const cod=m.codigo();const v=m.post({accion:'vincular',codigo:cod.toLowerCase()});assert(v.ok&&v.token.length===64);assert(!m.post({accion:'vincular',codigo:cod}).ok,'un solo uso');assert(!JSON.stringify(m.P).includes(v.token),'token no guardado en claro');
const i=inf();const r=m.post({accion:'enviar',token:v.token,informe:i});assert(r.ok);assert(m.post({accion:'enviar',token:v.token,informe:i}).repetido);assert.equal(m.pdfs().length,1);assert(!m.pdfs()[0].b.c.includes('<b>Inventada'),'escapa html');
assert(!m.post({accion:'enviar',token:v.token,informe:inf({rut:''})}).ok);
m.avanza(47.9);assert.equal(m.ctx.borrarVencidos().borrados,0);assert.equal(m.pdfs().length,1);
m.post({accion:'enviar',token:v.token,informe:inf({telefono:'987654321'})});m.avanza(0.2);assert.equal(m.ctx.borrarVencidos().borrados,1);assert.equal(m.pdfs().length,1);
assert.equal(m.mails.length,1);assert(/se borró 1 informe/.test(m.mails[0][1]));assert(!/Inventada|11\.111/.test(m.mails[0].join()),'correo sin datos');
const hoja=Object.values(m.S)[0];assert.deepEqual(hoja,[['Nombre','RUT','Teléfono'],['Persona <b>Inventada</b>','11.111.111-1','987654321']]);
m.avanza(48);m.falla(true);assert.equal(m.ctx.borrarVencidos().fallas,1);m.ctx.borrarVencidos();assert.equal(m.mails.length,2,'aviso de falla una vez');m.falla(false);assert.equal(m.ctx.borrarVencidos().borrados,1);assert.equal(m.pdfs().length,0);
m.falla(false,true);assert(!m.post({accion:'enviar',token:v.token,informe:inf({rut:'12.345.678-5'})}).ok);assert.equal(m.pdfs().length,0,'no deja huérfanos');m.falla(false,false);
m.ctx.desvincularEquipos();assert(m.post({accion:'enviar',token:v.token,informe:inf()}).vincular);
m=mundo();m.ctx.instalar();const c2=m.codigo();for(let k=0;k<5;k++)m.post({accion:'vincular',codigo:'BBBBBBBBBB'});assert(!m.post({accion:'vincular',codigo:c2}).ok,'bloquea tras 5');
m.ctx.nuevoCodigo();m.avanza(1.1);assert(!m.post({accion:'vincular',codigo:m.codigo()}).ok,'vence');
console.log('servidor correcto');
