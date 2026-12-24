/* Galenario · Modelos 3D de células, dibujados por código (esquemas propios, no a escala). */
(function(){
const TAU=Math.PI*2;let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const mk=()=>({V:[],F:[]});
const join=(...L)=>{const o=mk();L.flat().forEach(m=>{const b=o.V.length;m.V.forEach(p=>o.V.push(p));m.F.forEach(t=>o.F.push([t[0]+b,t[1]+b,t[2]+b]))});return o};
/* Rejilla (u,v)→punto; cu/cv: cerrada en ese sentido. */
const grid=(f,nu,nv,cu,cv)=>{const o=mk(),U=cu?nu:nu+1,W=cv?nv:nv+1;for(let i=0;i<U;i++)for(let j=0;j<W;j++)o.V.push(f(i/nu,j/nv));const id=(i,j)=>(i%U)*W+(j%W);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)o.F.push([id(i,j),id(i,j+1),id(i+1,j)],[id(i+1,j),id(i,j+1),id(i+1,j+1)]);return o};
const sph=(c,r,n=20,g)=>{const R=Array.isArray(r)?r:[r,r,r];return grid((u,v)=>{const a=u*TAU,b=v*Math.PI,d=[Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a)],k=g?g(d):1;return[c[0]+R[0]*k*d[0],c[1]+R[1]*k*d[1],c[2]+R[2]*k*d[2]]},n,Math.max(6,n>>1),true,false)};
const nz=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* Tubo por una lista de puntos (suavizada), con radio fijo o función de t. */
const tube=(P,r,seg=8,n=0,closed)=>{const N=n||P.length*5,m=P.length,at=t=>{const s=closed?t*m:t*(m-1),i=Math.min(Math.floor(s),closed?m-1:m-2),f=s-i,g=k=>closed?P[(k+m)%m]:P[Math.max(0,Math.min(m-1,k))],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
 let pn=null;const fr=[];for(let i=0;i<=N;i++){const t=i/N,p=at(t),q=at(Math.min(1,t+.002)),q0=at(Math.max(0,t-.002)),T=nz([q[0]-q0[0],q[1]-q0[1],q[2]-q0[2]]);let A=pn||(Math.abs(T[1])<.9?[0,1,0]:[1,0,0]);const d=A[0]*T[0]+A[1]*T[1]+A[2]*T[2];A=nz([A[0]-d*T[0],A[1]-d*T[1],A[2]-d*T[2]]);pn=A;fr.push([p,A,cr(T,A),typeof r==='function'?r(t):r])}
 const o=grid((u,v)=>{const[p,A,B,R]=fr[Math.round(u*N)],a=v*TAU;return[0,1,2].map(k=>p[k]+R*(A[k]*Math.cos(a)+B[k]*Math.sin(a)))},N,seg,false,true);
 if(!closed)[0,N].forEach((i,e)=>{const c=o.V.length;o.V.push(fr[i][0]);for(let j=0;j<seg;j++)o.F.push([c,i*seg+j,i*seg+(j+1)%seg])});return o};
const rot=(m,ax,a)=>{const c=Math.cos(a),s=Math.sin(a),[i,j]=ax==='x'?[1,2]:ax==='y'?[2,0]:[0,1];return{V:m.V.map(p=>{const q=p.slice();q[i]=c*p[i]-s*p[j];q[j]=s*p[i]+c*p[j];return q}),F:m.F}};
const mov=(m,d,k=1)=>({V:m.V.map(p=>[p[0]*k+d[0],p[1]*k+d[1],p[2]*k+d[2]]),F:m.F});
const dots=(n,r,f,q=6)=>join(Array.from({length:n},(_,i)=>sph(f(i),r,q)));
const dir=()=>{const z=rnd()*2-1,a=rnd()*TAU,s=Math.sqrt(1-z*z);return[s*Math.cos(a),z,s*Math.sin(a)]};
const fib=(n,i)=>{const y=1-2*(i+.5)/n,s=Math.sqrt(1-y*y),a=i*2.39996;return[s*Math.sin(a),y,s*Math.cos(a)]};
const pill=(p,q,r,s=12)=>{const P=[0,1,2,3,4].map(i=>[0,1,2].map(k=>p[k]+(q[k]-p[k])*i/4));return tube(P,t=>r*Math.sqrt(Math.max(.0004,1-Math.pow(Math.abs(2*t-1),5))),s,22)};
/* Cada parte: [nombre, color, explicación, malla, {a: opacidad, c: 1 si el corte la afecta}] */
const D={};
D.animal=()=>{const nuc=[-.2,.1,-.05],
 nube=(d)=>1+.03*Math.sin(5*d[0]+2)*Math.cos(4*d[1])+.02*Math.sin(7*d[2]);
 const sheet=(R,a0,a1)=>{const g=(k)=>(u,v)=>{const a=a0+u*(a1-a0),b=.75+v*1.6,w=R+k+.018*Math.sin(b*9+a*3);return[nuc[0]+w*Math.sin(b)*Math.sin(a),nuc[1]+w*Math.cos(b),nuc[2]+w*Math.sin(b)*Math.cos(a)]};return join(grid(g(-.012),26,20),grid(g(.012),26,20))};
 const rer=join(sheet(.42,-2.9,-.5),sheet(.5,-2.7,-.7),sheet(.58,-2.5,-.9));
 const rel=join([0,1,2,3].map(i=>tube([[-.35+i*.12,-.42-.05*i,.05],[-.25+i*.1,-.52,.15-.05*i],[-.1+i*.08,-.44-.06*i,.0],[.0+i*.09,-.56+.03*i,.1],[.12+i*.07,-.5-.05*i,-.05]],.024,8,30)));
 const gol=join([0,1,2,3,4].map(i=>{const R=.24-.018*Math.abs(i-2);return grid((u,v)=>{const a=u*TAU,b=v*Math.PI,x=R*Math.sin(b)*Math.sin(a),z=R*.8*Math.sin(b)*Math.cos(a),y=.02*Math.cos(b);return[.45+x,.26+i*.055+y+.9*x*x+.5*z*z,.1+z]},22,8,true)}));
 const mit=[[[.42,-.28,.1],[.62,-.12,.08]],[[-.62,-.2,.05],[-.5,-.4,.1]],[[.1,.62,.05],[.3,.7,0]],[[.3,-.62,-.05],[.5,-.5,.0]],[[-.55,.52,.0],[-.38,.62,.08]],[[.66,.05,-.25],[.7,.25,-.2]]];
 return[['Membrana celular','#7fc4e8','Doble capa de lípidos con proteínas. Decide qué entra y qué sale de la célula.',sph([0,0,0],1,56,nube),{a:.38,c:1}],
 ['Núcleo','#8e6bd8','Guarda el ADN y controla la actividad de la célula. Su envoltura doble tiene poros.',sph(nuc,.33,34),{c:1}],
 ['Nucléolo','#4b2e83','Zona del núcleo donde se fabrican las subunidades de los ribosomas.',sph([nuc[0]+.04,nuc[1],nuc[2]-.02],.12,20)],
 ['Retículo endoplásmico rugoso','#4f9ed9','Membranas con ribosomas pegados. Aquí se fabrican las proteínas de membrana y las que se exportan.',rer],
 ['Ribosomas','#1f3b63','Leen el ARN mensajero y arman las proteínas. Pueden estar libres o pegados al retículo rugoso.',join(dots(90,.014,()=>{const a=-2.6+rnd()*1.8,b=.8+rnd()*1.5,w=.615;return[nuc[0]+w*Math.sin(b)*Math.sin(a),nuc[1]+w*Math.cos(b),nuc[2]+w*Math.sin(b)*Math.cos(a)]}),dots(60,.014,()=>{const d=dir(),r=.7+rnd()*.18;return[d[0]*r,d[1]*r,-Math.abs(d[2]*r)]}))],
 ['Retículo endoplásmico liso','#58c4b5','Fabrica lípidos, participa en la eliminación de tóxicos y guarda calcio. No tiene ribosomas.',rel],
 ['Aparato de Golgi','#f2a541','Modifica, clasifica y empaca las proteínas y los lípidos antes de enviarlos.',gol],
 ['Mitocondrias','#e8604c','Producen la mayor parte del ATP, la energía de la célula. Tienen su propio ADN.',join(mit.map(m=>pill(m[0],m[1],.075,14)))],
 ['Lisosomas','#7cb342','Vesículas con enzimas que digieren desechos y partes viejas de la célula.',dots(6,.06,i=>[[.2,-.2,.2],[-.1,-.72,0],[.68,-.35,-.2],[-.72,.15,.05],[.05,.42,.2],[-.35,-.7,-.2]][i],16)],
 ['Vesículas','#ffd166','Bolsitas que transportan sustancias entre los organelos y hacia la membrana.',dots(12,.028,i=>[.52+.24*rnd(),.52+.2*rnd(),.1+.25*(rnd()-.5)],10)],
 ['Centriolos','#f48fb1','Par de cilindros que ayuda a organizar los microtúbulos y participa en la división celular.',(()=>{const c=join(Array.from({length:9},(_,i)=>{const a=i/9*TAU;return tube([[.05*Math.cos(a),-.08,.05*Math.sin(a)],[.05*Math.cos(a),0,.05*Math.sin(a)],[.05*Math.cos(a),.08,.05*Math.sin(a)]],.015,6,4)}));return join(mov(c,[.2,.12,.12]),mov(rot(c,'z',Math.PI/2),[.33,.0,.12]))})()],
 ['Citoesqueleto','#b0bec5','Red de filamentos que da forma a la célula y sirve de riel para el transporte.',join(Array.from({length:26},()=>{const d=dir(),e=[d[0]*.93,d[1]*.93,-Math.abs(d[2])*.93];return tube([[.25,.06,.05],[e[0]*.5+.08,e[1]*.5+.05,e[2]*.5],e],.006,5,10)}))]]};
D.neurona=()=>{const den=[],br=(p,d,r,n)=>{const L=.32*(.7+rnd()*.5),q=[0,1,2].map(k=>p[k]+d[k]*L),m=[0,1,2].map(k=>(p[k]+q[k])/2+(rnd()-.5)*.06);den.push(tube([p,m,q],t=>r*(1-.4*t),8,10));if(n)for(let i=0;i<2;i++)br(q,nz(d.map(x=>x+(rnd()-.5)*1.3)),r*.6,n-1)};
 const so=[-1.5,0,0];[[-1,.3,.2],[-.6,.9,-.2],[-.3,-1,.2],[-.9,-.5,-.4],[.3,.9,.5],[.1,-.8,-.6],[-.7,.2,.9]].forEach(d=>{const n=nz(d);br([so[0]+n[0]*.26,n[1]*.26,n[2]*.26],n,.07,3)});
 const ax=t=>[-1.25+t*2.9,.12*Math.sin(t*5),.08*Math.sin(t*4)],A=Array.from({length:16},(_,i)=>ax(i/15)),end=ax(1),my=[],N=6;for(let i=0;i<N;i++){const a=.1+i*.14,b=a+.122;my.push(tube(Array.from({length:6},(_,k)=>ax(a+(b-a)*k/5)),t=>.085*Math.pow(Math.max(.02,1-Math.pow(Math.abs(2*t-1),8)),.4),16,26))}
 const ter=[],bot=[];for(let i=0;i<7;i++){const a=(i-3)*.32,b=(rnd()-.5)*.6,e=[end[0]+.42*Math.cos(a),end[1]+.42*Math.sin(a),end[2]+b];ter.push(tube([end,[end[0]+.2*Math.cos(a*.6),end[1]+.2*Math.sin(a*.6),end[2]+b*.4],e],t=>.028*(1-.4*t),8,12));bot.push(sph(e,.052,14))}
 return[['Soma (cuerpo celular)','#e9a6c9','Contiene el núcleo y la maquinaria que mantiene viva a la neurona. Aquí se suman las señales que llegan.',sph(so,.3,34,d=>1+.06*Math.sin(4*d[1]+3*d[0])),{c:1}],
 ['Núcleo','#6a3fa0','Guarda el ADN de la neurona.',sph([so[0],0,0],.13,22)],
 ['Dendritas','#d77fb0','Prolongaciones ramificadas que reciben las señales de otras neuronas.',join(den)],
 ['Axón','#f7c1d9','Prolongación que conduce el potencial de acción. Los espacios sin mielina son los nodos de Ranvier, donde la señal se renueva.',tube(A,t=>.05-.015*t,12,60)],
 ['Vaina de mielina','#ffe08a','Capas de membrana que aíslan el axón y hacen que la señal salte de nodo en nodo. En los nervios la forman las células de Schwann; en el sistema nervioso central, los oligodendrocitos.',join(my),{c:1}],
 ['Terminales axónicas','#f7a1c4','Ramas finales del axón, que llegan a otras células.',join(ter)],
 ['Botones sinápticos','#5bc0eb','Liberan los neurotransmisores en la sinapsis.',join(bot)]]};
D.sangre=()=>{const rbc=(c,k,rx,rz)=>{const m=grid((u,v)=>{const a=u*TAU,b=v*Math.PI,r=Math.sin(b),h=(.16+.62*r*r-.62*r*r*r*r)*.62;return[r*Math.sin(a),Math.sign(Math.cos(b))*h*Math.sqrt(Math.max(0,1-r*r))*1.25,r*Math.cos(a)]},36,24,true);return mov(rot(rot(m,'x',rx),'z',rz),c,k)};
 const ne=[-1.05,.55,0],ly=[.95,.75,0],mo=[1,-.75,0],eo=[-1.05,-.85,0],gran=(c,R,n,r)=>dots(n,r,()=>{const d=dir(),q=R*(.55+.38*rnd());return[c[0]+d[0]*q,c[1]+d[1]*q,c[2]-Math.abs(d[2])*q]});
 return[['Eritrocitos (glóbulos rojos)','#d63a3a','Llevan oxígeno unido a la hemoglobina. Tienen forma de disco hundido al centro y, ya maduros, no tienen núcleo.',join(rbc([0,.1,.1],.38,1.1,.2),rbc([.05,1.05,-.2],.38,.6,-.5),rbc([-.1,-.85,-.1],.38,1.4,.7),rbc([-1.95,-.1,-.2],.38,.4,1),rbc([1.95,.05,-.2],.38,.9,-.9))],
 ['Neutrófilo','#c9b6e8','El glóbulo blanco más abundante. Llega primero y se come a las bacterias.',sph(ne,.62,36),{a:.4,c:1}],
 ['Núcleo lobulado del neutrófilo','#5b3a9e','Suele tener de 2 a 5 lóbulos unidos por puentes delgados.',join(sph([ne[0]-.24,ne[1]+.16,-.05],.17,18),sph([ne[0]+.05,ne[1]+.26,-.05],.16,18),sph([ne[0]+.24,ne[1]+.0,-.05],.17,18),sph([ne[0]+.02,ne[1]-.22,-.05],.16,18),tube([[ne[0]-.24,ne[1]+.16,-.05],[ne[0]+.05,ne[1]+.26,-.05],[ne[0]+.24,ne[1],-.05],[ne[0]+.02,ne[1]-.22,-.05]],.045,8,30))],
 ['Gránulos del neutrófilo','#e58fb0','Bolsitas con sustancias que matan microbios.',gran(ne,.6,70,.018)],
 ['Eosinófilo','#f7c6b0','Participa en la defensa contra parásitos y en las alergias.',sph(eo,.6,36),{a:.35,c:1}],
 ['Núcleo del eosinófilo','#5b3a9e','Casi siempre tiene dos lóbulos.',join(sph([eo[0]-.19,eo[1]+.05,-.05],[.17,.22,.17],18),sph([eo[0]+.19,eo[1]+.05,-.05],[.17,.22,.17],18),tube([[eo[0]-.19,eo[1]+.1,-.05],[eo[0],eo[1]+.14,-.05],[eo[0]+.19,eo[1]+.1,-.05]],.04,8,14))],
 ['Gránulos del eosinófilo','#f26b4e','Grandes y de color rojo anaranjado con las tinciones habituales.',gran(eo,.58,80,.036)],
 ['Linfocito','#a9d3f0','Los linfocitos B producen anticuerpos; los T coordinan la defensa y destruyen células infectadas.',sph(ly,.44,32),{a:.4,c:1}],
 ['Núcleo del linfocito','#3f3a8c','Redondo y grande: ocupa casi toda la célula.',sph([ly[0],ly[1],-.03],.34,26)],
 ['Monocito','#b8d8c8','El glóbulo blanco más grande. Al entrar en los tejidos se convierte en macrófago.',sph(mo,.76,38,d=>1+.03*Math.sin(5*d[0])*Math.cos(4*d[1])),{a:.4,c:1}],
 ['Núcleo del monocito','#4a4a9c','Con forma de riñón o herradura.',tube([[mo[0]-.32,mo[1]-.22,-.05],[mo[0]-.32,mo[1]+.18,-.05],[mo[0],mo[1]+.34,-.05],[mo[0]+.32,mo[1]+.16,-.05],[mo[0]+.28,mo[1]-.2,-.05]],t=>.17*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(2*t-1),6))),16,34)],
 ['Plaquetas','#f3d17a','Fragmentos de megacariocitos que taponan las heridas e inician el coágulo.',join([[-.45,1.2],[.5,.2],[-.4,-.35],[.35,-1.35],[-.2,-1.45],[1.75,.75],[-1.85,.75]].map(p=>sph([p[0],p[1],.1],[.12,.09,.055],14)))]]};
