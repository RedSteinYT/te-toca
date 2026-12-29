# Quien ya había aceptado las notificaciones cuando solo existían las 7 p. m.: al actualizar sigue encendido, sin volver a pedirle nada, y puede cambiar su hora.
# Usa la versión 1.4.1 tal como se publicó y las funciones de verdad (avisos/banco.mts)
import asyncio,subprocess,json,sys,shutil,urllib.request,datetime
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
sys.path.insert(0,'pruebas'); import avisos as V, diarios
ANTES='8f6d0fa'; D='/tmp/webantes'; U='http://localhost:8231/'
def pone(q):
  subprocess.run(f'rm -rf {D}.n && mkdir -p {D}.n {D}',shell=True,check=True)
  if q=='antes': subprocess.run(f'git archive {ANTES} docs | tar x -C {D}.n --strip-components=1',shell=True,check=True)
  else: subprocess.run(['python3','construir.py','https://te-toca-salas.onrender.com','https://redsteinyt.github.io/te-toca/',D+'.n'],check=True,stdout=-3)
  subprocess.run(['rsync','-a','--delete',D+'.n/',D+'/'],check=True) if shutil.which('rsync') else subprocess.run(f'find {D} -mindepth 1 -delete; cp -r {D}.n/. {D}/',shell=True,check=True)
