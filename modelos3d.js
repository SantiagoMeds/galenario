/* Galenario · visor 3D propio (WebGL, sin librerías). Datos en modelos3d-datos.js y modelos3d-celulas.js. */
(function(){
const root=document.getElementById('m3');if(!root)return;
const S=window.M3S||[],I=window.M3I||{},esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CATS=[['sistemas','Sistemas'],['organos','Órganos'],['huesos','Huesos y extremidades'],['celulas','Células y moléculas']];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
root.innerHTML=`<div class="m3cats" role="group" aria-label="Tipo de modelo">${CATS.map(c=>`<button type="button" data-c="${c[0]}">${c[1]}</button>`).join('')}</div><div class="m3list" role="group" aria-label="Modelos"></div>
<div class="m3box"><div class="m3view"><canvas tabindex="0" aria-label="Modelo 3D. Arrastra o usa las flechas para girar; más y menos para acercar."></canvas><div class="m3tag" hidden></div><div class="m3load" role="status"></div>
<div class="m3zoom"><button type="button" data-a="in" aria-label="Acercar">+</button><button type="button" data-a="out" aria-label="Alejar">−</button><button type="button" data-a="home" aria-label="Volver a la vista inicial">⟲</button></div></div>
<div class="m3side"><h3></h3><p class="m3d"></p><label class="m3cut"><span>Corte: ver por dentro</span><input type="range" min="0" max="100" value="0"></label><div class="m3info" aria-live="polite"></div><h4>Partes</h4><div class="m3parts"></div><button type="button" class="m3all">Mostrar todo</button><p class="m3n"></p><div class="ig-topics m3k"></div></div></div>`;
const $=q=>root.querySelector(q),cv=$('canvas'),tag=$('.m3tag'),load=$('.m3load'),cut=$('.m3cut input');
let gl=null,P=null,PK=null,loc,cur=null,parts=[],sel=-1,solo=-1,yaw=0,pit=.1,dist=3,tgt=[0,0,0],cen=[0,0,0],rad=1,auto=false,dirty=true,token=0,zb=[-1,1];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const VS='attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform mat3 r;varying vec3 N;varying float z;varying vec3 E;void main(){N=r*n;z=p.z;E=p;gl_Position=m*vec4(p,1.);}';
const FS='precision mediump float;varying vec3 N;varying highp float z;uniform vec3 c;uniform float a,g,h;uniform highp float k;void main(){if(z>k)discard;vec3 n=normalize(N);float b=1.;if(n.z<0.){n=-n;b=.62;}float d=max(dot(n,normalize(vec3(-.35,.6,.75))),0.),f=max(dot(n,normalize(vec3(.8,-.1,.4))),0.),s=pow(max(dot(n,normalize(vec3(-.2,.35,1.))),0.),36.),q=pow(1.-n.z,3.);vec3 o=c*b*(.34+.72*d+.2*f)+vec3(.2)*s*b+vec3(.25,.35,.45)*q*.35;o=mix(o,vec3(.42,.47,.54)*(.35+.5*d),g);o+=h*vec3(.16,.16,.1);gl_FragColor=vec4(o,min(1.,a+(a<1.?q*.5:0.)));}';
const FP='precision mediump float;varying highp float z;uniform vec3 c;uniform highp float k;void main(){if(z>k)discard;gl_FragColor=vec4(c,1.);}';
function prog(f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'n');gl.linkProgram(p);const u={};['m','r','c','a','g','h','k'].forEach(k=>u[k]=gl.getUniformLocation(p,k));return{p,u}}
function init(){if(gl)return true;gl=cv.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl){load.hidden=false;load.textContent='Tu navegador no puede mostrar modelos 3D. Prueba con otro navegador o actualízalo.';return false}
 P=prog(FS);PK=prog(FP);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);return true}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;cur=null});cv.addEventListener('webglcontextrestored',()=>{if(shown())open(want())});
