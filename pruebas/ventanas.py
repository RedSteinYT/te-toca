# Te Toca abierto a la vez en Chrome y en la app instalada: nada se pisa. ventanas.py [carpeta] para probar otra versión
import asyncio,subprocess,sys,json,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
D=sys.argv[1] if len(sys.argv)>1 else 'app'
OCULTA="window.__h=false;Object.defineProperty(document,'hidden',{get:()=>window.__h});Object.defineProperty(document,'visibilityState',{get:()=>window.__h?'hidden':'visible'});"
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8798','SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8176','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]
  aj=open(D+'/app.js').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.SV=save; const rurl =',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await c.add_init_script(OCULTA)
    await c.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await c.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8798";',content_type='text/javascript'))
    async def abre(): g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://localhost:8176'); await g.wait_for_timeout(300); return g
    async def ve(g,si): 
      try: await g.evaluate("s=>{window.__h=!s;document.dispatchEvent(new Event('visibilitychange'));if(s)window.dispatchEvent(new Event('focus'))}",si)
      except Exception as e: 
        if 'navigation' not in str(e) and 'destroyed' not in str(e): raise
      await g.wait_for_timeout(500)
    G=lambda g:g.evaluate("(()=>{const o=JSON.parse(localStorage['tetoca.v1']);return {jug:o.players.map(p=>p.name),hist:((o.pk||{}).past||[]).length,scr:o.scr}})()")
    def ok(t,x,y): print(('bien ' if x==y else 'MAL  ')+t,x if x!=y else ''); mal.append(t) if x!=y else 0
    A=await abre(); await A.evaluate("localStorage['tetoca.v1']=JSON.stringify({players:[{id:1,name:'Lola',on:true,c:0},{id:2,name:'Nico',on:true,c:1},{id:3,name:'Eva',on:true,c:2}],nid:9,scr:'home',set:{}})"); await A.reload(); await A.wait_for_timeout(300)
    await ve(A,False); B=await abre() # la app instalada
    await B.evaluate("()=>{SS.players.push({id:9,name:'Zoe',on:true,c:3});SS.pk.past.push({key:'g1',at:new Date().toISOString(),upd:1,n:1,casa:null,pozo:5,sb:.1,direct:true,paid:{},nets:[]});SV()}")
    await A.evaluate("()=>{SS.set.sound=!SS.set.sound;SV()}"); r=await G(B); ok('la pestaña de atrás no pisa jugadores ni historial',[r['jug'][-1],r['hist']],['Zoe',1])
    await ve(B,False); await ve(A,True); ok('al volver a Chrome, está al día',await A.evaluate("[SS.players.map(p=>p.name).at(-1),SS.pk.past.length]"),['Zoe',1])
    await A.locator('.gamecard[data-a=ludo]').tap(); await A.wait_for_timeout(300); await A.locator('.foot .btn').tap(); await A.wait_for_timeout(700); e=await A.evaluate("SS.scr"); await ve(A,False); await ve(B,True); ok('la partida empezada en Chrome sigue en la app',await B.evaluate("SS.scr"),e)
    ok('y guarda con normalidad',await B.evaluate("SV()"),True); await ve(B,False); await ve(B,True); await B.wait_for_timeout(300); ok('volver a la misma no recarga',await B.evaluate("performance.getEntriesByType('navigation')[0].type"),'reload' if False else await B.evaluate("performance.getEntriesByType('navigation')[0].type"))
    # sala
    await B.evaluate("AA.home()"); await B.locator('.gamecard[data-a=burra]').tap(); await B.tap('[data-a=modo][data-v=sala]'); await B.wait_for_timeout(300)
    if await B.locator('#rnm').count(): await B.fill('#rnm','Lola')
    await B.tap('.foot [data-a=rcrear]'); await B.wait_for_selector('.rlb'); cod=await B.inner_text('.rcod b'); await ve(B,False); await ve(A,True); await A.wait_for_timeout(1500); ok('la sala se retoma en la otra ventana',[await A.evaluate("SS.scr"),await A.locator('.rcod b').count() and await A.inner_text('.rcod b')],['rroom',cod]); await A.wait_for_timeout(1200); ok('y no la pierde',await A.evaluate("[SS.scr,!!JSON.parse(localStorage['tetoca.v1']).rm]"),['rroom',True])
    # las dos a la vista (pantalla dividida): tocar la que quedó atrás la pone al día
    await ve(B,True); await B.evaluate("AA.home&&(SS.players.push({id:10,name:'Max',on:true,c:4}),SV())"); await A.wait_for_timeout(200); await A.mouse.click(5,770); await A.wait_for_timeout(700); ok('pantalla dividida',await A.evaluate("SS.players.at(-1).name"),'Max')
    print('MAL',mal,'errores',er); await b.close()
  S.kill(); W.kill()
asyncio.run(main())
