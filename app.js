const KEY='mibebe.v1',OZ=29.5735,$=s=>document.querySelector(s);
const TABS=[['home','🏠','Inicio'],['sleep','🌙','Sueño'],['feed','🍼','Comida'],['diaper','💧','Pañales'],['hist','📅','Historial'],['stats','📊','Stats']];
const FEED={breast:'Lactancia materna',pumped:'Leche materna extraída',formula:'Fórmula'},DIA={pee:'Orina',poop:'Deposición',both:'Orina y deposición'};
const ICON={sleep:'😴',feed:'🍼',diaper:'💧'},NAME={sleep:'sueño',feed:'toma',diaper:'pañal'};
let S={recs:[]};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.recs))S=x}catch(e){}
let tab='home',hd=dkey(new Date()),cur=null;
function pad(n){return String(n).padStart(2,'0')}
function dkey(d){d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function tl(d){d=new Date(d);return pad(d.getHours())+':'+pad(d.getMinutes())}
function dtl(d){return dkey(d)+'T'+tl(d)}
function oz(ml){return (ml/OZ).toFixed(1)}
function dur(a,b){return Math.max(0,new Date(b)-new Date(a))}
function fmt(ms){const m=Math.round(ms/60000),h=Math.floor(m/60);return h?h+' h '+pad(m%60)+' min':m+' min'}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function dlong(d){return new Date(d).toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function dlabel(k){return k==dkey(new Date())?'Hoy':new Date(k+'T00:00').toLocaleDateString('es',{weekday:'short',day:'numeric',month:'short'})}
function night(t){const h=new Date(t).getHours();return h>=19||h<6}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('⚠️ No se pudo guardar')}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}
function active(){return S.recs.find(r=>r.type=='sleep'&&!r.end)}
function sum(k){const o={sleep:0,feeds:0,ml:0,wet:0,poop:0,diapers:0,any:false};
 S.recs.forEach(r=>{if(dkey(r.t)!=k)return;o.any=true;
  if(r.type=='sleep')o.sleep+=dur(r.t,r.end||new Date());
  else if(r.type=='feed'){o.feeds++;o.ml+=+r.ml||0}
  else{o.diapers++;if(r.sub!='poop')o.wet++;if(r.sub!='pee')o.poop++}});return o}
function card(ic,l,v,c,sub){return `<div class="card ${c}">${ic} ${l}<b>${v}</b>${sub?`<small>${sub}</small>`:''}</div>`}
function row(r){let t,d;
 if(r.type=='sleep'){t=night(r.t)?'Sueño nocturno':'Siesta';d=r.end?`${tl(r.t)} → ${tl(r.end)} · ${fmt(dur(r.t,r.end))}`:`Desde ${tl(r.t)} · durmiendo…`}
 else if(r.type=='feed'){t=FEED[r.sub];d=tl(r.t)+(r.ml?` · ${r.ml} ml / ${oz(r.ml)} oz`:'')}
 else{t=DIA[r.sub];d=tl(r.t)}
 if(r.note)d+=' · '+esc(r.note);
 return `<div class="row ${r.type}"><b>${ICON[r.type]}</b><div><strong>${t}</strong><small>${d}</small></div><button data-edit="${r.id}" aria-label="Editar">✏️</button></div>`}
function recent(L,n){return L.slice().sort((a,b)=>b.t.localeCompare(a.t)).slice(0,n)}
function dayStats(s){return card('😴','Sueño',fmt(s.sleep),'sleep')+card('🍼','Tomas',s.feeds,'feed')+card('🥛','Leche',s.ml+' ml','feed',oz(s.ml)+' oz')+card('💧','Mojados',s.wet,'diaper')+card('💩','Deposiciones',s.poop,'diaper')}
function home(){const s=sum(dkey(new Date())),a=active(),L=recent(S.recs,6);
 return `<h1>Mi Bebé 💙</h1><p class="date">${dlong(new Date())}</p><div class="grid">${dayStats(s)}</div>
 <div class="quick"><button class="big sleep" data-act="sleeptoggle">${a?'☀️ Despertó':'🌙 Se durmió'}</button><button class="big feed" data-new="feed">🍼 Registrar toma</button><button class="big diaper" data-new="diaper">💧 Registrar pañal</button></div>
 <h3>Últimas actividades</h3>${L.length?L.map(row).join(''):'<p class="empty">Aún no hay registros.</p>'}
 <h3>Copia de seguridad</h3><button class="sec" data-act="export">⬇️ Exportar datos (JSON)</button><button class="sec" data-act="import">⬆️ Importar datos (JSON)</button>`}
