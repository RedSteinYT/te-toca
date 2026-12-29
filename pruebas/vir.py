import asyncio,subprocess,random,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(9); DUMP=[]
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8128','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f)
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa','Diego','Carla','Papá','Tía Nely']
    async def boot(n):
      await g.goto('http://localhost:8128'); await g.evaluate("N=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:{}})}",N[:n]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    async def hold(n=None):
      x=(await g.wait_for_timeout(460),await g.locator('#hold').bounding_box())[1]; await g.mouse.move(x['x']+x['width']/2,x['y']+x['height']/2); await g.mouse.down(); t=await g.inner_text('.front')
      if n: await s(n)
      await g.mouse.up(); assert await g.locator('.front').count()==0; return t
    async def pasar(shot=False):
      R=(await st())['pk']['g']['round']; i=R['order'].index(R['cc']); L=R['order'][i:]+R['order'][:i]
      for k,id in enumerate(L):
        G=await g.inner_text('.back h1'); assert G==N[id-1],(G,id)
        assert await g.locator('#seen').is_hidden()
        if shot and k==0: await s('v2')
        t=await hold('v3' if shot and k==0 else None)
        for c in R['cards']['hole'][str(id)]: assert c[:-1] in t.split(),(t,c)
        if shot and k==1: await g.reload(); assert (await st())['scr']=='kpass' and await g.inner_text('.back h1')==G; await hold()
        await g.click('#seen')
    await boot(5); await g.click('[data-a=poker]'); await g.click('[data-a=kdeck][data-v=cel]'); await s('v1'); await g.click('[data-a=kstart]'); await pasar(True); await g.wait_for_timeout(300); await s('v4')
    # ver mis cartas
    await g.click('[data-a=ksee]'); await g.wait_for_timeout(250); await s('v5'); await g.click('[data-a=kask][data-v="3"]'); await g.wait_for_timeout(250); await s('v6'); print(await g.inner_text('.sh h2, .sh h1')); await g.click('[data-a=kmine]'); R=(await st())['pk']['g']['round']; t=await g.inner_text('.mine'); assert all(c[:-1] in t.split() for c in R['cards']['hole']['3']); await g.wait_for_timeout(250); await s('v7'); await g.click('.sh .btn.ink'); assert await g.locator('.mine').count()==0
    seen=set(); names={}; total=50; rondas=0
    async def jugar():
      nonlocal rondas,total
      for _ in range(300):
        sc=(await st())['scr']; G=(await st())['pk']['g']; R=G['round']
        if sc=='kpass': await pasar()
        elif sc=='ktable':
          assert sum(1 for _ in [0]) 
          vis=await g.locator('.board .pc').count(); assert vis==[0,3,4,5][R['street']]
          if await g.locator('[data-a=kstreet]').count():
            await g.click('[data-a=kstreet]'); k=R['street']
            if k not in seen: seen.add(k); await g.wait_for_timeout(700); await s('v8' if k==0 else 'v9')
            if k==0 and 'u' not in seen: seen.add('u'); a=R['cards']; await g.click('[data-a=kundo]'); assert (await st())['pk']['g']['round']['cards']==a; await g.click('[data-a=kstreet]')
          elif await g.locator('[data-a=kshow]').count(): await g.click('[data-a=kshow]')
          else:
            x=random.random()
            if x<.07 and await g.locator('[data-a=kallin]').count(): await g.click('[data-a=kallin]'); await g.click('.sh [data-v=allin]')
            elif x<.24: await g.click('[data-v=fold]')
            elif await g.locator('[data-a=kact][data-v=call]').count(): await g.click('[data-a=kact][data-v=call]')
            else: await g.click('[data-v=fold]')
        elif sc=='kres':
          r=G['res']; rondas+=1; sh=r.get('show')
          DUMP.append({**r,'txt':await g.inner_text('.turn .te')}); early=sh['early']
          await g.wait_for_timeout(30)
          if early and 'e' not in seen: seen.add('e'); await g.wait_for_timeout(500); await s('v13')
          if any(h['could'] for h in sh['hands'].values()) and not early and 'c' not in seen: seen.add('c'); await g.wait_for_timeout(500); await s('v14',True)
          assert await g.locator('.could').count()==sum(1 for h in sh['hands'].values() if h['could']) and await g.locator('.combo').count()==len(sh['hands'])
          if sh:
            names[sh['name'].split(' ')[0]]=names.get(sh['name'].split(' ')[0],0)+1
            assert all(sh['hands'][str(w)]['name']==sh['name'] for w in r['winners'])
            if 'res' not in seen: seen.add('res'); await g.wait_for_timeout(600); await s('v10',True)
          tot=sum(i['stack']-i['added'] for i in G['info'].values()); assert abs(tot-total)<.01,tot
          await g.click('[data-a=kbreak]')
          while await g.locator('.broke').count(): await g.locator('.broke').first.click(); await g.locator('[data-a=kquick]').first.click()
          return
        else: raise Exception(sc)
      raise Exception('no termina')
    for k in range(40): await jugar(); await g.click('[data-a=kdeal]')
    print('rondas',rondas,names); 
    await g.click('[data-a=kstop]'); await g.click('[data-a=kstopall]'); print('cuentas',await g.inner_text('h1'))
    # 10 en pantalla chica
    await boot(10); await g.set_viewport_size({'width':360,'height':640}); await g.click('[data-a=poker]'); await g.click('[data-a=kdeck][data-v=cel]'); await g.click('[data-a=kstart]'); await s('v11'); await pasar(); await s('v12'); print('ancho',await g.evaluate('document.documentElement.scrollWidth'))
    # repartos distintos al anular
    a=(await st())['pk']['g']['round']['cards']; await g.click('[data-a=kstop]'); await g.click('[data-a=kvoid]'); assert a!=(await st())['pk']['g']['round']['cards']
    json.dump(DUMP,open(O+'manos.json','w')); print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
