# El seguro del Blackjack: contra la app, entre varios con un celular y en una sala. Se arma el mazo para que la casa muestre un as, con y sin blackjack
import asyncio,subprocess,sys,json,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
O='pruebas/fotos/bj_'
def js():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.SNDX=SND;window.__s=[];for(const k of["fichas","pieza","drama","desliza","misterio","caja","bad"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);f(...z)}}const rurl =',1)
  j=open('app/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x); function sigue() {",1).replace('ids = ap ? ["uyo"','ids = window.__m=ap ? ["uyo"',1); return a,j
# reparte en este orden: dos cartas a cada uno y dos a la casa
MAZO="(L)=>{const g=SS.gm.g;g.mazo=[...Array(90).fill('5c'),...[...L].reverse()]}"
SOBRA="(()=>{const o=[],W=innerWidth;for(const e of document.querySelectorAll('.ktab *')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;if(r.right>W+1||r.left<-1)o.push(['fuera',e.className||e.tagName]);if(/^(B|SPAN|P|BUTTON)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.closest('.jhm,.rjb')&&getComputedStyle(e).textOverflow!=='ellipsis')o.push(['corta',e.textContent.slice(0,30)])}const k=document.querySelector('.kpanel').getBoundingClientRect(),f=document.querySelector('.jbj').getBoundingClientRect();if(document.documentElement.scrollWidth>W)o.push('ancho');if(k.bottom>innerHeight+1&&k.top<innerHeight-40)0;return o.slice(0,6)})()"
async def main():
  a,ju=js(); W=subprocess.Popen(['python3','-m','http.server','8241','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.7); er=[]; mal=[]; U='http://localhost:8241/'; H={}
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w,h,modo,n,mov='reduce',fes=''):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(7000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript')); await g.goto(U+'config.js')
      N=['Lola','Nico','Cristóbal','Eva','Maximiliano','Ana','Tito']; await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':9,'players':[{'id':i+1,'name':x,'on':i<n,'c':i} for i,x in enumerate(N)],'scr':'home','set':{'gset':{'bj':{'modo':modo,'niv':2,'riv':n if modo=='app' else 1}}}}); await g.goto(U+fes); await g.wait_for_timeout(300); await g.evaluate("AA.bj()"); await g.wait_for_timeout(150); await g.locator('.foot [data-a=gstart]').click(); await g.wait_for_timeout(200); return g
    T=lambda g,x:g.evaluate("x=>TM(x)",x); G=lambda g,x:g.evaluate('SS.gm.g.'+x); txt=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')",s)
    async def foto(g,k):
      await g.wait_for_timeout(250); f=f'{O}{k}.png'; await g.screenshot(path=f); s=await g.evaluate(SOBRA); s and ok('entra bien '+k,False,s); return f
    async def espera(g,q): await g.wait_for_function(q,timeout=12000)
    # contra la app
    g=await cel(393,820,'app',0); ok('la línea del tapete está siempre, apagada','paga 2 a 1' in await txt(g,'.jsg') and not await g.evaluate("document.querySelector('.jsg').classList.contains('on')")); await g.evaluate(MAZO,['10h','9d','Ac','Kd']); await T(g,{'a':'apuesta','n':100}); await espera(g,"SS.gm.g.fase==='seguro'"); H['pregunta']=await foto(g,'1_pregunta'); ok('pregunta con su precio y lo que pasa','¿Pagas el seguro?' in await txt(g,'.kpanel') and 'Cuesta 50' in await txt(g,'.kpanel'),await txt(g,'.kpanel')); ok('solo dos botones: Sí y No',await txt(g,'.kpanel button')=='Sí, 50 | No',await txt(g,'.kpanel button')); ok('la carta tapada no se delata',not await g.evaluate("document.querySelector('.jbj').innerText.includes('Blackjack')") and '+ ?' in await txt(g,'.jbj p'))
    await g.locator('.kpanel button').first.click(); await g.wait_for_timeout(200); H['mira']=await foto(g,'2_mira'); ok('la casa mira','mira su carta' in await txt(g,'.kpanel') and 'Tu seguro: 50' in await txt(g,'.kpanel'),await txt(g,'.kpanel')); await espera(g,"SS.gm.g.fase==='pago'"); H['a_mano']=await foto(g,'3_a_mano'); t=await txt(g,'.kpanel'); ok('con blackjack de la casa: quedas a mano','Quedas a mano' in t and 'te pagó 100' in t and await G(g,'fi.uyo')==500,t); await g.context.close()
    g=await cel(393,820,'app',0); await g.evaluate(MAZO,['10h','9d','Ac','8d']); await T(g,{'a':'apuesta','n':100}); await espera(g,"SS.gm.g.fase==='seguro'"); await g.locator('.kpanel button').first.click(); await espera(g,"SS.gm.g.fase==='juego'"); H['sigue']=await foto(g,'4_sigue'); ok('sin blackjack: lo dice, se pierde el seguro y se juega','no tiene blackjack' in await txt(g,'.uev') and await txt(g,'.kpanel button')=='Pedir | Plantarme | Doblar | Separar' and await G(g,'fi.uyo')==350,(await txt(g,'.uev'),await G(g,'fi.uyo'))); await T(g,{'a':'plantar'}); await espera(g,"SS.gm.g.fase==='pago'"); ok('el resultado cuenta el seguro perdido','Pierdes 50' in await txt(g,'.kpanel'),await txt(g,'.kpanel')); await g.context.close()
    g=await cel(393,820,'app',0); await g.evaluate(MAZO,['Ah','Kh','As','8d']); await T(g,{'a':'apuesta','n':40}); await espera(g,"SS.gm.g.fase==='seguro'"); H['bj_propio']=await foto(g,'5_bj_propio'); ok('con blackjack propio lo explica distinto','Con él ganas 40 pase lo que pase' in await txt(g,'.kpanel'),await txt(g,'.kpanel')); await g.locator('.kpanel button').nth(1).click(); await espera(g,"SS.gm.g.fase==='pago'"); ok('y sin seguro cobra 3 a 2','¡Ganas 60!' in await txt(g,'.kpanel'),await txt(g,'.kpanel')); await g.context.close()
    g=await cel(393,820,'app',0); await g.evaluate("SS.gm.g.fi.uyo=30"); await g.evaluate(MAZO,['10h','9d','Ac','8d']); await T(g,{'a':'apuesta','n':30}); await espera(g,"SS.gm.g.fase==='juego'"); ok('sin fichas para pagarlo, no pregunta y sigue',await G(g,'se')=={}); await g.context.close()
    # guardar a media pregunta y volver a abrir
    g=await cel(393,820,'app',2); n=await g.evaluate("SS.gm.g.orden.length"); await g.evaluate(MAZO,['10h','9d']*n+['Ac','8d']); await T(g,{'a':'apuesta','n':20}); await espera(g,"SS.gm.g.fase==='seguro'"); await g.reload(); await g.wait_for_timeout(500); ok('cerrar y abrir a media pregunta: sigue ahí','¿Pagas el seguro?' in await txt(g,'.kpanel')); await espera(g,"Object.keys(SS.gm.g.se).length===2"); H['rivales']=await foto(g,'6_rivales'); await g.locator('.kpanel button').nth(1).click(); await espera(g,"SS.gm.g.fase==='juego'"); ok('los rivales deciden solos y la mesa sigue',True); await g.context.close()
    # varios con un celular, en los tamaños difíciles
    for w,h,n in((393,820,3),(320,568,2),(320,568,6),(360,640,4),(768,1024,7)):
      g=await cel(w,h,'pasa',n); k=await g.evaluate("SS.gm.g.orden.length"); await g.evaluate(MAZO,['10h','9d']*k+['Ac','Kd'])
      for i in range(k): await T(g,{'a':'apuesta','n':100})
      await espera(g,"SS.gm.g.fase==='seguro'"); H[f'{w}_{n}']=await foto(g,f'7_{w}_{n}'); q=[]
      for i in range(k): q.append(await txt(g,'.kpanel .ut b')); await g.locator('.kpanel button').nth(i%2).click(); await g.wait_for_timeout(120)
      ok(f'{w}, {n} personas: pregunta a cada una por su nombre',len(set(q))==k and all('¿pagas seguro?' in x for x in q),q); H[f'{w}_{n}m']=await foto(g,f'8_{w}_{n}_mira'); ok(f'{w}: el escudo marca a quien pagó',await g.locator('.jse').count()==(k+1)//2,await g.locator('.jse').count()); await espera(g,"SS.gm.g.fase==='pago'"); H[f'{w}_{n}p']=await foto(g,f'9_{w}_{n}_pago'); f=await G(g,'fi'); ok(f'{w}: cada quien con lo suyo',list(f.values())==[500 if i%2==0 else 400 for i in range(k)],f); await g.context.close()
    # ayuda
    g=await cel(393,820,'app',1); await g.evaluate("AA.ghow()"); await g.wait_for_timeout(300); ok('Cómo se juega lo explica','quedas a mano' in await txt(g,'.how') and await g.evaluate("[...document.querySelectorAll('.how section')].find(s=>s.innerText.includes('El seguro')).querySelector('svg').getBoundingClientRect().width>40")); await g.evaluate("[...document.querySelectorAll('.how section')].find(s=>s.innerText.includes('El seguro')).scrollIntoView({block:'center'})"); H['ayuda']=await foto(g,'a_ayuda'); await g.context.close()
    # con animaciones: nada queda pegado y suena lo suyo
    for c1,q in(('Kd','pago'),('8d','juego')):
      g=await cel(393,820,'app',0,'no-preference'); await g.evaluate(MAZO,['10h','9d','Ac',c1]); await T(g,{'a':'apuesta','n':100}); await espera(g,"SS.gm.g.fase==='seguro'"); await g.wait_for_timeout(900); await g.evaluate("__s.length=0"); await g.locator('.kpanel button').first.click(); await espera(g,f"SS.gm.g.fase!=='seguro'&&SS.gm.g.fase!=='mira'"); F=[]
      for i in range(8): await g.screenshot(path='/tmp/x.png'); F.append(Image.open('/tmp/x.png').convert('RGB').resize((393,820)).crop((0,60,393,430))); await g.wait_for_timeout(60)
      k=Image.new('RGB',(393*4+30,750),'#777'); [k.paste(f,((i%4)*403,i//4*380)) for i,f in enumerate(F)]; k.save(f'{O}b_anima_{q}.png'); await espera(g,f"SS.gm.g.fase==='{q}'"); await g.wait_for_timeout(1500); s=await g.evaluate('__s'); ok(f'con movimiento, termina en {q}, con sus sonidos y sin nada pegado','fichas' in s and 'desliza' in s and await g.evaluate("document.querySelectorAll('body>.vue,.vuela').length")==0,s); await g.context.close()
    # en una sala: dos celulares con esta versión y uno con la anterior, que no conoce el seguro. Nadie se queda esperando para siempre
    import shutil; shutil.rmtree('/tmp/srvbj',ignore_errors=True); shutil.copytree('servidor','/tmp/srvbj',symlinks=True); s=open('/tmp/srvbj/motores.js',encoding='utf-8').read(); q='reparte(g, az) { if (g.mazo.length < 80)'; assert s.count(q)==1; s=s.replace(q,'reparte(g, az) { if (require("fs").existsSync("/tmp/truco.json")) g.mazo = [...Array(90).fill("5c"), ...JSON.parse(require("fs").readFileSync("/tmp/truco.json", "utf8")).reverse()]; if (g.mazo.length < 80)'); open('/tmp/srvbj/motores.js','w',encoding='utf-8').write(s)
    subprocess.run('rm -rf /tmp/viejabj && mkdir /tmp/viejabj && git archive 6bee990 app | tar x -C /tmp/viejabj --strip-components=1',shell=True,check=True); V=subprocess.Popen(['python3','-m','http.server','8242','-d','/tmp/viejabj'],stdout=-3,stderr=-3); R=subprocess.Popen(['node','server.js'],cwd='/tmp/srvbj',env={**os.environ,'PORT':'8796','SECRETO':'p'},stdout=-3); await asyncio.sleep(1)
    try:
      va=open('/tmp/viejabj/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;const rurl =',1); vj=open('/tmp/viejabj/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x); function sigue() {",1); P=[]; cod=None
      for i,nm in enumerate(['Nico','Valentina','Ramiro']):
        c=await b.new_context(viewport={'width':393,'height':820} if i!=1 else {'width':320,'height':568},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e,i=i:er.append(f'sala {i}: '+str(e)[:300])); A1,J1=(va,vj) if i==2 else (a,ju)
        await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8796";',content_type='text/javascript')); await g.route('**/app.js',(lambda x:lambda r:r.fulfill(body=x,content_type='text/javascript'))(A1)); await g.route('**/juegos.js',(lambda x:lambda r:r.fulfill(body=x,content_type='text/javascript'))(J1)); await g.goto('http://localhost:8242' if i==2 else U)
        if i==0: await g.click('.gamecard[data-a=bj]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
        P.append(g)
      X,Y,Z=P; await X.wait_for_function("RS.d.jug.length===3"); await X.wait_for_timeout(2700); await X.click('[data-a=rgo]'); await X.wait_for_function("RS.d.fase==='juego'")
      async def ronda(casa,si): # si: lo que contestan los dos con la versión nueva
        json.dump(['10h','9d']*3+casa,open('/tmp/truco.json','w'))
        for g in P: await g.wait_for_function("RS.d.b.fase==='apuesta'"); await T(g,{'a':'apuesta','n':100}); await g.wait_for_function("RS.d.b.fase!=='apuesta'||RS.d.b.ap[RS.d.yo]")
        for g in P: await g.wait_for_function("RS.d.b.fase==='seguro'")
      await ronda(['Ac','Kd'],1); await X.wait_for_timeout(500); t=await txt(X,'.kpanel'); ok('sala: pregunta a todos a la vez y con reloj','¿Pagas el seguro?' in t and await X.locator('#rb').count()==1 and 20000<await X.evaluate("RS.d.resta")<=25000,(t,await X.evaluate("RS.d.resta"))); ok('sala: la tapada no viaja a nadie',all([len(await g.evaluate("RS.d.b.casa"))==1 and 'Kd' not in await g.evaluate("JSON.stringify(RS.d)") for g in P])); H['sala_pide']=await foto(X,'c_sala_pide'); r0=await X.evaluate("RS.d.resta")
      await X.locator('.kpanel button').first.click(); await X.wait_for_function("RS.d.b.se[RS.d.yo]===50"); H['sala_espera']=await foto(X,'d_sala_espera'); ok('sala: quien ya contestó ve a quiénes espera','Pagaste seguro: 50' in await txt(X,'.kpanel') and 'Valentina y Ramiro' in await txt(X,'.kpanel'),await txt(X,'.kpanel')); ok('sala: el reloj no vuelve a empezar',await X.evaluate("RS.d.resta")<r0); H['sala_chica']=await foto(Y,'e_sala_chica'); await Y.locator('.kpanel button').nth(1).click(); await Y.wait_for_timeout(500); await Z.wait_for_timeout(200); await Z.screenshot(path=O+'f_sala_vieja.png'); H['sala_vieja']=O+'f_sala_vieja.png'
      ok('sala: la versión anterior no se rompe',not [e for e in er if 'sala 2' in e],er); await X.wait_for_function("RS.d.b.fase==='pago'",timeout=40000); F=await X.evaluate("[RS.d.b.fi,RS.d.b.ult,RS.d.jug.map(q=>[q.n,q.id])]"); I=dict(F[2]); ok('sala: si alguien no contesta, va sin seguro y la mesa sigue; cada quien con lo suyo',[F[0][I[n]] for n in('Nico','Valentina','Ramiro')]==[500,400,400],F); H['sala_pago']=await foto(X,'g_sala_pago')
      await T(X,{'a':'seguir'}); await ronda(['Ac','8d'],1)
      for g in P: await T(g,{'a':'seguro','s':True})
      await X.wait_for_function("RS.d.b.fase==='juego'"); ok('sala: todos contestan y sigue de inmediato',await X.evaluate("RS.d.b.turno")==I['Nico']); ok('sala: a quien juega la versión anterior también le toca',True)
      for g in P: await g.wait_for_function("RS.d.b.turno===RS.d.yo"); await T(g,{'a':'plantar'})
      await X.wait_for_function("RS.d.b.fase==='pago'"); ok('sala: el seguro perdido se descuenta',await X.evaluate("Object.values(RS.d.b.ult)")==[-50]*3,await X.evaluate("RS.d.b.ult"))
      # se cae el servidor a media pregunta y vuelve
      await T(X,{'a':'seguir'}); await ronda(['Ac','Kd'],1); await T(X,{'a':'seguro','s':True}); await X.wait_for_timeout(400); R.kill(); await X.wait_for_function("RS.st!=='on'"); R=subprocess.Popen(['node','server.js'],cwd='/tmp/srvbj',env={**os.environ,'PORT':'8796','SECRETO':'p'},stdout=-3)
      for g in P: await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===3",timeout=20000)
      ok('sala: reinicio a media pregunta, nadie la pierde',await X.evaluate("RS.d.b.fase==='seguro'&&RS.d.b.se[RS.d.yo]===50"))
      for g in (Y,Z): await T(g,{'a':'seguro','s':False})
      await X.wait_for_function("RS.d.b.fase==='pago'"); ok('y termina bien',True)
    finally: V.kill(); R.kill()
    await b.close()
  finally: W.kill()
  L=[Image.open(f).convert('RGB') for f in H.values()]; L=[i.resize((i.width*400//i.height,400)) for i in L]; X=[[]]; x=0
  for i in L:
    if x+i.width>1700: X.append([]); x=0
    X[-1].append((x,i)); x+=i.width+8
  k=Image.new('RGB',(1700,408*len(X)),'#777'); [k.paste(i,(x,r*408)) for r,l in enumerate(X) for x,i in l]; k.save(O+'todo.png')
  print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
