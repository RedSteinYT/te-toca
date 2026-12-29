# Reversi: tocar solo donde se puede, las marcas, el turno que pasa, el final, contra la app, entre dos con un celular y en sala. Fotos en pruebas/fotos/rev_*
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/rev_'; URL='http://localhost:8279/'
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["pieza","brinco","silbido","turno"]){const f=SND[k];SND[k]=(...a)=>{__s.push(k);return f(...a)}};const rurl =',1); u=open('app/juegos.js',encoding='utf-8').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1); mal=[]; er=[]
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8782','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8279','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  def sirve(t): return lambda r:r.fulfill(body=t,content_type='text/javascript')
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce'):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      for n,t in(('config.js','window.TT_SALAS="http://localhost:8782";'),('app.js',a),('juegos.js',u)): await g.route('**/'+n,sirve(t))
      await g.goto(URL); await g.evaluate("()=>localStorage['tetoca.v1']=JSON.stringify({players:['Nico','Lola'].map((n,k)=>({id:k+1,name:n,on:true,c:k})),nid:9,scr:'home',set:{recu:false}})"); await g.reload(); await g.wait_for_timeout(250); return g
    async def abre(g,modo='app',niv=1):
      await g.evaluate("AA.home();AA.reversi()"); await g.wait_for_timeout(80); await g.locator(f'[data-a=gs][data-k=modo][data-v=\'"{modo}"\']').tap()
      if modo=='app': await g.locator(f'[data-a=gs][data-k=niv][data-v="{niv}"]').tap()
      await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(150)
    ut=lambda g:g.evaluate("document.querySelector('.kpanel .ut').innerText.replace(/\\n/g,' | ')"); si=lambda g:g.evaluate("[...document.querySelectorAll('.jrv .si')].map(e=>+e.dataset.i)"); toca=lambda g,i:g.locator(f'.jrv [data-i="{i}"]').tap()
    # deja la mesa en un momento: n son las negras, b las blancas y q quién juega (0 negras)
    pon=lambda g,n,bl,q=0:g.evaluate("([n,b,q])=>{const x=SS.gm.g;x.t=Array(64).fill(null);n.forEach(i=>x.t[i]=0);b.forEach(i=>x.t[i]=1);x.turno=x.orden[q];x.ult=null;x.ev={n:x.ev.n+1,k:'abre',id:x.turno};AA.gsigue()}",[n,bl,q])
    for w,h in((393,820),(360,640),(320,568)):
      t=str(w); g=await cel(w,h); await abre(g,'pasa'); L=await si(g); ok(t+': cuatro casillas marcadas al empezar',L==[19,26,37,44],L); ok(t+': dice a quién le toca','Juega Nico' in await ut(g),await ut(g))
      for i,m in((0,'no volteas ninguna'),(27,'ya tiene ficha')): await toca(g,i); await g.wait_for_timeout(60); x=await g.inner_text('#toast'); ok(f'{t}: tocar la {i} avisa y no juega',m in x and await g.evaluate("SS.gm.g.ev.n")==1,x)
      P=await g.evaluate("(()=>{const r=document.querySelector('.jrv').getBoundingClientRect();return [r.top,r.height]})()"); await toca(g,19); await g.wait_for_timeout(80); ok(t+': voltea, cuenta y pasa el turno',await g.evaluate("[...document.querySelectorAll('.rvv strong')].map(e=>e.textContent).join()")=='4,1' and 'Juega Lola' in await ut(g)); ok(t+': las marcas son del otro',await si(g)==[18,20,34] and await g.locator('.jrv.t1').count()==1,await si(g))
      ok(t+': la barra suma lo que hay',await g.evaluate("(()=>{const b=document.querySelector('.rvb'),w=b.clientWidth,f=e=>Math.round(b.querySelector(e).getBoundingClientRect().width/w*64);return f('i')+','+f('u')})()")=='4,1')
      # el turno que pasa solo
      n=await g.evaluate("SS.gm.g.orden.indexOf(1)"); await pon(g,[0,16],[1,17]); await toca(g,2); await g.wait_for_timeout(80); x=await ut(g); ok(t+': si no tiene dónde, lo dice y sigue el mismo','Lola no tiene dónde poner' in x and 'Sigue Nico' in x and await g.evaluate("SS.gm.g.turno")==1,x); await g.screenshot(path=f'{O}{w}_pasa.png')
      # tablero lleno: nada se mueve de su sitio al terminar
      B=[i for i in range(1,63)]; await pon(g,[0]+B[31:],B[:31]); await g.wait_for_timeout(60); P=await g.evaluate("document.querySelector('.jrv').getBoundingClientRect().top"); await g.evaluate("SS.gm.g.t[63]=null;SS.gm.g.t[62]=1;SS.gm.g.t[61]=0;TM({a:'pone',i:63})"); await g.wait_for_timeout(60); x=await ut(g); ok(t+': al terminar el tablero no salta',await g.evaluate("document.querySelector('.jrv').getBoundingClientRect().top")==P and 'Tablero lleno' in x,[P,x]); await g.screenshot(path=f'{O}{w}_lleno.png'); await g.wait_for_selector('.jfin'); x=await g.inner_text('.jfin'); ok(t+': el final dice quién ganó y por cuántas',('Ganó' in x or 'Empate' in x) and 'fichas contra' in x,x)
      m=await g.evaluate("document.documentElement.scrollWidth-innerWidth"); ok(t+': entra en la pantalla',m<=0,m)
      # nada se sale por abajo a media partida, ni con nombres largos
      await g.evaluate("SS.players[0].name='Maximiliano José';SS.players[1].name='Abuela Rosaura'"); await abre(g,'pasa'); await pon(g,list(range(2,30)),list(range(30,58))); m=await g.evaluate("(()=>{const o=[],r=e=>document.querySelector(e).getBoundingClientRect();if(r('.kpanel').bottom>innerHeight+1)o.push('panel');if(r('.jrv').bottom+7>r('.kpanel').top)o.push('tablero');if(r('.jrv').top<r('.rvb').bottom)o.push('barra');for(const e of document.querySelectorAll('.rvv>div')){const s=e.querySelector('strong').getBoundingClientRect(),c=e.getBoundingClientRect(),n=e.querySelector('span').getBoundingClientRect();if(s.right>c.right-5||n.right>s.left+1||e.querySelector('span').scrollWidth>e.querySelector('span').clientWidth+1)o.push('ficha '+[s.right,c.right,n.right,s.left])}const c=r('.jrv button');if(c.width<32&&innerWidth>330||c.width<28)o.push('casilla '+c.width);return o})()"); ok(t+': todo entra con nombres largos',not m,m); await g.screenshot(path=f'{O}{w}_largo.png'); await g.context.close()
    # contra la app, tocando, en los tres niveles
    for niv in(1,2,3):
      g=await cel(); await g.evaluate("()=>{const f=window.setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,25),...c)}"); await abre(g,'app',niv); n=0; T=[]
      for _ in range(900):
        e=await g.evaluate("SS.gm.g.fin?'fin':SS.gm.g.turno==='uyo'?'yo':'app'")
        if e=='fin': break
        if e=='app': ok('mientras piensa no hay marcas',not await si(g)) if n==1 and niv==1 else None; await g.wait_for_timeout(12); continue
        L=await si(g)
        if not L: await g.wait_for_timeout(12); continue
        try: await g.locator(f'.jrv [data-i="{L[n*7%len(L)]}"]').tap(timeout=900); n+=1
        except Exception: pass
      ok(f'nivel {niv}: partida entera tocando ({n} jugadas)',e=='fin'); await g.wait_for_selector('.jfin'); await g.screenshot(path=f'{O}fin{niv}.png'); await g.locator('[data-a=gstart]').tap(); await g.wait_for_timeout(200); ok('la revancha empieza al revés',await g.evaluate("SS.gm.g.orden[0]")==('u0'),await g.evaluate("SS.gm.g.orden")); await g.context.close()
    # con movimiento: sale a media animación, recarga y no se pierde nada
    g=await cel(mov='no-preference'); await abre(g,'pasa'); await g.wait_for_timeout(400); await pon(g,[7,62],[1,2,3,4,5,6,9,18,27,63]); await g.wait_for_timeout(60); await g.evaluate("SS.gm.g.t[36]=0;AA.gsigue();__s.length=0"); await toca(g,0); q=await g.evaluate("AAN.queda()"); ok('la app espera a que se volteen todas',800<q<1300,q); await g.wait_for_timeout(400); await g.evaluate("AA.sound?0:0"); await g.screenshot(path=O+'ola.png'); await g.evaluate("dispatchEvent(new Event('resize'))"); await g.wait_for_timeout(1500); S=await g.evaluate("__s"); ok('cada tramo suena, y la ficha al caer',S.count('pieza')==1 and S.count('brinco')>=6,S); ok('no queda nada volando',await g.evaluate("document.querySelectorAll('#vuelo>*').length")==0); await g.reload(); await g.wait_for_timeout(300); ok('al recargar sigue igual',await g.evaluate("SS.scr==='gmesa'&&SS.gm.g.t[0]")==0); await g.context.close()
    # en sala: cada uno ve sus marcas solo en su turno, y el que mira no puede tocar
    G=[]
    for i,n in enumerate(['Nico','Lola','Dante']):
      g=await cel(mov='reduce'); G.append(g)
      if i==0: await g.evaluate("AA.reversi()"); await g.wait_for_timeout(80); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.fill('#rnm',n); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.evaluate("AA.runir()"); await g.fill('#rnm',n); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
    await G[0].wait_for_timeout(300); await G[0].locator('[data-a=rgo]').tap()
    for g in G: await g.wait_for_selector('.jrv')
    R=[await g.evaluate("({yo:RS.d.yo,t:RS.d.b.turno,en:RS.d.b.orden.includes(RS.d.yo)})") for g in G]; J=next(i for i,r in enumerate(R) if r['yo']==r['t']); V=next(i for i,r in enumerate(R) if r['en'] and i!=J); X=next(i for i,r in enumerate(R) if not r['en'])
    ok('sala: solo quien juega ve las marcas',[len(await si(G[k])) for k in(J,V,X)]==[4,0,0]); ok('sala: el tercero mira','Miras esta partida' in await ut(G[X]),await ut(G[X])); await toca(G[V],19); await toca(G[X],19); await G[0].wait_for_timeout(200); ok('sala: nadie más puede jugar por él',await G[J].evaluate("RS.d.b.ev.n")==1); await toca(G[J],19)
    for g in G: await g.wait_for_function("RS.d.b.ev.n===2")
    await G[V].wait_for_timeout(120); ok('sala: a todos les llega y cambia de turno',[len(await si(G[k])) for k in(J,V,X)]==[0,3,0]); await G[V].screenshot(path=O+'sala.png')
    for _ in range(140):
      if await G[0].evaluate("RS.d.fase==='fin'"): break
      for g in G: await g.evaluate("()=>{const b=RS.d.b;if(RS.d.fase==='juego'&&b&&b.turno===RS.d.yo&&!RS.sucio)TM({a:'pone',i:b.movs[b.movs.length>>1]})}")
      await G[0].wait_for_timeout(30)
    await G[0].wait_for_timeout(600); x=[await g.inner_text('#app') for g in G]; ok('sala: termina igual para los tres',all('Fin de la partida' in t and 'fichas contra' in t for t in x),x[0][:200]); await G[X].screenshot(path=O+'sala_fin.png')
    print('MAL',mal,'errores',er); await b.close()
  finally: Z.kill(); W.kill()
asyncio.run(main())
