# El gesto de volver dentro de una sala: pregunta antes de salir y nunca saca a nadie sin querer
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
UA='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8797','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8175','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); G=[]; aj=open('app/app.js').read().replace('const rurl =','window.RS=RS;window.SS=S; const rurl =',1)
    for i,n in enumerate(['Nico','Valentina']):
      c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,user_agent=UA); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8797";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8175')
      if i==0: await g.tap('.gamecard[data-a=ludo]'); await g.tap('[data-a=modo][data-v=sala]'); await g.fill('#rnm',n); await g.tap('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.tap('[data-a=runir]'); await g.fill('#rnm',n); await g.fill('#rcod',cod); await g.tap('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
      G.append(g)
    A,B=G; k=lambda g:g.evaluate("[SS.scr,document.querySelector('#sheet').dataset.k,RS.d&&RS.d.fase,RS.d&&RS.d.jug.length]")
    async def at(g): await g.keyboard.press('Escape'); await g.wait_for_timeout(350); return await k(g)
    print('espera',await at(B)); await B.tap('#sheet h2'); print('  cierra',await at(B)); await A.wait_for_timeout(1500); await A.tap('[data-a=rgo]'); await A.wait_for_function("RS.d.fase==='juego'"); await B.wait_for_timeout(600)
    print('jugando',await at(B)); await B.tap('#sheet h2'); print('  cierra y sigue en la partida',await at(B),'| el otro ve',(await k(A))[2:]); await B.tap('[data-a=rjug]'); print('jugadores',await at(B)); print('errores',er); await b.close()
  S.kill(); W.kill()
asyncio.run(main())
