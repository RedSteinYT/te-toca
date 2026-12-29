# Recorre Escalera y Seis intentos en un celular y toma fotos. uso: letras.py [ancho] [alto]
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (393,760)
O=f'pruebas/fotos/{W}_'
RUTA='''(()=>{const S=window.SS,g=S.gm.g,l=g.j.uyo.l;return MO.U.camino(l.at(-1),g.b,l)})()'''
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8171','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=2); g=await c.new_page(); g.set_default_timeout(6000)
    g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:m.type=='error' and er.append(m.text[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
    foto=lambda n:g.screenshot(path=O+n+'.png')
    async def desborda(n):
      r=await g.evaluate("""()=>{const o=[];const w=innerWidth;if(document.documentElement.scrollWidth>w)o.push('ancho '+document.documentElement.scrollWidth);if(document.documentElement.scrollHeight>innerHeight+1&&document.querySelector('.jg'))o.push('alto '+document.documentElement.scrollHeight);document.querySelectorAll('.btn,.lfi b,.ut b,.ut span,.ldia b,.gtab button,.seg button').forEach(e=>{if(e.scrollWidth>e.clientWidth+1&&!e.closest('.lfi'))o.push(e.className+':'+e.textContent.slice(0,30))});return o}""")
      if r: print('  desborda',n,r)
    await g.goto('http://localhost:8171'); await g.evaluate("""()=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',nid:5,players:[{id:1,name:'Nico',c:0,on:true},{id:2,name:'Dante',c:1,on:true},{id:3,name:'Mamá',c:2,on:true},{id:4,name:'Abuela Rosa',c:4,on:true}],set:{sound:true}})"""); await g.reload(); await g.wait_for_timeout(500)
    await g.evaluate("document.querySelector('#gru-letras').scrollIntoView()"); await g.wait_for_timeout(300); await foto('01'); await desborda('inicio')
    await g.locator('.gamecard[data-a=escalera]').tap(); await g.wait_for_timeout(500); await foto('02'); await desborda('ajustes')
    await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(700); await foto('03'); await desborda('reto')
    async def paso(q=None):
      r=await g.evaluate(RUTA); a,z=r[0],r[1]; i=[k for k in range(len(a)) if a[k]!=z[k]][0]
      await g.locator('.esw .let').nth(i).tap(); await g.wait_for_timeout(60)
      if q: await foto(q)
      await g.locator(f'.tk[data-v="{z[i]}"]').tap(); await g.wait_for_timeout(60)
    await paso('04'); await g.wait_for_timeout(420); await foto('05')
    await g.locator('.tk[data-v="x"]').tap(); await g.wait_for_timeout(120); await foto('06'); await g.wait_for_timeout(500)
    await g.locator('.esw .let').nth(0).tap(); await g.locator('.tk[data-v="x"]').tap(); await g.wait_for_timeout(140); await foto('07'); await g.wait_for_timeout(700)
    await foto('08')
    for _ in range(12):
      if await g.evaluate("!!SS.gm.g.fin"): break
      await paso(); await g.wait_for_timeout(330)
    await g.wait_for_timeout(500); await foto('09'); await g.wait_for_timeout(2400); await foto('10'); await desborda('fin reto')
    await g.locator('.ends3 [data-a=g_escalera]').tap(); await g.wait_for_timeout(400); await foto('11')
    await g.locator('[data-k=modo][data-v*=pasa]').tap(); await g.wait_for_timeout(300); await foto('12'); await desborda('ajustes pasala')
    await g.locator('[data-a=ghow]').tap(); await g.wait_for_timeout(400); await foto('13'); await g.evaluate("document.querySelector('.sh').scrollTop=9999"); await foto('13b'); await g.locator('.sh .btn.ink').last.tap(); await g.wait_for_timeout(300)
    await g.locator('.foot .btn').tap(); await g.wait_for_timeout(700); await foto('14'); await desborda('pasala')
    P='''(()=>{const g=SS.gm.g,L=MO.U.veci(g.w,MO.U.DI.com(g.n),g.us);const w=L[Math.random()*L.length|0]||null;return [g.w,w]})()'''
    for k in range(5):
      a,z=await g.evaluate(P)
      if not z: break
      i=[q for q in range(len(a)) if a[q]!=z[q]][0]; await g.locator('.esw .let').nth(i).tap(); await g.locator(f'.tk[data-v="{z[i]}"]').tap(); await g.wait_for_timeout(450)
    await foto('15'); await g.evaluate("SS.gm.hasta=Date.now()+3500"); await g.locator('.esw .let').nth(1).tap(); await g.wait_for_timeout(1500); await foto('16')
    # caída: se adelanta el reloj
    await g.evaluate("(()=>{const m=SS.gm;m.queda=300;document.querySelector('[data-a=ghow]').click()})()"); await g.wait_for_timeout(300); await g.locator('.sh .btn.ink').last.tap()
    for q in range(6): await g.wait_for_timeout(170); await foto(f'17{q}')
    await g.wait_for_timeout(900); await foto('18'); await desborda('caída')
    await g.locator('[data-a=lseg]').tap(); await g.wait_for_timeout(600); await foto('19')
    for _ in range(9):
      if await g.evaluate("!!SS.gm.g.fin"): break
      await g.evaluate("(()=>{const m=SS.gm;m.queda=60;document.querySelector('[data-a=ghow]').click()})()"); await g.wait_for_timeout(200); await g.locator('.sh .btn.ink').last.tap(); await g.wait_for_timeout(1300)
      if await g.evaluate("!!SS.gm.g.fin"): break
      await g.locator('[data-a=lseg]').tap(); await g.wait_for_timeout(500)
    await foto('20'); await g.wait_for_timeout(3200); await foto('21'); await desborda('fin pasala')
    # ---- Seis intentos
    await g.locator('.ends3 [data-a=home]').tap(); await g.wait_for_timeout(300); await g.locator('.gamecard[data-a=seis]').tap(); await g.wait_for_timeout(500); await foto('30'); await desborda('ajustes seis')
    await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(700); await foto('31'); await desborda('seis')
    async def pon(w):
      for ch in w: await g.locator(f'.tk[data-v="{ch}"]').tap()
    await pon('car'); await foto('32'); await pon('ne'); await foto('33'); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(330); await foto('34'); await g.wait_for_timeout(1000); await foto('35')
    await pon('xxxxx'); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(150); await foto('36'); await g.wait_for_timeout(400)
    for _ in range(5): await g.locator('.tk.bo').tap()
    await pon('sutil'); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1100); s=await g.evaluate("SS.gm.g.w"); await pon(s); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1250); await foto('37'); await g.wait_for_timeout(2600); await foto('38'); await desborda('fin seis')
    await g.locator('.ends3 [data-a=g_seis]').tap(); await g.wait_for_timeout(300); await g.locator('[data-k=modo][data-v*=pasa]').tap(); await g.wait_for_timeout(300); await foto('39'); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(600); await foto('40')
    await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(500); await pon('perro'); await foto('41'); await desborda('escribe'); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(600); await foto('42')
    for w in ('carro','torre','perla'): await pon(w); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1150)
    await foto('43'); await desborda('ronda'); await pon('perro'); await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1700); await foto('44'); await desborda('muestra'); await g.locator('[data-a=gm]').tap(); await g.wait_for_timeout(600); await foto('45')
    print('errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
