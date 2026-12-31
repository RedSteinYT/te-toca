import asyncio,subprocess,os,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
N=['Nico','Valentina','Ramiro','Cristóbal','Lola','José','Mamá']
async def main():
  subprocess.run(['python3','construir.py','https://te-toca-salas.onrender.com','https://redsteinyt.github.io/te-toca/','/tmp/web'],check=True,cwd='.')
  web=subprocess.Popen(['python3','-m','http.server','8160','-d','/tmp/web'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.goto('http://localhost:8160'); await g.evaluate("navigator.serviceWorker.ready"); await g.wait_for_function("navigator.serviceWorker.controller&&caches.keys().then(k=>k.length>0)",timeout=30000)
    await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:20,scr:'home',set:{}})",N)
    web.kill(); web.wait(); await c.set_offline(True); fallos=[]; g.on('requestfailed',lambda r:fallos.append(r.url) if '8160' in r.url else 0)
    await g.close(); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e))); g.on('requestfailed',lambda r:fallos.append(r.url) if '8160' in r.url else 0)
    await g.goto('http://localhost:8160/'); print('abre sin conexión:',await g.inner_text('.word')); n=await g.evaluate("""async()=>{let k=0;const H=await (await fetch('fotos.js')).text();const L=[...new Set([...H.matchAll(/"([a-z]+-[a-z0-9]+)":/g)].map(m=>m[1]).concat('lobo'))];for(const h of L){const i=new Image();i.src='hojas/'+h+'.webp';await i.decode();if(i.naturalWidth==1440)k++}return [k,L.length,document.fonts.check('20px "Baloo TT"')]}"""); print('hojas de dibujos cargadas',n); await g.wait_for_timeout(500); await g.screenshot(path='pruebas/fotos/off_inicio.png')
    async def ini(a):
      for _ in range(3):
        await g.evaluate("()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.scr='home';for(const k of['ug','game','ig','bg','xg','qg','vg','lg','bn','gm'])o[k]=null;localStorage['tetoca.v1']=JSON.stringify(o)}"); await g.reload()
        if await g.locator('.gamecard').count(): break
      await g.click(f'.gamecard[data-a={a}]'); await g.wait_for_timeout(250)
    J=[('charadas','.foot .btn'),('impostor','.foot .btn'),('poker','.foot .btn'),('bomba','.foot .btn'),('tabu','.foot .btn'),('probable','.foot .btn'),('trivia','.foot .btn'),('lobo','.foot .btn'),('bingo','.foot .btn'),('burra','.foot .btn')]+[(j,'.foot .btn') for j in('locos','pesca','casino','dados','cuatro','damas','reversi','backgammon','ajedrez','naval','ludo','bj','pinta','misterio','popular','tele','escalera','seis','cajas','agua','minas','fusion','simon','muros','subasta','verdades','tutti','hanoi','desliza','nono','atasco','conecta','tubos')]
    for a,s in J:
      await ini(a); sc0=(await g.evaluate("JSON.parse(localStorage['tetoca.v1']).scr"))
      if s: await g.locator(s).last.click(); await g.wait_for_timeout(500)
      sc=await g.evaluate("JSON.parse(localStorage['tetoca.v1']).scr"); im=await g.evaluate("[...document.querySelectorAll('i.im')].length"); print(f'{a:10} {sc0} -> {sc}'); assert sc!='home' and (not s or sc!=sc0),a
      if a=='trivia': await g.click('[data-a=vgo]'); await g.wait_for_timeout(400); await g.screenshot(path='pruebas/fotos/off_trivia.png')
      if a=='bingo': await g.click('[data-a=ngo]'); await g.wait_for_timeout(400); await g.screenshot(path='pruebas/fotos/off_bingo.png')
      if a=='probable': pass
    await ini('bingo'); await g.click('[data-a=nrol][data-v=sala]'); await g.fill('#rnm','Nico'); await g.click('[data-a=rcrear]'); print('crear sala sin internet:',await g.inner_text('#toast'))
    print('archivos que fallaron',fallos); print('errores',er); await b.close()
asyncio.run(main())
