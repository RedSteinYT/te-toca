# Filma cada momento de Escalera y Seis intentos, con los sonidos que suenan y cuándo. uso: cine.py [escena,escena] [ancho alto]
import asyncio,subprocess,sys,io,base64,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image,ImageDraw,ImageFont
W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (393,760)
FT=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
INI="""(()=>{window.LOG=[];let f;Object.defineProperty(window,'TTF',{configurable:true,get:()=>f&&((...a)=>{const r=f(...a);window.SNDX=r.SND;for(const k in r.SND)if(typeof r.SND[k]==='function'&&k!=='cuenta'&&k!=='en'){const o=r.SND[k];r.SND[k]=(...b)=>{window.LOG.push([Math.round(performance.now()),k,...b.map(x=>typeof x==='number'?Math.round(x*100)/100:x)]);return o(...b)}}const en=r.SND.en;r.SND.en=(ms,k,...b)=>{const n=window.LOG.length;en(ms,k,...b);if(window.LOG[n])window.LOG[n][0]+=Math.round(ms)};const ga=r.gana;return {...r,gana:(...b)=>{window.LOG.push([Math.round(performance.now()),'GANA',...b]);return ga(...b)}}}),set:v=>f=v})})()"""
RUTA="(()=>{const g=SS.gm.g,l=g.j.uyo.l;return MO.U.camino(l.at(-1),g.b,l)})()"
VEC="(()=>{const g=SS.gm.g,L=MO.U.veci(g.w,MO.U.DI.com(g.n),g.us);return [g.w,L[0]]})()"
class C:
  def __init__(s,g,d): s.g=g; s.d=d
  async def film(s,nom,act,ms,n=9,f0=0):
    F=[]; g=s.g
    async def cu(e): F.append((e['metadata']['timestamp'],e['data'])); await s.d.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
    h=lambda e:asyncio.create_task(cu(e)); s.d.on('Page.screencastFrame',h); await s.d.send('Page.startScreencast',{'format':'jpeg','quality':72,'everyNthFrame':1}); await g.wait_for_timeout(90)
    t=await g.evaluate("()=>{LOG.length=0;return [performance.timeOrigin+performance.now(),performance.now()]}"); await act(); await g.wait_for_timeout(ms); await s.d.send('Page.stopScreencast'); s.d.remove_listener('Page.screencastFrame',h)
    F=[(a*1000-t[0],b) for a,b in F]; fin=max(ms,300); I=[]
    for q in range(n):
      T=f0+(fin-f0)*q/(n-1); c=[x for x in F if x[0]<=T] or F[:1]; 
      if c: I.append((T,Image.open(io.BytesIO(base64.b64decode(c[-1][1])))))
    k=.5; w,hh=I[0][1].size; w2,h2=int(w*k),int(hh*k); im=Image.new('RGB',((w2+5)*len(I),h2+48),'white'); d=ImageDraw.Draw(im)
    for q,(T,i) in enumerate(I): im.paste(i.resize((w2,h2)),(q*(w2+5),24)); d.text((q*(w2+5)+4,3),f'{T:.0f} ms',font=FT,fill='black')
    L=await g.evaluate("LOG"); tx='  '.join(f"{x[0]-t[1]:.0f} {x[1]}{'('+','.join(map(str,x[2:]))+')' if len(x)>2 else ''}" for x in sorted(L,key=lambda z:z[0])); d.text((6,h2+27),nom+'   SONIDOS: '+(tx or 'NINGUNO'),font=FT,fill='#B00020' if not tx else 'black'); im.save(f'pruebas/fotos/{nom}.png'); print(nom,'|',tx or 'NINGUNO',flush=True)
ESC={}
def esc(f): ESC[f.__name__]=f; return f
tap=lambda g,s,**k:g.locator(s).first.tap(force=True,**k)
async def pon(g,w,p=0):
  for ch in w:
    await tap(g,f'.tk[data-v="{ch}"]')
    if p: await g.wait_for_timeout(p)
