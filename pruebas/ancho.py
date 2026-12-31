# Mientras todo se mueve, la pantalla nunca se ensancha ni hace scroll de costado
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
N=['Lola','Nico','Dante','Mamá','Nino','Abuela Rosa','Diego']
V="()=>{window.__w=0;window.__q=[];(function f(){const e=document.documentElement,x=Math.max(e.scrollWidth-innerWidth,document.body.scrollWidth-innerWidth,scrollX);if(x>window.__w){window.__w=x;window.__q.push([SS.scr,x])}requestAnimationFrame(f)})()}"
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8165','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN; const rurl =',1); AUTO=open('pruebas/mesas.py').read().split("AUTO='''")[1].split("'''")[0]; ju=open('app/juegos.js').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def abre(n,**k):
      c=await b.new_context(viewport={'width':360,'height':640},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto('http://localhost:8165'); await g.evaluate("([N,k])=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:30,scr:'home',set:k})",[N[:n],k]); await g.reload(); await g.evaluate(V); return g
    async def dice(k,g): print(k,await g.evaluate("window.__w"),await g.evaluate("JSON.stringify(window.__q)"),flush=True); await g.context.close()
    async def T(g,*L):
      for s in L: await g.locator(s).first.tap(); await g.wait_for_timeout(520)
    async def pasa(g,n):
      for _ in range(n): B=await g.locator('#hold').bounding_box(); await g.mouse.move(B['x']+60,B['y']+90); await g.mouse.down(); await g.wait_for_timeout(120); await g.mouse.up(); await T(g,'#seen')
    g=await abre(4); await T(g,'[data-a=impostor]','[data-a=istart]'); await pasa(g,4); await T(g,'[data-a=ivote]','[data-a=ipick]'); await g.wait_for_timeout(1800); await dice('impostor',g)
    g=await abre(3); await T(g,'[data-a=poker]','[data-a=kdeck][data-v=cel]','[data-a=kstart]'); await pasa(g,3); await g.wait_for_timeout(900); await T(g,'[data-a=kact][data-v=fold]'); await dice('poker',g)
    g=await abre(4); await T(g,'[data-a=bomba]','[data-a=bstart]','[data-a=blight]','[data-a=bpass]'); await g.wait_for_timeout(400); await T(g,'[data-a=bpass]'); await dice('bomba',g)
    g=await abre(4); await T(g,'[data-a=probable]','[data-a=qstart]','[data-a=qgo]'); await g.wait_for_selector('[data-a=qhit]'); await T(g,'[data-a=qsel]','[data-a=qhit]'); await g.wait_for_timeout(1500); await T(g,'[data-a=qnext]'); await dice('probable',g)
    g=await abre(4); await T(g,'[data-a=tabu]','[data-a=xstart]','[data-a=xgo]','[data-a=xans][data-v=ok]','[data-a=xans][data-v=mal]','[data-a=xans][data-v=paso]'); await dice('prohibida',g)
    g=await abre(7); await T(g,'[data-a=lobo]','[data-a=lstart]'); await pasa(g,6); await T(g,'[data-a=lgo]'); await g.wait_for_timeout(1500); await T(g,'[data-a=lstep]'); await dice('lobo',g)
    g=await abre(3); await T(g,'[data-a=bingo]','[data-a=nlob]','[data-a=ngo]'); await g.wait_for_timeout(500); await T(g,'[data-a=nnext]','[data-a=nnext]'); await dice('bingo',g)
    g=await abre(3); await T(g,'[data-a=trivia]','[data-a=vstart]','[data-a=vgo]','.vo button','[data-a=vnext]'); await dice('trivia',g)
    g=await abre(3); await T(g,'[data-a=burra]','[data-a=ustart]')
    for _ in range(40):
      x=g.locator('.ur button, .um .si')
      if await g.evaluate("SS.ug&&SS.ug.g.turno==='uyo'&&AAN.queda()<5") and await x.count(): await x.first.tap()
      await g.wait_for_timeout(250)
    await dice('burra',g)
    for j,n in (('locos',7),('pesca',5),('casino',12),('dados',4),('ludo',10),('damas',5),('reversi',8),('backgammon',9),('ajedrez',5),('cuatro',5),('naval',5),('bj',6),('misterio',10),('escalera',1),('seis',1),('cajas',4),('agua',5),('minas',0),('simon',3),('fusion',0),('muros',5),('tutti',0),('verdades',0),('subasta',0),('hanoi',0),('desliza',0),('nono',0),('atasco',0),('conecta',0),('tubos',0)):
      g=await abre(3); await T(g,f'.gamecard[data-a={j}]','.foot .btn'); k=0
      for _ in range(500):
        if k>=n or not await g.evaluate("!!SS.gm&&!SS.gm.g.fin"): break
        if await g.evaluate("AAN.queda()<5&&MO[SS.gm.j].quien(SS.gm.g).includes('uyo')"): await g.evaluate(AUTO); k+=1
        await g.wait_for_timeout(60)
      await g.wait_for_timeout(900); await dice(j,g)
    print('errores',er); await b.close()
  W.kill()
asyncio.run(main())