D.bacteria=()=>{const cap=(R,H,n=40)=>grid((u,v)=>{const a=u*TAU,b=v*Math.PI,x=Math.cos(b);return[-(x>0?H:-H)-R*x+0*(b),R*Math.sin(b)*Math.cos(a),R*Math.sin(b)*Math.sin(a)]},n,30,true),B=(R,n)=>{const m=cap(R,.7,n);return m};
 const nuc=[];for(let i=0;i<70;i++){const t=i/70*TAU;nuc.push([.62*Math.cos(t)+.12*Math.sin(9*t),.15*Math.sin(5*t)+.08*Math.cos(13*t),.15*Math.cos(7*t)+.07*Math.sin(11*t)])}
 const fl=[];for(let i=0;i<46;i++){const t=i/45;fl.push([1.2+t*2,.17*Math.sin(t*17)*Math.min(1,t*5),.17*Math.cos(t*17)*Math.min(1,t*5)])}
 return[['Cápsula','#bfe3b4','Capa pegajosa que tienen algunas bacterias. Las protege de las defensas del cuerpo.',B(.58),{a:.22,c:1}],
 ['Pared celular','#6fae5c','Capa rígida de peptidoglucano que le da forma. Es el blanco de antibióticos como la penicilina.',B(.5),{c:1}],
 ['Membrana plasmática','#e8c15a','Controla el paso de sustancias. Como no hay mitocondrias, aquí se produce la energía.',B(.45),{c:1}],
 ['Nucleoide (ADN)','#7a5fd0','ADN circular que flota en el citoplasma: las bacterias no tienen núcleo.',tube(nuc,.022,7,420,true)],
 ['Plásmido','#ff7aa8','Anillo pequeño de ADN aparte. Puede llevar genes de resistencia a antibióticos y pasar a otras bacterias.',join(tube(Array.from({length:14},(_,i)=>[-.8+.09*Math.cos(i/14*TAU),.2+.09*Math.sin(i/14*TAU),.05]),.016,7,60,true),tube(Array.from({length:14},(_,i)=>[.82+.07*Math.cos(i/14*TAU),-.18+.07*Math.sin(i/14*TAU),.05]),.016,7,60,true))],
 ['Ribosomas','#2f4b6e','Fabrican proteínas. Son 70S, distintos de los nuestros, por eso algunos antibióticos los atacan sin dañar igual a nuestras células.',dots(110,.02,()=>{const x=(rnd()*2-1)*.95,a=rnd()*TAU,r=.27+rnd()*.1;return[x,r*Math.cos(a),r*Math.sin(a)]})],
 ['Fimbrias o pili','#a6cf98','Filamentos cortos para pegarse a superficies y células.',join(Array.from({length:90},()=>{const x=(rnd()*2-1)*.7,a=rnd()*TAU,c=Math.cos(a),s=Math.sin(a);return tube([[x,.48*c,.48*s],[x+.03,.62*c,.62*s],[x+(rnd()-.5)*.15,.8*c,.8*s]],.007,5,5)}))],
 ['Flagelo','#4db6ac','Cola giratoria que mueve a la bacteria. No todas lo tienen.',tube(fl,.028,8,240)]]};
