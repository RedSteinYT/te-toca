# Las festividades son solo adorno. Esta prueba lo comprueba comparando pantalla por pantalla:
#   1. El calendario: cada fiesta en su día, muchos años seguidos, y nunca dos a la vez
#   2. Un día normal no aparece nada de fiesta. Con antes=<commit>, además es idéntica píxel por píxel a la de ese commit
#   3. Un día de fiesta, todos los botones y textos están en el mismo sitio, con el mismo tamaño y diciendo lo mismo
#   python3 pruebas/festivos.py              todo
#   python3 pruebas/festivos.py anio navidad solo esas fiestas (y lo de siempre)
#   python3 pruebas/festivos.py antes=HEAD   para saber si un cambio en las fiestas se coló en los días normales
import asyncio,subprocess,sys,io,json
from PIL import Image,ImageChops
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
N=['Lola','Nico','Dante','Mamá','Nino','Abuela Rosa','Diego','Carla']; AZ="{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}"
# Todo lo que se ve o se toca: qué dice, dónde está y cuánto mide
MIDE="""()=>{const o=[];for(const R of ['#app','#sheet'])for(const e of document.querySelectorAll(R+' button,'+R+' a,'+R+' input,'+R+' h1,'+R+' h2,'+R+' h3,'+R+' p,'+R+' [data-a],'+R+' section,'+R+' .panel,'+R+' .foot')){const r=e.getBoundingClientRect();if(!r.width)continue;o.push([e.tagName,e.dataset.a||'',e.dataset.v||'',e.textContent.slice(0,40),e.disabled||e.getAttribute('aria-disabled')||'',Math.round(r.left*2)/2,Math.round((r.top+scrollY)*2)/2,Math.round(r.width*2)/2,Math.round(r.height*2)/2])}return JSON.stringify(o)}"""
async def recorre(g,mira,corto=False):
  await mira('inicio'); L=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(e=>e.dataset.a)")
  if await g.locator('[data-a=busver]').count(): # las categorías y lo que hay dentro de cada una
    await g.evaluate("document.querySelector('[data-a=busver][data-v=cat]').click()"); await mira('categorias')
    for k in (await g.evaluate("[...document.querySelectorAll('.ctj')].map(e=>e.dataset.v)"))[:3 if corto else None]: await g.evaluate("k=>document.querySelector(`.ctj[data-v=${k}]`).click()",k); await mira('cat_'+k); await g.evaluate("document.querySelector('[data-a=home]').click()")
    await g.evaluate("document.querySelector('[data-a=busver][data-v=todos]').click()")
  for k in (L if not corto else ['charadas','impostor','bingo','escalera','seis','poker','ajedrez']):
    if k not in L: continue
    await g.evaluate("()=>"+AZ) # el mismo azar para cada juego, sin importar cuántas pantallas se vieron antes
    await g.evaluate("k=>document.querySelector(`.gamecard[data-a=${k}]`).click()",k); await mira(k)
    if await g.locator('button:has-text("Cómo se juega")').count(): await g.evaluate("[...document.querySelectorAll('button')].find(b=>/Cómo se juega/.test(b.textContent)).click()"); await mira(k+'_ayuda'); await g.evaluate("[...document.querySelectorAll('.sh [data-a=close]')].pop().click()")
    if await g.locator('[data-a=modo][data-v=sala]').count(): await g.evaluate("document.querySelector('[data-a=modo][data-v=sala]').click()"); await mira(k+'_sala'); await g.evaluate("document.querySelector('[data-a=modo]').click()")
    await g.evaluate("document.querySelector('[data-a=home]').click()")
  await g.add_style_tag(content='#toast{visibility:hidden!important}') # el aviso de Compartir sale cuando la imagen termina de dibujarse: a veces antes de la foto y a veces después
  for a,q in (('people','gente'),('insta','instalar'),('lavcam','campana'),('share','compartir')):
    if await g.locator(f'#app [data-a={a}]').count(): await g.evaluate("a=>document.querySelector(`#app [data-a=${a}]`).click()",a); await mira(q); await g.evaluate("(()=>{const b=[...document.querySelectorAll('.sh [data-a=close],.sh .btn.ink')].pop();b&&b.click()})()")
  await g.evaluate("document.querySelector('[data-a=runir]').click()"); await mira('unirme'); await g.evaluate("document.querySelector('[data-a=home]').click()"); await g.evaluate("document.querySelector('[data-a=khist]').click()"); await mira('historial'); await g.evaluate("document.querySelector('[data-a=home]').click()")
