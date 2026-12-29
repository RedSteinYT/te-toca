# Tres celulares en una sala, un juego tras otro: crear, jugar hasta el final, reinicio del servidor, revancha y salida
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='/tmp/s_'; J=sys.argv[1].split(',') if len(sys.argv)>1 else ['locos','pesca','casino','dados','cuatro','damas','reversi','backgammon','ajedrez','naval','ludo','bj','pinta','misterio']
EST='''()=>{const d=RS.d,b=d&&d.b;if(!b||d.fase!=='juego'||d.consulta||RS.st!=='on')return null;const yo=d.yo,az=n=>Math.random()*n|0,el=a=>a[az(a.length)],mi=b.turno===yo;const k=d.juego;if(!b.orden.includes(yo))return null;
if(k==='locos')return mi?b.puede.length?{a:'tirar',c:b.puede[0],p:'h'}:{a:'robar'}:null;if(k==='dados')return mi&&b.fase==='apuesta'?b.ap&&az(3)?{a:'mentira'}:b.ap?{a:'apuesta',n:Math.min(b.tot,b.ap.n+1),c:b.ap.c}:{a:'apuesta',n:1,c:3}:null;
if(k==='cuatro')return mi?{a:'cae',c:el([0,1,2,3,4,5,6].filter(c=>b.t[c]==null))}:null;if(k==='damas'){if(!mi)return null;if(b.ev.n>24)return {a:'rendir'};const m=el(b.movs);return {a:'mueve',p:m.p,x:m.x.join()}}
if(k==='pesca')return mi?{a:'pide',v:el(b.mano).slice(0,-1),de:el(b.orden.filter(i=>i!==yo&&b.cu[i]))}:null;if(k==='casino'){if(b.fase==='cuenta')return RS.d.adm===yo?{a:'seguir'}:null;if(!mi)return null;const G={me:b.me,bu:b.bu};for(const c of b.mano){const m=MO.U.cas.mejor(G,yo,b.mano,c);if(m)return {a:'lleva',...m}}return {a:'deja',c:el(b.mano)}}if(k==='backgammon'){if(!mi)return null;if(b.ev.n>90)return {a:'rendir'};if(b.fase==='tira')return {a:'tira'};if(b.ya)return {a:'listo'};const m=el(b.mov);return {a:'mueve',de:m.de,d:[m.d]}}if(k==='reversi')return mi?{a:'pone',i:el(b.movs)}:null;if(k==='ajedrez'){if(!mi)return null;if(b.ev.n>24)return {a:'rendir'};const m=el(b.movs);return {a:'mueve',...m}}if(k==='naval'){if(b.fase==='arma')return b.listo[yo]?null:{a:'listo'};if(!mi)return null;const T=b.l[b.o].ti.map(t=>t[0]);return {a:'tiro',i:el([...Array(100).keys()].filter(i=>!T.includes(i)))}}
if(k==='ludo')return !mi?null:b.dado?b.puede.length?{a:'ficha',q:b.puede[0]}:null:{a:'dado'};if(k==='bj')return b.fase==='apuesta'?b.falta.includes(yo)?{a:'apuesta',n:10}:null:b.fase==='seguro'?b.os?{a:'seguro',s:az(2)===0}:null:mi&&b.fase==='juego'?{a:b.m[yo][b.h].t<17?'pedir':'plantar'}:null;
if(k==='misterio'){if(b.fase==='muestra')return b.pre&&b.pre.c?{a:'mostrar',c:b.pre.c[0]}:null;if(b.fase==='pmuestra')return b.pista.de===yo?{a:'mostrar',c:b.man.find(c=>!b.pub.includes(c))}:null;if(!mi)return null;if(b.fase==='pista')return b.pista.k==='testigo'?{a:'pista',de:b.pista.op[0]}:{a:'pista',c:b.pista.op[0]};if(b.fase==='inicio'&&b.pue&&az(2))return {a:'puerta',r:b.pue[0]};if(b.hab!=null&&!['mueve'].includes(b.fase)&&b.ev.n>50)return {a:'acusar',s:el(['s0','s1','s2','s3','s4','s5']),arma:'a'+az(6),l:'l'+az(9)};if(b.fase==='inicio')return {a:'tirar'};if(b.fase==='mueve')return {a:'ir',p:Math.min(...b.al)};if(b.fase==='sugiere')return {a:'sugerir',s:'s'+az(6),arma:'a'+az(6)};return {a:'fin'}}
if(k==='pinta')return mi&&b.fase==='elige'?{a:'elige',w:b.op[1]}:null}'''
async def main():
  def srv(): return subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3)
  S=srv(); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; bad=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); aj=open('app/app.js').read().replace('const rurl =','window.RS=RS; window.SS=S; const rurl ='); ju=open('app/juegos.js').read().replace("function sigue() {","window.TM=x=>mover(x); function sigue() {")
    for j in J:
      G=[]
      for i,nm in enumerate(['Nico','Valentina','Ramiro']):
        c=await b.new_context(viewport={'width':390,'height':780} if i<2 else {'width':320,'height':568},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e,j=j:er.append(j+': '+str(e)[:300]))
        await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript')); await g.goto('http://localhost:8152')
        if i==0: await g.click(f'.gamecard[data-a={j}]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await g.screenshot(path=f'{O}{j}_0crear.png'); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
        G.append(g)
      A=G[0]; await A.wait_for_function("RS.d.jug.length===3"); vis=set()
      if j=='misterio': await A.click('[data-a=gper][data-v="2"]'); await G[1].click('[data-a=gper][data-v="0"]'); await A.wait_for_function("Object.keys(RS.d.per).length===2")
      await A.wait_for_timeout(2700); await A.screenshot(path=f'{O}{j}_1espera.png',full_page=True); await A.click('[data-a=rgo]'); await A.wait_for_function("RS.d.fase==='juego'"); m=0; quieto=0
      async def shot(k):
        if k in vis: return
        vis.add(k)
        for i,g in enumerate(G):
          await g.wait_for_timeout(350 if i==0 else 0); await g.screenshot(path=f'{O}{j}_{k}_{i}.png'); q=await g.evaluate("document.documentElement.scrollWidth-innerWidth")
          if q>0: bad.append((j,k,i,q))
      for t in range(3000):
        d=await A.evaluate("({f:RS.d.fase,n:RS.d.b&&RS.d.b.ev.n,x:RS.d.b&&RS.d.b.fase,t:RS.d.b&&RS.d.b.turno})")
        if d['f']=='fin': break
        hizo=False
        for g in G:
          x=await g.evaluate(EST)
          if x: v=await g.evaluate("RS.d.v"); await g.evaluate("x=>TM(x)",x); hizo=True; m+=1; await g.wait_for_function("v=>RS.d.v>v",arg=v); break
        if j=='pinta' and d['x']=='dibuja':
          D=[g for g in G if await g.evaluate("RS.d.b.turno===RS.d.yo")][0]; R=[g for g in G if g is not D]
          if await D.locator('canvas.yo').count():
            n0=await R[0].evaluate("1"); B=await D.locator('#gcv').bounding_box(); await D.mouse.move(B['x']+50,B['y']+50); await D.mouse.down()
            for q in range(14): await D.mouse.move(B['x']+50+q*9,B['y']+50+(q%4)*20); await D.wait_for_timeout(25)
            await D.mouse.up(); await D.wait_for_timeout(300); tinta="(()=>{const c=document.querySelector('#gcv').getContext('2d').getImageData(0,0,1000,1000).data;let n=0;for(let i=0;i<c.length;i+=400)n+=c[i]<200;return n})()"; ts=[await g.evaluate(tinta) for g in G]; assert min(ts)>0 and max(ts)-min(ts)<=max(4,max(ts)*.2),ts
            await R[0].fill('#rgu','zapato roto'); await R[0].click('[data-f=gadi] .btn'); w=await D.evaluate("RS.d.b.w"); await shot('2juego')
            if m<3 and 'rec' not in vis: vis.add('rec'); S.kill(); await A.wait_for_function("RS.st!=='on'"); S=srv(); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===3",timeout=15000) for g in G]; await A.wait_for_timeout(700); ts2=[await g.evaluate(tinta) for g in G]; assert min(ts2)>0,('dibujo tras reinicio',ts2)
            await R[0].fill('#rgu',w.upper()); await R[0].click('[data-f=gadi] .btn'); await R[0].wait_for_timeout(200); await shot('3acerto'); await R[1].fill('#rgu',w); await R[1].click('[data-f=gadi] .btn'); await A.wait_for_timeout(300); await shot('4muestra'); hizo=True; await A.evaluate("TM({a:'seguir'})"); await A.wait_for_timeout(200)
        if m==9 and j!='pinta' : await shot('2juego')
        if m==22 and j!='pinta': await shot('3juego')
        if m==12 and 'rec' not in vis and j!='pinta': vis.add('rec'); S.kill(); await A.wait_for_function("RS.st!=='on'"); S=srv(); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===3",timeout=15000) for g in G]; await A.wait_for_timeout(200)
        if not hizo:
          await A.evaluate("RS.d.b&&['pago','muestra'].includes(RS.d.b.fase)&&RS.d.fase==='juego'&&['bj','dados'].includes(RS.d.juego)&&TM({a:'seguir'})"); await A.wait_for_timeout(60)
      for g in G: await g.wait_for_function("RS.d.fase==='fin'",timeout=9000)
      await shot('9fin'); print(j,'terminó en',m,'jugadas:',(await A.inner_text('h1'))[:50]); await A.click('[data-a=rgo]'); await A.wait_for_function("RS.d.fase==='juego'"); 
      # se va alguien que juega
      q=await A.evaluate("RS.d.b.orden"); ids=[await g.evaluate("RS.d.yo") for g in G]; sale=[g for g,i in zip(G,ids) if i in q][-1]; await sale.click('[data-a=rexit]'); await sale.screenshot(path=f'{O}{j}_salir.png'); await sale.click('[data-a=rbye]'); q=[g for g in G if g is not sale]
      await q[0].wait_for_function("RS.d.consulta||RS.d.cierre"); print('   sale uno:','votan' if await q[0].evaluate("!!RS.d.consulta") else 'termina')
      if await q[0].evaluate("!!RS.d.consulta"): [await g.click('[data-a=rsig][data-v="1"]') for g in q]; await q[0].wait_for_function("!RS.d.consulta&&RS.d.fase==='juego'")
      for g in G: await g.context.close()
    print('desbordes',bad,'errores',list(dict.fromkeys(er))[:8]); await b.close()
  S.kill(); web.kill()
asyncio.run(main())
