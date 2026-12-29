# Juega los retos del día y prueba el botón Compartir: con fotos, sin fotos y cancelando. uso: logro2.py [ancho] [alto]
import asyncio,subprocess,sys,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (393,760)
O=f'pruebas/fotos/lo{W}_'
BASE={'scr':'home','nid':5,'players':[{'id':1,'name':'Nico','c':0,'on':True}]}
INI="""()=>{window.ENV=[];window.MODO='si';navigator.canShare=d=>MODO!=='no'&&!!(d.files&&d.files[0].type==='image/png');navigator.share=async d=>{const act=navigator.userActivation.isActive;ENV.push({n:d.files?d.files.length:0,z:d.files?d.files[0].size:0,f:d.files&&d.files[0].name,t:d.text,u:d.url,act});if(MODO==='cancela')throw new DOMException('x','AbortError');if(MODO==='falla')throw new DOMException('x','NotAllowedError')}}"""
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8178','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S; const rurl =',1)
  def ve(n,c,x=''):
    print(('bien ' if c else 'MAL  ')+n,x if not c else ''); c or mal.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=2,accept_downloads=True); await c.grant_permissions(['clipboard-read','clipboard-write'],origin='http://localhost:8178'); g=await c.new_page(); g.set_default_timeout(6000)
    g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
    foto=lambda n:g.screenshot(path=O+n+'.png')
    async def abre(j):
      await g.goto('http://localhost:8178'); await g.evaluate("b=>localStorage['tetoca.v1']=JSON.stringify(b)",BASE); await g.reload(); await g.evaluate(INI); await g.wait_for_timeout(300); await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(400); await g.locator('[data-a=gdia]').tap(); await g.wait_for_timeout(700)
    async def pon(w):
      for ch in w: await g.locator(f'.tk[data-v="{ch}"]').tap()
      await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1350)
    async def corto(n):
      r=await g.evaluate("()=>{const o=[],d=document.documentElement;if(d.scrollWidth>innerWidth)o.push('ancho');document.querySelectorAll('.btn,.ends3 button,h1').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))o.push(e.textContent.slice(0,20)+' sale');if(e.scrollWidth>e.clientWidth+2&&e.matches('.btn'))o.push(e.textContent.slice(0,20)+' corta')});return o}"); ve('cabe '+n,not r,r)
    # --- Seis intentos
    await abre('seis'); w=await g.evaluate("SS.gm.g.w"); otras=[x for x in ('carne','sutil','perro','torre','perla') if x!=w][:4]; await foto('s0')
    for x in otras: await pon(x)
    await pon(w); await g.wait_for_timeout(3500); await foto('s1'); await corto('final seis'); t=await g.locator('h1.big').inner_text(); ve('frase de 5',t=='¡Por poquito!',t)
    d=await g.evaluate("SS.gm.cfg.dia"); bt=g.locator('[data-a=lcom]'); await bt.tap(); await g.wait_for_timeout(400); e=(await g.evaluate("ENV"))[-1]; print('  ',e); ve('manda foto y texto',e['n']==1 and e['z']>5e4 and e['act'] and '*¡Por poquito! 5 de 6 intentos*' in e['t'] and 'http' in e['t'] and w.upper() not in e['t'].upper()); ve('sin ventana',await g.evaluate("document.querySelector('#sheet').hidden"))
    await g.evaluate("MODO='cancela'"); await bt.tap(); await g.wait_for_timeout(400); ve('cancelar no abre nada',await g.evaluate("document.querySelector('#sheet').hidden"))
    for m in ('falla','no'):
      await g.evaluate(f"MODO='{m}'"); await bt.tap(); await g.wait_for_timeout(700); ve(m+' abre la imagen',await g.locator('.lfoto').count()==1 and await g.evaluate("document.querySelector('.lfoto').naturalWidth")==1080); await foto('s2'+m); await corto('ventana'); q=await g.evaluate("(()=>{const s=document.querySelector('.sh');return [s.scrollHeight-s.clientHeight,...[...document.querySelectorAll('.sh .btn,.sh .x,.lfoto')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),Math.round(r.width)]})]})()"); print('  ventana',q)
      async with g.expect_download() as dl: await g.locator('[data-a=lguar]').tap()
      f=await dl.value; ve('guarda '+f.suggested_filename,f.suggested_filename=='te-toca-seis.png'); await g.locator('[data-a=lcop]').tap(); await g.wait_for_timeout(200); x=await g.evaluate("navigator.clipboard.readText()"); ve('copia el mensaje','*¡Por poquito! 5 de 6 intentos*' in x and 'http' in x,x)
      await g.evaluate("document.querySelector('#sheet [data-a=close]').click()"); await g.wait_for_timeout(400)
    # pasa la medianoche: la fecha sigue siendo la del reto
    await g.evaluate("MODO='si';(()=>{const D=Date;const f=+new D()+864e5;window.Date=class extends D{constructor(...a){a.length?super(...a):super(f)}static now(){return f}}})()"); await bt.tap(); await g.wait_for_timeout(300); print('  ',(await g.evaluate("ENV"))[-1]['t']); ve('fecha del reto','Ya salió una palabra nueva' in (await g.evaluate("ENV"))[-1]['t'])
    # --- Escalera: perfecta, con pista y rendida
    for caso in ('perfecta','rinde'):
      await abre('escalera')
      if caso=='pista': await g.locator('[data-v=pista]').tap(); await g.wait_for_timeout(700)
      if caso=='rinde': await g.locator('[data-a=lrin]').tap(); await g.wait_for_timeout(400); await g.locator('[data-a=lrin2]').tap()
      for _ in range(12):
        if await g.evaluate("!!SS.gm.g.fin"): break
        r=await g.evaluate("(()=>{const g=SS.gm.g,l=g.j.uyo.l;return MO.U.camino(l.at(-1),g.b,l)})()"); a,z=r[0],r[1]; i=[k for k in range(len(a)) if a[k]!=z[k]][0]; await g.locator('.esw .let').nth(i).tap(); await g.wait_for_timeout(60); await g.locator(f'.tk[data-v="{z[i]}"]').tap(); await g.wait_for_timeout(420)
      await g.wait_for_timeout(4200); await foto('e_'+caso); await corto('final '+caso); print('  ',caso,await g.locator('h1.big').inner_text()); await bt.tap(); await g.wait_for_timeout(300); e=(await g.evaluate("ENV"))[-1]; ve('manda '+caso,e['n']==1 and e['act'],e); print('  ',e['t'])
    ve('sin errores',not er,er); print('RESULTADO','TODO BIEN' if not mal else mal); await b.close()
  finally: srv.kill()
asyncio.run(main())
