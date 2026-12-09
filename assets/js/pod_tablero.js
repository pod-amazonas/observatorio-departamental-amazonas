/* Tablero de avances del POD. Lee window.POD_AVANCE_2026; solo DOM con textContent, sin librerías externas. */
(()=>{'use strict';
const D=window.POD_AVANCE_2026;
const host=document.getElementById('pod-tablero');
if(!host||!D||!Array.isArray(D.indicadores))return;
const IND=D.indicadores,N=IND.length;
const COLORS=['#257de0','#f47230','#00b894','#f2a600']; /* orden fijo por apuesta; validado (ΔE CVD ≥ 11,8) */
const SEQ='#177044';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=String(x);return e};
const put=(p,t,c,x)=>p.appendChild(el(t,c,x));
const pct=(v,d=1)=>(v*100).toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d})+' %';
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const short=n=>n.replace(/\s*\(.*\)$/,'');
const apuestas=[...new Set(IND.map(x=>x.apuesta))];
const colorOf=a=>COLORS[apuestas.indexOf(a)%COLORS.length];
const apShort=a=>'Apuesta '+(apuestas.indexOf(a)+1);
const ents=x=>{const a=x.aportantes||{gobernacion:[],aliados:[]};return [...a.gobernacion.map(n=>({n,t:'g'})),...a.aliados.map(n=>({n,t:'a'}))]};
const allEnts=[...new Map(IND.flatMap(ents).map(e=>[e.n,e])).values()].sort((a,b)=>a.n.localeCompare(b.n,'es'));
const state={apuesta:'',entidad:'',tipo:''};

/* Tooltip compartido */
const tip=el('div','tb-tip');tip.setAttribute('role','status');tip.hidden=true;document.body.appendChild(tip);
function showTip(ev,lines){tip.replaceChildren(...lines.map((l,i)=>el(i?'span':'strong','',l)));tip.hidden=false;const r=ev.currentTarget.getBoundingClientRect();tip.style.left=Math.min(window.innerWidth-260,Math.max(8,r.left+window.scrollX))+'px';tip.style.top=(r.bottom+window.scrollY+6)+'px'}
const hideTip=()=>{tip.hidden=true};

/* Encabezado */
const head=put(host,'div','tb-head');
put(head,'span','tb-kicker','TABLERO DE AVANCES · CORTE '+new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'long',year:'numeric'}).format(new Date(D.corte+'T12:00:00')).toUpperCase());
put(head,'h2','','Avance del POD por apuesta, indicador y entidad');
put(head,'p','tb-lead','Usa los filtros para ver el avance de una apuesta, de una entidad o de un tipo de entidad. Haz clic en una barra de apuesta o de entidad para filtrar el resto del tablero.');

/* Filtros en una fila */
const f=put(host,'div','tb-filters');
function sel(label,id,opts){const l=put(f,'label');put(l,'span','',label);const s=put(l,'select');s.id=id;opts.forEach(([v,t])=>{const o=put(s,'option','',t);o.value=v});return s}
const sA=sel('Apuesta','tb-f-apuesta',[['','Todas las apuestas'],...apuestas.map(a=>[a,a])]);
const sT=sel('Tipo de entidad','tb-f-tipo',[['','Todas'],['g','Dependencias de la Gobernación'],['a','Entidades y organizaciones aliadas']]);
const sE=sel('Entidad','tb-f-entidad',[['','Todas las entidades'],...allEnts.map(e=>[e.n,short(e.n)])]);
const reset=put(f,'button','tb-reset','Limpiar filtros');reset.type='button';
sA.addEventListener('change',()=>{state.apuesta=sA.value;render()});
sT.addEventListener('change',()=>{state.tipo=sT.value;render()});
sE.addEventListener('change',()=>{state.entidad=sE.value;render()});
reset.addEventListener('click',()=>{state.apuesta=state.entidad=state.tipo='';sA.value=sT.value=sE.value='';render()});

