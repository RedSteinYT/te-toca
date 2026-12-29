# Todas las pantallas y hojas, en 5 tamaños: al terminar la entrada nada queda a medias (invisible, corrido o girado) ni se desborda
import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
N=['Lola','Nico','Dante','Mamá','Nino','Abuela Rosa','Diego','Carla']
JS='''()=>{const o=[];for(const e of document.querySelectorAll('#app *')){const a=e.getAnimations().filter(x=>!(x instanceof CSSAnimation)&&!(x instanceof CSSTransition)&&x.playState!=='finished');if(a.length)o.push(e.className||e.tagName)}
const hid=[...document.querySelectorAll('#app .btn,#app h1,#app .chip,#app .cat')].filter(e=>{let x=e,q=1;while(x&&x!==document.body){q*=+getComputedStyle(x).opacity;x=x.parentElement}return q<.3&&getComputedStyle(e).visibility!=='hidden'}).map(e=>e.textContent.slice(0,20));
return {anim:o.slice(0,5),hid,w:document.documentElement.scrollWidth-innerWidth,vuelo:document.querySelectorAll('#vuelo>*').length,hx:document.querySelectorAll('.hx').length}}'''
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8161','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]; n=0
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in ((393,736),(393,873),(360,640),(320,568),(768,1024)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.goto('http://localhost:8161'); await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:30,scr:'home',set:{}})",N); await g.reload(); await g.wait_for_timeout(1200)
      async def mira(k):
        nonlocal n; n+=1; await g.wait_for_timeout(750); r=await g.evaluate(JS)
        if r['anim'] or r['hid'] or r['w']>0 or r['vuelo'] or r['hx']: mal.append((w,k,r)); await g.screenshot(path=f'/tmp/en_{w}_{k}.png')
      await mira('home'); L=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(e=>e.dataset.a)")
      for k in L:
        await g.locator(f'.gamecard[data-a={k}]').tap(); await mira(k)
        how=g.locator('button:has-text("Cómo se juega")')
        if await how.count(): await how.first.tap(); await mira(k+'_ayuda'); await g.locator('.sh [data-a=close]').last.tap(); await mira(k+'_cierra')
        sala=g.locator('[data-a=modo][data-v=sala]')
        if await sala.count(): await sala.tap(); await mira(k+'_sala'); await g.locator('[data-a=modo]').first.tap(); await mira(k+'_uno')
        await g.locator('[data-a=home]').first.tap(); await g.wait_for_timeout(700)
      await g.locator('[data-a=people]').first.tap(); await mira('gente'); await g.locator('.sh .btn.ink').tap(); await g.locator('[data-a=runir]').first.tap(); await mira('unirme'); await c.close(); print(w,h,'pantallas',n,flush=True)
    print('MAL',len(mal),mal[:12],'errores',er[:5]); await b.close()
  W.kill()
asyncio.run(main())
