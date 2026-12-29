import asyncio,subprocess,random,json,time
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(5)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8131','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f)
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa','Diego','Carla','Papá','Tía Nely']
    async def boot(n,**k):
      await g.goto('http://localhost:8131'); await g.evaluate("([N,k])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:k})}",[N[:n],k]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    corto=lambda ms: g.evaluate("ms=>{const R=Math.random;window.__r=R}",ms)
    await boot(4); await s('b0',True); await g.click('[data-a=bomba]'); await s('b1',True); await g.click('[data-a=bhow]'); await g.wait_for_timeout(250); await s('b2'); await g.click('.sh .btn.ink')
    await g.click('[data-a=kmove][data-v="0"][data-d="1"]'); await g.click('[data-a=bstart]'); G=(await st())['bg']; assert G['order']==[2,1,3,4]; await g.wait_for_timeout(200); await s('b3')
    q=G['q']; await g.click('[data-a=bswap]'); assert (await st())['bg']['q']!=q
    await g.click('[data-a=blight]'); await g.wait_for_timeout(700); await s('b4'); G=(await st())['bg']; o=G['order']; t0=G['turn']
    await g.click('[data-a=bpass]'); await g.click('[data-a=bpass]'); G=(await st())['bg']; assert G['turn']==o[(o.index(t0)+1)%4],'doble toque'; 
    await g.click('[data-a=bback]'); assert (await st())['bg']['turn']==t0; await g.wait_for_timeout(650); await g.click('[data-a=bpass]')
    await g.click('[data-a=bpause]'); a=(await st())['bg']['left']; await g.wait_for_timeout(600); assert (await st())['bg']['left']==a; await s('b5'); await g.reload(); assert (await st())['scr']=='bplay' and await g.locator('[data-a=bgo]').count()==1; await g.click('[data-a=bgo]')
    # partida entera con mecha acortada
    async def cortar(): 
      await g.click('[data-a=bpause]'); await g.evaluate("()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.bg.left=900;o.bg.total=30000;localStorage['tetoca.v1']=JSON.stringify(o)}"); await g.reload(); await g.click('[data-a=bgo]')
    await cortar(); await g.wait_for_selector('.boom'); await g.wait_for_timeout(700); await s('b6'); G=(await st())['bg']; h=G['hit']; assert h==G['turn']
    await g.click('[data-a=bwho]'); x=[i for i in o if i!=h][0]; await g.click(f'[data-a=bhit][data-v="{x}"]'); assert (await st())['bg']['hit']==x; await g.click('[data-a=bnext]'); G=(await st())['bg']; assert G['lives'][str(x)]==2 and G['turn']==x and sum(G['lives'].values())==11
    n=1; vist=[G['q'][0]]
    while True:
      await g.click('[data-a=blight]'); 
      for _ in range(random.randrange(3)): await g.wait_for_timeout(620); await g.click('[data-a=bpass]')
      G0=(await st())['bg']; assert G0['lives'][str(G0['turn'])]>0; await cortar(); await g.wait_for_selector('.boom'); n+=1; h=(await st())['bg']['hit']; await g.click('[data-a=bnext]'); G=(await st())['bg']; assert G['lives'][str(h)]==G0['lives'][str(h)]-1
      if (await st())['scr']=='bend': break
      assert G['lives'][str(G['turn'])]>0; vist.append(G['q'][0])
    await g.wait_for_timeout(500); await s('b7'); assert len(set(vist))==len(vist); print('rondas',n,'ganador',[i for i in G['lives'] if G['lives'][i]>0],'cayeron',G['out'])
    # tiempos reales de mecha
    await g.click('[data-a=bsetup]'); 
    for f,(lo,hi) in dict(corta=(12,30),normal=(22,55),larga=(40,90)).items():
      await g.click(f'[data-k=bfuse][data-v={f}]'); L=[]
      for _ in range(40): await g.click('[data-a=bstart]'); L.append((await st())['bg']['total']/1000); await g.click('[data-a=bquit]'); await g.click('[data-a=bsetup2]')
      assert min(L)>=lo and max(L)<=hi; print(f,round(min(L)),round(max(L)))
    # explosion real sin tocar nada: exacta
    await g.click('[data-k=bfuse][data-v=corta]'); await g.click('[data-k=bmode][data-v=sil]'); await g.click('[data-a=bstart]'); T=(await st())['bg']['total']/1000; await g.click('[data-a=blight]'); t=time.time(); await g.wait_for_timeout(400); await s('b8'); await g.wait_for_selector('.boom',timeout=40000); print('mecha',round(T,2),'exploto a',round(time.time()-t,2))
    # textos en pantalla chica con 10 jugadores
    for w,h in ((360,640),(320,568)):
      await boot(10,blives=5); await g.set_viewport_size({'width':w,'height':h}); await g.click('[data-a=bomba]'); await g.click('[data-a=bstart]'); await g.click('[data-a=blight]'); await g.click('[data-a=bpause]'); await g.click('[data-a=bgo]')
      bad=await g.evaluate("""()=>{const out=[];const c=document.querySelector('.cons');for(const l of ['ninos','todos'])for(const q of BOMBA.cat[l]){c.textContent=q[0];const h=document.querySelector('[data-a=bback]').getBoundingClientRect();if(h.bottom>innerHeight+1||document.documentElement.scrollWidth>innerWidth)out.push([q[0],Math.round(h.bottom-innerHeight)])}return out}"""); print(w,h,'no caben',len(bad),bad[:3])
      await g.evaluate("document.querySelector('.cons').textContent='Palabras que se dicen al golpearse el dedo'"); 
      if w==360: await s('b9')
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
