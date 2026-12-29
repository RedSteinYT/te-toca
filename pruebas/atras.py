# Instalar (aviso del navegador, app ya instalada) y gesto de volver en cada juego. atras.py [viejo] prueba navegadores sin CloseWatcher
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
UA='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'; N=['Lola','Nico','Dante','Mamá','Nino','Abuela Rosa','Diego']; V='viejo' in sys.argv
async def main():
  subprocess.run(['python3','construir.py','','https://redsteinyt.github.io/te-toca/','/tmp/webi'],check=True,stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8173','-d','/tmp/webi'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def abre(pre='',**k):
      c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,user_agent=UA,service_workers='block'); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      if V: pre+='delete window.CloseWatcher;'
      if pre: await g.add_init_script(pre)
      await g.goto('http://localhost:8173'); await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:30,scr:'home',set:{}})",N); await g.reload(); await g.wait_for_timeout(500); return g
    st=lambda g:g.evaluate("[JSON.parse(localStorage['tetoca.v1']).scr,document.querySelector('#sheet').dataset.k||'',document.querySelector('#stage').hidden]")
    async def atras(g): 
      if V: await g.evaluate("history.back()")
      else: await g.keyboard.press('Escape')
      await g.wait_for_timeout(420); return await st(g)
    # instalar
    g=await abre(); await g.evaluate("()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.__p=(window.__p||0)+1;return Promise.resolve()};dispatchEvent(e)}"); await g.tap('[data-a=insta]'); await g.wait_for_timeout(300); await g.tap('[data-a=instya]'); await g.wait_for_timeout(200); print('abre el aviso del celular:',await g.evaluate("window.__p")); await g.evaluate("dispatchEvent(new Event('appinstalled'))"); await g.wait_for_timeout(350); print('al instalarse:',await g.inner_text('#toast'),await st(g)); await g.screenshot(path='/tmp/at_ok.png'); await g.context.close()
    g=await abre("const m=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,addEventListener(){},addListener(){}}:m(q);navigator.storage.persist=()=>{window.__s=1;return Promise.resolve(true)};"); print('botón sigue ahí:',await g.locator('[data-a=insta]').count(),'| pide guardar:',await g.evaluate("window.__s")); await g.tap('[data-a=insta]'); await g.wait_for_timeout(300); await g.tap('[data-a=instya]'); await g.wait_for_timeout(100); print('ya instalada:',await g.inner_text('#toast')); await g.context.close()
    # volver, juego por juego
    g=await abre(); L=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(e=>e.dataset.a)"); await g.context.close()
    for j in L:
      g=await abre(); await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(400); aj=await st(g); r=[aj[0]]
      x=await atras(g); 
      if x[0]!='home': mal.append((j,'ajustes no vuelve',x))
      await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(350); how=g.locator('button:has-text("Cómo se juega")')
      await how.first.tap(); await g.wait_for_timeout(300); a=await st(g); x=await atras(g); 
      if not a[1] or x[1] or x[0]!=aj[0]: mal.append((j,'ayuda',a,x))
      await g.locator('.foot .btn').last.tap(); await g.wait_for_timeout(900); a=await st(g); r.append(a[0]); x=await atras(g); r.append(x[1] or x[0]); 
      if a[0]==aj[0]: mal.append((j,'no empezó',a))
      if x[1]:
        await g.tap('#sheet h2'); y=await atras(g); r.append(y[1] or y[0]); 
        if y[1] or y[0]!=a[0]: mal.append((j,'la hoja no cierra',x,y))
      elif x[0]==a[0]: r.append(await g.inner_text('#toast'))
      print(j,r,flush=True); await g.context.close()
    # charadas: en juego, volver pausa
    g=await abre(); await g.locator('.gamecard[data-a=charadas]').tap(); await g.wait_for_timeout(300); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(400); await g.tap('[data-a=ready]'); await g.wait_for_timeout(500); await g.tap('[data-a=count]'); await g.wait_for_timeout(3300); x=await atras(g); print('charadas en juego: pausa',await g.locator('.pause').count(),x); 
    if not V: x=await atras(g); print('  otra vez sigue en pausa',await g.locator('.pause').count(),x) # sin CloseWatcher solo hay una parada por toque: volver dos veces seguidas sale, es límite del navegador
    await g.locator('[data-a=leave]').tap(); await g.wait_for_timeout(300); print('  salir',await st(g))
    print('MAL',mal,'errores',er); await b.close()
  W.kill()
asyncio.run(main())
