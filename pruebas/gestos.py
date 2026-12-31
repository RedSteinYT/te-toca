# Las reacciones de las salas (app/gestos.js): las generales y las tres de cada juego
#   python3 pruebas/gestos.py                  mide los sonidos: que ninguno falle, sature ni dure de más, que suenen parejos y que no haya dos iguales
#   python3 pruebas/gestos.py --niveles        vuelve a emparejar los volúmenes (NIV, en gestos.js) y los mide
#   python3 pruebas/gestos.py burra poker      dibuja las de esos juegos, quietas y en tres momentos (pruebas/fotos/gestos_burra.png). "generales" para las de todos; "todas" para dibujar todo
#   python3 pruebas/gestos.py vista burra      después de mirarlas: anota que ya se vieron. Sin eso, construir.py no deja publicar
import asyncio,subprocess,sys,json,re,os,hashlib
from playwright.async_api import async_playwright
PU=8187; HECHO='pruebas/fotos/gestos_hechos.json'; NOTA='pruebas/gestos_vistos.json'
JS='''async()=>{const SR=24000,out=[],F=()=>window.TTF({on:()=>true,T:()=>'<svg></svg>',cols:['#D93A30'],buzz(){}}),fr=(await (async()=>{const X=F();X.SND.voces();for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,100));const b=X.SND.voces();if(b instanceof AudioBuffer)return b}return null})()),ks=[...Object.keys(TTGES.sonidos({}).D),'aplauso','jugadon','bien','risa','casi','bostezo','suerte','toca'];
if(!fr)return[{k:'voces.mp3',c:0,pico:0,fu:-17,dura:1,nan:0,e:'no llegó',H:[1]}];
for(const k of ks)for(const c of [0,7]){const o=new OfflineAudioContext(1,SR*3.6,SR),X=F();X.arma(o);X.SND.voces(fr);let e='';o.suspend(.5).then(()=>{try{X.SND.gesto(k,c)}catch(x){e=String(x)}o.resume()});const b=(await o.startRendering()).getChannelData(0).slice(SR*.5);
const h=new OfflineAudioContext(1,b.length,SR),q=h.createBufferSource(),f1=h.createBiquadFilter(),f2=h.createBiquadFilter(),B=h.createBuffer(1,b.length,SR);B.copyToChannel(b,0);q.buffer=B;f1.type=f2.type='highpass';f1.frequency.value=f2.frequency.value=380;q.connect(f1).connect(f2).connect(h.destination);q.start();const d=(await h.startRendering()).getChannelData(0);
let P=0,nan=0,ult=0;for(let i=0;i<b.length;i++){const a=Math.abs(b[i]);if(!(a>=0))nan++;P=Math.max(P,a);if(Math.abs(d[i])>.006)ult=i}
const w=SR*.05|0,M=[];for(let i=0;i+w<=d.length;i+=w){let s=0;for(let j=i;j<i+w;j++)s+=d[j]*d[j];M.push(s/w)}const m=[...M].sort((a,b)=>b-a).slice(0,8),fu=10*Math.log10(m.reduce((a,b)=>a+b)/8+1e-9);
// huella: cuánta energía hay en 14 bandas a lo largo de 24 momentos
const H=[];if(!c)for(let t=0;t<24;t++){const a=Math.floor(t*SR*.085),N=1024;for(let z=0;z<14;z++){const f=160*2**(z*.42);let c=0,s=0;for(let i=0;i<N;i+=1){const x=b[a+i]||0,p=6.28318*f*i/SR;c+=x*Math.cos(p);s+=x*Math.sin(p)}H.push(Math.sqrt(c*c+s*s))}}
out.push({k,c,pico:+P.toFixed(2),fu:+fu.toFixed(1),dura:+(ult/SR).toFixed(2),nan,e,H})}return out}'''
async def abre(p): # la app, con lo que hace falta para dibujar a la vista
  s=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.XX={T,HAT,FACE,INK,RED,SUN,BLUE,GREEN,MINT,get AV(){return AV},get RJ(){return RJ},get INV(){return CONVITE},get REA(){return REA},get cvlib(){return cvlib}};const rurl =',1)
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':1240,'height':900}); g.er=[]; g.on('pageerror',lambda e:g.er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=s,content_type='text/javascript')); await g.goto(f'http://localhost:{PU}/?movil'); await g.wait_for_timeout(400); await g.evaluate('XX.REA.trae()'); await g.wait_for_timeout(200); return b,g
def servir(): return subprocess.Popen(['python3','-m','http.server',str(PU),'-d','app'],stdout=-3,stderr=-3)
async def mide(g,ver=0,niv=0):
  R=await g.evaluate(JS); mal=[]
  for r in R:
    k=r['k']+('' if not r['c'] else ' ×8')
    if r['e'] or r['nan']: mal.append((k,r['e'] or 'NaN'))
    if r['pico']>.99: mal.append((k,'satura',r['pico']))
    if not r['c'] and not niv and not (-20 if r['pico']<.75 else -26)<=r['fu']<=-15: mal.append((k,'volumen disparejo',r['fu']))
    if not .3<=r['dura']<=2.6: mal.append((k,'dura',r['dura']))
    if ver: print(k,r['pico'],r['fu'],r['dura'])
  R=[r for r in R if not r['c']]
  def cos(a,b):
    n=lambda x:sum(v*v for v in x)**.5
    return sum(x*y for x,y in zip(a,b))/(n(a)*n(b)+1e-9)
  L=[([v**.5 for v in r['H']],r['k']) for r in R]; par=sorted(((cos(a,c),i,j) for n,(a,i) in enumerate(L) for c,j in L[n+1:]),reverse=True)
  if par[0][0]>.965: mal.append(('se parecen mucho',par[0]))
  return R,mal,par
