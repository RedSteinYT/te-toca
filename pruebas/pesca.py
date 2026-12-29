# Ve a pescar: elegir número y persona, pedir, pescar, los grupos, contra la app, entre varios con un celular y en sala. Fotos en pruebas/fotos/pes_*
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/pes_'; URL='http://localhost:8281/'
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["pop","ok","agua","silbido","carta","corona","acierta","boing","turno"]){const f=SND[k];SND[k]=(...a)=>{__s.push(k);return f(...a)}};const rurl =',1); u=open('app/juegos.js',encoding='utf-8').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1); mal=[]; er=[]
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8784','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8281','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  def sirve(t): return lambda r:r.fulfill(body=t,content_type='text/javascript')
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce',N=('Nico','Lola','Dante','Rosa','Carla','Beto')):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      for n,t in(('config.js','window.TT_SALAS="http://localhost:8784";'),('app.js',a),('juegos.js',u)): await g.route('**/'+n,sirve(t))
      await g.goto(URL); await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,k)=>({id:k+1,name:n,on:true,c:k})),nid:9,scr:'home',set:{recu:false}})",list(N)); await g.reload(); await g.wait_for_timeout(250); return g
    async def abre(g,modo='app',riv=2):
      await g.evaluate("AA.home();AA.pesca()"); await g.wait_for_timeout(80); await g.locator(f'[data-a=gs][data-k=modo][data-v=\'"{modo}"\']').tap()
      if modo=='app': await g.locator(f'[data-a=gs][data-k=riv][data-v="{riv}"]').tap()
      await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(150)
    ut=lambda g:g.evaluate("document.querySelector('.kpanel .ut').innerText.replace(/\\n/g,' | ')"); uev=lambda g:g.inner_text('.uev'); bot=lambda g:g.inner_text('.vpb'); num=lambda g,r:g.locator(f'.vph [data-v="{r}"]').tap(); qui=lambda g,i:g.locator(f'.vpr [data-v="{i}"]').tap(); mano=lambda g:g.evaluate("[...document.querySelectorAll('.vph [data-c]')].map(e=>e.dataset.c)")
    # deja la partida en un momento: M son las manos en orden, mz el mar (la última es la que sale), q de quién es el turno
    async def pon(g,M,mz,q=0,gr=None):
      await g.evaluate("([M,mz,q,gr])=>{const x=SS.gm.g;x.orden.forEach((i,k)=>{x.man[i]=M[k]||[];x.gr[i]=gr&&gr[k]||[];x.sab[i]={};x.no[i]={}});x.mazo=mz;x.turno=x.orden[q];x.fin=null;x.ev={n:x.ev.n+1,k:'abre',id:x.turno};SS.gm.ve=SS.gm.app?null:x.turno;SS.gm.fin=0;SS.scr='gmesa';AA.gsigue()}",[M,mz,q,gr]); await g.wait_for_timeout(60)
    for w,h in((393,820),(360,640),(320,568)):
      t=str(w); g=await cel(w,h); await abre(g,'app',2); y=0
      # el orden puede empezar en cualquiera: se fija la mesa a mano
      await pon(g,[['7h','7s','Kc','4d'],['7d','7c','9h'],['Kh','2c']],['As','Ah','5c']); ok(t+': dice que te toca','Te toca' in await ut(g),await ut(g)); ok(t+': el botón pide elegir',await bot(g)=='Elige un número' and await g.get_attribute('.vpb','aria-disabled')=='true')
      await g.locator('.vpb').tap(force=True); await g.wait_for_timeout(50); ok(t+': tocarlo sin elegir avisa y no juega','número' in await g.inner_text('#toast') and await g.evaluate("SS.gm.g.ev.k")=='abre')
      await num(g,'7'); await g.wait_for_timeout(50); ok(t+': con el número elegido pregunta a quién','quién' in await bot(g),await bot(g)); P=await g.evaluate("document.querySelector('.kpanel').getBoundingClientRect().top"); await num(g,'K'); await qui(g,'u0'); await num(g,'7'); await g.wait_for_timeout(50); ok(t+': se puede cambiar de idea','sietes' in await bot(g) and await g.locator('.vph [aria-pressed=true]').count()==1,await bot(g)); ok(t+': nada se mueve al elegir',P==await g.evaluate("document.querySelector('.kpanel').getBoundingClientRect().top")); await g.screenshot(path=f'{O}{w}_elige.png')
      await g.locator('.vpb').tap(); await g.wait_for_timeout(80); ok(t+': las recibe, arma el grupo y sigue',await mano(g)==['4d','Kc'] and await g.evaluate("SS.gm.g.gr.uyo.join()")=='7' and 'Sigues' in await ut(g),[await mano(g),await ut(g)]); ok(t+': lo cuenta en una frase','te dio 2' in await uev(g) and 'cuatro sietes' in await uev(g),await uev(g)); ok(t+': recuerda a quién, no el número',await bot(g)=='Elige un número' and await g.locator('.vpr [data-v=u0][aria-pressed=true]').count()==1)
      await num(g,'4'); await qui(g,'u1'); await g.locator('.vpb').tap(); await g.wait_for_timeout(80); ok(t+': si no tiene, pescas y pasa el turno','5c' in await mano(g) and 'pescar' in await uev(g) and await g.evaluate("SS.gm.g.turno")=='u0',[await mano(g),await uev(g)]); ok(t+': fuera de turno el botón espera',await bot(g)=='Espera tu turno')
      await num(g,'4'); await g.wait_for_timeout(40); ok(t+': fuera de turno no se elige',await g.locator('.vph [aria-pressed=true]').count()==0)
      await pon(g,[['7h','Kc'],['9h'],['Kh','2c']],['As','7d']); await num(g,'7'); await qui(g,'u0'); await g.locator('.vpb').tap(); await g.wait_for_timeout(80); ok(t+': pescar justo ese número: sigues','Sigues' in await ut(g) and 'pescaste un siete' in await uev(g),await uev(g))
      await pon(g,[['7h','Kc'],['7d'],['Kh','2c']],[]); await num(g,'7'); await qui(g,'u0'); await g.locator('.vpb').tap(); await g.wait_for_timeout(80); await qui(g,'u0'); await g.wait_for_timeout(50); ok(t+': con el mar vacío, quien se queda sin cartas ya no juega','ya no tiene cartas' in await g.inner_text('#toast') and 'sin cartas' in await g.inner_text('.vpr [data-v=u0]'),await g.inner_text('#toast'))
      # todo entra: seis personas, nombres largos y una mano enorme
      await g.evaluate("SS.players.forEach((p,i)=>p.name=['Maximiliano','Abuela Rosaura','Cristóbal','Valentina','Guadalupe','Sebastián José'][i])"); await abre(g,'pasa')
      if await g.locator('[data-a=gver]').count(): await g.locator('[data-a=gver]').tap()
      await g.wait_for_timeout(120); R='A 2 3 4 5 6 7 8 9 10 J Q K'.split(); await pon(g,[[r+s for r in R for s in ('hs' if r in '2345' else 'd')],['Ac'],['2c'],['3c'],['4c'],['5c']],['Kh'],0,[['Q'],['J','8'],[],['9'],[],[]]); m=await g.evaluate("(()=>{const o=[],r=e=>document.querySelector(e).getBoundingClientRect(),k=r('.kpanel');if(document.documentElement.scrollWidth>innerWidth)o.push('ancho');if(k.bottom>innerHeight+1)o.push('panel');if(document.querySelector('.kpanel').scrollHeight>k.height+1)o.push('el panel se desplaza '+document.querySelector('.kpanel').scrollHeight+' '+k.height);if(r('.vpm').height<(innerHeight<600?43:85))o.push('mar '+r('.vpm').height);if(r('.vpm').bottom>r('.uev').top+1||r('.uev').bottom>k.top+1)o.push('encimados');for(const e of document.querySelectorAll('.vph [data-c],.vpb')){const q=e.getBoundingClientRect();if(q.left<4||q.right>innerWidth-4||q.bottom>innerHeight)o.push('fuera '+(e.dataset.c||'botón'))}for(const e of document.querySelectorAll('.vph button')){const q=e.getBoundingClientRect();if(q.width<33||q.height<40)o.push('chica '+q.width+'x'+q.height)}return o})()"); ok(t+': entran seis personas, nombres largos y 17 cartas',not m,m); await g.screenshot(path=f'{O}{w}_lleno.png'); await g.context.close()
    # contra la app, tocando, con distintos rivales
    for riv in(1,2,5):
      g=await cel(); await g.evaluate("()=>{const f=window.setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,25),...c)}"); await abre(g,'app',riv); n=0
      for _ in range(1500):
        e=await g.evaluate("SS.gm.g.fin?'fin':SS.gm.g.turno==='uyo'?'yo':'app'")
        if e=='fin': break
        if e=='app': await g.wait_for_timeout(15); continue
        try:
          L=await g.evaluate("[...document.querySelectorAll('.vph button')].map(e=>e.dataset.v)"); Q=await g.evaluate("[...document.querySelectorAll('.vpr button:not(.out)')].map(e=>e.dataset.v)")
          if not L or not Q: await g.wait_for_timeout(15); continue
          await g.locator(f'.vph [data-v="{L[n%len(L)]}"]').tap(timeout=900)
          if riv>1: await g.locator(f'.vpr [data-v="{Q[n%len(Q)]}"]').tap(timeout=900)
          await g.locator('.vpb').tap(timeout=900); n+=1
        except Exception: pass
        await g.wait_for_timeout(10)
      ok(f'{riv} rivales: partida entera tocando ({n} pedidos)',e=='fin'); await g.wait_for_selector('.jfin'); x=await g.inner_text('.jfin'); ok('el final cuenta los grupos: suman 13','grupo' in x and await g.evaluate("Object.values(SS.gm.g.gr).flat().length")==13,x); await g.screenshot(path=f'{O}fin{riv}.png'); await g.locator('[data-a=gstart]').tap(); await g.wait_for_timeout(200); ok('otra partida empieza limpia',await g.evaluate("SS.scr")=='gmesa'); await g.context.close()
    # pasando el celular: se tapa entre turnos y la frase cuenta lo que pasó
    g=await cel(N=('Nico','Lola','Dante')); await abre(g,'pasa'); ok('se pide pasar el celular',await g.evaluate("SS.scr")=='gpasa'); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(100); await pon(g,[['7h','Kc'],['9h'],['Kh','2c']],['As','3d']); await num(g,'7'); I=await g.evaluate("SS.gm.g.orden"); await qui(g,I[1]); await g.locator('.vpb').tap(); await g.wait_for_timeout(200); ok('ve la carta que pescó antes de pasar','3d' in await mano(g)); await g.wait_for_selector('[data-a=gver]'); x=await g.inner_text('#app'); ok('al pasarlo no se ve ninguna carta ajena, y se cuenta la jugada','3' not in x and 'sietes' in x and await g.locator('.pc').count()==0,x); await g.screenshot(path=O+'pasa.png'); await g.context.close()
    # con movimiento: la jugada se ve paso a paso y el turno cambia al final
    g=await cel(mov='no-preference'); await abre(g,'app',2); await g.wait_for_timeout(1600); await pon(g,[['7h','7s','Kc','4d'],['7d','7c','9h'],['Kh','2c']],['As','Ah','5c']); await num(g,'7'); await qui(g,'u0'); await g.evaluate("__s.length=0"); await g.locator('.vpb').tap(); await g.wait_for_timeout(60); ok('mientras pregunta, la mesa sigue siendo tuya','Pediste sietes' in await ut(g),await ut(g)); q=await g.evaluate("AAN.queda()"); ok('la app espera a que termine',2500<q<4200,q); await g.wait_for_timeout(q+500); S=await g.evaluate("__s"); ok('suena la pregunta, la respuesta, cada carta y el grupo',S.count('pop')==1 and 'ok' in S and S.count('carta')==2 and S.count('corona')==1,S); ok('después sigues tú','Sigues' in await ut(g),await ut(g)); ok('no queda nada volando',await g.evaluate("document.querySelectorAll('#vuelo>*').length")==0)
    await num(g,'4'); await qui(g,'u1'); await g.evaluate("__s.length=0"); await g.locator('.vpb').tap(); await g.wait_for_timeout(1500); await g.screenshot(path=O+'anzuelo.png'); await g.reload(); await g.wait_for_timeout(400); ok('recargar a media pesca no pierde nada',await g.evaluate("SS.scr==='gmesa'&&SS.gm.g.man.uyo.length")==3); await g.context.close()
    # en sala: nadie recibe cartas ajenas, y todos ven lo mismo
    G=[]
    for i,n in enumerate(['Nico','Lola','Dante']):
      g=await cel(); G.append(g)
      if i==0: await g.evaluate("AA.pesca()"); await g.wait_for_timeout(80); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.fill('#rnm',n); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.evaluate("AA.runir()"); await g.fill('#rnm',n); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
    await G[0].wait_for_timeout(300); await G[0].locator('[data-a=rgo]').tap()
    for g in G: await g.wait_for_selector('.vph')
    fuga=0; n=0; foto=0
    for _ in range(900):
      if await G[0].evaluate("RS.d.fase==='fin'"): break
      for g in G:
        r=await g.evaluate("()=>{const b=RS.d.b;if(!b||RS.d.fase!=='juego')return null;const s=JSON.stringify(b),mias=new Set(b.mano||[]),e=b.ev,pub=new Set([...(e.q||[]),...(e.suerte?[e.c]:[])]);const C=(s.match(/\"(?:10|[2-9AJQK])[hsdc]\"/g)||[]).map(x=>x.slice(1,-1)).filter(c=>!mias.has(c)&&!pub.has(c)&&!(e.id===RS.d.yo&&e.c===c));return {f:C,t:b.turno===RS.d.yo&&!RS.sucio}}")
        if r and r['f']: fuga+=1
        if r and r['t']:
          if n<6: # las primeras, tocando la pantalla
            try:
              L=await g.evaluate("[...document.querySelectorAll('.vph button')].map(e=>e.dataset.v)"); Q=await g.evaluate("[...document.querySelectorAll('.vpr button:not(.out)')].map(e=>e.dataset.v)"); await g.locator(f'.vph [data-v="{L[n%len(L)]}"]').tap(timeout=900); await g.locator(f'.vpr [data-v="{Q[n%len(Q)]}"]').tap(timeout=900); await g.locator('.vpb').tap(timeout=900)
            except Exception: pass
          else: await g.evaluate("()=>{const b=RS.d.b,v=b.mano[Math.random()*b.mano.length|0].slice(0,-1),o=b.orden.filter(i=>i!==RS.d.yo&&b.cu[i]);TM({a:'pide',v,de:o[Math.random()*o.length|0]})}")
          n+=1
      await G[0].wait_for_timeout(20)
      if n==5 and not foto: foto=1; await G[1].screenshot(path=O+'sala.png')
    ok(f'sala: partida entera ({n} pedidos)',await G[0].evaluate("RS.d.fase")=='fin'); ok('sala: a nadie le llega una carta ajena',fuga==0,fuga); await G[0].wait_for_timeout(500); x=[await g.evaluate("JSON.stringify([RS.d.b.gr,RS.d.b.fin])") for g in G]; ok('sala: todos terminan igual',len(set(x))==1,x); await G[1].screenshot(path=O+'sala_fin.png')
    print('MAL',mal,'errores',er); await b.close()
  finally: Z.kill(); W.kill()
asyncio.run(main())
