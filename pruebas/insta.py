# Botón Instalar y gesto de volver: fotos en varios tamaños y comportamiento. Usa la página armada
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
UA='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'; IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
async def main():
  subprocess.run(['python3','construir.py','https://te-toca-salas.onrender.com','https://redsteinyt.github.io/te-toca/','/tmp/webi'],check=True); W=subprocess.Popen(['python3','-m','http.server','8172','-d','/tmp/webi'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in ((393,736),(360,640),(412,915),(320,568),(768,1024)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,user_agent=UA,service_workers='block'); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.goto('http://localhost:8172'); await g.wait_for_timeout(1100); await g.screenshot(path=f'/tmp/in_{w}_a.png'); k=await g.evaluate("[...document.querySelectorAll('.htp>*')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.height)]})")
      await g.locator('[data-a=insta]').tap(); await g.wait_for_timeout(1100); await g.screenshot(path=f'/tmp/in_{w}_b.png'); m=await g.evaluate("(()=>{const s=document.querySelector('.sh');return [s.scrollWidth-s.clientWidth,s.scrollHeight,s.clientHeight,document.documentElement.scrollWidth-innerWidth]})()"); await g.locator('[data-a=instya]').tap(); await g.wait_for_timeout(1300); await g.screenshot(path=f'/tmp/in_{w}_c.png'); print(w,h,'barra',k,'hoja',m,await g.inner_text('#toast'),'| versión',await g.inner_text('.nver')); await c.close()
    c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,user_agent=IP,service_workers='block'); g=await c.new_page(); await g.goto('http://localhost:8172'); await g.locator('[data-a=insta]').tap(); await g.wait_for_timeout(600); await g.locator('[data-a=instya]').tap(); await g.wait_for_timeout(1300); await g.screenshot(path='/tmp/in_ip.png'); await c.close()
    print('errores',er); await b.close()
  W.kill()
asyncio.run(main())