async def main():
  antes=next((x[6:] for x in sys.argv[1:] if x.startswith('antes=')),''); B='app'
  if antes: subprocess.run(f'rm -rf /tmp/fbase && mkdir /tmp/fbase && git archive {antes} app | tar x -C /tmp/fbase',shell=True,check=True); B='/tmp/fbase/app'
  S=[subprocess.Popen(['python3','-m','http.server',str(p),'-d',d],stdout=-3,stderr=-3) for p,d in((8210,B),(8211,'app'))]; await asyncio.sleep(.9); er=[]; mal=[]; pide=[x for x in sys.argv[1:] if '=' not in x]
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else str(x)[:900],flush=True); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(puerto,w,h,dia,q='',web=True):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce',locale='es-PE',timezone_id='America/Lima',service_workers='block'); await c.add_init_script(AZ); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(f'{q} {str(e)[:250]}')); await g.clock.set_fixed_time(dia)
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="";window.TT_PAGINA="https://redsteinyt.github.io/te-toca/";window.TT_AVISOS="";window.TT_WEB=true;window.TT_VER="x";window.TT_NUM="x";',content_type='text/javascript'))
      await g.goto(f'http://localhost:{puerto}/config.js'); await g.evaluate("N=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:i<6,c:i%8})),nid:30,scr:'home',set:{},ver:'x'})",N); await g.goto(f'http://localhost:{puerto}/{q}'); await g.wait_for_timeout(900); return c,g
    # 1. el calendario
    c,g=await cel(8211,393,820,'2027-03-10T15:00:00-05:00')
    r=await g.evaluate("""()=>{const o={},cr=[],K=window.TTFE.ultimo,D=(y,m,d)=>new Date(y,m-1,d,12);let dias={};for(let y=2026;y<2090;y++){dias[y]=0;for(let d=D(y,1,1);d.getFullYear()===y;d.setDate(d.getDate()+1)){const f=K.cual(d);if(f){dias[y]++;if(!K.F[f.id])o.falta=f.id;(o[y]=o[y]||{});(o[y][f.id]=o[y][f.id]||[]).push(`${d.getMonth()+1}-${d.getDate()}|${f.falta}`)}}}return {o,dias}}""")
    d=r['o']['2027']; E={'anio':['1-1|0','1-2|-1','12-30|2','12-31|1'],'reyes':['1-4|2','1-5|1','1-6|0'],'lima':['1-18|0'],'pisco':['2-6|0'],'carnaval':['2-7|0','2-8|-1','2-9|-2'],'valentin':['2-12|2','2-13|1','2-14|0'],'pascua':['3-27|1','3-28|0'],'madre':['5-7|2','5-8|1','5-9|0'],'padre':['6-18|2','6-19|1','6-20|0'],'inti':['6-22|2','6-23|1','6-24|0'],'ceviche':['6-28|0'],'nino':['8-13|2','8-14|1','8-15|0'],'primavera':['9-21|2','9-22|1','9-23|0'],'halloween':['10-29|2','10-30|1','10-31|0']}
    ok('2027: cada fiesta en su día',all(d.get(k)==v for k,v in E.items()) and len(d['navidad'])==25 and len(d['patrias'])==7 and '7-28|0' in d['patrias'] and len(d)==16,{k:(d.get(k),v) for k,v in E.items() if d.get(k)!=v})
    ok('2028 y 2029: las que se mueven',r['o']['2028']['pascua'][-1]=='4-16|0' and r['o']['2028']['madre'][-1]=='5-14|0' and r['o']['2028']['padre'][-1]=='6-18|0' and r['o']['2029']['nino'][-1]=='8-19|0' and r['o']['2029']['carnaval'][0]=='2-11|0',r['o']['2029'])
    ok('Carnaval y San Valentín juntos: el 14 es de San Valentín',r['o']['2029']['valentin']==['2-14|0'] and len(r['o']['2029']['carnaval'])==3,r['o']['2029'])
    ok('64 años seguidos: todas aparecen y la mayoría del año es normal',all(len(r['o'][str(y)])==16 and 60<r['dias'][str(y)]<75 for y in range(2026,2090)),r['dias'])
    ids=await g.evaluate("Object.keys(window.TTFE.ultimo.F)"); await c.close(); fies=[x for x in ids if not pide or x in pide]
    # 2. día normal, idéntica
    for w,h in((393,820),(320,568)):
      A={}; c,g=await cel(8210,w,h,'2027-03-10T15:00:00-05:00')
      async def foto(k,g_=None): await g.wait_for_timeout(60); A[k]=(await g.screenshot(animations='disabled',full_page=True),await g.evaluate(MIDE))
      await recorre(g,foto); await c.close(); D=[]; n=0; c,g=await cel(8211,w,h,'2027-03-10T15:00:00-05:00')
      async def compara(k):
        nonlocal n; await g.wait_for_timeout(60); n+=1; x=await g.screenshot(animations='disabled',full_page=True); a,z=Image.open(io.BytesIO(A[k][0])).convert('RGB'),Image.open(io.BytesIO(x)).convert('RGB'); q=ImageChops.difference(a,z).getbbox()
        if q or A[k][1]!=await g.evaluate(MIDE): D.append((k,q)); z.save(f'pruebas/fotos/fes_dif_{w}_{k}.png')
      await recorre(g,compara); ok(f'{w}x{h}: {n} pantallas de un día normal, '+(f'idénticas a las de {antes}' if antes else 'sin nada de fiesta'),not D and n==len(A) and not await g.evaluate("document.documentElement.hasAttribute('data-fes')||document.documentElement.hasAttribute('data-fmini')||!!document.querySelector('#fes')"),D); await c.close()
      # 3. en fiesta, nada se mueve
      for f in fies:
        D=[]; n=0; c,g=await cel(8211,w,h,'2027-03-10T15:00:00-05:00','?fiesta='+f)
        async def mide(k):
          nonlocal n; await g.wait_for_timeout(30); n+=1; a,z=json.loads(A[k][1]),json.loads(await g.evaluate(MIDE)); q=[(x,y) for x,y in zip(a,z) if x!=y]
          if q or len(a)!=len(z): D.append((k,len(a),len(z),q[:2]))
          t=await g.evaluate("()=>{const x=document.elementFromPoint(innerWidth/2,90);return [document.documentElement.scrollWidth<=innerWidth,!x||!x.closest('#fes,#fcin'),document.documentElement.dataset.fes||document.documentElement.dataset.fmini]}")
          if t!=[True,True,f]: D.append((k,t))
        await recorre(g,mide,w==320 and len(fies)>3); ok(f'{f} {w}x{h}: {n} pantallas, todo en su sitio',not D,D[:3]); await c.close()
    await b.close()
  finally: [s.kill() for s in S]
  print('MAL',mal,'errores',er[:6])
if __name__=='__main__': asyncio.run(main())
