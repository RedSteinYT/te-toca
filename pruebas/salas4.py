import asyncio,subprocess,os,sys,random
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/s4_'; N=['Nico','Valentina','Ramiro','Rosa']; JU=sys.argv[1].split(',') if len(sys.argv)>1 else ['probable','impostor','trivia','poker']; TAM=((390,780),(320,568)) if len(sys.argv)<3 else ((390,780),)
CARD=dict(probable='probable',impostor='impostor',trivia='trivia',poker='poker')
def sv(): return subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'prueba'},stdout=-3)
async def main():
  S=sv(); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]; bad=[]; shots=set()
    async def page(w,h):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=open('app/app.js').read().replace('const rurl =','window.RS=RS; const rurl ='),content_type='text/javascript')); await g.goto('http://localhost:8152'); return g
    D=lambda g:g.evaluate("RS.d")
    async def look(g,j,k):
      w=g.viewport_size['width']; m=await g.evaluate("()=>document.documentElement.scrollWidth-innerWidth")
      if m>0: bad.append((w,j,k,m))
      if (w,j,k) not in shots: shots.add((w,j,k)); await g.wait_for_timeout(450); await g.screenshot(path=f'{O}{j}_{w}_{k}.png')
    async def fase(G,f,ms=15000):
      for g in G:
        try: await g.wait_for_function("f=>RS.d&&f.split('|').includes(RS.d.fase)",arg=f,timeout=ms)
        except Exception as e:
          for x in G: print('ESPERABA',f,await x.evaluate("JSON.stringify([RS.d.fase,RS.d.ronda,RS.hold,document.querySelector('#toast').textContent,RS.d.jug.map(j=>[j.n,j.on,j.ya])])"))
          raise
    for w,h in TAM:
      for j in JU:
        A=await page(w,h); await look(A,j,'inicio'); await A.click(f'[data-a={CARD[j]}]'); await look(A,j,'setup1'); await A.click(f'[data-a=modo][data-v=sala]'); await A.click('[data-a=rtipo][data-v=crear]'); await A.fill('#rnm',N[0]); await look(A,j,'crear')
        if j=='trivia': await A.click('[data-a=rcs0][data-k=n][data-v="5"]')
        if j=='poker': await A.click('[data-a=rcs0][data-k=rounds][data-v="5"]')
        await A.click('[data-a=rcrear]'); await A.wait_for_selector('.rlb'); await look(A,j,'sala1'); cod=(await D(A))['sala']; G=[A]
        for n in N[1:]:
          g=await page(w,h); await g.click('[data-a=runir]'); await g.fill('#rnm',n); await g.fill('#rcod',cod); await look(g,j,'unirme'); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb'); G.append(g)
        await A.wait_for_function("RS.d.jug.length===4"); await look(A,j,'sala'); await look(G[1],j,'sala_inv'); await A.click('[data-a=rset]'); await look(A,j,'ajustes'); await A.click('.sh .btn.ink'); await A.click('[data-a=rgo]')
        if j=='probable':
          for n in range(10):
            await fase(G,'voto'); await A.wait_for_function("n=>RS.d.n===n",arg=n+1)
            if n==0: await look(G[1],j,'votar'); await look(A,j,'votar_adm')
            for i,g in enumerate(G):
              B=g.locator('[data-a=rvoto]'); await B.nth(1 if n==0 else random.randrange(4)).click()
              if n==0 and i==1: await look(g,j,'votado')
            await fase(G,'res'); 
            if n==0: await look(A,j,'res'); await look(G[1],j,'res_inv')
            if n==2: # reinicio del servidor
              S.kill(); await A.wait_for_function("RS.st!=='on'"); S=sv()
              for g in G: await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(j=>j.on).length===4",timeout=15000)
            if n==3: await A.click('[data-a=rjug]'); await look(A,j,'jugadores'); await A.click('[data-a=rpause2]'); await G[1].wait_for_function("RS.d.pausa"); await look(A,j,'pausa'); await look(G[1],j,'pausa_inv'); await A.click('[data-a=rpause]'); await A.wait_for_function("!RS.d.pausa")
            await A.click('[data-a=rac][data-v=siguiente]')
          await fase(G,'fin'); await look(A,j,'fin'); await look(G[1],j,'fin_inv')
        if j=='impostor':
          for ronda in range(3):
            await fase(G,'palabra'); im=[g for g in G if (await D(g))['mia'].get('im')]; no=[g for g in G if g not in im]; assert len(im)==1
            await look(no[0],j,'palabra')
            for g in G:
              q=(await g.wait_for_timeout(460),await g.locator('#hold').bounding_box())[1]; await g.mouse.move(q['x']+q['width']/2,q['y']+q['height']/2); await g.mouse.down(); await g.wait_for_selector('.front'); await look(g,j,'secreto_im' if g in im else 'secreto'); await g.mouse.up(); await g.click('#seen'); await g.wait_for_timeout(120)
              if g is no[0] and len([1 for x in (await D(g))['jug'] if x['ya']])<4: await look(g,j,'espera')
            await fase(G,'charla'); await look(A,j,'charla'); q=await G[1].locator('#hold').bounding_box(); await G[1].mouse.move(q['x']+30,q['y']+20); await G[1].mouse.down(); await look(G[1],j,'charla_ver'); await G[1].mouse.up()
            for g in G[:3]: await g.click('[data-a=rlisto]'); await g.wait_for_timeout(80)
            await fase(G,'voto'); await look(no[1],j,'voto'); iid=(await D(im[0]))['yo']
            for x,g in enumerate(no):
              await g.click(f'[data-a=rvoto][data-v="{iid}"]' if ronda!=1 else f'[data-a=rvoto] >> nth={0}')
              if x==0: await look(g,j,'votado')
            await im[0].click('[data-a=rvoto] >> nth=0'); await G[0].wait_for_function("RS.d.fase!=='voto'"); f=(await D(A))['fase']; print(w,j,'ronda',ronda,'tras votar:',f)
            if f=='sale': await look(A,j,'sale'); vivos=[g for g in G if (await D(g))['juega']]; 
            if f=='adivina':
              await look(im[0],j,'adivina'); await look(no[0],j,'adivina_otros'); await im[0].fill('#rgu','cualquier cosa' if ronda==0 else (await D(no[0]))['mia']['w'].upper()); await im[0].click('[data-f=radiv] .btn'); await fase(G,'fin'); r=(await D(A))['gana']; assert r==('inocentes' if ronda==0 else 'robo'),r; await look(A,j,'fin%d'%ronda); await look(no[0] if no[0] is not A else no[1],j,'fin_inv%d'%ronda); 
              if ronda==0: await A.click('[data-v=valer]'); await A.wait_for_function("RS.d.gana==='robo'")
              if ronda<2: await A.click('[data-a=rgo]')
            else:
              if f!='fin': await A.click('[data-a=rjug]'); await A.click('[data-a=rfin]'); await look(A,j,'terminar'); await A.click('[data-v=terminar]'); await fase(G,'espera')
              else: await look(A,j,'fin_imp')
              await A.click('[data-a=rgo]')
        if j=='trivia':
          for n in range(5):
            await fase(G,'previa'); 
            if n==0: await look(A,j,'previa')
            await fase(G,'pregunta'); 
            if n in(0,3): await look(G[1],j,'pregunta%d'%n)
            assert 'a' not in await D(A)
            for i,g in enumerate(G[:3] if n==1 else G):
              await g.click(f'[data-a=rresp] >> nth={random.randrange(4)}')
              if n==0 and i==1: await look(g,j,'enviada')
            await fase(G,'respuesta',25000)
            if n==0: await look(A,j,'resp'); await look(G[1],j,'resp_inv')
            if n==2: await A.click('[data-v=anular]'); await A.wait_for_function("RS.d.nul"); await look(A,j,'anulada')
            await A.click('[data-a=rac][data-v=seguir]')
          await fase(G,'fin'); await look(A,j,'fin'); await look(G[1],j,'fin_inv'); await G[1].click('[data-a=rlog]'); await look(G[1],j,'log')
        if j=='poker':
          for r in range(5):
            await fase(G,'mano'); 
            if r==0:
              await look(A,j,'mesa'); await A.click('[data-a=rcartas]'); await look(A,j,'cartas')
            sub=False
            for _ in range(80):
              d=await D(A)
              if d['fase']!='mano': break
              t=d['g']['round']['turn']
              if not t: await A.wait_for_timeout(200); continue
              g=[x for x in G if (await D(x))['yo']==t][0]; await A.wait_for_timeout(30); await g.wait_for_selector('.acts',timeout=4000)
              if r==0: await look(g,j,'turno')
              v0=await g.evaluate("RS.d.v")
              if not sub and d['g']['round']['street']==1 and r in(0,2): sub=True; await g.click('[data-a=kraise]'); await look(g,j,'subir'); await g.click('[data-a=kdoraise]')
              elif r==3 and d['g']['round']['street']==0: await g.click('.acts [data-a=rallin]') if await g.locator('.acts [data-a=rallin]').count() else await g.click('[data-a=rap][data-v=call]'); await g.wait_for_timeout(60); (await g.click('.sh [data-v=allin]')) if await g.locator('.sh [data-v=allin]').count() else None
              elif r==1 and len([1 for x in d['g']['round']['order'] if not d['g']['round']['p'][x]['fold']])>1: await g.click('[data-a=rap][data-v=fold]')
              elif await g.locator('[data-a=rap][data-v=call]').count(): await g.click('[data-a=rap][data-v=call]')
              else: await g.click('[data-a=rap][data-v=fold]')
              await A.wait_for_function("v=>RS.d.v>v",arg=v0); 
              if r==0 and d['g']['round']['street']==2: await look(A,j,'turn')
            await fase(G,'res',20000); await look(A,j,'res%d'%r); await look(G[1],j,'res_inv%d'%r); d=await D(A); print(w,j,'ronda',d['g']['n'],[x['stack'] for x in d['g']['info'].values()])
            if r==0: await A.click('[data-a=rjug]'); await look(A,j,'jugadores'); await A.click('.sh .btn.ink'); await G[1].click('[data-a=rsumar]'); await look(G[1],j,'sumar'); await G[1].click('[data-a=rsumar2]'); await A.wait_for_function("Object.values(RS.d.g.info).some(f=>f.added>0)")
            if r==4: break
            sin=[x for x,f in d['g']['info'].items() if f['stack']<=0]
            for g in G:
              if (await D(g))['yo'] in sin: await g.click('[data-a=rsumar]'); await g.click('[data-a=rsumar2]')
            await A.wait_for_function("Object.values(RS.d.g.info).every(f=>f.stack>0)"); await A.click('[data-a=rac][data-v=otra]')
          await A.click('[data-a=rac][data-v=terminar]'); await fase(G,'fin'); await look(A,j,'fin'); await look(G[1],j,'fin_inv'); await A.click('[data-a=rexit]'); await look(A,j,'salir'); await A.click('[data-a=rbye]'); await A.wait_for_timeout(400); await A.click('.scr [data-a=khist]'); await look(A,j,'historial'); await A.click('.scr .rows button, .scr .list button, [data-a=kgame]'); await look(A,j,'hist_partida')
        print(w,j,'completo'); 
        for g in G: await g.context.close()
    print('desbordes',bad); print('errores',er[:6]); await b.close()
  S.kill(); web.kill()
asyncio.run(main())
