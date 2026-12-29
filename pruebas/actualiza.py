# Un celular con una versión vieja guardada: ¿llega la nueva?, ¿cuánto baja?
import asyncio,subprocess,os,shutil,threading,http.server,functools,time,re
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
D='/tmp/pag'; B=[0,0]; LENTO=[0]
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a): pass
  def end_headers(s): s.send_header('Cache-Control','max-age=600'); super().end_headers()
  def copyfile(s,a,b):
    d=a.read(); B[0]+=len(d); B[1]+=1
    if LENTO[0]: time.sleep(len(d)/LENTO[0])
    b.write(d)
def pon(src): # con la fecha de hoy, como al publicar: si no, el servidor de prueba diría que nada cambió
  shutil.rmtree(D,ignore_errors=True); shutil.copytree(src,D); [os.utime(os.path.join(r,x)) for r,_,L in os.walk(D) for x in L]
async def main():
  G='.'; subprocess.run(f'rm -rf /tmp/v_old && mkdir /tmp/v_old && git -C {G} archive {VIEJA} docs | tar x -C /tmp/v_old',shell=True,check=True); pon('/tmp/v_old/docs')
  srv=http.server.ThreadingHTTPServer(('',8161),functools.partial(H,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start(); er=[]
  async with async_playwright() as p:
    c=await p.chromium.launch_persistent_context('/tmp/perfil_act',executable_path='/usr/bin/google-chrome',viewport={'width':390,'height':780},has_touch=True,is_mobile=True)
    g=c.pages[0]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.set_default_timeout(20000); U='http://localhost:8161/'
    ver=lambda: g.evaluate("caches.keys().then(k=>k.filter(x=>x.startsWith('tetoca-')).join())")
    async def esp(f):
      for _ in range(600):
        try:
          if f(await ver()): return
        except Exception as e:
          if 'navigation' not in str(e) and 'destroyed' not in str(e): raise
        await asyncio.sleep(.1)
      print('NO LLEGÓ',await ver(),await g.evaluate("navigator.serviceWorker.getRegistration().then(r=>[r.installing&&r.installing.state,r.waiting&&r.waiting.state,r.active&&r.active.state])"),B,open(D+'/sw.js').read()[70:110]); raise Exception('no llegó')
    lib="document.querySelector('.mle')?'nueva':'vieja'"
    async def libreta():
      await g.locator('.gamecard[data-a=misterio]').tap(); await g.locator('.foot [data-a=gstart]').tap(); await g.locator('[data-a=gnb]').tap(); r=await g.evaluate(lib); await g.locator('#sheet .ico[data-a=close]').tap(); await g.locator('[data-a=gquit]').tap(); await g.locator('[data-a=gbye]').tap(); await g.locator('.top [data-a=home]').tap(); return r
    await g.goto(U); await g.wait_for_function("navigator.serviceWorker.controller",timeout=30000); await g.reload(); print('antes',await ver(),B, await libreta()); viejo=await ver()
    # se publica la nueva con el celular en los ajustes de un juego; al volver a abrir, a 4G lento
    await g.locator('.gamecard[data-a=misterio]').tap(); pon('docs'); B[:]=[0,0]; LENTO[0]=400000; t=time.time(); await g.reload()
    await esp(lambda k:k!=viejo and ',' not in k); print('nueva guardada en %.1f s'%(time.time()-t),await ver(),'bajó KB',B[0]//1000,'archivos',B[1])
    await g.wait_for_timeout(1500); print('pantalla',await g.evaluate("document.querySelector('h1').innerText")); await g.locator('.top [data-a=home]').tap(); await g.wait_for_timeout(2500); print('libreta',await libreta()); await g.locator('.nver').scroll_into_view_if_needed(); await g.screenshot(path='/tmp/nv1.png'); await g.locator('.nver').tap(); await g.wait_for_timeout(1500); print('aviso',await g.inner_text('#toast'))
    # otra versión con el celular ya en la nueva: botón y también sola al volver a abrir
    v2=await ver(); subprocess.run("TT_VER='prueba 2' python3 construir.py '' '' /tmp/v2 >/dev/null 2>&1 || true",shell=True); s=open('app/juegos.js').read(); B[:]=[0,0]
    if os.path.exists('/tmp/v2/sw.js'):
      pon('/tmp/v2'); await g.locator('.nver').tap(); await g.wait_for_timeout(500); print('botón',await g.inner_text('#toast')); await g.wait_for_function("window.TT_VER==='prueba 2'",timeout=30000); await g.wait_for_timeout(900); print('tras botón',await g.inner_text('.nver'),'|',await g.inner_text('#toast'),'KB',B[0]//1000)
    # a media partida no se corta
    subprocess.run("TT_VER='prueba 3' python3 construir.py '' '' /tmp/v3 >/dev/null",shell=True); v2=re.search('tetoca-\\w+',open('/tmp/v3/sw.js').read())[0]; pon('/tmp/v3'); await g.locator('.gamecard[data-a=ajedrez]').tap(); await g.wait_for_timeout(300); await g.locator('.foot [data-a=gstart]').tap(); await g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); await esp(lambda k:k==v2); await g.wait_for_timeout(1200); print('a media partida',await g.locator('.jtb').count(),await g.evaluate('window.TT_VER')); await g.locator('[data-a=gquit]').tap(); await g.locator('[data-a=gbye]').tap(); await g.wait_for_timeout(1500); print('al salir',await g.evaluate('window.TT_VER'),await g.evaluate("document.querySelector('h1').innerText"))
    await c.set_offline(True); await g.reload(); await g.wait_for_timeout(500); print('sin internet',await g.evaluate("document.querySelector('h1').innerText")); await g.locator('.top [data-a=home]').tap(); await g.locator('.nver').tap(); await g.wait_for_timeout(300); print(await g.inner_text('#toast')); print('errores',er); await c.close()
import sys; VIEJA=sys.argv[1] if len(sys.argv)>1 else subprocess.check_output(['git','log','-2','--format=%h','--','docs/sw.js'],text=True).split()[1]; shutil.rmtree('/tmp/perfil_act',ignore_errors=True); asyncio.run(main())