D.coronavirus=()=>{const S=[],n=34;for(let i=0;i<n;i++){const d=fib(n,i),u=nz(cr(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cr(d,u);S.push(tube([[0,1,2].map(k=>d[k]*.98),[0,1,2].map(k=>d[k]*1.12),[0,1,2].map(k=>d[k]*1.24)],.026,7,6));for(let j=0;j<3;j++){const a=j/3*TAU;S.push(sph([0,1,2].map(k=>d[k]*1.3+.06*(u[k]*Math.cos(a)+w[k]*Math.sin(a))),.075,10))}}
 const R=[];for(let i=0;i<260;i++){const t=i/259,a=t*TAU*6.5,b=.25+t*2.6,r=.6+.04*Math.sin(t*150);R.push([r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)])}
 return[['Envoltura','#8fa9c9','Capa de lípidos que el virus toma de la célula infectada. El jabón y el alcohol la destruyen.',sph([0,0,0],1,56),{c:1}],
 ['Proteína S (espiga)','#e5484d','La "llave" con la que el virus se une al receptor ACE2 de nuestras células. Es el blanco de las vacunas.',join(S)],
 ['Proteína M (membrana)','#f2a541','La más abundante de la envoltura. Da forma al virus.',dots(150,.032,i=>fib(150,i).map(x=>x*1.01),8)],
 ['Proteína E (envoltura)','#ffe27a','Está en poca cantidad y ayuda a armar y liberar virus nuevos.',dots(16,.045,i=>fib(16,i).map((x,k)=>x*1.015*(k===1?.98:1)),8)],
 ['ARN viral','#7a5fd0','Material genético: una sola cadena de ARN con las instrucciones para hacer más virus.',tube(R,.016,6,900)],
 ['Proteína N (nucleocápside)','#4fb3a5','Envuelve y protege el ARN.',dots(130,.042,i=>R[i*2],8)]]};
D.enterocito=()=>{const box=(rx,h0,h1,n=44)=>grid((u,v)=>{const a=u*TAU,c=Math.cos(a),s=Math.sin(a),q=Math.pow(Math.pow(Math.abs(c),4)+Math.pow(Math.abs(s),4),-.25),e=v<.12?Math.sin(v/.12*Math.PI/2):v>.88?Math.sin((1-v)/.12*Math.PI/2):1,y=v<.12?h1:v>.88?h0:h1-(v-.12)/.76*(h1-h0);return[rx*q*e*s,y,rx*q*e*c]},n,34,true);
 const mv=[];for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const x=i*.072,z=j*.072;if(Math.pow(Math.abs(x),4)+Math.pow(Math.abs(z),4)>.042)continue;mv.push(tube([[x,1.0,z],[x,1.12,z],[x,1.27,z]],t=>t>.93?.012:.026,7,7))}
 return[['Membrana celular','#f0b9a0','Forma de columna. Las células se unen a sus vecinas con uniones estrechas para que nada pase sin control.',box(.5,-1,1),{a:.45,c:1}],
 ['Microvellosidades','#e8745f','El "borde en cepillo". Multiplican la superficie para absorber y tienen enzimas que terminan la digestión.',join(mv)],
 ['Núcleo','#7a56c4','Ovalado y hacia la base de la célula.',sph([0,-.42,0],[.25,.34,.25],28),{c:1}],
 ['Nucléolo','#432878','Donde se forman los ribosomas.',sph([.03,-.4,-.05],.09,16)],
 ['Mitocondrias','#e34f3c','Dan la energía que se necesita para absorber nutrientes contra su gradiente.',join([[-.3,.55,.05],[.28,.62,-.05],[.05,.72,.12],[-.12,.4,-.2],[.32,.25,.1],[-.33,.12,-.05],[.2,-.82,.05],[-.22,-.84,0]].map(p=>pill([p[0],p[1]-.09,p[2]],[p[0]+.02,p[1]+.09,p[2]],.05,12)))],
 ['Aparato de Golgi','#f2a541','Prepara los quilomicrones, los paquetes que transportan la grasa absorbida.',join([0,1,2,3].map(i=>sph([.0,.12+i*.055,0],[.2-.015*i,.016,.15],20)))],
 ['Gotas de grasa y quilomicrones','#ffe07a','Las grasas absorbidas salen empacadas hacia la linfa.',dots(16,.035,()=>[(rnd()-.5)*.6,-.05+rnd()*.9,(rnd()-.5)*.5],10)],
 ['Membrana basal','#8fb8d8','Capa de soporte sobre la que descansa el epitelio.',mov(sph([0,0,0],[.85,.04,.85],40),[0,-1.08,0])]]};
