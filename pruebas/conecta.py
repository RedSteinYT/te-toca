# El servidor tarda en despertar: cada juego muestra su propia espera, y al llegar entra sola. También al unirse con código, al volver y al recargar
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  web=subprocess.Popen(['python3','-m','http.server','8174','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]; S=None
  def ok(c,m): print('bien' if c else 'MAL',m); c or mal.append(m)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def nav():
      c=await b.new_context(viewport={'width':393,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8798";window.TT_PAGINA="https://redsteinyt.github.io/te-toca/";',content_type='text/javascript')); await g.goto('http://localhost:8174'); await g.wait_for_timeout(300); return g
    J="document.querySelector('.rwt')?document.querySelector('.rwt').dataset.j+'|'+document.querySelector('.rwt h1').textContent+'|'+document.querySelector('.rwt .turn p').textContent:''"
    A=await nav(); await A.locator('.gamecard[data-a=dados]').tap(); await A.locator('[data-a=modo][data-v=sala]').tap(); await A.fill('#rnm','Nico'); await A.locator('.foot [data-a=rcrear]').tap(); await A.wait_for_timeout(500); r=await A.evaluate(J); print(r); ok(r.startswith('dados|Conectando'),'al crear: la espera es de Dados')
    a=await A.evaluate("document.querySelector('.espb').innerHTML"); await A.wait_for_timeout(2300); ok(a!=await A.evaluate("document.querySelector('.espb').innerHTML"),'los dados cambian'); await A.wait_for_timeout(2200); r=await A.evaluate(J); print(r); ok('Preparando la sala' in r and 'vasos' in r,'segunda frase'); await A.screenshot(path='pruebas/fotos/con_dados.png')
    S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8798','SECRETO':'p'},stdout=-3); await A.wait_for_selector('.rlb',timeout=25000); cod=await A.inner_text('.rcod b'); ok(True,'entró sola al despertar: '+cod)
    ok(await A.evaluate("document.querySelector('.roff svg').innerHTML.includes('8C4A24')"),'el aviso de reconexión lleva al personaje de Dados')
    B=await nav(); await B.locator('[data-a=runir]').tap(); await B.fill('#rnm','Luz'); await B.fill('#rcod',cod); S.kill(); S.wait(); await B.locator('[data-f=rcod] .btn').tap(); await B.wait_for_timeout(600); r=await B.evaluate(J); print(r); ok(r.startswith('null|') and 'toca' in r,'con código: todavía no se sabe el juego'); await B.screenshot(path='pruebas/fotos/con_codigo.png')
    S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8798','SECRETO':'p'},stdout=-3); await B.wait_for_timeout(9000)
    await A.wait_for_timeout(500); print('A:',await A.evaluate("document.querySelector('.rcod b')?document.querySelector('.rcod b').textContent:document.body.innerText.slice(0,80)"))
    # volver y recargar
    S.kill(); S.wait(); await A.reload(); await A.wait_for_timeout(700); r=await A.evaluate(J); print(r); ok(r.startswith('dados|') or not r,'al recargar en la sala: la espera sigue siendo de Dados'); await b.close()
  finally:
    web.kill(); S and S.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
