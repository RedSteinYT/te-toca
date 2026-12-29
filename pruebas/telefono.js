// Teléfono malogrado: miles de partidas al azar. Nadie toca dos veces la misma frase, nadie se queda sin nada que hacer, nada se ve antes de tiempo
const A=require("assert"),MO=require(process.argv[2]||"../servidor/motores.js"),P=MO.tele,az=n=>Math.random()*n|0,HJ=()=>Array.from({length:3+az(40)},()=>String.fromCharCode(35+az(57))).join("");
const M=Array.from({length:14},(_,i)=>"Frase de la app número "+i);let part=0,idos=0,pasos=0,juicios=0;
for(let q=0;q<6000;q++){const n=3+az(10),uno=!az(3),ids=Array.from({length:n},(_,i)=>uno?i+1:"j"+i),p=[4,6,12][az(3)],g=P.crear(ids,{s:90,p,uno,ini:az(20)},az,M),T=g.T;A(T%2===0&&T>=2&&T<=n);A.equal(g.cad.length,uno?1:n);let k=0,ultp=-1;
  for(const c of g.cad)A.equal(new Set([c.d,...c.r]).size,T<n?T+1:T); if(!uno)for(let s=0;s<T;s++)A.equal(new Set(g.cad.map(c=>c.r[s])).size,n); // en cada paso, una hoja para cada quien
  while(!g.fin&&k++<3000){pasos++;const L=P.quien(g),x=JSON.stringify(g.orden.map(i=>P.ver(g,i)));A(!/"mazo"|"bo"|"hj"/.test(x));
    if(["frase","dibuja","escribe"].includes(g.fase)){
      if(g.paso!==ultp){ultp=g.paso;if(g.paso)for(const i of uno?[g.turno]:g.orden){const v=P.ver(g,i);g.fase==="dibuja"?A(v.tx&&v.h===null):A(v.tx===null&&P.hojas(g,i).length<=1)}else A(g.orden.every(i=>!P.ver(g,i).tx))}
      A(!/"album"|"l":/.test(x));const id=L[az(L.length)];
      if(!uno&&!az(60)&&g.orden.length>3){P.salir(g,id);idos++;continue} if(!uno&&!az(25)){P.tic(g);continue} if(!uno&&!az(25)){P.solo(g,id);continue}
      if(!az(6)&&P.borra(g,id,g.paso%2?HJ():"a medias")&&!az(3)){P.solo(g,id);continue} if(uno&&g.fase==="dibuja"&&!g.vi){A.equal(P.auto(g),0);A(!P.mover(g,id,{a:"abre"}));A.equal(P.auto(g),90000);continue}
      A.equal(P.mover(g,id,{a:"listo",p:g.paso+1,v:"xx"}),"tarde");if(!az(12)){A(P.mover(g,id,{a:"listo",p:g.paso,v:""}));continue}
      A(!P.mover(g,id,{a:"listo",p:g.paso,v:g.paso%2?HJ():"dice "+id+" <b>"+k}));if(!uno&&!az(8)&&g.ya.includes(id))A(!P.mover(g,id,{a:"sigo"}));
    }else{const c=g.cad[g.rc];A(c.l.length>=1&&c.l[0].k==="f"&&c.l[0].t);A(P.hojas(g,g.orden[0]).every(h=>g.hj[h]));if(!uno&&!az(40)&&g.orden.length>3){P.salir(g,g.orden[az(g.orden.length)]);idos++;continue}
      if(!uno){A(g.orden.includes(g.turno));const o=g.orden.find(i=>i!==g.turno);A.equal(P.mover(g,o,{a:"pasa"}),"noturno");A(P.mover(g,o,{a:"juzga",v:2}))}
      // quien empezó la frase decide cómo llegó: hasta entonces no se puede seguir, y se decide una sola vez
      const me=uno?g.orden[0]:g.turno,V0=P.ver(g,g.orden[az(g.orden.length)]);A.equal(V0.jz,P.juzga(g));
      if(V0.jz){A.equal(V0.vd,null);A(c.l.some(q=>q.k==="a"&&q.t));A(P.tope(g)>0);if(uno||g.orden.includes(c.d))A.equal(P.mover(g,me,{a:"pasa"}),"juzga");A.equal(P.mover(g,me,{a:"juzga",v:3}),"mal");const cl=P.clave(g),w=az(4);if(w===3){P.tic(g);A.equal(c.v,P.igual(c))}else{A(!P.mover(g,me,{a:"juzga",v:w}));A.equal(c.v,w)}juicios++;A.notEqual(P.clave(g),cl);A.equal(g.ev.k,"juicio");A.equal(P.ver(g,me).vd,c.v);A.equal(P.mover(g,me,{a:"juzga",v:1}),"tarde");A(!g.fin);continue}
      A(!P.mover(g,me,{a:"pasa"}))}}
  A(g.fin,"no termina "+g.fase+g.paso);part++;const v=P.ver(g,g.orden[0]);A.equal(v.album.length,g.cad.length);v.album.forEach((q,i)=>{A([0,1,2].includes(q.v));A.equal(q.v,g.cad[i].v)});for(const c of g.cad){A(!c.l.some(q=>/[<>]/.test(q.t||"")));A(c.l.filter(q=>q.h).every(q=>g.hj[q.h]));if(!idos)A.equal(c.l.length,T+1)}
}
// Frases que dicen lo mismo con otras palabras: la app no lo sabe, la persona sí
{const g=P.crear([1,2,3],{uno:1,s:90},az,M);const j=(x)=>A(!P.mover(g,g.fase==="revela"?1:g.turno,x));j({a:"listo",p:0,v:"El plátano amarillo"});j({a:"abre"});j({a:"listo",p:1,v:HJ()});j({a:"listo",p:2,v:"La banana de color amarillo"});for(let k=0;k<3;k++)j({a:"pasa"});A(P.juzga(g));A.equal(P.igual(g.cad[0]),0);j({a:"juzga",v:2});A.equal(P.ver(g,null).vd,2);j({a:"pasa"});A(g.fin);A.equal(P.ver(g,null).album[0].v,2)}
// Una partida guardada antes de este cambio se puede seguir
{const g=P.crear([1,2,3],{uno:1,s:90},az,M);const j=(x)=>A(!P.mover(g,g.fase==="revela"?1:g.turno,x));j({a:"listo",p:0,v:"Un gato"});j({a:"abre"});j({a:"listo",p:1,v:HJ()});j({a:"listo",p:2,v:"un gáto"});g.fin={g:[]};A.equal(P.ver(g,null).album[0].v,2)}
console.log(juicios,"frases juzgadas");console.log(part,"partidas completas,",pasos,"pasos,",idos,"personas se fueron a la mitad");
