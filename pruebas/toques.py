# Juega tocando la pantalla de verdad, como lo haría una persona
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); aj=open('app/app.js').read().replace('const rurl =','window.SS=S; const rurl ='); ju=open('app/juegos.js').read().replace(': 950); return; }',': 60); return; }').replace('o.ritmo ? o.ritmo(g, b) : 60','60')
    for w,h in ((390,780),(320,568)):
      for j in (sys.argv[1] if len(sys.argv)>1 else 'locos pesca casino dados cuatro damas reversi backgammon ajedrez naval ludo bj misterio').split():
        c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(4000); g.on('pageerror',lambda e,j=j:er.append(j+' '+str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript')); await g.goto('http://localhost:8152')
        await g.evaluate("j=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',set:{gset:{[j]:{modo:'app',niv:1,riv:2}}}})",j); await g.reload(); await g.locator(f'.gamecard[data-a={j}]').tap(); await g.locator('.foot [data-a=gstart]').tap(); n=0; hecho={}
        async def tap(s,i=0):
          
          for _ in range(6):
            try: e=g.locator(s).nth(i); await e.scroll_into_view_if_needed(); await e.tap(); return
            except Exception as x:
              if 'attached' not in str(x): raise
        async def hay(s): return await g.locator(s).count()
        if j=='naval':
          f0=await g.evaluate("JSON.stringify(SS.gm.g.f.uyo)"); i=await g.evaluate("(()=>{const b=SS.gm.g.f.uyo[4];return b.y*10+b.x})()"); await tap(f'.jce button',i); assert await hay('.jba.se')==1; await tap('[data-a=ggira]'); await tap('.jce button',0); await tap('.jce button',99); f1=await g.evaluate("JSON.stringify(SS.gm.g.f.uyo)"); hecho['mueve']=f0!=f1; await tap('.jbo'); await g.wait_for_function("SS.gm.g.fase==='tiros'")
        for t in range(260):
          if n>=(12 if j!='misterio' else 26): break
          s=await g.evaluate("({s:SS.scr,t:SS.gm&&SS.gm.g.turno,f:SS.gm&&SS.gm.g.fase,q:SS.gm&&MO[SS.gm.j].quien(SS.gm.g).includes('uyo'),n:SS.gm&&SS.gm.g.ev.n})")
          if s['s']=='gfin': break
          if not s['q']:
            if j!='misterio' and s['f'] in('pago','muestra') and await hay('.kpanel .btn'): await tap('.kpanel .btn')
            await g.wait_for_timeout(70); continue
          if j=='locos':
            if await hay('.um .si'):
              await tap('.um .si')
              if await hay('.jpal button'): await tap('.jpal button',1); hecho['palo']=1
            else: await tap('.jbo')
          elif j=='pesca': await tap('.vph button',n%await hay('.vph button')); await tap('.vpr button:not(.out)',n%await hay('.vpr button:not(.out)')); await tap('.vpb')
          elif j=='casino': await tap('.cnh button',n%await hay('.cnh button')); await tap('.cnr .btn:not([aria-disabled])') if await hay('.cnr .btn:not([aria-disabled])') else await tap('.cnb2')
          elif j=='dados':
            if n%3==2 and await hay('.jap') : await tap('.jr2 .btn.ink')
            else: await tap('.jst .ico',1); await tap('.jcs button',3); await tap('.jab')
          elif j=='cuatro': await tap('.j4 button',[3,2,4,1,5,0,6][n%7])
          elif j=='backgammon':
            if await hay('.bgr [data-a=bacsi]:not([aria-disabled])'): await tap('.bgr [data-a=bacsi]')
            else:
              await tap('.bgg .pu',n%await hay('.bgg .pu')); await g.wait_for_timeout(40)
              if await hay('.bgg .va,.bgl.va') and await g.evaluate("SS.gm.g.ev.n")==s['n']: await tap('.bgg .va,.bgl.va')
          elif j=='reversi':
            await tap('.jrv button:not(.si)'); assert not await g.evaluate("SS.gm.g.ev.n!==%d"%s['n']); await tap('.jrv .si',n*3%await hay('.jrv .si'))
          elif j=='damas':
            await tap('.jd .pu'); assert await hay('.jd .de'),'sin destinos'; k=0
            while await hay('.jd .de') and k<6: await tap('.jd .de'); k+=1
          elif j=='ajedrez':
            f=await g.evaluate("(()=>{const m=MO.ajedrez.ver(SS.gm.g,'uyo').movs;return m[Math.random()*m.length|0]})()"); await g.locator(f"[data-a=gsq][data-v='{f['f']}']").tap(); d=await hay('.ja .de'); assert d; await g.locator(f"[data-a=gsq][data-v='{f['h']}']").tap()
            if await hay('.jcor button'): await tap('.jcor button')
          elif j=='naval': await tap('.jag.gr .jce button:not([disabled])',n*7%60)
          elif j=='ludo': await tap('.jlu .pu') if await hay('.jlu .pu') else await tap('.jdb.ya')
          elif j=='bj':
            if s['f']=='apuesta': await tap('.jfc button',2); await tap('.jr2 .btn',1)
            else: await tap('.jr2 .btn',n%2)
          elif j=='misterio':
            if s['f']=='muestra': await tap('.mms button')
            elif s['f'] in('pista','pmuestra'): await tap('[data-a=gpis]'); await tap('[data-a=gpisb]',0); hecho['pista']=hecho.get('pista',0)+1
            elif s['f']=='inicio' and await hay('.mpt.al,.mtr.al') and n%2: await tap('[data-a=gtra]'); (await hay('[data-a=gtrb]')) and await tap('[data-a=gtrb]',0); hecho['puerta']=hecho.get('puerta',0)+1
            elif await hay('.mcs.al,.mha.al'):
              r='.mha.al' if await hay('.mha.al') else '.mcs.al'; await tap(r); hecho['entra']=hecho.get('entra',0)+(r=='.mha.al')
            elif await hay('.kpanel [data-a=gsug]') and s['f']=='sugiere':
              await tap('.kpanel [data-a=gsug]'); await tap('.mel button',n%6); await tap('.mel button',6+n%6); await tap('[data-a=gelok]'); hecho['pregunta']=hecho.get('pregunta',0)+1
            else:
              await g.wait_for_timeout(120); q='''.kpanel [data-v='{"a":"%s"}']'''%('tirar' if s['f']=='inicio' else 'fin'); await tap(q)
          await g.wait_for_timeout(60); z=await g.evaluate("SS.gm&&SS.gm.g.ev.n"); assert z!=s['n'],(j,'el toque no hizo nada',s,await g.inner_text('#toast')); n+=1
        print(w,j,n,'jugadas tocando',hecho); await c.close()
    print('errores',er); await b.close()
  web.kill()
asyncio.run(main())
