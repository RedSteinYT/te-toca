# Terminar un juego, salir y abrir otro: siempre debe abrirse el elegido. Sin internet y en salas
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
J='locos pesca casino dados cuatro damas reversi backgammon ajedrez naval ludo bj pinta misterio cajas agua minas fusion simon muros hanoi desliza nono atasco conecta tubos'.split(); VIEJO='viejo' in sys.argv
async def main():
  ap='app' ; jf='respaldo_juegos_2210.js' if VIEJO else 'app/juegos.js'; af='respaldo_app_2210.js' if VIEJO else 'app/app.js'
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3,stderr=-3); W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]; n=0
  aj=open(af).read().replace('const rurl =','window.RS=RS; window.SS=S; const rurl =',1); ju=open(jf).read()
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def tel(i):
      c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto('http://localhost:8152/'); await g.evaluate("i=>localStorage['tetoca.v1']=JSON.stringify({players:['Lola','Nico','Eva','Beto'].map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{rme:{n:'Tel'+i,c:i}}})",i); await g.reload(); return g
    g=await tel(0); print('arranque',er, (await g.inner_text('body'))[:80].replace(chr(10),' '),flush=True)
    abre=lambda j: g.locator(f'.gamecard[data-a={j}]').tap()
    # sin internet: todos los pares, terminando de dos maneras
    await g.context.set_offline(True)
    for a in (J if 'sala' not in sys.argv else []):
      for z in J:
        if a==z: continue
        if a!=z and (n%2==0): pass
        await abre(a); await g.locator('.foot [data-a=gstart]').tap(); x=await g.evaluate('SS.gm.j')
        if x!=a: mal.append(('inicio',a,x))
        # final de la partida, tal como la deja el motor, y salir por Inicio
        await g.evaluate("(()=>{const m=SS.gm;m.g.fin={g:[(m.g.orden||[])[0]].filter(Boolean),k:'',sol:m.g.sol};SS.scr='gfin';localStorage['tetoca.v1']=JSON.stringify(SS)})()")
        if n%2: await g.context.set_offline(False); await g.reload(); await g.context.set_offline(True)
        else: await g.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='sound';document.body.append(b);b.click();b.remove()})()")
        if not await g.locator('.ends3 [data-a=home]').count(): mal.append(('sin final',a)); break
        await g.locator('.ends3 [data-a=home]').tap(); await abre(z)
        t=await g.evaluate('SS.scr'); await g.locator('.foot [data-a=gstart]').tap(); x=await g.evaluate('SS.gm.j'); n+=1
        if x!=z or t!='g_'+z: mal.append((a,z,'abrió',t,x))
        await g.wait_for_timeout(20)
        if await g.locator('[data-a=gquit]').count(): await g.locator('[data-a=gquit]').tap(); await g.locator('[data-a=gbye]').tap(); y=await g.evaluate('SS.scr'); y!='g_'+z and mal.append(('salir',z,y))
        await g.locator('.top [data-a=home]').tap()
    print('sin internet, pares',n,'mal',len(mal),mal[:6])
    ant='charadas impostor poker bomba tabu probable trivia lobo bingo burra'.split(); C=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(b=>b.dataset.a)"); V=[c for c in C if c not in J]; mv=[]
    await g.evaluate("(()=>{const e=SS.players;for(let i=5;i<9;i++)e.some(p=>p.id===i)||e.push({id:i,name:'J'+i,on:true,c:i});localStorage['tetoca.v1']=JSON.stringify(SS)})()")
    for a in V:
      z=J[V.index(a)%len(J)]; await g.evaluate("SS.players.forEach((p,i)=>p.on=i<"+("4" if z not in ('cuatro','damas','reversi','backgammon','ajedrez','naval') else "2")+")"); await abre(z); await g.locator('.foot [data-a=gstart]').tap(); await g.evaluate("(()=>{SS.gm.g.fin={g:[],k:'',sol:SS.gm.g.sol};SS.scr='gfin';SS.players.forEach(p=>p.on=true);const b=document.createElement('button');b.dataset.a='sound';document.body.append(b);b.click();b.remove()})()"); await g.locator('.ends3 [data-a=home]').tap(); await abre(a); t=[await g.evaluate('SS.scr'),(await g.inner_text('h1'))[:26],await g.evaluate('!!SS.gm')]; mv.append((a,*t)); await g.locator('.top [data-a=home]').first.tap()
    print('hacia los anteriores',mv)
    await g.context.set_offline(False)
    # en salas, seguidas y mezcladas con partidas sin internet; el segundo celular entra con código
    h=await tel(1); k=await tel(2); m2=[]; q=0; ord=J+J[::-1]
    for i,z in enumerate(ord):
      print(i,z,await g.evaluate('SS.scr'),(await g.inner_text('#toast')),er[:2],flush=True)
      u=ord[i-1]
      if i%2: # antes, una partida de otro juego en un celular
        await abre(u); await g.locator('[data-a=modo][data-v=uno]').tap(); await g.locator('.foot [data-a=gstart]').tap(); await g.evaluate("(()=>{SS.gm.g.fin={g:[],k:'',sol:SS.gm.g.sol};SS.scr='gfin'})()"); await g.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='sound';document.body.append(b);b.click();b.remove()})()"); await g.locator('.ends3 [data-a=home]').tap()
      await abre(z); await g.locator('[data-a=modo][data-v=sala]').tap(); await g.locator('.foot [data-a=rcrear]').tap(); await g.wait_for_selector('.rlb'); d=await g.evaluate('({j:RS.d.juego,c:RS.d.sala})')
      if d['j']!=z: m2.append((u,z,'sala',d['j']))
      F=(g,h) if z=='muros' else (g,h,k) # Muros es de 2 o de 4
      for f in F[1:]:
        await f.locator('[data-a=runir]').tap(); await f.fill('#rcod',d['c']); await f.locator('[data-f=rcod] .btn').tap(); await f.wait_for_selector('.rlb')
      await g.wait_for_function(f'RS.d.jug.length==={len(F)}'); await g.locator('[data-a=rgo]').tap()
      for f in F:
        await f.wait_for_function("RS.d.fase==='juego'"); await f.wait_for_timeout(200); x=await f.evaluate("({j:RS.d.juego,m:!!document.querySelector('.j-'+RS.d.juego)})")
        if x['j']!=z or not x['m']: m2.append((z,'mesa',x))
      for f in F[::-1]: # salir a media partida
        await f.wait_for_timeout(250)
        if await f.evaluate("!document.querySelector('#sheet').hidden"): await f.locator('#sheet .btn').last.tap()
        await f.locator('[data-a=rexit]').first.tap(); await f.locator('[data-a=rbye]').tap(); y=await f.evaluate('({s:SS.scr,d:!!RS.d,r:!!SS.rm})')
        if y!={'s':'g_'+z,'d':False,'r':False}: m2.append((z,'salió a',y))
        await f.locator('.top [data-a=home]').tap()
      q+=1
    print('salas',q,'mal',len(m2),m2[:6]); print('errores',er[:4]); await b.close()
  S.kill(); W.kill()
import traceback
try: asyncio.run(asyncio.wait_for(main(),2600))
finally: subprocess.run('fuser -k 8152/tcp 8795/tcp',shell=True,stderr=-3,stdout=-3)
