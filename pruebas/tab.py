import asyncio,subprocess,random,json,time
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(6)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8135','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f)
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa','Diego','Carla','Papá']
    async def boot(n,**k):
      await g.goto('http://localhost:8135'); await g.evaluate("([N,k])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:k})}",[N[:n],k]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    async def fin(): # deja 0.7 s
      await g.click('[data-a=xquit]'); await g.evaluate("()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.xg.left=700;localStorage['tetoca.v1']=JSON.stringify(o)}"); await g.reload(); await g.click('[data-a=xgo2]'); await g.wait_for_selector('.score')
    await boot(3); await g.click('[data-a=tabu]'); print('con 3:',(await st())['scr'],await g.inner_text('#toast'))
    await boot(5,nt=2); await s('x0',True); await g.click('[data-a=tabu]'); await s('x1',True); await g.click('[data-a=xhow]'); await g.wait_for_timeout(250); await s('x2',False); await g.click('.sh .btn.ink'); await g.click('[data-a=xstart]')
    if (await st())['scr']=='xsetup': print(await g.inner_text('#toast'))
    X=(await st())['xg']; T=X['teams']; print('equipos',T,'turnos',[(t['p'],t['t'],t['v']) for t in X['turns']]); assert all(t['p'] in T[t['t']] and t['v'] not in T[t['t']] for t in X['turns'])
    pts=[0,0]; vistas=[]; 
    for k in range(len(X['turns'])):
      if k==0: await g.wait_for_timeout(400); await s('x3')
      await g.click('[data-a=xgo]'); 
      if k==0: await g.wait_for_timeout(400); await s('x4')
      exp=0; pasos=0
      for j in range(9):
        cur=(await st())['xg']['cur']; vistas.append(cur['w']); assert await g.inner_text('.taboo h1')==cur['w'] and await g.locator('.taboo li').count()==5 and await g.locator('.taboo .im').count()==1
        v=random.choice(['ok','ok','mal','paso'])
        if v=='paso' and pasos==3: assert await g.locator('[data-v=paso]').is_disabled(); v='ok'
        await g.click(f'[data-a=xans][data-v={v}]'); await g.click('[data-a=xans][data-v=ok]') if j==0 else None # doble toque ignorado
        pasos+=v=='paso'; exp+={'ok':1,'mal':-1,'paso':0}[v]; await g.wait_for_timeout(470)
      vistas.append((await st())['xg']['cur']['w'])
      if k==0:
        await g.click('[data-a=xquit]'); await g.click('.sh [data-a=close]'); await s('x5'); assert await g.locator('.taboo').count()==0; a=(await st())['xg']['left']; await g.wait_for_timeout(400); assert a==(await st())['xg']['left']; await g.click('[data-a=xgo2]')
      await fin(); G=(await st())['xg']; W=G['turns'][k]['words']; assert len(W)==10 and W[-1]['s']=='no'; got=sum({'ok':1,'mal':-1}.get(w['s'],0) for w in W); assert got==exp,(got,exp)
      if k==0: await s('x6',True); await g.locator('[data-a=xfix]').last.click(); exp+=1
      pts[X['turns'][k]['t']]+=exp; await g.click('[data-a=xnext]')
    assert (await st())['scr']=='xfinal'; await g.wait_for_timeout(500); await s('x7'); R=await g.inner_text('.rank'); print('puntos',pts,R.replace('\n',' ')); assert len(set(vistas))==len(vistas); print('vistas sin repetir',len(vistas))
    # reloj real
    await g.click('[data-a=xsetup]'); await g.click("[data-k=xtime][data-v='60']"); await g.click("[data-k=xn][data-v='3']"); await g.click('[data-a=xstart]'); await g.click('[data-a=xgo]'); t=time.time(); assert await g.locator('.taboo li').count()==3; await g.wait_for_selector('.score',timeout=80000); print('60 s reales:',round(time.time()-t,1))
    # todas las cartas en varias pantallas
    for w,h in ((390,780),(360,640),(320,568),(412,915)):
      await boot(4,xcats=['ninos']); await g.set_viewport_size({'width':w,'height':h}); await g.click('[data-a=tabu]'); await g.click('[data-a=xstart]'); await g.click('[data-a=xgo]')
      bad=await g.evaluate("""()=>{const out=[],A=document.querySelector('.taboo'),H=A.querySelector('h1'),U=A.querySelector('ul'),L=A.querySelector('.tile');for(const w in TABU){H.textContent=w;U.innerHTML=TABU[w].split('|').map(x=>'<li>'+x+'</li>').join('');const a=A.getBoundingClientRect(),u=U.getBoundingClientRect(),t=L.getBoundingClientRect();const z=document.querySelector('.xplay').lastElementChild.getBoundingClientRect();if(u.bottom>a.bottom-4||t.top<a.top||z.bottom>innerHeight+1||document.documentElement.scrollWidth>innerWidth)out.push([w,Math.round(u.bottom-a.bottom),Math.round(z.bottom-innerHeight)])}H.textContent='Portero de fútbol';return out}"""); print(w,h,'no caben',len(bad),bad[:4])
      if w==360: await s('x8')
    await boot(8,nt=4); await g.set_viewport_size({'width':390,'height':780}); await g.evaluate('scrollTo(0,9999)'); await s('y0'); await g.click('[data-a=tabu]'); await g.click('[data-a=xstart]')
    for k in range(4):
      await g.click('[data-a=xgo]'); await g.wait_for_timeout(350); await s(f'y{k+1}'); await fin(); await g.click('[data-a=xnext]')
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