function group(type){const L=recent(S.recs.filter(r=>r.type==type),80);if(!L.length)return '<p class="empty">Aún no hay registros.</p>';
 let h='',k='';L.forEach(r=>{const d=dkey(r.t);if(d!=k){k=d;const s=sum(k);h+=`<h3>${dlabel(k)}<small>${type=='sleep'?fmt(s.sleep):type=='feed'?`${s.feeds} tomas · ${s.ml} ml / ${oz(s.ml)} oz`:`${s.wet} mojados · ${s.poop} deposic.`}</small></h3>`}h+=row(r)});return h}
function sleepV(){const a=active();
 return `<h1>Sueño 🌙</h1>`+(a?`<div class="card sleep" style="margin:14px 0;text-align:center">Durmiendo desde las ${tl(a.t)}<br><span id="timer">${fmt(dur(a.t,new Date()))}</span></div><button class="big sleep" data-act="sleeptoggle">☀️ Finalizar sueño</button>`:`<p class="date">Toca para registrar al instante.</p><button class="big sleep" data-act="sleeptoggle">🌙 Iniciar sueño</button>`)+
 `<button class="sec" data-new="sleep">✏️ Registrar sueño manual</button><h3>Historial de siestas y sueño nocturno</h3>`+group('sleep')}
function listV(type){const s=sum(dkey(new Date()));
 return type=='feed'?`<h1>Alimentación 🍼</h1><div class="card feed" style="margin:14px 0">Hoy: <b>${s.feeds} tomas</b>${s.ml} ml / ${oz(s.ml)} oz</div><button class="big feed" data-new="feed">+ Registrar toma</button><h3>Historial de tomas</h3>${group('feed')}`
 :`<h1>Pañales 💧</h1><div class="card diaper" style="margin:14px 0">Hoy: <b>${s.diapers} cambios</b>${s.wet} mojados · ${s.poop} deposiciones</div><button class="big diaper" data-new="diaper">+ Registrar cambio</button><h3>Historial diario</h3>${group('diaper')}`}
function histV(){const L=S.recs.filter(r=>dkey(r.t)==hd).sort((a,b)=>b.t.localeCompare(a.t));
 return `<h1>Historial 📅</h1><div class="nav" style="margin:14px 0"><button data-day="-1">‹</button><input type="date" id="hd" value="${hd}"><button data-day="1">›</button></div>
 <p class="date">${dlong(hd+'T00:00')}</p><div class="grid">${dayStats(sum(hd))}</div>
 <div class="two" style="margin-top:10px"><button class="sec" data-newd="sleep">+ Sueño</button><button class="sec" data-newd="feed">+ Toma</button><button class="sec" data-newd="diaper">+ Pañal</button></div>
 <h3>Registros del día</h3>${L.length?L.map(row).join(''):'<p class="empty">No hay registros en esta fecha.</p>'}`}
