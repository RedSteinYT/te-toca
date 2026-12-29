# Backgammon: tirar, mover, seguir con la misma ficha, comer, entrar, sacar, deshacer, contra la app, entre dos con un celular y en sala. Fotos en pruebas/fotos/bac_*
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/bac_'; URL='http://localhost:8285/'
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["pieza","come","dado","ficha","corona","boing","turno"]){const f=SND[k];SND[k]=(...a)=>{__s.push(k);return f(...a)}};const rurl =',1); u=open('app/juegos.js',encoding='utf-8').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1); mal=[]; er=[]
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8788','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8285','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  def sirve(t): return lambda r:r.fulfill(body=t,content_type='text/javascript')
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce',N=('Nico','Lola')):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      for n,t in(('config.js','window.TT_SALAS="http://localhost:8788";'),('app.js',a),('juegos.js',u)): await g.route('**/'+n,sirve(t))
      await g.goto(URL); await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,k)=>({id:k+1,name:n,on:true,c:k})),nid:9,scr:'home',set:{recu:false}})",list(N)); await g.reload(); await g.wait_for_timeout(250); return g
    async def abre(g,modo='app',niv=1):
      await g.evaluate("AA.home();AA.backgammon()"); await g.wait_for_timeout(80); await g.locator(f'[data-a=gs][data-k=modo][data-v=\'"{modo}"\']').tap()
      if modo=='app': await g.locator(f'[data-a=gs][data-k=niv][data-v="{niv}"]').tap()
      await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(150)
    ut=lambda g:g.evaluate("document.querySelector('.kpanel .ut').innerText.replace(/\\n/g,' | ')"); av=lambda g:g.inner_text('#toast'); pu=lambda g:g.evaluate("[...document.querySelectorAll('.bgg .pu')].map(e=>+e.dataset.v).sort((a,b)=>a-b)"); va=lambda g:g.evaluate("[...document.querySelectorAll('.bgg .va,.bgl.va')].map(e=>+e.dataset.v).sort((a,b)=>a-b)")
    toca=lambda g,i:g.locator(f'.bgp[data-v="{i}"]').tap(); bot=lambda g,k:g.locator(f'.bgr [data-a={k}]').tap(force=True); bo=lambda g:g.evaluate("[...document.querySelectorAll('.bgr .btn')].map(e=>(e.getAttribute('aria-disabled')==='true'?'-':'')+e.textContent).join('|')"); f=lambda g,q,i:g.evaluate("([q,i])=>SS.gm.g.f[q][i]",[q,i]); KY=lambda g:g.evaluate("SS.gm.app?SS.gm.g.orden.indexOf('uyo'):SS.gm.g.orden.indexOf(SS.gm.g.turno)")
    # Y y E: puntas de quien juega y de su rival, cada una contada desde su propia casa; 24 es la barra
    async def pon(g,Y,E,da,tir=None,fase='mueve',yo=True):
      await g.evaluate("([Y,E,da,tir,fase,yo])=>{const x=SS.gm.g,k=SS.gm.app?(yo?x.orden.indexOf('uyo'):1-x.orden.indexOf('uyo')):0,a=L=>{const r=Array(25).fill(0);L.forEach(([p,n])=>r[p]=n);return r};x.f=k?[a(E),a(Y)]:[a(Y),a(E)];x.turno=x.orden[k];x.da=da;x.tir=tir||da.slice(0,2);x.fase=fase;x.de=[];x.fin=null;x.ev={n:x.ev.n+1,k:'listo',id:x.orden[1-k]};SS.gm.ve=null;SS.gm.fin=0;SS.scr='gmesa';AA.gsigue()}",[Y,E,da,tir,fase,yo]); await g.wait_for_timeout(60)
    INI=[[23,2],[12,5],[7,3],[5,5]]
    for w,h in((393,820),(360,640),(320,568)):
      t=str(w); g=await cel(w,h); await abre(g); await pon(g,INI,INI,[],[3,1],'tira'); ok(t+': te toca tirar, y nada más se enciende',await bo(g)=='-Deshacer|Tirar' and await pu(g)==[],[await bo(g),await pu(g)])
      await toca(g,5); await g.wait_for_timeout(40); ok(t+': tocar una ficha antes de tirar, avisa','tira los dados' in await av(g)); await bot(g,'bacsi'); await g.wait_for_timeout(80); ok(t+': tira dos dados',await g.evaluate("SS.gm.g.ev.k")=='tira' and await g.locator('.bgd .dd').count() in (2,4))
      await pon(g,INI,INI,[3,1]); k=await KY(g); ok(t+': marca las fichas que pueden moverse',await pu(g)==[5,7,12,23] and await bo(g)=='-Deshacer|-Listo',[await pu(g),await bo(g)]); P=await g.evaluate("JSON.stringify([...document.querySelectorAll('.bgg,.bgl,.bgr .btn')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))")
      await pon(g,INI,INI,[5]); await toca(g,23); await g.wait_for_timeout(40); ok(t+': una que no puede, avisa','no puede moverse' in await av(g) and await pu(g)==[7,12],[await av(g),await pu(g)]); await pon(g,INI,INI,[3,1]); await toca(g,7); await g.wait_for_timeout(50); ok(t+': al tocarla muestra a dónde llega, también con los dos dados',await va(g)==[3,4,6],await va(g)); await g.screenshot(path=f'{O}{w}_elige.png'); await toca(g,7); await g.wait_for_timeout(40); ok(t+': tocarla de nuevo la suelta',await va(g)==[] and await pu(g)==[5,7,12,23])
      await toca(g,7); await g.wait_for_timeout(30); await toca(g,10); await g.wait_for_timeout(40); ok(t+': tocar donde no llega la suelta y avisa','no llegas' in await av(g) and await va(g)==[],await av(g)); await toca(g,7); await g.wait_for_timeout(30); await toca(g,4); await g.wait_for_timeout(60); ok(t+': mueve y gasta ese dado',await f(g,k,4)==1 and await g.evaluate("SS.gm.g.da.join()")=='1' and await g.locator('.bgd .gas').count()==1 and 'Te queda un 1' in await ut(g),await ut(g)); ok(t+': ahora puede deshacer',await bo(g)=='Deshacer|-Listo')
      await bot(g,'bacsi'); await g.wait_for_timeout(40); ok(t+': Listo antes de tiempo explica por qué','Todavía puedes mover' in await av(g),await av(g)); await toca(g,5); await g.wait_for_timeout(60); ok(t+': si solo hay un lugar a dónde ir, va de un toque',await f(g,k,4)==2 and 'Ya moviste' in await ut(g) and await bo(g)=='Deshacer|Listo',[await ut(g),await bo(g)])
      await bot(g,'bacno'); await bot(g,'bacno'); await g.wait_for_timeout(60); ok(t+': deshacer dos veces vuelve al comienzo',await g.evaluate("SS.gm.g.da.join()")=='3,1' and await f(g,k,4)==0 and await bo(g)=='-Deshacer|-Listo'); await bot(g,'bacno'); await g.wait_for_timeout(40); ok(t+': y no hay más que deshacer','nada que deshacer' in await av(g)); ok(t+': nada se movió de su sitio en todo el turno',P==await g.evaluate("JSON.stringify([...document.querySelectorAll('.bgg,.bgl,.bgr .btn')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))"))
      await toca(g,7); await g.wait_for_timeout(30); await toca(g,3); await g.wait_for_timeout(60); ok(t+': la misma ficha con los dos dados',await f(g,k,3)==1 and await g.evaluate("SS.gm.g.da.length")==0); await bot(g,'bacsi'); await g.wait_for_timeout(60); ok(t+': Listo pasa el turno',await g.evaluate("SS.gm.g.turno")=='u0' and await bo(g)=='-Deshacer|-Tirar',await bo(g))
      # comer, y entrar desde la barra
      await pon(g,[[7,2],[5,3]],[[20,1],[5,4]],[4,2]); await toca(g,5); await g.wait_for_timeout(30); await toca(g,3); await g.wait_for_timeout(60); ok(t+': comer manda la ficha a la barra',await f(g,1-k,24)==1 and await g.locator('.bgb.de i').count()==1); await pon(g,[[24,1],[5,3],[7,2]],[[5,2],[3,2],[0,5]],[5,2]); ok(t+': con una en la barra solo se marca esa',await pu(g)==[24] and 'barra' in await ut(g)); await toca(g,5); await g.wait_for_timeout(40); ok(t+': tocar otra lo explica','barra' in await av(g),await av(g)); await g.locator('.bgb.iz').tap(); await g.wait_for_timeout(40); L=await va(g); await g.screenshot(path=f'{O}{w}_barra.png'); await toca(g,22); await g.wait_for_timeout(60); ok(t+': entra',19 in L and 22 in L and await f(g,k,22)==1 and await f(g,k,24)==0,L)
      # sacar: se toca el casillero de cada quien, o va solo si es lo único
      await pon(g,[[5,3],[2,2],[0,1]],[[12,5],[24,4]],[6,3]); await toca(g,5); await g.wait_for_timeout(40); L=await va(g); ok(t+': puede sacar o acercarse',L==[-1,2],L); await g.screenshot(path=f'{O}{w}_saca.png'); await g.locator('.bgl.va').tap(); await g.wait_for_timeout(60); ok(t+': tocando su casillero sale',await g.evaluate("MO.U.bgm.fuera(SS.gm.g.f[%d])"%k)==10 and 'Salieron 10' in await g.inner_text('.bgl.de'),await g.inner_text('.bgl.de'))
      # no hay jugada
      await pon(g,[[24,1],[5,3]],[[5,2],[4,2],[3,2],[2,2],[1,2],[0,2]],[],[3,1],'tira'); await bot(g,'bacsi'); await g.wait_for_timeout(80); ok(t+': sin jugada, lo dice y pasa',('No puedes mover' in await ut(g)) and await g.evaluate("SS.gm.g.turno")=='u0',await ut(g))
      await pon(g,[[0,1]],[[3,14],[24,1]],[2,1]); await toca(g,0); await g.wait_for_timeout(100); ok(t+': sacar la última gana, y es backgammon','Backgammon' in await ut(g) and await g.evaluate("SS.gm.g.fin.k")=='triple',await ut(g)); await g.wait_for_selector('.jfin'); x=await g.inner_text('.jfin'); ok(t+': el final lo cuenta','Ganaste' in x and 'Backgammon' in x and 'Sacó todas' in x or 'Sacaste todas' in x,x)
      # todo entra y se puede tocar, con montones de fichas y nombres largos
      await g.evaluate("SS.players[0].name='Maximiliano José';SS.players[1].name='Abuela Rosaura'"); await abre(g,'pasa'); await pon(g,[[24,4],[5,6],[3,3],[12,2]],[[24,3],[5,7],[4,2],[12,2],[23,1]],[],[3,1],'tira')
      m=await g.evaluate("(()=>{const o=[],r=e=>(typeof e==='string'?document.querySelector(e):e).getBoundingClientRect(),k=r('.kpanel'),b=r('.bgt'),G=r('.bgg');if(document.documentElement.scrollWidth>innerWidth)o.push('ancho');if(k.bottom>innerHeight+1)o.push('panel');if(document.querySelector('.kpanel').scrollHeight>k.height+1)o.push('se desplaza');if(r('.bgf').bottom>k.top+1||b.bottom+7>r('.bgf').top+4)o.push('encimados');for(const e of document.querySelectorAll('.bgp i')){const q=r(e),c=r(e.parentElement);if(q.left<c.left-1||q.right>c.right+1)o.push('ficha afuera de su punta');if(q.height>c.height+3)o.push('ficha más alta que su punta '+[q.height,c.height])}for(const e of document.querySelectorAll('.bgb i')){const q=r(e),d=r('.bgd');if(q.right>d.left&&q.left<d.right)o.push('barra sobre los dados')}const c=r('.bgp');if(c.height<21||c.width<120)o.push('punta chica '+[c.width,c.height]);for(const e of document.querySelectorAll('.bgr .btn'))if(e.scrollWidth>e.clientWidth+1)o.push('botón');return o})()"); ok(t+': todo entra',not m,m); await g.screenshot(path=f'{O}{w}_lleno.png'); await g.context.close()
    # contra la app, tocando, en los tres niveles
    for niv in(1,2,3):
      g=await cel(); await g.evaluate("()=>{const f=window.setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,25),...c)}"); await abre(g,'app',niv); n=0
      for _ in range(4000):
        e=await g.evaluate("SS.gm.g.fin?'fin':SS.gm.g.turno==='uyo'?'yo':'app'")
        if e=='fin': break
        if e=='app': await g.wait_for_timeout(8); continue
        try:
          if (await bo(g)).split('|')[1][0]!='-': await g.locator('.bgr [data-a=bacsi]').tap(timeout=900); n+=1; continue
          Q=g.locator('.bgg .pu'); c=await Q.count()
          if not c: await g.wait_for_timeout(8); continue
          v0=await g.evaluate("SS.gm.g.ev.n"); await Q.nth(n%c).tap(timeout=900); n+=1
          if await g.evaluate("SS.gm.g.ev.n")==v0: V=g.locator('.bgg .va,.bgl.va'); await V.nth(n%max(1,await V.count())).tap(timeout=900)
        except Exception: pass
      ok(f'nivel {niv}: partida entera tocando ({n} toques)',e=='fin',e); await g.wait_for_selector('.jfin'); await g.screenshot(path=f'{O}fin{niv}.png'); await g.locator('[data-a=gstart]').tap(); await g.wait_for_timeout(200); ok('revancha',await g.evaluate("SS.scr")=='gmesa'); await g.context.close()
    # entre dos con un celular: el tablero no gira, y cada uno mueve en su sentido
    g=await cel(); await abre(g,'pasa'); await g.evaluate("()=>{const x=SS.gm.g;x.turno=x.orden[1];x.fase='mueve';x.da=[3,1];x.tir=[3,1];x.de=[];x.f=[MO.U.bgm.SAL(),MO.U.bgm.SAL()];AA.gsigue()}"); await g.wait_for_timeout(80); X=await g.evaluate("[...document.querySelectorAll('.bgg .pu')].map(e=>+e.dataset.p).sort((a,b)=>a-b)"); ok('le toca al otro: se marcan sus fichas en su lugar',X==[0,11,16,18],X); await g.locator('.bgp[data-p="18"]').tap(); await g.wait_for_timeout(40); X=await g.evaluate("[...document.querySelectorAll('.bgg .va')].map(e=>+e.dataset.p).sort((a,b)=>a-b)"); ok('y avanzan hacia su casa',X==[19,21] or X==[19,21,22],X); await g.locator('.bgp[data-p="21"]').tap(); await g.wait_for_timeout(60); ok('mueve',await f(g,1,2)==1); await g.screenshot(path=O+'dos.png'); await g.context.close()
    # con movimiento
    g=await cel(mov='no-preference'); await abre(g); await g.wait_for_timeout(1200); await pon(g,[[7,2],[5,3]],[[20,1],[5,4]],[4,2]); k=await KY(g); await toca(g,5); await g.wait_for_timeout(100); await g.evaluate("__s.length=0"); await toca(g,3); q=await g.evaluate("AAN.queda()"); ok('la app espera a que caiga y salga la comida',400<q<1200,q); await g.wait_for_timeout(330); await g.screenshot(path=O+'come.png'); await g.wait_for_timeout(1300); s=await g.evaluate("__s"); ok('suena el salto y el golpe',s.count('pieza')==1 and s.count('come')==1,s); ok('no queda nada volando',await g.evaluate("document.querySelectorAll('#vuelo>*').length")==0); await g.reload(); await g.wait_for_timeout(300); ok('recargar a medio turno no pierde nada',await g.evaluate("SS.scr==='gmesa'&&SS.gm.g.da.join()")=='4' and await bo(g)=='Deshacer|-Listo',await bo(g)); await g.context.close()
    # en sala
    G=[]
    for i,n in enumerate(['Nico','Lola','Dante']):
      g=await cel(); G.append(g)
      if i==0: await g.evaluate("AA.backgammon()"); await g.wait_for_timeout(80); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.fill('#rnm',n); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.evaluate("AA.runir()"); await g.fill('#rnm',n); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
    await G[0].wait_for_timeout(300); await G[0].locator('[data-a=rgo]').tap()
    for g in G: await g.wait_for_selector('.bgg')
    R=[await g.evaluate("({yo:RS.d.yo,t:RS.d.b.turno,en:RS.d.b.orden.includes(RS.d.yo)})") for g in G]; J=next(i for i,r in enumerate(R) if r['yo']==r['t']); V=next(i for i,r in enumerate(R) if r['en'] and i!=J); X=next(i for i,r in enumerate(R) if not r['en']); ok('sala: solo quien juega ve fichas marcadas',len(await pu(G[J]))>0 and not await pu(G[V]) and not await pu(G[X])); ok('sala: el tercero mira','Miras esta partida' in await ut(G[X])); ok('sala: cada uno ve su casa abajo a la derecha',all([await G[i].evaluate("document.querySelectorAll('.bgp[data-p=\"5\"] i').length")==5 and 'Tú' in await G[i].inner_text('.bgl.de') for i in(J,V)])); n0=await G[J].evaluate("RS.d.b.ev.n")
    await G[V].locator('.bgp[data-p="5"]').tap(); await G[X].locator('.bgp[data-p="5"]').tap(); await G[0].wait_for_timeout(150); ok('sala: nadie más puede mover',await G[J].evaluate("RS.d.b.ev.n")==n0); await G[V].screenshot(path=O+'sala.png'); n=0
    for _ in range(2500):
      if await G[0].evaluate("RS.d.fase==='fin'"): break
      for g in (G[J],G[V]):
        e=await g.evaluate("()=>{const b=RS.d.b;if(RS.d.fase!=='juego'||!b||b.turno!==RS.d.yo||RS.sucio)return 0;const m=b.mov;TM(b.fase==='tira'?{a:'tira'}:b.ya?{a:'listo'}:{a:'mueve',de:m[0].de,d:[m[0].d]});return 1}"); n+=e
      await G[0].wait_for_timeout(8)
    await G[0].wait_for_timeout(700); x=[await g.inner_text('#app') for g in G]; ok(f'sala: partida entera ({n} jugadas) y termina igual para los tres',all('Fin de la partida' in t for t in x) and len({await g.evaluate("JSON.stringify([RS.d.b.f,RS.d.b.fin])") for g in G})==1,x[0][:200]); await G[X].screenshot(path=O+'sala_fin.png')
    print('MAL',mal,'errores',er); await b.close()
  finally: Z.kill(); W.kill()
asyncio.run(main())
