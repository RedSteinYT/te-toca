import asyncio,subprocess,random,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(7)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8137','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f)
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa','Diego','Carla','Papá','Tía Nely']
    async def boot(n,**k):
      await g.goto('http://localhost:8137'); await g.evaluate("([N,k])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:k})}",[N[:n],k]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    await boot(5,qmax=10); await g.evaluate('scrollTo(0,9999)'); await s('q0'); await g.click('[data-a=probable]'); await s('q1',True); assert await g.get_attribute('[data-v=picantes]','aria-pressed')=='false'
    await g.click('[data-a=qmine]'); await g.fill('#qin','¿Quién es más probable que Se robe el pavo?'); await g.keyboard.press('Enter'); await g.fill('#qin','que <b>cante</b> dormido...'); await g.keyboard.press('Enter'); print((await st())['qmine'],(await st())['set']['qcats']); await g.wait_for_timeout(250); await s('q2'); await g.click('.sh .btn.ink'); await g.click('[data-v=picantes]')
    await g.click('[data-a=qstart]'); await g.wait_for_timeout(200); await s('q3'); vis=[]; cnt={i:0 for i in range(1,6)}
    for k in range(10):
      if k==2: await g.click('[data-a=qskip]')
      q=(await st())['qg']['cur']['t']; vis.append(q); await g.click('[data-a=qgo]')
      if k==0: await g.wait_for_timeout(500); await s('q4'); await g.wait_for_timeout(2150); await s('q5')
      if k==1: await g.reload(); assert (await g.inner_text('.qfr h1'))==q+'?'; await g.click('[data-a=qgo]')
      await g.wait_for_selector('[data-a=qhit]',timeout=6000); a=random.sample(range(1,6),2 if k==3 else 1)
      for i in a: await g.click(f'[data-a=qsel][data-v="{i}"]'); cnt[i]+=1
      if k in(0,3): await s('q6' if k==0 else 'q6b')
      await g.click('[data-a=qhit]'); 
      if k==0: await g.wait_for_timeout(400); await s('q7')
      if k==3: await s('q7b')
      await g.click('[data-a=qnext]')
    assert (await st())['scr']=='qend' and len(set(vis))==10; await g.wait_for_timeout(500); await s('q8',True)
    t=await g.locator('.rows .nm span').all_inner_texts(); n=await g.locator('.rows .line strong').all_inner_texts(); print('titulos',t,n,cnt); assert sorted(map(int,n))==sorted(cnt.values()) and await g.locator('b b').count()==0
    # 240 frases sin repetir y todas caben
    for w,h in ((390,780),(360,640),(320,568)):
      await boot(4,qcats=['familia','navidad','picantes','quepasa','ninos'],qmax=0); await g.set_viewport_size({'width':w,'height':h}); await g.click('[data-a=probable]'); await g.click('[data-a=qstart]')
      if w==390:
        L=[]
        for _ in range(240): L.append((await st())['qg']['cur']['t']); await g.click('[data-a=qskip]')
        print('sin repetir',len(set(L)))
      bad=await g.evaluate("()=>{const o=[],H=document.querySelector('.qfr h1');for(const k in PROB)for(const [t] of PROB[k]){H.textContent=t+'?';const z=document.querySelector('[data-a=qskip]').getBoundingClientRect();if(z.bottom>innerHeight+1||document.documentElement.scrollWidth>innerWidth)o.push(t)}return o}"); print(w,h,'no caben',len(bad),bad[:2])
    await boot(10); await g.set_viewport_size({'width':360,'height':640}); await g.click('[data-a=probable]'); await g.click('[data-a=qstart]'); await g.click('[data-a=qgo]'); await g.wait_for_selector('[data-a=qhit]'); await s('q9'); await g.click('[data-a=qquit]'); await g.click('[data-a=qbye]'); assert (await st())['scr']=='qsetup'
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
