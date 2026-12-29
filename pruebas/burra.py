import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='/tmp/bu_'
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; bad=[]; vis=set()
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def page(w=390,h=780,jug=[]):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); src=open('app/app.js').read().replace('const rurl =','window.RS=RS; window.SS=S; const rurl =').replace('listo ? 520 : 1250','listo ? 30 : 40').replace('uespera = (f, ms) => {','uespera = (f, ms) => { ms = 40;'); await g.route('**/app.js',lambda r:r.fulfill(body=src,content_type='text/javascript')); await g.goto('http://localhost:8152')
      if jug: await g.evaluate("P=>localStorage['tetoca.v1']=JSON.stringify({players:P.map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{rcfgs:{poker:{pozo:5,sb:.1,rounds:5,t:0}}}})",jug); await g.reload()
      return g
    async def shot(g,k,full=False):
      if k in vis: return
      vis.add(k); m=await g.evaluate("document.documentElement.scrollWidth-innerWidth")
      if m>0: bad.append((k,m))
      await g.wait_for_timeout(420); await g.screenshot(path=O+k+'.png',full_page=full)
    for w,h in ((390,780),(320,568)):
      # contra la app
      g=await page(w,h); await shot(g,f'{w}_home',True); await g.click('[data-a=burra]'); await shot(g,f'{w}_set'); await g.click('[data-a=uhow]'); await shot(g,f'{w}_ayuda'); await g.click('.sh .btn'); await g.click('[data-a=ustart]'); q=0; await shot(g,f'{w}_inicio')
      for k in range(2500):
        st=await g.evaluate("({s:SS.scr,t:SS.ug&&SS.ug.g.turno,n:SS.ug&&SS.ug.g.man.uyo.length,p:document.querySelectorAll('.um .si').length,r:document.querySelectorAll('.ur button').length,e:!!(SS.ug&&SS.ug.g.esc)})")
        if st['s']=='ufin': break
        if st['t']=='uyo':
          if st['r']: await shot(g,f'{w}_robo'); await g.locator('.ur button').first.click(); ev=await g.evaluate('SS.ug&&SS.ug.g.ev'); (await shot(g,f'{w}_acierto')) if ev and ev.get('ok') and ev['id']=='uyo' and not ev.get('comp') else None; (await shot(g,f'{w}_fallo')) if ev and ev['k']=='roba' and not ev.get('ok') and ev['id']=='uyo' else None
          elif st['p']: await shot(g,f'{w}_turno'); await g.locator('.um .si').first.click(); q+=1
        else:
          if k>6: await shot(g,f'{w}_espera')
          if await g.evaluate('!!(SS.ug.g.ev&&SS.ug.g.ev.comp)'): await shot(g,f'{w}_completa')
          if st['n']==0: await shot(g,f'{w}_salvo')
          await g.wait_for_timeout(15)
      await g.wait_for_function("SS.scr==='ufin'"); await shot(g,f'{w}_fin'); print(w,'contra la app: terminó, puse',q,'cartas'); await g.click('[data-a=ustart]'); assert await g.evaluate("SS.scr")=='umesa'
      # recarga a media partida
      await g.wait_for_timeout(200); n=await g.evaluate("SS.ug.g.n"); await g.reload(); await g.wait_for_timeout(300); assert await g.evaluate("SS.ug.g.n")>=n and await g.evaluate("SS.scr")=='umesa'; await g.context.close()
      # entre nosotros
      g=await page(w,h,['Lola','Nico','Eva']); await g.click('[data-a=burra]'); await g.click('[data-a=set][data-v=\'"pasa"\']'); await shot(g,f'{w}_set2'); await g.click('[data-a=ustart]')
      for k in range(1500):
        s=await g.evaluate("SS.scr")
        if s=='ufin': break
        if s=='upasa': await shot(g,f'{w}_pasa'); assert not await g.locator('.um').count(); await g.click('[data-a=uver]')
        elif await g.evaluate("SS.ug.g.turno===SS.ug.ve"): await g.locator('.ur button, .um .si').first.click()
        else: await g.wait_for_timeout(20)
      await g.wait_for_function("SS.scr==='ufin'"); print(w,'pasando el celular: terminó'); await g.context.close()
      # sala
      A=await page(w,h); await A.click('[data-a=burra]'); await A.click('[data-a=modo][data-v=sala]'); await A.fill('#rnm','Nico'); await shot(A,f'{w}_crear'); await A.click('.foot [data-a=rcrear]'); await A.wait_for_selector('.rlb'); cod=await A.inner_text('.rcod b'); G=[A]
      for x in ('Valentina','Ramiro'): g=await page(w,h); await g.click('[data-a=runir]'); await g.fill('#rnm',x); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb'); G.append(g)
      await A.wait_for_function("RS.d.jug.length===3"); await A.click('[data-a=rset]'); await shot(A,f'{w}_ajustes'); await A.click('.sh .btn.ink'); await A.click('[data-a=rgo]'); m=0
      for k in range(900):
        d=await A.evaluate("RS.d"); 
        if d['fase']=='fin': break
        if d['fase']!='juego' or not d['b']['turno']: await A.wait_for_timeout(60); continue
        for g in G:
          if await g.evaluate("RS.d.b&&RS.d.b.turno===RS.d.yo"):
            v=await g.evaluate("RS.d.v"); 
            if m>4: await shot(g,f'{w}_sala_turno'); await shot([x for x in G if x is not g][0],f'{w}_sala_espera')
            await g.wait_for_function('!RS.sucio'); await g.locator('.ur button, .um .si').first.click(); await g.wait_for_function("v=>RS.d.v>v",arg=v); m+=1; break
        for g in G: await g.wait_for_function("v=>RS.d.v>=v",arg=await A.evaluate("RS.d.v"))
        if m==20 and w==390: S.kill(); await A.wait_for_function("RS.st!=='on'"); S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(j=>j.on).length===3",timeout=15000) for g in G]; m+=1
      for g in G: await g.wait_for_function("RS.d.fase==='fin'")
      await shot(A,f'{w}_sala_fin'); per=[(await g.evaluate("[RS.d.b.burra===RS.d.yo,document.querySelector('h1').textContent]")) for g in G]; assert sum(x[0] for x in per)==1; print(w,'sala: terminó en',m,'turnos',per); await A.click('[data-a=rgo]'); await A.wait_for_function("RS.d.fase==='juego'")
      # se van
      await G[1].click('[data-a=rexit]'); await G[1].click('[data-a=rbye]'); await A.wait_for_selector('.rcon'); await A.click('[data-a=rsig][data-v="1"]'); await G[2].click('[data-a=rsig][data-v="1"]'); await A.wait_for_function("!RS.d.consulta"); assert await A.evaluate("(b=>Object.values(b.cu).reduce((a,c)=>a+c,0)+(b.esc?b.esc.hi-b.esc.lo+1:0)+b.hechos.reduce((a,x)=>a+(x==='s'?12:13),0))(RS.d.b)")==52; await A.click('[data-a=rexit]'); await A.click('[data-a=rbye]'); await G[2].wait_for_selector('.sh'); print(w,'alguien se va: votan, se reparten sus cartas; con uno solo termina')
      for g in G: await g.context.close()
    print('desbordes',bad,'errores',er[:5]); await b.close()
  S.kill(); web.kill()
asyncio.run(main())
