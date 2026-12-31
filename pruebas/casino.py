# Casino: elegir, llevar, armar, dejar, la cuenta, contra la app, entre varios con un celular y en sala. Fotos en pruebas/fotos/cas_*
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/cas_'; URL='http://localhost:8283/'
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["nota","corona","arrebata","baja","sello","acierta","turno"]){const f=SND[k];SND[k]=(...a)=>{__s.push(k);return f(...a)}};const rurl =',1); u=open('app/juegos.js',encoding='utf-8').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1); mal=[]; er=[]
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8786','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8283','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  def sirve(t): return lambda r:r.fulfill(body=t,content_type='text/javascript')
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce',N=('Nico','Lola','Dante','Rosa')):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      for n,t in(('config.js','window.TT_SALAS="http://localhost:8786";'),('app.js',a),('juegos.js',u)): await g.route('**/'+n,sirve(t))
      await g.goto(URL); await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,k)=>({id:k+1,name:n,on:true,c:k})),nid:9,scr:'home',set:{recu:false}})",list(N)); await g.reload(); await g.wait_for_timeout(250); return g
    async def abre(g,modo='app',riv=1,meta=21,k=1):
      await g.evaluate("AA.home();AA.casino()"); await g.wait_for_timeout(80); await g.locator(f'[data-a=gs][data-k=modo][data-v=\'"{modo}"\']').tap()
      if modo=='app': await g.locator(f'[data-a=gs][data-k=riv][data-v="{riv}"]').tap()
      await g.locator(f'[data-k=p][data-v="{meta}"]').tap(); await g.locator(f'[data-k=k][data-v="{k}"]').tap(); await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(150)
    ut=lambda g:g.evaluate("document.querySelector('.kpanel .ut').innerText.replace(/\\n/g,' | ')"); uev=lambda g:g.inner_text('.uev'); mano=lambda g,c:g.locator(f'.cnh [data-v="{c}"]').tap(); suel=lambda g,c:g.locator(f'.cnm .cnc[data-v="{c}"]').tap(); mon=lambda g,i:g.locator(f'.cnm .cnb2[data-v="{i}"]').tap(); el=lambda g:g.evaluate("[...document.querySelectorAll('.cnm .el')].map(e=>e.dataset.v).sort().join()"); av=lambda g:g.inner_text('#toast')
    bot=lambda g:g.evaluate("[...document.querySelectorAll('.cnr .btn')].map(e=>(e.getAttribute('aria-disabled')==='true'?'-':'')+e.textContent).join('|')"); tap=lambda g,k:g.locator(f'.cnr [data-a={k}]').tap(force=True)
    # M: las manos en orden de la mesa; bu: [número, cartas, dueño (su lugar), doble]
    async def pon(g,M,me,bu=(),q=0,mz=8,ex=None):
      await g.evaluate("([M,me,bu,q,mz,ex])=>{const x=SS.gm.g,L=x.orden;x.me=me;x.bu=bu.map(([v,c,o,m],i)=>({i:i+1,v,c,o:o==null?null:L[o],m:m?1:0}));x.nb=bu.length;L.forEach((i,k)=>{x.man[i]=M[k]||[]});x.mazo=Array(mz).fill(0).map((_,i)=>['Kh','Kd','Ks','Kc','Qh','Qd','Qs','Qc'][i%8]);x.turno=L[q];x.fase='juego';x.cta=null;x.fin=null;Object.assign(x,ex||{});x.ev={n:x.ev.n+1,k:'abre',id:x.turno,r:x.r};SS.gm.ve=SS.gm.app?null:x.turno;SS.gm.fin=0;SS.scr='gmesa';AA.gsigue()}",[M,list(me),[list(q) for q in bu],q,mz,ex]); await g.wait_for_timeout(60)
    yo=lambda g:g.evaluate("SS.gm.g.orden.indexOf('uyo')")
    def manos(k,mia,*otras): L=[list(x) for x in otras]; L.insert(k,mia); return L
    for w,h in((393,820),(360,640),(320,568)):
      t=str(w); g=await cel(w,h); await abre(g); k=await yo(g); H=['8h','3c','Kd','4d']
      await pon(g,manos(k,H,['2c','4c','9d','8c']),['5h','3d','8d','Ks','6c'],[],k); ok(t+': tres botones siempre, apagados hasta elegir',await bot(g)=='-Llevar|-Armar|-Dejar',await bot(g))
      await tap(g,'caslleva'); await g.wait_for_timeout(50); ok(t+': sin elegir, avisa','tu mano' in await av(g) and await g.evaluate("SS.gm.g.ev.k")=='abre'); await suel(g,'5h'); await g.wait_for_timeout(40); ok(t+': tocar la mesa primero, avisa','tu mano' in await av(g) and await el(g)=='')
      P=await g.evaluate("JSON.stringify([...document.querySelectorAll('.cnm,.kpanel,.cnr .btn')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))"); await mano(g,'8h'); await g.wait_for_timeout(50); ok(t+': elige sola lo más que se puede llevar',await el(g)=='3d,5h,8d' and await bot(g)=='Llevar 4|-Armar|Dejar',[await el(g),await bot(g)]); ok(t+': nada se mueve al elegir',P==await g.evaluate("JSON.stringify([...document.querySelectorAll('.cnm,.kpanel,.cnr .btn')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))")); await g.screenshot(path=f'{O}{w}_elige.png')
      await suel(g,'3d'); await g.wait_for_timeout(50); ok(t+': si falta una para sumar, lo dice y se apaga','no suman' in await ut(g) and (await bot(g)).startswith('-Llevar'),[await ut(g),await bot(g)]); await tap(g,'caslleva'); await g.wait_for_timeout(40); ok(t+': y explica por qué','no suman' in await av(g),await av(g)); await suel(g,'5h'); await g.wait_for_timeout(50); ok(t+': puede llevarse menos',await bot(g)=='Llevar 2|-Armar|Dejar',await bot(g)); await mano(g,'8h'); await g.wait_for_timeout(40); ok(t+': tocarla de nuevo la suelta',await el(g)=='' and await bot(g)=='-Llevar|-Armar|-Dejar')
      await mano(g,'3c'); await g.wait_for_timeout(40); ok(t+': con el 3 se lleva el 3',await el(g)=='3d'); await suel(g,'3d'); await suel(g,'5h'); await g.wait_for_timeout(50); ok(t+': y puede armar 8',await bot(g)=='-Llevar|Armar 8|Dejar' and 'armar 8' in await ut(g),[await bot(g),await ut(g)]); await suel(g,'8d'); await g.wait_for_timeout(50); ok(t+': sumándole el 8 de la mesa',await bot(g)=='-Llevar|Armar 8|Dejar'); await tap(g,'casarma'); await g.wait_for_timeout(80); ok(t+': queda el montón con su número',await g.inner_text('.cnb2 strong')=='8' and await g.locator('.cnb2 i').count()==3 and 'armaste un montón de 8' in (await uev(g)).lower(),await uev(g)); await g.screenshot(path=f'{O}{w}_monton.png')
      await pon(g,manos(k,['8h','3c'],['2c']),['Ks'],[[8,['5h','3d'],k]],k); await mano(g,'3c'); await g.wait_for_timeout(40); ok(t+': con un montón propio no se puede dejar',(await bot(g)).endswith('-Dejar')); await tap(g,'casdeja'); await g.wait_for_timeout(40); ok(t+': y lo explica','montón' in await av(g),await av(g)); await mano(g,'8h'); await g.wait_for_timeout(40); await tap(g,'caslleva'); await g.wait_for_timeout(80); ok(t+': lo recoge',await g.evaluate("SS.gm.g.lle.uyo.length")==3 and await g.locator('.cnb2').count()==0)
      await pon(g,manos(k,['4h','4d','8c'],['2c']),['4s','Kc'],[],k); await mano(g,'4h'); await tap(g,'casarma'); await g.wait_for_timeout(200); ok(t+': si puede armar dos números, pregunta',await g.locator('.cnq button').count()==2); await g.screenshot(path=f'{O}{w}_numero.png'); await g.locator('.cnq [data-v="8"]').tap(); await g.wait_for_timeout(120); ok(t+': y arma el elegido',await g.evaluate("SS.gm.g.bu[0].v")==8)
      await pon(g,manos(k,['Kh','3c'],['2c']),['5h','3d'],[[8,['6s','2s'],1-k]],k); await mano(g,'Kh'); await g.wait_for_timeout(40); ok(t+': con un rey que no sirve, solo se deja',await bot(g)=='-Llevar|-Armar|Dejar' and 'no se lleva nada' in await ut(g),await ut(g)); await tap(g,'casdeja'); await g.wait_for_timeout(80); ok(t+': queda en la mesa',await g.locator('.cnc[data-v=Kh]').count()==1 and 'dejaste el rey' in (await uev(g)).lower(),await uev(g))
      # con el mazo acabado y otros con cartas, no promete más reparto. Y si sobró una carta en el mazo (alguien salió de la sala), el final lo cuenta bien
      await pon(g,manos(k,['8h'],['2c','3c']),['Ks'],[],k,0); await mano(g,'8h'); await tap(g,'casdeja'); await g.wait_for_timeout(60); ok(t+': sin mazo, ya no se reparte','falta contar' in await ut(g),await ut(g))
      await pon(g,manos(k,['8h'],['2c','3c']),['Ks'],[],k,8); await mano(g,'8h'); await tap(g,'casdeja'); await g.wait_for_timeout(60); ok(t+': con mazo, se reparte después','reparten más' in await ut(g),await ut(g))
      await pon(g,manos(k,['8h'],[]),['8d','Kc'],[],k,1); await mano(g,'8h'); await tap(g,'caslleva'); await g.wait_for_timeout(120); x=await ut(g); ok(t+': la carta que sobró del mazo también se cuenta','las 2 que quedaban' in x and 'en la mesa' not in x,x)
      # la última carta: cuenta, y los puntos cuadran con las reglas
      LL={'uyo':['As','2s','10d','9h','9d'],'u0':['Ah','4s','5s']}; await pon(g,manos(k,['8h'],[]),['8d','Kc'],[],k,0,{'lle':LL,'esc':{'uyo':1,'u0':0},'pt':{'uyo':3,'u0':4},'r':2}); await mano(g,'8h'); await tap(g,'caslleva'); await g.wait_for_timeout(120); x=await g.inner_text('.cnt'); ok(t+': sale la cuenta','Más cartas' in x and 'Ronda 2' in x and await g.evaluate("SS.gm.g.pt.uyo")==3+3+2+1+1+1 and await g.evaluate("SS.gm.g.pt.u0")==4+1,[x,await g.evaluate("SS.gm.g.cta")]); await g.screenshot(path=f'{O}{w}_cuenta.png'); ok(t+': la cuenta entra entera',await g.evaluate("(()=>{const c=document.querySelector('.cnt').getBoundingClientRect(),k=document.querySelector('.kpanel').getBoundingClientRect(),q=document.querySelector('.top').getBoundingClientRect();return c.bottom<=k.top+1&&c.top>=q.bottom-1&&k.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth})()")); await g.locator('.kpanel .btn').tap(); await g.wait_for_timeout(100); ok(t+': sigue la ronda 3 con los puntos',await g.evaluate("SS.gm.g.r")==3 and '14' not in await g.inner_text('.cnl') or 'de 21' in await g.inner_text('.cnl'),await g.inner_text('.cnl')); await g.context.close()
      # cuatro personas, nombres largos, mesa llena
      g=await cel(w,h,N=('Maximiliano','Abuela Rosaura','Cristóbal','Valentina')); await abre(g,'pasa'); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(120); I=await g.evaluate("SS.gm.g.orden"); await pon(g,[['8h','3c','Kd','8c'],['2d'],['5d'],['5c']],['5h','3d','Kc','10h','2c','4c','Ad','6d','Qd','Jd','7h','9s'],[[8,['6s','2s'],1],[9,['7s','2h','9c'],2,1]],0,12,{'esc':{str(i):n for i,n in zip(I,(1,2,0,3))},'pt':{str(i):n for i,n in zip(I,(14,20,3,18))}})
      m=await g.evaluate("(()=>{const o=[],r=e=>document.querySelector(e).getBoundingClientRect(),k=r('.kpanel'),z=r('.cnm');if(document.documentElement.scrollWidth>innerWidth)o.push('ancho');if(k.bottom>innerHeight+1)o.push('panel');if(document.querySelector('.kpanel').scrollHeight>k.height+1)o.push('se desplaza');if(r('.uev').bottom>k.top+1||z.bottom>r('.uev').top+1)o.push('encimados');for(const e of document.querySelectorAll('.cnm button')){const q=e.getBoundingClientRect();if(q.left<z.left+3||q.right>z.right-3||q.top<z.top+2||q.bottom>z.bottom-2)o.push('fuera '+e.dataset.v);if(q.width<30)o.push('chica '+q.width)}for(const e of document.querySelectorAll('.cnr .btn'))if(e.scrollWidth>e.clientWidth+1)o.push('botón');return o})()"); ok(t+': entran cuatro personas y 14 cosas en la mesa',not m,m); await g.screenshot(path=f'{O}{w}_lleno.png'); await g.context.close()
    # contra la app, tocando, partidas enteras
    for riv,meta,kk in((1,11,1),(3,1,1),(2,11,0)):
      g=await cel(); await g.evaluate("()=>{const f=window.setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,25),...c)}"); await abre(g,'app',riv,meta,kk); ok(f'{"con" if kk else "sin"} montones: {3 if kk else 2} botones',await g.locator('.cnr .btn').count()==(3 if kk else 2)); n=0; ar=0; L=0
      for _ in range(3000):
        e=await g.evaluate("SS.gm.g.fin?'fin':SS.gm.g.fase==='cuenta'?'cuenta':SS.gm.g.turno==='uyo'?'yo':'app'")
        if e=='fin': break
        if e=='app': await g.wait_for_timeout(12); continue
        try:
          if e=='cuenta': await g.locator('.kpanel .btn').tap(timeout=900); L+=1; continue
          M=await g.evaluate("[...document.querySelectorAll('.cnh button')].map(e=>e.dataset.v)")
          if not M: await g.wait_for_timeout(12); continue
          # si se puede armar algo sencillo, a veces lo arma
          z=await g.evaluate("()=>{const G=SS.gm.g,C=MO.U.cas,M=G.man.uyo;for(const c of M)for(const m of G.me)if(G.k&&C.arma(G,'uyo',M,{c,m:[m],b:[]}).length)return [c,m];return null}")
          if z and n%3==0:
            await mano(g,z[0]); E=(await el(g)).split(',')
            for q in E:
              if q: await g.locator(f'.cnm button[data-v="{q}"]').tap(timeout=900)
            await suel(g,z[1]); await tap(g,'casarma')
            if await g.locator('.cnq button').count(): await g.locator('.cnq button').first.tap()
            ar+=1
          else:
            for c in M:
              await mano(g,c); B=(await bot(g)).split('|')
              if not B[0].startswith('-'): await tap(g,'caslleva'); break
            else:
              if not B[-1].startswith('-'): await tap(g,'casdeja')
          n+=1
        except Exception: pass
        await g.wait_for_timeout(8)
      ok(f'{riv} rivales a {meta}: partida entera tocando ({n} jugadas, {ar} montones, {L} cuentas)',e=='fin' and (ar==0 or kk>0),e); await g.wait_for_selector('.jfin'); await g.screenshot(path=f'{O}fin{riv}.png'); x=await g.inner_text('.jfin'); ok('el final dice los puntos','punto' in x,x); await g.locator('[data-a=gstart]').tap(); await g.wait_for_timeout(200); ok('otra partida empieza en cero',await g.evaluate("SS.scr==='gmesa'&&Object.values(SS.gm.g.pt).every(p=>!p)")); await g.context.close()
    # pasando el celular: entre turnos se tapa, y la cuenta la ven todos
    g=await cel(N=('Nico','Lola')); await abre(g,'pasa'); ok('se pide pasar el celular',await g.evaluate("SS.scr")=='gpasa'); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(100); await pon(g,[['8h'],['2c']],['8d','Kc'],[],0,0); await mano(g,'8h'); await tap(g,'caslleva'); await g.wait_for_selector('[data-a=gver]'); ok('al pasarlo no se ve ninguna mano',await g.locator('.pc').count()==0); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(80); await mano(g,'2c'); await tap(g,'casdeja'); await g.wait_for_timeout(900); ok('la cuenta se queda para verla entre todos',await g.locator('.cnt').count()==1 and await g.evaluate("SS.scr")=='gmesa'); await g.context.close()
    # con movimiento: el turno cambia al final, los sonidos caen con cada carta, y recargar no pierde nada
    g=await cel(mov='no-preference'); await abre(g); await g.wait_for_timeout(1700); k=await yo(g); await pon(g,manos(k,['8h','3c'],['2c','9c']),['5h','3d','8d'],[],k); await mano(g,'8h'); await g.evaluate("__s.length=0"); await tap(g,'caslleva'); await g.wait_for_timeout(60); ok('mientras se las lleva, lo dice','Te llevas 4' in await ut(g),await ut(g)); q=await g.evaluate("AAN.queda()"); ok('la app espera a que termine',1500<q<3200,q); await g.wait_for_timeout(500); await g.screenshot(path=O+'lleva.png'); await g.wait_for_timeout(q); s=await g.evaluate("__s"); ok('suena cada carta y la barrida',s.count('nota')>=3 and s.count('corona')==1,s); ok('barrida anotada',await g.evaluate("SS.gm.g.esc.uyo")==1); await g.wait_for_timeout(2500); ok('no queda nada volando',await g.evaluate("document.querySelectorAll('#vuelo>*').length")==0); await g.reload(); await g.wait_for_timeout(300); ok('recargar no pierde nada',await g.evaluate("SS.scr==='gmesa'&&SS.gm.g.lle.uyo.length")==4); await g.context.close()
    # en sala
    G=[]
    for i,n in enumerate(['Nico','Lola','Dante']):
      g=await cel(); G.append(g)
      if i==0: await g.evaluate("AA.casino()"); await g.wait_for_timeout(80); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.fill('#rnm',n); await g.locator('[data-k=p][data-v="1"]').tap(); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.evaluate("AA.runir()"); await g.fill('#rnm',n); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
    await G[0].wait_for_timeout(300); await G[0].locator('[data-a=rgo]').tap()
    for g in G: await g.wait_for_selector('.cnh')
    fuga=0; n=0; cu=0
    for _ in range(900):
      f=await G[0].evaluate("RS.d.fase")
      if f=='fin': break
      if await G[1].locator('.cnt').count() and not cu: cu=1; await G[1].screenshot(path=O+'sala_cuenta.png')
      for g in G:
        r=await g.evaluate("()=>{const b=RS.d.b;if(!b||RS.d.fase!=='juego'||b.fase!=='juego')return null;const s=JSON.stringify(b),e=b.ev,vis=new Set([...(b.mano||[]),...b.me,...b.bu.flatMap(q=>q.c),e.c,...(e.m||[]),...(e.b||[]).flatMap(q=>q.c)]);const C=(s.match(/\"(?:10|[2-9AJQK])[hsdc]\"/g)||[]).map(x=>x.slice(1,-1)).filter(c=>!vis.has(c));return {f:C,t:b.turno===RS.d.yo&&!RS.sucio}}")
        if r and r['f']: fuga+=1
        if r and r['t']:
          try:
            for c in await g.evaluate("[...document.querySelectorAll('.cnh button')].map(e=>e.dataset.v)"):
              await mano(g,c); B=(await bot(g)).split('|')
              if not B[0].startswith('-'): await tap(g,'caslleva'); n+=1; break
            else: await tap(g,'casdeja'); n+=1
          except Exception: pass
      await G[0].wait_for_timeout(15)
      if n==9: await G[1].screenshot(path=O+'sala.png')
    ok(f'sala: una ronda entera tocando ({n} jugadas)',await G[0].evaluate("RS.d.fase")=='fin' and n>=48,n); ok('sala: a nadie le llega una carta ajena',fuga==0,fuga); ok('sala: la cuenta se ve antes del final',cu==1); await G[0].wait_for_timeout(400); x=[await g.evaluate("JSON.stringify([RS.d.b.pt,RS.d.b.fin])") for g in G]; ok('sala: todos terminan igual',len(set(x))==1,x)
    print('MAL',mal,'errores',er); await b.close()
  finally: Z.kill(); W.kill()
asyncio.run(main())
