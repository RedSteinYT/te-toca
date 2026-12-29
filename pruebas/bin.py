import asyncio,subprocess,random
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/bn_'; random.seed(3)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8151','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]; bad=[]; shots=set()
    async def page(w,h,**k):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e))); g.on('response',lambda r:er.append(r.url) if r.status>399 and 'favicon' not in r.url else 0)
      await g.goto('http://localhost:8151'); await g.evaluate("k=>localStorage['tetoca.v1']=JSON.stringify({players:['Nicolás Alberto','Valentina','Ramiro'].map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{nrol:'cantar',...k}})",k); await g.reload(); return g
    st=lambda g:g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    async def look(g,k):
      w=g.viewport_size['width']; m=await g.evaluate("()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]")
      if m[0]>0 or (k in('canta','lobby') and m[1]>0): bad.append((w,k,m))
      if (w,k) not in shots: shots.add((w,k)); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}{w}_{k}.png')
    for w,h,n,pz in ((390,780,4,['linea','esquinas','lleno']),(320,568,4,['linea','lleno']),(360,640,3,['linea','lleno'])):
      C=await page(w,h,nsize=n,nprz=pz); await C.evaluate('scrollTo(0,9999)'); await look(C,'home'); await C.click('[data-a=bingo]'); await look(C,'ajustes'); await C.click('[data-a=nhow]'); await look(C,'ayuda'); await C.click('.sh .btn.ink'); await C.click('[data-a=nlob]'); code=(await st(C))['bn']['code']; await look(C,'lobby')
      J=[await page(w,h) for _ in range(3)]
      for j,g in enumerate(J):
        await g.click('[data-a=bingo]'); await g.click('[data-a=nrol][data-v=carton]')
        if j==0:
          await look(g,'codigo'); await g.fill('#ncode',code[:4]+str((int(code[4])+1)%10)); await g.click('[data-f=ncode] .btn'); assert 'no existe' in await g.inner_text('#toast')
        await g.fill('#ncode',code); await g.click('[data-f=ncode] .btn'); s=(await st(g))['bc']; assert s['code']==code and await g.locator('.ncart button').count()==n*n
        if j==1: await g.click('[data-a=nmenu]'); await look(g,'menu'); await g.click('[data-a=nmore]'); assert len((await st(g))['bc']['cards'])==2; await look(g,'dos')
      await J[0].click('[data-a=nshout]'); assert 'Aún no' in await J[0].inner_text('#toast')
      await C.click('[data-a=ngo]'); wins=0; cards={}
      for g in J:
        for k,cd in enumerate((await st(g))['bc']['cards']):
          if len((await st(g))['bc']['cards'])>1: await g.click(f'[data-a=ntab][data-v="{k}"]')
          names=await g.locator('.ncart button b').all_inner_texts(); assert len(set(names))==n*n; cards[(J.index(g),k)]=(cd['num'],names)
      sal=set(); prem=0
      # número equivocado
      await C.click('[data-a=nchk]'); await look(C,'numero'); await C.fill('#nnum',str(cards[(0,0)][0])); await C.click('[data-f=nnum] .btn'); assert 'Todavía no' in await C.inner_text('h1'); await look(C,'novale'); await C.click('[data-a=nback]')
      for t in range(80):
        nm=await C.inner_text('.nbig h1'); assert nm not in sal; sal.add(nm)
        for (j,k),(num,names) in cards.items():
          if nm in names:
            g=J[j]
            if len([1 for x in cards if x[0]==j])>1: await g.click(f'[data-a=ntab][data-v="{k}"]')
            await g.click(f'.ncart button >> nth={names.index(nm)}')
        if t==6: await look(C,'canta'); await look(J[0],'carton'); await C.click('[data-a=nseen]'); await look(C,'todos'); await C.click('.sh .btn.ink')
        # ¿quién gana?
        def ok(names,pr):
          m=[x in sal for x in names]; L=[[i*n+q for q in range(n)] for i in range(n)]+[[q*n+i for q in range(n)] for i in range(n)]+[[i*n+i for i in range(n)],[i*n+n-1-i for i in range(n)]]
          return any(all(m[i] for i in l) for l in L) if pr=='linea' else all(m[i] for i in (0,n-1,n*n-n,n*n-1)) if pr=='esquinas' else all(m)
        fin=False
        while True:
          G=[x for x,(num,names) in cards.items() if ok(names,pz[prem])]
          if not G: break
          j,k=G[0]; g=J[j]
          if len([1 for x in cards if x[0]==j])>1: await g.click(f'[data-a=ntab][data-v="{k}"]')
          await look(g,'gane'); await g.click('[data-a=nshout]'); await look(g,'grito'); assert str(cards[(j,k)][0]) in await g.inner_text('.nsh'); await g.click('.sh .btn.ink')
          await C.click('[data-a=nchk]'); await C.fill('#nnum',str(cards[(j,k)][0])); await C.click('[data-f=nnum] .btn'); assert 'válido' in await C.inner_text('h1'),(pz[prem]); await look(C,'valido'); await C.click('[data-a=nwho] >> nth=1')
          if len(G)>1: await C.click('[data-a=ntie]'); await C.fill('#nnum',str(cards[G[1]][0])); await C.click('[data-f=nnum] .btn'); assert 'válido' in await C.inner_text('h1')
          await C.click('[data-a=nok]'); prem+=1
          if prem==len(pz): fin=True; break
        if fin: break
        await C.click('[data-a=nnext]')
      assert (await st(C))['scr']=='nend'; await look(C,'fin'); print(w,n,'dibujos',len(sal),'ganadores',len((await st(C))['bn']['wins']))
      await C.click('[data-a=nagain]'); assert (await st(C))['bn']['code']==code and (await st(C))['bn']['i']==0
      await J[0].reload(); assert (await st(J[0]))['scr']=='ncard'; o=(await st(J[0]))['bc']['cards'][0]['num']; await J[0].click('[data-a=nmenu]'); await J[0].click('[data-a=nchange]'); z=(await st(J[0]))['bc']['cards'][0]; assert z['num']!=o and z['m']==[]
      for g in J+[C]: await g.context.close()
    # automático
    C=await page(390,780,nauto=5); await C.click('[data-a=bingo]'); await C.click('[data-a=nlob]'); await C.click('[data-a=ngo]'); await C.wait_for_timeout(5600); assert (await st(C))['bn']['i']==2; await C.click('[data-a=nhold]'); await C.wait_for_timeout(5500); assert (await st(C))['bn']['i']==2; await look(C,'auto'); await C.click('[data-a=nhold]'); await C.wait_for_timeout(5300); assert (await st(C))['bn']['i']==3; print('automático ok')
    print('desbordes',bad); print('errores',er[:5]); await b.close()
  srv.kill()
asyncio.run(main())
