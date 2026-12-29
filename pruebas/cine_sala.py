# Filma las salas de Escalera y Seis intentos vistas por quien espera y por quien juega. uso: cine_sala.py [carrera,pasala,seis]
import asyncio,subprocess,os,sys
import todos # las tarjetas de todos los juegos, a la vista en el inicio
Q=(sys.argv[1] if len(sys.argv)>1 else 'carrera,pasala,seis').split(','); sys.argv=['x','nada']
exec(open('pruebas/cine.py').read().replace('asyncio.run(main())',''))
RU="(()=>{const b=RS.d.b;return MO.U.camino(b.yo.l.at(-1),b.b,b.yo.l)})()"; VE="(()=>{const b=RS.d.b;return [b.w,MO.U.veci(b.w,MO.U.DI.com(b.n),b.us)[0]]})()"
async def main():
  S=subprocess.Popen(['node','-r','./pruebas/espia.js','servidor/server.js'],env={**os.environ,'PORT':'8797','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8175','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AAN=AN;const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    for j in Q:
      G=[]
      for i,nm in enumerate(['Nico','Vale','Ramiro']):
        c=await b.new_context(viewport={'width':393,'height':760},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(8000); await g.add_init_script(INI); g.on('pageerror',lambda e:er.append(j+' '+str(e)[:300])); await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8797";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8175')
        if i==0:
          await g.locator(f".gamecard[data-a={'seis' if j=='seis' else 'escalera'}]").tap(); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.wait_for_timeout(300)
          if j=='pasala': await g.locator("[data-a=rcs0][data-v*=pasala]").tap()
          await g.fill('#rnm',nm); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.locator('[data-a=runir]').tap(); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
        G.append(g)
      F=[C(g,await g.context.new_cdp_session(g)) for g in G]; A=G[0]; await A.wait_for_function("RS.d.jug.length===3"); await A.wait_for_timeout(400)
      await F[1].film(f'x_{j}_1abre',lambda:A.locator('[data-a=rgo]').tap(),1600,10); await A.wait_for_timeout(600)
      if j=='carrera':
        async def llega(g):
          while True:
            r=await g.evaluate(RU)
            if len(r)<=2: return
            await mueve(g,r[:2]); await g.wait_for_timeout(450)
        async def paso(g): await mueve(g,(await g.evaluate(RU))[:2])
        await F[0].film('x_carrera_2otro',lambda:paso(G[1]),900)
        await F[0].film('x_carrera_2deshago',lambda:paso(G[0]),400,4); await G[0].wait_for_timeout(500); await F[0].film('x_carrera_2yodeshago',lambda:tap(G[0],'[data-v=atras]'),900,10); await llega(G[1]); await F[0].film('x_carrera_3primero',lambda:paso(G[1]),1300,10); await llega(G[0]); await F[0].film('x_carrera_4yo',lambda:paso(G[0]),1500,10)
        await llega(G[2]); await F[2].film('x_carrera_7fin',lambda:paso(G[2]),6500,18)
      elif j=='pasala':
        async def turno():
          t=await A.evaluate("RS.d.b.turno")
          for i,g in enumerate(G):
            if await g.evaluate("RS.d.yo")==t: return i
        for _ in range(2): i=await turno(); await mueve(G[i],await G[i].evaluate(VE)); await A.wait_for_timeout(600)
        i=await turno(); o=(i+1)%3; r=await G[i].evaluate(VE); await F[o].film('x_pasala_2metoca',lambda:mueve(G[i],r),1000,10)
        i=await turno(); r=await G[i].evaluate(VE); await F[(i+2)%3].film('x_pasala_3otros',lambda:mueve(G[i],r),1000,10)
        i=await turno(); await G[i].wait_for_timeout(14900); await F[i].film('x_pasala_4caigo',lambda:G[i].wait_for_timeout(0),4500,16)
      else:
        async def di(g,w): await pon(g,w); await tap(g,'.tk.ok')
        await F[0].film('x_seis_2otro',lambda:di(G[1],'carne'),1200,10); await di(G[1],'sutil'); await A.wait_for_timeout(1300)
        w=None
        import json as js
        w=await A.evaluate("0"); # la palabra solo la sabe el servidor: se rinde una y prueba la otra
        await tap(G[2],'[data-a=lrin]'); await G[2].wait_for_timeout(400); await F[2].film('x_seis_3rinde',lambda:tap(G[2],'[data-a=lrin2]'),1200,10); w=open('/tmp/palabra.txt').read()
        await F[0].film('x_seis_4primero',lambda:di(G[1],w),1700,12); await F[0].film('x_seis_5yo',lambda:di(G[0],w),5200,16)
      for g in G: await g.context.close()
    print('errores',er); await b.close()
  finally: S.kill(); web.kill()
asyncio.run(main())