function statsV(){const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dkey(d);return{k,s:sum(k)}});
 const w=days.filter(d=>d.s.any),n=w.length,avg=f=>n?w.reduce((a,d)=>a+f(d.s),0)/n:0;
 const wd=k=>new Date(k+'T00:00').toLocaleDateString('es',{weekday:'short'});
 const bars=(f,c)=>{const m=Math.max(...days.map(d=>f(d.s)),1);return `<div class="bars">${days.map(d=>`<div><span class="${c}" style="height:${f(d.s)/m*100}%"></span><small>${wd(d.k)}</small></div>`).join('')}</div>`};
 if(!n)return `<h1>Estadísticas 📊</h1><p class="empty">Aún no hay registros en los últimos 7 días.</p>`;
 const ml=avg(s=>s.ml);
 return `<h1>Estadísticas 📊</h1><p class="date">Últimos 7 días (promedios sobre ${n} día${n>1?'s':''} con registros)</p><div class="grid">${card('😴','Sueño / día',fmt(avg(s=>s.sleep)),'sleep')}${card('🍼','Tomas / día',avg(s=>s.feeds).toFixed(1),'feed')}${card('🥛','Leche / día',Math.round(ml)+' ml','feed',oz(ml)+' oz')}${card('💧','Pañales / día',avg(s=>s.diapers).toFixed(1),'diaper')}</div>
 <h3>Horas de sueño</h3>${bars(s=>s.sleep,'sleep')}<h3>Leche (ml)</h3>${bars(s=>s.ml,'feed')}
 <h3>Comparación diaria</h3><div class="card"><table><tr><th></th><th>Sueño</th><th>Tomas</th><th>ml</th><th>Pañales</th></tr>${days.map(d=>`<tr><td>${wd(d.k)} ${d.k.slice(8)}</td><td>${(d.s.sleep/36e5).toFixed(1)} h</td><td>${d.s.feeds}</td><td>${d.s.ml}</td><td>${d.s.diapers}</td></tr>`).join('')}</table></div>`}
const VIEWS={home,sleep:sleepV,feed:()=>listV('feed'),diaper:()=>listV('diaper'),hist:histV,stats:statsV};
function render(){$('#tabs').innerHTML=TABS.map(t=>`<button data-tab="${t[0]}" class="${tab==t[0]?'on':''}"><i>${t[1]}</i>${t[2]}</button>`).join('');$('#app').innerHTML=VIEWS[tab]()}
function closeM(){$('#modal').hidden=true;$('#modal').innerHTML='';cur=null}
function openForm(type,id,day){const r=id?S.recs.find(x=>x.id==id):null;if(r)type=r.type;cur=r;
 const now=day?new Date(day+'T'+tl(new Date())):new Date();let h=`<form id="f"><h2>${r?'Editar':'Nuevo'} ${NAME[type]} ${ICON[type]}</h2>`;
 if(type=='sleep')h+=`<label>Inicio<input type="datetime-local" name="t" value="${dtl(r?r.t:now)}" required></label><label>Fin${r&&!r.end?' (aún durmiendo)':''}<input type="datetime-local" name="end" value="${r&&r.end?dtl(r.end):''}"></label>`;
 else{h+=`<label>Hora<input type="datetime-local" name="t" value="${dtl(r?r.t:now)}" required></label>`;const o=type=='feed'?FEED:DIA;
  h+=`<div class="chips">`+Object.keys(o).map((k,i)=>`<label><input type="radio" name="sub" value="${k}" ${(r?r.sub==k:i==0)?'checked':''}><span>${o[k]}</span></label>`).join('')+`</div>`}
 if(type=='feed')h+=`<div id="amt" class="two"><label>Cantidad (ml)<input name="ml" type="number" inputmode="decimal" min="0" step="1" value="${r&&r.ml||''}"></label><label>Cantidad (oz)<input name="oz" type="number" inputmode="decimal" min="0" step="0.1" value="${r&&r.ml?oz(r.ml):''}"></label></div>`;
 h+=`<label>Observaciones<textarea name="note" rows="2">${esc(r?r.note:'')}</textarea></label><button class="big save">Guardar</button><button type="button" class="ghost" data-close>Cancelar</button>${r?'<button type="button" class="del" data-del>Eliminar registro</button>':''}</form>`;
 const m=$('#modal');m.innerHTML=h;m.hidden=false;const f=$('#f');
 const sync=()=>{const a=$('#amt');if(a){const c=f.sub.value=='breast';a.hidden=c;a.style.display=c?'none':''}};sync();
 f.addEventListener('change',sync);
 if(type=='feed'){f.ml.addEventListener('input',()=>f.oz.value=f.ml.value?oz(+f.ml.value):'');f.oz.addEventListener('input',()=>f.ml.value=f.oz.value?Math.round(f.oz.value*OZ):'')}
 f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f),t=new Date(d.get('t'));if(isNaN(t))return toast('Hora no válida');
  const o=r||{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type};const ot={...o};
  o.t=t.toISOString();o.note=(d.get('note')||'').trim();
  if(type=='sleep'){const e2=d.get('end');if(e2){const en=new Date(e2);if(en<t)return toast('El fin es anterior al inicio');o.end=en.toISOString()}else if(!r)return toast('Indica la hora de fin');else delete o.end}
  else{o.sub=d.get('sub');if(type=='feed'){const ml=Math.round(+d.get('ml')||0);if(o.sub!='breast'&&ml<=0){if(r)Object.assign(o,ot);return toast('Indica la cantidad')}o.ml=o.sub=='breast'?0:ml}}
  if(!r)S.recs.push(o);save();closeM();render();toast('Guardado ✓')})}
