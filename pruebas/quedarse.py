# Ajuste "Quedarse en la habitación": pantalla, sala, y que llegue a la partida
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S; const rurl =',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in((393,873),(320,568)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e))); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8152'); await g.locator('.gamecard[data-a=misterio]').tap()
      q=g.locator('[aria-pressed=true]',has_text='Actual'); assert await q.count()==1,'por defecto Actual'
      await q.scroll_into_view_if_needed(); await g.screenshot(path=f'/tmp/q_{w}.png',full_page=True); await g.locator('.seg button',has_text='Clásica').tap(); assert 'salir y entrar' in await g.inner_text('.mre'); await g.locator('[data-a=gstart]').tap(); await g.wait_for_timeout(300); assert await g.evaluate("SS.gm.g.q")=='c'
      await g.locator('[data-a=ghow]').first.tap(); await g.wait_for_timeout(400); print(await g.evaluate("[...document.querySelectorAll('.how section')].map(s=>s.querySelector('h3').textContent+' '+s.scrollWidth+'/'+s.clientWidth)")); await g.evaluate("()=>{const s=document.querySelector('.sh');s.style.maxHeight='none';s.style.height='auto'}"); await g.locator('.how').screenshot(path=f'/tmp/qh_{w}.png')
    print('errores',er); await b.close()
  W.kill()
asyncio.run(main())
