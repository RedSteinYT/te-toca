# Fotos en cámara lenta de las animaciones. uso: mov.py juego [turnos] [modo]
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
import io
AUTO=open('pruebas/mesas.py').read().split("AUTO='''")[1].split("'''")[0]
async def main(j,n,riv):
  W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1)
  ju=open('app/juegos.js').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
    await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript')); await g.goto('http://localhost:8152'); await g.evaluate("([j,r])=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',set:{gset:{[j]:{modo:'app',niv:1,riv:r}},umodo:'app',uriv:r}})",[j,riv]); await g.reload(); await g.wait_for_timeout(700)
    d=await c.new_cdp_session(g); await d.send('Animation.enable')
    async def tira(nom,m=7,cada=70):
      await d.send('Animation.setPlaybackRate',{'playbackRate':.22}); I=[]
      for _ in range(m): I.append(Image.open(io.BytesIO(await g.screenshot(type='jpeg',quality=80)))); await g.wait_for_timeout(cada)
      await d.send('Animation.setPlaybackRate',{'playbackRate':1}); w,h=I[0].size; k=.62; H=Image.new('RGB',(int((w*k+6)*len(I)),int(h*k)),'white')
      for q,i in enumerate(I): H.paste(i.resize((int(w*k),int(h*k))),(int(q*(w*k+6)),0))
      H.save(f'/tmp/mv_{nom}.png'); await g.wait_for_timeout(1000)
    await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(500); await g.locator('.foot .btn').tap(); await tira(j+'0')
    k=1
    if j=='burra': NEXT="()=>{const u=SS.ug;return u.g.burra!=null?'fin':u.g.turno==='uyo'?(BU.puede(u.g,'uyo').length?'[data-a=upone].si':'[data-a=uroba]'):null}"
    for t in range(400):
      if k>n: break
      if j=='burra':
        s=await g.evaluate(NEXT)
        if s=='fin': break
        if s and await g.evaluate("AAN.queda()<30"):
          await g.locator(s).first.tap(); e=await g.evaluate("SS.ug.g.ev"); await tira(f'{j}{k}'); print(k,e); k+=1
      else:
        e0=await g.evaluate("SS.gm.g.ev.n"); 
        if await g.evaluate("SS.scr!=='gmesa'||!!SS.gm.g.fin"): break
        x=await g.evaluate(AUTO) if await g.evaluate("AAN.queda()<30&&MO[SS.gm.j].quien(SS.gm.g).includes('uyo')") else None
        e=await g.evaluate("SS.gm.g.ev")
        if e['n']!=e0 or x: await tira(f'{j}{k}'); print(k,await g.evaluate("SS.gm.g.ev")); k+=1
      await g.wait_for_timeout(60)
    print('errores',er); await b.close()
  W.kill()
asyncio.run(main(sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 3,int(sys.argv[3]) if len(sys.argv)>3 else 3))