/* Mallas */
const js={};function script(k){return js[k]||(js[k]=new Promise((ok,no)=>{if(window.M3&&M3[k])return ok();const s=document.createElement('script');s.src='m3d/'+k+'.js';s.onload=ok;s.onerror=()=>{delete js[k];no(Error(k))};document.head.appendChild(s)}))}
function decode(k){const o=M3[k];if(o.V)return o;const s=atob(o.b),u8=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u8[i]=s.charCodeAt(i);const u=new Uint16Array(u8.buffer),V=new Float32Array(o.n*3);for(let i=0;i<o.n*3;i++)V[i]=o.lo[i%3]+u[i]/65535*(o.hi[i%3]-o.lo[i%3]);o.V=V;o.F=u.slice(o.n*3);o.b=null;return o}
function buf(V,F,side,crop){if(crop){const G=[];for(let i=0;i<F.length;i+=3){const x=(V[F[i]*3]+V[F[i+1]*3]+V[F[i+2]*3])/3;if(x>crop[0]&&x<crop[1])G.push(F[i],F[i+1],F[i+2])}F=new Uint16Array(G)}
 if(side){const G=[];for(let i=0;i<F.length;i+=3)if((V[F[i]*3]+V[F[i+1]*3]+V[F[i+2]*3])*side>0)G.push(F[i],F[i+1],F[i+2]);F=new Uint16Array(G)}
 const N=new Float32Array(V.length);for(let i=0;i<F.length;i+=3){const a=F[i]*3,b=F[i+1]*3,c=F[i+2]*3,ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2],x=(uy*vz-uz*vy)*1e4,y=(uz*vx-ux*vz)*1e4,z=(ux*vy-uy*vx)*1e4;for(const j of[a,b,c]){N[j]+=x;N[j+1]+=y;N[j+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<F.length;i++)for(let j=0;j<3;j++){const x=V[F[i]*3+j];if(x<lo[j])lo[j]=x;if(x>hi[j])hi[j]=x}
 const mk=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};return{v:mk(gl.ARRAY_BUFFER,V),n:mk(gl.ARRAY_BUFFER,N),f:mk(gl.ELEMENT_ARRAY_BUFFER,F),c:F.length,lo,hi}}
const free=()=>{if(gl)parts.forEach(p=>['v','n','f'].forEach(k=>gl.deleteBuffer(p.g[k])));parts=[]};
function bounds(L){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];L.forEach(p=>{for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p.g.lo[j]);hi[j]=Math.max(hi[j],p.g.hi[j])}});return{lo,hi}}
function frame(L,keep){const b=bounds(L);cen=b.lo.map((x,j)=>(x+b.hi[j])/2);const w=Math.hypot(b.hi[0]-b.lo[0],b.hi[2]-b.lo[2])/2,h=(b.hi[1]-b.lo[1])/2,as=cv.clientWidth/Math.max(1,cv.clientHeight);rad=Math.max(h,w/Math.max(.2,as),.0001)*1.1;if(b.hi[1]-b.lo[1]>w*1.2)rad=Math.max(h*1.08,w/as*1.05);dist=3.6;tgt=[0,0,0];if(!keep){yaw=cur.y||0;pit=.08}dirty=true}
async function open(s){
 if(!init())return;const me=++token;cur=s;sel=solo=-1;free();draw();tag.hidden=true;document.querySelectorAll('.m3cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===s.c));list(s);
 $('h3').textContent=s.t;$('.m3d').textContent=s.d;$('.m3n').textContent=s.n||'';$('.m3parts').innerHTML='';info();
 $('.m3k').innerHTML=(s.k||[]).map(k=>[k,topic(k)]).filter(x=>x[1]).map(x=>`<a href="#${x[0]}">📖 ${esc(x[1])}</a>`).join('');
 load.hidden=false;load.textContent='Cargando modelo…';
 let raw;
 if(s.cell){await new Promise(r=>setTimeout(r,30));if(me!==token)return;raw=M3C[s.cell]().map(p=>({t:p[0],col:p[1],d:p[2],V:new Float32Array(p[3].V.flat()),F:new Uint16Array(p[3].F.flat()),a:(p[4]||{}).a||1,c:!!(p[4]||{}).c}))}
 else{const K=s.p.map(x=>Array.isArray(x)?x:[x,1]);let n=0;try{await Promise.all(K.map(x=>script(x[0]).then(()=>{n++;if(me===token)load.textContent=`Cargando modelo… ${Math.round(n/K.length*100)}%`})))}catch(e){if(me===token)load.textContent='No se pudo cargar el modelo. Revisa tu conexión y vuelve a tocarlo.';return}if(me!==token||!gl)return;
  raw=K.map(([k,a])=>{const o=decode(k),i=I[k];return{k,t:i[0],col:i[1],d:i[2],V:o.V,F:o.F,a,c:true}})}
 parts=raw.map(r=>({k:r.k,t:r.t,d:r.d,col:hex(r.col),hx:r.col,a:r.a,c:r.c,on:true,g:buf(r.V,r.F,s.side,s.crop&&s.crop[r.k])}));
 const f=s.f?parts.filter(p=>s.f.includes(p.k)):parts;frame(f);const b=bounds(f);zb=[b.lo[2],b.hi[2]];cut.value=s.cut?s.cut*100:0;$('.m3cut').hidden=s.cell&&!parts.some(p=>p.c);
 load.hidden=true;$('.m3parts').innerHTML=parts.map((p,i)=>`<div class="m3p" data-i="${i}"><button type="button" class="m3nm"><i style="background:${p.hx}"></i>${esc(p.t)}</button><button type="button" class="m3eye" aria-pressed="true" aria-label="Mostrar u ocultar ${esc(p.t)}">👁</button></div>`).join('');
 auto=!calm;info();dirty=true}
const topic=k=>{const t=(window.GX_T||[]).find(t=>t.id===k);return t&&t.t.split(':')[0]};
function info(){const p=parts[sel],e=$('.m3info');e.innerHTML=p?`<b><i style="background:${p.hx}"></i>${esc(p.t)}</b><p>${esc(p.d)}</p><div><button type="button" data-a="solo">${solo===sel?'Ver con lo demás':'Ver sola'}</button><button type="button" data-a="hide">Ocultar</button></div>`:'<p>Toca una parte del modelo, o elígela en la lista, para saber qué es y qué hace.</p>';
 tag.hidden=!p;if(p)tag.textContent=p.t;root.querySelectorAll('.m3p').forEach((x,i)=>{x.classList.toggle('on',i===sel);x.classList.toggle('off',!parts[i].on);x.querySelector('.m3eye').setAttribute('aria-pressed',parts[i].on)});dirty=true}
function pick(i){sel=i===sel&&solo<0?-1:i;if(sel>=0&&!parts[sel].on)parts[sel].on=true;if(solo>=0&&sel!==solo){solo=-1;home()}info()}
const home=()=>{const f=cur.f?parts.filter(p=>cur.f.includes(p.k)):parts;frame(f)};
/* Dibujo */
function mats(){const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pit),sx=Math.sin(pit),R=[cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy],k=1/rad,as=cv.width/cv.height,f=3.5,n=Math.max(.05,dist-4),F=dist+8,t=[0,1,2].map(i=>-k*(R[i]*cen[0]+R[3+i]*cen[1]+R[6+i]*cen[2])+tgt[i]);t[2]-=dist;
 const M=new Float32Array(16),A=(F+n)/(n-F),B=2*F*n/(n-F);for(let c=0;c<4;c++){const v=c<3?[k*R[c*3],k*R[c*3+1],k*R[c*3+2]]:t;M[c*4]=v[0]*f/as;M[c*4+1]=v[1]*f;M[c*4+2]=v[2]*A+(c===3?B:0);M[c*4+3]=-v[2]}return{M,R:new Float32Array(R)}}
