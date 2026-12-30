# El interruptor de Apariencia: día, automático y noche. Que siga al celular, que recuerde lo elegido, que no mueva nada y que nadie pierda lo que estaba escribiendo
import asyncio,subprocess,json
from playwright.async_api import async_playwright
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8886','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  def ok(q,b,x=''): print(('bien ' if b else 'MAL  ')+q,'' if b else x,flush=True); b or mal.append(q)
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A; const rurl =',1); NOC="document.documentElement.hasAttribute('data-noche')&&document.getElementById('noche').media=='all'"; FON="getComputedStyle(document.body).backgroundColor"; LZ=lambda f:f"luz=()=>{{const [r,g,b]={f}.match(/\\d+/g).map(Number);return (r*2+g*5+b)/8}}"
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in((393,820),(320,568),(360,740)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,color_scheme='light',service_workers='block'); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript'))
      await g.goto('http://localhost:8886/config.js'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({set:{recu:false,sound:false}})"); await g.goto('http://localhost:8886/?fiesta=no'); await g.wait_for_timeout(500)
      ok(f'{w}: de fábrica sigue al celular, y con el celular claro es de día',await g.evaluate("document.querySelector('.lz-auto').getAttribute('aria-pressed')")=='true' and not await g.evaluate(NOC))
      R=await g.evaluate("[...document.querySelectorAll('.lzs button')].map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]})"); ok(f'{w}: tres partes iguales, cómodas para el dedo',max(x for x,_ in R)-min(x for x,_ in R)<.6 and min(min(r) for r in R)>=88,R)
      await g.evaluate("document.querySelector('.luz').scrollIntoView({block:'center'})"); await g.wait_for_timeout(200); POS="JSON.stringify([scrollY,...[...document.querySelectorAll('.lzs button,.luz p,.luz h2,.hecho,.red a')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height)]})])"; P0=await g.evaluate(POS)
      for v,n in(('noche',True),('auto',False),('dia',False),('noche',True)):
        await g.tap(f'.lz-{v}'); await g.wait_for_timeout(1100); x=[await g.evaluate(NOC),await g.evaluate(f"document.querySelector('.lz-{v}').getAttribute('aria-pressed')"),await g.evaluate(POS)==P0,await g.evaluate("[...document.querySelectorAll('.lzs [aria-pressed=true]')].length"),await g.evaluate("SS.set.luz")]; ok(f'{w}: toca {v}, y nada se mueve',x==[n,'true',True,1,v],x)
      await g.reload(); await g.wait_for_timeout(500); ok(f'{w}: lo recuerda al volver a abrir',await g.evaluate(NOC)); await c.close()
    # siguiendo al celular, con cosas a medias
    c=await b.new_context(viewport={'width':393,'height':820},has_touch=True,is_mobile=True,color_scheme='light',service_workers='block'); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.goto('http://localhost:8886/config.js'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({set:{recu:false,sound:false}})"); await g.goto('http://localhost:8886/?fiesta=no'); await g.wait_for_timeout(400)
    await g.evaluate("AA.runir()"); await g.fill('#rnm','Ros'); await g.emulate_media(color_scheme='dark'); await g.wait_for_timeout(200); ok('se oscurece el celular mientras alguien escribe: anochece y no se borra nada',await g.evaluate(NOC) and await g.input_value('#rnm')=='Ros' and await g.evaluate("document.activeElement.id")=='rnm'); ok('y el fondo de la pantalla también',await g.evaluate("(()=>{const m="+FON+".match(/\\d+/g).map(Number);return m[0]+m[1]+m[2]<200})()"),await g.evaluate(FON))
    await g.emulate_media(color_scheme='light'); await g.wait_for_timeout(200); ok('amanece igual de tranquilo',not await g.evaluate(NOC) and await g.evaluate(FON)=='rgb(143, 227, 196)' and await g.input_value('#rnm')=='Ros',await g.evaluate(FON))
    await g.evaluate("SS.players=['Lola','Nico','Eva'].map((n,i)=>({id:i+1,name:n,on:true,c:i}));AA.pinta();document.querySelector('.foot .btn').click()"); await g.wait_for_timeout(900)
    for _ in range(8):
      if await g.locator('#gcv').count(): break
      for q in('[data-a=gver]','.tlo .btn','.jel .btn'):
        if await g.locator(q).count(): await g.locator(q).first.tap(); break
      await g.wait_for_timeout(600)
    if await g.evaluate("!!document.querySelector('#gcv')"):
      B=await g.locator('#gcv').bounding_box(); await g.mouse.move(B['x']+60,B['y']+60); await g.mouse.down(); await g.mouse.move(B['x']+180,B['y']+160,steps=8); await g.mouse.up(); await g.wait_for_timeout(200); T="(()=>{const c=document.querySelector('#gcv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]<120)n++;return n})()"; t0=await g.evaluate(T); await g.emulate_media(color_scheme='dark'); await g.wait_for_timeout(300); t1=await g.evaluate(T); ok('anochece a medio dibujo: el dibujo sigue ahí',await g.evaluate(NOC) and t0>50 and t1==t0,(t0,t1))
    else: ok('llegar al lienzo de Dibuja y adivina',False,await g.evaluate("document.querySelector('#app').innerText.slice(0,200)"))
    await c.close()
    # al abrir de noche, ni un destello blanco: se mira el primer cuadro, antes de que carguen los programas
    c=await b.new_context(viewport={'width':393,'height':820},color_scheme='dark',service_workers='block'); g=await c.new_page(); fin=asyncio.Event()
    async def lento(r): await fin.wait(); await r.continue_()
    await g.route('**/config.js',lento); await g.goto('http://localhost:8886/',wait_until='commit'); await g.wait_for_timeout(600); f=await g.evaluate(FON); ok('la página nace oscura',f=='rgb(14, 20, 64)' and await g.evaluate(NOC),f); fin.set(); await c.close(); await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
