# Cuatro celulares en una sala de Escalera (Carrera y Pásala) y Seis intentos. Todos ven lo mismo, nadie ve lo ajeno, y termina igual para todos.
import asyncio,subprocess,os,sys,random
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
Q=sys.argv[1].split(',') if len(sys.argv)>1 else ['carrera','pasala','seis']
VP=[(393,760),(360,640),(320,568),(412,820)]
async def main():
  S=subprocess.Popen(['node','-r','./pruebas/espia.js','servidor/server.js'],env={**os.environ,'PORT':'8796','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8172','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]
  aj=open('app/app.js').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AAN=AN;window.QQ=()=>RQ0.length;const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for j in Q:
      G=[]
      for i,nm in enumerate(['Nico','Valentina','Ramiro','Luz']):
        c=await b.new_context(viewport={'width':VP[i][0],'height':VP[i][1]},has_touch=True,is_mobile=True,device_scale_factor=2); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(j+' '+str(e)[:300])); g.on('console',lambda m:m.type=='error' and er.append(j+' '+m.text[:200]))
        await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8796";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8172')
        if i==0:
          await g.locator(f".gamecard[data-a={'seis' if j=='seis' else 'escalera'}]").tap(); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.wait_for_timeout(300)
          if j=='pasala': await g.locator("[data-a=rcs0][data-v*=pasala]").tap(); await g.locator("[data-a=rcs0][data-k=s][data-v='10']").tap()
          await g.wait_for_timeout(250); await g.screenshot(path=f'pruebas/fotos/s_{j}_aj.png',full_page=True); await g.fill('#rnm',nm); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.locator('[data-a=runir]').tap(); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
        G.append(g)
      A=G[0]; await A.wait_for_function("RS.d.jug.length===4"); await A.wait_for_timeout(500); await A.screenshot(path=f'pruebas/fotos/s_{j}_lob.png'); await A.locator('[data-a=rgo]').tap(); await A.wait_for_function("RS.d.fase==='juego'"); await A.wait_for_timeout(700)
      f=lambda n:asyncio.gather(*[g.screenshot(path=f'pruebas/fotos/s_{j}_{n}_{i}.png') for i,g in enumerate(G)])
      async def letra(g,i,c):
        s=g.locator('.esw .let').nth(i)
        if await s.get_attribute('aria-pressed')!='true': await s.tap()
        await g.locator(f'.tk[data-v="{c}"]').tap()
      RU="(()=>{const b=RS.d.b;return MO.U.camino(b.yo.l.at(-1),b.b,b.yo.l)})()"
      await f('ini')
      if j=='carrera':
        a=await A.evaluate("[RS.d.b.a,RS.d.b.b]"); 
        for g in G: assert await g.evaluate("[RS.d.b.a,RS.d.b.b]")==a
        async def corre(g,ex):
          if ex: # da un rodeo primero
            for _ in range(ex):
              r=await g.evaluate("(()=>{const b=RS.d.b,w=b.yo.l.at(-1),L=MO.U.veci(w,MO.U.DI.com(b.n),b.yo.l).filter(q=>MO.U.camino(q,b.b,[...b.yo.l,q])&&q!==b.b);const z=L[0];if(!z)return null;const i=[...w].findIndex((c,k)=>c!==z[k]);return [i,z[i]]})()")
              if r: await letra(g,*r); await g.wait_for_timeout(260)
          for _ in range(25):
            r=await g.evaluate(RU)
            if not r or len(r)<2: break
            i=[k for k in range(len(r[0])) if r[0][k]!=r[1][k]][0]; await letra(g,i,r[1][i]); await g.wait_for_timeout(300)
        await corre(G[1],2); await G[0].wait_for_timeout(300); await f('primero'); oc=await G[0].evaluate("JSON.stringify(RS.d.b)"); l1=await G[1].evaluate("RS.d.b.yo.l")
        fil=[w for w in l1[1:-1] if w in oc]; 
        if fil: mal.append(('se filtran palabras',fil))
        if not await G[0].evaluate("RS.d.b.lim<=60000"): mal.append('no quedó un minuto')
        await corre(G[0],0); await G[0].wait_for_timeout(400); await f('dos')
        if await G[1].locator('[data-v=inicio],[data-v=pista]').count(): mal.append('todavía se puede reiniciar o pedir pistas')
        if await G[1].evaluate("RS.d.b.yo.ya")!=True: mal.append('llegar no es definitivo')
        await G[2].locator('[data-a=lrin]').tap(); await G[2].wait_for_timeout(300); await G[2].screenshot(path=f'pruebas/fotos/s_{j}_rinde.png'); await G[2].locator('[data-a=lrin2]').tap(); await G[2].wait_for_timeout(300); pass
        r=await G[3].evaluate("(()=>{const b=RS.d.b,w=b.yo.l.at(-1),L=MO.U.veci(w,MO.U.DI.com(b.n),b.yo.l).filter(q=>q!==b.b);const z=L.at(-1),i=[...w].findIndex((c,k)=>c!==z[k]);return [i,z[i]]})()"); await letra(G[3],*r); await G[3].wait_for_timeout(300); await G[3].locator('[data-v=atras]').tap(); await G[3].wait_for_timeout(400); await f('deshizo')
        if await G[3].evaluate("[RS.d.b.yo.d,RS.d.b.r[RS.d.yo].n,RS.d.b.yo.l.length]")!=[1,1,1]: mal.append('deshacer no suma')
        await f('espera'); await corre(G[3],0); x=await G[3].evaluate("[RS.d.b.r[RS.d.yo].mej,RS.d.b.par,!!RS.d.b.fin]"); print('  con un deshacer:',x)
        if x[0]['n']!=x[1]+1 or x[0].get('d')!=1 or not x[2]: mal.append(('cuenta con deshacer',x))
      elif j=='pasala':
        for k in range(400):
          d=await A.evaluate("({f:RS.d.fase,b:RS.d.b&&RS.d.b.fase,t:RS.d.b&&RS.d.b.turno,v:RS.d.v})")
          if d['f']!='juego': break
          if d['b']=='cae':
            if k<60: await A.wait_for_timeout(1000); await f('cae')
            await A.locator('[data-a=lseg]').tap(); await A.wait_for_timeout(500); continue
          g=[x for x in G if await x.evaluate("RS.d.yo")==d['t']][0]
          if random.random()<.12: await A.wait_for_function("v=>RS.d.b.fase==='cae'||RS.d.fase!=='juego'",arg=0,timeout=16000); continue
          r=await g.evaluate("(()=>{const b=RS.d.b;if(b.turno!==RS.d.yo||b.fase!=='juega')return null;const L=MO.U.veci(b.w,MO.U.DI.com(b.n),b.us),z=L[Math.random()*L.length|0];if(!z)return 'nada';const i=[...b.w].findIndex((c,k)=>c!==z[k]);return [i,z[i]]})()")
          if r=='nada': await A.wait_for_function("RS.d.b.fase==='cae'||RS.d.fase!=='juego'",timeout=16000); continue
          if not r: await A.wait_for_timeout(120); continue
          if k==5: # quien no tiene el turno no puede mover
            o=[x for x in G if x is not g][0]; w0=await o.evaluate("RS.d.b.w"); await o.locator('.esw .let').first.tap(); await o.locator('.tk[data-v=a]').tap(); await o.wait_for_timeout(200)
            if await o.evaluate("RS.d.b.w")!=w0: mal.append('movió fuera de turno')
          await letra(g,*r); await g.wait_for_timeout(330)
          W=await asyncio.gather(*[x.evaluate("RS.d.b?RS.d.b.w:null") for x in G])
          if len(set(W))>1: await g.wait_for_timeout(500); W=await asyncio.gather(*[x.evaluate("RS.d.b?RS.d.b.w:null") for x in G]); len(set(W))>1 and mal.append(('ven palabras distintas',W))
          if k==8: await f('medio')
        us=await A.evaluate("RS.d.b.us"); 
        if len(us)!=len(set(us)): mal.append('se repitió una palabra')
        print('  pásala:',len(us),'palabras')
      else:
        async def pon(g,w):
          for ch in w: await g.locator(f'.tk[data-v="{ch}"]').tap()
          await g.locator('.tk.ok').tap(force=True); await g.wait_for_timeout(1150)
        await pon(G[0],'carne'); await pon(G[1],'sutil'); await pon(G[1],'monte'); await f('medio')
        if 'carne' in await G[2].evaluate("JSON.stringify(RS.d.b)"): mal.append('se filtra un intento')
        if await G[2].evaluate("RS.d.b.w"): mal.append('se filtra la secreta')
        for w in ('perro','barco','silla','gente','mundo','fruta'): await pon(G[3],w)
        s=open('/tmp/palabra.txt').read(); await f('perdio'); print('  secreta',s)
        if await G[3].evaluate("RS.d.b.w"): mal.append('quien no la saca ve la palabra antes de tiempo')
        await pon(G[1],s); await G[0].wait_for_timeout(300); await f('gana1'); 
        if not await G[0].evaluate("RS.d.b.lim<=90000"): mal.append('no quedó minuto y medio')
        await G[2].locator('[data-a=lrin]').tap(); await G[2].locator('[data-a=lrin2]').tap(); await G[2].wait_for_timeout(500); await f('rinde')
        if await G[2].evaluate("RS.d.b.w"): mal.append('rendirse enseña la palabra')
        await pon(G[0],s)
      await A.wait_for_function("RS.d.fase==='fin'",timeout=9000); await A.wait_for_timeout(2600); await f('fin'); await asyncio.gather(*[g.screenshot(path=f'pruebas/fotos/s_{j}_finl_{i}.png',full_page=True) for i,g in enumerate(G)])
      R=await asyncio.gather(*[g.evaluate("JSON.stringify([RS.d.b.fin,RS.d.jug.map(q=>[q.n,q.p])])") for g in G]); len(set(R))>1 and mal.append(('finales distintos',R)); print(j,R[0][:300])
      await A.locator('[data-a=rgo]').tap(); await A.wait_for_function("RS.d.fase==='juego'"); await A.wait_for_timeout(500); print('  otra partida ok, ancho',[await g.evaluate("document.documentElement.scrollWidth-innerWidth") for g in G],'alto',[await g.evaluate("document.documentElement.scrollHeight-innerHeight") for g in G])
      for g in G: await g.context.close()
    print('MAL',mal,'errores',er); await b.close()
  finally: S.kill(); web.kill()
asyncio.run(main())
