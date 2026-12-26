const BJ=require('../app/baraja.js'),{Hand}=require('pokersolver'),assert=require('assert');
const D=BJ.full(); assert(D.length===52&&new Set(D).size===52);
// 1. las 2,598,960 manos de 5
const n=Array(9).fill(0),cl=new Set();let royal=0;
for(let a=0;a<48;a++)for(let b=a+1;b<49;b++)for(let c=b+1;c<50;c++)for(let d=c+1;d<51;d++)for(let e=d+1;e<52;e++){const v=BJ.five([D[a],D[b],D[c],D[d],D[e]]);n[v[0]]++;if(v[0]===8&&v[1]===12)royal++;let k=0;for(let i=0;i<6;i++)k=k*14+(v[i]===undefined?13:v[i]);cl.add(k)}
assert.deepStrictEqual(n,[1302540,1098240,123552,54912,10200,5108,3744,624,40]);assert(royal===4&&cl.size===7462);console.log('5 cartas exacto',n.join(' '),'clases',cl.size);
// 2. mesas completas contra pokersolver
const ps=c=>c.replace('10','T');let ties=0,N=40000;
for(let t=0;t<N;t++){const k=2+t%9,ids=[...Array(k)].map((_,i)=>i),x=BJ.deal(ids),all=[...Object.values(x.hole).flat(),...x.board];assert(new Set(all).size===2*k+5&&all.every(c=>D.includes(c)));
 const H=ids.map(i=>{const h=Hand.solve([...x.hole[i],...x.board].map(ps));h.id=i;return h}),w=Hand.winners(H).map(h=>h.id).sort(),m=BJ.winners(ids,x.hole,x.board).sort();assert.deepStrictEqual(m,w,JSON.stringify(x));if(w.length>1)ties++}
console.log('mesas iguales al evaluador independiente',N,'empates',ties);
// 3. azar parejo: cada carta en cada posición
const M=260000,f=Array.from({length:52},()=>new Uint32Array(52));for(let t=0;t<M;t++)BJ.mix(D).forEach((c,i)=>f[i][D.indexOf(c)]++);
let chi=0;f.forEach(r=>r.forEach(o=>chi+=(o-M/52)**2/(M/52)));console.log('chi2',chi.toFixed(0),'esperado 2601 ±',(4*Math.sqrt(2*2601)).toFixed(0));assert(Math.abs(chi-2601)<4*Math.sqrt(2*2601));
const x22=BJ.deal([...Array(22)].map((_,i)=>i));assert(Object.values(x22.hole).flat().concat(x22.board).every(Boolean));
for(const h of['As 2h 3d 4c 5s 9h Kd','10s Js Qs Ks As 2h 2d','9s 9h 9d 9c Kh 2c 3c','As Ah Ad 3c 3h 3d 7s','2c 5c 8c 10c Kc Ks Kd','Jh Js 5d 5c 8h 8s Ac','Kh 10c 8d 5s 2h 3c Jd']){const b=BJ.best(h.split(' '));console.log(BJ.name(b.v),'|',b.cards.join(' '))}