def pide(q): return json.load(urllib.request.urlopen('http://localhost:8796/'+q))
async def main():
  pone('antes'); W=subprocess.Popen(['python3','-m','http.server','8231','-d',D],stdout=-3,stderr=-3); B=subprocess.Popen(['node','--experimental-strip-types','--no-warnings','banco.mts'],cwd='avisos',stdout=subprocess.PIPE); B.stdout.readline(); er=[]; mal=[]
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  hoy=datetime.date.today(); sale=lambda dia,horas:[h for h in horas if len(pide(f'_hora?t={hoy+datetime.timedelta(dia)}T{h:02d}:00:05-05:00')['sale'])]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); red={'va':True}
    c=await b.new_context(viewport={'width':393,'height':820},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion='reduce',locale='es-PE',timezone_id='America/Lima'); await c.grant_permissions(['notifications'],origin=U); await c.add_init_script(V.FALSO.replace("p256dh:'x',auth:'y'","p256dh:'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM',auth:'tBHItJI5svbpez7KI4CCXg'")+";Notification.requestPermission=(o=>function(){window.pidio=(+sessionStorage.pidio||0)+1;sessionStorage.pidio=window.pidio;return o.call(Notification)})(Notification.requestPermission)"); lleg=[]
    async def sv(r):
      if not red['va']: return await r.abort()
      if r.request.method=='POST': lleg.append((r.request.url.split('/')[-1],r.request.post_data_json))
      x=await c.request.fetch(r.request.url.replace('https://te-toca-avisos.netlify.app','http://localhost:8796'),method=r.request.method,data=r.request.post_data,headers={'content-type':'application/json'}); await r.fulfill(status=x.status,body=await x.body(),headers={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'content-type'}) # el permiso real es solo para la página publicada
    await c.route('https://te-toca-avisos.netlify.app/**',sv); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(str(e)[:250])); st=lambda:g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    num=lambda:g.evaluate("window.TT_NUM"); cierra=lambda:g.evaluate("document.querySelectorAll('#sheet:not([hidden]) [data-a=close]').forEach(b=>b.click())")
    # hoy, con la versión publicada: dice que sí
    await g.goto(U); await g.wait_for_function("navigator.serviceWorker.controller",timeout=40000); await g.reload(); await g.wait_for_timeout(1500); await cierra(); await g.wait_for_timeout(300); await g.click('.htp .rcm'); await g.click('#sheet [data-a=lavisa][data-v=true]'); await g.wait_for_timeout(1500); L=pide('_lista'); antes=await st()
    ok(f'versión {await num()}: aceptó, y quedó anotado sin hora propia',await num()=='1.4.1' and len(L)==1 and 'a' not in L[0] and antes['set']['avisa'] is True,L); dir0=L[0]['s']['endpoint']
    ok('si no abre la app nueva, le sigue llegando a las 7 p. m. y solo a esa hora',sale(1,range(24))==[19])
    # llega la versión nueva, justo cuando el servicio no responde
    lleg.clear(); red['va']=False; pone('nueva'); await cierra(); await g.evaluate("sessionStorage.removeItem('pidio');navigator.serviceWorker.getRegistration().then(r=>{r.update()})")
    for _ in range(80):
      await g.wait_for_timeout(500)
      try:
        if await num()!='1.4.1' and await g.locator('.htp .rcm').count(): break
      except Exception: pass
    await g.wait_for_timeout(1500); s=await st(); ok(f'se actualizó a la {await num()} sin servicio: sigue encendida y no se queja',await num()!='1.4.1' and s['set']['avisa'] is True and await g.get_attribute('.htp .rcm','aria-pressed')=='true' and 'pudieron' not in await g.evaluate("(document.querySelector('#toast')||{}).textContent||''"),s['set'].get('avisa')); L=pide('_lista'); ok('y mientras tanto no pierde su aviso de las 7 p. m.',len(L)==1 and sale(2,range(24))==[19],L)
    red['va']=True; await g.reload(); await g.wait_for_timeout(2500); L=pide('_lista'); ok('al volver a abrirla: mismo celular, anotado una sola vez, con sus 7 p. m. y el de antes de dormir',len(L)==1 and L[0]['s']['endpoint']==dir0 and L[0].get('a')==[19,22],L)
    ok('sin saludo repetido, sin borrarlo y sin volver a pedir permiso',all(x[0]=='anota' and not x[1].get('hola') for x in lleg) and not await g.evaluate("sessionStorage.pidio"),lleg); ok('le llega a las 7 p. m., y a las 10 solo si aún le falta',sale(3,range(24))==[19,22])
    await cierra(); await g.wait_for_timeout(300); await g.click('.htp .rcm'); await g.wait_for_timeout(500); await g.screenshot(path='pruebas/fotos/antes_campana.png'); ok('la campana le muestra sus 7 p. m., en Sí',await g.inner_text('.avx strong')=='7\u00a0p.\u00a0m.' and await g.get_attribute('#sheet [data-a=lavisa][data-v=true]','aria-pressed')=='true')
    # cambia la hora
    for _ in range(10): await g.click('[data-a=lavhor][data-v="-1"]')
    await g.wait_for_timeout(2000); L=pide('_lista'); ok('cambia a las 9 a. m.: queda guardado en el mismo celular',len(L)==1 and L[0]['s']['endpoint']==dir0 and L[0]['a']==[9,13,18,22],L); ok('desde ahí le llega a las 9, 1, 6 y 10, y ya no a las 7',sale(4,range(24))==[9,13,18,22]); await g.screenshot(path='pruebas/fotos/antes_9.png')
    await g.reload(); await g.wait_for_timeout(1500); await cierra(); ok('al abrir otra vez, recuerda sus 9 a. m.',(await st())['set']['avh']==9)
    # de qué juegos: quien ya estaba empieza con los dos que jugaba; los que llegaron después salen, pero sin elegir
    await g.wait_for_timeout(300); await g.click('.htp .rcm'); ok('empieza con sus dos juegos elegidos',await g.evaluate("[...document.querySelectorAll('.avj[aria-pressed=true]')].map(e=>e.dataset.v).join()")=='escalera,seis' and await g.locator('.avj').count()==len(diarios.J)); await g.click('.avj[data-v=seis]'); await g.wait_for_timeout(1500); L=pide('_lista'); ok('deja uno: sigue anotado y a sus horas',len(L)==1 and L[0]['s']['endpoint']==dir0 and sale(5,range(24))==[9,13,18,22],L); ok('y no viaja qué juegos eligió','seis' not in json.dumps(L) and 'escalera' not in json.dumps(L),L)
    await g.click('.avj[data-v=escalera]'); await g.wait_for_timeout(1500); ok('no deja ninguno: no le llega nada',pide('_lista')==[] and await g.get_attribute('#sheet [data-a=lavisa][data-v=false]','aria-pressed')=='true',pide('_lista')); await g.click('.avj[data-v=escalera]'); await g.wait_for_timeout(1800); L=pide('_lista'); ok('elige uno otra vez: vuelve solo, con sus horas y sin pedir permiso',len(L)==1 and L[0]['a']==[9,13,18,22] and not await g.evaluate("sessionStorage.pidio"),L); await cierra()
    await g.wait_for_timeout(300); await g.click('.htp .rcm'); await g.click('#sheet [data-a=lavisa][data-v=false]'); await g.wait_for_timeout(1200); ok('apagar lo borra del servicio',pide('_lista')==[]); await g.click('#sheet [data-a=lavisa][data-v=true]'); await g.wait_for_timeout(1800); L=pide('_lista'); ok('y encender de nuevo respeta su hora',len(L)==1 and L[0]['a']==[9,13,18,22],L); await b.close()
  finally: W.kill(); B.kill()
  print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
