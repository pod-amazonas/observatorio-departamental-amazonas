/* Vista ciudadana del cumplimiento auditado del POD. Solo lee window.POD_AVANCE_2026; no usa innerHTML con datos. */
(()=>{'use strict';
const D=window.POD_AVANCE_2026;
const host=document.getElementById('pod-avance-auditado');
if(!host||!D||!Array.isArray(D.indicadores))return;
const IND=D.indicadores, N=IND.length;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=String(txt);return e};
const put=(p,tag,cls,txt)=>p.appendChild(el(tag,cls,txt));
const pct=(v,d=1)=>(v*100).toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d})+' %';
const num=(v,d=2)=>v.toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d});
const clean=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const safeUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'&&['drive.google.com','docs.google.com'].includes(x.hostname)?x.href:null}catch{return null}};
const bar=v=>{const b=el('div','pav-track');const s=put(b,'span');s.style.width=Math.max(0,Math.min(100,v*100))+'%';b.setAttribute('aria-hidden','true');return b};
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const global=avg(IND.map(x=>x.avance));
const antes=avg(IND.map(x=>x.avance_informe));
const conAporte=IND.filter(x=>x.avance>0).length;
const apuestas=[...new Set(IND.map(x=>x.apuesta))];
const fecha=new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'long',year:'numeric'}).format(new Date(D.corte+'T12:00:00'));

/* Encabezado */
const head=put(host,'div','pav-head');
put(head,'span','pav-kicker','INFORME TÉCNICO DE SEGUIMIENTO · CORTE '+fecha.toUpperCase());
put(head,'h2','','Cumplimiento del POD según las acciones del PDD 2024-2027');
put(head,'p','pav-lead','Para cada indicador del POD se identificaron las acciones del Plan de Desarrollo Departamental que aportan a él, se midió su avance físico y se verificó que las evidencias documentales correspondan a lo que mide el indicador.');
put(head,'p','pav-warn','Cifras técnicas calculadas por el equipo del observatorio. No son cifras oficiales mientras no las apruebe la Gobernación del Amazonas.');

/* Tarjetas */
const cards=put(host,'div','pav-cards');
const card=(label,value,note,main)=>{const c=put(cards,'article','pav-card'+(main?' is-main':''));put(c,'small','',label);put(c,'strong','',value);put(c,'span','',note);return c};
const g=card('Cumplimiento global del POD',pct(global),'Promedio ponderado de los '+N+' indicadores (cada uno pesa 1/'+N+')',true);g.appendChild(bar(global));g.id='pav-global';
card('Indicadores con aporte verificado',conAporte+' / '+N,'Los demás no tienen acciones del PDD que aporten o sus evidencias no corresponden');
card('Antes de la auditoría de evidencias',pct(antes),'Diferencia por evidencias parciales, débiles o que no corresponden');

/* Apuestas */
put(host,'h3','pav-sub','Cumplimiento por apuesta estratégica');
const ap=put(host,'div','pav-apuestas');
apuestas.forEach(name=>{const s=IND.filter(x=>x.apuesta===name);const v=avg(s.map(x=>x.avance));const a=put(ap,'div','pav-apuesta');
 put(a,'span','',name);put(a,'strong','',pct(v));a.appendChild(bar(v));put(a,'small','',s.length+' indicadores · '+s.filter(x=>x.avance>0).length+' con aporte · aporta '+pct(v*s.length/N,1)+' al global')});

/* Método */
const m=put(host,'details','pav-method');put(m,'summary','','¿Cómo se calcula el porcentaje?');
const ol=put(m,'ol');
['Avance de cada acción del PDD: porcentaje de avance físico reportado en el seguimiento (meta ejecutada / meta programada), con un máximo de 100 %.',
 'Avance de cada indicador del PDD: promedio de sus acciones en cada año (2024, 2025 y 2026) y luego promedio de los años con reporte.',
 'Avance PDD ponderado del indicador POD: promedio de los indicadores del PDD vinculados, con peso 1 si la relación es directa y 0,5 si es parcial. Si todas las relaciones son parciales, el resultado se multiplica por 0,5.',
 'Factor de verificación de evidencias: el avance se mantiene cuando los documentos respaldan plenamente lo que mide el indicador (× 1) y se reduce cuando lo respaldan solo en parte (× 0,5 o × 0,25) o no lo respaldan (× 0).',
 'Cumplimiento global: promedio de los '+N+' indicadores del POD, cada uno con el mismo peso (1/'+N+' ≈ '+num(100/N)+' %). Los indicadores sin aporte del PDD cuentan como 0 %. El de cada apuesta es el promedio de sus indicadores.'
].forEach(t=>put(ol,'li','',t));
put(m,'p','pav-note','Este porcentaje mide el avance de las acciones del PDD que aportan al POD; no equivale al logro de las metas de resultado del POD, cuya situación se describe en cada indicador.');

/* Filtros */
put(host,'h3','pav-sub','Indicadores, cálculo y evidencias');
const f=put(host,'div','pav-filters');
const lq=put(f,'label');put(lq,'span','pav-sr','Buscar indicador');const q=put(lq,'input');q.type='search';q.placeholder='Buscar por indicador o por entidad que aporta';q.id='pav-search';
const la=put(f,'label');put(la,'span','pav-sr','Filtrar por apuesta');const sa=put(la,'select');sa.id='pav-apuesta';put(sa,'option','','Todas las apuestas').value='';apuestas.forEach(n=>{put(sa,'option','',n).value=n});
const count=put(host,'p','pav-count');count.setAttribute('aria-live','polite');
const list=put(host,'div','pav-list');list.id='pav-list';

