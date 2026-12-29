# Casos difíciles de Escalera y Seis intentos: dejar y seguir, recargar a media partida, volver a ver lo del día, racha, compartir, 12 personas, teclado físico, toques apurados
import asyncio,subprocess,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def tecla(g,c): # el teclado simulado no conoce la ñ
  if c!='ñ': return await g.keyboard.press(c)
  await g.evaluate("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ñ',bubbles:true}))")
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8173','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  ok=lambda c,t:print(('bien ' if c else 'MAL  ')+t) or (c or mal.append(t))
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1)
  async def nuevo(b,**k):
    c=await b.new_context(viewport={'width':393,'height':760},has_touch=True,is_mobile=True,**k); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.add_init_script("window.__c=[];try{Object.defineProperty(navigator,'share',{value:async o=>{window.__c.push(o)},configurable:true})}catch(e){}"); await g.goto('http://localhost:8173'); return g
  async def siembra(g,n):
    await g.evaluate("""n=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',nid:20,players:Array.from({length:n},(_,i)=>({id:i+1,name:['Nico','Dante','Mamá','Abuela Rosa','Maximiliano J.','Tío Nino','Lola','Beto','Carla','Dani','Eva','Fito'][i],c:i%8,on:true})),set:{sound:true}})""",n); await g.reload(); await g.wait_for_timeout(300)
  RU="(()=>{const g=SS.gm.g,l=g.j.uyo.l;return MO.U.camino(l.at(-1),g.b,l)})()"
  async def paso(g):
    r=await g.evaluate(RU); i=[k for k in range(len(r[0])) if r[0][k]!=r[1][k]][0]; s=g.locator('.esw .let').nth(i)
    if await s.get_attribute('aria-pressed')!='true': await s.tap()
    await g.locator(f'.tk[data-v="{r[1][i]}"]').tap(); await g.wait_for_timeout(120)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await nuevo(b); await siembra(g,4)
    # ---- reto del día: dejarlo, recargar y seguir
    await g.locator('.gamecard[data-a=escalera]').tap(); await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(300); await paso(g); await paso(g); l=await g.evaluate("SS.gm.g.j.uyo.l")
    await g.locator('[data-a=gquit]').tap(); await g.wait_for_timeout(200); ok('se guarda' in await g.inner_text('.sh'),'al salir avisa que el reto de hoy se guarda'); await g.locator('[data-a=gbye]').tap(); await g.wait_for_timeout(200); ok('Seguir'==await g.inner_text('.ldia u'),'el botón dice Seguir'); await g.reload(); await g.wait_for_timeout(300); await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(300)
    ok(await g.evaluate("SS.gm.g.j.uyo.l")==l,'sigue donde iba, aun tras cerrar la app'); await paso(g); await g.reload(); await g.wait_for_timeout(900); ok(await g.evaluate("SS.scr")=='gmesa' and await g.evaluate("SS.gm.g.j.uyo.l.length")==len(l)+1,'recargar a media partida no pierde nada'); ok(await g.locator('[data-v=pista],[data-v=atras]').count()==0 and await g.locator('[data-a=lrin]').count()==1,'el diario no tiene pistas ni deshacer')
    ok(await g.evaluate("JSON.stringify(SS.dia.escalera.g)===JSON.stringify(SS.gm.g)"),'el día guardado y la partida coinciden')
    for _ in range(12):
      if await g.evaluate("!!SS.gm.g.fin"): break
      await paso(g)
    await g.wait_for_selector('.jfin',timeout=6000); await g.wait_for_timeout(400); e=await g.evaluate("SS.est.escalera"); ok(e['n']==1 and e['ok']==1 and e['per']==1 and e['racha']==1,'estadística: '+json.dumps(e)); await g.locator('[data-a=lcom]').tap(); await g.wait_for_timeout(700); ok(await g.locator('.lfoto').count()==1,'sin compartir fotos, muestra la imagen'); await g.locator('[data-a=lcop]').tap(); await g.wait_for_timeout(100); await g.evaluate("document.querySelector('#sheet [data-a=close]').click()"); await g.wait_for_timeout(300)
    await g.locator('.ends3 [data-a=g_escalera]').tap(); await g.wait_for_timeout(300); print('   ',(await g.inner_text('.ldia')).replace('\n',' | '),'//',await g.inner_text('.rcam')); await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(400); ok(await g.evaluate("SS.scr")=='gfin' and (await g.evaluate("SS.est.escalera.n"))==1,'volver a verlo no lo cuenta dos veces')
    await g.reload(); await g.wait_for_timeout(400); ok(await g.locator('.jfin').count()==1,'recargar en el final'); await g.locator('[data-a=gstart]').tap(); await g.wait_for_timeout(400); ok(await g.evaluate("SS.gm.cfg.dia")==None and await g.evaluate("SS.scr")=='gmesa','otro reto es libre')
    # pistas seguidas hasta el final y rendirse
    ok(await g.locator('[data-v=atras],[data-v=inicio]').count()==0,'en solitario no se deshace'); await g.locator('[data-v=pista]').tap(); await g.wait_for_timeout(100); ok(await g.evaluate("SS.gm.g.j.uyo.p")==1 and await g.locator('.esw .let.sel').count()==1,'la pista marca qué letra cambiar'); await g.locator('[data-v=pista]').tap(force=True); await g.wait_for_timeout(150); ok(await g.evaluate("SS.gm.g.j.uyo.p")==1 and 'única pista' in await g.inner_text('#toast') and await g.evaluate("SS.gm.g.j.uyo.l.length")==1,'una sola pista, y lo explica')
    par=await g.evaluate("[SS.gm.g.a,SS.gm.g.b]"); await g.locator('[data-a=lrin]').tap(); await g.wait_for_timeout(200); await g.locator('[data-a=lrin2]').tap(); await g.wait_for_selector('.jfin'); await g.wait_for_timeout(300); await g.screenshot(path='pruebas/fotos/x_rendido.png'); await g.locator('[data-a=lrep]').tap(); await g.wait_for_timeout(300); ok(await g.evaluate("[SS.gm.g.a,SS.gm.g.b]")==par,'repetir el mismo reto')
    # teclado físico
    r=await g.evaluate(RU); i=[k for k in range(len(r[0])) if r[0][k]!=r[1][k]][0]; await g.locator('.esw .let').nth(i).tap(); await tecla(g,r[1][i]); await g.wait_for_timeout(150); ok(await g.evaluate("SS.gm.g.j.uyo.l.length")==2,'teclado físico'); await g.locator('[data-a=gquit]').tap(); await g.locator('[data-a=gbye]').tap(); await g.wait_for_timeout(200)
    # racha: ayer sí, hoy cuenta 2; anteayer no
    await g.evaluate("(()=>{const e=SS.est.escalera;e.ult-=1;e.racha=4;SS.dia={};})()"); await g.locator('[data-a=home]').tap(); await g.wait_for_timeout(100); await g.locator('.gamecard[data-a=escalera]').tap(); await g.wait_for_timeout(200); ok('Racha de 4' in await g.inner_text('.rcam'),'racha de ayer sigue viva'); await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(200)
    for _ in range(14):
      if await g.evaluate("!!SS.gm.g.fin"): break
      await paso(g)
    await g.wait_for_selector('.jfin'); ok(await g.evaluate("SS.est.escalera.racha")==5,'suma un día a la racha'); await g.evaluate("SS.est.escalera.ult-=2"); await g.locator('.ends3 [data-a=g_escalera]').tap(); await g.wait_for_timeout(200); ok('Racha' not in await g.inner_text('.rcam'),'si falta un día, la racha se corta')
    # ---- Pásala con 12 personas, recarga a media partida y pausa con la ayuda
    await siembra(g,12); await g.locator('.gamecard[data-a=escalera]').tap(); await g.locator('[data-k=modo][data-v*=pasa]').tap(); await g.wait_for_timeout(200); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(700)
    P="(()=>{const g=SS.gm.g,L=MO.U.veci(g.w,MO.U.DI.com(g.n),g.us),z=L[Math.random()*L.length|0];if(!z||g.fase!=='juega')return null;const i=[...g.w].findIndex((c,k)=>c!==z[k]);return [i,z[i]]})()"
    n=0
    for k in range(14): # toques apurados, sin esperar animaciones
      r=await g.evaluate(P)
      if not r: break
      await g.locator('.esw .let').nth(r[0]).tap(); await g.locator(f'.tk[data-v="{r[1]}"]').tap(); n+=1
    ok(await g.evaluate("SS.gm.g.us.length")==n+1,f'{n} jugadas apuradas, todas entraron'); await g.wait_for_timeout(1000); v=await g.evaluate("(()=>{const f=document.querySelector('.lfi'),e=f.querySelector('.now').getBoundingClientRect();return e.left>=-2&&e.right<=innerWidth+2})()"); ok(v,'se ve a quien le toca entre 12'); await g.screenshot(path='pruebas/fotos/x_doce.png')
    w=await g.evaluate("SS.gm.g.w"); await g.reload(); await g.wait_for_timeout(1000); ok(await g.evaluate("SS.gm.g.w")==w and await g.evaluate("SS.scr")=='gmesa','recargar en Pásala'); q=float(await g.evaluate("SS.gm.hasta-Date.now()")); ok(q>12000,f'y el turno vuelve con tiempo ({q:.0f} ms)')
    await g.locator('[data-a=ghow]').tap(); await g.wait_for_timeout(200); q0=await g.evaluate("SS.gm.queda"); await g.wait_for_timeout(1500); ok(await g.evaluate("SS.gm.queda")==q0,'con la ayuda abierta el reloj se detiene'); await g.locator('.sh .btn.ink').last.tap(); await g.wait_for_timeout(300)
    await g.evaluate("(()=>{const m=SS.gm;m.queda=6000;document.querySelector('[data-a=ghow]').click()})()"); await g.wait_for_timeout(200); await g.locator('.sh .btn.ink').last.tap(); await g.wait_for_timeout(1300); t1=await g.inner_text('#gclk'); await g.wait_for_timeout(1000); t2=await g.inner_text('#gclk'); ok(int(t1)-int(t2)==1,f'el reloj corre: {t1}, {t2}'); a=await g.evaluate("getComputedStyle(document.querySelector('.esb.tic .esw')).animationName"); ok(a.startswith('tem'),'tiembla al final')
    await g.wait_for_function("SS.gm.g.fase==='cae'",timeout=9000); ok(await g.evaluate("SS.gm.g.k>0"),'se cae solo cuando se acaba'); await g.wait_for_function("SS.gm.g.fase==='juega'",timeout=9000); ok(True,'y sale otra palabra sola')
    await g.locator('[data-a=gquit]').tap(); await g.locator('[data-a=gbye]').tap(); await g.wait_for_timeout(200)
    # ---- Seis intentos entre dos: perder los seis, y el celular se tapa al escribir
    await siembra(g,2); await g.locator('.gamecard[data-a=seis]').tap(); await g.locator('[data-k=modo][data-v*=pasa]').tap(); await g.wait_for_timeout(200); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(300)
    async def pon(w,esp=1200):
      for ch in w: await g.locator(f'.tk[data-v="{ch}"]').tap()
      await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(esp)
    ok(await g.evaluate("SS.scr")=='gpasa','tapado antes de escribir'); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(200); await pon('perrx',200); ok('diccionario' in await g.inner_text('#toast'),'no deja escribir una que no existe'); await g.keyboard.press('Backspace'); await g.keyboard.press('o'); await g.keyboard.press('Enter'); await g.wait_for_timeout(300)
    ok(await g.evaluate("SS.gm.g.fase")=='prueba' and await g.evaluate("SS.scr")=='gmesa','pasa a probar sin tapar'); ok('perro' not in (await g.evaluate("document.querySelector('#app').innerText.replace(/\\s/g,'').toLowerCase()")),'la secreta no se ve')
    await pon('carro'); await pon('carro',300); ok('ya la probaron' in await g.inner_text('#toast'),'no se repite un intento'); [await g.keyboard.press('Backspace') for _ in range(5)]
    for w in ('gente','mundo','fruta','silla','barco'): await pon(w)
    ok(await g.evaluate("SS.gm.g.fase")=='muestra' and await g.evaluate("SS.gm.g.pt")=={'1':1,'2':0},'nadie la sacó: punto de quien la escribió'); await g.screenshot(path='pruebas/fotos/x_nadie.png'); await g.locator('[data-a=gm]').tap(); await g.wait_for_timeout(500); ok(await g.evaluate("SS.scr")=='gpasa' and 'Dante' in await g.inner_text('#app'),'le toca escribir al otro, tapado'); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(200); await pon('perro',300); ok('ya la usaron' in await g.inner_text('#toast'),'no se repite una palabra secreta'); [await g.keyboard.press('Backspace') for _ in range(5)]
    await pon('queso',300); await g.reload(); await g.wait_for_timeout(700); ok(await g.evaluate("SS.scr")=='gmesa','recargar mientras prueban no tapa'); await pon('queso',1500); await g.locator('[data-a=gm]').tap(); await g.wait_for_selector('.jfin',timeout=6000); await g.wait_for_timeout(500); ok(await g.evaluate("SS.gm.g.pt")=={'1':2,'2':0},'puntos finales correctos'); await g.screenshot(path='pruebas/fotos/x_empate.png')
    # solitario perdido, con tilde
    await g.locator('.ends3 [data-a=g_seis]').tap(); await g.wait_for_timeout(200); await g.locator('[data-k=modo][data-v*=app]').tap(); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(300); await g.evaluate("SS.gm.g.w='jabon'")
    for w in ('perro','gente','mundo','fruta','silla','barco'): await pon(w)
    await g.wait_for_selector('.jfin',timeout=6000); await g.wait_for_timeout(300); ok('Ó' in (await g.inner_text('.so')).upper(),'la solución sale con su tilde'); await g.screenshot(path='pruebas/fotos/x_perdio.png'); ok(await g.locator('[data-a=lcom]').count()==0,'en las libres no hay nada del día que compartir')
    # movimiento reducido
    h=await nuevo(b,reduced_motion='reduce'); await siembra(h,3); await h.locator('.gamecard[data-a=escalera]').tap(); await h.locator('[data-k=modo][data-v*=pasa]').tap(); await h.locator('.foot .btn').tap(); await h.wait_for_timeout(200)
    for k in range(4):
      r=await h.evaluate(P)
      if r: await h.locator('.esw .let').nth(r[0]).tap(); await h.locator(f'.tk[data-v="{r[1]}"]').tap()
    ok(await h.evaluate("SS.gm.g.us.length")>=4,'con movimiento reducido'); print('MAL',mal,'errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