D.espermatozoide=()=>{const T=(a,b,n)=>Array.from({length:n},(_,i)=>{const x=a+(b-a)*i/(n-1);return[x,.16*Math.sin((x+.9)*2.6)*Math.min(1,Math.max(0,(x+.9)*.7)),0]});const M=[];for(let i=0;i<150;i++){const t=i/149,x=-.98+t*.72,c=T(x,x+.01,2)[0];M.push([x,c[1]+.062*Math.cos(t*TAU*13),.062*Math.sin(t*TAU*13)])}
 return[['Núcleo (cabeza)','#7a5fd0','Lleva 23 cromosomas muy compactos: la mitad de la información genética.',sph([-1.32,0,0],[.31,.21,.12],32)],
 ['Acrosoma','#f2a541','Capuchón con enzimas que ayuda a atravesar la zona pelúcida del ovocito.',(()=>{const m=sph([-1.33,0,0],[.36,.25,.155],36);m.F=m.F.filter(t=>t.every(i=>m.V[i][0]<-1.33));return m})(),{a:.55}],
 ['Cuello','#90a4ae','Une la cabeza con la cola y contiene el centriolo.',tube([[-1.04,0,0],[-1.01,0,0],[-.97,0,0]],.055,12,5)],
 ['Mitocondrias (pieza intermedia)','#e8604c','Enrolladas en espiral, dan energía para nadar.',tube(M,.027,7,520)],
 ['Flagelo (cola)','#5bc0eb','Se mueve como látigo para impulsar al espermatozoide.',tube(T(-1,2.6,40),t=>.036*(1-.75*t)+.004,10,150)]]};
