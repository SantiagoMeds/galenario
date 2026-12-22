/* Galenario · visor 3D propio (WebGL, sin librerías). Datos en modelos3d-datos.js y modelos3d-celulas.js. */
(function(){
const root=document.getElementById('m3');if(!root)return;
const S=window.M3S||[],I=window.M3I||{},esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CATS=[['sistemas','Sistemas'],['organos','Órganos'],['huesos','Huesos y extremidades'],['musculos','Músculos'],['celulas','Células y moléculas']];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
root.innerHTML=`<div class="m3cats" role="group" aria-label="Tipo de modelo">${CATS.map(c=>`<button type="button" data-c="${c[0]}">${c[1]}</button>`).join('')}</div><div class="m3list" role="group" aria-label="Modelos"></div>
<div class="m3box"><div class="m3view"><canvas tabindex="0" aria-label="Modelo 3D. Arrastra o usa las flechas para girar; más y menos para acercar."></canvas><div class="m3lab" aria-hidden="true"></div><div class="m3tag" hidden></div><div class="m3load" role="status"></div>
<div class="m3zoom"><button type="button" data-a="in" aria-label="Acercar">+</button><button type="button" data-a="out" aria-label="Alejar">−</button><button type="button" data-a="home" aria-label="Volver a la vista inicial">⟲</button></div></div>
<div class="m3side"><h3></h3><p class="m3d"></p><div class="m3opt"><button type="button" data-a="names" aria-pressed="false">Nombres</button><button type="button" data-a="col">Un color por parte</button></div><label class="m3cut"><span>Corte: ver por dentro</span><input type="range" min="0" max="100" value="0"></label><div class="m3info" aria-live="polite"></div><h4>Partes</h4><div class="m3parts"></div><button type="button" class="m3all">Mostrar todo</button><p class="m3n"></p><div class="ig-topics m3k"></div></div></div>`;
const $=q=>root.querySelector(q),cv=$('canvas'),tag=$('.m3tag'),load=$('.m3load'),cut=$('.m3cut input');
let gl=null,P=null,PK=null,loc,cur=null,parts=[],sel=-1,solo=-1,yaw=0,pit=.1,dist=3,tgt=[0,0,0],cen=[0,0,0],rad=1,auto=false,dirty=true,token=0,zb=[-1,1],ax=0;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const VS='attribute vec3 p;attribute vec3 n;attribute vec2 q;uniform mat4 m;uniform mat3 r;varying vec3 N;varying highp vec3 E;varying vec2 Q;void main(){N=r*n;E=p;Q=q;gl_Position=m*vec4(p,1.);}';
/* t: 0 liso (células), 1 hueso, 2 músculo, 3 órgano húmedo, 4 cartílago/tendón/nervio, 5 vaso. w = dirección de las fibras. */
const FS='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec3 N;varying highp vec3 E;varying vec2 Q;uniform vec3 c,w,K;uniform float a,g,h,t,e;uniform highp float k;uniform mat3 r;'+
'float H(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float V(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}'+
'void main(){if(dot(E,K)>k)discard;vec3 n=normalize(N);float b=1.;if(n.z<0.){n=-n;b=.6;}vec3 o,C=c;float sp=.2,gl=36.,wr=0.;'+
'if(t>.5){vec3 q=vec3(abs(E.x),E.yz)*e;float A=V(q*170.),B=V(q*620.),x=0.;vec3 G;'+
'if(t<1.5){G=vec3(V(q*900.+3.),V(q*900.+9.),V(q*900.+17.))-.5;n=normalize(n+r*G*.22);C*=.86+.2*A+.1*B;C=mix(C,C*vec3(.9,.76,.58),.45*(1.-A));sp=.1;gl=18.;}'+
'else if(t<2.5){vec3 u=normalize(cross(w,abs(w.y)<.9?vec3(0,1,0):vec3(1,0,0))),v=cross(w,u);vec3 z=vec3(dot(q,u)*1100.,dot(q,v)*1100.,dot(q,w)*45.);x=V(z)*.65+V(z*2.1)*.35;G=u*(V(z+5.)-.5)+v*(V(z+11.)-.5);n=normalize(n+r*G*.42*(1.-.6*Q.y));C*=.7+.5*x+.12*A;C=mix(C,vec3(.87,.82,.7)*(.86+.2*x),Q.y);sp=.24;gl=26.;wr=.18;}'+
'else if(t<3.5){G=vec3(V(q*420.),V(q*420.+7.),V(q*420.+13.))-.5;n=normalize(n+r*G*.16);C*=.86+.22*A+.06*B;sp=.42;gl=52.;wr=.2;}'+
'else if(t<4.5){C*=.92+.14*A;sp=.32;gl=40.;wr=.12;}else{C*=.9+.18*A;sp=.38;gl=48.;wr=.1;}'+
'float O=clamp(1.-Q.x*1.5,.38,1.12);float D=max((dot(n,normalize(vec3(-.4,.62,.72)))+wr)/(1.+wr),0.),F=max(dot(n,normalize(vec3(.85,-.05,.35))),0.),Y=.5+.5*n.y,S=pow(max(dot(n,normalize(vec3(-.22,.36,1.))),0.),gl),f=pow(1.-n.z,3.);'+
'vec3 L=mix(vec3(.2,.17,.17),vec3(.36,.39,.44),Y)*O+vec3(1.02,.96,.88)*D*mix(1.,O,.5)+vec3(.13,.17,.24)*F;o=C*L*b;if(t>1.5&&t<3.5)o+=C*vec3(.24,.05,.03)*pow(1.-abs(D-.25),4.)*.5*b;o+=vec3(1.,.97,.92)*S*sp*b*O+vec3(.3,.42,.56)*f*.3;o=o/(1.+.12*o);}'+
'else{float d=max(dot(n,normalize(vec3(-.35,.6,.75))),0.),f=max(dot(n,normalize(vec3(.8,-.1,.4))),0.),S=pow(max(dot(n,normalize(vec3(-.2,.35,1.))),0.),36.),q=pow(1.-n.z,3.);o=c*b*(.34+.72*d+.2*f)+vec3(.2)*S*b+vec3(.25,.35,.45)*q*.35;}'+
'float y=dot(o,vec3(.3,.55,.15));o=mix(o,vec3(.5,.56,.64)*(.12+y*.75),g);o+=h*vec3(.15,.15,.09);gl_FragColor=vec4(o,min(1.,a+(a<1.?pow(1.-n.z,3.)*.5:0.)));}';
const FP='precision mediump float;varying highp vec3 E;uniform vec3 c;uniform highp vec3 K;uniform highp float k;void main(){if(dot(E,K)>k)discard;gl_FragColor=vec4(c,1.);}';
function prog(f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'n');gl.bindAttribLocation(p,2,'q');gl.linkProgram(p);const u={};['m','r','c','a','g','h','k','K','t','w','e'].forEach(k=>u[k]=gl.getUniformLocation(p,k));return{p,u}}
function init(){if(gl)return true;gl=cv.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl){load.hidden=false;load.textContent='Tu navegador no puede mostrar modelos 3D. Prueba con otro navegador o actualízalo.';return false}
 P=prog(FS);PK=prog(FP);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);return true}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;cur=null});cv.addEventListener('webglcontextrestored',()=>{if(shown())open(want())});
