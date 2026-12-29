// Fabrica tableros de Sudoku con simetría, una sola solución y dificultad medida por las técnicas que piden: node pruebas/sudoku_base.js 130 240 escribe app/sudokus.js y servidor/sudokus.js
// Fácil: sale mirando un cuadro a la vez. Medio: también por filas, columnas y descartes. Difícil: pide pares, tríos, bloques o equis. Si uno solo se resolviera adivinando, no se guarda
const U=[];for(let i=0;i<9;i++){U.push([...Array(9)].map((_,k)=>i*9+k));}for(let i=0;i<9;i++)U.push([...Array(9)].map((_,k)=>k*9+i));for(let b=0;b<9;b++)U.push([...Array(9)].map((_,k)=>(b/3|0)*27+b%3*3+(k/3|0)*9+k%3));
const PE=[...Array(81)].map((_,c)=>[...new Set(U.filter(u=>u.includes(c)).flat())].filter(x=>x!==c)),DE=[...Array(81)].map((_,c)=>U.map((u,i)=>u.includes(c)?i:-1).filter(i=>i>=0));
const bc=n=>{let k=0;while(n){n&=n-1;k++}return k},R=n=>Math.random()*n|0,mez=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function cuenta(g,mx=2){ // soluciones, hasta mx
  const f=new Int16Array(9),c=new Int16Array(9),b=new Int16Array(9),v=[];for(let i=0;i<81;i++){const r=i/9|0,q=i%9,z=(r/3|0)*3+(q/3|0);if(g[i]){const m=1<<g[i];if(f[r]&m||c[q]&m||b[z]&m)return 0;f[r]|=m;c[q]|=m;b[z]|=m}else v.push(i)}
  let n=0,sol=null;const a=[...g];const va=k=>{if(k===v.length){n++;sol=sol||[...a];return n>=mx}let bi=k,bm=0,bn=10;for(let i=k;i<v.length;i++){const x=v[i],r=x/9|0,q=x%9,m=~(f[r]|c[q]|b[(r/3|0)*3+(q/3|0)])&1022,t=bc(m);if(t<bn){bn=t;bi=i;bm=m;if(t<2)break}}if(!bn)return false;[v[k],v[bi]]=[v[bi],v[k]];const x=v[k],r=x/9|0,q=x%9,z=(r/3|0)*3+(q/3|0);let L=[];for(let d=1;d<10;d++)if(bm>>d&1)L.push(d);for(const d of L){const m=1<<d;f[r]|=m;c[q]|=m;b[z]|=m;a[x]=d;if(va(k+1))return true;f[r]&=~m;c[q]&=~m;b[z]&=~m}a[x]=0;[v[k],v[bi]]=[v[bi],v[k]];return false};va(0);cuenta.sol=sol;return n}
