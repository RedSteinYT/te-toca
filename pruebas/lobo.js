const L=require('../app/lobo-motor.js'),A=require('assert');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,mz=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},pk=a=>a[Math.floor(R()*a.length)];
const mk=(roles,o={})=>{const g=L.crear(roles.map((_,i)=>i+1),99,1,[],{ver:true,...o},x=>x);roles.forEach((r,i)=>g.rol[i+1]=r);return g};
const N=(g,o)=>{L.noche(g);Object.assign(g.no,o);if(o.c)g.lov=[...o.c];L.amanecer(g);return g.fall.map(f=>f.id+f.why)};
let g;
g=mk(['lobo','protector','bruja','vidente','aldeano','aldeano']);A.deepEqual(N(g,{w:5,p:5}),[]);A(!L.opciones((L.noche(g),g),'protector').includes(5));
g=mk(['lobo','bruja','aldeano','aldeano','aldeano']);A.deepEqual(N(g,{w:3,h:true,x:4}),['4veneno']);A(!g.sana&&!g.mata);
g=mk(['lobo','bruja','aldeano','aldeano','aldeano']);A.deepEqual(N(g,{w:3,x:3}),['3lobo']);
g=mk(['lobo','cupido','aldeano','aldeano','cazador','aldeano']);A.deepEqual(N(g,{w:3,c:[3,5]}),['3lobo','5amor']);A.equal(L.sigue(g),'caza');L.disparar(g,1);A.equal(L.sigue(g),'fin');A.equal(g.win,'pueblo');
g=mk(['lobo','lobo','aldeano','aldeano','aldeano','aldeano','cupido'],{alc:true});N(g,{w:7,c:[1,3]});A.equal(L.sigue(g),'alcalde');g.may=4;L.votar(g,4);A.equal(L.sigue(g),'hereda');g.may=5;g.hereda=false;L.sigue(g);N(g,{w:5});A.equal(L.ganador(g),null);g.hereda=false;L.votar(g,2);N(g,{w:6});A.equal(L.sigue(g),'fin');A.equal(g.win,'amor');A.deepEqual(L.ganaron(g),[1,3]);
g=mk(['lobo','aldeano','aldeano','aldeano','vidente']);N(g,{w:2});L.votar(g,3);A.equal(L.sigue(g),'noche');N(g,{w:4});A.equal(L.sigue(g),'fin');A.equal(g.win,'lobos');
g=mk(['lobo','vidente','aldeano','aldeano','aldeano','aldeano']);g.ver=true;N(g,{w:2});L.votar(g,null);L.noche(g);A(!g.pasos.includes('vidente'));g.ver=false;g.n=1;L.noche(g);A(g.pasos.includes('vidente'));
// simulación
const T={};let max=0;
for(let n=5;n<=18;n++){const W={pueblo:0,lobos:0,amor:0,nadie:0};let dias=0;for(let k=0;k<3000;k++){const todo=k%2,ids=[...Array(n)].map((_,i)=>i+1),w=todo?L.maxLobos(n):L.sugLobos(n);let e=todo?mz(L.ESP).slice(0,Math.max(0,n-w-1)):L.sugEsp(n);
 g=L.crear(ids,99,w,e,{alc:R()<.6,ver:R()<.5},mz);A.equal(Object.values(g.rol).filter(r=>r==='lobo').length,w);A.equal(Object.keys(g.rol).length,n);let f='noche',it=0;
 while(f!=='fin'){A(++it<200,'bucle');
  if(f==='noche'){L.noche(g);for(const p of g.pasos){if(p==='cupido')g.lov=g.no.c=mz(L.vivos(g)).slice(0,2);if(p==='protector'&&L.hay(g,p))g.no.p=R()<.1?null:pk(L.opciones(g,p))??null;if(p==='lobo'){A(L.hay(g,'lobo'));g.no.w=pk(L.opciones(g,p))??null}if(p==='bruja'&&L.hay(g,p)){if(g.sana&&g.no.w!=null&&R()<.4)g.no.h=true;if(g.mata&&R()<.25)g.no.x=pk(L.opciones(g,'veneno'))??null}}L.amanecer(g);f=L.sigue(g)}
  else if(f==='caza'){L.disparar(g,R()<.1?null:pk(L.vivos(g)));f=L.sigue(g)}
  else if(f==='hereda'||f==='alcalde'){g.may=pk(L.vivos(g));g.hereda=false;f='debate';if(g.de==='dia')f='noche'}
  else if(f==='debate'){L.votar(g,R()<.08?null:pk(L.vivos(g)));f=L.sigue(g)}
  A.equal(new Set(g.out).size,g.out.length);if(g.lov.length)A(g.lov.every(i=>g.out.includes(i))||g.lov.every(i=>!g.out.includes(i)));
 }
 if(!todo){W[g.win]++;dias+=g.n}max=Math.max(max,g.n)}T[n]=[L.sugLobos(n)+' lobos',...L.sugEsp(n),'| pueblo '+Math.round(W.pueblo/15)+'%','noches '+(dias/1500).toFixed(1)].join(' ')}
console.log(T,'max noches',max,'OK');