function sleepToggle(){const a=active();if(a){a.end=new Date().toISOString();toast('Sueño finalizado: '+fmt(dur(a.t,a.end)))}else{S.recs.push({id:Date.now().toString(36),type:'sleep',t:new Date().toISOString(),note:''});toast('Sueño iniciado')}save();render()}
async function exportJ(){const blob=new Blob([JSON.stringify({app:'mibebe',v:1,exported:new Date().toISOString(),recs:S.recs},null,1)],{type:'application/json'}),name=`mi-bebe-${dkey(new Date())}.json`;
 try{const file=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name=='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Archivo exportado')}
function importJ(file){const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(rd.result),L=(Array.isArray(j)?j:j.recs);if(!Array.isArray(L))throw 0;
 const ok=L.filter(r=>r&&r.id&&ICON[r.type]&&!isNaN(new Date(r.t))),ids=new Set(S.recs.map(r=>r.id)),nw=ok.filter(r=>!ids.has(r.id));
 if(!ok.length)throw 0;if(!confirm(`Se añadirán ${nw.length} registros nuevos (${ok.length-nw.length} ya existían). ¿Continuar?`))return;
 S.recs.push(...nw);save();render();toast('Importados '+nw.length+' registros ✓')}catch(e){toast('Archivo no válido')}};rd.readAsText(file)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&$('#modal')==e.target.closest('#modal')&&0)return;
 if(e.target.id=='modal'){closeM();return}if(!b)return;const D=b.dataset;
 if(D.tab){tab=D.tab;render();scrollTo(0,0)}
 else if(D.new)openForm(D.new);else if(D.newd)openForm(D.newd,null,hd);else if(D.edit)openForm(null,D.edit);
 else if(D.act=='sleeptoggle')sleepToggle();else if(D.act=='export')exportJ();else if(D.act=='import')$('#file').click();
 else if(D.day!==undefined){const d=new Date(hd+'T00:00');d.setDate(d.getDate()+ +D.day);hd=dkey(d);render()}
 else if('close' in D)closeM();
 else if('del' in D&&cur&&confirm('¿Eliminar este registro?')){S.recs=S.recs.filter(x=>x!==cur);save();closeM();render();toast('Eliminado')}});
document.addEventListener('change',e=>{if(e.target.id=='hd'&&e.target.value){hd=e.target.value;render()}if(e.target.id=='file'&&e.target.files[0]){importJ(e.target.files[0]);e.target.value=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#modal').hidden)render()});
setInterval(()=>{const a=active(),el=$('#timer');if(a&&el)el.textContent=fmt(dur(a.t,new Date()))},1000);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
render();