D.adn=()=>{const N=30,dy=.1,R=.5,off=2.35,at=(i,k)=>{const a=i/10.5*TAU+(k?off:0);return[R*Math.sin(a),(i-(N-1)/2)*dy,R*Math.cos(a)]};const seq='ATGCGTACCTGAAGCTTAGGCATCGATTCG',B={A:[],T:[],G:[],C:[]},co={A:'T',T:'A',G:'C',C:'G'};
 for(let i=0;i<N;i++){const p=at(i,0),q=at(i,1),m=p.map((x,k)=>(x+q[k])/2),b=seq[i],pu=b==='A'||b==='G',f=pu?.57:.43,c=p.map((x,k)=>x+(q[k]-x)*f),g=(s,e)=>tube([s,s.map((x,k)=>(x+e[k])/2),e],.034,8,4);B[b].push(g(p,c.map((x,k)=>x-(q[k]-p[k])*.012)));B[co[b]].push(g(q,c.map((x,k)=>x+(q[k]-p[k])*.012)))}
 const bb=k=>tube(Array.from({length:N},(_,i)=>at(i,k)),.065,12,220);
 return[['Cadena 1 (azúcar y fosfato)','#4f9ed9','Esqueleto de desoxirribosa y fosfato.',bb(0)],['Cadena 2 (azúcar y fosfato)','#f2a541','Corre en sentido contrario a la otra: son antiparalelas.',bb(1)],
 ['Adenina (A)','#e5484d','Siempre se une con timina, por dos puentes de hidrógeno.',join(B.A)],['Timina (T)','#ffd166','Se une con adenina. En el ARN la reemplaza el uracilo.',join(B.T)],['Guanina (G)','#4caf50','Se une con citosina, por tres puentes de hidrógeno.',join(B.G)],['Citosina (C)','#8e6bd8','Se une con guanina.',join(B.C)]]};
