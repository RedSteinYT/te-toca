# El dedo de verdad: los juegos donde se arrastra, con los eventos táctiles de Chrome y no con el mouse. Si a un tablero le falta touch-action, el celular se queda con el gesto y la jugada se pierde
import asyncio,subprocess,os
from playwright.async_api import async_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DONDE="""j=>{const R=q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]},g=SS.gm.g,o=g.sol&&g.sol[0];
  if(j==='nono')return [R('.ngg [data-i="3"]'),R('.ngg [data-i="73"]')];
  if(j==='conecta'){const c=document.querySelector('.cxt'),q=c.getBoundingClientRect(),v=c.viewBox.baseVal.width,z=q.width/v,u=(v-6)/5;return o[0].map(i=>[q.x+z*(3+(i%5+.5)*u),q.y+z*(3+((i/5|0)+.5)*u)])}
  if(j==='atasco'){const e=[...document.querySelectorAll('.axc')].find(e=>+e.dataset.b<+e.dataset.p||+e.dataset.e>+e.dataset.p),r=e.getBoundingClientRect(),z=document.querySelector('.axp i').getBoundingClientRect().width,k=(+e.dataset.e>+e.dataset.p?1:-1)*z,x=r.x+r.width/2,y=r.y+r.height/2;return [[x,y],e.dataset.o==='1'?[x,y+k]:[x+k,y]]}
  if(j==='desliza'){const z=g.j.uyo.s.indexOf(0),y=z/3|0,a=R(`.dzt [data-v="${y<2?z+3:z-3}"]`);return [a,[a[0],a[1]+(y<2?-1:1)*a[3]*.6]]}
  if(j==='hanoi')return [R('.hnb [data-v="0"]'),R('.hnb [data-v="2"]')];
  const a=R('.fsb'),k=[[-1,0],[1,0],[0,-1],[0,1]].find(([x,y])=>{const c=JSON.parse(JSON.stringify(g));return !MO.fusion.mover(c,'uyo',{a:'va',L:x<0?'0':x>0?'1':y<0?'2':'3'},n=>Math.random()*n|0)&&1})||[1,0];return [a,[a[0]+k[0]*90,a[1]+k[1]*90]]}"""
async def main():
  s=open('app/app.js',encoding='utf8').read().replace('const rurl =','window.SS=S;window.AA=A;window.DR=draw;const rurl =',1); W=subprocess.Popen(['python3','-m','http.server','8398','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.6); er=[]; mal=[]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for j,cf in(('nono',{'l':10}),('conecta',{'l':5}),('atasco',{'nv':1}),('desliza',{'l':3}),('hanoi',{'d':3}),('fusion',{})):
      for w,h in((360,640),(393,820)):
        c=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=s,content_type='text/javascript')); await g.goto('http://localhost:8398/'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({players:[],nid:20,scr:'home',set:{recu:false}})"); await g.reload(); await g.wait_for_timeout(300); await g.evaluate(f"AA['{j}']()")
        for k,v in cf.items(): await g.evaluate(f"SS.set.rcfgs['{j}'].{k}={v}")
        await g.evaluate("DR()"); await g.locator('.foot [data-a=gstart]').tap(); await g.wait_for_timeout(1500); d=await c.new_cdp_session(g); P=await g.evaluate(DONDE,j); est="JSON.stringify(SS.gm.g.j.uyo)"; a=await g.evaluate(est)
        t=lambda k,q:d.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if q is None else [{'x':q[0],'y':q[1]}]})
        await t('touchStart',P[0]); L=P[0]
        for q in P[1:]:
          for k in range(1,9): await t('touchMove',[L[0]+(q[0]-L[0])*k/8,L[1]+(q[1]-L[1])*k/8]); await g.wait_for_timeout(9)
          L=q
        await t('touchEnd',None); await g.wait_for_timeout(500); si=await g.evaluate(f"typeof SS==='object'&&{est}!=={a!r}")
        if j=='nono' and si: # la goma borra lo que encuentra en el camino, aunque empiece en una casilla vacía
          await g.locator('[data-a=ngm][data-v="0"]').tap(); await g.wait_for_timeout(120); Q=await g.evaluate("['93','3'].map(i=>{const r=document.querySelector(`.ngg [data-i=\"${i}\"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})"); n="(SS.gm.g.j.uyo.s.match(/1/g)||[]).length"; n0=await g.evaluate(n); await t('touchStart',Q[0])
          for k in range(1,13): await t('touchMove',[Q[0][0],Q[0][1]+(Q[1][1]-Q[0][1])*k/12]); await g.wait_for_timeout(9)
          await t('touchEnd',None); await g.wait_for_timeout(400); n1=await g.evaluate(n); si=n0>=6 and n1==0; print('bien ' if si else 'MAL  ','nono borrar',w,n0,n1)
        print('bien ' if si else 'MAL  ',j,w); si or mal.append((j,w)); await c.close()
    await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
