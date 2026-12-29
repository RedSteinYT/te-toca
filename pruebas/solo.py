import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/so'
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8143','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    shot=lambda n: g.screenshot(path=O+n+'.png')
    async def boot(N,**k):
      await g.goto('http://localhost:8143'); await g.evaluate("([N,k])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:20,scr:'home',set:k})}",[N,k]); await g.reload()
    async def jugar(ok,bad,n=5,cap=False):
      for k in range(n):
        await g.wait_for_selector('.vo button:enabled'); q=(await st())['vg']['q']; assert await g.inner_text('.vt h1')==q['t']; X=await g.inner_text('.vh'); assert not any(x in X for x in ('Lola','Nico','Tú','Sigue '))
        if cap and k==1: await g.wait_for_timeout(500); await shot('1')
        if k<ok: await g.click(f".vo button >> nth={q['o'].index(q['a'])}")
        elif k<ok+bad: await g.click(f".vo button >> nth={next(i for i,o in enumerate(q['o']) if o!=q['a'])}")
        else: await g.click('[data-a=vpass]')
        assert await g.locator('[data-a=vnull]').count()==0
        if cap and k==2: await g.wait_for_timeout(300); await shot('2')
        await g.click('[data-a=vnext]')
      V=(await st())['vg']; assert (await st())['scr']=='vend' and len(V['log'])==n and V['parts'][0]['ok']==ok
      return (await g.inner_text('.turn')).replace('\n',' ')
    await boot(['Lola','Nico','Dante','Mamá'],vn=5); await g.click('[data-a=trivia]'); await g.click('[data-a=vmode][data-v=solo]'); await g.click('[data-a=vhow]'); await g.wait_for_timeout(400); await shot('0'); await g.click('.sh .btn.ink'); await g.click('[data-a=vstart]')
    print(await jugar(3,1,cap=True)); await g.wait_for_timeout(500); await shot('3'); await g.click('[data-a=vlog]'); await g.wait_for_timeout(400); await shot('4'); await g.click('.sh .btn.ink'); await g.wait_for_timeout(400)
    for a in ((4,0),(2,1),(4,1),(5,0),(0,5)): await g.click('[data-a=vstart]'); print(a,await jugar(*a))
    await g.click('[data-a=vstart]'); await g.wait_for_selector('.vo'); q=(await st())['vg']['q']['t']; await g.reload(); assert (await st())['scr']=='vready' and (await st())['vg']['q']['t']!=q; await g.wait_for_timeout(300); await shot('5'); await g.click('[data-a=vgo]'); await g.click('[data-a=vquit]'); await g.click('[data-a=vbye]'); assert (await st())['scr']=='vsetup'
    for w,h in ((320,568),(360,640),(390,780)):
      await g.set_viewport_size({'width':w,'height':h}); await boot([],vn=15); await g.click('[data-a=trivia]'); await g.click('[data-a=vstart]'); m=[]
      for k in range(15):
        await g.wait_for_selector('.vo button:enabled')
        for f in (0,1):
          m.append(await g.evaluate("()=>{const u=[...document.querySelectorAll('.vq .btn')].pop().getBoundingClientRect(),h=document.querySelector('.vt h1').getBoundingClientRect(),o=document.querySelector('.vo').getBoundingClientRect(),t=document.querySelector('.vq .top');return Math.max(u.bottom-innerHeight,h.bottom-o.top,document.documentElement.scrollWidth-innerWidth,t.scrollWidth-t.clientWidth)}"))
          if not f: await g.click('.vo button >> nth=0')
        await g.click('[data-a=vnext]')
      await g.wait_for_timeout(400)
      if w==320: await shot('6')
      print(w,'peor desborde',max(m),await g.evaluate("[document.documentElement.scrollWidth,document.documentElement.scrollHeight]"))
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