async def sonidos(niv):
  W=servir(); await asyncio.sleep(1)
  try:
   async with async_playwright() as p:
    n=dict((k,float(v)) for k,v in re.findall(r'(\w+): ([\d.]+)',re.search(r'const NIV = \{(.*?)\};',open('app/gestos.js',encoding='utf-8').read())[1]))
    for v in range(5 if niv else 0):
      b,g=await abre(p); R,_,_=await mide(g,0,1); await b.close()
      for r in R: x=n.get(r['k'],1); n[r['k']]=max(.3,min(3.4,x*10**((-17-r['fu'])/20),x*.85/r['pico']))
      s=open('app/gestos.js',encoding='utf-8').read(); open('app/gestos.js','w',encoding='utf-8').write(re.sub(r'const NIV = \{.*?\};',lambda m:'const NIV = { '+', '.join(f'{k}: {x:.2f}'.replace(' 0.',' .') for k,x in n.items() if k in {r["k"] for r in R})+' };',s))
    b,g=await abre(p); R,mal,par=await mide(g,'-v' in sys.argv); mal+=g.er; await b.close()
  finally: W.kill()
  print('las que más se parecen:',[(round(x,2),i,j) for x,i,j in par[:3]]); print(len(R),'sonidos','MAL' if mal else 'bien',mal); return mal
huella=lambda:hashlib.sha256(b''.join(open(f'app/{f}','rb').read() for f in('gestos.js','gestos.css'))).hexdigest()[:16]
PINTA="""([k,t])=>{const R=XX.REA,g=TTGES.dibujos({...XX,obj:XX.INV.obj}),L=k==='generales'?Object.entries(g.GEN):g.SOLO[k].map((x,i)=>[k+(i+1),x]),A=XX.AV;let n=0;const f=(c,z,u)=>`<svg class="gxb" viewBox="-100 -100 200 200">${g.pica(14,97,75,c,0)}</svg>${g.calco(u[0],z,u[1][2])}`;
document.body.innerHTML=`<style>body{background:#5B3A8C!important;overflow:auto;padding:0!important}.hj{display:grid;grid-template-columns:repeat(4,190px);gap:44px 80px;padding:40px;color:#fff;font:700 17px "Baloo TT"}.hj>div{--t:190px}</style><div class="hj">${L.map(u=>[-1,...t].map(q=>`<div data-t="${q}" class="${q<0?'':'gva'}" style="color:${A[n%A.length]}"><span class="gxd">${f(['#FFC531','#FF7FB0','#5CC8EE'][n%3],A[n++%A.length],u)}</span><p style="text-align:center;color:#fff">${q<0?u[1][0]:u[1][1]}</p></div>`).join('')).join('')}</div>`;
const mal=[];for(const e of document.querySelectorAll('.hj>div')){if(e.innerHTML.match(/undefined|NaN|null|\\[object/))mal.push(e.textContent+': dibujo roto');const q=+e.dataset.t;if(q>=0)for(const a of e.getAnimations({subtree:true})){a.pause();a.currentTime=q}}
if(k!=='generales')for(let i=0;i<3;i++)if(!XX.INV.obj(k,i))mal.push('sin objetos');return mal}"""
async def dibuja(K):
  W=servir(); await asyncio.sleep(1); mal=[]
  try:
   async with async_playwright() as p:
    b,g=await abre(p); J=await g.evaluate("Object.keys(TTGES.dibujos({...XX,obj:XX.INV.obj}).SOLO)")
    if 'todas' in K: K=['generales',*J]
    os.makedirs('pruebas/fotos',exist_ok=True)
    for k in K:
      if k!='generales' and k not in J: mal.append(f'{k}: no tiene reacciones'); continue
      mal+=[f'{k}: {x}' for x in await g.evaluate(PINTA,[k,[260,820,1500]])]; await g.locator('.hj').screenshot(path=f'pruebas/fotos/gestos_{k}.png')
    mal+=g.er; await b.close()
  finally: W.kill()
  V=json.load(open(HECHO)) if os.path.exists(HECHO) else {}; V={x:y for x,y in V.items() if y==huella()}; V.update({x:huella() for x in K} if not mal else {}); json.dump(V,open(HECHO,'w')); print(len(K),'láminas en pruebas/fotos/gestos_*.png','MAL' if mal else 'bien',mal); return mal
def anota(K):
  V=json.load(open(HECHO)) if os.path.exists(HECHO) else {}; K=list(V) if K==['todas'] else K; no=[k for k in K if V.get(k)!=huella()]
  if no or not K: return no or ['di cuáles miraste']
  N=json.load(open(NOTA,encoding='utf-8')) if os.path.exists(NOTA) else []; json.dump(sorted({*N,*K}),open(NOTA,'w',encoding='utf-8'),ensure_ascii=False,indent=0); return []
if __name__=='__main__':
  a=[x for x in sys.argv[1:] if x[0]!='-' and x!='vista']
  if 'vista' in sys.argv: f=anota(a); print('falta dibujarlas, o gestos.js cambió después de la lámina:' if f else 'bien',f); sys.exit(1 if f else 0)
  sys.exit(1 if asyncio.run(dibuja(a) if a else sonidos('--niveles' in sys.argv)) else 0)