async def mueve(g,r):
  a,z=r; i=[k for k in range(len(a)) if a[k]!=z[k]][0]
  if await g.locator('.esw .let').nth(i).get_attribute('aria-pressed')!='true': await g.locator('.esw .let').nth(i).tap()
  await tap(g,f'.tk[data-v="{z[i]}"]')
async def abre(g,j,modo=None,ini=True):
  await g.evaluate("document.querySelector('#gru-letras').scrollIntoView()"); await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(700)
  if modo: await g.evaluate("m=>document.querySelector('[data-k=modo][data-v*='+m+']').scrollIntoView({block:'center'})",modo); await g.locator(f'[data-k=modo][data-v*={modo}]').tap(); await g.wait_for_timeout(500)
  if ini: await tap(g,'.foot .btn'); await g.wait_for_timeout(1500)
@esc
async def e01_tarjeta(c): await c.g.evaluate("document.querySelector('#gru-letras').scrollIntoView()"); await c.film('e01_tarjeta',lambda:tap(c.g,'.gamecard[data-a=escalera]'),900)
@esc
async def e02_modo(c): await abre(c.g,'escalera',ini=False); await c.film('e02_modo',lambda:tap(c.g,'[data-k=modo][data-v*=pasa]'),700)
@esc
async def e03_abre(c): await abre(c.g,'escalera',ini=False); await c.film('e03_abre',lambda:tap(c.g,'.foot .btn'),1300)
@esc
async def e04_elige(c): await abre(c.g,'escalera'); await c.film('e04_elige',lambda:c.g.locator('.esw .let').nth(1).tap(),500)
@esc
async def e05_paso(c):
  await abre(c.g,'escalera'); r=await c.g.evaluate(RUTA); await mueve(c.g,r[:2]); await c.g.wait_for_timeout(700); r=await c.g.evaluate(RUTA)
  if len(r)<3: return print('ruta corta')
  await c.film('e05_paso',lambda:mueve(c.g,r[:2]),900)
@esc
async def e06_novale(c): await abre(c.g,'escalera'); await c.g.locator('.esw .let').nth(0).tap(); await c.film('e06_novale',lambda:tap(c.g,'.tk[data-v="x"]'),900)
@esc
async def e07_sinelegir(c): await abre(c.g,'escalera'); await c.film('e07_sinelegir',lambda:tap(c.g,'.tk[data-v="a"]'),700)
@esc
async def e08_pista(c): await abre(c.g,'escalera'); await c.film('e08_pista',lambda:tap(c.g,'[data-v=pista]'),900)
@esc
async def e09_otrapista(c): await abre(c.g,'escalera'); await tap(c.g,'[data-v=pista]'); await c.g.wait_for_timeout(1200); await c.film('e09_otrapista',lambda:tap(c.g,'[data-v=pista]'),900)
@esc
async def e13_sinsalida(c): await abre(c.g,'escalera'); r=await c.g.evaluate(RUTA); await c.g.evaluate("w=>{const g=SS.gm.g,D=MO.U.DI.todas(g.n);g.j.uyo.l=[...MO.U.veci(w,D).filter(x=>x!==g.a&&x!==g.b),g.a]}",r[1]); await c.g.locator(".esw .let").nth(0).tap(); await c.g.wait_for_timeout(300); await c.g.evaluate("document.querySelector('.esw .let.sel')&&document.querySelector('.esw .let.sel').click()"); await c.g.wait_for_timeout(300); await c.film('e13_sinsalida',lambda:mueve(c.g,r[:2]),1700,10)
async def hasta(g,n):
  while True:
    r=await g.evaluate(RUTA)
    if len(r)<=n: return r
    await mueve(g,r[:2]); await g.wait_for_timeout(500)