function llena(){const g=Array(81).fill(0);const va=k=>{if(k===81)return true;let bi=-1,bl=null;for(let i=0;i<81;i++)if(!g[i]){const u=new Set(PE[i].map(p=>g[p])),L=[1,2,3,4,5,6,7,8,9].filter(d=>!u.has(d));if(!bl||L.length<bl.length){bi=i;bl=L;if(L.length<2)break}}if(bi<0)return true;for(const d of mez(bl)){g[bi]=d;if(va(k+1))return true}g[bi]=0;return false};va(0);return g}
// Resuelve como una persona. Devuelve la técnica más difícil que hizo falta y cuántas veces
function mide(g){
  g=[...g];const m=g.map((d,i)=>d?0:1022);const pon=(i,d)=>{g[i]=d;m[i]=0;for(const p of PE[i])m[p]&=~(1<<d)};g.forEach((d,i)=>d&&pon(i,d));const T={caja:0,linea:0,solo:0,bloque:0,par:0,trio:0,equis:0,espada:0};let falta=g.filter(d=>!d).length,ab=[];
  while(falta){
    // ¿cuántos números se pueden poner ahora mismo?
    let P=[];for(let u=0;u<27;u++)for(let d=1;d<10;d++){const L=U[u].filter(i=>m[i]>>d&1);if(L.length===1&&!U[u].some(i=>g[i]===d))P.push([u>17?'caja':'linea',L[0],d])}for(let i=0;i<81;i++)if(m[i]&&bc(m[i])===1)P.push(['solo',i,Math.log2(m[i])]);
    if(P.length){const o={caja:0,linea:1,solo:2};P.sort((a,b)=>o[a[0]]-o[b[0]]);ab.push(new Set(P.map(p=>p[1])).size);const[t,i,d]=P[0];T[t]++;pon(i,d);falta--;continue}
    let c=0;const qui=(i,x)=>{if(m[i]&x){m[i]&=~x;c++}};
    // locked candidates
    for(let b=18;b<27&&!c;b++)for(let d=1;d<10;d++){const L=U[b].filter(i=>m[i]>>d&1);if(L.length<2)continue;for(const u of DE[L[0]].filter(u=>u<18))if(L.every(i=>U[u].includes(i))){const a=c;U[u].forEach(i=>!L.includes(i)&&qui(i,1<<d));if(c>a)break}if(c)break}
    if(!c)for(let u=0;u<18&&!c;u++)for(let d=1;d<10&&!c;d++){const L=U[u].filter(i=>m[i]>>d&1);if(L.length<2)continue;const b=DE[L[0]].find(q=>q>17);if(L.every(i=>U[b].includes(i)))U[b].forEach(i=>!L.includes(i)&&qui(i,1<<d))}
    if(c){T.bloque++;continue}
    for(const n of[2,3]){for(let u=0;u<27&&!c;u++){const V=U[u].filter(i=>m[i]);if(V.length<=n)continue;const comb=(k,a,x)=>{if(a.length===n){if(bc(x)===n)V.forEach(i=>!a.includes(i)&&qui(i,x));return}for(let j=k;j<V.length&&!c;j++){const y=x|m[V[j]];if(bc(y)<=n)comb(j+1,[...a,V[j]],y)}};comb(0,[],0);if(c)break;
        const D=[1,2,3,4,5,6,7,8,9].map(d=>[d,V.reduce((q,i,k)=>q|(m[i]>>d&1)<<k,0)]).filter(q=>q[1]);const co2=(k,ds,x)=>{if(ds.length===n){if(bc(x)===n){const mk=ds.reduce((q,d)=>q|1<<d,0);V.forEach((i,k)=>x>>k&1&&qui(i,1022&~mk))}return}for(let j=k;j<D.length&&!c;j++){const y=x|D[j][1];if(bc(y)<=n)co2(j+1,[...ds,D[j][0]],y)}};co2(0,[],0)}if(c){T[n===2?'par':'trio']++;break}}
    if(c)continue;
    for(let d=1;d<10&&!c;d++)for(const[o,q]of[[0,9],[9,0]]){const F=[...Array(9)].map((_,k)=>[k,U[o+k].reduce((x,i,j)=>x|(m[i]>>d&1)<<j,0)]).filter(x=>bc(x[1])===2);for(let a=0;a<F.length&&!c;a++)for(let b=a+1;b<F.length&&!c;b++)if(F[a][1]===F[b][1])for(let j=0;j<9;j++)if(F[a][1]>>j&1)U[q+j].forEach((i,k)=>k!==F[a][0]&&k!==F[b][0]&&qui(i,1<<d));if(c)break}
    if(c){T.equis++;continue}
    return null}
  return{T,ab}}
module.exports={cuenta,mide,llena,U,PE,mez,R};
if(require.main===module){
  const META={f:[],m:[],d:[]},N=+process.argv[2]||150,t0=Date.now();let v=0;
  while((META.f.length<N||META.m.length<N||META.d.length<N)&&Date.now()-t0<(+process.argv[3]||200)*1e3){v++;const s=llena(),g=[...s],O=mez([...Array(41).keys()]);let n=81;const meta=META.f.length<N&&v%3===0?37+R(3):META.m.length<N&&v%3===1?30+R(3):22;
    for(const i of O){if(n<=meta)break;const j=80-i,a=g[i],b=g[j];g[i]=g[j]=0;if(cuenta(g)!==1){g[i]=a;g[j]=b}else n-=i===j?1:2}
    const q=mide(g);if(!q)continue;const{T,ab}=q,duro=T.bloque+T.par*2+T.trio*3+T.equis*4,sum=ab.reduce((a,b)=>a+b,0)/ab.length,mn=Math.min(...ab.slice(0,-6));
    if(n>=36&&n<=40&&!duro&&!T.linea&&!T.solo&&sum>9)META.f.length<N&&META.f.push([g.join(''),n,sum.toFixed(1)]);
    else if(n>=29&&n<=33&&T.bloque<=2&&!T.par&&!T.trio&&!T.equis&&T.linea+T.solo>=3&&sum>4.5)META.m.length<N&&META.m.push([g.join(''),n,sum.toFixed(1),duro]);
    else if(n<=28&&duro>=4&&duro<=14&&T.trio<=1&&T.equis<=1&&(T.par+T.trio+T.equis)>=1)META.d.length<N&&META.d.push([g.join(''),n,sum.toFixed(1),duro]);}
  const fs=require('fs'),R0=__dirname+'/../',corta=x=>x.replace(/0+/g,m=>'z'.repeat(m.length/26|0)+(m.length%26?String.fromCharCode(96+m.length%26):''));let t=fs.readFileSync(R0+'app/sudokus.js','utf8');const L=['f','m','d'].map(k=>'  "'+META[k].map(x=>corta(x[0])).join(' ')+'"').join(',\n');t=t.replace(/base = \[\n[\s\S]*?\n\]/,'base = [\n'+L+'\n]');for(const d of['app','servidor'])fs.writeFileSync(R0+d+'/sudokus.js',t);console.log(v,'intentos;',META.f.length,'fáciles,',META.m.length,'medios y',META.d.length,'difíciles')}
