# El dibujo de una partida nunca aparece en otra, ni pasando el celular ni en salas; y la hoja se ve entera
import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
TINTA="(()=>{const e=document.querySelector('#gcv');if(!e)return -1;const c=e.getContext('2d').getImageData(0,0,1000,1000).data;let n=0;for(let i=0;i<c.length;i+=40)n+=c[i]<200;return n})()"
async def main():
  Z=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.RS=RS; window.SS=S; const rurl =',1); mal=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def tel(i,w=390,h=780):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(7000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      await g.goto('http://localhost:8152/'); await g.evaluate("i=>localStorage['tetoca.v1']=JSON.stringify({players:['Nico','José Ángel','Cristóbal','Valentina','Ramiro','Daniela','José','Elisa'].map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:12,scr:'home',set:{rme:{n:'Tel'+i,c:i}}})",i); await g.reload(); return g
    async def raya(g):
      B=await g.locator('#gcv').bounding_box(); await g.mouse.move(B['x']+40,B['y']+40); await g.mouse.down()
      for q in range(12): await g.mouse.move(B['x']+40+q*14,B['y']+40+q*16); await g.wait_for_timeout(15)
      await g.mouse.up(); await g.wait_for_timeout(120)
    tinta=lambda g:g.evaluate(TINTA)
    def ok(n,v,q): print(n,v); (q(v) or mal.append(n))
    async def elige(g):
      await g.wait_for_timeout(350)
      if await g.locator('[data-a=gver]').count(): await g.locator('[data-a=gver]').tap()
      await g.locator('.jel .btn').first.tap(); await g.wait_for_selector('#gcv')
    for w,h in ((390,780),(393,873),(360,640),(320,568)):
      g=await tel(0,w,h); await g.locator('.gamecard[data-a=pinta]').tap(); await g.locator('.foot [data-a=gstart]').tap(); await elige(g); ok('hoja limpia',await tinta(g),lambda v:v==0); await raya(g); ok('dibujado',await tinta(g),lambda v:v>50)
      m=await g.evaluate("(()=>{const c=document.querySelector('#gcv').getBoundingClientRect(),k=document.querySelector('.kpanel').getBoundingClientRect();return [Math.round(c.width),Math.round(k.top-c.bottom),Math.round(innerHeight-k.bottom),document.documentElement.scrollHeight-innerHeight]})()"); ok(f'{w}x{h} hoja, hueco con panel, resto, desborde',m,lambda v:v[1]>=0 and v[3]<=1)
      await g.screenshot(path=f'/tmp/dj_{w}_1.png'); await g.locator('[data-a=gacer]').tap(); await g.wait_for_timeout(150); await g.screenshot(path=f'/tmp/dj_{w}_2.png'); await g.locator('.sh .ico[data-a=close]').tap(); ok('sigue tras cerrar',await tinta(g),lambda v:v>50)
      if w==390:
        await g.locator('[data-a=gquit]').tap(); await g.locator('[data-a=gbye]').tap(); await g.locator('.foot [data-a=gstart]').tap(); await elige(g); ok('otra partida',await tinta(g),lambda v:v==0); await raya(g)
        await g.locator('[data-a=gacer]').tap(); await g.locator('[data-a=gacerto]').nth(1).tap(); await g.wait_for_timeout(200); print(await g.inner_text('.kpanel .ut')); ok('se muestra al acertar',await tinta(g),lambda v:v>50); await g.locator('.jbo').tap(); await elige(g); ok('dibujo 2',await tinta(g),lambda v:v==0)
        await raya(g); await g.locator('[data-a=gacer]').tap(); await g.evaluate("(()=>{SS.gm.hasta=Date.now()})()"); await g.locator('[data-a=close]').first.tap()
      await g.context.close()
    # salas: dos salas seguidas y revancha
    G=[await tel(i) for i in range(3)]; A=G[0]
    async def sala():
      await A.locator('.gamecard[data-a=pinta]').tap(); await A.locator('[data-a=modo][data-v=sala]').tap(); await A.locator('.foot [data-a=rcrear]').tap(); await A.wait_for_selector('.rlb'); c=await A.evaluate('RS.d.sala')
      for f in G[1:]: await f.locator('[data-a=runir]').tap(); await f.fill('#rcod',c); await f.locator('[data-f=rcod] .btn').tap(); await f.wait_for_selector('.rlb')
      await A.wait_for_function('RS.d.jug.length===3'); await A.locator('[data-a=rgo]').tap(); await A.wait_for_function("RS.d.fase==='juego'")
    async def turno():
      while True:
        for f in G:
          if await f.evaluate("RS.d.b&&RS.d.b.turno===RS.d.yo"): return f
        await A.wait_for_timeout(50)
    for v in (1,2):
      await sala(); D=await turno(); await D.locator('.jel .btn').first.tap(); [await f.wait_for_selector('#gcv') for f in G]; await A.wait_for_timeout(250); ok(f'sala {v}: hojas limpias',[await tinta(f) for f in G],lambda v:v==[0,0,0]); await raya(D); await A.wait_for_timeout(300); ok(f'sala {v}: se ve en los tres',[await tinta(f) for f in G],lambda v:min(v)>50)
      R=[f for f in G if f is not D][0]; await R.reload(); await R.wait_for_selector('#gcv'); await R.wait_for_timeout(400); ok('al volver lo recupera',await tinta(R),lambda v:v>50)
      for f in G[::-1]:
        await f.wait_for_timeout(250)
        if await f.evaluate("!document.querySelector('#sheet').hidden"): await f.locator('#sheet .btn').last.tap()
        await f.locator('[data-a=rexit]').first.tap(); await f.locator('[data-a=rbye]').tap(); await f.locator('.top [data-a=home]').tap()
    print('MAL',mal,'errores',er); await b.close()
  Z.kill(); W.kill()
try: asyncio.run(asyncio.wait_for(main(),120))
finally: subprocess.run("fuser -k 8152/tcp 8795/tcp",shell=True,stderr=-3,stdout=-3)