/* Mallas */
const js={},packs={};function script(k){return js[k]||(js[k]=new Promise((ok,no)=>{if(window.M3&&M3[k]||packs[k])return ok();const s=document.createElement('script');s.src='m3d/'+k+'.js?v=2';s.onload=()=>{packs[k]=1;ok()};s.onerror=()=>{delete js[k];no(Error(k))};document.head.appendChild(s)}))}
function decode(k){const o=M3[k];if(o.V)return o;const s=atob(o.b),u8=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u8[i]=s.charCodeAt(i);const u=new Uint16Array(u8.buffer),V=new Float32Array(o.n*3);for(let i=0;i<o.n*3;i++)V[i]=o.lo[i%3]+u[i]/65535*(o.hi[i%3]-o.lo[i%3]);o.V=V;o.F=u.slice(o.n*3);o.b=null;return o}
const MIR=(V,F)=>{const n=V.length/3,W=new Float32Array(V.length*2),G=new Uint16Array(F.length*2);W.set(V);G.set(F);for(let i=0;i<V.length;i+=3){W[V.length+i]=-V[i];W[V.length+i+1]=V[i+1];W[V.length+i+2]=V[i+2]}for(let i=0;i<F.length;i+=3){G[F.length+i]=F[i]+n;G[F.length+i+1]=F[i+2]+n;G[F.length+i+2]=F[i+1]+n}return[W,G]};
/* Datos para el sombreado: huecos y surcos (más oscuros), dirección de las fibras y partes tendinosas (donde el músculo se adelgaza) */
function extra(V,F,N,mat){const n=V.length/3,Q=new Float32Array(n*2),S=new Float32Array(V.length),C=new Float32Array(n),L=new Float32Array(n);for(let i=0;i<F.length;i+=3)for(let j=0;j<3;j++){const a=F[i+j],b=F[i+(j+1)%3];let l=0;for(let k=0;k<3;k++){const d=V[b*3+k]-V[a*3+k];l+=d*d;S[a*3+k]+=d;S[b*3+k]-=d}l=Math.sqrt(l);L[a]+=l;L[b]+=l;C[a]++;C[b]++}
 let R=new Float32Array(n);for(let i=0;i<n;i++)if(L[i])R[i]=(S[i*3]*N[i*3]+S[i*3+1]*N[i*3+1]+S[i*3+2]*N[i*3+2])/L[i];for(let t=0;t<2;t++){const A=R.slice(),K=new Float32Array(n).fill(1);for(let i=0;i<F.length;i+=3)for(let j=0;j<3;j++){A[F[i+j]]+=R[F[i+(j+1)%3]];K[F[i+j]]++}for(let i=0;i<n;i++)R[i]=A[i]/K[i]}for(let i=0;i<n;i++)Q[i*2]=Math.max(-.12,Math.min(.45,R[i]));
 let w=[0,1,0];if(mat==='m'){const m=[0,0,0],c=[0,0,0,0,0,0],P=i=>[Math.abs(V[i*3]),V[i*3+1],V[i*3+2]];for(let i=0;i<n;i++)P(i).forEach((x,k)=>m[k]+=x/n);for(let i=0;i<n;i++){const[x,y,z]=P(i).map((v,k)=>v-m[k]);c[0]+=x*x;c[1]+=x*y;c[2]+=x*z;c[3]+=y*y;c[4]+=y*z;c[5]+=z*z}
  const mul=v=>[c[0]*v[0]+c[1]*v[1]+c[2]*v[2],c[1]*v[0]+c[3]*v[1]+c[4]*v[2],c[2]*v[0]+c[4]*v[1]+c[5]*v[2]];w=[.5,.7,.5];let l=0;for(let t=0;t<30;t++){w=mul(w);l=Math.hypot(...w)||1;w=w.map(x=>x/l)}
  if(l/(c[0]+c[3]+c[5])>.93){const B=28,s=[],T=i=>{const p=P(i);return(p[0]-m[0])*w[0]+(p[1]-m[1])*w[1]+(p[2]-m[2])*w[2]};let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const t=T(i);lo=Math.min(lo,t);hi=Math.max(hi,t)}const bi=i=>Math.min(B-1,Math.floor((T(i)-lo)/(hi-lo)*B));for(let i=0;i<B;i++)s.push([0,0,0,0,0]);for(let i=0;i<n;i++){const b=s[bi(i)];P(i).forEach((x,k)=>b[k]+=x);b[3]++}for(let i=0;i<n;i++){const b=s[bi(i)],p=P(i).map((x,k)=>x-b[k]/b[3]),t=p[0]*w[0]+p[1]*w[1]+p[2]*w[2];b[4]+=Math.hypot(p[0]-t*w[0],p[1]-t*w[1],p[2]-t*w[2])/b[3]}
   const W=s.map((b,i)=>{let x=0,k=0;for(let j=-1;j<2;j++)if(s[i+j]&&s[i+j][3]){x+=s[i+j][4];k++}return k?x/k:0}),mx=Math.max(...W);for(let i=0;i<n;i++){const u=(T(i)-lo)/(hi-lo)*B-.5,a=Math.max(0,Math.min(B-1,Math.floor(u))),b=Math.min(B-1,a+1),q=(W[a]+(W[b]-W[a])*Math.max(0,Math.min(1,u-a)))/mx,x=Math.max(0,Math.min(1,(.46-q)/.2));Q[i*2+1]=x*x*(3-2*x)*.9}}}
 return{Q,w}}
