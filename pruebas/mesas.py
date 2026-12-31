# Juega cada juego nuevo contra la app y pasando el celular; toma pantallas en dos tamaños
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='/tmp/m_'; J=(sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else ['locos','pesca','casino','dados','cuatro','damas','reversi','backgammon','ajedrez','naval','ludo','bj','pinta','misterio']); TAM=[(390,780),(320,568)] if 'dos' in sys.argv else [(390,780)]
PASO='''()=>{const m=SS.gm;if(SS.scr==='gfin')return 'fin';if(SS.scr==='gpasa'){document.querySelector('[data-a=gver]').click();return 'pasa'}if(!m||SS.scr!=='gmesa')return SS.scr;const M=MO[m.j],q=M.quien(m.g),id=m.app?'uyo':M.abierto?q[0]:m.ve;if(!q.includes(id))return M.auto(m.g)?'auto':'espera';const n=m.g.ev.n;return {n,f:m.g.fase||'',id}}'''
AUTO='''()=>{const m=SS.gm,M=MO[m.j],id=m.app?'uyo':M.abierto?M.quien(m.g)[0]:m.ve,g2=JSON.parse(JSON.stringify(m.g));let x=null;const o=M.mover;M.mover=function(g,i,mv,az){if(!x)x=mv;return o.call(this,g,i,mv,az)};try{M.solo(g2,id,n=>Math.random()*n|0,1)}finally{M.mover=o}if(m.j==='misterio'&&m.g.fase==='muestra')x={a:'mostrar',c:m.g.pre.c[0]};if(m.j==='pinta')x={a:'elige',w:m.g.op[0]};if(m.j==='simon')x={a:'toca',c:m.g.sec[m.g.p]??0};TM(x);return x}'''
async def main():
  web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; bad=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); aj=open('app/app.js').read().replace('const rurl =','window.RS=RS; window.SS=S; window.AA=A; const rurl ='); ju=open('app/juegos.js').read().replace("function sigue() {","window.TM=x=>mover(x); function sigue() {").replace(': 950); return; }',': 950) * (window.RAP||1)); return; }').replace('gt = setTimeout(() => { if (gm() !== m || S.scr !== "gmesa") return; const a = g.ev.n; M.solo','gt = setTimeout(() => { if (gm() !== m || S.scr !== "gmesa") return; const a = g.ev.n; M.solo')
    ju=ju.replace('}, o.ritmo ? o.ritmo(g, b) : 950) * (window.RAP||1)); return; }','}, (o.ritmo ? o.ritmo(g, b) : 950) * (window.RAP||1)); return; }').replace('o.lee || 1900)','(o.lee || 1900) * (window.RAP||1))').replace('Math.max(60, m.hasta - Date.now())','Math.max(20, (m.hasta - Date.now()) * (window.RAP||1))'); assert 'RAP' in ju
    for w,h in TAM:
      for modo in ('app','pasa'):
        for j in J:
          if j=='pinta' and modo=='app': continue
          c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce',device_scale_factor=1); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e,j=j:er.append(j+': '+str(e)[:300]))
          await g.route('**/config.js',lambda r:r.fulfill(body='window.RAP=.03;',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript')); await g.goto('http://localhost:8152'); N=['Lola','Nico'] if j in('cuatro','damas','reversi','backgammon','ajedrez','naval') else ['Lola','Nico','Eva','Cristóbal']
          await g.evaluate("([P,j,m])=>localStorage['tetoca.v1']=JSON.stringify({players:P.map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{gset:{[j]:{modo:m,niv:1,riv:3}}}})",[N,j,modo]); await g.reload(); vis=set()
          async def shot(k,full=False):
            if k in vis: return
            vis.add(k); m=await g.evaluate("document.documentElement.scrollWidth-innerWidth")
            if m>0: bad.append((j,k,w,m))
            await g.wait_for_timeout(330); await g.screenshot(path=f'{O}{j}_{w}_{modo}_{k}.png',full_page=full)
          if j==J[0] and modo=='app': await shot('home',True)
          await g.click(f'.gamecard[data-a={j}]'); await shot('0set'); 
          if modo=='app' or j=='pinta': await g.click('[data-a=ghow]'); await shot('1how'); await g.click('.sh .btn.ink')
          await g.locator('.foot [data-a=gstart]').click(); k=0; est=''
          for k in range(4000):
            e=await g.evaluate(PASO)
            if e=='fin': break
            if isinstance(e,str):
              if e in('espera','auto') and k>5: await shot('5'+e)
              if e=='auto' and j=='pinta':
                if await g.locator('canvas.yo').count():
                  B=await g.locator('#gcv').bounding_box(); await g.mouse.move(B['x']+60,B['y']+60); await g.mouse.down()
                  for q in range(12): await g.mouse.move(B['x']+60+q*14,B['y']+60+(q%3)*30)
                  await g.mouse.up(); await shot('3dibuja'); await g.locator('[data-a=gacer]').click(); await shot('3quien'); await g.locator('[data-a=gacerto]').first.click(); await shot('4muestra')
                else: await g.wait_for_timeout(50)
              if j in('dados','bj') and e=='auto': await shot('4'+(await g.evaluate("SS.gm.g.fase"))); await g.evaluate("SS.scr==='gmesa'&&['muestra','pago'].includes(SS.gm.g.fase)&&TM({a:'seguir'})")
              if j=='pinta' and e not in ('auto','pasa','fin'): await g.evaluate("SS.scr==='gmesa'&&SS.gm.g.fase==='muestra'&&TM({a:'seguir'})")
              await g.wait_for_timeout(12); continue
            await shot('2'+e['f']+('' if k<30 else 'b'));
            if k>60: await shot('3medio')
            if j=='misterio' and modo=='app':
              if k>20 and 'lib' not in vis: await g.click('[data-a=gnb]'); await shot('lib'); await g.click('[data-a=glog]'); await shot('log'); await g.click('.sh .btn.ink'); await g.locator('.sh [data-a=close]').last.click(); await g.click('[data-a=gcar]'); await shot('car'); await g.locator('.sh .btn.ink').click()
              if e['f']=='sugiere' and 'sug' not in vis: await g.click('[data-a=gsug]'); await g.locator('.mel button').nth(1).click(); await shot('sug'); await g.locator('.sh [data-a=close]').first.click() if await g.locator('.sh [data-a=close]').count() else None
            if j=='ajedrez' and 'sel' not in vis: await g.click('[data-a=gsq][data-v="62"]' if await g.evaluate("SS.gm.g.turno===SS.gm.g.orden[0]") else '[data-a=gsq][data-v="1"]'); await shot('sel')
            x=await g.evaluate(AUTO); await g.wait_for_timeout(8)
            if await g.locator('#sheet:not([hidden])').count(): await g.evaluate("AA.close?AA.close():0")
          await g.wait_for_timeout(300); await shot('9fin'); s=await g.evaluate("SS.scr"); print(w,modo,j,'fin' if s=='gfin' else 'NO TERMINA '+s,k,(await g.inner_text('h1'))[:60] if s=='gfin' else await g.evaluate("JSON.stringify([SS.gm.g.fase,SS.gm.g.turno,SS.gm.ve,document.querySelector('#toast').textContent])"))
          if s=='gfin': await g.locator('[data-a=gstart]').click(); await g.wait_for_timeout(150); assert await g.evaluate("SS.scr") in('gmesa','gpasa'); await g.reload(); await g.wait_for_timeout(200); assert await g.evaluate("SS.scr") in('gmesa','gpasa','gfin')
          await c.close()
    print('desbordes',bad,'errores',list(dict.fromkeys(er))[:8]); await b.close()
  web.kill()
asyncio.run(main())