function detail(x){
 const d=el('details','pav-ind');d.dataset.id=x.id;
 const s=put(d,'summary');put(s,'span','pav-num',String(x.id).padStart(2,'0'));
 const t=put(s,'span','pav-name');put(t,'b','',x.nombre);put(t,'small','',x.apuesta.replace(/^\d+\.\s*/,''));
 const ap=x.aportantes||{gobernacion:[],aliados:[]},nAp=ap.gobernacion.length+ap.aliados.length;
 if(nAp){const all=[...ap.gobernacion,...ap.aliados].map(n=>n.replace(/\s*\(.*\)$/,''));put(t,'small','pav-who','Aportan: '+all.slice(0,3).join(' · ')+(all.length>3?' y '+(all.length-3)+' más':''))}
 const r=put(s,'span','pav-val');put(r,'strong','',pct(x.avance));r.appendChild(bar(x.avance));
 const b=put(d,'div','pav-body');
 if(nAp){put(b,'h4','','Quiénes aportaron');const w=put(b,'div','pav-aport');
  const grp=(title,L)=>{if(!L.length)return;const g=put(w,'div','pav-aport-g');put(g,'strong','',title);const ul=put(g,'ul');L.forEach(n=>put(ul,'li','',n))};
  grp('Gobernación del Amazonas',ap.gobernacion);grp('Entidades y organizaciones aliadas',ap.aliados);
  put(b,'p','pav-note','Según lo registrado en los documentos de evidencia.')}
 else put(b,'p','pav-note','Sin evidencia documental publicada para este indicador.');
 const meta=put(b,'p');put(meta,'b','','Situación frente a la meta del POD: ');meta.append(x.meta||'Sin información en la matriz.');
 if(x.vinculos.length){
  put(b,'h4','','Acciones del PDD que aportan');
  const tw=put(b,'div','pav-tablewrap');const tb=put(tw,'table','pav-table');const th=put(put(tb,'thead'),'tr');
  ['Código','Indicador del PDD','Relación','Peso','Avance'].forEach(h=>put(th,'th','',h).scope='col');
  const bd=put(tb,'tbody');x.vinculos.forEach(v=>{const tr=put(bd,'tr');put(tr,'td','',v.cod);put(tr,'td','',v.indicador);put(tr,'td','',v.relacion);put(tr,'td','',num(v.peso,1));put(tr,'td','',pct(v.avance))});
  put(b,'h4','','Cálculo');const c=put(b,'ol','pav-calc');
  put(c,'li','','Avance PDD ponderado: '+pct(x.avance_pdd_ponderado));
  put(c,'li','',x.factor_relacion<1?'Todas las relaciones son parciales: × 0,5 = '+pct(x.avance_informe):'Hay al menos una relación directa: × 1 = '+pct(x.avance_informe));
  put(c,'li','','Factor de verificación de evidencias: × '+num(x.factor_auditoria)+' = '+pct(x.avance));
  put(c,'li','','Aporte al cumplimiento global: '+pct(x.avance)+' ÷ '+N+' = '+num(x.avance*100/N)+' puntos porcentuales');
 }else put(b,'p','pav-note','Ninguna acción del PDD 2024-2027 aporta a este indicador; cuenta como 0 % en el cumplimiento global.');
 if(x.observacion){const o=put(b,'p');put(o,'b','','Nota de verificación: ');o.append(x.observacion)}
 if(x.evidencias.length){
  put(b,'h4','','Evidencias documentales');const ul=put(b,'ul','pav-docs');
  x.evidencias.forEach(e=>{const li=put(ul,'li');const u=safeUrl(e.url);
   if(u){const a=put(li,'a','',e.titulo);a.href=u;a.target='_blank';a.rel='noopener noreferrer';put(li,'small','',' · '+e.anio+' · abre en Google Drive')}
   else{put(li,'span','',e.titulo);put(li,'small','',' · '+e.anio+' · archivo pendiente de carga')}
   if(Array.isArray(e.resumen)&&e.resumen.length){const r=put(li,'details','pav-res');put(r,'summary','','Resumen del documento');put(r,'p','',e.resumen[0]);if(e.resumen[1]){const q=put(r,'p');put(q,'b','','Relación con el indicador: ');q.append(e.resumen[1])}}});
 }
 const fu=safeUrl(x.carpeta);
 if(fu){const pf=put(b,'p','pav-folder');const a=put(pf,'a','','Ver la carpeta de evidencias de este indicador');a.href=fu;a.target='_blank';a.rel='noopener noreferrer'}
 return d;
}
function render(){
 const qq=clean(q.value),a=sa.value;
 const sub=IND.filter(x=>(!qq||clean(x.id+' '+x.nombre+' '+[...((x.aportantes||{}).gobernacion||[]),...((x.aportantes||{}).aliados||[])].join(' ')).includes(qq))&&(!a||x.apuesta===a));
 list.replaceChildren(...sub.map(detail));
 count.textContent=sub.length===N?'Mostrando los '+N+' indicadores.':'Mostrando '+sub.length+' de '+N+' indicadores.';
 if(!sub.length)put(list,'p','pav-note','No hay indicadores con estos filtros.');
}
[q,sa].forEach(e=>e.addEventListener(e===q?'input':'change',render));
render();
const fuente=put(host,'p','pav-source','Fuente: '+D.fuente+' ');
const u=safeUrl(D.carpetaDrive);if(u){const a=put(fuente,'a','','Carpeta de evidencias en Google Drive');a.href=u;a.target='_blank';a.rel='noopener noreferrer'}
window.podAvanceApi={global,porApuesta:Object.fromEntries(apuestas.map(n=>[n,avg(IND.filter(x=>x.apuesta===n).map(x=>x.avance))]))};
})();
