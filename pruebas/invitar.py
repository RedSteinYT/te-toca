# Invitar a la sala y compartir la app, como lo hacen los dedos: con fotos, sin fotos, cancelando, con doble toque y sin poder compartir
import asyncio,subprocess,os,base64,re
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
MOCK="""window.EN=[];window.CP=[];window.MODO='foto';navigator.canShare=d=>MODO!=='sinfoto';navigator.share=async d=>{if(MODO==='niega')throw new DOMException('x','NotAllowedError');if(MODO==='cancela')throw new DOMException('x','AbortError');if(window.OC)throw new DOMException('x','InvalidStateError');window.OC=1;await new Promise(r=>setTimeout(r,250));window.OC=0;const f=d.files&&d.files[0];EN.push({t:d.text,url:d.url,f:f&&[f.name,f.type,f.size]})};
Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{if(window.SINP)throw new Error('x');CP.push(t)}},configurable:true});"""
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8797','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8173','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]
  ok=lambda c,m:(None if c else mal.append(m))
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def nav(w,h):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2); await c.add_init_script(MOCK); g=await c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8797";window.TT_PAGINA="https://redsteinyt.github.io/te-toca/";',content_type='text/javascript')); await g.goto('http://localhost:8173'); await g.wait_for_timeout(300); return g
    async def toast(g): return await g.evaluate("[...document.querySelectorAll('.toast,#toast')].map(x=>x.innerText).join('|')")
    A=await nav(393,760)
    # compartir la app: siempre empieza con el nombre, no se repite seguido, y el link va solo en su línea
    for _ in range(12): await A.locator('[data-a=share]').first.tap(); await A.wait_for_timeout(520)
    E=await A.evaluate('EN'); T=[e['t'] for e in E]; ok(len(T)==12,f'app: salieron {len(T)}'); ok(all(t.startswith('*¡Te Toca!*\n') and t.endswith('\nhttps://redsteinyt.github.io/te-toca/') for t in T),'app: forma'); ok(all(x!=y for x,y in zip(T,T[1:])),'app: repitió seguido'); ok(len(set(T))>=3,f'app: textos distintos {len(set(T))}'); ok(all(e['f'] and e['f'][1]=='image/png' and e['f'][2]>150000 and not e.get('url') for e in E),f'app: fotos {[e["f"] for e in E]}'); print('escenas',len(set(T)))
    await A.context.set_offline(True); await A.locator('[data-a=share]').first.tap(); await A.wait_for_timeout(600); E=await A.evaluate('EN'); ok(len(E)==13 and E[-1]['f'],'app: sin internet no salió'); await A.context.set_offline(False)
    await A.evaluate("EN=[];CP=[]"); await A.evaluate("()=>{const q=document.querySelector('[data-a=share]');q.click();q.click()}"); await A.wait_for_timeout(900); ok(len(await A.evaluate('EN'))==1 and not await A.evaluate('CP.length'),f"app doble toque: {await A.evaluate('[EN.length,CP.length]')}")
    await A.evaluate("EN=[];MODO='cancela'"); await A.locator('[data-a=share]').first.tap(); await A.wait_for_timeout(500); ok(await A.evaluate('EN.length+CP.length')==0,'app: cancelar insistió')
    await A.evaluate("MODO='sinfoto'"); await A.locator('[data-a=share]').first.tap(); await A.wait_for_timeout(700); E=await A.evaluate('EN'); ok(len(E)==1 and not E[0]['f'] and E[0]['t'].startswith('*¡Te Toca!*'),'app: sin foto no mandó el texto')
    await A.evaluate("MODO='niega'"); await A.locator('[data-a=share]').first.tap(); await A.wait_for_timeout(600); ok(len(await A.evaluate('CP'))==1,'app: no copió'); print('toast app:',await toast(A))
    await A.evaluate("SINP=1"); await A.locator('[data-a=share]').first.tap(); await A.wait_for_timeout(600); print('toast app sin nada:',await toast(A)); await A.evaluate("SINP=0;MODO='foto';EN=[];CP=[]")
    # la sala
    await A.locator('.gamecard[data-a=burra]').tap(); await A.locator('[data-a=modo][data-v=sala]').tap(); await A.fill('#rnm','Nico'); await A.locator('.foot [data-a=rcrear]').tap(); await A.wait_for_selector('.rlb'); cod=await A.inner_text('.rcod b'); print('sala',cod)
    await A.wait_for_timeout(2500); await A.locator('[data-a=rinv]').first.tap(); await A.wait_for_timeout(700); await A.screenshot(path='pruebas/fotos/rinv_393.png')
    for _ in range(14): await A.locator('[data-a=rshare]').tap(); await A.wait_for_timeout(480)
    E=await A.evaluate('EN'); ok(len(E)==14,f'sala: salieron {len(E)}'); T=[e['t'] for e in E]; print(T[0]); ok(all(e['f'] and e['f'][1]=='image/png' and e['f'][2]>150000 for e in E),f'sala: fotos {[e["f"] for e in E]}'); ok(all(x!=y for x,y in zip(T,T[1:])),'sala: repitió seguido'); ok(len(set(T))==3,'sala: faltan mesas'); ok(all(t.endswith(f'?sala={cod}') and f'*Sala {cod}*' in t and 'La Burra' in t for t in T),'sala: forma')
    # doble toque: una sola, sin aviso raro
    await A.evaluate("EN=[];CP=[]"); await A.evaluate("()=>{const q=document.querySelector('[data-a=rshare]');q.click();q.click()}"); await A.wait_for_timeout(700); ok(len(await A.evaluate('EN'))==1 and not await A.evaluate('CP.length'),f"doble toque: {await A.evaluate('[EN.length,CP.length]')}")
    await A.evaluate("EN=[];MODO='cancela'"); await A.locator('[data-a=rshare]').tap(); await A.wait_for_timeout(300); ok(await A.evaluate('EN.length+CP.length')==0,'cancelar: insistió')
    await A.evaluate("MODO='sinfoto'"); await A.locator('[data-a=rshare]').tap(); await A.wait_for_timeout(500); E=await A.evaluate('EN'); ok(len(E)==1 and not E[0]['f'] and cod in E[0]['t'],'sin foto: no mandó el texto')
    await A.evaluate("MODO='niega'"); await A.locator('[data-a=rshare]').tap(); await A.wait_for_timeout(500); ok(await A.evaluate('CP.length')==1,'niega: no copió'); print('toast sala:',await toast(A))
    await A.evaluate("SINP=1"); await A.locator('[data-a=rshare]').tap(); await A.wait_for_timeout(500); print('toast sala sin nada:',await toast(A)); await A.evaluate("SINP=0;MODO='foto';EN=[]")
    # el link abre la sala, y quien entró también puede invitar
    for w,h in ((320,568),(768,1024),(360,640)):
      g=await nav(w,h); await g.locator('[data-a=runir]').tap(); await g.fill('#rnm',f'J{w}'); await g.fill('#rcod',cod); await g.locator('[data-f=rcod] .btn').tap(); await g.wait_for_selector('.rlb'); await g.wait_for_timeout(2500)
      await g.locator('[data-a=rinv]').first.tap(); await g.wait_for_timeout(700); await g.screenshot(path=f'pruebas/fotos/rinv_{w}.png'); r=await g.evaluate("(()=>{const r=document.querySelector('[data-a=rshare]').getBoundingClientRect(),q=[...document.querySelectorAll('.sh [data-a=close]')].at(-1).getBoundingClientRect();return [r.top,q.bottom,innerHeight,document.documentElement.scrollWidth-innerWidth]})()"); ok(r[3]<=0,f'{w}: se sale'); print(w,h,'botones hasta',round(r[1]),'de',r[2])
      await g.locator('[data-a=rshare]').tap(); await g.wait_for_timeout(500); E=await g.evaluate('EN'); ok(len(E)==1 and E[0]['f'],f'{w}: invitado no pudo invitar'); await g.context.close()
    await b.close()
  finally: S.kill(); web.kill()
  print('errores',er,'mal',mal)
asyncio.run(main())
