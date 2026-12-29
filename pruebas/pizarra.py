# La pizarra (Dibuja y adivina, Teléfono malogrado) dibuja con el dedo aunque el celular falle: puntero cortado, sin movimientos, puntos imposibles, trazo que nunca termina
import asyncio,subprocess,sys,os
from collections import Counter
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); mal=[]; er=[]
TINTA="(()=>{const e=document.querySelector('#gcv');if(!e)return -1;const c=e.getContext('2d').getImageData(0,0,1000,1000).data;let n=0;for(let i=0;i<c.length;i+=40)n+=c[i]<200||c[i+1]<200;return n})()"
async def main():
  Z=subprocess.Popen(['node',R+'/servidor/server.js'],env={**os.environ,'PORT':'8792','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8391','-d',R+'/app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  aj=open(R+'/app/app.js').read().replace('const rurl =','window.RS=RS; window.SS=S; window.AA_=()=>{keep()}; const rurl =',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def tel(i,mov):
      c=await b.new_context(viewport={'width':393,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2.75,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8792";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      await g.goto('http://localhost:8391/'); await g.evaluate("i=>localStorage['tetoca.v1']=JSON.stringify({players:['Nico','Lola','Dante','Rosa'].map((n,k)=>({id:k+1,name:n,on:true,c:k})),nid:12,scr:'home',set:{recno:1,rme:{n:'Tel'+i,c:i}}})",i); await g.reload(); await g.wait_for_timeout(1300); return g
    async def dedo(g,n=3):
      s=await g.context.new_cdp_session(g); B=await g.locator('#gcv').bounding_box(); await g.evaluate("()=>{window.__e=[];for(const k of ['pointerdown','pointerup','pointercancel','pointermove'])addEventListener(k,o=>__e.push(k),{capture:true,passive:true})}"); r=[await g.evaluate(TINTA)]
      for v in range(n):
        x,y=B['x']+50+v*30,B['y']+50+v*20; await s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        for q in range(14): await s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+q*12,'y':y+q*13}]}); await g.wait_for_timeout(25)
        await s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await g.wait_for_timeout(200); r.append(await g.evaluate(TINTA))
      return r,dict(Counter(await g.evaluate('__e')))
    MAN={'normal':'',
     'puntero cancelado al empezar':"addEventListener('pointerdown',o=>{const e=o.target;setTimeout(()=>e.isConnected&&e.dispatchEvent(new PointerEvent('pointercancel',{pointerId:o.pointerId,bubbles:true})),30)},true)",
     'sin pointermove':"addEventListener('pointermove',o=>o.stopImmediatePropagation(),true)",
     'sin puntero':"for(const k of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(k,o=>{if(o.target.id==='gcv')o.stopImmediatePropagation()},true)",
     'puntos juntos corridos':"PointerEvent.prototype.getCoalescedEvents=function(){return [{clientX:this.clientX*2.75,clientY:this.clientY*2.75}]}",
     'puntos juntos sin numero':"PointerEvent.prototype.getCoalescedEvents=function(){return [{clientX:NaN,clientY:NaN}]}",
     'nunca avisa que terminó':"for(const k of ['pointerup','touchend'])addEventListener(k,o=>{if(o.target.id==='gcv')o.stopImmediatePropagation()},true)",
     'sin captura':"Element.prototype.setPointerCapture=()=>{throw new Error('no')}"}
    for j in ('pinta','tele'):
      for nom,inj in MAN.items():
        g=await tel(0,'no-preference')
        if inj: await g.context.add_init_script(inj); await g.reload(); await g.wait_for_timeout(1000)
        await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(600); await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(800)
        for _ in range(8):
          if await g.locator('#gcv').count(): break
          for q in ('[data-a=gver]','.tlo .btn','.jel .btn','button:has-text("Empezar a dibujar")'):
            if await g.locator(q).count(): await g.locator(q).first.tap(); break
          await g.wait_for_timeout(600)
        await g.wait_for_timeout(400); r,n=await dedo(g); bien=all(b-a>300 for a,b in zip(r,r[1:])); print('bien' if bien else 'FALLO',j,'|',nom,'|',r); bien or mal.append((j,nom,r)); await g.context.close()
    # y en sala, los demás lo ven igual que quien dibuja
    for nom in ('normal','puntero cancelado al empezar','sin pointermove','sin puntero','puntos juntos corridos','puntos juntos sin numero'):
      G=[await tel(i,'reduce') for i in range(3)]; A=G[0]
      if MAN[nom]:
        for f in G: await f.context.add_init_script(MAN[nom]); await f.reload(); await f.wait_for_timeout(900)
      await A.locator('.gamecard[data-a=pinta]').tap(); await A.wait_for_timeout(400); await A.locator('[data-a=modo][data-v=sala]').tap(); await A.wait_for_timeout(300); await A.locator('.foot [data-a=rcrear]').tap(); await A.wait_for_selector('.rlb'); c=await A.evaluate('RS.d.sala')
      for f in G[1:]: await f.locator('[data-a=runir]').tap(); await f.fill('#rcod',c); await f.locator('[data-f=rcod] .btn').tap(); await f.wait_for_selector('.rlb')
      await A.wait_for_function('RS.d.jug.length===3'); await A.locator('[data-a=rgo]').tap(); await A.wait_for_function("RS.d.fase==='juego'"); await A.wait_for_timeout(700)
      f=[f for f in G if await f.evaluate("RS.d.b.turno===RS.d.yo")][0]; await f.locator('.jel .btn').first.tap(); [await q.wait_for_selector('#gcv') for q in G]; await f.wait_for_timeout(400); r,n=await dedo(f); await f.wait_for_timeout(500); v=[await q.evaluate(TINTA) for q in G]; bien=min(v)>2000 and not await f.evaluate('RS.hold'); print('bien' if bien else 'FALLO','sala |',nom,'|',v); bien or mal.append(('sala',nom,v)); [await q.context.close() for q in G]
    # se acaba el tiempo con el dedo puesto: lo de una hoja no cae en la siguiente
    g=await tel(0,'reduce'); await g.locator('.gamecard[data-a=pinta]').tap(); await g.wait_for_timeout(500); await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(500); await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(300); await g.locator('.jel .btn').first.tap(); await g.wait_for_selector('#gcv.yo'); await g.wait_for_timeout(300)
    s=await g.context.new_cdp_session(g); B=await g.locator('#gcv').bounding_box(); X=lambda q:[{'x':B['x']+50+q*8,'y':B['y']+50+q*8}]; await s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':X(0)}); [await s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':X(q)}) for q in range(1,8)]
    await g.evaluate("()=>{MO.pinta.tic(SS.gm.g,Math.random);SS.gm.ck=null;AA_()}"); await g.wait_for_timeout(400); [await s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':X(q)}) for q in range(8,16)]; await s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await g.wait_for_timeout(300)
    await g.locator('.jbo').first.tap(); await g.wait_for_timeout(500)
    if await g.locator('[data-a=gver]').count(): await g.locator('[data-a=gver]').tap(); await g.wait_for_timeout(300)
    await g.locator('.jel .btn').first.tap(); await g.wait_for_selector('#gcv.yo'); await g.wait_for_timeout(400); t=await g.evaluate(TINTA); print('bien' if t==0 else 'FALLO','la hoja siguiente sale limpia',t); t==0 or mal.append(('hoja',t)); r,n=await dedo(g,2); r[-1]>1000 or mal.append(('hoja2',r)); print('y se dibuja en ella',r)
    await b.close()
  print('MAL',mal,'errores',er); W.kill(); Z.kill()
try: asyncio.run(asyncio.wait_for(main(),280))
finally: subprocess.run("fuser -k 8391/tcp 8792/tcp",shell=True,stderr=-3,stdout=-3)
