# La pantalla de "Conectando" de cada juego con sala. uso: espera.py [ancho alto]
import asyncio,subprocess,sys
from PIL import Image
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
VW,VH=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (393,760)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8182','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.XX={RS,S,go:x=>go(x),draw:()=>draw(),get ESP(){return ESP},get RJ(){return RJ}}; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':VW,'height':VH},has_touch=True,is_mobile=True,device_scale_factor=1); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:m.type=='error' and er.append(m.text[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8182'); await g.wait_for_timeout(500)
    J=await g.evaluate("Object.keys(XX.RJ)"); E=await g.evaluate("XX.ESP.juegos"); print('sin escena:',[x for x in J if x not in E],'de más:',[x for x in E if x not in J]); fr={}
    for j in J+['nada']:
      await g.evaluate("""j=>{XX.S.scr='home';XX.draw();XX.RS.d=null;XX.S.rm=null;XX.RS.j=j==='nada'?null:j;XX.RS.t0=Date.now();XX.go('rroom');clearTimeout(XX.RS.wt)}""",j)
      for k in range(4):
        await g.wait_for_timeout(330); await g.screenshot(path=f'pruebas/fotos/esp_{j}_{k}.png')
        if k==0:
          t=await g.evaluate("[document.querySelector('.rwt h1').textContent,document.querySelector('.rwt .turn p').textContent,document.documentElement.scrollWidth-innerWidth,Math.round(document.querySelector('.rwt .turn p').getBoundingClientRect().bottom),document.querySelectorAll('.rwt svg[data-ct=b],.rwt svg[data-ct=i]').length]"); fr[j]=t
        await g.evaluate("k=>{if(k===1)XX.RS.t0-=5000;XX.draw();clearTimeout(XX.RS.wt)}",k)
      fr[j].append(await g.evaluate("document.querySelector('.rwt .turn p').textContent"))
    for j,t in fr.items(): print(j,t)
    print('errores',er); await b.close()
  finally: srv.kill()
  L=J+['nada']; w,h=VW*2//3,VH*2//3; o=Image.new('RGB',(10*(w//1+6),2*(h+6)),'white')
  for q in range(2):
    for i,j in enumerate(L[q*10:q*10+10]): o.paste(Image.open(f'pruebas/fotos/esp_{j}_{2 if q%2 else 1}.png').convert('RGB').resize((w,h)),(i*(w+6),q*(h+6)))
  o.save('pruebas/fotos/esp.png'); print(o.size)
asyncio.run(main())
