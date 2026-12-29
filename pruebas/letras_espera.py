import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8797','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8175','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.RS=RS;window.SS=S; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for j in ('escalera','seis'):
      G=[]
      for i,nm in enumerate(['Nico','Valentina','Ramiro']):
        c=await b.new_context(viewport={'width':393,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8797";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8175')
        if i==0: await g.locator(f'.gamecard[data-a={j}]').tap(); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.fill('#rnm',nm); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.locator('[data-a=runir]').tap(); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
        G.append(g)
      A=G[0]; await A.wait_for_timeout(3000); await A.screenshot(path=f'pruebas/fotos/e_{j}_1.png'); await A.locator('[data-a=rset]').tap(); await A.wait_for_timeout(300); await A.screenshot(path=f'pruebas/fotos/e_{j}_2.png'); await A.locator('.sh .btn.ink').last.tap(); await A.wait_for_timeout(300); await A.locator('[data-a=rgo]').tap(); await A.wait_for_timeout(700); await A.locator('[data-a=rjug]').tap(); await A.wait_for_timeout(250); await A.screenshot(path=f'pruebas/fotos/e_{j}_3.png'); await A.locator('[data-a=rpause2]').tap(); await A.wait_for_timeout(400); await A.screenshot(path=f'pruebas/fotos/e_{j}_4.png'); await A.locator('[data-a=rpause]').tap(); await A.wait_for_timeout(400)
      await G[2].locator('[data-a=rexit]').tap(); await G[2].wait_for_timeout(200); await G[2].locator('[data-a=rbye]').tap(); await A.wait_for_timeout(500); await A.screenshot(path=f'pruebas/fotos/e_{j}_5.png'); [await g.locator('[data-a=rseguimos],[data-a=rsi],.rcon .btn').first.tap() for g in G[:2]]; await A.wait_for_timeout(500); print(j,'sigue:',await A.evaluate("[RS.d.fase,RS.d.b&&RS.d.b.orden.length]"))
      await G[1].context.close(); await A.wait_for_timeout(300)
    print('errores',er); await b.close()
  finally: S.kill(); web.kill()
asyncio.run(main())