D.sarcomero=()=>{const H=[],g=.2;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const y=i*g*.87,z=j*g+(i&1?g/2:0);if(Math.hypot(y,z)<.6)H.push([y,z])}
 const rod=(a,b,y,z,r)=>tube([[a,y,z],[(a+b)/2,y,z],[b,y,z]],r,8,4),act=[],heads=[],tit=[];const seen=new Set();
 H.forEach(([y,z])=>{for(let k=0;k<6;k++){const a=k/6*TAU,Y=y+g*.58*Math.sin(a+Math.PI/6*0+Math.PI/2*0+.0),Z=z+g*.58*Math.cos(a+Math.PI/6),y2=y+g*.58*Math.sin(a+Math.PI/6),key=y2.toFixed(2)+Z.toFixed(2);if(seen.has(key))continue;seen.add(key);act.push(rod(-1.5,-.35,y2,Z,.02),rod(.35,1.5,y2,Z,.02))}
  for(let s=-1;s<=1;s+=2)for(let k=0;k<14;k++){const x=s*(.16+k*.062),a=k*1.05;heads.push(sph([x+s*.0,y+.066*Math.sin(a),z+.066*Math.cos(a)],[.026,.02,.02],6))}tit.push(rod(-1.5,-1,y,z,.008),rod(1,1.5,y,z,.008))});
 const disc=(x,r,w)=>grid((u,v)=>{const a=u*TAU,b=v*Math.PI;return[x+w*Math.cos(b),r*Math.sin(b)*Math.sin(a),r*Math.sin(b)*Math.cos(a)]},36,14,true);
 return[['Discos Z','#5bc0eb','Límites del sarcómero. Ahí se anclan los filamentos de actina.',join(disc(-1.5,.78,.035),disc(1.5,.78,.035))],
 ['Actina (filamento delgado)','#f2c14e','Se desliza hacia el centro cuando el músculo se contrae. Lleva troponina y tropomiosina, que regulan la unión.',join(act)],
 ['Miosina (filamento grueso)','#d64550','Motor del músculo: usa ATP para jalar la actina.',join(H.map(([y,z])=>rod(-1,1,y,z,.045)))],
 ['Cabezas de miosina','#ff8a80','Se unen a la actina, giran y la jalan; después se sueltan con una nueva molécula de ATP.',join(heads)],
 ['Línea M','#9575cd','Mantiene alineados los filamentos de miosina al centro.',disc(0,.66,.018),{a:.6}],
 ['Titina','#a5d6a7','Proteína elástica gigante que centra la miosina y ayuda a que el músculo recupere su forma.',join(tit)]]};
