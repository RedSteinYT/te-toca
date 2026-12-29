# Dibuja y adivina en un celular: con una ventana encima el reloj se detiene y sigue desde el mismo segundo
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[];mal=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S; const rurl =',1)
  def ok(n,v,c): print(n,v); c or mal.append(n)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in ((393,873),(320,568)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(7000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      await g.goto('http://localhost:8152/'); await g.evaluate("()=>localStorage['tetoca.v1']=JSON.stringify({players:['Nico','José Ángel','Cristóbal','Valentina','Ramiro','Daniela','José','Elisa'].map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:12,scr:'home',set:{}})"); await g.reload()
      await g.locator('.gamecard[data-a=pinta]').tap(); await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(400)
      async def elige():
        await g.wait_for_timeout(400)
        if await g.locator('[data-a=gver]').count(): await g.locator('[data-a=gver]').tap()
        await g.locator('.jel .btn').first.tap(); await g.wait_for_selector('#gcv')
      fase=lambda:g.evaluate("SS.gm.g.fase"); clk=lambda:g.evaluate("+document.querySelector('#gclk').textContent")
      async def deja(ms): # le quedan ms
        await g.locator('[data-a=ghow]').first.tap(); await g.wait_for_timeout(80); await g.evaluate("n=>{SS.gm.queda=n}",ms); await g.locator('.sh [data-a=close]').first.tap(); await g.wait_for_timeout(200)
      await elige(); await g.wait_for_timeout(2300); a=await clk(); await g.locator('[data-a=gti]').nth(1).tap(); z=await clk(); ok('al cambiar de color',[a,z],z in(a,a-1) and z<80)
      await deja(3000); a=await clk(); await g.locator('[data-a=gacer]').tap(); await g.wait_for_timeout(150); await g.screenshot(path=f'/tmp/rl_{w}.png'); m=await clk(); await g.wait_for_timeout(5000); ok('abierta 5 s con 3 s',[a,m,await clk(),await fase()],await fase()=='dibuja' and await clk()==m)
      await g.locator('.sh .btn[data-a=close]').tap(); await g.wait_for_timeout(300); n=await clk(); ok('sigue igual',n,n in(m,m-1)); await g.wait_for_timeout(3000); ok('se acaba',await fase(),await fase()=='muestra')
      await g.locator('.jbo').tap(); await elige(); n=await clk(); ok('siguiente dibujo, reloj entero',n,n>=79)
      await deja(1500); await g.locator('[data-a=gacer]').tap(); await g.wait_for_timeout(3000); await g.locator('[data-a=gacerto]').nth(6).tap(); await g.wait_for_timeout(200); ok('acierto con 1 s',await g.inner_text('.kpanel .ut'),'Acertó' in await g.inner_text('.kpanel .ut'))
      await g.locator('.jbo').tap(); await elige(); n=await clk(); ok('otro, reloj entero',n,n>=79)
      await deja(20000); await g.locator('[data-a=gquit]').first.tap(); await g.wait_for_timeout(2500); await g.reload(); await g.wait_for_timeout(500)
      if await g.locator('#gclk').count()==0: print('pantalla',await g.evaluate('SS.scr'),(await g.inner_text('#app'))[:120])
      else: n=await clk(); ok('cerrar la app en pausa',n,n in(19,20))
      await c.close()
    print('MAL',mal,'errores',er); await b.close()
  W.kill()
asyncio.run(asyncio.wait_for(main(),150))
