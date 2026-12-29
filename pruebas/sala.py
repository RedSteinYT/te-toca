import asyncio,subprocess,os,signal,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/rs_'; N=['Nico','Valentina','Ramiro','Abuela Rosa']
def sv(): return subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'prueba'},stdout=-3)
async def main():
  S=sv(); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]; bad=[]; shots=set()
    async def page(w,h,url='http://localhost:8795',players=[]):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('**/config.js',lambda r:r.fulfill(body=f'window.TT_SALAS="{url}";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=open('app/app.js').read().replace('const rurl =','window.RS=RS; const rurl ='),content_type='text/javascript')); await g.goto('http://localhost:8152'); await g.evaluate("P=>localStorage['tetoca.v1']=JSON.stringify({players:P.map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{}})",players); await g.reload(); return g
    st=lambda g:g.evaluate("({s:JSON.parse(localStorage['tetoca.v1']),d:RS.d,st:RS.st})")
    async def look(g,k):
      w=g.viewport_size['width']; m=await g.evaluate("()=>document.documentElement.scrollWidth-innerWidth")
      if m>0: bad.append((w,k,m))
      if (w,k) not in shots: shots.add((w,k)); await g.wait_for_timeout(450); await g.screenshot(path=f'{O}{w}_{k}.png')
    async def fase(g,f,ms=15000): await g.wait_for_function("f=>RS.d&&RS.d.fase===f",arg=f,timeout=ms)
    async def entra(g,cod,n,click=None):
      await g.click('[data-a=bingo]'); await g.click('[data-a=rtipo][data-v=unir]')
      if click: await g.click(f'.chip:has-text("{click}")')
      else: await g.fill('#rnm',n)
      await g.fill('#rcod',cod); await look(g,'unirme'); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb,.rpy',timeout=8000)
    # conectando con servidor dormido (puerto cerrado)
    z=await page(390,780,'http://localhost:8799'); await z.click('[data-a=bingo]'); await z.click('[data-a=rcrear]'); await z.fill('#rnm','Lola'); await z.click('[data-a=rcrear]'); await z.wait_for_timeout(5200); assert 'Preparando' in await z.inner_text('.rwt h1'); await look(z,'conectando'); await z.click('[data-a=rcancel]'); await z.context.close()
    z=await page(390,780,''); await z.click('[data-a=bingo]'); assert await z.locator('[data-a=nlob]').count()==1; await z.click('[data-a=nrol][data-v=sala]'); await z.fill('#rnm','Lola'); await z.click('[data-a=rcrear]'); assert 'página web' in await z.inner_text('#toast'); await z.context.close()
    for w,h,n in ((390,780,4),(320,568,4),(360,640,3)):
      A=await page(w,h,players=N); await A.click('[data-a=bingo]'); await A.click('.chip:has-text("Nico")'); await look(A,'crear'); await A.click(f'[data-a=rcs0][data-k=n][data-v="{n}"]'); await A.click('[data-a=rcs0][data-k=auto][data-v="0"]'); await A.click('[data-a=rcrear]'); await A.wait_for_selector('.rlb'); cod=(await st(A))['d']['sala']
      z=await page(w,h); await z.click('[data-a=bingo]'); await z.click('[data-a=rtipo][data-v=unir]'); await z.fill('#rnm','X'); await z.fill('#rcod','ZZZZ'); await z.click('[data-f=rcod] .btn'); await z.wait_for_function("document.querySelector('#toast').textContent.includes('No encontramos')"); await z.context.close()
      G=[A]
      for k in N[1:]: g=await page(w,h); await entra(g,cod,k); G.append(g)
      await A.wait_for_function("RS.d.jug.length===4"); await look(A,'sala'); await look(G[1],'sala_inv'); await G[1].click('[data-a=rset]'); await look(G[1],'ajustes_inv'); await G[1].click('.sh .btn.ink'); await G[1].click('[data-a=rnc][data-v="2"]'); await A.click('[data-a=rset]'); await look(A,'ajustes'); await A.click('.sh .btn.ink')
      await A.click('[data-a=rgo]')
      for g in G: await fase(g,'juego')
      await G[2].click('[data-a=rmark] >> nth=0'); 
      for prem in (0,1):
        for g in G: await g.wait_for_function('p=>RS.d.fase==="juego"&&RS.d.p===p',arg=prem,timeout=15000)
        for _ in range(70):
          if any([ (await st(g))['d']['falta']==0 for g in G]): break
          n0=(await st(A))['d']['sal']; await A.click('[data-a=rnext]')
          for g in G: await g.wait_for_function("n=>RS.d.sal.length>n",arg=len(n0))
          for g in G:
            D=(await st(g))['d']; u=D['sal'][-1]
            for q,c in enumerate(D['car']):
              if u in c['k']:
                if len(D['car'])>1: await g.click(f'[data-a=rtab][data-v="{q}"]')
                await g.click(f'[data-a=rmark][data-v="{c["k"].index(u)}"]')
          if len(n0)==9 and prem==0:
            await look(A,'juego_adm'); await look(G[1],'juego'); await A.click('[data-a=rjug]'); await look(A,'jugadores'); await A.click('.sh .btn.ink')
            # reinicio del servidor a media partida
            an=(await st(G[2]))['d']; S.kill(); await A.wait_for_function("RS.st!=='on'"); await A.wait_for_timeout(600); await look(A,'reconectando'); S=sv()
            for g in G: await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(j=>j.on).length===4",timeout=15000)
            de=(await st(G[2]))['d']; assert de['sal']==an['sal'] and de['car']==an['car']; print(w,'reinicio ok en juego')
          if len(n0)==12 and prem==0: # recarga: conserva marcas
            m=(await st(G[2]))['s']['rm']['m']; await G[2].reload(); await G[2].wait_for_selector('.rpy'); assert (await st(G[2]))['s']['rm']['m']==m
        ga=[g for g in G if (await st(g))['d']['falta']==0]; g=ga[0]; D=(await st(g))['d']
        if len(D['car'])>1:
          for q in range(2):
            await g.click(f'[data-a=rtab][data-v="{q}"]')
        await look(g,'tengo'); await g.click('[data-a=rbingo]',force=True)
        for x in G: await fase(x,'premio')
        await look(g,'gane'); o=[x for x in G if x is not g][0]; await look(o,'premio')
        if len(ga)>1: await ga[1].click('[data-a=rbingo]',force=True); await A.wait_for_function("RS.d.gan.filter(x=>x.p===RS.d.p).length>1")
        await A.click('[data-a=rseg]')
      for x in G: await fase(x,'fin')
      await look(A,'fin'); await look(G[1],'fin_inv'); print(w,'ganadores',[(x['n'],x['p'],x['i']) for x in (await st(A))['d']['gan']])
      # otra ronda automática que se marca sola, y el creador cierra su celular
      await A.click('[data-a=rset]'); await A.click('[data-a=rcs][data-k=auto][data-v="5"]'); await A.click('[data-a=rcs][data-k=sola][data-v="true"]'); await A.click('.sh .btn.ink'); await A.wait_for_function("RS.d.cfg.sola"); await A.click('[data-a=rgo]'); await G[1].wait_for_function("RS.d.ronda===2"); await A.context.close()
      if w==390:
        await G[1].wait_for_function("RS.d.sal.length>=5&&RS.d.adm!==RS.d.jug[0].id",timeout=40000); print('sin el creador siguió:',(await st(G[1]))['d']['sal'].__len__(),'dibujos; administra',[j['n'] for j in (await st(G[1]))['d']['jug'] if j['id']==(await st(G[1]))['d']['adm']]); await look(G[1],'sola')
      for g in G[1:]: await g.click('[data-a=rexit]'); await g.click('[data-a=rbye]'); await g.wait_for_selector('[data-a=rvolver]'); await g.context.close()
    print('desbordes',bad); print('errores',er[:5]); await b.close()
  S.kill(); web.kill()
try: asyncio.run(main())
finally:
  os.system('fuser -k 8795/tcp 8152/tcp 2>/dev/null')