function buf(V,F,side,crop,mir,mat){let ct=null;if(mir&&!side){const c=[0,0,0];for(let i=0;i<V.length;i++)c[i%3]+=V[i]*3/V.length;ct=c;[V,F]=MIR(V,F)}if(crop){const G=[];for(let i=0;i<F.length;i+=3){const x=(V[F[i]*3]+V[F[i+1]*3]+V[F[i+2]*3])/3;if(x>crop[0]&&x<crop[1])G.push(F[i],F[i+1],F[i+2])}F=new Uint16Array(G)}
 if(side){const G=[];for(let i=0;i<F.length;i+=3)if((V[F[i]*3]+V[F[i+1]*3]+V[F[i+2]*3])*side>0)G.push(F[i],F[i+1],F[i+2]);F=new Uint16Array(G)}
 const N=new Float32Array(V.length);for(let i=0;i<F.length;i+=3){const a=F[i]*3,b=F[i+1]*3,c=F[i+2]*3,ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2],x=(uy*vz-uz*vy)*1e4,y=(uz*vx-ux*vz)*1e4,z=(ux*vy-uy*vx)*1e4;for(const j of[a,b,c]){N[j]+=x;N[j+1]+=y;N[j+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<F.length;i++)for(let j=0;j<3;j++){const x=V[F[i]*3+j];if(x<lo[j])lo[j]=x;if(x>hi[j])hi[j]=x}
 const mk=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};const X=extra(V,F,N,mat);if(!ct){ct=[0,0,0];const u=new Uint8Array(V.length/3);let k=0;for(let i=0;i<F.length;i++)if(!u[F[i]]){u[F[i]]=1;k++;for(let j=0;j<3;j++)ct[j]+=V[F[i]*3+j]}ct=ct.map(x=>x/(k||1))}return{ct,w:X.w,q:mk(gl.ARRAY_BUFFER,X.Q),v:mk(gl.ARRAY_BUFFER,V),n:mk(gl.ARRAY_BUFFER,N),f:mk(gl.ELEMENT_ARRAY_BUFFER,F),c:F.length,lo,hi}}
