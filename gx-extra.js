/* Galenario · extras: portada con temas al azar y glosario por materias. */
(function(){
const NS='http://www.w3.org/2000/svg';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mat=t=>t.m||'fisiologia';
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* Etiqueta corta en máximo 2 renglones de ~16 caracteres. */
function label(t){
 let s=t.t.split(':')[0].trim();
 const w=s.split(/\s+/),L=[''];
 for(const x of w){const c=L[L.length-1];if(!c)L[L.length-1]=x;else if((c+' '+x).length<=16)L[L.length-1]=c+' '+x;else L.push(x)}
 if(L.length>2){L.length=2;L[1]=L[1].replace(/\s+(y|e|de|del|la|el|en|con|a)$/i,'')}
 L[L.length-1]=L[L.length-1].replace(/\s+(y|e|de|del|la|el|en|con|a)$/i,'')||L[L.length-1];
 return L;
}

function hero(T,G){
 const svg=document.querySelector('.art svg');if(!svg||!T.length)return;
 const cards=[...svg.querySelectorAll('g')].filter(g=>g.querySelectorAll('rect').length===2&&g.querySelector('text'));
 if(!cards.length)return;
 /* Temas distintos, de materias distintas cuando se puede. */
 const pick=[],used=new Set();
 for(const t of shuf(T)){if(pick.length>=cards.length)break;if(!used.has(mat(t))){pick.push(t);used.add(mat(t))}}
 for(const t of shuf(T)){if(pick.length>=cards.length)break;if(!pick.includes(t))pick.push(t)}
 svg.removeAttribute('role');
 svg.setAttribute('aria-label','Galenario: tarjetas con temas al azar de la biblioteca');
 cards.forEach((g,i)=>{
  const t=pick[i];if(!t)return;
  const [box,band]=g.querySelectorAll('rect'),tx=g.querySelector('text');
  const y=+box.getAttribute('y'),h=+box.getAttribute('height'),bh=+band.getAttribute('height');
  const cy=y+bh+(h-bh)/2,L=label(t),x=tx.getAttribute('x');
  band.setAttribute('fill',(G.COL||{})[mat(t)]||'#d4a02a');
  tx.textContent='';tx.setAttribute('font-size',L.length>1?'13.5':'15');
  L.forEach((s,k)=>{const sp=document.createElementNS(NS,'tspan');sp.setAttribute('x',x);sp.setAttribute('y',L.length>1?(cy-2+k*16).toFixed(1):(cy+5).toFixed(1));sp.textContent=s;tx.appendChild(sp)});
  const a=document.createElementNS(NS,'a');a.setAttribute('href','#'+t.id);a.setAttribute('class','hcard');
  const ti=document.createElementNS(NS,'title');ti.textContent=`Abrir: ${t.t} (${(G.LAB||{})[mat(t)]||''})`;a.appendChild(ti);
  g.parentNode.insertBefore(a,g);a.appendChild(g);
 });
 if(!document.querySelector('.arthint')){const p=document.createElement('p');p.className='arthint';p.textContent='Cada vez que entras salen temas distintos de la biblioteca. Toca una tarjeta para abrirlo.';svg.after(p)}
}

/* Glosario: términos originales + "¿Qué es…?" de las flashcards, con su materia. */
function glosario(T,G){
 const ir=()=>{if(location.hash!=='#glosario')return;const gl=document.getElementById('gl');if(!gl||gl.dataset.gx)return;gl.dataset.gx=1;gl.innerHTML='<p role="status">Cargando glosario…</p>';
  G.cargar('datos/glosario.js').then(()=>glosarioVer(G,gl),()=>{delete gl.dataset.gx;gl.innerHTML='<p>No se pudo cargar el glosario. Revisa tu conexión y vuelve a entrar.</p>'})};
 addEventListener('hashchange',ir);ir();
}
function glosarioVer(G,gl){
 const items=window.GXL.map(([term,def,m,id])=>({term,def,m,t:id?{id}:null}));
 const mats=(G.MATS||[]).filter(m=>items.some(i=>i.m===m));
 if(items.some(i=>i.m==='general'))mats.push('general');
 const lab=m=>m==='general'?'General':(G.LAB||{})[m]||m,col=m=>m==='general'?'#546e7a':(G.COL||{})[m]||'#071530';
 const bar=document.createElement('div');bar.className='glbar';
 bar.innerHTML=`<p class="glcount"></p><div class="glchips" role="group" aria-label="Filtrar el glosario por materia"><button type="button" data-m="" aria-pressed="true">Todo <span>${items.length}</span></button>${mats.map(m=>`<button type="button" data-m="${m}" aria-pressed="false" style="--gc:${col(m)}">${lab(m)} <span>${items.filter(i=>i.m===m).length}</span></button>`).join('')}</div><input type="search" class="glq" placeholder="Busca un término…" aria-label="Buscar en el glosario">`;
 gl.before(bar);
 let cur='',q='';
 const draw=()=>{
  const L=items.filter(i=>(!cur||i.m===cur)&&(!q||norm(i.term+' '+i.def).includes(q)));
  bar.querySelector('.glcount').textContent=`${L.length} ${L.length===1?'término':'términos'}${cur?' de '+lab(cur):' en todas las materias'}. Crece con cada tanda de temas.`;
  gl.innerHTML=L.length?L.map(i=>`<div style="--gc:${col(i.m)}"><dt>${esc(i.term)} <small class="gltag">${lab(i.m)}</small></dt><dd>${i.def}${i.t?` <a class="glgo" href="#${i.t.id}">Ver tema →</a>`:''}</dd></div>`).join(''):'<p>No encontré ese término. Prueba con otra palabra.</p>';
 };
 bar.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;cur=b.dataset.m;bar.querySelectorAll('button[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw()});
 bar.querySelector('.glq').addEventListener('input',e=>{q=norm(e.target.value.trim());draw()});
 draw();
}

/* ===== Progreso guardado en el navegador (sin cuentas) ===== */
const KEY='gal-prog';let MEM=null,CAN=true;
function load(){if(MEM)return MEM;let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){CAN=false}
 d=d||{q:{},fc:{},read:{}};d.q=d.q||{};d.fc=d.fc||{};d.read=d.read||{};
 try{JSON.parse(localStorage.getItem('gal-seen')||'[]').forEach(id=>{d.read[id]=d.read[id]||1})}catch(e){}
 return MEM=d}
function save(){try{localStorage.setItem(KEY,JSON.stringify(MEM))}catch(e){CAN=false}}
function progreso(T,G){
 const byId={};T.forEach(t=>byId[t.id]=t);
 const cur=()=>{const h=decodeURIComponent(location.hash.slice(1));return byId[h]?h:null};
 /* Tema abierto = leído. */
 const onRoute=()=>{const id=cur();if(id){const d=load();if(!d.read[id]){d.read[id]=Date.now();save()}setTimeout(()=>bestNote(id),30)}
  if(location.hash==='#progreso')draw();homeCard()};
 addEventListener('hashchange',onRoute);addEventListener('gx:tema',onRoute);
 /* Quiz: al terminar las 10 se guarda el puntaje. */
 document.addEventListener('change',e=>{const r=e.target;if(r.type!=='radio'||!r.closest('.qq'))return;
  setTimeout(()=>{const qz=r.closest('.quiz');if(!qz)return;const all=qz.querySelectorAll('.qq'),dn=qz.querySelectorAll('.qq[data-done]');
   if(dn.length!==all.length)return;const ok=qz.querySelectorAll('.qq[data-ok="1"]').length,id=(r.name||'').replace(/-q\d+$/,'');if(!byId[id])return;
   const d=load(),o=d.q[id]||{best:0,n:0};if(!qz.dataset.saved){o.n++;qz.dataset.saved=1}o.last=ok;o.tot=all.length;if(ok>=o.best)o.best=ok;o.at=Date.now();d.q[id]=o;save();bestNote(id,true)},20)});
 /* Flashcards: cada tarjeta volteada cuenta como repasada. */
 document.addEventListener('click',e=>{const b=e.target.closest('.fc');if(!b)return;const id=cur();if(!id)return;
  const i=[...b.parentElement.querySelectorAll('.fc')].indexOf(b);const d=load(),a=d.fc[id]||[];if(i>=0&&!a.includes(i)){a.push(i);d.fc[id]=a;save()}});
 function bestNote(id,fresh){const qz=document.querySelector('#tema .quiz');if(!qz)return;const o=load().q[id];
  let p=document.querySelector('#tema .bestnote');if(!p){p=document.createElement('p');p.className='bestnote';qz.before(p)}
  p.innerHTML=o?`🏆 Tu mejor puntaje en este quiz: <b>${o.best}/${o.tot||10}</b> · intentos: ${o.n}${fresh?' · <b>¡Guardado!</b>':''} · <a href="#progreso">Ver mi progreso →</a>`:'Contesta las 10 preguntas y tu puntaje se guarda en <a href="#progreso">Mi progreso</a>.'}
 const stats=L=>{const d=load();const done=L.filter(t=>d.q[t.id]),read=L.filter(t=>d.read[t.id]);
  const pct=done.length?Math.round(done.reduce((s,t)=>s+d.q[t.id].best/(d.q[t.id].tot||10),0)/done.length*100):0;
  const fc=L.reduce((s,t)=>s+Math.min((d.fc[t.id]||[]).length,(t.nc||15)),0),fct=L.reduce((s,t)=>s+((t.nc||15)),0);
  return {done,read,pct,fc,fct}};
 function homeCard(){const box=document.getElementById('subjects');if(!box)return;let c=document.getElementById('progcard');
  if(!c){c=document.createElement('a');c.id='progcard';c.href='#progreso';c.className='progcard';box.after(c)}
  const s=stats(T);c.innerHTML=`<span>📈 Mi progreso</span><b>${s.read.length} de ${T.length} temas leídos · ${s.done.length} quizzes completados${s.done.length?` · promedio ${s.pct}%`:''}</b><i>Ver detalle →</i>`}
 function draw(){const el=document.getElementById('prog');if(!el)return;const d=load(),s=stats(T);
  const mats=(G.MATS||[]).filter(m=>T.some(t=>mat(t)===m));
  const bar=(v,col)=>`<div class="pbar"><i style="width:${Math.max(0,Math.min(100,v))}%;background:${col}"></i></div>`;
  const weak=T.filter(t=>d.q[t.id]&&d.q[t.id].best<8).sort((a,b)=>d.q[a.id].best-d.q[b.id].best);
  el.innerHTML=`${CAN?'':'<p class="keynote">Este navegador no permite guardar datos aquí, así que el progreso se borra al cerrar la página.</p>'}
  <div class="ptiles"><div><b>${s.read.length}<small>/${T.length}</small></b><span>temas leídos</span></div><div><b>${s.done.length}<small>/${T.length}</small></b><span>quizzes completados</span></div><div><b>${s.pct}%</b><span>promedio de tus mejores puntajes</span></div><div><b>${s.fc}<small>/${s.fct}</small></b><span>flashcards repasadas</span></div></div>
  <h3>Por materia</h3><div class="pmats">${mats.map(m=>{const L=T.filter(t=>mat(t)===m),x=stats(L),col=(G.COL||{})[m];return `<a class="pmat" href="#${m}" style="--gc:${col}"><b>${(G.LAB||{})[m]}</b><small>Quizzes: ${x.done.length}/${L.length}${x.done.length?` · promedio ${x.pct}%`:''}</small>${bar(x.done.length/L.length*100,col)}<small>Temas leídos: ${x.read.length}/${L.length}</small>${bar(x.read.length/L.length*100,col+'99')}</a>`}).join('')}</div>
  ${weak.length?`<h3>Para repasar (menos de 8/10)</h3><div class="ig-topics">${weak.map(t=>`<a href="#${t.id}">${esc(t.t)} · ${d.q[t.id].best}/${d.q[t.id].tot||10}</a>`).join('')}</div>`:''}
  <h3>Tus quizzes</h3>${s.done.length?`<div class="plist">${T.filter(t=>d.q[t.id]).sort((a,b)=>d.q[b.id].at-d.q[a.id].at).map(t=>{const o=d.q[t.id];return `<a href="#${t.id}" style="--gc:${(G.COL||{})[mat(t)]}"><span>${esc(t.t)}</span><b>${o.best}/${o.tot||10}</b></a>`}).join('')}</div>`:'<p>Todavía no completas ningún quiz. Abre un tema, contesta sus 10 preguntas y aquí aparecerá tu puntaje.</p>'}
  <p class="pnote">Tu progreso se guarda solo en este navegador y este dispositivo: no necesitas cuenta y nadie más lo ve. Si cambias de celular o borras los datos del navegador, empieza de cero.</p>
  <button type="button" class="preset">Borrar mi progreso</button>`;
  el.querySelector('.preset').onclick=()=>{if(confirm('¿Seguro que quieres borrar todo tu progreso? No se puede deshacer.')){MEM={q:{},fc:{},read:{}};save();try{localStorage.removeItem('gal-seen')}catch(e){}draw();homeCard()}};
 }
 onRoute();
}

/* ===== Videos de Instagram dentro de la página ===== */
const emb=u=>{const m=/\/(?:reel|p)\/([A-Za-z0-9_-]+)/.exec(u||'');return m?`https://www.instagram.com/reel/${m[1]}/embed/`:null};
const frame=(u,t)=>{const e=emb(u);return e?`<div class="igf"><iframe src="${e}" title="${esc(t||'Video de @santiagomed__')}" loading="lazy" allowtransparency="true" scrolling="no"></iframe></div>`:''};
function videos(T){
 const byId={};T.forEach(t=>byId[t.id]=t);
 const onRoute=()=>{const id=decodeURIComponent(location.hash.slice(1));if(!byId[id])return;
  setTimeout(()=>{const box=document.querySelector('#tema .vid');
   if(box&&!box.dataset.gx){box.dataset.gx=1;const L=(window.GXV||{})[id]||[];if(L[0])box.insertAdjacentHTML('beforeend',frame(L[0].u,L[0].t))}
   const pr=(window.GXV_PROX||{})[id];
   if(!box&&pr&&!document.querySelector('#tema .vidprox')){const q=document.querySelector('#tema .quiz')||document.querySelector('#tema .mnemo');
    if(q)q.insertAdjacentHTML('beforebegin',`<div class="vid vidprox"><b>🎬 Este tema tiene video</b><p style="margin:4px 0 0">Sale en Instagram el ${esc(pr)}. <a href="https://www.instagram.com/santiagomed__/" target="_blank" rel="noopener">Sigue a @SantiagoMed__ para verlo →</a></p></div>`)}
  },40)};
 addEventListener('gx:tema',onRoute);onRoute();
 /* Pestaña Instagram: los videos más recientes. */
 const ig=document.querySelector('#instagram .keynote')||document.querySelector('#instagram .ig-grid');const L=window.GXV_IG||[];
 if(ig&&L.length&&!document.getElementById('igvids')){
  const topicOf=u=>Object.keys(window.GXV||{}).find(k=>byId[k]&&(window.GXV[k]||[]).some(v=>v.u===u));
  ig.insertAdjacentHTML('afterend',`<h3 id="igvids" style="margin-top:26px">Nuestros videos más vistos</h3><p style="color:var(--mut);margin:4px 0 0">Los favoritos de la comunidad. Míralos aquí mismo y abre el tema en Galenario para estudiarlo a fondo.</p><div class="igvids">${L.map(v=>{const k=topicOf(v.u);return `<div>${frame(v.u,v.t)}<p><b>${esc(v.t)}</b>${k?` <a href="#${k}">Leer el tema en Galenario →</a>`:''}</p></div>`}).join('')}</div>`);
 }
 try{novedades(T,byId)}catch(e){console.error(e)}
}

/* Pestaña Instagram: nuevos videos, próximos videos y nuevos temas (datos en videos.js). */
function novedades(T,byId){
 const ig=document.querySelector('#instagram .keynote');if(!ig||document.getElementById('ignov'))return;
 const G=window.GX||{},V=window.GXV||{},TZ='America/Mexico_City';
 const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
 /* El código de un reel lleva dentro su fecha de publicación. */
 const when=u=>{const m=/\/(?:reel|p)\/([A-Za-z0-9_-]+)/.exec(u||'');if(!m)return 0;let n=0;for(const c of m[1].slice(0,11))n=n*64+AB.indexOf(c);return Math.floor(n/8388608)+1314220021721};
 const key=d=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
 const now=Date.now(),hoy=key(now),man=key(now+864e5);
 const day=d=>{const k=key(d),f=new Intl.DateTimeFormat('es-MX',{timeZone:TZ,weekday:'long',day:'numeric',month:'long'}).format(d);return k===hoy?'Hoy, '+f:k===man?'Mañana, '+f:f[0].toUpperCase()+f.slice(1)};
 const short=d=>new Intl.DateTimeFormat('es-MX',{timeZone:TZ,day:'numeric',month:'long'}).format(d);
 const hour=d=>new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'}).format(d);
 const seen={};Object.keys(V).forEach(k=>(V[k]||[]).forEach(v=>{if(!seen[v.u])seen[v.u]={v,k:byId[k]?k:'',d:when(v.u)}}));
 const N=Object.values(seen).sort((a,b)=>b.d-a.d).slice(0,9);
 const F=(window.GXV_FUT||[]).map(x=>({d:Date.parse(x[0]+':00-06:00'),t:x[1],k:byId[x[2]]?x[2]:''})).filter(x=>x.d>now).sort((a,b)=>a.d-b.d);
 const days=[];F.forEach(x=>{const k=key(x.d);let g=days.find(y=>y.k===k);if(!g){if(days.length>=3)return;days.push(g={k,d:x.d,L:[]})}g.L.push(x)});
 const NT=T.slice(-32).reverse();
 const go=k=>k?` <a href="#${k}">Leer el tema en Galenario →</a>`:'';
 const card=t=>`<a class="ntema" href="#${t.id}" style="--gc:${(G.COL||{})[mat(t)]||'#071530'}"><small>${esc((G.LAB||{})[mat(t)]||'')}</small><b>${esc(t.t)}</b></a>`;
 const secs=[];
 if(N.length)secs.push(['ignuevos','🆕 Nuevos videos',`<p class="igsub">Lo último que salió en @SantiagoMed__.</p><div class="igvids">${N.slice(0,3).map(x=>`<div>${frame(x.v.u,x.v.t)}<p><b>${esc(x.v.t)}</b><small class="igd">${short(x.d)}</small>${go(x.k)}</p></div>`).join('')}</div>${N.length>3?`<div class="iglist">${N.slice(3).map(x=>`<div><small class="igd">${short(x.d)}</small><b>${esc(x.v.t)}</b><span><a href="${esc(x.v.u)}" target="_blank" rel="noopener">Ver video →</a>${x.k?`<a href="#${x.k}">Leer el tema →</a>`:''}</span></div>`).join('')}</div>`:''}`]);
 if(days.length)secs.push(['igfuturos','📅 Próximos videos',`<p class="igsub">Lo que viene en los siguientes días. Hora del centro de México; las fechas pueden cambiar.</p><div class="igcal">${days.map(g=>`<div><h4>${day(g.d)}</h4>${g.L.map(x=>`<p><i>${hour(x.d)}</i><span><b>${esc(x.t)}</b>${x.k?`<a href="#${x.k}">Leer el tema →</a>`:''}</span></p>`).join('')}</div>`).join('')}</div>`]);
 if(NT.length)secs.push(['igtemas','📖 Nuevos temas',`<p class="igsub">Lo más reciente de la biblioteca, con flashcards y quiz.</p><div class="ntemas">${NT.slice(0,12).map(card).join('')}</div>${NT.length>12?`<details class="nmas"><summary>Ver ${NT.length-12} temas nuevos más</summary><div class="ntemas">${NT.slice(12).map(card).join('')}</div></details>`:''}`]);
 if(!secs.length)return;
 ig.insertAdjacentHTML('afterend',`<div id="ignov"><div class="igjump">${secs.map(s=>`<button type="button" data-go="${s[0]}">${s[1]}</button>`).join('')}</div>${secs.map(s=>`<section id="${s[0]}" class="igsec"><h3>${s[1]}</h3>${s[2]}</section>`).join('')}</div>`);
 document.querySelectorAll('#ignov [data-go]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'}));
}

