# En tiempo real: cuántas cosas quedan volando después de cada jugada (deben ser cero) y fotos seguidas. uso: real.py juego [n] [riv]
import asyncio,subprocess,sys,io
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
AUTO=open('pruebas/mesas.py').read().split("AUTO='''")[1].split("'''")[0]
async def main(j,n,riv,fil):
  W=subprocess.Popen(['python3','-m','http.server','8164','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1); ju=open('app/juegos.js').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
    await g.goto('http://localhost:8164'); await g.evaluate("([j,r])=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',set:{gset:{[j]:{modo:'app',niv:1,riv:r}},umodo:'app',uriv:r}})",[j,riv]); await g.reload(); await g.wait_for_timeout(700)
    d=await c.new_cdp_session(g); F=[]
    async def cuadro(e):
      F.append(e['data']); await d.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
    d.on('Page.screencastFrame',lambda e:asyncio.create_task(cuadro(e)))
    await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(400); await g.locator('.foot .btn').tap(); k=0; mx=0
    for t in range(3000):
      if k>=n: break
      q=await g.evaluate("AAN.queda()"); mx=max(mx,q)
      if q<5:
        await g.wait_for_timeout(260); r=await g.evaluate("[AAN.queda(),document.querySelectorAll('#vuelo>.vu:not(.sel)').length]")
        if r[0]<5 and r[1]: mal.append((k,r,await g.evaluate("document.querySelector('#vuelo').innerHTML.slice(0,160)")))
        if await g.evaluate("!SS.gm||!!SS.gm.g.fin"): break
        if await g.evaluate("AAN.queda()<5&&MO[SS.gm.j].quien(SS.gm.g).includes('uyo')"):
          if fil: F.clear(); await d.send('Page.startScreencast',{'format':'jpeg','quality':70,'everyNthFrame':2})
          await g.evaluate(AUTO); k+=1; print(k,await g.evaluate("JSON.stringify(SS.gm.g.ev).slice(0,150)"),round(await g.evaluate("AAN.queda()")))
          if fil:
            await g.wait_for_timeout(900); await d.send('Page.stopScreencast'); import base64; I=[Image.open(io.BytesIO(base64.b64decode(x))) for x in F]; paso=max(1,len(I)//8); I=I[::paso][:8]; w,h=I[0].size; H=Image.new('RGB',(int(w*.55+5)*len(I),int(h*.55)),'white')
            for q,i in enumerate(I): H.paste(i.resize((int(w*.55),int(h*.55))),(q*int(w*.55+5),0))
            H.save(f'/tmp/re_{j}{k}.png')
      await g.wait_for_timeout(50)
    print(j,'jugadas',k,'quedaron volando',mal[:3],'la más larga',round(mx),'errores',er); await b.close()
  W.kill()
asyncio.run(main(sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 6,int(sys.argv[3]) if len(sys.argv)>3 else 2,len(sys.argv)>4))
