# Fotos para el aviso de instalación (iconos/foto-N.webp)
import asyncio,subprocess,io
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
N=['Lola','Nico','Dante','Mamá','Papá']
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8174','-d','/tmp/webi'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def abre(**k):
      c=await b.new_context(viewport={'width':360,'height':720},device_scale_factor=3,has_touch=True,is_mobile=True,service_workers='block'); g=await c.new_page(); g.set_default_timeout(6000); await g.goto('http://localhost:8174'); await g.evaluate("([N,k])=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:30,scr:'home',set:k})",[N,k]); await g.reload(); await g.wait_for_timeout(1200); return g
    async def foto(g,n): d=await g.screenshot(); Image.open(io.BytesIO(d)).convert('RGB').save(f'iconos/foto-{n}.webp',quality=82,method=6); await g.context.close()
    g=await abre(); await foto(g,1)
    g=await abre(gset={'misterio':{'modo':'app','niv':1,'riv':3}}); await g.tap('.gamecard[data-a=misterio]'); await g.wait_for_timeout(300); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(3500)
    for _ in range(60):
      if await g.locator('button:has-text("Tirar los dados")').count(): break
      await g.wait_for_timeout(500)
    await g.locator('button:has-text("Tirar los dados")').tap(); await g.wait_for_timeout(1800); await foto(g,2)
    g=await abre(umodo='app',uriv=3); await g.tap('.gamecard[data-a=burra]'); await g.wait_for_timeout(300); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(9000); await foto(g,3)
    g=await abre(gset={'ludo':{'modo':'app','niv':1,'riv':3}}); await g.tap('.gamecard[data-a=ludo]'); await g.wait_for_timeout(300); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(2500); await foto(g,4)
    await b.close()
  W.kill()
asyncio.run(main())
