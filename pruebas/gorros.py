# Tocar el logo o a las mascotas: en un día normal y en las 16 fiestas, de día y de noche, nadie pierde su gorro ni su disfraz en ningún momento del baile, y el logo se lee
import asyncio,subprocess,io,re
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
fj=open('app/festivos.js',encoding='utf-8').read(); IDS=re.findall(r'^    (\w+): \{\s*(?:mini: 1, )?n: "',fj,re.M)
FJ=fj.replace('const pide = new','let pide = new',1).replace('  const API = {','  window.__fes = f => { pide = f || null; dia = -1; med = ""; monta(); };\n  const API = {',1)
AJ=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.DR=draw;const rurl =',1)
# en cada cuadro: qué lleva puesto lo que se está viendo de cada mascota (dibujos con opacidad), y si algo brincó
MIRA="""()=>new Promise(fin=>{const Q=()=>[...document.querySelectorAll(document.querySelector('.fduo')?'.fduo>svg':'.home .duo>svg')],puesto=s=>{const c=[...s.children],v=c.length===2&&c.every(x=>x.tagName==='g'&&(x.hasAttribute('opacity')||!x.attributes.length))?c.filter(x=>+getComputedStyle(x).opacity>.5):[s];return v.map(x=>({n:x.querySelectorAll('*').length,g:x.querySelectorAll('.gorro').length}))},R=[],t0=performance.now();
 const y0=Q().map(s=>s.getBoundingClientRect().height),brinco=[0,0];document.querySelector('.home .hero .word').dispatchEvent(new MouseEvent('click',{bubbles:true}));
 const f=()=>{R.push(Q().map(puesto));Q().forEach((s,i)=>{const c=getComputedStyle(s);if(c.translate!=='none'&&c.translate!=='0px')brinco[i]=1});performance.now()-t0<TIEMPO?requestAnimationFrame(f):fin({n:R.length,brinco,vacios:R.filter(q=>q.some(v=>v.length!==1)).length,gorro:R.filter(q=>q[0].some(v=>v.g)).length,otro:R.filter(q=>q[1]&&q[1].some(v=>v.g)).length,piezas:[0,1].map(i=>[...new Set(R.map(q=>q[i]&&q[i][0]&&q[i][0].n))])})};requestAnimationFrame(f)})"""
def lee(im): # el logo contra su fondo: el contraste entre lo más claro y lo más oscuro que ocupe un buen pedazo
  a=np.asarray(im.convert('RGB')).astype(float)/255; l=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)@[.2126,.7152,.0722]; h=np.sort(l.ravel()); k=len(h); return (h[int(k*.88)]+.05)/(h[int(k*.12)]+.05)
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8896','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  def ok(q,b,x=''): print(('bien ' if b else 'MAL  ')+q,'' if b else x,flush=True); b or mal.append(q)
  ok('las 16 fiestas',len(IDS)==16,IDS)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    for esq in('dark','light'):
      c=await b.new_context(viewport={'width':393,'height':792},has_touch=True,is_mobile=True,service_workers='block',color_scheme=esq); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200]))
      for f,t in(('festivos.js',FJ),('app.js',AJ)): await g.route('**/'+f,(lambda t:lambda r:r.fulfill(body=t,content_type='text/javascript'))(t))
      await g.goto('http://localhost:8896/config.js'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({set:{recu:false,sound:false}})"); await g.goto('http://localhost:8896/'); await g.wait_for_timeout(700); no=esq=='dark'; n='de noche' if no else 'de día'
      for f in ['']+IDS:
        await g.evaluate(f"__fes('{f}');SS.scr='home';DR();scrollTo(0,0)"); await g.wait_for_timeout(800); mini=await g.evaluate("!document.querySelector('.fduo')")
        w=await g.evaluate("(()=>{const r=document.querySelector('.home .hero .word').getBoundingClientRect();return [r.x+r.width*.18,r.y,r.width*.64,r.height*.8]})()"); k=lee(Image.open(io.BytesIO(await g.screenshot(clip=dict(zip(('x','y','width','height'),w)))))); r=await g.evaluate(MIRA.replace('TIEMPO','1500' if f else '5600'))
        ok(f'{f or "día normal"} {n}: bailan las dos, siempre a la vista',r['brinco']==[1,1] and r['vacios']==0 and r['n']>25,r); ok(f'{f or "día normal"} {n}: '+('el gorro no se le cae' if no and mini else 'cada una con lo suyo'),r['gorro']==(r['n'] if no and mini else 0) and r['otro']==0 and (not f or all(len(x)==1 for x in r['piezas'])),r); ok(f'{f or "día normal"} {n}: el logo se lee',k>2.4,round(k,2))
        await g.wait_for_timeout(500)
      # el celular cambia solo de día a noche con el inicio abierto: el gorro aparece y se va, también en pleno baile
      await g.evaluate("__fes('');DR()"); await g.wait_for_timeout(300); await g.evaluate("document.querySelector('.home .hero .word').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await g.wait_for_timeout(700); await g.emulate_media(color_scheme='light' if no else 'dark'); await g.wait_for_timeout(5600)
      ok(f'{"amanece" if no else "anochece"} en pleno baile: '+('se quita' if no else 'se pone')+' el gorro',await g.evaluate("document.querySelectorAll('.home .duo .gorro').length")==(0 if no else 1) and await g.evaluate("document.querySelectorAll('.home .duo>svg').length")==2); await c.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
