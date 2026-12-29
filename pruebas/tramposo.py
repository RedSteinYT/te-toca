# Intenta hacer trampa en Escalera y Seis intentos: deshacer, pedir más pistas, repetir el diario y repetir un reto ya visto. uso: tramposo.py [ancho alto]
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (393,760); O=f'pruebas/fotos/tr{W}_'
RUTA="(()=>{const g=SS.gm.g,l=g.j.uyo.l;return MO.U.camino(l.at(-1),g.b,l)})()"
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8179','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;const rurl =',1)
  def ve(n,c,x=''): print(('bien ' if c else 'MAL  ')+n,x if not c else ''); c or mal.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=2); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
    foto=lambda n:g.screenshot(path=O+n+'.png'); G='SS.gm.g.j.uyo'
    async def cabe(n):
      r=await g.evaluate("()=>{const o=[],d=document.documentElement;if(d.scrollWidth>innerWidth)o.push('ancho');if(document.querySelector('.jg')&&d.scrollHeight>innerHeight+1)o.push('alto');document.querySelectorAll('.btn,.lsob p,.lsob b,.lpt em').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1)||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')o.push(e.textContent.slice(0,24))});return o}"); ve('cabe '+n,not r,r)
    async def paso(q=None):
      a,z=(q or await g.evaluate(RUTA))[:2]; i=[k for k in range(len(a)) if a[k]!=z[k]][0]
      if await g.locator('.esw .let').nth(i).get_attribute('aria-pressed')!='true': await g.locator('.esw .let').nth(i).tap()
      await g.locator(f'.tk[data-v="{z[i]}"]').tap(); await g.wait_for_timeout(420)
    async def sube():
      for _ in range(14):
        if await g.evaluate("!!SS.gm.g.fin"): return
        await paso()
    ini=lambda:g.evaluate("localStorage['tetoca.v1']=JSON.stringify({scr:'home',nid:5,players:[{id:1,name:'Nico',c:0,on:true}]})")
    await g.goto('http://localhost:8179'); await ini(); await g.reload(); await g.wait_for_timeout(300); T=lambda s:g.locator(s).first.tap()
    # diario de Escalera
    await T('.gamecard[data-a=escalera]'); await g.wait_for_timeout(400); await T('[data-a=gdia]'); await g.wait_for_timeout(900); await paso(); await foto('diario'); await cabe('diario')
    ve('diario: sin pista, sin deshacer, sin reiniciar',await g.locator('[data-v=pista],[data-v=atras],[data-v=inicio]').count()==0 and await g.locator('[data-a=lrin]').count()==1)
    for a,e in (('pista','sinpista'),('atras','sinatras'),('inicio','mal')): ve(f'diario: el motor rechaza {a}',await g.evaluate("a=>MO.escalera.mover(SS.gm.g,'uyo',{a},n=>0)",a)==e)
    l=await g.evaluate(G+'.l'); await T('[data-a=gquit]'); await T('[data-a=gbye]'); await g.reload(); await g.wait_for_timeout(300); await T('[data-a=gdia]'); await g.wait_for_timeout(500); ve('salir y volver al diario no lo reinicia',await g.evaluate(G+'.l')==l)
    await sube(); await g.wait_for_timeout(3600); await foto('fin_diario'); await cabe('final diario'); x=await g.locator('.lpt em').inner_text(); ve('final del diario no habla de pistas','pista' not in x,x); est=await g.evaluate("JSON.stringify(SS.est.escalera)")
    await T('.ends3 [data-a=g_escalera]'); await g.wait_for_timeout(300); await T('[data-a=gdia]'); await g.wait_for_timeout(500); ve('el diario no se juega dos veces',await g.evaluate("SS.scr")=='gfin' and await g.evaluate("JSON.stringify(SS.est.escalera)")==est)
    # libre: una pista
    await T('[data-a=gstart]'); await g.wait_for_timeout(900); await foto('libre'); await cabe('libre'); await T('[data-v=pista]'); await g.wait_for_timeout(900); await foto('pista'); i=await g.evaluate("[...document.querySelectorAll('.esw .let')].findIndex(e=>e.matches('.sel'))"); r=await g.evaluate(RUTA); ve('la pista señala la letra buena',r[0][i]!=r[1][i])
    for _ in range(3): await g.locator('[data-v=pista]').tap(force=True); await g.wait_for_timeout(120)
    ve('solo una pista por partida',await g.evaluate(G+'.p')==1 and 'única pista' in await g.inner_text('#toast')); await sube(); await g.wait_for_timeout(3600); await foto('fin_libre'); await cabe('final libre'); ve('la pista resta 1',await g.locator('.lpt strong').inner_text()=='7',await g.locator('.lpt').inner_text())
    e1=await g.evaluate("JSON.stringify(SS.est.escalera)"); await T('[data-a=lrep]'); await g.wait_for_timeout(700); await sube(); await g.wait_for_timeout(3600); await foto('fin_rep'); await cabe('final repetido'); ve('repetir un reto ya visto no suma',await g.evaluate("JSON.stringify(SS.est.escalera)")==e1 and 'no suma' in await g.locator('.lpt em').inner_text(),await g.locator('.lpt em').inner_text())
    # sin salida: se explica y se ve la solución
    await T('[data-a=gstart]'); await g.wait_for_timeout(700); r=await g.evaluate(RUTA); await g.evaluate("w=>{const g=SS.gm.g,D=MO.U.DI.todas(g.n);g.j.uyo.l=[...MO.U.veci(w,D).filter(x=>x!==g.a&&x!==g.b),g.a]}",r[1]); await g.locator('.esw .let').first.tap(); await g.wait_for_timeout(200); await paso(r); await g.wait_for_timeout(1200); await foto('sin'); await cabe('sin salida'); ve('sin salida se explica','Sin salida' in await g.inner_text('.lsob')); await T('.lsob [data-a=lrin2]'); await g.wait_for_timeout(4200); ve('y enseña la solución',await g.evaluate("SS.scr")=='gfin')
    await T('.ends3 [data-a=g_escalera]'); await g.wait_for_timeout(300); await T('[data-a=ghow]'); await g.wait_for_timeout(500); await g.evaluate("(()=>{const s=document.querySelector('.sh');s.style.maxHeight='none';s.scrollTop=0})()"); await g.locator('.sh').screenshot(path=O+'como.png'); await T('.sh .btn.ink'); await g.wait_for_timeout(300)
    # Seis intentos
    await T('[data-a=home], .top [data-a=home], [aria-label=Volver]'); await g.wait_for_timeout(300); await T('.gamecard[data-a=seis]'); await g.wait_for_timeout(300); await T('[data-a=gdia]'); await g.wait_for_timeout(700)
    async def di(w):
      for ch in w: await g.locator(f'.tk[data-v="{ch}"]').tap()
      await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1300)
    await di('carne'); ve('seis: no hay deshacer ni pista',await g.locator('[data-v=pista],[data-v=atras],[data-v=inicio]').count()==0); 
    for a in ('atras','pista','inicio'): ve(f'seis: el motor rechaza {a}',bool(await g.evaluate("a=>MO.seis.mover(SS.gm.g,'uyo',{a},n=>0)",a)) and await g.evaluate(G+'.l.length')==1)
    await g.locator('.tk.bo').tap(); await g.wait_for_timeout(150); ve('seis: borrar no quita un intento enviado',await g.evaluate(G+'.l.length')==1); await T('[data-a=gquit]'); await T('[data-a=gbye]'); await g.reload(); await g.wait_for_timeout(300); await T('[data-a=gdia]'); await g.wait_for_timeout(500); ve('seis: salir y volver no devuelve intentos',await g.evaluate(G+'.l')==['carne'])
    await T('[data-a=lrin]'); await T('[data-a=lrin2]'); await g.wait_for_timeout(3500); await T('.ends3 [data-a=g_seis]'); await g.wait_for_timeout(300); await T('[data-a=gdia]'); await g.wait_for_timeout(400); ve('seis: el diario no se juega dos veces',await g.evaluate("SS.scr")=='gfin')
    ve('sin errores',not er,er); print('RESULTADO','TODO BIEN' if not mal else mal); await b.close()
  finally: srv.kill()
asyncio.run(main())
