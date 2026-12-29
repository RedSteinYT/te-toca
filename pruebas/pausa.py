import asyncio,subprocess,os,re
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
def sv(): return subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'prueba'},stdout=-3)
async def main():
  subprocess.run(['python3','construir.py','http://localhost:8795','','/tmp/web2'],check=True,cwd='.'); S=sv(); web=subprocess.Popen(['python3','-m','http.server','8160','-d','/tmp/web2'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]; C=[]
    async def page(c,u='http://localhost:8160/'): g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e))); await g.goto(u); return g
    mk=lambda: b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE')
    st=lambda g:g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    c=await mk(); A=await page(c); C.append(c); await A.click('[data-a=bingo]'); await A.fill('#rnm','Nico'); await A.click('[data-a=rcs0][data-k=auto][data-v="5"]'); await A.click('[data-a=rcrear]'); await A.wait_for_selector('.rlb'); cod=await A.inner_text('.rcod b')
    await A.click('[data-a=rinv]'); await A.wait_for_timeout(400); await A.screenshot(path='pruebas/fotos/pa_qr.png'); await A.click('.sh .btn.ink')
    G=[A]
    for n in ('Valentina','Ramiro'):
      c=await mk(); C.append(c); g=await page(c,'http://localhost:8160/?sala='+cod); assert await g.input_value('#rcod')==cod; await g.wait_for_timeout(300); await g.fill('#rnm',n); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb'); G.append(g)
    await A.click('[data-a=rgo]'); await G[1].wait_for_function("(document.querySelector('.rpy .vh span')||{}).textContent?.startsWith('3 de')",timeout=25000)
    m=G[1].locator('.ncart.my b'); names=await m.all_inner_texts(); 
    for g in G: await g.close()
    await asyncio.sleep(1); S.kill(); print('todos se fueron y el servidor se apagó; esperando 100 s'); await asyncio.sleep(int(os.environ.get("ESP","100")))
    # vuelve primero Valentina, con el servidor todavía apagado
    F=await page(C[1]); await F.wait_for_timeout(5000); print('mientras despierta:',re.sub(r'\s+',' ',await F.inner_text('.rwt .turn'))); S=sv(); await F.wait_for_selector('.rpy',timeout=20000); assert await F.locator('.ncart.my b').all_inner_texts()==names; print('Valentina volvió:',await F.inner_text('.vh span'),'|',await F.inner_text('.nmsg')); await F.wait_for_timeout(21500); print('sin Nico:',await F.inner_text('.vh span'),'|',await F.inner_text('.nmsg')); await F.screenshot(path='pruebas/fotos/pa_pausa.png')
    D=await page(C[2]); await D.wait_for_selector('.rpy'); L=await page(C[0]); await L.wait_for_selector('.rpy'); await F.wait_for_function("document.querySelector('.nmsg').textContent.includes('3 de 3')"); await F.click('[data-a=rpause]'); await L.wait_for_function("!document.querySelector('.rpy .vh span').textContent.startsWith('3 de')&&!document.querySelector('.rpy .vh span').textContent.startsWith('4 de')",timeout=20000); print('reanudada, Nico ve:',await L.inner_text('.vh span')); print('errores',er); await b.close()
  S.kill(); web.kill()
try: asyncio.run(main())
finally: os.system("fuser -k 8795/tcp 8160/tcp 2>/dev/null")