@esc
async def e10_llega(c): await abre(c.g,'escalera'); r=await hasta(c.g,2); await c.film('e10_llega',lambda:mueve(c.g,r[:2]),1700)
@esc
async def e11_fin(c): await abre(c.g,'escalera'); r=await hasta(c.g,2); await mueve(c.g,r[:2]); await c.g.wait_for_timeout(1400); await c.film('e11_fin',lambda:c.g.wait_for_timeout(0),2400,10)
@esc
async def e12_rinde(c): await abre(c.g,'escalera'); await tap(c.g,'[data-a=lrin]'); await c.g.wait_for_timeout(500); await c.film('e12_rinde',lambda:tap(c.g,'[data-a=lrin2]'),3600,12)
@esc
async def p01_abre(c): await abre(c.g,'escalera','pasa',False); await c.film('p01_abre',lambda:tap(c.g,'.foot .btn'),1500,10)
@esc
async def p02_pasa(c):
  await abre(c.g,'escalera','pasa')
  for _ in range(3): await mueve(c.g,await c.g.evaluate(VEC)); await c.g.wait_for_timeout(700)
  r=await c.g.evaluate(VEC); await c.film('p02_pasa',lambda:mueve(c.g,r),900,10)
@esc
async def p03_apuro(c): await abre(c.g,'escalera','pasa'); await mueve(c.g,await c.g.evaluate(VEC)); await c.g.wait_for_timeout(400); await c.g.evaluate("(()=>{SS.gm.queda=6000;document.querySelector('[data-a=ghow]').click()})()"); await c.g.wait_for_timeout(300); await c.g.locator('.sh .btn.ink').last.tap(); await c.film('p03_apuro',lambda:c.g.wait_for_timeout(0),5600,12)
async def cae(c,nom,ms,n=12):
  g=c.g; await g.evaluate("(()=>{SS.gm.queda=700;document.querySelector('[data-a=ghow]').click()})()"); await g.wait_for_timeout(350); await g.locator('.sh .btn.ink').last.tap(); await g.wait_for_timeout(300)
  if nom: await c.film(nom,lambda:g.wait_for_timeout(0),ms,n)
  else: await g.wait_for_timeout(ms)
@esc
async def p04_cae(c):
  await abre(c.g,'escalera','pasa')
  for _ in range(3): await mueve(c.g,await c.g.evaluate(VEC)); await c.g.wait_for_timeout(500)
  await cae(c,'p04_cae',2300,14)
@esc
async def p05_otra(c): await abre(c.g,'escalera','pasa'); await cae(c,None,1900); await c.film('p05_otra',lambda:tap(c.g,'[data-a=lseg]'),900)
@esc
async def p06_fuera(c): await abre(c.g,'escalera','pasa'); await c.g.evaluate("SS.gm.g.ca[SS.gm.g.turno]=1"); await cae(c,'p06_fuera',2300,14)
@esc
async def p07_gana(c):
  await abre(c.g,'escalera','pasa'); await c.g.evaluate("(()=>{const g=SS.gm.g;g.orden.forEach((i,k)=>{if(k>1)g.ca[i]=2;else g.ca[i]=1})})()"); await cae(c,'p07_gana',5200,15)
@esc
async def p08_tranca(c):
  await abre(c.g,'escalera','pasa'); await c.g.evaluate("(()=>{const g=SS.gm.g,w=g.w;window.PRE=MO.U.veci(w,MO.U.DI.com(g.n),g.us)[0];const D=MO.U.DI.todas(g.n);for(const x of MO.U.veci(PRE,D,[]))if(x!==w&&!g.us.includes(x))g.us.push(x)})()"); r=await c.g.evaluate("[SS.gm.g.w,PRE]"); await c.film('p08_tranca',lambda:mueve(c.g,r),2000,12)