/* Bloque de piel: láminas cerradas entre dos superficies y, al frente, las estructuras en relieve. */
D.piel=()=>{const X0=-1.15,X1=1.15,Z0=-.85,cara=(f,nu,nv,d)=>{const m=grid(f,nu,nv),n=[0,0,0];m.F.forEach(t=>{const[a,b,c]=t.map(i=>m.V[i]),k=cr(b.map((x,i)=>x-a[i]),c.map((x,i)=>x-a[i]));n[0]+=k[0];n[1]+=k[1];n[2]+=k[2]});if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0)m.F=m.F.map(t=>[t[0],t[2],t[1]]);return m};
 const L=(top,bot)=>{const x=u=>X0+(X1-X0)*u,z=v=>Z0*(1-v),m=(a,b,t)=>a+(b-a)*t;return join(cara((u,v)=>[x(u),top(x(u),z(v)),z(v)],110,16,[0,1,0]),cara((u,v)=>[x(u),bot(x(u),z(v)),z(v)],110,16,[0,-1,0]),cara((u,v)=>[x(u),m(top(x(u),0),bot(x(u),0),v),0],110,5,[0,0,1]),cara((u,v)=>[x(u),m(top(x(u),Z0),bot(x(u),Z0),v),Z0],110,2,[0,0,-1]),...[[X0,-1],[X1,1]].map(([q,s])=>cara((u,v)=>[q,m(top(q,z(u)),bot(q,z(u)),v),z(u)],16,5,[s,0,0])))};
 const pap=(x,z)=>.04*Math.cos(x*19)*(.75+.25*Math.cos(z*17)),sup=(x,z)=>.95+.012*Math.sin(x*9+z*4)+.006*Math.sin(x*23-z*15),b=(d,w)=>(x,z)=>sup(x,z)*(1-w)+.95*w-d+w*pap(x,z),pl=(y,a=0)=>(x,z)=>y+a*Math.sin(x*4+z*3);
 const s1=b(.075,.15),s2=b(.125,.4),s3=b(.225,.8),s4=b(.275,1),pr=pl(.47,.015),rh=pl(-.18,.03),hm=pl(-.92,.02);
 const px=t=>-.72+.4*t,py=t=>-.36+1.3*t,fol=t=>[px(t),py(t),.0],pelo=(x,z,h)=>tube([[x-.03,.93,z],[x+.05,.93+h*.5,z],[x+.16,.93+h,z+.02]],t=>.02*(1-.7*t),8,10);
 const gl=[];for(let i=0;i<44;i++){const t=i/43,a=t*TAU*4.3;gl.push([.72+.15*Math.cos(a)*(1-.3*Math.sin(t*9)),-.42+.12*Math.sin(a*1.0+t*5)+.08*(t-.5),.03+.06*Math.sin(a*1.7)])}
 const duc=[gl[43],[.72,-.16,.03],[.75,.15,.03],[.7,.45,.03],[.73,.64,.03]];for(let i=0;i<=14;i++){const t=i/14;duc.push([.73+.028*Math.cos(t*TAU*2.5),.69+t*.27,.03+.02*Math.sin(t*TAU*2.5)])}
 const asa=(x,dz)=>[[x-.05,.42,dz],[x-.022,.56,dz+.01],[x-.016,.655,dz+.015]],crestas=[-2,-1,0,1,2,3].map(k=>k*TAU/19).filter(x=>Math.abs(x-.73)>.12&&Math.abs(x+.3)>.12);
 const plexo=(y0,y1,o,r)=>join(tube([[X0,y0,.03+o],[-.5,y0+.03,.03+o],[.1,y0-.03,.03+o],[.6,y0+.02,.0+o],[X1,y0,.03+o]],r,10,40),tube([[.02+o*3,y0,.03+o],[.0+o*3,(y0+y1)/2,.045+o],[.06+o*3,y1,.03+o]],r*.7,8,14),tube([[X0,y1,.02+o],[-.55,y1-.02,.03+o],[.06,y1,.03+o],[.6,y1-.02,.02+o],[X1,y1,.02+o]],r*.5,8,40));
 const adi=[];for(let r=0;r<6;r++)for(let i=0;i<17;i++){const x=-1.07+i*.134+(r&1?.067:0),y=-.28-r*.112;if(x>1.1||Math.hypot(x-.72,(y+.42))<.23||Math.hypot(x-.18,(y+.55)*1.4)<.2||Math.hypot(x+.72,y+.36)<.13)continue;adi.push(sph([x+.012*Math.sin(i*7+r),y+.01*Math.cos(i*5),.0],[.068,.06,.06],12))}
 const pac=[0,1,2,3].map(i=>{const k=1-.22*i;return sph([.18,-.55,.02+i*.028],[.13*k,.085*k,.075],26)});
 const en=(f,n,r,z=.004)=>dots(n,r,i=>{const x=X0+.05+(X1-X0-.1)*(i+.5)/n;return[x,f(x,0),z]},9);
 return[['Estrato córneo','#e9cda9','La capa de más afuera. Son células muertas, planas y llenas de queratina que se desprenden todo el tiempo. Forma la barrera contra el agua y los microbios.',L(sup,s1),{g:'Epidermis'}],
 ['Estrato granuloso','#d8a07c','Sus células fabrican queratina y lípidos que sellan la piel; después pierden el núcleo.',L(s1,s2),{g:'Epidermis'}],
 ['Estrato espinoso','#c67d6c','Varias filas de queratinocitos unidos por desmosomas, que le dan resistencia. Aquí hay células de Langerhans, que vigilan a los microbios.',L(s2,s3),{g:'Epidermis'}],
 ['Estrato basal','#8a4a63','La capa más profunda de la epidermis. Sus células se dividen y renuevan la piel. También contiene melanocitos y células de Merkel.',L(s3,s4),{g:'Epidermis'}],
 ['Melanocitos','#3d2418','Fabrican melanina, el pigmento que da color a la piel y protege el ADN de la luz ultravioleta.',en((x,z)=>(s3(x,z)+s4(x,z))/2,15,.017),{g:'Epidermis'}],
 ['Dermis papilar','#f2b3a6','Tejido conectivo laxo. Sus papilas encajan con la epidermis y le llevan nutrientes, porque la epidermis no tiene vasos.',L(s4,pr),{g:'Dermis'}],
 ['Dermis reticular','#e4938a','La parte más gruesa de la dermis. Sus fibras de colágeno y elastina dan firmeza y elasticidad.',L(pr,rh),{g:'Dermis'}],
 ['Hipodermis','#e2b85a','Tejido subcutáneo que une la piel con lo que está debajo. Muchos autores no la cuentan como parte de la piel.',L(rh,hm),{g:'Hipodermis (tejido graso)'}],
 ['Adipocitos','#f8dc84','Células que guardan grasa. Dan energía, aíslan del frío y amortiguan los golpes.',join(adi),{g:'Hipodermis (tejido graso)'}],
 ['Músculo','#b0473c','No es parte de la piel: está debajo de la hipodermis, cubierto por su fascia.',L(hm,pl(-1.2)),{g:'Debajo de la piel'}],
 ['Pelo','#4a3020','Hecho de queratina. Crece desde el bulbo del folículo.',join(tube([fol(.03),fol(.3),fol(.6),fol(.95),[-.24,1.2,.03],[-.12,1.42,.06]],t=>.03*(1-.55*t),10,40),pelo(-.75,-.45,.36),pelo(.15,-.6,.4),pelo(.6,-.4,.34),pelo(-.2,-.7,.38)),{g:'Anexos de la piel'}],
 ['Folículo piloso','#c2694f','Vaina que rodea la raíz del pelo. En el fondo, el bulbo recibe vasos y fabrica el pelo.',join(tube([fol(.0),fol(.25),fol(.5),fol(.75),fol(.99)],t=>.07-.012*t,16,30),sph(fol(0),[.1,.1,.09],22)),{g:'Anexos de la piel',a:.55}],
 ['Glándula sebácea','#f6e27f','Produce sebo, una grasa que lubrica el pelo y la piel. Desemboca en el folículo.',join([[-.36,.36,.05,.062],[-.3,.3,.06,.055],[-.38,.27,.05,.05],[-.29,.39,.05,.05],[-.42,.4,.03,.045]].map(p=>sph([p[0],p[1],p[2]],p[3],16))),{g:'Anexos de la piel'}],
 ['Músculo erector del pelo','#b8433a','Músculo liso que levanta el pelo con el frío o el miedo: es lo que pone la piel de gallina.',tube([[-.57,.03,.04],[-.38,.15,.05],[-.17,.36,.04],[-.08,.57,.03]],t=>.03-.01*t,10,20),{g:'Anexos de la piel'}],
 ['Glándula sudorípara ecrina','#5fb6d9','Fabrica el sudor, que enfría el cuerpo al evaporarse. Su conducto se abre en un poro.',join(tube(gl,.03,9,200),tube(duc,.019,9,110)),{g:'Anexos de la piel'}],
 ['Arterias y capilares','#e0383c','Llevan oxígeno y nutrientes a la dermis. Al dilatarse dejan salir calor; al cerrarse, lo conservan.',join(plexo(-.2,.42,0,.034),...crestas.map(x=>tube(asa(x,.015),.008,6,12))),{g:'Vasos y nervios'}],
 ['Venas','#3f6fd6','Regresan la sangre de la piel.',join(plexo(-.28,.37,.022,.036),...crestas.map(x=>tube(asa(x,.015).map(p=>[2*x-p[0],p[1],p[2]]),.008,6,12))),{g:'Vasos y nervios'}],
 ['Nervios','#f4d35e','Traen a la médula el tacto, el dolor y la temperatura. Hay terminaciones libres que llegan hasta la epidermis.',join(tube([[X0,-.72,.05],[-.4,-.74,.06],[.1,-.7,.07],[.5,-.75,.06],[X1,-.72,.05]],.026,9,40),tube([[-.05,-.72,.06],[.0,-.6,.06],[.07,-.55,.05]],.014,8,12),tube([[.3,-.72,.06],[.42,-.2,.06],[.36,.2,.06],[.34,.5,.05],[.33,.6,.04]],.013,8,24),tube([[.36,.2,.06],[.47,.45,.05],[.51,.66,.03],[.5,.76,.02]],.008,7,18)),{g:'Vasos y nervios'}],
 ['Corpúsculo de Meissner','#8fd18a','Siente el tacto ligero. Está en las papilas dérmicas, sobre todo en yemas de los dedos, palmas, plantas y labios.',join([0,1,2,3,4].map(i=>sph([.331,.6+i*.02,.03],[.03-.004*Math.abs(i-2),.013,.022],14))),{g:'Vasos y nervios'}],
 ['Corpúsculo de Pacini','#c9b3e6','Siente la presión profunda y la vibración. Está hecho de capas, como una cebolla.',join(pac),{g:'Vasos y nervios'}]]};
