# La evolución por racha en cada pantalla de Escalera y Seis intentos. Avisa si algo se sale de su lugar o si no se lee
# uso: python3 pruebas/rachas.py [ancho alto] [días...]
import asyncio,subprocess,json,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
a=[int(x) for x in sys.argv[1:]]; W_,H_=(a[:2] if len(a)>1 else (390,780)); DIAS=a[2:] or [0,3,7,14,30,60,100,365]
MIDE="""()=>{const o=[],R=(document.querySelector('.rev')||(!document.querySelector('#sheet').hidden?document.querySelector('.sh'):document.querySelector('#app'))),w=innerWidth;for(const e of R.querySelectorAll('h1,h2,h3,p,b,em,strong,button,u')){if(e.closest('svg,.lfue')||!e.offsetWidth)continue;const q=e.getBoundingClientRect();if(q.width&&(q.right>w+1||q.left<-1)&&!e.closest('.lfi,.lmis'))o.push('sale '+(e.className||e.tagName)+' '+e.textContent.slice(0,20));if(e.closest('.gamecard')&&!e.closest('.rn'))continue;if(e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!=='inline'&&!e.closest('.lfi')&&!e.matches('.rn,.gamecard,button'))o.push('corta '+(e.className||e.tagName)+' '+e.textContent.slice(0,20))}return o}"""
RUTA="window.RUTA=(a,b)=>MO.U.camino(a,b)"
from diarios import J
# Cómo se termina de verdad el reto de cada juego con racha. Un juego nuevo tiene que traer la suya
async def palabra(g): [await g.evaluate(f"AA.ltk('{x}')") for x in await g.evaluate("SS.gm.g.w")]; await g.evaluate("AA.lok()")
async def camino(g): await g.evaluate("""()=>{const g=SS.gm.g,L=RUTA(g.a,g.b);for(let k=1;k<L.length;k++){const i=[...L[k]].findIndex((c,q)=>c!==L[k-1][q]);AA.lsel(i);AA.ltk(L[k][i])}}""")
async def tablero(g): await g.evaluate("""()=>{const g=SS.gm.g;for(const _ of 'ab')[...g.b].forEach((d,i)=>{if(SS.scr==='gmesa'&&g.j.uyo.a[i]==='0'){AA.sdc(i);AA.sdn(g.s[i])}})}""")
async def olla(g): await g.evaluate("""()=>{const g=SS.gm.g;for(const q of [...g.w])MO.sopa.mover(g,'uyo',{a:'halla',i:q.a,f:q.z});SS.gm.nue=0;AA.gsigue()}""")
async def dibujo(g): await g.evaluate("()=>{const g=SS.gm.g;[...g.sol[0].r].forEach((c,i)=>{if(c==='1')MO.nono.mover(g,'uyo',{a:'va',L:['1,'+i]})});SS.gm.nue=0;AA.gsigue()}")
async def cables(g): await g.evaluate("()=>{const g=SS.gm.g;g.sol[0].forEach((q,c)=>MO.conecta.mover(g,'uyo',{a:'va',L:[c+','+q]}));SS.gm.nue=0;AA.gsigue()}")
ACABA={'escalera':camino,'seis':palabra,'sudoku':tablero,'sopa':olla,'nono':dibujo,'conecta':cables}
async def main():
  S=subprocess.Popen(['python3','-m','http.server','8191','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A;const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for d in DIAS:
      c=await b.new_context(viewport={'width':W_,'height':H_},is_mobile=True,has_touch=True,device_scale_factor=1.5,reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      await g.add_init_script(RUTA); await g.goto('http://localhost:8191/config.js'); n=await g.evaluate("(()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)})()")
      E=lambda r,u:{'n':r+3,'ok':r+1,'per':r//3,'racha':r,'ult':u}
      async def pon(r,scr='home'):
        await g.goto('http://localhost:8191/config.js'); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':1,'scr':scr,'est':{j:E(r,n-1) for j in J} if r else {}}); await g.goto('http://localhost:8191/?reto'); await g.wait_for_timeout(1000)
      async def foto(q,todo=False):
        await g.wait_for_timeout(250); o=await g.evaluate(MIDE)
        if o: mal.append((d,q,o)); print('MAL ',d,q,o)
        await g.screenshot(path=f'pruebas/fotos/ra_{W_}_{d}_{q}.png',full_page=todo)
      await pon(d); await foto('ventana'); await g.click('#sheet [data-a=close]'); await g.evaluate("document.querySelector('#gru-letras').scrollIntoView();scrollBy(0,-20)"); await foto('inicio')
      for j in J:
        await g.evaluate(f"AA['{j}']()"); await foto(j+'_ajustes'); await g.evaluate(f"AA.lcamino('{j}')"); await foto(j+'_camino'); await g.evaluate("AA.close()")
        await g.evaluate(f"AA.gdia('{j}')"); await g.wait_for_timeout(300); await foto(j+'_mesa')
        if j=='sudoku': [await g.evaluate(q) for q in ('AA.sdc([...SS.gm.g.b].indexOf("0"))','AA.sdl()','AA.sdn(3)','AA.sdn(7)','AA.sdl()')]; await foto(j+'_mesa2')
        if j=='seis': [await g.evaluate(f"AA.ltk('{x}')") for x in 'perla']; await g.evaluate("AA.lok()"); await g.wait_for_timeout(300); await foto(j+'_mesa2')
        await g.evaluate(f"AA.ghow&&AA.ghow('{j}')"); await foto(j+'_como'); await g.evaluate("AA.close()")
        await ACABA[j](g)
        await g.wait_for_selector('.lfin',timeout=9000); await g.wait_for_timeout(300); await foto(j+'_fin')
        sube=(d+1) in (3,7,14,30,60,100,365); await g.wait_for_timeout(900); hay=await g.locator('.rev').count()
        if bool(hay)!=sube: mal.append((d,j,'celebra',hay)); print('MAL  celebra',d,j,hay)
        if hay: await foto(j+'_evoluciona'); await g.click('[data-a=lrevk]'); await g.wait_for_timeout(300)
        r=await g.inner_text('.rnum'); r==str(d+1) or (mal.append((d,j,'racha',r)),print('MAL  racha',d,j,r))
        await g.evaluate("AA.home()")
      await c.close()
    await b.close()
  finally: S.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