const kpis=put(host,'div','tb-kpis');
const grid=put(host,'div','tb-grid');
function panel(title,note){const p=put(grid,'section','tb-panel');put(p,'h3','',title);if(note)put(p,'p','tb-note',note);const body=put(p,'div','tb-body');return {p,body}}
const pA=panel('Avance por apuesta','Promedio de los indicadores de cada apuesta.');
const pD=panel('Indicadores por rango de avance','Número de indicadores en cada rango.');
const pE=panel('Aporte de cada entidad al avance','Porcentaje del avance total que corresponde a cada entidad. El avance de cada indicador se reparte en partes iguales entre las entidades que aparecen en sus evidencias.');
pE.p.classList.add('tb-wide');
const pI=panel('Avance por indicador','Ordenado de mayor a menor. El color identifica la apuesta.');
pI.p.classList.add('tb-wide');
const legend=el('div','tb-legend');apuestas.forEach(a=>{const i=put(legend,'span','tb-leg');const sw=put(i,'span','tb-sw');sw.style.background=colorOf(a);i.append(apShort(a)+' · '+a.replace(/^\d+\.\s*/,''))});pI.p.insertBefore(legend,pI.body);

/* Vista de tabla */
const tw=put(host,'details','tb-table');put(tw,'summary','','Ver los datos en tabla');const tbl=put(tw,'div','tb-tablewrap');

function filtered(){return IND.filter(x=>(!state.apuesta||x.apuesta===state.apuesta)&&(!state.entidad||ents(x).some(e=>e.n===state.entidad))&&(!state.tipo||ents(x).some(e=>e.t===state.tipo)))}
function barRow(parent,{label,value,max,color,lines,onClick,active,valueText}){
 const r=put(parent,onClick?'button':'div','tb-row'+(active?' is-active':''));if(onClick){r.type='button';r.addEventListener('click',onClick)}
 put(r,'span','tb-lab',label);const tr=put(r,'span','tb-track');const b=put(tr,'span','tb-bar');b.style.width=(max>0?Math.max(value>0?1.5:0,100*value/max):0)+'%';b.style.background=color;
 put(r,'span','tb-val',valueText);r.setAttribute('aria-label',label+': '+valueText);
 r.addEventListener('mouseenter',e=>showTip(e,lines));r.addEventListener('mouseleave',hideTip);r.addEventListener('focus',e=>showTip(e,lines));r.addEventListener('blur',hideTip);
 return r}

