import asyncio,subprocess,shutil,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
D='/tmp/ver'; H='.'
def arma(txt):
  os.chdir(H); s=open('app/app.js').read(); open('/tmp/orig.js','w').write(s)
  try: open('app/app.js','w').write(s.replace('<h1 class="word">Te Toca</h1>',f'<h1 class="word">{txt}</h1>')); subprocess.run(['python3','construir.py','','',D],check=True,stdout=-3)
  finally: open('app/app.js','w').write(s)
async def main():
  arma('Uno'); w=subprocess.Popen(['python3','-m','http.server','8191','-d',D],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780}); g=await c.new_page(); T=lambda:g.inner_text('.word')
    await g.goto('http://localhost:8191'); await g.wait_for_function("navigator.serviceWorker.controller",timeout=30000); print('1',await T())
    arma('Dos'); w.kill(); w=subprocess.Popen(['python3','-m','http.server','8191','-d',D],stdout=-3,stderr=-3); await asyncio.sleep(1); await g.reload(); await g.wait_for_function("document.querySelector('.word')&&document.querySelector('.word').textContent==='Dos'",timeout=30000); print('se actualizó sola en el inicio')
    # con una partida abierta: no la corta, y se actualiza al salir de ella
    await g.click('[data-a=seis]'); await g.click('[data-a=gdia]'); await g.wait_for_selector('.j-seis'); arma('Tres'); w.kill(); w=subprocess.Popen(['python3','-m','http.server','8191','-d',D],stdout=-3,stderr=-3); await asyncio.sleep(1); await g.evaluate("navigator.serviceWorker.getRegistration().then(r=>{r.update()})")
    await g.wait_for_function("window.ttNueva",timeout=30000); await g.wait_for_timeout(800); assert await g.locator('.j-seis').count(); await g.click('[data-a=gquit]'); await g.click('[data-a=gbye]'); await g.wait_for_function("!window.ttNueva",timeout=20000); await g.wait_for_timeout(600)
    if await g.locator('#app [data-a=home]').count(): await g.click('#app [data-a=home]')
    await g.wait_for_function("document.querySelector('.word')&&document.querySelector('.word').textContent==='Tres'",timeout=20000); print('jugando esperó y se actualizó al volver')
    await b.close()
  w.kill()
asyncio.run(main())
