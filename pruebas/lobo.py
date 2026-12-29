import asyncio,subprocess,random,json,sys,collections
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/lb_'; random.seed(5)
NM=['Nicolás Alberto','Valentina','Ramiro','Cristóbal','José Ángel','Lola','Mamá','Tío Nino','Abuela Rosa','Bruno','Carla','Diego','Elena','Fabio','Gina','Hugo','Inés','Julio','Kiara']
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8147','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.on('response',lambda r:er.append(r.url) if r.status>399 and 'favicon' not in r.url else 0)
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])"); shots=set(); bad=[]; wins=collections.Counter(); W=[390]
    async def boot(n,**k):
      await g.goto('http://localhost:8147'); await g.evaluate("([N,k])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:40,scr:'home',set:k})}",[NM[:n],k]); await g.reload()
    async def look(k):
      m=await g.evaluate("()=>{const e=document.documentElement,b=[...document.querySelectorAll('.btn')].filter(x=>getComputedStyle(x).visibility!='hidden').pop(),r=b&&b.getBoundingClientRect();return [e.scrollWidth-innerWidth,b&&b.closest('.stick')?Math.round(r.bottom-innerHeight):0,[...document.querySelectorAll('.lsay p,.lpo span,.lwho h1')].some(x=>x.scrollWidth>x.clientWidth+1)]}")
      if m[0]>0 or m[1]>0 or m[2]: bad.append((W[0],k,m))
      if (W[0],k) not in shots and W[0]!=360: shots.add((W[0],k)); await g.wait_for_timeout(480); await g.screenshot(path=f'{O}{W[0]}_{k}.png')
    async def game(n,esp=None,w=None,alc=None,ver=True,undo=False,again=False):
      if not again: await boot(n,lver=ver,ladm=2,ltime=random.choice([0,120])); await g.click('[data-a=lobo]')
      if esp is not None:
        await g.evaluate("([n,w,e,a])=>{const o=JSON.parse(localStorage['tetoca.v1']);o.set.lcfg={n,w,esp:e,alc:a};localStorage['tetoca.v1']=JSON.stringify(o)}",[n-1,w,esp,alc]); await g.reload()
      await look('setup'); await g.click('[data-a=lstart]'); s=(await st())['lg']; assert len(s['ids'])==n-1 and s['adm'] not in s['ids']
      for i in range(n-1):
        B=(await g.wait_for_timeout(460),await g.locator('#hold').bounding_box())[1]; await g.mouse.move(B['x']+100,B['y']+100); await g.mouse.down(); r=await g.inner_text('.front h1'); assert r.lower().replace('ñ','n')==s['rol'][str(s['ids'][i])],r
        if i==0: await look('rol')
        await g.mouse.up(); assert await g.locator('.front').count()==0; await g.click('[data-a=lseen]')
      await look('admin'); await g.click('[data-a=lgo]')
      for _ in range(400):
        S=await st(); s=S['lg']; k=S['scr']; al=[i for i in s['ids'] if i not in s['out']]
        if k=='lnight':
          q=s['pasos'][s['s']]; viva=any(s['rol'][str(i)]==q for i in al)
          if q not in('dormir','amor') and viva and q!='bruja':
            for _ in range(2 if q=='cupido' else 1):
              L=g.locator('.lgr button[aria-pressed=false]'); await L.nth(random.randrange(await L.count())).click()
          if q=='bruja' and viva:
            for a in ('lheal','lpoi'):
              x=g.locator(f'[data-a={a}]')
              if await x.is_enabled() and random.random()<.45:
                await x.click()
                if a=='lpoi': L=g.locator('.lgr button'); await L.nth(random.randrange(await L.count())).click()
          await look('n_'+q+('' if viva or q in('dormir','amor') else '_fuera'))
          if undo and random.random()<.3:
            a=json.dumps({x:y for x,y in (await st())['lg'].items() if x!='h'},sort_keys=True); await g.click('[data-a=lstep]'); await g.click('[data-a=lundo]'); z=await st(); d={x:y for x,y in z['lg'].items() if x!='h'}; d.pop('on',0); e=json.loads(a); e.pop('on',0); assert d==e and z['scr']=='lnight',(d,e)
            await g.reload(); assert (await st())['scr']=='lnight'
          await g.click('[data-a=lstep]')
        elif k=='lfall': await look('caen%d'%min(len(s['fall']),2)+('' if s['ver'] else '_sec')+('_dia' if s['de']=='dia' else '')); await g.click('[data-a=lsigue]')
        elif k in('lhunt','lmayor','lheir','lvote'): 
          L=g.locator('.lgr button'); await L.nth(random.randrange(await L.count())).click(); await look(k); await g.click('.stick .btn')
        elif k=='ltalk': await look('debate'); await g.click('[data-a=lvote]')
        elif k=='lend': break
      else: raise Exception('sin fin')
      wins[s['win']]+=1; await look('fin_'+s['win']); await g.click('[data-a=llog]'); await look('log'); await g.click('.sh .btn.ink')
      return s
    await boot(12); await g.evaluate('scrollTo(0,9999)'); await look('home')
    # avisos
    await boot(5); await g.click('[data-a=lobo]'); await g.wait_for_timeout(200); assert 'al menos 6' in await g.inner_text('#toast')
    await boot(9); await g.click('[data-a=lobo]'); await g.click('[data-a=lhow]'); await look('ayuda'); await g.click('.sh .btn.ink'); await g.click('[data-a=lwolf][data-v="4"]'); assert 'máximo' in await g.inner_text('#toast')
    E=['vidente','bruja','cazador','nina','cupido','protector']
    for w,h in ((390,780),(320,568),(360,640)):
      W[0]=w; await g.set_viewport_size({'width':w,'height':h})
      for j in range(7 if w!=360 else 3):
        await game(12,E,2,True,ver=j%2==0,undo=j<3)
      await game(6); s=await game(8,['cupido','cazador'],2,True)
      a0=s['adm']; await g.click('[data-a=lagain]'); s2=await st(); assert s2['set']['ladm']!=a0 and s2['scr']=='lsetup'
      await game(8,again=True); await game(19)
    print('ganadores',dict(wins)); print('desbordes',len(bad),bad[:8]); print('pantallas',sorted(shots)); print('errores',er[:5]); await b.close()
  srv.kill()
asyncio.run(main())
