# Sopa de letras: solitario con el dedo, reto del día, y sala con varios celulares. Deja láminas en pruebas/fotos/sop_*
import asyncio,subprocess,os,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/sop_'; URL='http://localhost:8265/'
SOBRA="(()=>{const o=[],W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('.jg *')){const r=e.getBoundingClientRect();if(!r.width||e.closest('svg')&&e.tagName!=='svg'||e.closest('.lfi,.rmu'))continue;if(r.right>W+1||r.left<-1||r.bottom>H+1)o.push(['fuera',e.className.baseVal||e.className||e.tagName,Math.round(r.right),Math.round(r.bottom)]);if(/^(B|SPAN|EM|SMALL|BUTTON|P|U|LI|I)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth&&!e.closest('.rjb'))o.push(['cortado',e.className||e.tagName,e.textContent.slice(0,30)])}const t=document.querySelector('.slg'),p=document.querySelector('.kpanel'),i=document.querySelector('.slt');if(innerHeight>480&&t&&p&&t.getBoundingClientRect().bottom>p.getBoundingClientRect().top+1)o.push(['el panel tapa la sopa']);if(innerHeight>480&&t&&i&&i.getBoundingClientRect().bottom>t.getBoundingClientRect().top+1)o.push(['encima de la sopa']);return o})()"
def fuentes():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["agua","nota","clac","tachan","bombilla","corcho","acierta","nop","redoble","tap"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);return f(...z)}}const rurl =',1)
  return a,open('app/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x); window.DD=D; function sigue() {",1)
PTO="(i)=>{const r=document.querySelector('.slg').getBoundingClientRect(),n=+getComputedStyle(document.querySelector('.slg')).getPropertyValue('--n'),z=r.width/n;return [r.left+(i%n+.5)*z,r.top+((i/n|0)+.5)*z,z]}"
async def main():
  a,ju=fuentes(); mal=[]; er=[]; srv=lambda:subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8799','SECRETO':'p'},stdout=-3); S=srv(); W=subprocess.Popen(['python3','-m','http.server','8265','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.9)
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce',sala=False,st=None):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300])); g.cdp=await c.new_cdp_session(g)
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8799";' if sala else '',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto(URL); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':30,'scr':'home','set':{'recu':False},**(st or {})}); await g.reload(); await g.wait_for_timeout(350); return g
    txt=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')",s)
    async def foto(g,k,mira=True):
      await g.wait_for_timeout(160); await g.screenshot(path=f'{O}{k}.png'); s=await g.evaluate(SOBRA) if mira else []; s and ok('entra bien: '+k,False,s[:6])
    # el dedo de verdad: eventos de pantalla táctil
    async def dedo(g,t,x=None,y=None): await g.cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if x is None else [{'x':x,'y':y}]})
    async def arrastra(g,i,f,suelta=True,torpe=0,pasos=7):
      A=await g.evaluate(PTO,i); B=await g.evaluate(PTO,f); await dedo(g,'touchStart',A[0],A[1])
      for k in range(1,pasos+1): d=torpe*A[2]*(1 if k%2 else -1)*(k<pasos); await dedo(g,'touchMove',A[0]+(B[0]-A[0])*k/pasos+d,A[1]+(B[1]-A[1])*k/pasos+d)
      if suelta: await dedo(g,'touchEnd')
      await g.wait_for_timeout(70)
    P=lambda g:g.evaluate("SS.gm.g.w.map((q,i)=>({i,x:q.x,a:q.a,z:q.z,h:SS.gm.g.h[i]}))")
    for w,h in((393,820),(320,568),(360,640),(412,915),(375,667)):
      for nv,nom in((3,'Difícil'),) if w!=393 else ((1,'Fácil'),(2,'Medio'),(3,'Difícil')):
        t=f'{w}x{h}_{nv}'; g=await cel(w,h); await g.click('.gamecard[data-a=sopa]'); s=await txt(g,'#app'); ok(t+': ajustes','Tema' in s and 'Se juega' not in s,s[:200]); await g.click(f'text={nom}'); await foto(g,t+'_0ajustes',False)
        await g.click('[data-a=sltem]'); await foto(g,t+'_0temas',False); await g.click('[data-a=slte][data-v=piratas]'); ok(t+': el tema queda elegido','Piratas' in await txt(g,'.slbt')); await g.click('.foot [data-a=gstart]'); await g.wait_for_timeout(200); await foto(g,t+'_1abre'); L=await P(g); n=await g.evaluate("SS.gm.g.n"); ok(t+': es del tema y del tamaño de su nivel',await txt(g,'.slt')=='Piratas' and n==[0,9,10,12][nv] and len(L)==[0,8,10,12][nv])
        q=L[0]; await arrastra(g,q['a'],q['z']); ok(t+': arrastrar encuentra la palabra',(await P(g))[0]['h']=='uyo' and await g.locator('.sll .ya').count()==1)
        q=L[1]; await arrastra(g,q['z'],q['a'],torpe=.28,pasos=12); ok(t+': también de la última a la primera, y con el pulso temblando',(await P(g))[1]['h']=='uyo')
        q=L[2]; [(await g.touchscreen.tap(*(await g.evaluate(PTO,i))[:2]),await g.wait_for_timeout(90)) for i in(q['a'],q['z'])] if False else None
        for i in(q['a'],q['z']): r=await g.evaluate(PTO,i); await g.touchscreen.tap(r[0],r[1]); await g.wait_for_timeout(90)
        ok(t+': tocar las dos puntas también sirve',(await P(g))[2]['h']=='uyo')
        k0=await g.evaluate("SS.gm.g.h.filter(x=>x).length"); await arrastra(g,0,min(n-1,3)); await g.wait_for_timeout(350); k1=await g.evaluate("SS.gm.g.h.filter(x=>x).length"); ok(t+': marcar otra cosa no cuenta',k1-k0<=1 and await txt(g,'.slt')=='Piratas'); await arrastra(g,q['a'],q['z']); ok(t+': repetir una avisa','Esa ya está encontrada' in await g.inner_text('#toast'))
        q=next(o for o in await P(g) if o['h'] is None); await arrastra(g,q['a'],q['z'],suelta=False); ok(t+': arriba se lee lo que va juntando',(await txt(g,'.slt')).replace('Í','I').replace('É','E').replace('Á','A').replace('Ó','O').replace('Ú','U')==await g.evaluate("t=>MO.U.mayus(t)",q['x']),await txt(g,'.slt')); await foto(g,t+'_2dedo'); await dedo(g,'touchEnd'); await g.wait_for_timeout(80)
        # pista
        await g.click('[data-a=slp]'); await g.wait_for_timeout(80); ok(t+': la pista marca dónde empieza',await g.locator('.slg i.pi').count()==1 and 'Quedan 2' in await txt(g,'[data-a=slp]')); await g.click('[data-a=slp]'); ok(t+': y no da otra hasta encontrarla',await g.evaluate("SS.gm.g.j.uyo.p")==1 and 'Primero busca' in await g.inner_text('#toast')); await foto(g,t+'_3pista'); pi=await g.evaluate("SS.gm.g.j.uyo.pi"); q=(await P(g))[pi]; await arrastra(g,q['a'],q['z']); ok(t+': al encontrarla se quita la marca',await g.locator('.slg i.pi').count()==0)
        await g.wait_for_timeout(1300); ok(t+': el reloj corre',await txt(g,'#sdt')!='0:00'); H=await g.evaluate("JSON.stringify(SS.gm.g.h)"); await g.reload(); await g.wait_for_timeout(500); ok(t+': al reabrir sigue donde iba',await g.evaluate("SS.scr")=='gmesa' and await g.evaluate("JSON.stringify(SS.gm.g.h)")==H)
        R=[o for o in await P(g) if o['h'] is None]
        for o in R: await arrastra(g,o['a'],o['z'])
        await foto(g,t+'_4lista'); ok(t+': completa','¡Completa!' in await txt(g,'.kpanel')); await g.wait_for_selector('.lfin'); await g.wait_for_timeout(200); await foto(g,t+'_5fin',False); x=await txt(g,'#app'); ok(t+': final','con 1 pista' in x and 'undefined' not in x and 'NaN' not in x,x[:200]); ok(t+': la capa del dedo ya no está',await g.evaluate("document.querySelector('.sld').hidden"))
    # me rindo; y salir a media sopa no deja nada tapando el inicio
    g=await cel(); await g.evaluate("AA.sopa();AA.gstart()"); await g.wait_for_timeout(150); await g.click('[data-a=lrin]'); await foto(g,'rinde',False); await g.click('[data-a=lrin2]'); await g.wait_for_timeout(200); ok('me rindo enseña dónde estaban','Aquí estaban' in await txt(g,'.kpanel') and await g.locator('.slg .falta').count()>0); await foto(g,'rendida'); await g.wait_for_selector('.lfin'); await foto(g,'rendida_fin',False)
    await g.evaluate("AA.home();AA.sopa();AA.gstart()"); await g.wait_for_timeout(150); await g.click('[data-a=gquit]'); await g.click('[data-a=gbye]'); await g.wait_for_timeout(150); ok('al salir no queda nada encima',await g.evaluate("document.querySelector('.sld').hidden&&document.elementFromPoint(196,400)!==document.querySelector('.sld')"))
    # el celular corta el dedo a medio trazo, no manda movimientos o no avisa que terminó: se juega igual
    for nom,inj in {'puntero cancelado al empezar':"addEventListener('pointerdown',o=>{const e=o.target;e.className==='sld'&&setTimeout(()=>e.dispatchEvent(new PointerEvent('pointercancel',{pointerId:o.pointerId,bubbles:true})),1)},true)",'sin pointermove':"addEventListener('pointermove',o=>o.stopImmediatePropagation(),true)",'sin puntero':"for(const k of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(k,o=>{if(o.target.className==='sld')o.stopImmediatePropagation()},true)"}.items():
      g=await cel(); await g.context.add_init_script(inj); await g.reload(); await g.wait_for_timeout(300); await g.evaluate("AA.sopa();AA.gstart()"); await g.wait_for_timeout(200); L=await P(g)
      for o in L[:3]: await arrastra(g,o['a'],o['z'],pasos=9)
      q=L[3]; A=await g.evaluate(PTO,q['a']); B=await g.evaluate(PTO,q['z'])
      for z in (A,B): await dedo(g,'touchStart',z[0],z[1]); await g.wait_for_timeout(20); await dedo(g,'touchEnd'); await g.wait_for_timeout(120)
      n=await g.evaluate("SS.gm.g.h.filter(x=>x).length"); ok(nom+': arrastra tres y toca las puntas de otra',n==4,n); await g.context.close()
    # un segundo dedo no estorba al que va marcando
    g=await cel(); await g.evaluate("AA.sopa();AA.gstart()"); await g.wait_for_timeout(200); q=(await P(g))[0]; A=await g.evaluate(PTO,q['a']); B=await g.evaluate(PTO,q['z']); C=await g.evaluate(PTO,(await g.evaluate("SS.gm.g.n"))**2-1); T=lambda t,*L: g.cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x[0],'y':x[1],'id':k} for k,x in L]})
    await T('touchStart',(1,A)); await T('touchStart',(1,A),(2,C)); await T('touchMove',(1,B),(2,C)); await T('touchEnd',(1,B)); await T('touchEnd'); await g.wait_for_timeout(200); n=await g.evaluate("SS.gm.g.h.filter(x=>x).length"); ok('con un segundo dedo apoyado también la encuentra',n==1,n); await g.context.close()
    # reto del día
    B=[]
    for z in range(2): g=await cel(); await g.evaluate("AA.sopa()"); await g.click('.ldia'); await g.wait_for_timeout(250); B.append(await g.evaluate("SS.gm.g.b"))
    ok('el reto es igual en los dos celulares',B[0]==B[1]); ok('el reto no tiene pistas',await g.locator('[data-a=slp]').count()==0); await foto(g,'dia'); L=await P(g)
    for o in L[:3]: await arrastra(g,o['a'],o['z'])
    await g.evaluate("AA.home();AA.close();AA.sopa()"); ok('a medias: se puede seguir','Seguir' in await txt(g,'.ldia')); await g.click('.ldia'); await g.wait_for_timeout(250); ok('sigue con lo que llevaba',await g.locator('.sll .ya').count()==3)
    for o in L[3:]: await arrastra(g,o['a'],o['z'])
    await g.wait_for_selector('.lfin'); await g.wait_for_timeout(300); x=await txt(g,'#app'); ok('reto completo: racha y Compartir','1 día seguido' in x and 'Compartir' in x,x[:300]); await foto(g,'dia_fin',False)
    await g.evaluate("window.__c=null;navigator.share=o=>{window.__c=o;return Promise.resolve()};navigator.canShare=()=>true"); await g.click('[data-a=lcom]'); await g.wait_for_function("window.__c"); x=await g.evaluate("[window.__c.text,(window.__c.files||[]).length]"); ok('comparte texto e imagen',x[1]==1 and 'Sopa de letras' in x[0] and 'undefined' not in x[0],x); print(x[0]); await g.evaluate("AA.home();AA.sopa()"); ok('en ajustes: completa','Completa en' in await txt(g,'#app')); await foto(g,'dia_hecho',False)
    CEN="[...document.querySelectorAll('.jg>:not(.kpanel):not(.rmu),.kpanel>*')].map(e=>{const r=e.getBoundingClientRect();return [e.className||e.tagName,Math.round(r.left+r.width/2-innerWidth/2)]}).filter(q=>Math.abs(q[1])>2)"
    for w,h in((768,1024),(1180,820),(820,1180),(844,390),(667,375)):
      g=await cel(w,h); await g.evaluate("AA.sopa();AA.gstart()"); await g.wait_for_timeout(200); d=await g.evaluate(CEN) if h>480 else []; ok(f'{w}: todo al centro' if h>480 else f'{w}: echado, el tablero a un lado y lo demás al otro',not d and (h>480 or await g.evaluate("(()=>{const a=document.querySelector('.slg').getBoundingClientRect(),b=document.querySelector('.kpanel').getBoundingClientRect();return a.right<b.left&&b.bottom<=innerHeight&&a.bottom<=innerHeight&&a.height>innerHeight*.8})()")),d); await foto(g,f'{w}x{h}_ancho'); o=(await P(g))[0]; await arrastra(g,o['a'],o['z']); ok(f'{w}: el dedo cae donde debe',(await P(g))[0]['h']=='uyo')
    # ---- sala
    N=['Nico','Valentina','Ramiro','Eva']; TAM=[(393,820),(360,640),(320,568),(412,915)]; G=[]
    for i,nm in enumerate(N):
      g=await cel(*TAM[i],sala=True,mov='no-preference' if i==0 else 'reduce')
      if i==0: await g.click('.gamecard[data-a=sopa]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await g.click('[data-a=sltem]'); await g.click('[data-a=slte][data-v=animales],[data-a=slte][data-v=selva]'); ok('elegir tema no borra mi nombre',await g.input_value('#rnm')==nm); await foto(g,'s0_crear',False); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
      G.append(g)
    A=G[0]; await A.wait_for_function("RS.d.jug.length===4"); await foto(A,'s1_espera',False); await A.click('[data-a=rset]') if await A.locator('[data-a=rset]').count() else None; await A.wait_for_timeout(200)
    if await A.locator('#sheet [data-a=sltem]').count(): await A.click('#sheet [data-a=sltem]'); await A.click('[data-a=slte][data-v=mar]'); await A.wait_for_timeout(300); ok('en la sala también se cambia el tema',await A.evaluate("RS.d.cfg.te")=='mar'); await foto(A,'s1_ajustes',False); await A.evaluate("AA.close()"); await A.wait_for_timeout(250); [await g.wait_for_function("RS.d.cfg.te==='mar'") for g in G]
    await A.click('[data-a=rgo]'); [await g.wait_for_function("RS.d.fase==='juego'") for g in G]; await A.wait_for_timeout(1500); await foto(A,'s2_mesa'); await foto(G[2],'s2_mesa320'); await foto(G[1],'s2_mesa360')
    ok('todos con la misma sopa',len({await g.evaluate("RS.d.b.b") for g in G})==1); ok('dónde están no viaja a los celulares',await A.evaluate("RS.d.b.w.every(q=>q.a===undefined)"))
    # se buscan aquí, como las buscaría alguien
    BUS="()=>{const v=RS.d.b,n=v.n,VA=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];return v.w.map(q=>{const w=MO.U.mayus(q.x);for(let i=0;i<n*n;i++)for(const [f,c] of VA){const y=i/n|0,x=i%n,l=w.length-1;if(y+f*l<0||y+f*l>=n||x+c*l<0||x+c*l>=n)continue;if([...w].every((t,j)=>v.b[(y+f*j)*n+x+c*j]===t))return [i,(y+f*l)*n+x+c*l]}})}"
    Z=await A.evaluate(BUS); await arrastra(G[1],*Z[0]); await A.wait_for_function("RS.d.b.w[0].q"); await A.wait_for_timeout(700); ok('la palabra es de quien la encontró, en todos los celulares',all([await g.evaluate("RS.d.b.w[0].q===RS.d.b.orden[1]") for g in G]) and '1 palabra' in await txt(A,'.sdl')); await foto(A,'s3_ajena')
    # uno arrastra mientras otro encuentra: el trazo sigue
    await arrastra(A,Z[1][0],Z[1][1],suelta=False,pasos=5); s=await txt(A,'.slt'); await arrastra(G[2],*Z[2]); await A.wait_for_function("RS.d.b.w[2].q"); await A.wait_for_timeout(250); ok('lo que encuentra otro no corta mi trazo',await txt(A,'.slt')==s and await A.locator('.slg i.to').count()>1,(s,await txt(A,'.slt'))); await foto(A,'s4_trazo'); await dedo(A,'touchEnd'); await A.wait_for_function("RS.d.b.w[1].q===RS.d.yo"); ok('y al soltar es mía',True)
    # dos a la vez por la misma: se la queda una sola persona
    await asyncio.gather(arrastra(A,*Z[3]),arrastra(G[1],*Z[3]),arrastra(G[3],*Z[3])); await A.wait_for_timeout(500); d=[await g.evaluate("RS.d.b.w[3].q") for g in G]; ok('tres por la misma palabra: una sola dueña',len(set(d))==1 and d[0] is not None,d)
    S.kill(); await A.wait_for_function("RS.st!=='on'"); S=srv(); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===4",timeout=20000) for g in G]; ok('tras un reinicio siguen las encontradas',await A.evaluate("RS.d.b.w.filter(q=>q.q).length")==4)
    await G[3].click('[data-a=lrin]'); await G[3].click('[data-a=lrin2]'); await G[3].wait_for_timeout(300); ok('rendirse: espera a los demás','Te rendiste' in await txt(G[3],'.kpanel')); await foto(G[3],'s5_rendido')
    for k in range(4,len(Z)-1): await arrastra(G[k%2],*Z[k]); await A.wait_for_function("k=>RS.d.b.w[k].q",arg=k)
    await foto(A,'s6_casi'); await foto(G[2],'s6_casi320'); await arrastra(A,*Z[-1]); [await g.wait_for_function("RS.d.b.fin") for g in G]; await A.wait_for_timeout(500); await foto(A,'s7_acabo'); [await g.wait_for_function("RS.d.fase==='fin'") for g in G]; await A.wait_for_timeout(1200); await foto(A,'s8_fin',False); x=await txt(A,'#app'); ok('final de la sala','Encontraste' in x and 'undefined' not in x and 'NaN' not in x,x[:400]); print(x[:260]); await A.evaluate("document.querySelector('.chi2').scrollIntoView({block:'end'})"); await foto(A,'s8_finb',False); await foto(G[2],'s8_fin320',False)
    s=await A.evaluate('[...new Set(__s)]'); ok('suena en cada momento',{'agua','nota','acierta','corcho','redoble'}<=set(s),s); await b.close()
  finally: S.kill(); W.kill()
  print('MAL',mal,'errores',er)
if __name__=="__main__": asyncio.run(main())