const lim=p=>+cut.value>0&&p.c?zb[1]-(zb[1]-zb[0])*cut.value/100:1e6;
const vis=(p,i)=>solo>=0?i===solo:p.on;
function geo(p){gl.bindBuffer(gl.ARRAY_BUFFER,p.g.v);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,p.g.n);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.g.f);gl.drawElements(gl.TRIANGLES,p.g.c,gl.UNSIGNED_SHORT,0)}
function size(){const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;return true}}
function draw(){if(!gl)return;size();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.047,.106,.18,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!parts.length)return;const{M,R}=mats();gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.m,false,M);gl.uniformMatrix3fv(u.r,false,R);
 const one=(p,i,a)=>{gl.uniform3fv(u.c,p.col);gl.uniform1f(u.a,a);gl.uniform1f(u.g,sel>=0&&i!==sel&&solo<0?.72:0);gl.uniform1f(u.h,i===sel?1:0);gl.uniform1f(u.k,lim(p));geo(p)};
 const al=(p,i)=>i===sel?Math.max(p.a,solo===i?1:.8):p.a;
 parts.forEach((p,i)=>{if(vis(p,i)&&al(p,i)>=1)one(p,i,1)});
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);parts.forEach((p,i)=>{const a=al(p,i);if(vis(p,i)&&a<1){gl.depthMask(false);gl.colorMask(false,false,false,false);gl.depthMask(true);one(p,i,a);gl.colorMask(true,true,true,true);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);one(p,i,a);gl.depthFunc(gl.LESS)}});gl.depthMask(true)}
function hit(x,y){if(!gl||!parts.length)return-1;const{M,R}=mats(),r=cv.getBoundingClientRect(),X=Math.round((x-r.left)/r.width*cv.width),Y=Math.round((1-(y-r.top)/r.height)*cv.height),b=new Uint8Array(4);let f=-1;
 for(const T of[p=>p.a>.3,p=>p.a<=.3&&p.k!=='piel']){gl.disable(gl.BLEND);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(PK.p);gl.uniformMatrix4fv(PK.u.m,false,M);parts.forEach((p,i)=>{if(vis(p,i)&&T(p)){gl.uniform3f(PK.u.c,(i+1)/255,0,0);gl.uniform1f(PK.u.k,lim(p));geo(p)}});gl.readPixels(X,Y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);if(b[0]){f=b[0]-1;break}}
 draw();return f}
