# La ventana "¡Te toca!": cuándo aparece, cuándo no, y cómo se ve en cada caso. En localhost solo sale con ?reto
import asyncio,subprocess,json,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from diarios import J
O='pruebas/fotos/reto_'
HOY="(()=>{const d=new Date();return [Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`]})()"
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8187','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  def ok(q,b):
    print(('bien ' if b else 'MAL  ')+q); b or mal.append(q)
  aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A;window.GO=go;const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(est,w=390,h=780,q='?reto',mov='reduce',hora=None):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.set_default_timeout(5000)
      await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      if hora: await g.clock.install(time=hora)
      await g.goto('http://localhost:8187/config.js'); n,k=await g.evaluate(HOY)
      if est is not None: await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",est(n,k))
      await g.goto('http://localhost:8187/'+q); await g.wait_for_timeout(1300); return g
    ve=lambda g:g.evaluate("document.querySelector('#sheet').dataset.k==='lrec'")
    st=lambda g,x:g.evaluate('SS.'+x)
    R=lambda r,ult:{'n':9,'ok':8,'per':0,'racha':r,'ult':ult}
    nada=lambda n,k:{'nid':1}
    # aparece y no aparece
    g=await cel(None); ok('la primera vez en un celular no aparece',not await ve(g)); await g.reload(); await g.wait_for_timeout(1300)
    g=await cel(nada); ok('aparece al abrir',await ve(g))
    await g.click('#sheet [data-a=close]'); await g.reload(); await g.wait_for_timeout(1300); ok('cerrada con la X: recargar no es abrir de nuevo',not await ve(g))
    s=await g.evaluate("localStorage['tetoca.v1']"); c2=await cel(lambda n,k:json.loads(s)); ok('cerrada con la X: sale en la próxima apertura',await ve(c2))
    await c2.click('[data-a=lrecno]'); await c2.wait_for_timeout(300); ok('"Hoy no me interesa" la cierra',not await ve(c2)); s=await c2.evaluate("localStorage['tetoca.v1']")
    g=await cel(lambda n,k:json.loads(s)); ok('"Hoy no": no sale más hoy',not await ve(g)); o=json.loads(s); o['set']['recno']='2020-1-1'; g=await cel(lambda n,k:o); ok('"Hoy no": al día siguiente vuelve',await ve(g))
    await g.click('[data-a=lrecnunca]'); s=await g.evaluate("localStorage['tetoca.v1']"); g=await cel(lambda n,k:json.loads(s)); ok('"No volver a mostrarme esto": no sale',not await ve(g))
    for j in ('escalera','seis'):
      await g.evaluate(f"AA.home();AA['{j}']()"); await g.wait_for_timeout(400); q=g.locator('.lrq [data-a=lavjue]'); ok(f'{j}: el interruptor está y dice No',await q.count()==2 and await q.nth(1).get_attribute('aria-pressed')=='true')
      await g.locator('.lrq').first.scroll_into_view_if_needed(); await g.screenshot(path=O+'ajuste_'+j+'.png')
    await g.locator('.lrq [data-a=lavjue]').nth(0).click(); s=await g.evaluate("localStorage['tetoca.v1']"); o=json.loads(s); o['scr']='home'; g=await cel(lambda n,k:o); ok('encendido otra vez: vuelve a salir',await ve(g))
    # de qué juegos: el que no le interesa no sale, ni solo ni acompañado
    fil=lambda g:g.evaluate("[...document.querySelectorAll('[data-a=lrecva]')].map(e=>e.dataset.v).join()"); ok('salen los dos',await fil(g)=='escalera,seis'); await g.click('.lrz [data-a=lavcam]'); await g.wait_for_timeout(400); ok('desde la ventana se eligen los juegos',await g.locator('.avj').count()==len(J) and await g.evaluate("document.querySelector('#sheet').dataset.k")=='avcam')
    await g.click('.avj[data-v=seis]'); s=json.loads(await g.evaluate("localStorage['tetoca.v1']")); g=await cel(lambda n,k:s); ok('sin Seis intentos: la ventana sale solo con Escalera',await ve(g) and await fil(g)=='escalera' and 'Seis' not in await g.inner_text('.sh')); await g.screenshot(path=O+'solo_uno.png'); s['set']['sin']=['escalera','seis']; g=await cel(lambda n,k:s); ok('sin ninguno: no sale',not await ve(g)); await g.evaluate("AA.lavcam()"); await g.wait_for_timeout(300); await g.click('[data-a=lavabr][data-v=true]'); ok('y pedir la ventana los vuelve a elegir',await g.locator('.avj[aria-pressed=true]').count()==2)
    s['set']['sin']=['escalera']; s['est']={'escalera':R(37,(await g.evaluate(HOY))[0]-1)}; g=await cel(lambda n,k:s); ok('la racha del que no le interesa no aparece',await ve(g) and '37' not in await g.inner_text('.sh')); s=json.loads(await g.evaluate("localStorage['tetoca.v1']")); ok('y su racha sigue guardada',s['est']['escalera']['racha']==37)
    # ¡Voy!
    for j in ('escalera','seis'):
      g=await cel(nada); await g.click(f'[data-a=lrecva][data-v={j}]'); await g.wait_for_timeout(500); ok(f'¡Voy! abre {j} de hoy',await st(g,'scr')=='gmesa' and await st(g,'gm.j')==j and bool(await st(g,'gm.cfg.dia')) and not await ve(g))
      await g.evaluate('AA.home()'); await g.wait_for_timeout(1200); ok('al volver al inicio no insiste',not await ve(g))
    # con los cuatro en racha: salen los cuatro, cada uno abre el suyo y se quitan según se cumplen
    for j in ('sudoku','sopa'):
      g=await cel(lambda n,k:{'nid':1,'est':{x:R(3,n-1) for x in ('escalera','seis','sudoku','sopa')}}); ok('salen los cuatro',await ve(g) and await fil(g)=='escalera,seis,sudoku,sopa'); await g.click(f'[data-a=lrecva][data-v={j}]'); await g.wait_for_timeout(500); ok(f'¡Voy! abre {j} de hoy',await st(g,'scr')=='gmesa' and await st(g,'gm.j')==j and bool(await st(g,'gm.cfg.dia')) and not await ve(g))
    g=await cel(lambda n,k:{'nid':1,'est':{'sopa':R(3,n-1)}}); ok('quien juega Sopa de letras la ve, y Sudoku no',await fil(g)=='escalera,seis,sopa')
    # a media partida no interrumpe; al volver al inicio, sí
    g=await cel(nada); await g.click('[data-a=lrecva][data-v=seis]'); await g.wait_for_timeout(300); s=await g.evaluate("localStorage['tetoca.v1']"); g=await cel(lambda n,k:json.loads(s)); ok('a media partida no interrumpe',await st(g,'scr')=='gmesa' and not await ve(g)); await g.evaluate('AA.home()'); await g.wait_for_timeout(1200); ok('y espera al inicio',await ve(g)); t=await g.inner_text('[data-a=lrecva][data-v=seis]'); ok('dice que quedó a medias: '+t.replace('\n',' '),'A medias' in t)
    # con una invitación a sala no se atraviesa
    g=await cel(nada,q='?reto&sala=ABCD'); ok('con el link de una sala no se atraviesa',await st(g,'scr')=='runir' and not await ve(g))
    g=await cel(nada,q=''); ok('en localhost sin ?reto no sale',not await ve(g))
    # volver a la app después de un rato
    g=await cel(nada,hora='2026-12-27T14:00:00'); await g.clock.run_for(1500); ok('con reloj falso también sale',await ve(g)); await g.click('#sheet [data-a=close]')
    oc="v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))}"
    await g.evaluate(oc,True); await g.clock.run_for(5*60000); await g.evaluate(oc,False); await g.clock.run_for(1500); ok('volver a los 5 minutos: no',not await ve(g))
    await g.evaluate(oc,True); await g.clock.run_for(40*60000); await g.evaluate(oc,False); await g.clock.run_for(1500); ok('volver a los 40 minutos: sí',await ve(g))
    await g.click('[data-a=lrecno]'); await g.evaluate(oc,True); await g.clock.run_for(11*3600000); await g.evaluate(oc,False); await g.clock.run_for(1500); ok('al día siguiente, aunque dijo "hoy no": sí',await ve(g))
    # hechos y rachas
    async def hecho(g,j,bien=True): # juega el de hoy de verdad y devuelve lo guardado
      await g.evaluate("([j,b])=>{AA.gdia(j);const m=SS.gm,y=m.g.j.uyo;if(j==='seis'){y.l=b?[m.g.w]:Array(6).fill('perro');y.ok=b}else y.mej={n:4,l:[m.g.a,m.g.b]};m.g.fin=true;SS.dia[j]={k:m.cfg.dia,g:m.g};SS.gm=null;SS.scr='home';localStorage['tetoca.v1']=JSON.stringify(SS)}",[j,bien]); return json.loads(await g.evaluate("localStorage['tetoca.v1']"))
    g=await cel(nada); o=await hecho(g,'escalera'); g=await cel(lambda n,k:o); ok('con uno hecho recuerda el otro',await ve(g)); t=await g.inner_text('.lrh h3'); ok(t,'Seis intentos' in t); await g.click('[data-a=lrecva][data-v=escalera]'); await g.wait_for_timeout(300); ok('tocar el hecho no hace nada raro',await ve(g))
    o=await hecho(g,'seis',False); g=await cel(lambda n,k:o); ok('con los dos hechos no sale',not await ve(g))
    CAS={'nada':nada,'racha1':lambda n,k:{'nid':1,'est':{'escalera':R(1,n-1)}},'racha5':lambda n,k:{'nid':1,'est':{'escalera':R(5,n-1),'seis':R(2,n-1)}},'racha37':lambda n,k:{'nid':1,'est':{'escalera':R(37,n-1),'seis':R(124,n-1)}},'perdida':lambda n,k:{'nid':1,'est':{'escalera':R(9,n-2)}},'tres':lambda n,k:{'nid':1,'est':{'escalera':R(4,n-1),'seis':R(124,n-1),'sudoku':R(30,n-1)}},'cuatro':lambda n,k:{'nid':1,'est':{'escalera':R(37,n-1),'seis':R(124,n-1),'sudoku':R(365,n-1),'sopa':R(100,n-1)}},'cuatro2':lambda n,k:{'nid':1,'est':{'escalera':R(4,n),'seis':R(0,0),'sudoku':R(9,n-3),'sopa':R(1,n-1)}}}
    def con(est,j,bien):
      return lambda n,k:{'nid':1,'est':est(n),'dia':{j:{'k':k,'g':{**o['dia'][j]['g'],'j':{'uyo':{**o['dia'][j]['g']['j']['uyo'],'ok':bien}}}}}}
    CAS['hecha']=con(lambda n:{'seis':R(4,n),'escalera':R(3,n-1)},'seis',True); CAS['fallada']=con(lambda n:{'seis':R(4,n-1),'escalera':R(0,0)},'seis',False)
    for w,h in ((390,780),(320,568),(360,640),(412,915),(800,1100),(740,360)):
      for q,est in CAS.items():
        if (w,h) not in((390,780),(320,568)) and q not in('racha37','nada','tres','cuatro'): continue
        g=await cel(est,w,h); m=await g.evaluate("""()=>{const s=document.querySelector('.sh'),r=s.getBoundingClientRect(),o=[];for(const e of s.querySelectorAll('h2,h3,p,b,em,u,strong,button,i')){const q=e.getBoundingClientRect();if(q.width&&(q.right>r.right+.5||q.left<r.left-.5||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'))o.push(e.className||e.tagName)}return {alto:s.scrollHeight-s.clientHeight,o}}""")
        if m['o'] or m['alto']>2 and h>600: mal.append((w,h,q,m)); print('MAL ',w,h,q,m)
        elif m['alto']>2: print('     se desliza',w,h,q,m['alto'])
        await g.screenshot(path=f'{O}{q}_{w}x{h}.png'); await g.context.close()
    await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
