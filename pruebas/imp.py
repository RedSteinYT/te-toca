import asyncio,subprocess,random
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8126','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.on('response',lambda r:r.status>=400 and er.append(r.url)); s=lambda n:g.screenshot(path=O+n+'.png')
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa','Diego','Carla','Papá']
    async def boot(n,extra=''):
      await g.goto('http://localhost:8126'); await g.evaluate("([N,x])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:{}})}",[N[:n],extra]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    async def reparto(shots=False):
      o=(await st())['ig']; vis=[]; di=dw=False
      for k in range(len(o['ord'])):
        assert await g.evaluate("getComputedStyle(document.querySelector('#seen')).visibility")=='hidden'
        if shots and k==0: await s('i2')
        x=(await g.wait_for_timeout(460),await g.locator('#hold').bounding_box())[1]; await g.mouse.move(x['x']+150,x['y']+200); await g.mouse.down(); await g.wait_for_timeout(120)
        t=await g.inner_text('.front h1'); bx=await g.evaluate("(()=>{const r=document.querySelector('.front .tile').getBoundingClientRect(),h=document.querySelector('.front h1').getBoundingClientRect();return [r.x,r.y,r.width,h.y,h.height].map(Math.round).join()})()")
        vis.append((o['ord'][k],t,bx))
        if shots and t=='Eres impostor' and not di: await s('i3'); di=True
        if shots and t!='Eres impostor' and not dw: await g.wait_for_timeout(300); await s('i4'); dw=True
        await g.mouse.up(); assert await g.locator('.front').count()==0
        await g.click('#seen')
      imp=[i for i,t,_ in vis if t=='Eres impostor']; assert sorted(imp)==sorted(o['imp']),(imp,o['imp']); assert {t for i,t,_ in vis if i not in imp}=={o['w']}
      return o,len({b for *_,b in vis})
    await boot(0); await g.click('[data-a=impostor]'); print('sin jugadores abre lista', await g.locator('#pname').count())
    await boot(5); await s('i0'); await g.click('[data-a=impostor]'); await s('i1'); await g.click('[data-a=istart]'); o,geo=await reparto(True); print('mismas medidas para todos',geo==1)
    await g.wait_for_timeout(1200); await s('i5'); await g.click('[data-a=ivote]'); await s('i6')
    ino=[i for i in o['ord'] if i not in o['imp']]
    await g.click(f'[data-a=ipick][data-v="{ino[0]}"]'); await g.wait_for_timeout(1700); await s('i7'); await g.click('[data-a=iagain]'); await g.click('[data-a=ivote]'); print('votables',await g.locator('[data-a=ipick]').count())
    await g.click(f'[data-a=ipick][data-v="{o["imp"][0]}"]'); await g.wait_for_timeout(1700); await s('i8'); await g.click('[data-v=inocentes]'); await g.wait_for_timeout(400); await s('i9'); print('pts',(await st())['ipts'],o['imp'])
    await g.click('[data-a=istart]'); o,_=await reparto(); await g.click('[data-a=ivote]')
    for x in [i for i in o['ord'] if i not in o['imp']]:
      await g.click(f'[data-a=ipick][data-v="{x}"]'); await g.wait_for_timeout(1700)
      if await g.locator('[data-a=iagain]').count(): await g.click('[data-a=iagain]'); await g.click('[data-a=ivote]')
      else: break
    await s('i10'); print('gana impostor', (await st())['ig']['win'])
    # muchas rondas con 9 jugadores: numero correcto de impostores, sin repetir
    await boot(9); await g.click('[data-a=impostor]'); print('sugeridos',(await st())['set']['imps']); await g.click('button[data-k=ihint][data-v=false]'); W=[];K=set();F=set()
    for r in range(12):
      await g.click('[data-a=istart]'); o,geo=await reparto(); W.append(o['w']);K.add(len(o['imp']));F.add(geo); await g.click('[data-a=quit]'); await g.click('[data-a=bye]')
    print('12 rondas, distintas',len(set(W)),'impostores',K,'medidas',F)
    # tiempo agotado y recarga a mitad
    await g.click('[data-a=istart]'); await reparto(); await g.reload(); print('sigue tras recargar',await g.locator('#clk').count()); await g.evaluate("()=>{const o=performance.now.bind(performance);performance.now=()=>o()+400000}"); await g.wait_for_timeout(700); print('pasa a votar',await g.locator('.vote').count())
    await g.set_viewport_size({'width':320,'height':568}); await g.click('[data-a=iback]'); await s('i11'); print(er); await b.close()
  srv.kill()
asyncio.run(main())