window.M3C=D;
window.M3S.push(
 {id:'piel-capas',c:'organos',t:'Capas de la piel',d:'Un bloque de piel visto por dentro: epidermis, dermis e hipodermis, con el pelo, las glándulas, los vasos y los nervios. Oculta una capa con el ojito para ver lo que hay detrás.',cell:'piel',lab:1,y:.42,pi:.2,k:[],n:'Es un esquema: no está a escala y la epidermis se ve más gruesa de lo que es. Representa piel con pelo; el estrato lúcido solo existe en la piel gruesa de palmas y plantas, y ahí es donde más abundan los corpúsculos de Meissner.'},
 {id:'celula-animal',c:'celulas',t:'Célula animal',d:'La célula por dentro, con sus organelos. Mueve el corte para abrir o cerrar la membrana.',cell:'animal',cut:.5,y:.35,k:['sinapsis','respiracion-celular','ciclo-celular-mitosis']},
 {id:'neurona',c:'celulas',t:'Neurona',d:'Recibe señales por las dendritas y las envía por el axón.',cell:'neurona',y:.2,k:['potencial-de-accion','sinapsis','tejido-nervioso','bomba-sodio-potasio']},
 {id:'celulas-sangre',c:'celulas',t:'Células de la sangre',d:'Glóbulos rojos, glóbulos blancos y plaquetas.',cell:'sangre',cut:.5,y:.15,k:['celulas-sangre','grupos-sanguineos','hemoglobina','inmunidad-innata','linfocitos-t','hemostasia']},
 {id:'enterocito',c:'celulas',t:'Enterocito',d:'La célula del intestino que absorbe los nutrientes.',cell:'enterocito',cut:.5,y:.4,k:['tejido-epitelial','histologia-tubo-digestivo']},
 {id:'sarcomero',c:'celulas',t:'Sarcómero',d:'La unidad que se acorta cuando un músculo se contrae.',cell:'sarcomero',y:.45,k:['tejido-muscular']},
 {id:'espermatozoide',c:'celulas',t:'Espermatozoide',d:'El gameto masculino, con cabeza, pieza intermedia y cola.',cell:'espermatozoide',y:.3,k:['fecundacion','gametogenesis-meiosis']},
 {id:'bacteria',c:'celulas',t:'Bacteria',d:'Célula procariota: no tiene núcleo ni organelos con membrana.',cell:'bacteria',cut:.5,y:.35,k:['estructura-bacteriana','betalactamicos']},
 {id:'coronavirus',c:'celulas',t:'Coronavirus',d:'No es una célula: necesita entrar en una para multiplicarse.',cell:'coronavirus',cut:.62,y:.4,k:['covid-19','virus-replicacion','vacunas']},
 {id:'adn',c:'celulas',t:'ADN',d:'La doble hélice y sus pares de bases.',cell:'adn',k:['acidos-nucleicos','replicacion-adn','transcripcion']});
})();
