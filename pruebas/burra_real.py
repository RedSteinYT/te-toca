# La Burra con animaciones de verdad: una partida contra la app y otra pasando el celular, a ritmo normal
import asyncio,subprocess,time
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8163','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1).replace('const burrito = () => {','const burrito = () => { window.__b=(window.__b||0)+1;',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def juega(modo):
      c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(modo+str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      await g.goto('http://localhost:8163'); await g.evaluate("m=>localStorage['tetoca.v1']=JSON.stringify({players:['Lola','Nico','Eva'].map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{umodo:m,uriv:2}})",modo); await g.reload(); await g.click('.gamecard[data-a=burra]'); await g.wait_for_timeout(300); await g.click('[data-a=ustart]'); t0=time.time(); t=0; robos=0; mx=0
      while time.time()-t0<400:
        s=await g.evaluate("({s:SS.scr,m:!!SS.ug&&(SS.ug.app?SS.ug.g.turno==='uyo':SS.ug.g.turno===SS.ug.ve),q:AAN.queda(),b:window.__b||0,v:document.querySelectorAll('#vuelo>.vu:not(.sel)').length})")
        mx=max(mx,s['q'])
        if s['q']<5 and s['v']:
          await g.wait_for_timeout(120)
          if await g.evaluate("AAN.queda()<5&&document.querySelectorAll('#vuelo>.vu:not(.sel)').length"): mal.append((modo,t,await g.evaluate("document.querySelector('#vuelo').innerHTML.slice(0,300)")))
        if s['s']=='ufin': break
        if s['s']=='upasa': await g.wait_for_timeout(250); await g.click('[data-a=uver]'); await g.wait_for_timeout(100); continue
        if s['m'] and s['q']<5:
          x=g.locator('.ur button, .um .si')
          if await x.count():
            if await g.locator('.ur button').count(): robos+=1
            await x.first.click(); t+=1
        await g.wait_for_timeout(60)
      print(modo,'terminó' if s['s']=='ufin' else 'NO TERMINÓ',round(time.time()-t0),'s, toqué',t,'robé',robos,'rebuznos',s['b'],'animación más larga',round(mx),'|',(await g.inner_text('h1'))[:50]); await g.wait_for_timeout(900); await g.screenshot(path=f'/tmp/br_{modo}.png'); await c.close()
    await juega('app'); await juega('pasa'); print('MAL',mal[:4],'errores',er); await b.close()
  W.kill()
asyncio.run(main())
