# 8 locos con espejo y escalera: el ajuste, elegir varias cartas con el dedo, contra la app, entre varios con un celular y en sala. Láminas en pruebas/fotos/loc_*
import asyncio,subprocess,os,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/loc_'; URL='http://localhost:8278/'
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.__s=[];for(const k of["nota","acierta","ok","nop","bad","turno"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);return f(...z)}}const rurl =',1); mal=[]; er=[]
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8781','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8278','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.9)
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce',i=0):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8781";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript'))
      await g.goto(URL); await g.evaluate("i=>localStorage['tetoca.v1']=JSON.stringify({players:['Nico','Lola','Dante','Rosa'].map((n,k)=>({id:k+1,name:n,on:true,c:k})),nid:30,scr:'home',set:{recu:false,recno:1,rme:{n:['Ana','Beto','Caro'][i],c:i}}})",i); await g.reload(); await g.wait_for_timeout(350); return g
    ut=lambda g:g.evaluate("document.querySelector('.kpanel .ut').innerText.replace(/\\n/g,' | ')"); bo=lambda g:g.evaluate("document.querySelector('.kpanel .jbo').innerText"); to=lambda g,k:g.locator(f'.um [data-fl="{k}"]').tap(position={'x':9,'y':30}); el=lambda g:g.evaluate("[...document.querySelectorAll('.um .el')].map(e=>e.dataset.fl).join()"); op=lambda g:g.evaluate("[...document.querySelectorAll('.um .op')].map(e=>e.dataset.fl).join()"); uev=lambda g:g.inner_text('.uev')
    CABE="(()=>{const p=document.querySelector('.kpanel').getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('.um .pc,.kpanel .jbo,.kpanel .ut')){const r=e.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<p.top-1)o.push([e.className,Math.round(r.top-p.top),Math.round(r.right)])}return [o,document.documentElement.scrollHeight-innerHeight]})()"
    async def foto(g,k):
      await g.wait_for_timeout(170); await g.screenshot(path=f'{O}{k}.png'); m=await g.evaluate(CABE) if await g.locator('.um').count() else [[],0]; (m[0] or m[1]>1) and ok('entra bien: '+k,False,m)
    async def pon(g,mano,top,**o): # deja la partida justo en ese momento, con el turno de quien mira
      await g.evaluate("([m,t,o])=>{const x=SS.gm.g,id=SS.gm.app?'uyo':SS.gm.ve,R='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ').flatMap(r=>[...'hsdc'].map(s=>r+s));x.man[id]=m;x.pila=[t];x.palo=t.slice(-1);x.turno=id;x.pend=0;x.robo=null;x.fin=null;x.mazo=R.filter(c=>!m.includes(c)&&c!==t);for(const i of x.orden)if(i!==id)x.man[i]=x.mazo.splice(0,5);Object.assign(x,o);x.ev={n:x.ev.n+1,k:'pasa',id:x.orden.find(i=>i!==id)};SS.gm.nue=0;AA.gd('{}')}",[mano,top,o]); await g.wait_for_timeout(90)
    async def abre(g,ee,modo='app'):
      await g.evaluate("AA.home();AA.locos()"); await g.wait_for_timeout(80)
      await g.locator(f'[data-a=gs][data-k=modo][data-v=\'"{modo}"\']').tap(); await g.locator(f'[data-k=ee][data-v="{ee}"]').tap(); await g.wait_for_timeout(120)
    # el ajuste
    for w,h in ((393,820),(320,568)):
      g=await cel(w,h); await g.evaluate("AA.locos()"); await g.wait_for_timeout(200); ok(f'{w}: empieza apagado',await g.get_attribute('[data-k=ee][data-v="0"]','aria-pressed')=='true' and 'una carta por turno' in await g.inner_text('#app')); await g.locator('[data-k=ee][data-v="1"]').tap(); await g.wait_for_timeout(150); ok(f'{w}: se enciende y lo explica','varias cartas en un turno' in await g.inner_text('#app')); await g.locator('.mre').scroll_into_view_if_needed(); await foto(g,f'{w}_ajuste'); await g.reload(); await g.wait_for_timeout(300); ok(f'{w}: y se queda guardado',await g.get_attribute('[data-k=ee][data-v="1"]','aria-pressed')=='true')
      await g.locator('[data-a=ghow]').tap(); await g.wait_for_timeout(250); await g.locator('.how section',has_text='Tirar varias, opcional').scroll_into_view_if_needed(); await foto(g,f'{w}_ayuda'); await g.locator('.sh .btn').last.tap(); await g.context.close()
    ALTO='document.querySelector(".kpanel").getBoundingClientRect().top+"|"+document.querySelector(".um [data-fl=\'9c#1\']").getBoundingClientRect().top'
    for w,h in ((393,820),(360,640),(320,568)):
      t=str(w); g=await cel(w,h)
      # apagado: como siempre
      await abre(g,0); await g.evaluate("AA.gstart()"); await g.wait_for_timeout(150); await pon(g,['Ah','Ad','As','4h','5h','6h','9c'],'7h'); ok(t+': apagado, ninguna se ve doble',await g.locator('.um .ab').count()==0 and await g.locator('.um .si').count()==4); await to(g,'Ah#1'); await g.wait_for_timeout(80); ok(t+': y sale de un toque',await g.evaluate("SS.gm.g.pila.at(-1)")=='Ah')
      # encendido
      await abre(g,1); await g.evaluate("AA.gstart()"); await g.wait_for_timeout(150); await pon(g,['Ah','Ad','As','4h','5h','6h','7h','9c','Kc','2h'],'10h'); ok(t+': las que pueden salir con otras se ven dobles',await g.evaluate("[...document.querySelectorAll('.um .ab')].map(e=>e.dataset.fl).join()")=='Ah#1,4h#1,5h#1' and 'dobles' in await ut(g),await g.evaluate("[...document.querySelectorAll('.um .ab')].map(e=>e.dataset.fl).join()")); await foto(g,t+'_1turno'); Y=await g.evaluate(ALTO)
      await to(g,'Ah#1'); await g.wait_for_timeout(60); ok(t+': tocar el as lo levanta y muestra con cuáles sigue',await el(g)=='Ah#1' and await op(g)=='As#1,Ad#1' and 'ases' in await ut(g) and await bo(g)=='Tirar solo esta',[await el(g),await op(g),await ut(g)]); await foto(g,t+'_2una')
      await to(g,'Ad#1'); await g.wait_for_timeout(60); ok(t+': con otro, espejo de 2 y dice qué palo queda','Espejo de 2' in await ut(g) and 'diamantes' in await ut(g) and await bo(g)=='Tirar espejo de 2',await ut(g)); await to(g,'As#1'); await g.wait_for_timeout(60); ok(t+': el orden lo elige quien tira','espadas' in await ut(g) and await g.evaluate("[...document.querySelectorAll('.um .lon')].map(e=>e.closest('button').dataset.fl+e.textContent).sort().join()")=='Ad#12,Ah#11,As#13',await ut(g)); await foto(g,t+'_3espejo'); ok(t+': al elegir, las demás cartas no se mueven de su sitio',await g.evaluate(ALTO)==Y,[Y,await g.evaluate(ALTO)])
      await to(g,'Ad#1'); await g.wait_for_timeout(60); ok(t+': tocar una elegida la suelta con las de después',await el(g)=='Ah#1'); await to(g,'9c#1'); await g.wait_for_timeout(60); ok(t+': una que no va no cambia nada',await el(g)=='Ah#1' and 'no va' in await g.inner_text('#toast')); await to(g,'Ah#1'); await g.wait_for_timeout(60); ok(t+': y se puede soltar todo',await el(g)=='' and await bo(g)=='Robar una')
      await to(g,'4h#1'); await g.wait_for_timeout(60); ok(t+': la escalera muestra hasta dónde llega',await op(g)=='5h#1,6h#1,7h#1' and 'escalera' in await ut(g),[await op(g),await ut(g)]); await to(g,'5h#1'); await g.wait_for_timeout(60); ok(t+': tocar la segunda ya arma la de 3',await el(g)=='4h#1,5h#1,6h#1' and 'Del 4 al 6 de corazones' in await ut(g),[await el(g),await ut(g)]); await to(g,'7h#1'); await g.wait_for_timeout(60); ok(t+': y hasta el 7',await el(g)=='4h#1,5h#1,6h#1,7h#1'); await foto(g,t+'_4escalera')
      await to(g,'6h#1'); await g.wait_for_timeout(60); ok(t+': soltar la tercera deja solo la primera',await el(g)=='4h#1'); await to(g,'7h#1'); await g.wait_for_timeout(60); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(90); s=await g.evaluate("[SS.gm.g.pila.slice(-4).join(),SS.gm.g.man.uyo.length,SS.gm.g.turno!=='uyo']"); ok(t+': sale la escalera entera y pasa el turno',s==['4h,5h,6h,7h',6,True] and 'tiraste una escalera, del 4 al 7 de corazones' in (await uev(g)).replace('Tiraste','tiraste'),[s,await uev(g)]); await foto(g,t+'_5tirada')
      await pon(g,['Kh','Kd','4c'],'5h'); await to(g,'Kh#1'); await to(g,'Kd#1'); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(90); ok(t+': dos K no son castigo','espejo con 2 reyes. Ahora van diamantes' in await uev(g) and await g.evaluate("SS.gm.g.pend")==0,await uev(g))
      await pon(g,['Kh','Kd','4c'],'Qh',pend=2); ok(t+': con castigo encima no hay dobles',await g.locator('.um .ab').count()==0 and await g.locator('.um .si').count()==2); await to(g,'Kd#1'); await g.wait_for_timeout(80); ok(t+': y se responde con una sola',await g.evaluate("SS.gm.g.pend")==5)
      await pon(g,['8h','8d'],'5h'); await to(g,'8h#1'); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(200); ok(t+': un 8 solo pregunta el palo',await g.evaluate("document.querySelector('#sheet').dataset.k")=='gpalo'); await g.evaluate("AA.close()"); await g.wait_for_timeout(80); await to(g,'8d#1') if await el(g) else None; await g.wait_for_timeout(60); ok(t+': avisa que terminar en especial no gana','robas otra' in await ut(g),await ut(g)); await foto(g,t+'_6especial'); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(90); ok(t+': y roba otra',await g.evaluate("SS.gm.g.man.uyo.length")==1 and 'Terminó en especial: robas una' in await uev(g),await uev(g))
      await pon(g,['5d','5s'],'5h'); await to(g,'5s#1'); await to(g,'5d#1'); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(90); ok(t+': terminar con un espejo normal gana',await g.evaluate("SS.gm.g.fin&&SS.gm.g.fin.g.join()")=='uyo'); await g.wait_for_selector('.jfin',timeout=9000)
      # con dos barajas puede haber dos iguales, y una mano grande
      await abre(g,1); await g.evaluate("AA.gstart()"); await g.wait_for_timeout(150); await pon(g,['5h','5h','5c','5d','6h','7h','8h','9h','10h','Jh','Qh','Kh','Ah','2s','3s','4s','9c','9d'],'3h'); await to(g,'5h#1'); await to(g,'5h#2'); await g.wait_for_timeout(60); ok(t+': dos cartas idénticas también son espejo','Espejo de 2' in await ut(g),await ut(g)); await to(g,'5h#2'); await to(g,'Ah#1'); await g.wait_for_timeout(60); ok(t+': la escalera del 5 al as','Escalera de 10' in await ut(g) and 'al as de corazones' in await ut(g),await ut(g)); await foto(g,t+'_7larga'); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(100); ok(t+': y sale entera',await g.evaluate("SS.gm.g.man.uyo.length")==8); await g.context.close()
    # se elige algo y la app no lo pierde al recargar la pantalla, ni lo arrastra al turno siguiente
    g=await cel(); await abre(g,1,'pasa'); await g.evaluate("AA.gstart()"); await g.wait_for_timeout(150); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(150); await pon(g,['Ah','Ad','4c'],'5h'); await to(g,'Ah#1'); await to(g,'Ad#1'); await g.locator('[data-a=otira]').tap(); await g.wait_for_timeout(200); q=await g.evaluate("SS.gm.g.turno"); await g.wait_for_selector('[data-a=gver]',timeout=9000); x=await g.inner_text('#app'); ok('un celular: quien sigue lee lo que pasó antes de ver sus cartas','espejo con 2 ases. Ahora van diamantes.' in x,x[:200]); await foto(g,'pasa'); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(200); ok('y sus cartas salen sin nada elegido',await el(g)==''); await g.context.close()
    # partidas enteras contra la app
    g=await cel(); n=0; J="()=>{const m=SS.gm,g=m.g;if(g.fin)return 'fin';if(g.turno!=='uyo')return 'x';const c=MO.locos.combos(g,'uyo')[0];if(c)return JSON.stringify(c);const p=MO.locos.puede(g,'uyo')[0];return p||'roba'}"
    await abre(g,1)
    await g.evaluate("()=>{const f=window.setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,25),...c)}"); await g.evaluate("AA.gstart()")
    for _ in range(900):
      r=await g.evaluate(J)
      if r=='fin': break
      if r=='x': await g.wait_for_timeout(12); continue
      if r=='roba': await g.locator('.jbo').tap()
      elif r[0]=='[':
        L=json.loads(r); z={}; n+=1
        for c in (L if L[0][:-1]==L[1][:-1] else [L[0],L[-1]]): z[c]=z.get(c,0)+1; await to(g,f'{c}#{z[c]}')
        await g.locator('[data-a=otira]').tap()
      else:
        await to(g,r+'#1'); await g.wait_for_timeout(15)
        if await g.evaluate("document.querySelector('#sheet').dataset.k")=='gpalo': await g.locator('[data-a=gpalo]').first.tap()
        elif await g.locator('[data-a=otira]').count(): await g.locator('[data-a=otira]').tap()
      await g.wait_for_timeout(15)
      if await g.evaluate("document.querySelector('#sheet').dataset.k")=='gpalo': await g.locator('[data-a=gpalo]').first.tap()
    ok(f'una partida entera contra la app, con {n} jugadas de varias cartas',await g.evaluate("!!(SS.gm.g.fin||SS.scr==='gfin')")); await g.context.close()
    # sala: lo elige quien administra, lo ven todos, y cada uno ve salir las cartas
    G=[await cel(i=i) for i in range(3)]; A=G[0]; await A.evaluate("AA.locos()"); await A.wait_for_timeout(200); await A.locator('[data-a=modo][data-v=sala]').tap(); await A.wait_for_timeout(200); await A.locator('.foot [data-a=rcrear]').tap(); await A.wait_for_selector('.rlb'); c=await A.evaluate('RS.d.sala')
    for f in G[1:]: await f.locator('[data-a=runir]').tap(); await f.fill('#rcod',c); await f.locator('[data-f=rcod] .btn').tap(); await f.wait_for_selector('.rlb')
    await A.wait_for_function('RS.d.jug.length===3'); await A.locator('[data-a=rset]').first.tap(); await A.wait_for_timeout(250); await A.locator('#sheet [data-k=ee][data-v="1"]').tap(); await A.wait_for_timeout(300); await foto(A,'sala_ajuste'); await A.evaluate("AA.close()"); [await f.wait_for_function("RS.d.cfg.ee===1") for f in G]; ok('sala: todos ven que va con espejo y escalera',all(['espejo y escalera' in (await f.inner_text('#app')).lower() for f in G])); await foto(G[1],'sala_espera')
    await A.locator('[data-a=rgo]').tap(); [await f.wait_for_function("RS.d.fase==='juego'&&!!document.querySelector('.um button')") for f in G]; v=0
    for _ in range(260):
      if v>=3 or await A.evaluate("RS.d.fase!=='juego'"): break
      f=None
      for q in G:
        if await q.evaluate("RS.d.b&&RS.d.b.turno===RS.d.yo&&!RS.d.b.fin"): f=q
      if not f: await A.wait_for_timeout(40); continue
      await f.wait_for_timeout(60); ev=await f.evaluate("RS.d.b.ev.n"); ab=f.locator('.um .ab')
      if await ab.count():
        await ab.first.tap(position={'x':9,'y':30}); await f.wait_for_timeout(60); await f.locator('.um .op').last.tap(position={'x':9,'y':30}); await f.wait_for_timeout(80); LL=await el(f); await f.locator('[data-a=otira]').tap(); await f.wait_for_function("n=>RS.d.b.ev.n>n",arg=ev); [await q.wait_for_function("n=>RS.d.b.ev.n>n",arg=ev) for q in G]; e=[await q.evaluate("[RS.d.b.ev.m,RS.d.b.ev.L.length,RS.d.b.top]") for q in G]; v+=1; ok(f'sala: {e[0][0]} de {e[0][1]}, igual en los tres',e[0]==e[1]==e[2] and e[0][1]>1,[LL,e]); await foto(G[1],f'sala_{v}'); continue
      si=f.locator('.um .si')
      if await si.count(): await si.first.tap(position={'x':9,'y':30})
      else: await f.locator('.jbo').tap()
      await f.wait_for_timeout(80)
      if await f.evaluate("document.querySelector('#sheet').dataset.k")=='gpalo': await f.locator('[data-a=gpalo]').first.tap()
      try: await f.wait_for_function("n=>RS.d.b.ev.n>n||RS.d.fase!=='juego'",arg=ev,timeout=4000)
      except Exception: print('atascado',await f.evaluate("JSON.stringify([RS.d.b,document.querySelector('#toast').innerText,document.querySelector('.kpanel').innerText,document.querySelector('#sheet').dataset.k])")); raise
    ok('sala: salieron jugadas de varias cartas',v>0); [await f.context.close() for f in G]; await b.close()
  finally: Z.kill(); W.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