function css(){
 if(document.getElementById('gx-extra-css'))return;
 const st=document.createElement('style');st.id='gx-extra-css';
 st.textContent=`.hcard{cursor:pointer}.hcard g{transition:transform .2s}.hcard:hover g,.hcard:focus g{filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.arthint{text-align:center;font-size:14px;opacity:.8;margin:6px 0 0}
.glbar{display:grid;gap:12px;margin:12px 0 4px}.glcount{margin:0;color:var(--mut)}
.glchips{display:flex;flex-wrap:wrap;gap:8px}
.glchips button{min-height:40px;padding:0 14px;border-radius:99px;border:2px solid var(--gc,#071530);background:var(--card);color:var(--ink);font-weight:700;cursor:pointer}
.glchips button span{opacity:.7;font-weight:600}
.glchips button[aria-pressed=true]{background:var(--gc,#071530);color:#fff}
.glq{max-width:420px;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)}
.gl div{border-left:4px solid var(--gc,transparent);padding-left:12px!important}
.gltag{font-size:12px;font-weight:700;color:#fff;background:var(--gc);border-radius:99px;padding:1px 8px;vertical-align:middle;white-space:nowrap}
.glgo{font-weight:700;white-space:nowrap}
.progcard{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:16px;padding:16px 20px;border-radius:14px;background:linear-gradient(120deg,#040c1f,#12305f);color:#fff!important;text-decoration:none}
.progcard span{font-weight:800}.progcard b{font-weight:600}.progcard i{font-style:normal;font-weight:800;margin-left:auto}
.bestnote{background:light-dark(#fff8e1,#3a3014);border:1px solid #f0c04a;border-radius:12px;padding:10px 14px;margin:10px 0}
.ptiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;margin:12px 0 8px}
.ptiles div{background:linear-gradient(150deg,#040c1f,#12305f);color:#fff;border-radius:16px;padding:16px}
.ptiles b{display:block;font:800 34px Fraunces,Georgia,serif}.ptiles small{font-size:18px;opacity:.75}.ptiles span{color:#d7e8f7}
.pmats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
.pmat{display:grid;gap:6px;background:var(--card);border:1px solid var(--line);border-left:6px solid var(--gc);border-radius:14px;padding:14px 16px;color:var(--ink);text-decoration:none}
.pmat b{color:var(--gc);font-size:18px}.pmat small{color:var(--mut)}
.pbar{height:10px;border-radius:99px;background:light-dark(#e3e9f0,#24313f);overflow:hidden}.pbar i{display:block;height:100%;border-radius:99px}
.plist{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:8px}
.plist a{display:flex;justify-content:space-between;gap:10px;padding:10px 14px;border:1px solid var(--line);border-left:5px solid var(--gc);border-radius:10px;background:var(--card);color:var(--ink);text-decoration:none}
.pnote{color:var(--mut);margin-top:20px}
#tema .vid>b{color:light-dark(#071530,#f5d583)}#tema .vid a{color:light-dark(#071530,#f5d583)}
.imges{position:relative;line-height:0}.imges img{display:block;width:100%}.imges svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.imges.orig svg{display:none}.imgbtn{position:relative;display:block;margin:8px 0 0 auto;line-height:1.2;font-size:12px;padding:5px 10px;border-radius:999px;border:0;background:rgba(7,21,48,.88);color:#fff;cursor:pointer}
.igf{position:relative;max-width:360px;margin:12px auto 0;border-radius:14px;overflow:hidden;background:#fff;border:1px solid var(--line)}
.igf iframe{display:block;width:100%;height:640px;border:0}
.igvids{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:18px;margin:12px 0 8px}
.igvids p{margin:8px 0 0;font-size:16px}.igvids p a{font-weight:700;white-space:nowrap}
.igjump{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0 0}
.igjump button{min-height:46px;padding:0 18px;border-radius:99px;border:2px solid #8134af;background:var(--card);color:var(--ink);font:inherit;font-weight:800;cursor:pointer}.igjump button:hover{background:#8134af;color:#fff}
.igsec{margin-top:30px;scroll-margin-top:90px}.igsec h3{margin:0}.igsub{color:var(--mut);margin:4px 0 12px}
.igd{display:block;color:var(--mut);font-weight:600;font-size:14px}
.iglist{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px;margin-top:16px}
.iglist>div{display:grid;gap:4px;align-content:start;background:var(--card);border:1px solid var(--line);border-left:5px solid #dd2a7b;border-radius:12px;padding:12px 14px}
.iglist span{display:flex;flex-wrap:wrap;gap:4px 16px}.iglist a,.igcal a{font-weight:700;font-size:15px}
.igcal{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px}
.igcal>div{background:var(--card);border:1px solid var(--line);border-top:5px solid #8134af;border-radius:14px;padding:16px}
.igcal h4{margin:0 0 6px;font-size:18px}.igcal p{display:grid;grid-template-columns:78px minmax(0,1fr);gap:10px;margin:0;padding:10px 0;border-top:1px solid var(--line);font-size:16px}
.igcal i{font-style:normal;font-weight:700;color:var(--mut);white-space:nowrap}.igcal p b,.igcal p a{display:block}
.ntemas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}
.ntema{display:grid;gap:4px;align-content:start;background:var(--card);border:1px solid var(--line);border-left:5px solid var(--gc);border-radius:12px;padding:12px 14px;color:var(--ink);text-decoration:none}.ntema:hover{border-color:var(--gc)}
.ntema small{justify-self:start;background:var(--gc);color:#fff;border-radius:99px;padding:1px 9px;font-size:12px;font-weight:700}
#calendario[hidden]{display:none!important}
.calsub{color:var(--mut);margin:0;max-width:40em}
.calbox{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:28px;margin-top:20px;align-items:start}
.calmes{background:linear-gradient(150deg,#040c1f,#12305f);color:#fff;border-radius:18px;padding:18px}
.calnav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.calnav h3{margin:0;font-size:20px;color:#f5d583}
.calnav button{width:44px;height:44px;border-radius:50%;border:1px solid #ffffff40;background:transparent;color:#fff;font-size:24px;line-height:1;cursor:pointer}.calnav button:disabled{opacity:.3;cursor:default}
.calsem,.calg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}.calsem{margin-bottom:4px}.calsem i{font-style:normal;font-weight:700;font-size:14px;color:#8fd0f8}
.calg>*{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:48px;padding:0;border-radius:10px;border:2px solid transparent;font:inherit;line-height:1.15;color:#fff}
.calg b{font-weight:600;font-size:16px}.calg span b{opacity:.6}.calg small{font-size:12px;font-weight:800}
.calg button{background:#d4a02a33;color:#f5d583;cursor:pointer}.calg button:hover{background:#d4a02a66}.calg button[aria-pressed=true]{background:#d4a02a;color:#071530}
.calg .hoy{border-color:#8fd0f8}.calmes button:focus-visible{outline:3px solid #f5d583;outline-offset:2px}
.caldia h3{margin:0}.caldia>p{margin:2px 0 12px;color:var(--mut);font-weight:700}
@media(max-width:860px){.calbox{grid-template-columns:minmax(0,1fr);gap:20px}}
.nmas{margin-top:12px}.nmas summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center}
.preset{min-height:44px;padding:0 18px;border-radius:99px;border:2px solid #c0392b;background:transparent;color:light-dark(#c0392b,#ff9a8f);font-weight:700;cursor:pointer}`;
 document.head.appendChild(st);
}

