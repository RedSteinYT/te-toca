// Libro contable independiente, todo en céntimos enteros
const PK=require('../app/poker-motor.js'),A=require('assert');let seed=99;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;const C=v=>{const c=v*100,i=Math.round(c);A(Math.abs(c-i)<1e-6,'fracción de céntimo '+v);return i};
const casos=[[.01,.5],[.01,1],[.05,1],[.05,2.5],[.1,1],[.1,2],[.1,5],[.1,10],[.2,5],[.25,5],[.5,5],[.5,10],[.15,3.35],[.03,.97]];const T={};let R=0,emp=0,tr=0;
for(const [sb,pozo] of casos){const t=T[`${sb}/${pozo}`]={rondas:0,empates:0,porMoneda:0};
 for(let k=0;k<4000;k++){const n=3+Math.floor(rnd()*7),ids=[...Array(n)].map((_,i)=>i+1),g=PK.create({seating:ids,names:Object.fromEntries(ids.map(i=>[i,'J'+i])),casa:1+Math.floor(rnd()*n),sb,pozo});
  const M=Object.fromEntries(ids.map(i=>[i,C(pozo)])),put0=ids.map(i=>C(pozo)).reduce((a,b)=>a+b),added=Object.fromEntries(ids.map(i=>[i,0]));
  for(let q=0;q<6;q++){ids.forEach(i=>{if(!M[i]){PK.join(g,i,'',pozo);M[i]+=C(pozo);added[i]+=C(pozo)}});
   const S={...M},B={};PK.deal(g,rnd);ids.forEach(i=>B[i]=0);const sync=()=>ids.forEach(i=>{B[i]=C(g.round.p[i].total);A(B[i]>=0&&B[i]<=S[i]);A.equal(C(g.info[i].stack),S[i]-B[i])});sync();let steps=0;
   for(;;){while(!PK.done(g)){const o=PK.options(g),x=rnd(),hi=Math.max(...ids.map(i=>C(g.round.p[i].bet)));A.equal(C(o.need),Math.max(0,(C(g.round.high))-C(g.round.p[o.id].bet)));
      const grid=sb>=.5&&pozo>=5?10:(C(sb)%10||C(pozo)%10)?1:10;
      if(x<.1)PK.act(g,'fold');else if(x<.16)PK.act(g,'allin');else if(x<.4&&o.raise){const v=C(o.min)+grid*Math.floor(rnd()*Math.min(30,(C(o.max)-C(o.min))/grid+1));PK.act(g,'raise',Math.min(v,C(o.max))/100)}else if(o.check||o.call)PK.act(g,'call');else PK.act(g,'allin');A(++steps<500);sync()}
     if(PK.inHand(g).length<2||PK.closed(g)||g.round.street===3)break;PK.street(g);sync()}
   const live=PK.inHand(g),h=Object.fromEntries(live.map(i=>[i,Math.floor(rnd()*3)])),dealer=g.round.dealer,picks=[];let r;while((r=PK.resolve(g,picks)).ask){const b=Math.max(...r.ask.elig.map(i=>h[i]));picks.push(r.ask.elig.filter(i=>h[i]===b))}
   // botes propios
   const W=Object.fromEntries(ids.map(i=>[i,0])),lv=[...new Set(live.map(i=>B[i]))].sort((a,b)=>a-b),P=[];let p0=0;for(const l of lv){let a=0;ids.forEach(i=>a+=Math.min(B[i],l)-Math.min(B[i],p0));const e=live.filter(i=>B[i]>=l),z=P[P.length-1];if(z&&z.e.length===e.length)z.a+=a;else if(a)P.push({a,e});p0=l}
   P[P.length-1].a+=ids.reduce((a,i)=>a+Math.max(0,B[i]-p0),0);
   const u=ids.some(i=>B[i]%10)?1:10;for(const {a,e} of P){const b=e.length===1?0:Math.max(...e.map(i=>h[i])),w=e.length===1?e:e.filter(i=>h[i]===b);A.equal(a%u,0);let m=a/u,base=Math.floor(m/w.length),x=m-base*w.length;for(let d=1;d<=n;d++){const i=ids[(ids.indexOf(dealer)+d)%n];if(w.includes(i)){W[i]+=(base+(x>0?1:0))*u;x--}}}
   const res=PK.settle(g,picks);R++;t.rondas++;if(res.winners.length>1){emp++;t.empates++}
   ids.forEach(i=>{M[i]=S[i]-B[i]+W[i];A.equal(C(g.info[i].stack),M[i],'pozo de '+i)});
   A.equal(ids.reduce((a,i)=>a+M[i],0),put0+ids.reduce((a,i)=>a+added[i],0));if(C(sb)%10===0&&C(pozo)%10===0){A(ids.every(i=>M[i]%10===0));t.porMoneda++}
  }
  const N=PK.nets(g);ids.forEach(i=>A.equal(C(N.find(x=>x.id===i).net),M[i]-C(pozo)-added[i]));
  for(const c of [g.casa,null]){const y=PK.pays(N,c),z=Object.fromEntries(N.map(x=>[x.id,C(x.net)]));y.forEach(p=>{A(p.amt>0);z[p.from]+=C(p.amt);z[p.to]-=C(p.amt);tr++});A(Object.values(z).every(v=>v===0),'transferencias')}
 }}
console.table(T);console.log({rondas:R,empates:emp,transferencias:tr});
