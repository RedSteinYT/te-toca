# Los juegos de motores2.js, jugados tocando: con un celular, solo, entre varios y en sala, en tres tamaños de celular. Fotos en pruebas/fotos/nue_*
#   python3 pruebas/nuevos.py            todos
#   python3 pruebas/nuevos.py cajas agua solo esos
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/nue_'; PU=int(os.environ.get('PU',8283)); URL=f'http://localhost:{PU}/'; QUE=[x for x in sys.argv[1:] if not x.isdigit()]
TAM=((393,820),(360,640),(320,568)); LARGOS=['Maximiliano José','Abuela Rosaura','Lola','Nico','Dante','Rosa','Diego','Carla']
MIDE="""()=>{const o=[],r=e=>e.getBoundingClientRect(),W=innerWidth,H=innerHeight,p=document.querySelector('.kpanel');if(document.documentElement.scrollWidth>W)o.push('se sale por el lado');if(document.documentElement.scrollHeight>H+1)o.push('hay que deslizar '+(document.documentElement.scrollHeight-H));if(p&&r(p).bottom>H+1)o.push('el panel se corta');
 for(const s of ['.cjh','.agp','.agm','.bmw','.fsz','.smw','.mzz','.muw','.sug','.sub','.sua','.vdt','.vdc','.tff']){const e=document.querySelector('#app .jg>'+s)||document.querySelector('#app .jg :not(.kpanel) '+s);if(e&&p&&r(e).bottom>r(p).top+3)o.push(s+' queda debajo del panel');if(e&&(r(e).left<-1||r(e).right>W+1))o.push(s+' se sale')}
 for(const e of document.querySelectorAll('#app b,#app strong,#app .btn,#app h1')){const s=getComputedStyle(e);if(!r(e).width||s.textOverflow==='ellipsis'||e.closest('[aria-hidden=true]'))continue;if(e.scrollWidth>e.clientWidth+2&&s.display!=='inline')o.push('texto cortado: '+e.textContent.trim().slice(0,30));if(r(e).right>W+1&&!e.closest('.lfi,.agc'))o.push('fuera: '+e.textContent.trim().slice(0,30))}return [...new Set(o)]}"""
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.DR=draw;const rurl =',1); u=open('app/juegos.js',encoding='utf-8').read().replace('function sigue() {','window.TM=x=>mover(x);window.DD=D;function sigue() {',1); mal=[]; er=[]
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':str(PU+1),'SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server',str(PU),'-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  sirve=lambda t:(lambda r:r.fulfill(body=t,content_type='text/javascript'))
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x,flush=True); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,n=2,mov='reduce',N=LARGOS):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1.5,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      for f,t in(('config.js',f'window.TT_SALAS="http://localhost:{PU+1}";'),('app.js',a),('juegos.js',u)): await g.route('**/'+f,sirve(t))
      await g.goto(URL); await g.evaluate("([N,n])=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((x,k)=>({id:k+1,name:x,on:k<n,c:k})),nid:20,scr:'home',set:{recu:false}})",[N,n]); await g.reload(); await g.wait_for_timeout(250); return g
    async def abre(g,j,modo=None,**cf):
      await g.evaluate(f"AA.home();SS.set.modos['{j}']='uno';AA['{j}']()"); await g.wait_for_timeout(60)
      if modo: await g.locator(f'[data-a=gs][data-k=modo][data-v=\'"{modo}"\']').tap()
      for k,v in cf.items(): await g.evaluate(f"SS.set.rcfgs['{j}'].{k}={v}")
      await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(120)
    async def bien(g,q,foto=None):
      if foto: await g.screenshot(path=f'{O}{foto}.png')
      m=await g.evaluate(MIDE); ok(q+': entra en la pantalla',not m,m)
    ev=lambda g,s:g.evaluate(s)
    async def fin(g,q,foto=None):
      await g.wait_for_selector('.jfin',timeout=9000); await g.wait_for_timeout(80); foto and await g.screenshot(path=f'{O}{foto}.png'); m=await g.evaluate("document.documentElement.scrollWidth>innerWidth"); ok(q+': llega al final',not m); return await g.inner_text('.jfin')
    async def recarga(g,q,que):
      x=await ev(g,que); await g.reload(); await g.wait_for_timeout(350); ok(q+': al recargar sigue donde estaba',await ev(g,"SS.scr==='gmesa'||SS.scr==='gpasa'") and await ev(g,que)==x)
    async def sala(j,n,cf={}):
      G=[]
      for i in range(n):
        g=await cel(N=[['Nico','Lola','Dante','Rosa','Beto','Carla'][i]]); G.append(g); nm=['Nico','Lola','Dante','Rosa','Beto','Carla'][i]
        if i==0:
          for k,v in cf.items(): await ev(g,f"SS.set.rcfgs['{j}'].{k}={v}")
          await ev(g,f"AA['{j}']()"); await g.wait_for_timeout(80); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.fill('#rnm',nm); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await ev(g,"AA.runir()"); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb')
      await G[0].wait_for_timeout(300); await G[0].locator('[data-a=rgo]').tap()
      for g in G: await g.wait_for_function("RS.d&&RS.d.b")
      await G[0].wait_for_timeout(250); return G
    async def cual(G,q):
      for g in G:
        if await ev(g,q): return g
    async def cierra(G):
      for g in G: await g.context.close()

    async def cajas():
      for w,h in TAM:
        for n in(2,4):
          g=await cel(w,h,n); await abre(g,'cajas','pasa',tm=3 if n==4 else 2); q=f'cajas {w} con {n}'; await bien(g,q)
          if w==320: m=await ev(g,"document.querySelector('.cjh button').getBoundingClientRect().width"); ok(q+': cada raya se puede tocar',m>=(33 if n==4 else 40),m)
          k=0
          while not await ev(g,'!!SS.gm.g.fin') and k<120:
            i=await ev(g,"MO.cajas.piensa(SS.gm.g,2,n=>Math.random()*n|0)"); x=await ev(g,f"(()=>{{const r=document.querySelector('.cjh [data-r=\"{i}\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()"); await g.touchscreen.tap(*x); k+=1
            if k==2: ok(q+': la raya queda donde se tocó',await ev(g,f"SS.gm.g.ult==={i}"))
            if k==9 and n==2: await recarga(g,q,'SS.gm.g.l.join()+SS.gm.g.turno')
            if k==30: await bien(g,q+' a media partida',f'cajas_{w}_{n}')
          t=await fin(g,q,f'cajas_fin_{w}_{n}'); ok(q+': dice con cuántas cajas','cajas' in t,t[:120]); await g.context.close()
      g=await cel(); await ev(g,"(()=>{const f=setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,20),...c)})()"); await abre(g,'cajas','app',tm=1)
      for _ in range(400):
        if await ev(g,'!!SS.gm.g.fin'): break
        if await ev(g,"SS.gm.g.turno==='uyo'"): await ev(g,"TM({a:'raya',i:SS.gm.g.l.findIndex(x=>x==null)})")
        await g.wait_for_timeout(15)
      await fin(g,'cajas contra la app'); await g.context.close()
      G=await sala('cajas',3); T=await cual(G,"RS.d.b.turno===RS.d.yo"); O2=[x for x in G if x is not T][0]; ok('cajas en sala: solo quien juega puede rayar',await T.locator('.cjh.mia').count()==1 and await O2.locator('.cjh.mia').count()==0)
      for _ in range(400):
        if await ev(G[0],"RS.d.fase==='fin'"): break
        for x in G: await ev(x,"(()=>{const b=RS.d.b;if(RS.d.fase==='juego'&&b.turno===RS.d.yo)TM({a:'raya',i:MO.cajas.piensa(b,2,n=>Math.random()*n|0)})})()")
        await G[0].wait_for_timeout(25)
      await G[0].wait_for_selector('.rbs,.rows'); ok('cajas en sala: termina para todos',await ev(G[2],"RS.d.fase")=='fin'); await cierra(G)

    async def agua():
      for w,h in TAM:
        g=await cel(w,h); await abre(g,'agua'); q=f'agua {w} solo'; await ev(g,"SS.gm.g.w='murciélago ñoño';SS.gm.g.pi='Animales';AA.gsigue();DR()"); await bien(g,q,f'agua_{w}')
        for l in 'WKX': await g.locator(f'.agk [data-v={l}]').tap()
        ok(q+': cada error revienta un globo',await ev(g,"SS.gm.g.j.uyo.e")==3); await g.locator('.agk [data-v=W]').tap(); ok(q+': la misma letra no cuenta dos veces',await ev(g,"SS.gm.g.j.uyo.e")==3); await recarga(g,q,'JSON.stringify(SS.gm.g.j)')
        for l in 'MURCIELAGOÑ':
          if await ev(g,"!SS.gm.g.fin"): await g.locator(f'.agk [data-v={l}]').tap()
        t=await fin(g,q,f'agua_fin_{w}'); ok(q+': la saca','La sacaste' in t and 'Ñ' in t.upper(),t[:120]); await g.context.close()
        g=await cel(w,h,5); await abre(g,'agua','pasa'); q=f'agua {w} entre cinco'; ok(q+': pide pasar el celular',await g.locator('[data-a=gver]').count()==1); await g.locator('[data-a=gver]').tap(); await bien(g,q+', al poner la palabra')
        await g.fill('#rgu','R2D2'); await g.locator('.agf .btn').last.tap(); ok(q+': solo letras','Solo letras' in await g.inner_text('#toast')); await g.fill('#rgu','El rey león'); await g.fill('#rgu2','El león que canta'); await g.locator('.agf .btn').last.tap(); await g.wait_for_timeout(60); ok(q+': la pista no delata','no puede decir' in await g.inner_text('#toast')); await g.locator('[data-a=agpi]').first.tap(); await g.locator('.agf .btn').last.tap(); await g.wait_for_selector('.agk'); await bien(g,q,f'agua_pasa_{w}')
        for r in range(5):
          for l in 'XWKEYRLONA':
            if await ev(g,"SS.gm.g.fase==='juega'"): await ev(g,f"AA.agl('{l}')")
          for l in 'QZHJFVBCDGMPSTUIÑ':
            if await ev(g,"SS.gm.g.fase==='juega'"): await ev(g,f"AA.agl('{l}')")
          if r==0: await bien(g,q+', al cerrar la ronda',f'agua_res_{w}')
          await g.locator('[data-v*=seguir]').tap(); await g.wait_for_timeout(50)
          if await ev(g,"!!SS.gm.g.fin"): break
          await g.wait_for_selector('[data-a=gver]'); await g.locator('[data-a=gver]').tap(); await g.locator('[data-a=agid]').tap(); await g.locator('.agf .btn').last.tap(); await g.wait_for_timeout(40)
        await fin(g,q,f'agua_pasa_fin_{w}'); await g.context.close()
      G=await sala('agua',4); P=await cual(G,"RS.d.b.pon===RS.d.yo"); O2=[x for x in G if x is not P]; ok('agua en sala: solo escribe quien pone la palabra',await P.locator('.agf').count()==1 and await O2[0].locator('.agf').count()==0)
      await P.fill('#rgu','ñandú'); await O2[1].evaluate("0"); await P.fill('#rgu2','Un ave'); await P.locator('.agf .btn').last.tap()
      for x in O2: await x.wait_for_selector('.agk')
      for l in 'NADUÑ': await O2[0].locator(f'.agk [data-v={l}]').tap(); await O2[0].wait_for_timeout(60)
      await O2[1].wait_for_timeout(200); ok('agua en sala: no se ven las letras del otro','null' in await ev(O2[1],"JSON.stringify(RS.d.b.w)") and not await ev(O2[1],"RS.d.b.w.some(x=>x)")); ok('agua en sala: se ve que ya la sacó',await O2[1].locator('.agt.ok').count()==1)
      for l in 'EIORST': await O2[1].locator(f'.agk [data-v={l}]').tap(); await O2[1].wait_for_timeout(60)
      ok('agua en sala: con seis errores se cae',await O2[1].locator('.agt.cae').count()==1); await O2[2].locator('[data-a=agr]').tap(); await O2[2].locator('[data-a=agr2]').tap(); await P.wait_for_function("RS.d.b.fase==='res'"); r=await ev(P,"[RS.d.b.gan[RS.d.yo],Object.values(RS.d.b.gan).sort().join()]"); ok('agua en sala: los puntos',r==[1,'1,2'],r); await P.wait_for_timeout(200); await bien(P,'agua en sala',f'agua_sala'); await cierra(G)

    RES="()=>{const g=SS.gm.g,{bm}=MO.U,E=bm.vec(g.c,g.f),v=g.j.uyo.v,sab=v.map((x,z)=>x===1?bm.num(g.t,E,z):x===2?-2:-1),{lib,min}=bm.razona(E,sab,g.tot);return [[...lib],[...min]]}"
    async def minas():
      for w,h in TAM:
        for nv in(1,2,3):
          g=await cel(w,h); await abre(g,'minas','app',nv=nv); q=f'minas {w} nivel {nv}'; await bien(g,q); m=await ev(g,"document.querySelector('.bmt button').getBoundingClientRect().width"); ok(q+': se puede tocar cada casilla',m>=(21 if w==320 else 26),m); await g.locator('.bmt [data-v="31"]').tap(); ok(q+': el primer toque abre un claro',await ev(g,"MO.minas.limpias(SS.gm.g.j.uyo.v)")>=6)
          if nv==1:
            i=(await g.evaluate(RES)); L,M=i; 
            if M: await g.locator('[data-a=bmm][data-v="1"]').tap(); await g.locator(f'.bmt [data-v="{M[0]}"]').tap(); ok(q+': el botón Bandera planta una',await ev(g,f"SS.gm.g.j.uyo.v[{M[0]}]")==2); await g.locator('[data-a=bmm][data-v="0"]').tap(); await g.locator(f'.bmt [data-v="{M[0]}"]').tap(); ok(q+': una casilla con bandera no se abre',await ev(g,"!SS.gm.g.fin"))
            z=await ev(g,"SS.gm.g.j.uyo.v.findIndex(x=>x===0)"); r=await ev(g,f"(()=>{{const r=document.querySelector('.bmt [data-v=\"{z}\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()"); c=await g.context.new_cdp_session(g); await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r[0],'y':r[1]}]}); await g.wait_for_timeout(480); await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await g.wait_for_timeout(120); ok(q+': dejar el dedo puesto planta la bandera y no abre',await ev(g,f"SS.gm.g.j.uyo.v[{z}]")==2,await ev(g,f"SS.gm.g.j.uyo.v[{z}]")); await ev(g,f"TM({{a:'marca',i:{z}}})"); await recarga(g,q,'SS.gm.g.j.uyo.v.join()')
          for _ in range(300):
            if await ev(g,"!!SS.gm.g.fin"): break
            L,M=await g.evaluate(RES)
            for i in M: await ev(g,f"TM({{a:'marca',i:{i}}})")
            for i in L: await ev(g,f"SS.gm.g.fin||SS.gm.g.j.uyo.v[{i}]===0&&TM({{a:'abre',i:{i}}})")
          await bien(g,q+' al terminar',f'minas_{w}_{nv}'); t=await fin(g,q); ok(q+': se limpia pensando','Limpia' in t or 'marca' in t,t[:80]); await g.context.close()
      g=await cel(); await abre(g,'minas','app',nv=1); await g.locator('.bmt [data-v="31"]').tap(); i=await ev(g,"[...SS.gm.g.t].findIndex((x,i)=>x==='1')"); await g.locator(f'.bmt [data-v="{i}"]').tap(); t=await fin(g,'minas: pisar una','minas_pum'); ok('minas: pisar una termina','Pum' in t,t[:80]); await g.context.close()
      g=await cel(n=4); await abre(g,'minas','pasa',tm=2); await bien(g,'minas entre cuatro','minas_caza')
      for _ in range(120):
        if await ev(g,"!!SS.gm.g.fin"): break
        i=await ev(g,"(()=>{const x=JSON.parse(JSON.stringify(SS.gm.g));MO.minas.solo(x,x.turno,n=>Math.random()*n|0);return x.ult})()"); await g.locator(f'.bmt [data-v="{i}"]').tap()
      t=await fin(g,'minas entre cuatro'); ok('minas entre cuatro: dice cuántas encontró','minas de' in t,t[:120]); await g.context.close()
      G=await sala('minas',3); ok('minas en sala: todos empiezan igual',len({await ev(x,"RS.d.b.v.join()+RS.d.b.n.join()") for x in G})==1); ok('minas en sala: no viaja dónde están',not any([await ev(x,"!!RS.d.b.t") for x in G])); await bien(G[0],'minas en sala','minas_sala')
      for _ in range(80):
        if await ev(G[1],"RS.d.b.yo.e>0"): break
        await ev(G[1],"(()=>{const L=RS.d.b.v.flatMap((v,i)=>v?[]:[i]);TM({a:'abre',i:L[Math.random()*L.length|0]})})()"); await G[1].wait_for_timeout(50)
      ok('minas en sala: una mina congela',await G[1].locator('#crhn').count()==1); n0=await ev(G[1],"RS.d.b.v.join()"); await ev(G[1],"TM({a:'abre',i:RS.d.b.v.findIndex(x=>!x)})"); await G[1].wait_for_timeout(150); ok('minas en sala: congelado no se juega',await ev(G[1],"RS.d.b.v.join()")==n0); await G[1].wait_for_timeout(10200); ok('minas en sala: a los 10 segundos sigue',await G[1].locator('#crhn').count()==0)
      # el primero termina: a los demás les quedan 3 minutos
      for _ in range(900):
        if await ev(G[0],"RS.d.b.yo.ok"): break
        await G[0].evaluate("()=>{const b=RS.d.b,{bm}=MO.U,E=bm.vec(b.c,b.f),sab=b.v.map((x,z)=>x===1?b.n[z]:x===2||x===4?-2:-1),{lib,min}=bm.razona(E,sab,b.tot),L=[...lib].filter(z=>!b.v[z]),M=[...min].filter(z=>!b.v[z]);if(L.length)TM({a:'abre',i:L[0]});else if(M.length)TM({a:'marca',i:M[0]})}"); await G[0].wait_for_timeout(35)
      await G[2].wait_for_timeout(300); r=await ev(G[2],"[RS.d.lim,RS.d.b.r[RS.d.b.pri]?.ok]"); ok('minas en sala: cuando llega el primero quedan 3 minutos',r[1] is True and r[0]<=180000,r)
      for x in G[1:]: await x.locator('[data-a=crin]').tap(); await x.locator('[data-a=crin2]').tap()
      await G[0].wait_for_function("RS.d.fase==='fin'"); await G[0].wait_for_timeout(300); await G[0].screenshot(path=O+'minas_sala_fin.png'); ok('minas en sala: gana quien la limpió','Ganaste' in await G[0].inner_text('#app')); await cierra(G)

    async def fusion():
      for w,h in TAM:
        for n in(4,5):
          g=await cel(w,h); await abre(g,'fusion',n=n); q=f'fusión {w} de {n}'; await bien(g,q); x=await ev(g,"(()=>{const r=document.querySelector('.fsb').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); c=await g.context.new_cdp_session(g)
          async def des(dx,dy):
            await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x[0],'y':x[1]}]})
            for k in(1,2,3): await c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x[0]+dx*k,'y':x[1]+dy*k}]})
            await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
          for d in((-20,0),(0,20),(20,0),(0,-20),(-20,0),(0,20)): await des(*d); await g.wait_for_timeout(40)
          k=await ev(g,"SS.gm.g.j.uyo.k"); ok(q+': cada deslizada es una jugada',4<=k<=6,k); ok(q+': la pantalla no se mueve al deslizar',await ev(g,"scrollY")==0); await recarga(g,q,'SS.gm.g.j.uyo.b.join()')
          await ev(g,f"SS.gm.g.j.uyo.b=Array({n*n}).fill(0).map((_,i)=>[2,4,8,16,32,64,128,256,512,1024,2048,4096,8192,16384,32768,65536][i%16]);DR()"); await bien(g,q+' con fichas grandes',f'fusion_{w}_{n}')
          await ev(g,f"(()=>{{const j=SS.gm.g.j.uyo;j.b=j.b.map((_,i)=>i<2?1024:0);TM({{a:'va',L:'0'}})}})()"); ok(q+': llega a 2048',await ev(g,"Math.max(...SS.gm.g.j.uyo.b)")==2048)
          for i in range(6000):
            if await ev(g,"(()=>{for(let i=0;i<60&&!SS.gm.g.fin;i++){const b=SS.gm.g.j.uyo.b,d=[0,1,2,3].filter(d=>MO.U.fu.corre(b,SS.gm.g.n,d));TM({a:'va',L:String(d[Math.random()*d.length|0])})}return !!SS.gm.g.fin})()"): break
          t=await fin(g,q,f'fusion_fin_{w}_{n}'); ok(q+': dice a cuánto llegó','2048' in t,t[:90]); await g.context.close()
      G=await sala('fusion',3); ok('fusión en sala: a todos les salen las mismas',len({await ev(x,"RS.d.b.yo.b.join()") for x in G})==1); await bien(G[0],'fusión en sala')
      for q in range(50): await G[0].keyboard.press(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'][q%4]); await G[0].wait_for_timeout(35)
      await G[0].wait_for_timeout(600); r=await ev(G[0],"[RS.d.b.yo.b.map((v,i)=>v?i+':'+v:'').filter(x=>x).join(),[...document.querySelectorAll('.fsl>.fst')].map(e=>[+e.dataset.i,e.textContent]).sort((a,b)=>a[0]-b[0]).map(e=>e.join(':')).join(),RS.d.b.yo.p]"); ok('fusión en sala: lo que se ve es lo que tiene el servidor',r[0]==r[1] and r[2]>0,r); ok('fusión en sala: los demás ven sus puntos',await ev(G[1],f"Object.values(RS.d.b.r).some(x=>x.p==={r[2]})")); await G[0].reload(); await G[0].wait_for_function("RS.d&&RS.d.b"); await G[0].wait_for_timeout(200); ok('fusión en sala: al recargar sigue igual',await ev(G[0],"RS.d.b.yo.p")==r[2]); await cierra(G)

    async def simon():
      for w,h in TAM:
        g=await cel(w,h); await abre(g,'simon','app'); q=f'secuencia {w} solo'; ok(q+': primero se escucha',await g.locator('.smb.ju').count()==0)
        for k in range(1,5):
          await g.wait_for_selector('.smb.ju',timeout=15000)
          for c in await ev(g,"SS.gm.g.sec"): await g.locator(f'.smb [data-v="{c}"]').tap()
          ok(f'{q}: crece a {k+1}',await ev(g,"SS.gm.g.sec.length")==k+1)
        await bien(g,q,f'simon_{w}'); await g.wait_for_selector('.smb.ju',timeout=15000); c=await ev(g,"(SS.gm.g.sec[0]+2)%4"); await g.locator(f'.smb [data-v="{c}"]').tap(); t=await fin(g,q,f'simon_fin_{w}'); ok(q+': dice hasta dónde llegó','Llegaste a 4' in t,t[:80]); await g.context.close()
        g=await cel(w,h,8); await abre(g,'simon','pasa',re=0); q=f'secuencia {w} entre ocho'; await bien(g,q,f'simon_g_{w}')
        for r in range(3):
          await g.locator('[data-a=smy]').tap(); await g.wait_for_selector('.smb.ju'); L=await ev(g,"SS.gm.g.sec")
          for c in L+[r]: await g.locator(f'.smb [data-v="{c}"]').tap()
        ok(q+': cada uno agrega uno',await ev(g,"SS.gm.g.sec.join()")=='0,1,2')
        for r in range(7): await g.locator('[data-a=smy]').tap(); await g.wait_for_selector('.smb.ju'); await g.locator('.smb [data-v="3"]').tap(); await g.wait_for_timeout(60)
        t=await fin(g,q,f'simon_g_fin_{w}'); ok(q+': queda uno','La serie llegó a 3' in t,t[:120]); await g.context.close()
      G=await sala('simon',3)
      for r in range(3):
        T=await cual(G,"RS.d.b.turno===RS.d.yo"); await T.wait_for_selector('.smb.ju',timeout=15000); L=await ev(T,"RS.d.b.sec"); ok(f'secuencia en sala: solo toca quien está de turno ({r})',await [x for x in G if x is not T][0].locator('.smb.ju').count()==0)
        for c in L+[r]: await T.locator(f'.smb [data-v="{c}"]').tap(); await T.wait_for_timeout(40)
        await T.wait_for_function(f"RS.d.b.sec.length==={len(L)+1}")
      T=await cual(G,"RS.d.b.turno===RS.d.yo"); await T.wait_for_selector('.smb.ju',timeout=15000); await T.locator('.smb [data-v="3"]').tap(); await T.wait_for_timeout(300); ok('secuencia en sala: quien falla sale',await ev(T,"RS.d.b.fuera.includes(RS.d.yo)")); await bien(T,'secuencia en sala','simon_sala'); await cierra(G)


    async def muros():
      for w,h in TAM:
        for n in(2,4):
          g=await cel(w,h,n); await abre(g,'muros','pasa'); q=f'muros {w} con {n}'; await bien(g,q); m=await ev(g,"[document.querySelector('.mub').getBoundingClientRect().width,document.querySelector('.mut').getBoundingClientRect().width]"); ok(q+': cada casilla se puede tocar',m[0]>=(24 if w>320 else 20),m)
          await g.locator('.mub').first.tap(); ok(q+': avanza',await ev(g,"SS.gm.g.ev.k")=='va'); await g.locator('[data-a=mumo][data-v="1"]').tap(); c=await ev(g,"(()=>{const r=document.querySelector('.mut').getBoundingClientRect();return [r.x,r.y,r.width/109.2]})()"); t=lambda x,y:g.touchscreen.tap(c[0]+(x*12.4+11.2)*c[2],c[1]+(y*12.4+11.2)*c[2]); await t(3,3); await g.wait_for_timeout(40); a=await ev(g,"DD.mu+''"); await t(3,3); await g.wait_for_timeout(40); b1=await ev(g,"DD.mu+''"); ok(q+': tocarlo otra vez lo gira',a[:-1]==b1[:-1] and a!=b1,(a,b1)); await bien(g,q+' con un muro en la mano',f'muros_m_{w}_{n}'); await g.locator('[data-a=mupo]').tap(); ok(q+': se pone',await ev(g,"SS.gm.g.ev.k")=='muro' and await ev(g,"SS.gm.g.m.filter(x=>x).length")==1)
          await g.locator('[data-a=mumo][data-v="1"]').tap(); i=await ev(g,"SS.gm.g.m.findIndex(x=>x)"); await ev(g,f"DD.mu=[{i},1];DR()"); ok(q+': encima de otro no deja',await g.locator('[data-a=mupo]').is_disabled() and 'Ahí ya hay' in await g.inner_text('.muno')); await g.locator('[data-a=mumo][data-v="0"]').tap(); await recarga(g,q,'JSON.stringify([SS.gm.g.p,SS.gm.g.m])')
          for k in range(300):
            if await ev(g,"!!SS.gm.g.fin"): break
            await ev(g,"MO.muros.solo(SS.gm.g,SS.gm.g.turno,n=>Math.random()*n|0,1+(Math.random()*2|0))||DR()")
            if k==14: await bien(g,q+' a media partida',f'muros_{w}_{n}')
          await ev(g,"AA.sound()"); await g.wait_for_timeout(200); await g.context.close()
      g=await cel(); await ev(g,"(()=>{const f=setTimeout;window.setTimeout=(a,b,...c)=>f(a,Math.min(b||0,20),...c)})()"); await abre(g,'muros','app')
      for _ in range(500):
        if await ev(g,'!!SS.gm.g.fin'): break
        if await ev(g,"SS.gm.g.turno==='uyo'"): await ev(g,"(()=>{const g2=JSON.parse(JSON.stringify(SS.gm.g)),M=MO.muros,o=M.mover;let x;M.mover=function(g,i,m){x=x||m;return o.call(this,g,i,m)};M.solo(g2,'uyo',n=>Math.random()*n|0,2);M.mover=o;TM(x)})()")
        await g.wait_for_timeout(20)
      t=await fin(g,'muros contra la app','muros_fin'); ok('muros: dice cuánto faltaba','falta' in t or 'Llegó' in t,t[:120]); await g.context.close()
      G=await sala('muros',2); T=await cual(G,"RS.d.b.turno===RS.d.yo"); O2=[x for x in G if x is not T][0]; ok('muros en sala: solo quien juega puede mover',await T.locator('.mub').count()>0 and await O2.locator('.mub').count()==0); r=[await ev(x,"(()=>{const m=document.querySelector('.mut').getBoundingClientRect(),p=document.querySelector(`.mup[data-p=\"${RS.d.yo}\"]`).getBoundingClientRect();return p.top>m.top+m.height*.7})()") for x in G]; ok('muros en sala: cada uno se ve abajo',r==[True,True],r); await T.locator('.mub').first.tap(); await O2.wait_for_function("RS.d.b.turno===RS.d.yo"); await bien(O2,'muros en sala','muros_sala')
      for _ in range(300):
        if await ev(G[0],"RS.d.fase==='fin'"): break
        for x in G: await ev(x,"(()=>{const b=RS.d.b;if(RS.d.fase!=='juego'||b.turno!==RS.d.yo)return;const g2={...JSON.parse(JSON.stringify(b))},M=MO.muros,o=M.mover;let m;M.mover=function(g,i,z){m=m||z;return o.call(this,g,i,z)};M.solo(g2,RS.d.yo,n=>Math.random()*n|0,2);M.mover=o;TM(m)})()")
        await G[0].wait_for_timeout(50)
      ok('muros en sala: termina para los dos',await ev(G[1],"RS.d.fase")=='fin'); await cierra(G); G=await sala('muros',3); r=[await ev(x,'RS.d.b.orden.includes(RS.d.yo)') for x in G]; ok('muros en sala: de tres, juegan dos y el otro mira',sorted(r)==[False,True,True],r); await bien(await cual(G,'!RS.d.b.orden.includes(RS.d.yo)'),'muros en sala, quien mira','muros_mira'); await cierra(G)

    async def subasta():
      for w,h in TAM:
        for n in(2,8):
          g=await cel(w,h,n); await abre(g,'subasta',me=3); q=f'subasta {w} con {n}'; await ev(g,"SS.gm.g.te=SS.gm.g.T[SS.gm.g.q]='Cosas que se llevan a la playa';DR()"); await bien(g,q); await g.locator('[data-a=sudi]').tap(force=True); ok(q+': sin oferta no hay reto',await ev(g,"SS.gm.g.fase")=='puja'); B=g.locator('.sug button'); await B.nth(0).tap(); await B.nth(1).tap(); ok(q+': la segunda oferta sube',await ev(g,"SS.gm.g.of")==2); await g.locator('[data-a=suma][data-v="1"]').tap(); ok(q+': se ajusta el número',await ev(g,"SS.gm.g.of")==3); await bien(g,q+' con oferta',f'subasta_{w}_{n}'); await g.locator('[data-a=sudi]').tap()
          if n>2: await g.wait_for_selector('.sur'); await g.screenshot(path=f'{O}subasta_reto_{w}.png'); ok(q+': la hoja entra',await ev(g,"(()=>{const s=document.querySelector('.sh');return s.scrollWidth<=s.clientWidth})()")); await g.locator('.sur [data-a=sure]').first.tap()
          await g.wait_for_selector('.sub'); await bien(g,q+' al decirlas',f'subasta_d_{w}_{n}'); await g.locator('.sub').tap(); await g.locator('.sub').tap(); ok(q+': cuenta dos',await ev(g,"SS.gm.g.van")==2); await g.locator('.sub').tap(); await g.wait_for_selector('.sua'); ok(q+': cumplió',await ev(g,"SS.gm.g.ok") in(True,1)); await bien(g,q+' al dar el punto',f'subasta_r_{w}_{n}'); await recarga(g,q,'JSON.stringify([SS.gm.g.pts,SS.gm.g.ro])')
          for k in range(40):
            if await ev(g,"!!SS.gm.g.fin"): break
            await g.locator('[data-v*=seguir]').tap(); await g.wait_for_timeout(40)
            if await ev(g,"!!SS.gm.g.fin"): break
            await g.locator('.sug button').first.tap(); await g.locator('[data-a=sudi]').tap()
            if n>2: await g.locator('.sur [data-a=sure]').first.tap()
            await g.locator('[data-v*=nopudo]').tap(); await g.wait_for_timeout(40)
          t=await fin(g,q,f'subasta_fin_{w}_{n}'); ok(q+': dice con cuántos puntos','3 puntos' in t,t[:120]); await g.context.close()
      g=await cel(n=4); await ev(g,"AA.subasta()"); ok('subasta no ofrece salas',await g.locator('[data-a=modo]').count()==0); await g.context.close()

    async def verdades():
      for w,h in TAM:
        for n in(3,8):
          g=await cel(w,h,n); await abre(g,'verdades'); q=f'verdades {w} con {n}'; await g.locator('[data-a=gver]').tap(); await bien(g,q+', al marcar',f'verdades_m_{w}_{n}'); ok(q+': hay que elegir una',await g.locator('[data-a=vdok]').is_disabled())
          for r in range(n):
            if r: await g.locator('[data-a=gver]').tap()
            await g.locator('[data-a=vdel][data-v="1"]').tap(); await g.locator('[data-a=vdok]').tap()
            for k in range(n-1):
              await g.wait_for_selector('[data-a=gver]'); s=await g.inner_text('#app'); await g.locator('[data-a=gver]').tap()
              if r==0 and k==0: await bien(g,q+', al votar',f'verdades_v_{w}_{n}'); ok(q+': la mentira no se ve al votar',await g.locator('.vdt .men').count()==0); await recarga(g,q,'JSON.stringify(SS.gm.g.vo)') if False else None
              await g.locator(f'[data-a=vdel][data-v="{1 if k==0 else 0}"]').tap(); await g.locator('[data-a=vdok]').tap()
            await g.wait_for_selector('.vdt.res'); 
            if r==0: await bien(g,q+', al descubrir',f'verdades_r_{w}_{n}'); p=await ev(g,"SS.gm.g.pts[SS.gm.g.pon]"); ok(q+': gana uno por cada engañado',p==n-2,p)
            await g.locator('[data-v*=seguir]').tap(); await g.wait_for_timeout(40)
          await fin(g,q,f'verdades_fin_{w}_{n}'); await g.context.close()
      G=await sala('verdades',3); F=[['Una vez me perdí en el aeropuerto de Arequipa','Sé tocar el charango','Me dan miedo las mariposas de noche'],['Comí hormigas','Tengo un gemelo','Gané un karaoke'],['Dormí en un bus','Vi un ovni','Corrí una maratón']]
      for x,f in zip(G,F):
        for k in range(3): await x.fill(f'#vd{k}',f[k])
      await bien(G[0],'verdades en sala, al escribir','verdades_sala_e'); ok('verdades en sala: lo que escribe otro no borra lo mío',await G[0].input_value('#vd2')==F[0][2]); await G[1].locator('.vdf .btn').tap(); await G[0].wait_for_timeout(250); ok('verdades en sala: al llegar algo de otro, sigue escrito',await G[0].input_value('#vd0')==F[0][0]); await G[0].locator('.vdf .btn').tap(); await G[2].locator('.vdf .btn').tap()
      for r in range(3):
        for x in G: await x.wait_for_function(f"RS.d.b.fase==='vota'&&RS.d.b.ro==={r+1}")
        await G[0].wait_for_timeout(300); P=await cual(G,"RS.d.b.pon===RS.d.yo"); V=[x for x in G if x is not P]; ok(f'verdades en sala: quien cuenta no vota ({r})',await P.locator('[data-a=vdok]').count()==0 and all([await x.locator('[data-a=vdok]').count()==1 for x in V])); ok(f'verdades en sala: no viaja cuál es la mentira ({r})',not any([await ev(x,"RS.d.b.me!=null") for x in V])); await V[0].wait_for_timeout(120)
        if r==0: await bien(V[0],'verdades en sala, al votar','verdades_sala_v')
        for x in V: await x.locator('[data-a=vdel][data-v="0"]').tap(); await x.locator('[data-a=vdok]').tap(); await x.wait_for_timeout(60)
        for x in G: await x.wait_for_function("RS.d.b.fase==='res'")
        if r==0: await G[0].wait_for_timeout(200); await bien(G[0],'verdades en sala, al descubrir','verdades_sala_r')
        A2=await cual(G,"RS.d.adm===RS.d.yo"); await A2.locator('[data-v*=seguir]').tap()
      await G[0].wait_for_function("RS.d.fase==='fin'"); ok('verdades en sala: termina',True); await cierra(G)

    async def tutti():
      for w,h in TAM:
        g=await cel(w,h,8); await abre(g,'tutti',ro=3,s=60); q=f'tutti {w} en papel'; await g.screenshot(path=f'{O}tutti_g_{w}.png'); await ev(g,"MO.tutti.tic(SS.gm.g,n=>Math.random()*n|0);DR()"); await bien(g,q,f'tutti_e_{w}'); await g.locator('[data-v*=\'"stop"\']').tap(); await g.wait_for_selector('.tfa'); m=await ev(g,"document.documentElement.scrollWidth>innerWidth"); ok(q+': anotar no se sale de lado',not m); await g.screenshot(path=f'{O}tutti_a_{w}.png',full_page=True); I=g.locator('.tfa input'); await I.nth(0).fill('37'); await I.nth(0).evaluate("e=>e.blur()"); ok(q+': los puntos van de cinco en cinco',await I.nth(0).input_value()=='35',await I.nth(0).input_value()); await g.locator('[data-a=tfmas][data-v="5"]').nth(1).tap(); await g.locator('.tfa .btn').tap(); await g.wait_for_selector('.tft'); (await bien(g,q+', la tabla',f'tutti_t_{w}') if w>320 else await g.screenshot(path=f'{O}tutti_t_{w}.png')); ok(q+': suma',await ev(g,"Object.values(SS.gm.g.pts).sort((a,b)=>b-a).slice(0,2).join()")=='35,5'); await g.locator('[data-v*=corrige]').tap(); await g.wait_for_selector('.tfa'); ok(q+': corregir recuerda lo anotado',await g.locator('.tfa input').nth(0).input_value()=='35'); await g.locator('.tfa .btn').tap(); await recarga(g,q,'JSON.stringify(SS.gm.g.pts)')
        for r in(2,3): await g.locator('[data-v*=seguir]').tap(); await ev(g,"MO.tutti.tic(SS.gm.g,n=>Math.random()*n|0);DR()"); await g.locator('[data-v*=\'"stop"\']').tap(); await g.locator('.tfa .btn').tap(); await g.wait_for_selector('.tft')
        await g.locator('[data-v*=seguir]').tap(); t=await fin(g,q,f'tutti_fin_{w}'); ok(q+': dice cuánto sumó','35 puntos' in t,t[:120]); await g.context.close()
      G=await sala('tutti',3,{'ro':3})
      for x in G: await x.wait_for_function("RS.d.b.fase==='escribe'",timeout=9000)
      L=await ev(G[0],"RS.d.b.l"); await G[1].fill('#tf0',L+'uno'); await G[1].fill('#tf1',L+'dos')
      for k in range(5): await G[0].fill(f'#tf{k}',f'{L}aba{k}')
      await G[0].fill('#tf5','1abc'); await G[0].locator('#tfs').tap(); ok('tutti en sala: con una mala no se puede parar',await ev(G[0],"RS.d.b.fase")=='escribe' and 'no empieza con' in await G[0].inner_text('#toast')); await G[0].fill('#tf5',L+'aba5'); await bien(G[0],'tutti en sala, al escribir','tutti_sala_e'); await G[0].locator('#tfs').tap(); await G[1].wait_for_function("RS.d.b.fase==='alto'"); await G[1].wait_for_timeout(150); ok('tutti en sala: se paran todos',await G[1].locator('#tf0').is_disabled() and await G[1].locator('.tfo').count()==1); await G[1].screenshot(path=f'{O}tutti_sala_stop.png')
      for x in G: await x.wait_for_function("RS.d.b.fase==='revisa'",timeout=9000)
      await G[2].wait_for_timeout(200); ok('tutti en sala: llega lo que cada uno alcanzó a escribir',L+'dos' in await G[2].inner_text('.tfw')); await G[2].screenshot(path=f'{O}tutti_sala_r.png',full_page=True); y=await ev(G[0],"RS.d.yo")
      for x in G[1:]: await x.locator(f'[data-a=tfd][data-v="0"][data-i="{y}"]').tap(); await x.wait_for_timeout(80)
      ok('tutti en sala: si más de la mitad duda, se tacha',await ev(G[0],"RS.d.b.hs[RS.d.yo][0].p")==0); [await x.locator('[data-v*=listo]').tap() for x in G]; await G[0].wait_for_function("RS.d.b.fase==='tabla'"); r=await ev(G[0],"Object.values(RS.d.b.pts).sort((a,b)=>b-a).join()"); ok('tutti en sala: los puntos',r=='50,20,0',r); await G[0].wait_for_timeout(200); await bien(G[0],'tutti en sala, la tabla','tutti_sala_t'); await cierra(G)

    J=dict(cajas=cajas,agua=agua,minas=minas,fusion=fusion,simon=simon,muros=muros,subasta=subasta,verdades=verdades,tutti=tutti)
    for k,f in J.items():
      if not QUE or k in QUE: await f()
    print('MAL',mal,'errores',er); await b.close()
  finally: Z.kill(); W.kill()
asyncio.run(main())
