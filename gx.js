/* Galenario · extensiones: materias, libros de referencia, flashcards extra y repaso por materia.
   Se carga antes del script principal de index.html. */
(function(){
const W='https://search.worldcat.org/search?q=';
const book=(t,q)=>({t,u:W+encodeURIComponent(q),k:'Libro de texto (bibliografía de referencia)'});

const BOOKS={
 moore:book('Moore, Dalley y Agur · Anatomía con orientación clínica','Moore Dalley Agur Anatomía con orientación clínica'),
 gray:book('Drake, Vogl y Mitchell · Gray. Anatomía para estudiantes','Gray Anatomía para estudiantes Drake Vogl Mitchell'),
 latarjet:book('Latarjet y Ruiz Liard · Anatomía humana','Latarjet Ruiz Liard Anatomía humana'),
 netter:book('Netter · Atlas de anatomía humana','Netter Atlas de anatomía humana'),
 rouviere:book('Rouvière y Delmas · Anatomía humana descriptiva, topográfica y funcional','Rouvière Delmas Anatomía humana descriptiva topográfica funcional'),
 guyton:book('Hall y Hall · Guyton y Hall. Tratado de fisiología médica','Guyton Hall Tratado de fisiología médica'),
 ganong:book('Barrett, Barman, Brooks y Yuan · Ganong. Fisiología médica','Ganong Fisiología médica'),
 boron:book('Boron y Boulpaep · Fisiología médica','Boron Boulpaep Fisiología médica'),
 lehninger:book('Nelson y Cox · Lehninger. Principios de bioquímica','Lehninger Principios de bioquímica Nelson Cox'),
 harper:book('Rodwell, Bender, Botham, Kennelly y Weil · Harper. Bioquímica ilustrada','Harper Bioquímica ilustrada'),
 langman:book('Sadler · Langman. Embriología médica','Langman Embriología médica Sadler'),
 mooreemb:book('Moore, Persaud y Torchia · Embriología clínica','Moore Persaud Torchia Embriología clínica'),
 ross:book('Ross y Pawlina · Histología: texto y atlas','Ross Pawlina Histología texto y atlas'),
 junq:book('Mescher · Junqueira. Histología básica','Junqueira Histología básica Mescher'),
 goodman:book('Brunton y Knollmann · Goodman y Gilman. Las bases farmacológicas de la terapéutica','Goodman Gilman Las bases farmacológicas de la terapéutica'),
 katzung:book('Katzung y Vanderah · Farmacología básica y clínica','Katzung Farmacología básica y clínica'),
 robbins:book('Kumar, Abbas y Aster · Robbins y Cotran. Patología estructural y funcional','Robbins Cotran Patología estructural y funcional'),
 porth:book('Norris · Porth. Fisiopatología: alteraciones de la salud','Porth Fisiopatología alteraciones de la salud'),
 mandell:book('Bennett, Dolin y Blaser · Mandell, Douglas y Bennett. Enfermedades infecciosas: principios y práctica','Mandell Douglas Bennett Enfermedades infecciosas principios y práctica'),
 murray:book('Murray, Rosenthal y Pfaller · Microbiología médica','Murray Rosenthal Pfaller Microbiología médica'),
 harrison:book('Loscalzo, Fauci, Kasper y cols. · Harrison. Principios de medicina interna','Harrison Principios de medicina interna')
};

/* Las 8 materias base, en este orden. */
const MATS=['anatomia','fisiologia','bioquimica','embriologia','farmacologia','histologia','fisiopatologia','infectologia'];
const LAB={anatomia:'Anatomía',fisiologia:'Fisiología',bioquimica:'Bioquímica',embriologia:'Embriología',farmacologia:'Farmacología',histologia:'Histología',fisiopatologia:'Fisiopatología',infectologia:'Infectología'};
const COL={anatomia:'#c0392b',fisiologia:'#1d5f96',bioquimica:'#2e8b3e',embriologia:'#7b3fa8',farmacologia:'#00897b',histologia:'#c2185b',fisiopatologia:'#c25100',infectologia:'#5d4037'};
const DESC={anatomia:'Estructura del cuerpo, por sistemas y por regiones.',fisiologia:'Cómo funcionan los sistemas del cuerpo.',bioquimica:'Enzimas, metabolismo y biología molecular.',embriologia:'Del cigoto a la formación de los órganos.',farmacologia:'Cómo actúan los fármacos en el cuerpo.',histologia:'Células y tejidos al microscopio.',fisiopatologia:'Qué falla en el cuerpo cuando hay enfermedad.',infectologia:'Microorganismos, infecciones y su tratamiento.'};
const BK={anatomia:['moore','gray','latarjet','netter','rouviere'],fisiologia:['guyton','ganong','boron'],bioquimica:['lehninger','harper'],embriologia:['langman','mooreemb'],farmacologia:['goodman','katzung'],histologia:['ross','junq'],fisiopatologia:['robbins','porth'],infectologia:['mandell','murray','harrison']};

const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shade=(h,a)=>`color-mix(in srgb, ${h} ${a}%, white)`;

/* Estilos de las materias nuevas y del repaso. */
const css=MATS.filter(m=>!['anatomia','fisiologia','bioquimica','embriologia'].includes(m)).map(m=>`body[data-v=${m}]{--mc:${COL[m]};--mcd:color-mix(in srgb, ${COL[m]} 70%, black);--mcl:${shade(COL[m],10)}}#${m}{--mc:${COL[m]};--mct:light-dark(${COL[m]},${shade(COL[m],55)})}`).join('')+`
.bks{margin:10px 0 0!important;font-size:15px;opacity:.95}
.photo .tr{margin:2px 0 0;font-size:15px}.photo .tr ul{margin:4px 0 0;padding-left:1.1em}.photo .tr li{margin:2px 0}.photo .tr span{color:var(--mut)}
.rpgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:14px}
.rpm{font:inherit;text-align:left;display:flex;flex-direction:column;gap:4px;border:1px solid var(--line);border-left:8px solid var(--mc);border-radius:16px;padding:16px 18px;background:var(--card);color:var(--ink);cursor:pointer;min-height:96px}
.rpm b{font:700 21px Fraunces,Georgia,serif;color:var(--mc)}.rpm small{color:var(--mut);font-weight:600}
.rpm:hover{box-shadow:0 8px 20px rgba(0,0,0,.12)}.rpm.off{opacity:.55;border-left-style:dashed;cursor:default}.rpm.off b{color:var(--mut)}
.rphead{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}.rphead h3{margin:0;color:var(--mc);font-size:28px}
.rpback{font:inherit;font-weight:700;background:var(--mc,var(--deep));color:#fff;border:0;border-radius:99px;padding:8px 16px;cursor:pointer;min-height:40px}
.rpsec h4{margin:18px 0 8px;font-size:18px}
.rpchips{display:flex;flex-wrap:wrap;gap:8px}
.rps{font:inherit;font-weight:600;border:2px solid var(--mc);border-radius:99px;padding:8px 14px;background:var(--card);color:var(--ink);cursor:pointer;min-height:44px}
.rps small{color:var(--mut);margin-left:6px}.rps:hover{background:var(--mc);color:#fff}.rps:hover small{color:#fff}
.rps.all{background:var(--mc);color:#fff;font-size:18px}.rps.all small{color:#fff}
.rps[disabled]{border-style:dashed;opacity:.5;cursor:default;background:transparent;color:var(--mut)}
#rp .big{background:var(--mc,var(--deep))}#rp .big small{color:#fff;opacity:.85}
.rpbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.rpq{max-width:820px}.rpq .qtxt{font:600 clamp(19px,2.4vw,23px)/1.3 Fraunces,Georgia,serif;margin:6px 0 12px}
.opt{display:block;width:100%;font:inherit;text-align:left;min-height:48px;border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:8px 0;background:var(--card);color:var(--ink);cursor:pointer}
.opt.ok{border-color:var(--acc);background:#14b8a62b}.opt.no{border-color:#e05656;background:#e0565622}.opt[disabled]{cursor:default}
.rpexp{color:var(--mut);margin:8px 0 0}.rpprog{font-weight:700;color:var(--mc)}
.rpend{font:700 30px Fraunces,Georgia,serif;color:var(--mc);margin:8px 0}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);

/* Secciones de las materias nuevas (se insertan después de Embriología). */
const sec=m=>`<section data-view="${m}" id="${m}" class="band mat"><div class="wrap"><div class="mhead"><nav class="crumbs"><a href="#inicio">Inicio</a> › <a href="#materias">Materias</a> › <b>${LAB[m]}</b></nav><h2>${LAB[m]}</h2><p style="margin:0;max-width:44em">${DESC[m]} Materia en construcción: ya están sus secciones y los temas se irán sumando.</p><input class="tsearch" type="search" data-m="${m}" placeholder="Busca un tema de ${LAB[m]}…" aria-label="Buscar en ${LAB[m]}"></div><div id="topic-${m}"></div></div></section>`;
const emb=document.getElementById('embriologia');
if(emb)emb.insertAdjacentHTML('afterend',['farmacologia','histologia','fisiopatologia','infectologia'].map(sec).join(''));

/* Encabezados y tarjetas de materias. */
function pintar(T){
 /* Libros base en el encabezado de cada materia. */
 MATS.forEach(m=>{const h=document.querySelector(`#${m} .mhead`);if(h&&!h.querySelector('.bks'))h.querySelector('input').insertAdjacentHTML('beforebegin',`<p class="bks"><b>Libros de referencia:</b> ${BK[m].map(k=>BOOKS[k].t.split(' · ')[1]).join(' · ')}</p>`)});
 /* Tarjetas de materias en el inicio. */
 const box=document.getElementById('subjects');
 if(box){
  const n=m=>T.filter(t=>(t.m||'fisiologia')===m).length,tot=T.length;
  const k=MATS.filter(m=>n(m)).length;
  const p=document.getElementById('mat-intro');if(p)p.textContent=`Galenario tiene 8 materias base y ya hay ${tot} temas en ${k} de ellas. Cada materia tiene su color y sus libros de referencia; los temas se suman por tandas.`;
  box.innerHTML=MATS.map(m=>{const c=n(m);return `<div class="subj ${c?'on':'soon'}" style="--mc:${COL[m]}"><span class="st">${c?`Disponible · ${c} ${c===1?'tema':'temas'}`:'En construcción'}</span><h3>${LAB[m]}</h3><p>${DESC[m]}</p><a href="#${m}">${c?'Estudiar ahora →':'Ver secciones →'}</a></div>`}).join('');
 }
}

/* Repaso: por materia, por sección o por tema; con flashcards o con preguntas. */
function repaso(c){
 setTimeout(()=>{try{window.GXE&&window.GXE(c)}catch(e){console.error(e)}},0);
 const {T,GROUPS,secOf,mat}=c,el=document.getElementById('rp');if(!el)return;
 const ts=m=>m==='todo'?T:T.filter(t=>mat(t)===m);
 const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const col=m=>m==='todo'?'#0b3f73':COL[m];
 const lab=m=>m==='todo'?'Todo Galenario':LAB[m];
 let m=null,kind='fc';
 const cnt=L=>kind==='fc'?L.reduce((a,t)=>a+t.nc,0):L.reduce((a,t)=>a+t.nq,0);
 const top=()=>{const r=document.getElementById('repaso');if(r)r.scrollIntoView({block:'start'})};

 function home(){
  el.style.removeProperty('--mc');
  el.innerHTML=`<div class="rpgrid">${['todo'].concat(MATS).map(x=>{const L=ts(x),nc=L.reduce((a,t)=>a+t.nc,0),nq=L.reduce((a,t)=>a+t.nq,0);return L.length?`<button type="button" class="rpm" style="--mc:${col(x)}" data-m="${x}"><b>${lab(x)}</b><small>${L.length} temas · ${nc} flashcards · ${nq} preguntas</small></button>`:`<div class="rpm off" style="--mc:${col(x)}"><b>${lab(x)}</b><small>Próximamente</small></div>`}).join('')}</div>`;
 }
 function menu(){
  const L=ts(m),G=m==='todo'?{modes:[]}:(GROUPS[m]||{modes:[]});
  el.style.setProperty('--mc',col(m));
  const chip=(label,attrs,list,cls='')=>{const n=cnt(list);return `<button type="button" class="rps ${cls}" ${attrs} ${n?'':'disabled'}>${label}<small>${n?n:'próximamente'}</small></button>`};
  let h=`<div class="rphead"><button type="button" class="rpback" data-go="home">← Materias</button><h3>Repaso de ${lab(m)}</h3></div>
  <div class="modes" role="tablist" aria-label="Tipo de repaso"><button type="button" role="tab" data-k="fc" aria-selected="${kind==='fc'}">Flashcards</button><button type="button" role="tab" data-k="qz" aria-selected="${kind==='qz'}">Preguntas</button></div>
  <p class="mhint" style="margin-top:10px">Elige qué quieres repasar. El número es cuántas ${kind==='fc'?'flashcards':'preguntas'} hay.</p>
  <div class="rpchips">${chip(`Toda ${m==='todo'?'la biblioteca':lab(m)}`,'data-s="all"',L,'all')}</div>`;
  if(m==='todo')h+=`<div class="rpsec"><h4>Por materia</h4><div class="rpchips">${MATS.map(x=>chip(LAB[x],`data-s="m" data-v="${x}"`,ts(x))).join('')}</div></div>`;
  G.modes.forEach(md=>{const gs=md[2].slice();L.forEach(t=>(secOf(t)[md[0]]||[]).forEach(g=>{if(!gs.includes(g))gs.push(g)}));
   h+=`<div class="rpsec"><h4>${md[1]}</h4><div class="rpchips">${gs.map(g=>chip(g,`data-s="g" data-md="${md[0]}" data-v="${esc(g)}"`,L.filter(t=>(secOf(t)[md[0]]||[]).includes(g)))).join('')}</div></div>`});
  if(L.length)h+=`<div class="rpsec"><h4>Por tema</h4><div class="rpchips">${L.map(t=>chip(t.t,`data-s="t" data-v="${t.id}"`,[t])).join('')}</div></div>`;
  el.innerHTML=h;
 }
 function pick(b){
  const s=b.dataset.s,v=b.dataset.v;let L=ts(m),name=`Toda ${m==='todo'?'la biblioteca':lab(m)}`;
  if(s==='m'){L=ts(v);name=LAB[v];}
  if(s==='g'){L=L.filter(t=>(secOf(t)[b.dataset.md]||[]).includes(v));name=v;}
  if(s==='t'){L=L.filter(t=>t.id===v);name=L[0]?L[0].t:'';}
  const go=()=>kind==='fc'?fc(L,name):qz(L.flatMap(t=>t.quiz.map(q=>[t.t,q])),name);
  const F=[...new Set(L.filter(t=>!t.cards).map(t=>s==='t'?'t/'+t.id:'r-'+mat(t)))];
  if(!F.length)return go();
  el.innerHTML='<p role="status">Cargando repaso…</p>';
  Promise.all(F.map(f=>cargar(`datos/${f}.js`))).then(go,()=>{menu();el.insertAdjacentHTML('afterbegin','<p class="keynote" role="alert">No se pudo cargar el repaso. Revisa tu conexión y vuelve a tocar la sección.</p>')});
 }
 function fc(L,name){
  const d=shuf(L.flatMap(t=>t.cards.map(c=>[t.t,c[0],c[1]])));let i=0,open=false;
  const draw=()=>{const c=d[i];el.innerHTML=`<div class="rphead"><button type="button" class="rpback" data-go="menu">← ${lab(m)}</button><h3>Flashcards · ${esc(name)}</h3></div>
   <div class="big" aria-live="polite"><small>${c[0]} · ${i+1} de ${d.length}</small><p>${c[1]}</p>${open?`<div class="ans">${c[2]}</div>`:''}</div>
   <div class="rpbtns"><button type="button" class="btn" data-a="show">${open?'Ocultar respuesta':'Ver respuesta'}</button><button type="button" class="btn alt" data-a="prev" ${i?'':'disabled'}>← Anterior</button><button type="button" class="btn alt" data-a="next">${i<d.length-1?'Siguiente →':'Volver a empezar'}</button><button type="button" class="btn alt" data-a="mix">Barajar</button></div>`;};
  el.onact=a=>{if(a==='show')open=!open;if(a==='next'){i=i<d.length-1?i+1:0;open=false;}if(a==='prev'&&i){i--;open=false;}if(a==='mix'){d.splice(0,d.length,...shuf(d));i=0;open=false;}draw();};
  draw();top();
 }
 function qz(Q,name){
  let qs=shuf(Q),i=0,ok=0,bad=[],ans=null;
  const draw=()=>{
   if(i>=qs.length){el.innerHTML=`<div class="rphead"><button type="button" class="rpback" data-go="menu">← ${lab(m)}</button><h3>Preguntas · ${esc(name)}</h3></div><div class="rpq"><p class="rpend">${ok} de ${qs.length} correctas</p><p>${ok===qs.length?'¡Perfecto! Dominas esta sección.':'Repasa las que fallaste y vuelve a intentarlo.'}</p><div class="rpbtns">${bad.length?'<button type="button" class="btn" data-a="redo">Repetir las que fallé</button>':''}<button type="button" class="btn alt" data-a="again">Hacerlo otra vez</button></div></div>`;return;}
   const [tt,q]=qs[i];
   el.innerHTML=`<div class="rphead"><button type="button" class="rpback" data-go="menu">← ${lab(m)}</button><h3>Preguntas · ${esc(name)}</h3></div>
   <div class="rpq"><p class="rpprog">Pregunta ${i+1} de ${qs.length} · ${ok} correctas · ${tt}</p><p class="qtxt">${q[0]}</p>
   ${q[1].map((o,j)=>`<button type="button" class="opt${ans===null?'':(j===q[2]?' ok':(j===ans?' no':''))}" data-o="${j}" ${ans===null?'':'disabled'}>${o}</button>`).join('')}
   ${ans===null?'':`<p class="rpexp">${ans===q[2]?'✔ Correcto. ':'✘ Incorrecto. '}${q[3]}</p><div class="rpbtns"><button type="button" class="btn" data-a="next">${i<qs.length-1?'Siguiente →':'Ver resultado'}</button></div>`}</div>`;};
  el.onact=a=>{if(a==='next'){i++;ans=null;}if(a==='redo'){qs=shuf(bad);bad=[];i=0;ok=0;ans=null;}if(a==='again'){qs=shuf(Q);bad=[];i=0;ok=0;ans=null;}draw();};
  el.onopt=j=>{if(ans!==null)return;ans=j;const q=qs[i][1];if(j===q[2])ok++;else bad.push(qs[i]);draw();};
  draw();top();
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.m){m=b.dataset.m;menu();top();return;}
  if(b.dataset.go){b.dataset.go==='home'?home():menu();top();return;}
  if(b.dataset.k){kind=b.dataset.k;menu();return;}
  if(b.dataset.s){pick(b);return;}
  if(b.dataset.o!==undefined&&el.onopt){el.onopt(+b.dataset.o);return;}
  if(b.dataset.a&&el.onact)el.onact(b.dataset.a);
 });
 home();
}

/* Descarga un archivo una sola vez. */
const CG={};
const cargar=f=>CG[f]||(CG[f]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>{delete CG[f];s.remove();no(Error('No se pudo cargar '+f))};document.head.appendChild(s)}));
window.GXR=(m,L)=>L.forEach(([id,cards,quiz])=>{const t=((window.GXD||{}).T||[]).find(t=>t.id===id);if(t){t.cards=cards;t.quiz=quiz}});

window.GX={MATS,LAB,COL,BOOKS,BK,pintar,repaso,cargar};
})();
