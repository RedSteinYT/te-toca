import asyncio,subprocess,random,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(3); CLOUD={}
MOCK="""window.claude={use:async n=>{if(n==='user')return{id:async()=>'u1'};if(n==='db')return{doc:p=>({set:async v=>{await window.pyset(p,JSON.stringify(v))}}),collection:b=>({get:async()=>{const r=JSON.parse(await window.pyget(b));return{metadata:{fromCache:false},docs:r.map(v=>({data:()=>Object.freeze(v)}))}}})};return null}}"""
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8129','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]
    async def nuevo():
      c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE',timezone_id='America/Lima'); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)))
      def ps(p,v): assert p.count('/')==3 and p.startswith('data/users/u1/'); CLOUD[p]=json.loads(v)
      await g.expose_function('pyset',ps); await g.expose_function('pyget',lambda x:json.dumps(list(CLOUD.values()))); await g.add_init_script(MOCK); return g
    g=await nuevo(); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f); st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    N=['Lola','Nico','Dante','Mamá','Tío Nino']
    await g.goto('http://localhost:8129'); await g.evaluate("N=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:{}})}",N); await g.reload()
    await g.click('[data-a=poker]'); await s('h1'); await g.click('[data-a=khist]'); await s('h2'); await g.click('[data-a=home]')
    for partida in range(2):
      await g.click('[data-a=poker]'); await g.click('[data-k=pozo][data-v="5"]'); await g.click('[data-a=kstart]')
      if not partida:
        await g.click('[data-a=kraise]'); assert await g.get_attribute('#krange','step')=='0.1'
        await g.fill('#kamt','0,15'); print(await g.inner_text('#kput')); await g.click('[data-a=kdoraise]'); assert await g.locator('#kamt').count()==1
        await g.fill('#kamt','9'); print(await g.inner_text('#kput')); await g.evaluate("()=>{const r=document.querySelector('#krange');r.value=1.7;r.dispatchEvent(new Event('input',{bubbles:true}))}"); assert await g.input_value('#kamt')=='1.70'
        await g.fill('#kamt','1,40'); print(await g.inner_text('#kput')); await g.wait_for_timeout(200); await s('h3'); await g.click('[data-a=kdoraise]'); assert max(x['bet'] for x in (await st())['pk']['g']['round']['p'].values())==1.4
      for _ in range(400):
        P=await st(); sc=P['scr']
        if sc=='ktable':
          if await g.locator('[data-a=kstreet]').count(): await g.click('[data-a=kstreet]')
          elif await g.locator('[data-a=kshow]').count(): await g.click('[data-a=kshow]')
          elif random.random()<.2 or not await g.locator('[data-a=kact][data-v=call]').count(): await g.click('[data-v=fold]')
          elif random.random()<.3 and await g.locator('[data-a=kraise]').count(): await g.click('[data-a=kraise]'); await g.click('[data-a=kdoraise]')
          else: await g.click('[data-a=kact][data-v=call]')
        elif sc=='kwin': L=g.locator('[data-a=ksel]'); await L.nth(random.randrange(await L.count())).click(); await g.click('[data-a=kpick]')
        elif sc=='kres':
          await g.click('[data-a=kbreak]')
          if P['pk']['g']['n']>=5: break
          await g.click('[data-a=kdeal]')
      await g.click('[data-a=kend]'); 
      if partida: await g.click('[data-a=kdir][data-v="1"]')
      await g.locator('[data-a=kpaid]').first.click(); await g.click('[data-a=ksave]'); await g.wait_for_timeout(200)
      m=[x for x in (await st())['pk']['past']][-1]; assert sum(m['paid'].values())==1 and await g.locator('.list .ok').count()==1
      if partida==0: await s('h4',True); deb=min(m['nets'],key=lambda x:x['net']); await g.click(f'[data-a=kwho][data-v="{deb["id"]}"]'); print(deb['name'],deb['net'],'->',await g.inner_text('.answer')); await s('h5')
      await g.click('[data-a=khist]'); await g.click('[data-a=home]')
    await s('h6',True); await g.click('.debt:not(.unir)'); await s('h7',True)
    print('nube',len(CLOUD)); 
    # otro navegador, vacío: aparece todo
    h=await nuevo(); await h.goto('http://localhost:8129'); await h.wait_for_timeout(500); print('otro navegador:',(await h.inner_text('.debt:not(.unir)')).replace('\n',' | ')); await h.click('.debt:not(.unir)'); await h.locator('[data-a=kgame]').first.click(); await h.locator('.list li:not(.ok) button').first.click(); await h.wait_for_timeout(200)
    a=(await h.inner_text('.list')); await g.reload(); await g.wait_for_timeout(400); await g.locator('[data-a=kgame]').first.click(); assert await g.inner_text('.list')==a and await g.locator('.list .ok').count()==await h.locator('.list .ok').count(); print('pago marcado llega al primero')
    await g.click('[data-a=kask2]'); await g.wait_for_timeout(200); await s('h8'); await g.click('[data-a=kdel]'); await g.wait_for_timeout(200); await h.reload(); await h.wait_for_timeout(400); print('borrada en ambos', len([1 for x in (await h.evaluate("JSON.parse(localStorage['tetoca.v1'])"))['pk']['past'] if not x.get('del')]))
    await g.click('[data-a=kgame]'); await g.evaluate("()=>{navigator.share=undefined}"); await g.context.grant_permissions(['clipboard-read','clipboard-write']); await g.click('[data-a=kshare]'); await g.wait_for_timeout(200); print(await g.evaluate('navigator.clipboard.readText()'))
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
