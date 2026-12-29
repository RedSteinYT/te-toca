import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='/tmp/rg_'
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; bad=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def page(w=390,h=780):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=open('app/app.js').read().replace('const rurl =','window.RS=RS; const rurl ='),content_type='text/javascript')); await g.goto('http://localhost:8152'); return g
    async def shot(g,k):
      if await g.evaluate("document.documentElement.scrollWidth-innerWidth")>0: bad.append(k)
      await g.wait_for_timeout(350); await g.screenshot(path=O+k+'.png')
    async def sala(j,n,w=390,h=780):
      A=await page(w,h); await A.click(f'[data-a={j}]')
      if j!='bingo': await A.click('[data-a=modo][data-v=sala]')
      await A.fill('#rnm','Nico'); await A.click('.foot [data-a=rcrear]'); await A.wait_for_selector('.rlb'); cod=await A.inner_text('.rcod b'); G=[A]
      for x in ['Valentina','Ramiro','Rosa'][:n-1]: g=await page(w,h); await g.click('[data-a=runir]'); await g.fill('#rnm',x); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb'); G.append(g)
      await A.wait_for_function(f"RS.d.jug.length==={n}"); return G
    async def sale(g,k=None): await g.click('[data-a=rexit]'); (await shot(g,k)) if k else None; await g.click('[data-a=rbye]')
    # Tu caso exacto: bingo de 2, se va el anfitrión
    A,B=await sala('bingo',2); await A.click('[data-a=rgo]'); await B.wait_for_selector('.rpy'); await sale(A,'salir_min'); await B.wait_for_selector('.sh'); await shot(B,'minimo'); t=await B.inner_text('.sh'); assert 'Nico salió de la sala' in t and '2 jugadores' in t; await B.click('.sh .btn'); assert await B.is_disabled('[data-a=rgo]') or await B.get_attribute('[data-a=rgo]','aria-disabled')=='true'; await shot(B,'lobby'); print('bingo de 2: avisa y termina')
    # Alcanzan: votan sí
    for w,h in ((390,780),(320,568)):
      A,B,C,D=await sala('bingo',4,w,h); await A.click('[data-a=rgo]'); await B.wait_for_selector('.rpy'); await A.click('[data-a=rnext], [data-a=rpause]') if 0 else None; await sale(A,f'salir_voto{w}'); 
      for g in (B,C,D): await g.wait_for_selector('.rcon')
      await shot(B,f'voto{w}'); await B.click('[data-a=rsig][data-v="1"]'); await shot(B,f'votado{w}'); await C.click('[data-a=rsig][data-v="1"]'); await D.click('[data-a=rsig][data-v="0"]'); await B.wait_for_selector('.rpy'); await shot(B,f'sigue{w}')
      # se va otro: empate 1 a 1 = no
      await sale(B); await C.wait_for_selector('.rcon'); await C.click('[data-a=rsig][data-v="1"]'); await D.click('[data-a=rsig][data-v="0"]'); await C.wait_for_selector('.sh'); assert 'empate' in await C.inner_text('.sh'); await shot(C,f'empate{w}'); print(w,'mayoría sigue; empate termina')
    # Poker: con resultado de cuentas; sin señal
    G=await sala('poker',4); await G[0].click('[data-a=rgo]'); await G[1].wait_for_selector('.rkt'); await G[3].context.set_offline(True); await G[3].evaluate("RS.ws.close()"); await G[1].wait_for_function("document.querySelector('#toast').textContent.includes('sin conexión')"); await shot(G[1],'sin_senal'); await G[0].wait_for_selector('.rcon',timeout=70000); await shot(G[0],'ausente'); await G[3].context.set_offline(False); await G[0].wait_for_function("!RS.d.consulta",timeout=15000); await shot(G[0],'volvio'); print('sin señal 1 min: vota; al volver se cancela')
    G2=await sala('trivia',2); await G2[0].click('[data-a=rgo]'); await G2[1].wait_for_function("RS.d.fase==='pregunta'",timeout=9000); await G2[0].context.close(); await G2[1].wait_for_function("RS.d.faltan",timeout=80000); await shot(G2[1],'esperando'); await G2[1].click('[data-a=rnoesp]'); await G2[1].wait_for_selector('.sh'); await shot(G2[1],'noespero'); print('cerró la app: se le espera y se puede terminar')
    print('desbordes',bad,'errores',er); await b.close()
  S.kill(); web.kill()
asyncio.run(main())
