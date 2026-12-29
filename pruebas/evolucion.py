# Hoja con las 8 etapas de la racha de cada juego, para revisarlas a ojo
import asyncio,subprocess,sys
from diarios import J,NOMBRE
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
HOJA='''<!doctype html><meta charset=utf-8><style>@font-face{font-family:B;src:url(baloo2.woff2);font-weight:400 800}body{margin:0;background:#8FE3C4;font-family:B;padding:14px;width:1420px}.f{display:flex;gap:12px;margin-bottom:16px}.c{position:relative;width:166px;height:222px;border-radius:28px;overflow:hidden;background:var(--rb);box-shadow:0 7px 0 var(--rs);color:var(--rt)}.c h3{position:relative;margin:14px 0 0 14px;font-size:25px;line-height:1;font-weight:800;z-index:2}.c p{position:relative;margin:5px 10px 0 14px;font-size:14px;line-height:1.1;font-weight:600;z-index:2}.rmu{position:absolute;inset:0;width:100%;height:100%}.c>.rmas,.c>svg[data-t]{position:absolute;left:50%;bottom:-6px;width:92px;margin-left:-46px;overflow:visible;height:auto}</style><body></body>'''
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8190','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.TTT=T;window.HHH=HAT;const rurl =',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':1448,'height':28+len(J)*240},device_scale_factor=1.4); g.on('pageerror',lambda e:er.append(str(e)[:300]))
    await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/hoja.html',lambda r:r.fulfill(body=HOJA,content_type='text/html'))
    await g.goto('http://localhost:8190/'); await g.add_script_tag(url='racha.js'); await g.wait_for_timeout(300)
    H=await g.evaluate("""NOMBRE=>{const R=TTR({T:TTT,HAT:HHH,INK:'#1F2A6B',RED:'#D93A30',SUN:'#FFC531',BLUE:'#2F5BEA',GREEN:'#12805A'});return Object.keys(NOMBRE).map(j=>`<div class=f>${R.UMB.map((u,n)=>`<div class=c style="${R.estilo(j,n)}">${R.mundo(j,n,166,222)}<h3>${NOMBRE[j]}</h3><p>${u}: ${R.NOMB[j][n]}</p>${R.mascota(j,n,n>5?'yay':n%3?'side':'up')}</div>`).join('')}</div>`).join('')}""",NOMBRE)
    await g.goto('http://localhost:8190/hoja.html'); await g.evaluate("h=>document.body.innerHTML=h",H); await g.wait_for_timeout(400); await g.screenshot(path='pruebas/fotos/evolucion.png'); print('errores',er); await b.close()
  W.kill()
asyncio.run(main())
