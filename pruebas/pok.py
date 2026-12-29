import asyncio,subprocess,random,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(4)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8127','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f)
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa','Diego','Carla','Papá','Tía Nely']
    async def boot(n):
      await g.goto('http://localhost:8127'); await g.evaluate("N=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:{}})}",N[:n]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    await boot(5); await s('k0'); await g.click('[data-a=poker]'); await s('k1',True)
    await g.click('[data-a=kmove][data-v="1"][data-d="-1"]'); print('orden',(await st())['pk']['cfg']['order'])
    await g.fill('#k_pozo','30'); await g.dispatch_event('#k_pozo','change'); await g.fill('#k_sb','20'); await g.dispatch_event('#k_sb','change'); await g.click('[data-a=kstart]'); print('aviso',await g.inner_text('#toast')); await g.click('[data-k=sb][data-v="1"]')
    await g.click('[data-a=khow]'); await g.click('.sh [data-a=khands]'); await g.wait_for_timeout(300); await s('k2'); await g.click('.sh .btn.ink'); await g.click('[data-k=rounds][data-v="5"]')
    await g.click('[data-a=kstart]'); await s('k3')
    a=(await st())['pk']['g']; await g.click('[data-a=kact][data-v=call]'); await g.click('[data-a=kundo]'); print('deshacer exacto',json.dumps(a)==json.dumps((await st())['pk']['g']))
    await g.click('[data-a=kraise]'); await g.wait_for_timeout(250); await g.click('[data-a=kstep][data-v="1"]'); await s('k4'); await g.click('[data-a=kdoraise]')
    seen=set(); total=150
    async def ronda(k):
      for _ in range(200):
        sc=(await st())['scr']
        if sc=='ktable':
          if await g.locator('[data-a=kstreet]').count():
            await g.click('[data-a=kstreet]')
            if k==0 and 'flop' not in seen: seen.add('flop'); await g.wait_for_timeout(350); await s('k5')
          elif await g.locator('[data-a=kshow]').count(): await g.click('[data-a=kshow]')
          else:
            x=random.random()
            if x<.1 and k: await g.click('[data-a=kallin]'); await g.click('.sh [data-v=allin]')
            elif x<.18: await g.click('[data-v=fold]')
            elif await g.locator('[data-a=kact][data-v=call]').count(): await g.click('[data-a=kact][data-v=call]')
            else: await g.click('[data-v=fold]')
        elif sc=='kwin':
          L=await g.locator('[data-a=ksel]').count(); await g.locator('[data-a=ksel]').nth(random.randrange(L)).click()
          if random.random()<.35 and L>1: 
            await g.locator('[data-a=ksel][aria-pressed=false]').first.click()
            if 'emp' not in seen: seen.add('emp')
          await g.click('[data-a=kpick]')
        elif sc=='kres':
          if 'res' not in seen: seen.add('res'); await g.wait_for_timeout(500); await s('k7')
          G=(await st())['pk']['g']; t=sum(i['stack'] for i in G['info'].values())-sum(i['added'] for i in G['info'].values()); assert abs(t-total)<.01,t
          await g.click('[data-a=kbreak]'); return
        else: raise Exception(sc)
      raise Exception('no termina')
    for k in range(5):
      await ronda(k)
      if k==0: await s('k8')
      if k==1: await g.click('[data-a=kadd]'); await g.fill('#knew','Prima Lu'); await g.keyboard.press('Enter'); total+=0; G=(await st())['pk']['g']; x=max(G['info'],key=int); total+=G['info'][x]['stack']-G['info'][x]['added']
      while await g.locator('.broke').count(): await g.locator('.broke').first.click(); await g.locator('[data-a=kquick]').first.click()
      if k<4: await g.click('[data-a=kdeal]')
    print('limite', await g.inner_text('h1')); await s('k9'); await g.click('[data-a=kend]'); await s('k10',True); await g.click('[data-a=kdir][data-v="1"]'); await g.click('[data-a=ksave]'); await g.click('[data-a=khist]'); await s('k11',True); await g.locator('[data-a=kgame]').first.click(); await g.wait_for_timeout(250); await s('k12')
    # interrumpir, recargar, anular con 10 jugadores en pantalla chica
    await boot(10); await g.set_viewport_size({'width':360,'height':640}); await g.click('[data-a=poker]'); await g.click('[data-a=kstart]'); await s('k6'); await g.click('[data-a=kact][data-v=call]'); await g.reload(); print('sigue tras recargar',(await st())['scr'], await g.locator('.rows .now').count()); await s('k13'); print('ancho',await g.evaluate('document.documentElement.scrollWidth'))
    await g.click('[data-a=kstop]'); await g.click('[data-a=kvoid]'); q=(await st())['pk']['g']; print('anulada', q['round']['n'], sum(i['stack'] for i in q['info'].values()))
    # empate forzado y botes aparte
    await boot(4); await g.set_viewport_size({'width':390,'height':780}); await g.evaluate("()=>{const k='tetoca.v1',o=JSON.parse(localStorage[k]),i={},p={};const st=[[10,1],[50,2],[50,3],[50,4]];st.forEach(([t,id])=>{i[id]={name:['Lola','Nico','Dante','Mamá'][id-1],stack:id==1?0:20,retired:false,gain:0,loss:0,played:1,won:0,added:0};p[id]={fold:id==4,allin:id==1,bet:0,total:t,acted:true}});o.pk={cfg:{order:[1,2,3,4],casa:2,sb:1,pozo:50,rounds:0},g:{seating:[1,2,3,4],info:i,casa:2,sb:1,bb:2,pozo:50,rounds:null,n:2,last:4,round:{n:2,dealer:4,cc:1,cg:2,street:3,high:0,turn:null,order:[1,2,3,4],p}},undo:[],pre:null,picks:[],sel:[],past:[],paid:{}};o.scr='ktable';localStorage[k]=JSON.stringify(o)}"); await g.reload()
    await s('k14'); await g.click('[data-a=kshow]'); print(await g.inner_text('h2')); await g.click('[data-a=ksel][data-v="1"]'); await g.click('[data-a=kpick]'); print(await g.inner_text('h2')); await g.click('[data-a=ksel][data-v="2"]'); await g.click('[data-a=ksel][data-v="3"]'); await s('k15'); await g.click('[data-a=kpick]'); await g.wait_for_timeout(500); await s('k16'); G=(await st())['pk']['g']; print({v['name']:v['stack'] for v in G['info'].values()})
    print(er); await b.close()
  srv.kill()
asyncio.run(main())