/* Imágenes: dibuja encima las etiquetas en español (window.GX_IMGES, de img-es.js) con botón para ver el original. */
function imgES(){
 const cv=document.createElement('canvas').getContext('2d');const F='"Helvetica Neue",Arial,sans-serif';
 const ex=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const build=(img)=>{const d=(window.GX_IMGES||{})[img.dataset.k];if(!d||img.dataset.es)return;img.dataset.es=1;
  const W=d.w,H=d.h;let g='';const hs=d.L.map(l=>l[3]).sort((a,b)=>a-b),mh=hs[hs.length>>1]||14;
  d.L.forEach(([x,y,w,h,t,bg,fg])=>{if(!t.trim()){g+=`<rect x="${x-2}" y="${y-2}" width="${w+4}" height="${h+4}" fill="${bg}"/>`;return}
   const fs=Math.min(h,mh*1.2)*0.9;cv.font=`${fs}px ${F}`;const tw=cv.measureText(t).width;
   const cx=x+w/2,side=cx<W*0.4?'end':cx>W*0.6?'start':'middle';
   const avail=side==='end'?x+w-3:side==='start'?W-3-x:2*Math.min(cx,W-cx)-6;const max=Math.min(w*1.3,avail);const fw=Math.max(Math.min(w,avail),Math.min(tw,max));
   const rx=side==='end'?x+w-fw:side==='start'?x:cx-fw/2;const tx=side==='end'?x+w:side==='start'?x:cx;
   g+=`<rect x="${(rx-3).toFixed(1)}" y="${(y-2).toFixed(1)}" width="${(fw+6).toFixed(1)}" height="${(h+4).toFixed(1)}" fill="${bg}"/><text x="${tx.toFixed(1)}" y="${(y+h*0.8).toFixed(1)}" font-size="${fs.toFixed(1)}" fill="${fg}" text-anchor="${side}"${tw>fw+0.5?` textLength="${fw.toFixed(1)}" lengthAdjust="spacingAndGlyphs"`:''}>${ex(t)}</text>`});
  const wr=document.createElement('div');wr.className='imges';img.parentNode.insertBefore(wr,img);wr.appendChild(img);
  wr.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" style="font-family:${ex(F)}">${g}</svg>`);
  wr.insertAdjacentHTML('afterend','<button type="button" class="imgbtn">Ver original (inglés)</button>');const b=wr.nextElementSibling;b.onclick=()=>{const on=wr.classList.toggle('orig');b.textContent=on?'Ver en español':'Ver original (inglés)'}};
 const run=()=>setTimeout(()=>document.querySelectorAll('figure.photo img[data-k]').forEach(build),60);
 addEventListener('gx:tema',run);run();
}