function render(){
 hideTip();const S=filtered();const g=avg(S.map(x=>x.avance));
 /* KPIs */
 kpis.replaceChildren();const k=(l,v,n)=>{const c=put(kpis,'article','tb-kpi');put(c,'small','',l);put(c,'strong','',v);put(c,'span','',n)};
 const eSet=new Set(S.flatMap(x=>ents(x).filter(e=>!state.tipo||e.t===state.tipo).map(e=>e.n)));
 k('Cumplimiento',pct(g),S.length===N?'Promedio de los '+N+' indicadores':'Promedio de '+S.length+' indicadores filtrados');
 k('Indicadores con avance',S.filter(x=>x.avance>0).length+' / '+S.length,'Con acciones y evidencias verificadas');
 k('Entidades que aportan',String(eSet.size),'Dependencias y aliados en las evidencias');
 k('Documentos publicados',String(S.reduce((s,x)=>s+x.evidencias.filter(e=>e.url).length,0)),'Evidencias consultables en Google Drive');
 /* Apuestas */
 pA.body.replaceChildren();const byA=apuestas.map(a=>{const L=S.filter(x=>x.apuesta===a);return {a,v:avg(L.map(x=>x.avance)),n:L.length}}).filter(o=>o.n);
 byA.forEach(o=>barRow(pA.body,{label:apShort(o.a),value:o.v,max:1,color:colorOf(o.a),valueText:pct(o.v),active:state.apuesta===o.a,lines:[o.a,'Avance: '+pct(o.v),o.n+' indicadores','Clic para filtrar'],onClick:()=>{state.apuesta=state.apuesta===o.a?'':o.a;sA.value=state.apuesta;render()}}));
 /* Rangos */
 pD.body.replaceChildren();const bins=[['0 %',x=>x===0],['1–25 %',x=>x>0&&x<=.25],['26–50 %',x=>x>.25&&x<=.5],['51–75 %',x=>x>.5&&x<=.75],['76–100 %',x=>x>.75]];
 const cnt=bins.map(([l,fn])=>({l,c:S.filter(x=>fn(x.avance)).length}));const mx=Math.max(1,...cnt.map(o=>o.c));
 const cols=put(pD.body,'div','tb-cols');cnt.forEach(o=>{const c=put(cols,'div','tb-col');c.tabIndex=0;put(c,'span','tb-colval',o.c);const t=put(c,'span','tb-coltrack');const b=put(t,'span','tb-colbar');b.style.height=(100*o.c/mx)+'%';b.style.background=SEQ;put(c,'span','tb-collab',o.l);c.setAttribute('aria-label',o.l+': '+o.c+' indicadores');const lines=[o.l,o.c+' indicadores'];c.addEventListener('mouseenter',e=>showTip(e,lines));c.addEventListener('mouseleave',hideTip)});
 /* Entidades: reparto equitativo del aporte de cada indicador */
 pE.body.replaceChildren();const agg=new Map();let tot=0;
 S.forEach(x=>{const E=ents(x);if(!E.length||!x.avance)return;const part=x.avance/E.length;tot+=x.avance;E.forEach(e=>{const o=agg.get(e.n)||{n:e.n,t:e.t,v:0,ind:new Set()};o.v+=part;o.ind.add(x.id);agg.set(e.n,o)})});
 let rows=[...agg.values()].filter(o=>!state.tipo||o.t===state.tipo).sort((a,b)=>b.v-a.v);
 const showAll=pE.p.dataset.all==='1';const top=showAll?rows:rows.slice(0,15);const mxE=Math.max(...rows.map(o=>o.v/tot),0.0001);
 if(!rows.length)put(pE.body,'p','tb-note','No hay entidades con aporte para estos filtros.');
 top.forEach(o=>{const share=tot?o.v/tot:0;barRow(pE.body,{label:short(o.n),value:share,max:mxE,color:o.t==='g'?SEQ:'#257de0',valueText:pct(share),active:state.entidad===o.n,lines:[o.n,(o.t==='g'?'Gobernación del Amazonas':'Entidad u organización aliada'),'Aporte: '+pct(share)+' del avance mostrado',o.ind.size+' indicador(es): '+[...o.ind].sort((a,b)=>a-b).join(', '),'Clic para filtrar'],onClick:()=>{state.entidad=state.entidad===o.n?'':o.n;sE.value=state.entidad;render()}})});
 if(rows.length>15){const m=put(pE.body,'button','tb-more',showAll?'Mostrar solo las 15 principales':'Mostrar las '+rows.length+' entidades');m.type='button';m.addEventListener('click',()=>{pE.p.dataset.all=showAll?'0':'1';render()})}
 const lg=put(pE.body,'div','tb-legend');[[SEQ,'Dependencias de la Gobernación'],['#257de0','Entidades y organizaciones aliadas']].forEach(([c,t])=>{const i=put(lg,'span','tb-leg');put(i,'span','tb-sw').style.background=c;i.append(t)});
 /* Indicadores */
 pI.body.replaceChildren();const si=[...S].sort((a,b)=>b.avance-a.avance||a.id-b.id);
 si.forEach(x=>barRow(pI.body,{label:String(x.id).padStart(2,'0')+' · '+x.nombre,value:x.avance,max:1,color:colorOf(x.apuesta),valueText:pct(x.avance),lines:[String(x.id).padStart(2,'0')+' · '+x.nombre,apShort(x.apuesta),'Avance: '+pct(x.avance),'Aportan: '+(ents(x).map(e=>short(e.n)).slice(0,4).join(', ')||'sin evidencia publicada')]}));
 /* Tabla */
 tbl.replaceChildren();const t=put(tbl,'table');const hr=put(put(t,'thead'),'tr');['#','Indicador','Apuesta','Avance','Entidades que aportan'].forEach(h=>put(hr,'th','',h).scope='col');
 const tb=put(t,'tbody');si.forEach(x=>{const r=put(tb,'tr');put(r,'td','',x.id);put(r,'td','',x.nombre);put(r,'td','',apShort(x.apuesta));put(r,'td','',pct(x.avance));put(r,'td','',ents(x).map(e=>short(e.n)).join('; ')||'—')});
}
render();
window.podTableroApi={estado:state,render};
})();
