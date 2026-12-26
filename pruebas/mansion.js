// La mansión: distancias iguales a las del plano, trampillas, puertas dobles, vestíbulo, bloqueos y partidas viejas
const A=require("assert"),MO=require("../servidor/motores"),{JUEGOS}=require("../servidor/juegos"),{PTA,PAS,DIR,MAPA,ANC,VES,esPas}=MO.U,M=MO.misterio,az=n=>Math.floor(Math.random()*n),fijo=(...l)=>()=>l.shift()-1;
for(const r in PAS)for(const q of PAS[r])A(PAS[q].includes(+r)); DIR.forEach((L,r)=>L.forEach(q=>A(DIR[q].includes(r)))); PTA.flat().forEach(c=>A(esPas(c)));
const nuevo=(n=3,per={a:0,b:1,c:2})=>{const g=M.crear(["a","b","c"].slice(0,n),{per},az);g.turno="a";return g},va=(g,d1,d2)=>A(!M.mover(g,"a",{a:"tirar"},fijo(d1,d2)));
let g=nuevo();A(g.pos.every(p=>p===VES));A.equal(M.ver(g,"a").hab,null);A.equal(M.mover(g,"a",{a:"sugerir",s:"s0",arma:"a0"},az),"enhab");
// distancias desde el vestíbulo: Galería 2, Teatro y Cocina 4, Música, Bodega e Invernadero 6, Observatorio y Biblioteca 7, Reloj 8
const lleg=(g,n)=>{const G=JSON.parse(JSON.stringify(g));G.mz=G.mz.map(()=>"izq");let a=Math.max(2,Math.min(6,n-2)),b=n-a;if(b<2)return null;M.mover(G,"a",{a:"tirar"},fijo(a,b,1,1,1));return G.al.filter(p=>p<0).map(p=>-1-p).sort()};
A.deepEqual(lleg(g,4),[3,5,8]);A.deepEqual(lleg(g,5),[3,5,8]);A.deepEqual(lleg(g,6),[1,2,3,5,6,8]);A.deepEqual(lleg(g,7),[0,1,2,3,5,6,7,8]);A.deepEqual(lleg(g,8),[0,1,2,3,4,5,6,7,8]);
// puerta doble: sin dados, al empezar el turno, una sola; con los dados se va por el pasillo
g=nuevo();g.pos[0]=-1;A(!lleg(g,4).includes(3));A.deepEqual(M.ver(g,"a").pue,[3]);A.equal(M.mover(g,"a",{a:"puerta",r:7},az),"mal");A(!M.mover(g,"a",{a:"puerta",r:3},az));A.equal(g.pos[0],-4);A.equal(g.fase,"sugiere");A.equal(M.mover(g,"a",{a:"puerta",r:7},az),"mal");
for(let r=0;r<9;r++)for(let q=0;q<9;q++){g=nuevo();g.pos[0]=-1-r;A.equal(!M.mover(g,"a",{a:"puerta",r:q},az),DIR[r].includes(q))}
// armas: seis cuartos distintos, y viajan con la pregunta
for(let i=0;i<50;i++)A.equal(new Set(nuevo().arm).size,6);g=nuevo();g.pos[0]=-3;A(!M.mover(g,"a",{a:"sugerir",s:"s1",arma:"a4"},az));A.equal(g.arm[4],2);A.equal(g.pos[1],-3);
// quién empieza: el dado más alto, y los empates se tiran otra vez
for(let i=0;i<300;i++){const g=M.crear([..."abcd"],{},az),u=g.ini[g.turno];for(const k of "abcd")if(k!==g.turno){const w=g.ini[k];let j=0;while(j<w.length&&j<u.length&&w[j]===u[j])j++;A(j<w.length?w[j]<u[j]:false,JSON.stringify(g.ini))}}
// regla clásica: preguntar otra vez exige salir, salvo que te lleven
for(const q of "ac"){const g=M.crear(["a","b","c"],{q,per:{a:0,b:1,c:2}},az);g.turno="a";g.pos[0]=-4;g.pos[1]=-6;const pr={a:"sugerir",s:"s1",arma:"a0"};const e=M.mover(g,"a",pr,az);if(q==="a")A(!e);else{A.equal(e,"clasica");A.equal(M.ver(g,"a").puede,false);A(!M.mover(g,"a",{a:"puerta",r:7},az));A(!M.mover(g,"a",pr,az))}while(g.fase!=="cierra")M.solo(g,M.quien(g)[0],az);M.mover(g,"a",{a:"fin"},az);A.equal(g.turno,"b");A.equal(M.ver(g,"b").puede,true);A(!M.mover(g,"b",{a:"sugerir",s:"s2",arma:"a1"},az));while(g.fase!=="cierra")M.solo(g,M.quien(g)[0],az);M.mover(g,"b",{a:"fin"},az);A.equal(!!g.tra.b,false)}
// pistas para elegir
{const con=(k,n=3)=>{const g=nuevo(n);g.mz=[k,...g.mz];M.mover(g,"a",{a:"tirar"},fijo(1,3,1,1,1,1,1,1));return g};
let g=con("pidea");A.equal(g.fase,"pista");A(g.pista.op.every(c=>c[0]==="a"&&!g.man.a.includes(c)));A.equal(M.ver(g,"b").pista.op,null);A.equal(M.mover(g,"a",{a:"ir",p:g.al[0]},az),"tiradado");A.equal(M.mover(g,"a",{a:"pista",c:"s0"},az),"mal");A(!M.mover(g,"a",{a:"pista",c:g.sol.a},az));A.deepEqual(g.nad,[g.sol.a]);A.equal(M.sabe(g,"b").sol.a,g.sol.a);A.equal(g.fase,"mueve");
g=con("pidel");const c=g.man.b.find(c=>c[0]==="l")||g.man.c.find(c=>c[0]==="l");A(!M.mover(g,"a",{a:"pista",c},az)||g.man.a.length);if(c){A(g.pub.includes(c))}
g=con("testigo");A(!M.mover(g,"a",{a:"pista",de:"c"},az));A.equal(g.fase,"pmuestra");A.deepEqual(M.quien(g),["c"]);A.equal(M.mover(g,"a",{a:"mostrar",c:g.man.c[0]},az),"noturno");A.equal(M.mover(g,"c",{a:"mostrar",c:g.man.b[0]},az),"mal");const z=g.man.c[1];A(!M.mover(g,"c",{a:"mostrar",c:z},az));A.equal(g.vis.a[z],"c");A.equal(g.vis.b[z],"c");A.equal(g.fase,"mueve");
g=con("izq");for(const [de,a] of [["a","b"],["b","c"],["c","a"]])A.equal(g.vis[a][M.ver(g,a).pista.sec[0]],de);A.equal(M.ver(g,"b").nov[1],"a");
g=con("todos");A.equal(g.pub.length,3);
// dos jugadores: que nadie la tenga no asegura el sobre
g=con("pides",2);const e=Object.values(g.occ4).find(c=>c[0]==="s");if(e){M.mover(g,"a",{a:"pista",c:e},az);A.deepEqual(g.nad,[e]);A.notEqual(M.sabe(g,"a").sol.s,e)}
// alguien se va en medio de una pista
for(const k of ["testigo","pides","izq","todos"])for(const quien of "abc")for(let q=0;q<30;q++){const g=con(k);if(k==="testigo"&&q%2)M.mover(g,"a",{a:"pista",de:"b"},az);M.salir(g,quien,az);let t=0;while(!g.fin&&t++<4000)A(!M.solo(g,M.quien(g)[0],az));A(g.fin)}}
// trampillas
g=nuevo();g.pos[0]=-7;A.deepEqual(M.ver(g,"a").pas,[2,4]);A.equal(M.mover(g,"a",{a:"pasadizo",r:5},az),"mal");A(!M.mover(g,"a",{a:"pasadizo",r:4},az));A.equal(g.pos[0],-5);A.equal(g.ev.de,6);A.equal(g.fase,"sugiere");
g=nuevo();g.pos[0]=-4;A.equal(M.mover(g,"a",{a:"pasadizo"},az),"mal");A.equal(M.mover(nuevo(),"a",{a:"pasadizo"},az),"mal");
// bloqueo: con alguien en la única salida de la Bodega no hay a dónde ir con los dados
g=nuevo();g.pos[0]=-2;g.pos[1]=PTA[1][0];A.deepEqual(lleg(g,12),[]);
// cruzar el vestíbulo: del pasillo de arriba (4,6) al costado (6,4) son 2 pasos, rodeando 4
g=nuevo();g.pos[0]=4*ANC+6;{const G=JSON.parse(JSON.stringify(g));G.mz=G.mz.map(()=>"izq");M.mover(G,"a",{a:"tirar"},fijo(2,2,1,1));A(G.al.includes(8*ANC+4));A(!G.al.includes(VES))}
// dos jugadores: cartas escondidas en las cuatro esquinas de la casa
g=M.crear(["a","b"],{},az);A.deepEqual(Object.keys(g.occ4).map(Number).sort(),[0,2,4,7]);
// sala guardada con el tablero anterior
let s=new JUEGOS.misterio("ABCD",1e6);const u=s.entrar("Uno",0,1e6),v=s.entrar("Dos",1,1e6);A(!s.hacer(u.id,"empezar",null,1e6));const o=JSON.parse(JSON.stringify(s.datos()));let q=JUEGOS.misterio.de(o,2e6,0);A.equal(q.fase,s.fase);delete o.g.tb;q=JUEGOS.misterio.de(JSON.parse(JSON.stringify(o)),2e6,3e5);A.equal(q.fase,"espera");A.equal(q.g,null);A(q.regresa(u.id,u.tok,2e6));A(!q.pausa);A(!q.hacer(u.id,"empezar",null,2e6));A.equal(q.g.tb,3);
// dónde caen las visitas: ningún cuarto queda olvidado
const vis=Array(9).fill(0),jug=[];for(let i=0;i<400;i++){const n=2+i%5,I=[..."abcdef"].slice(0,n),g=M.crear(I,{},az);let t=0;while(!g.fin&&t++<3000){const e=g.ev.n;M.solo(g,M.quien(g)[0],az);if(g.ev.k==="sugiere"||g.ev.k==="muestra")vis[+g.log.at(-1).t[2][1]]++}A(g.fin);jug.push(g.log.length)}
console.log("preguntas por cuarto",vis.map(x=>Math.round(x/vis.reduce((a,b)=>a+b)*100)+"%").join(" "),"| preguntas por partida",Math.round(jug.reduce((a,b)=>a+b)/jug.length));console.log("OK mansión");
