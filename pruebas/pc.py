# Quién entra a la app y a quién se le invita a seguir en el celular. Usa la página ya armada (docs) en una dirección que no es localhost
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
U={'Windows':("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36",0,1366,650,1),
'Laptop táctil':("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",10,1366,650,1),
'Mac':("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15",0,1440,800,1),
'Linux':("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",0,1920,970,1),
'Tele Android':("Mozilla/5.0 (Linux; Android 11; BRAVIA 4K VH2) AppleWebKit/537.36 Chrome/120.0 Safari/537.36",0,1920,1080,1),
'Tele Samsung':("Mozilla/5.0 (SMART-TV; Linux; Tizen 7.0) AppleWebKit/537.36 SamsungBrowser/5.0 TV Safari/537.36",0,1920,1080,1),
'Android':("Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Mobile Safari/537.36",5,393,760,0),
'Android, sitio de escritorio':("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",5,980,1890,0),
'iPhone':("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",5,390,664,0),
'Dentro de WhatsApp o Facebook':("Mozilla/5.0 (Linux; Android 13; SM-A135M; wv) AppleWebKit/537.36 Version/4.0 Chrome/143.0 Mobile Safari/537.36 [FB_IAB/FB4A]",5,360,640,0),
'Tableta Android':("Mozilla/5.0 (Linux; Android 13; SM-X200) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",5,800,1280,0)}
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8180','-d','docs'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--host-resolver-rules=MAP te-toca.test 127.0.0.1','--unsafely-treat-insecure-origin-as-secure=http://te-toca.test:8180'])
    for n,(ua,t,w,h,pc) in U.items():
      mov=t==5; c=await b.new_context(user_agent=ua,viewport={'width':w,'height':h},has_touch=mov,is_mobile=mov); await c.add_init_script(f"Object.defineProperty(Navigator.prototype,'maxTouchPoints',{{get:()=>{t}}})"); g=await c.new_page(); g.on('pageerror',lambda e:er.append(n+' '+str(e)[:200])); await g.goto('http://te-toca.test:8180/'); await g.wait_for_timeout(700)
      r=await g.evaluate("[!!document.querySelector('#pc'),!!document.querySelector('.home'),document.title]"); ok=r[0]==bool(pc) and r[1]!=bool(pc); print('bien' if ok else 'MAL',n,r); ok or mal.append(n); await c.close()
    c=await b.new_context(viewport={'width':1366,'height':650},permissions=['clipboard-read','clipboard-write']); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://te-toca.test:8180/?sala=RSND'); await g.wait_for_timeout(900)
    async def ok(x,m): r=await g.evaluate(x); print('bien' if r else 'MAL',m); r or mal.append(m)
    await ok("document.querySelector('.pct p').textContent.includes('RSND')&&document.querySelector('.pcv b').textContent==='Sala RSND'",'la invitación a una sala sigue al celular')
    await ok("navigator.serviceWorker.getRegistrations().then(r=>!r.length)",'en la computadora no se descarga la app')
    await g.click('[data-p=copia]'); await g.wait_for_timeout(200); await ok("navigator.clipboard.readText().then(t=>t==='https://redsteinyt.github.io/te-toca/?sala=RSND')",'copiar da el link de la sala'); await ok("document.querySelector('[data-p=copia] span').textContent==='Link copiado'",'y avisa')
    await g.click('[data-p=burra]'); await g.wait_for_timeout(100); await g.click('[data-p=pasa]'); await g.wait_for_timeout(900); await ok("!document.querySelector('#pc')&&!!document.querySelector('#rcod')&&document.querySelector('#rcod').value==='RSND'",'"Entra aquí" abre la app en esa sala'); await ok("navigator.serviceWorker.getRegistrations().then(r=>r.length===1)",'y ahí sí se guarda')
    await g.reload(); await g.wait_for_timeout(700); await ok("!document.querySelector('#pc')",'al recargar no vuelve a preguntar'); g2=await c.new_page(); await g2.goto('http://te-toca.test:8180/'); await g2.wait_for_timeout(700); r=await g2.evaluate("!!document.querySelector('#pc')"); print('bien' if r else 'MAL','en otra pestaña sí'); r or mal.append('otra pestaña')
    await b.close()
  finally: srv.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