const free=()=>{if(gl)parts.forEach(p=>['v','n','f','q'].forEach(k=>gl.deleteBuffer(p.g[k])));parts=[]};
function bounds(L){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];L.forEach(p=>{for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p.g.lo[j]);hi[j]=Math.max(hi[j],p.g.hi[j])}});return{lo,hi}}
function frame(L,keep){const b=bounds(L);cen=b.lo.map((x,j)=>(x+b.hi[j])/2);const w=Math.hypot(b.hi[0]-b.lo[0],b.hi[2]-b.lo[2])/2,h=(b.hi[1]-b.lo[1])/2,as=cv.clientWidth/Math.max(1,cv.clientHeight);rad=Math.max(h,w/Math.max(.2,as),.0001)*1.1;if(b.hi[1]-b.lo[1]>w*1.2)rad=Math.max(h*1.08,w/as*1.05);dist=3.6*(cur.z||1);tgt=[0,0,0];if(!keep){yaw=cur.y||0;pit=cur.pi||.08}dirty=true}
const BON=/^(frontal|parietal|temporal|occipital|esfenoides|etmoides|vomer|nasal|lagrimal|cigomatico|maxilar|palatino|cornete|mandibula|hioides|cervicales|toracicas|lumbares|sacro|costillas|esternon|clavicula|escapula|humero|cubito|radio|carpo|metacarpo|falanges|falanges_pie|pelvis|femur|rotula|tibia|perone|tarso|metatarso)$/;
const MAT=k=>BON.test(k)?'b':k==='dientes'?'d':/^(piel)$/.test(k)?'p':/^(laringe|epiglotis|bronquios)$/.test(k)?'k':/^(diafragma)$/.test(k)?'m':/^(aorta|cavas|art_|ven_|pierna_|coronarias|cor_ven|porta|hepaticas|renal_|cabeza)/.test(k)?'v':'o';
const TY={b:1,d:4,m:2,o:3,k:4,c:4,t:4,n:4,v:5,p:3},REAL={b:'#e9dcc0',m:'#b0473c'};
const hue=i=>{const h=(i*137.5+8)%360,s=.52,l=.6,f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
let mode='r',names=false;
function paint(){parts.forEach((p,i)=>{p.hx=mode==='p'?p.hp:p.hr;p.col=hex(p.hx);if(mode==='r'&&p.mat==='m'){const k=.92+.16*((i*7)%5)/4;p.col=p.col.map(x=>x*k)}});const b=$('[data-a="col"]');b.textContent=mode==='p'?'Color natural':'Un color por parte';root.querySelectorAll('.m3p i').forEach((e,i)=>e.style.background=parts[i].hx);dirty=true}
/* Nombres flotantes: se colocan de adelante hacia atrás y se omiten los que se encimarían */
const lay=$('.m3lab'),short=t=>t.replace(/ \(.*\)/,'').replace(/^Falange (\w+) .*/,'F. $1').replace(/^(\S+) (meta[ct])\w+$/,(m,a,b)=>'M'+b.slice(1)+'. '+{Primer:1,Segundo:2,Tercer:3,Cuarto:4,Quinto:5}[a]).replace(/^Cuneiforme /,'Cun. ').replace(/^.+ · /,'');
function labels(M,R){if(!names||solo>=0||!parts.length){if(lay.childElementCount)lay.textContent='';return}const W=cv.clientWidth,H=cv.clientHeight,L=[];parts.forEach((p,i)=>{if(!p.on||p.a<.3||i===sel||p.k==='discos')return;const c=p.g.ct,w=c[0]*M[3]+c[1]*M[7]+c[2]*M[11]+M[15],x=(c[0]*M[0]+c[1]*M[4]+c[2]*M[8]+M[12])/w,y=(c[0]*M[1]+c[1]*M[5]+c[2]*M[9]+M[13])/w;if(Math.abs(x)>.95||Math.abs(y)>.94||w>dist+(cur.lab?.75:.15))return;L.push([w,(x+1)/2*W,(1-y)/2*H,p])});const pr=p=>/^mc|^mt/.test(p.k)?0:1;L.sort((a,b)=>pr(a[3])-pr(b[3])||a[0]-b[0]);const D=[];let n=0;for(const[dz,x,y0,p]of L){const t=short(p.t),w=t.length*5.7+12,g=p.g,vx=[0,1,2].map(j=>(g.hi[j]-g.lo[j])/2),ux=M[1]*vx[0],uy=M[5]*vx[1],uz=M[9]*vx[2],my=(Math.abs(ux)+Math.abs(uy)+Math.abs(uz))/dz*H/2*.75;let y=y0,b=null;for(const q of[0,-1,1,-2,2,-3,3,-4,4,-5,5]){if(Math.abs(q)*13>my)break;y=y0+q*13;const c=[x-w/2,y-9,x+w/2,y+9];if(c[0]<2||c[2]>W-2||c[1]<2||c[3]>H-2||D.some(d=>c[0]<d[2]&&c[2]>d[0]&&c[1]<d[3]&&c[3]>d[1]))continue;b=c;break}if(!b)continue;D.push(b);let e=lay.children[n++];if(!e){e=document.createElement('span');lay.appendChild(e)}if(e.textContent!==t)e.textContent=t;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;if(n>45)break}while(lay.childElementCount>n)lay.lastChild.remove()}
async function open(s){
 if(!init())return;const me=++token;cur=s;sel=solo=-1;free();draw();tag.hidden=true;document.querySelectorAll('.m3cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===s.c));list(s);
 $('h3').textContent=s.t;$('.m3d').textContent=s.d;$('.m3n').textContent=s.n||'';$('.m3parts').innerHTML='';info();
 $('.m3k').innerHTML=(s.k||[]).map(k=>[k,topic(k)]).filter(x=>x[1]).map(x=>`<a href="#${x[0]}">📖 ${esc(x[1])}</a>`).join('');
 load.hidden=false;load.textContent='Cargando modelo…';
 let raw;
 if(s.cell){await new Promise(r=>setTimeout(r,30));if(me!==token)return;raw=M3C[s.cell]().map(p=>({t:p[0],col:p[1],d:p[2],V:new Float32Array(p[3].V.flat()),F:new Uint16Array(p[3].F.flat()),a:(p[4]||{}).a||1,c:!!(p[4]||{}).c}))}
 else{const K=s.p.flatMap(x=>{const[k,a]=Array.isArray(x)?x:[x,1],m=/^(pk|g):(.+)/.exec(k);return m?Object.keys(I).filter(q=>I[q][3]&&I[q][3][m[1]]===m[2]).map(q=>[q,a]):[[k,a]]}).filter(x=>!(s.no||[]).includes(x[0])),U=[...new Set(K.map(x=>I[x[0]][3]?'pk_'+I[x[0]][3].pk:x[0]))];let n=0;try{await Promise.all(U.map(x=>script(x).then(()=>{n++;if(me===token)load.textContent=`Cargando modelo… ${Math.round(n/U.length*100)}%`})))}catch(e){if(me===token)load.textContent='No se pudo cargar el modelo. Revisa tu conexión y vuelve a tocarlo.';return}if(me!==token||!gl)return;
  raw=K.map(([k,a])=>{const o=decode(k),i=I[k];const z=i[3]||{};return{k,t:i[0],col:i[1],d:i[2],V:o.V,F:o.F,a,c:true,grp:z.g,mir:z.mir,dib:z.dib,mat:z.m||MAT(k)}});}
 parts=raw.map((r,i)=>({k:r.k,t:r.t,d:r.d,hp:r.mat==='m'?hue(i):r.col,hr:REAL[r.mat]||r.col,mat:r.mat,ty:TY[r.mat]||0,grp:r.grp,dib:r.dib,a:r.a,c:r.c,on:true,g:buf(r.V,r.F,s.side,s.crop&&s.crop[r.k],r.mir,r.mat)}));
 mode=s.col||'r';const dif=parts.some(p=>p.hp!==p.hr);$('[data-a="col"]').hidden=!dif;names=!!s.lab;$('[data-a="names"]').setAttribute('aria-pressed',names);paint();
 const f=s.f?parts.filter(p=>s.f.includes(p.k)):parts;frame(f);const b=bounds(f);ax=s.ax||0;zb=ax?[b.lo[0],b.hi[0]]:[b.lo[2],b.hi[2]];cut.value=s.cut?s.cut*100:0;$('.m3cut').hidden=s.cell&&!parts.some(p=>p.c);
 load.hidden=true;let gp=null;$('.m3parts').innerHTML=parts.map((p,i)=>{let h='';if(p.grp&&p.grp!==gp)h=`<div class="m3g"><b>${esc(p.grp)}</b><button type="button" data-g="${esc(p.grp)}" aria-label="Mostrar u ocultar: ${esc(p.grp)}">👁</button></div>`;else if(!p.grp&&gp)h='<div class="m3g"><b>Referencia</b></div>';gp=p.grp;return h+`<div class="m3p" data-i="${i}"><button type="button" class="m3nm"><i style="background:${p.hx}"></i>${esc(p.t)}</button><button type="button" class="m3eye" aria-pressed="true" aria-label="Mostrar u ocultar ${esc(p.t)}">👁</button></div>`}).join('');
 auto=!calm;info();dirty=true}
const topic=k=>{const t=(window.GX_T||[]).find(t=>t.id===k);return t&&t.t.split(':')[0]};
function info(){const p=parts[sel],e=$('.m3info');e.innerHTML=p?`<b><i style="background:${p.hx}"></i>${esc(p.t)}</b><p>${esc(p.d)}</p>${p.dib?'<p class="m3dib">Esta parte la dibujé sobre el modelo: su forma y recorrido son aproximados.</p>':''}<div><button type="button" data-a="solo">${solo===sel?'Ver con lo demás':'Ver sola'}</button><button type="button" data-a="hide">Ocultar</button></div>`:'<p>Toca una parte del modelo, o elígela en la lista, para saber qué es y qué hace.</p>';
 tag.hidden=!p;if(p)tag.textContent=p.t;root.querySelectorAll('.m3p').forEach((x,i)=>{x.classList.toggle('on',i===sel);x.classList.toggle('off',!parts[i].on);x.querySelector('.m3eye').setAttribute('aria-pressed',parts[i].on)});dirty=true}
function pick(i){sel=i===sel&&solo<0?-1:i;if(sel>=0&&!parts[sel].on)parts[sel].on=true;if(solo>=0&&sel!==solo){solo=-1;home()}info()}
const home=()=>{const f=cur.f?parts.filter(p=>cur.f.includes(p.k)):parts;frame(f)};
/* Dibujo */
function mats(){const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pit),sx=Math.sin(pit),R=[cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy],k=1/rad,as=cv.width/cv.height,f=3.5,n=Math.max(.05,dist-4),F=dist+8,t=[0,1,2].map(i=>-k*(R[i]*cen[0]+R[3+i]*cen[1]+R[6+i]*cen[2])+tgt[i]);t[2]-=dist;
 const M=new Float32Array(16),A=(F+n)/(n-F),B=2*F*n/(n-F);for(let c=0;c<4;c++){const v=c<3?[k*R[c*3],k*R[c*3+1],k*R[c*3+2]]:t;M[c*4]=v[0]*f/as;M[c*4+1]=v[1]*f;M[c*4+2]=v[2]*A+(c===3?B:0);M[c*4+3]=-v[2]}return{M,R:new Float32Array(R)}}
const lim=p=>+cut.value>0&&p.c?zb[1]-(zb[1]-zb[0])*cut.value/100:1e6;
const vis=(p,i)=>solo>=0?i===solo:p.on;
function geo(p){gl.bindBuffer(gl.ARRAY_BUFFER,p.g.v);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,p.g.n);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,p.g.q);gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.g.f);gl.drawElements(gl.TRIANGLES,p.g.c,gl.UNSIGNED_SHORT,0)}
function size(){const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;return true}}
function draw(){if(!gl)return;size();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.047,.106,.18,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!parts.length)return;const{M,R}=mats();gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.m,false,M);gl.uniformMatrix3fv(u.r,false,R);gl.uniform3fv(u.K,ax?[1,0,0]:[0,0,1]);gl.uniform1f(u.e,cur&&cur.tx||1);labels(M,R);
 const one=(p,i,a)=>{gl.uniform3fv(u.c,p.col);gl.uniform1f(u.a,a);gl.uniform1f(u.g,sel>=0&&i!==sel&&solo<0?.72:0);gl.uniform1f(u.h,i===sel?1:0);gl.uniform1f(u.k,lim(p));gl.uniform1f(u.t,p.ty);gl.uniform3fv(u.w,p.g.w);geo(p)};
 const al=(p,i)=>i===sel?Math.max(p.a,solo===i?1:.8):p.a;
 parts.forEach((p,i)=>{if(vis(p,i)&&al(p,i)>=1)one(p,i,1)});
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);parts.forEach((p,i)=>{const a=al(p,i);if(vis(p,i)&&a<1){gl.depthMask(false);gl.colorMask(false,false,false,false);gl.depthMask(true);one(p,i,a);gl.colorMask(true,true,true,true);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);one(p,i,a);gl.depthFunc(gl.LESS)}});gl.depthMask(true)}
function hit(x,y){if(!gl||!parts.length)return-1;const{M,R}=mats(),r=cv.getBoundingClientRect(),X=Math.round((x-r.left)/r.width*cv.width),Y=Math.round((1-(y-r.top)/r.height)*cv.height),b=new Uint8Array(4);let f=-1;
 for(const T of[p=>p.a>.3,p=>p.a<=.3&&p.k!=='piel']){gl.disable(gl.BLEND);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(PK.p);gl.uniformMatrix4fv(PK.u.m,false,M);gl.uniform3fv(PK.u.K,ax?[1,0,0]:[0,0,1]);parts.forEach((p,i)=>{if(vis(p,i)&&T(p)){gl.uniform3f(PK.u.c,(i+1)/255,0,0);gl.uniform1f(PK.u.k,lim(p));geo(p)}});gl.readPixels(X,Y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);if(b[0]){f=b[0]-1;break}}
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
 else if(b.dataset.g){const L=parts.filter(p=>p.grp===b.dataset.g),v=!L.some(p=>p.on);if(solo>=0){solo=-1;home()}L.forEach(p=>p.on=v);if(sel>=0&&!parts[sel].on)sel=-1;info()}
 else if(b.dataset.a==='col'){mode=mode==='p'?'r':'p';paint();info()}
 else if(b.dataset.a==='names'){names=!names;b.setAttribute('aria-pressed',names);dirty=true}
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