/* Dato Médico del día: sale de fuente/dato-dia.json; lo cambia la tanda nocturna. */
function dato(T){const a=document.getElementById('dato'),d=(window.GXD||{}).D,t=d&&T.find(x=>x.id===d.id);if(!a||!t)return;
 a.href='#'+t.id;a.innerHTML=`<b>Dato Médico del día</b><span>${esc(d.d)}</span><i>Abrir el tema: ${esc(t.t)} →</i>`;a.hidden=false}

/* Calendario de la portada: temas agregados cada día (GXD.N, sale de fuente/fechas.json; lo arma construir.js). */
function calendario(G){
 const N=(window.GXD||{}).N||{},X=(window.GXD||{}).T||[],box=document.getElementById('calendario'),dias=Object.keys(N).sort();
 if(!box||!dias.length)return;
 const f=(k,o)=>new Intl.DateTimeFormat('es-MX',{timeZone:'UTC',...o}).format(new Date(k+'T12:00:00Z')),may=s=>s[0].toUpperCase()+s.slice(1);
 const hoy=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const M=box.querySelector('#calmes'),L=box.querySelector('#caldia'),m0=dias[0].slice(0,7),ult=dias[dias.length-1],m1=[ult,hoy].sort()[1].slice(0,7);
 let sel=ult,mes=ult.slice(0,7);
 const cuantos=n=>n===1?'1 tema nuevo':n+' temas nuevos';
 const mover=d=>{const [a,m]=mes.split('-').map(Number);return new Date(Date.UTC(a,m-1+d,1)).toISOString().slice(0,7)};
 const verMes=()=>{const [a,m]=mes.split('-').map(Number),n=new Date(Date.UTC(a,m,0)).getUTCDate(),ini=(new Date(Date.UTC(a,m-1,1)).getUTCDay()+6)%7;let h='';
  for(let i=1;i<=n;i++){const k=mes+'-'+String(i).padStart(2,'0'),c=(N[k]||[]).length,st=i===1?` style="grid-column-start:${ini+1}"`:'',cl=k===hoy?' class="hoy"':'';
   h+=c?`<button type="button" data-d="${k}"${cl}${st} aria-pressed="${k===sel}" aria-label="${f(k,{day:'numeric',month:'long'})}: ${cuantos(c)}"><b>${i}</b><small>+${c}</small></button>`:`<span${cl}${st}><b>${i}</b></span>`}
  M.innerHTML=`<div class="calnav"><button type="button" data-m="-1" aria-label="Mes anterior"${mes<=m0?' disabled':''}>‹</button><h3>${may(f(mes+'-01',{month:'long',year:'numeric'}))}</h3><button type="button" data-m="1" aria-label="Mes siguiente"${mes>=m1?' disabled':''}>›</button></div><div class="calsem" aria-hidden="true">${['L','M','M','J','V','S','D'].map(d=>`<i>${d}</i>`).join('')}</div><div class="calg">${h}</div>`};
 const card=t=>`<a class="ntema" href="#${t.id}" style="--gc:${(G.COL||{})[mat(t)]||'#071530'}"><small>${esc((G.LAB||{})[mat(t)]||'')}</small><b>${esc(t.t)}</b></a>`;
 const verDia=()=>{const T=N[sel].map(i=>X[i]).filter(Boolean),A=T.slice(0,8),B=T.slice(8);
  L.innerHTML=`<h3>${sel===hoy?'Hoy, ':''}${sel===hoy?f(sel,{day:'numeric',month:'long'}):may(f(sel,{weekday:'long',day:'numeric',month:'long'}))}</h3><p>${cuantos(T.length)}</p><div class="ntemas">${A.map(card).join('')}</div>${B.length?`<details class="nmas"><summary>${B.length===1?'Ver 1 tema más':`Ver ${B.length} temas más`}</summary><div class="ntemas">${B.map(card).join('')}</div></details>`:''}`};
 M.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.m){const d=b.dataset.m;mes=mover(+d);verMes();const q=M.querySelector(`[data-m="${d}"]`);(q.disabled?M.querySelector('[data-m]:not(:disabled)'):q)?.focus()}
  else{sel=b.dataset.d;M.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',x===b));verDia()}});
 verMes();verDia();box.hidden=false;
}
window.GXE=function(c){const G=window.GX||{};css();try{calendario(G)}catch(e){console.error(e)}try{dato(c.T)}catch(e){console.error(e)}try{hero(c.T,G)}catch(e){console.error(e)}try{glosario(c.T,G)}catch(e){console.error(e)}try{progreso(c.T,G)}catch(e){console.error(e)}try{videos(c.T)}catch(e){console.error(e)}try{imgES()}catch(e){console.error(e)}};
})();