const shown=()=>root.closest('[data-view]').classList.contains('on');
let run=false;function loop(){if(!shown()){run=false;return}if(auto&&!document.hidden){yaw+=.004;dirty=true}if(dirty||size()){dirty=false;draw()}requestAnimationFrame(loop)}
/* Controles */
const ptr=new Map();let moved=0,pd=0,pm=null;const zoom=k=>{dist=Math.min(9,Math.max(.9,dist*k));dirty=true};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;auto=false;pd=0;pm=null;cv.focus({preventScroll:true})});
cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);const pan=(x,y)=>{const k=dist/3.5*2/cv.clientHeight;tgt[0]+=x*k;tgt[1]-=y*k};
 if(ptr.size===1){if(e.buttons===2||e.shiftKey)pan(dx,dy);else{yaw+=dx*.009;pit=Math.max(-1.55,Math.min(1.55,pit+dy*.009))}}
 else{moved=99;const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pd)zoom(pd/d);if(pm)pan(m[0]-pm[0],m[1]-pm[1]);pd=d;pm=m}dirty=true});
const up=e=>{if(!ptr.delete(e.pointerId))return;pd=0;pm=null;if(e.type==='pointerup'&&!ptr.size&&moved<7&&e.button===0){const i=hit(e.clientX,e.clientY);if(i>=0)pick(i);else if(sel>=0&&solo<0){sel=-1;info()}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
/* La rueda solo acerca si ya tocaste el modelo, para no estorbar al bajar por la página. */
cv.addEventListener('wheel',e=>{if(document.activeElement!==cv&&!e.ctrlKey)return;e.preventDefault();auto=false;zoom(Math.exp(e.deltaY*(e.ctrlKey?.01:.0015)))},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:()=>yaw-=.12,ArrowRight:()=>yaw+=.12,ArrowUp:()=>pit=Math.max(-1.55,pit-.12),ArrowDown:()=>pit=Math.min(1.55,pit+.12),'+':()=>zoom(.88),'=':()=>zoom(.88),'-':()=>zoom(1.14)}[e.key];if(k){e.preventDefault();auto=false;k();dirty=true}});
cut.addEventListener('input',()=>{auto=false;dirty=true});
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.c){go(S.find(s=>s.c===b.dataset.c))}else if(b.dataset.m)go(S.find(s=>s.id===b.dataset.m));
 else if(b.classList.contains('m3nm'))pick(+b.parentNode.dataset.i);
 else if(b.classList.contains('m3eye')){const i=+b.parentNode.dataset.i;if(solo>=0){solo=-1;home()}parts[i].on=!parts[i].on;if(!parts[i].on&&sel===i)sel=-1;info()}
 else if(b.classList.contains('m3all')){parts.forEach(p=>p.on=true);sel=solo=-1;cut.value=cur.cut?cur.cut*100:0;home();info()}
 else if(b.dataset.a==='in')zoom(.8);else if(b.dataset.a==='out')zoom(1.25);else if(b.dataset.a==='home'){auto=false;solo>=0?frame([parts[solo]]):home()}
 else if(b.dataset.a==='solo'){if(solo===sel){solo=-1;home()}else{solo=sel;frame([parts[sel]],true)}info()}
 else if(b.dataset.a==='hide'){parts[sel].on=false;if(solo>=0){solo=-1;home()}sel=-1;info()}});
function list(s){$('.m3list').innerHTML=S.filter(x=>x.c===s.c).map(x=>`<button type="button" data-m="${x.id}" aria-pressed="${x.id===s.id}"><span aria-hidden="true">${x.i}</span> ${esc(x.t)}</button>`).join('')}
const want=()=>S.find(s=>location.hash==='#modelos/'+s.id)||cur||S.find(s=>s.id==='corazon');
function go(s){if(!s||s===cur&&parts.length)return;try{history.replaceState(null,'','#modelos/'+s.id)}catch(e){}open(s)}
function onRoute(){if(!shown())return;const s=want();if(s!==cur||!parts.length)open(s);if(!run){run=true;dirty=true;requestAnimationFrame(loop)}}
addEventListener('hashchange',()=>setTimeout(onRoute,0));addEventListener('resize',()=>dirty=true);setTimeout(onRoute,0);
})();
