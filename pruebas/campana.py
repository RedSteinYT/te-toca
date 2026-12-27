# La campana del inicio: cabe en todos los anchos, enseña la notificación de cada etapa y enciende y apaga. También: si la versión nueva recarga con "¡Te toca!" abierta, la ventana vuelve
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
sys.path.insert(0,'pruebas'); import avisos as V
async def main():
  subprocess.run(['python3','construir.py','https://te-toca-salas.onrender.com','https://redsteinyt.github.io/te-toca/','/tmp/web98'],check=True,stdout=-3)
  W=subprocess.Popen(['python3','-m','http.server','8198','-d','/tmp/web98'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]; U='http://localhost:8198/'
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h,r in((320,568,0),(360,640,8),(375,667,33),(384,800,1),(385,800,4),(393,873,0),(412,915,120),(768,1024,16)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion='reduce',locale='es-PE'); await c.grant_permissions(['notifications'],origin=U); await c.add_init_script(V.FALSO); n=[]
      async def sv(q):
        H={'access-control-allow-origin':'*','access-control-allow-headers':'content-type'}
        if q.request.method=='OPTIONS': return await q.fulfill(status=204,headers=H)
        n.append(q.request.url.split('/')[-1]); await q.fulfill(headers=H,json={'k':V.CLAVE,'ok':1})
      await c.route('https://te-toca-avisos.netlify.app/**',sv); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.goto(U+'config.js'); d,_=await g.evaluate(V.HOY); E={'n':r,'ok':r,'per':0,'racha':r,'max':r,'ult':d-1}; await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':1,'est':{'seis' if r%2 else 'escalera':E}}); await g.goto(U); await g.wait_for_function("navigator.serviceWorker.controller",timeout=30000); await g.wait_for_timeout(500)
      m=await g.evaluate("(()=>{const B=[...document.querySelectorAll('.htp>*')].map(e=>e.getBoundingClientRect());return [Math.max(...B.map(q=>q.right))<=innerWidth-15,Math.min(...B.map(q=>q.left))>=15,Math.max(...B.map(q=>q.top))-Math.min(...B.map(q=>q.top))<8,B.every((q,i)=>!i||q.left>=B[i-1].right+4),document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('.htp .shr')].every(e=>e.offsetHeight<=56)]})()"); ok(f'{w}: los cuatro botones caben en una fila',all(m),m)
      await g.screenshot(path=f'pruebas/fotos/camp_{w}_inicio.png',clip={'x':0,'y':0,'width':w,'height':min(h,300)}); await g.click('.htp .rcm'); await g.wait_for_timeout(500); await g.screenshot(path=f'pruebas/fotos/camp_{w}.png'); q=await g.evaluate("(()=>{const s=document.querySelector('.sh');return [s.scrollWidth<=s.clientWidth+1,document.querySelector('.avm+p').getBoundingClientRect().top>document.querySelector('.avm').getBoundingClientRect().bottom]})()"); ok(f'{w}: la ventana entra bien',all(q),q)
      await g.click('#sheet [data-a=lavisa][data-v=true]'); await g.wait_for_timeout(700); ok(f'{w}: Sí la enciende y la campana del inicio se pinta',await g.get_attribute('.htp .rcm','aria-pressed')=='true' and 'anota' in n and await g.get_attribute('#sheet [data-v=true]','aria-pressed')=='true',n)
      if w==393: await g.screenshot(path='pruebas/fotos/camp_si.png')
      await g.click('#sheet [data-a=close]'); await g.wait_for_timeout(300); await g.reload(); await g.wait_for_timeout(700); ok(f'{w}: sigue encendida al abrir de nuevo',await g.get_attribute('.htp .rcm','aria-pressed')=='true'); await g.click('.htp .rcm'); await g.click('#sheet [data-a=lavisa][data-v=false]'); await g.wait_for_timeout(500); ok(f'{w}: No la apaga',await g.get_attribute('.htp .rcm','aria-pressed')=='false' and n[-1]=='borra',n); await c.close()
    # llega una versión nueva con la ventana abierta
    c=await b.new_context(viewport={'width':393,'height':873},has_touch=True,is_mobile=True); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto(U+'config.js'); await g.evaluate("localStorage['tetoca.v1']='{\"nid\":1}'"); await g.goto(U+'?reto'); await g.wait_for_function("navigator.serviceWorker.controller",timeout=30000); await g.wait_for_timeout(1500); ok('la ventana está abierta',await g.evaluate("document.querySelector('#sheet').dataset.k")=='lrec'); await g.reload(); await g.wait_for_timeout(1500); await g.evaluate("sessionStorage.clear()"); await g.reload(); await g.wait_for_timeout(1500); ok('y otra vez, con la app ya guardada',await g.evaluate("document.querySelector('#sheet').dataset.k")=='lrec')
    await g.evaluate("window.VIEJA=1;navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))"); await g.wait_for_timeout(2500); ok('la versión nueva recarga y la ventana vuelve',await g.evaluate("[window.VIEJA,document.querySelector('#sheet').dataset.k].join()")==',lrec',await g.evaluate("[window.VIEJA,document.querySelector('#sheet').dataset.k].join()")); await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