@esc
async def s01_abre(c): await abre(c.g,'seis',ini=False); await c.film('s01_abre',lambda:tap(c.g,'.foot .btn'),1200)
@esc
async def s02_escribe(c): await abre(c.g,'seis'); await c.film('s02_escribe',lambda:pon(c.g,'carne',60),900)
@esc
async def s03_borra(c): await abre(c.g,'seis'); await pon(c.g,'carne'); await c.film('s03_borra',lambda:tap(c.g,'.tk.bo'),400,6)
async def sec(g,w): await g.evaluate("w=>{SS.gm.g.w=w}",w)
@esc
async def s04_prueba(c): await abre(c.g,'seis'); await sec(c.g,'arena'); await pon(c.g,'carne'); await c.film('s04_prueba',lambda:tap(c.g,'.tk.ok'),1500,12)
@esc
async def s05_novale(c): await abre(c.g,'seis'); await pon(c.g,'xxxxx'); await c.film('s05_novale',lambda:tap(c.g,'.tk.ok'),800)
@esc
async def s06_gana(c): await abre(c.g,'seis'); await sec(c.g,'arena'); await pon(c.g,'carne'); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1300); await pon(c.g,'arena'); await c.film('s06_gana',lambda:tap(c.g,'.tk.ok'),4600,15)
@esc
async def s07_pierde(c):
  await abre(c.g,'seis'); await sec(c.g,'arena')
  for w in ('carne','torre','sutil','perla','mundo'): await pon(c.g,w); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1300)
  await pon(c.g,'verde'); await c.film('s07_pierde',lambda:tap(c.g,'.tk.ok'),4600,15)
@esc
async def r01_tapa(c): await abre(c.g,'seis','pasa',False); await c.film('r01_tapa',lambda:tap(c.g,'.foot .btn'),1000)
@esc
async def r02_escribir(c): await abre(c.g,'seis','pasa'); await c.film('r02_escribir',lambda:tap(c.g,'[data-a=gver]'),900)
async def ronda(g): await abre(g,'seis','pasa'); await tap(g,'[data-a=gver]'); await g.wait_for_timeout(600); await pon(g,'arena')
@esc
async def r03_guarda(c): await ronda(c.g); await c.film('r03_guarda',lambda:tap(c.g,'.tk.ok'),1500,12)
@esc
async def r04_prueba(c): await ronda(c.g); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1500); await pon(c.g,'carne'); await c.film('r04_prueba',lambda:tap(c.g,'.tk.ok'),1600,13)
@esc
async def r05_saca(c): await ronda(c.g); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1500); await pon(c.g,'carne'); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1500); await pon(c.g,'arena'); await c.film('r05_saca',lambda:tap(c.g,'.tk.ok'),2200,14)
@esc
async def r06_nadie(c):
  await ronda(c.g); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1500)
  for w in ('carne','torre','sutil','perla','mundo'): await pon(c.g,w); await tap(c.g,'.tk.ok'); await c.g.wait_for_timeout(1300)
  await pon(c.g,'verde'); await c.film('r06_nadie',lambda:tap(c.g,'.tk.ok'),2200,14); await c.film('r07_sigue',lambda:tap(c.g,'[data-a=gm]'),1000)
async def main():
  L=[k for k in ESC if len(sys.argv)<2 or sys.argv[1]=='todo' or any(k.startswith(q) for q in sys.argv[1].split(','))]; srv=subprocess.Popen(['python3','-m','http.server','8174','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    for k in L:
      c=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(7000); await g.add_init_script(INI); g.on('pageerror',lambda e:er.append(k+' '+str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      await g.goto('http://localhost:8174'); await g.evaluate("""()=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',nid:5,players:[{id:1,name:'Nico',c:0,on:true},{id:2,name:'Dante',c:1,on:true},{id:3,name:'Mamá',c:2,on:true},{id:4,name:'Abuela Rosa',c:4,on:true}],set:{sound:true}})"""); await g.reload(); await g.wait_for_timeout(900)
      try: await ESC[k](C(g,await c.new_cdp_session(g)))
      except Exception as e: er.append(k+' '+str(e)[:400])
      await c.close()
    print('errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
