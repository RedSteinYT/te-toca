# El inicio de los juegos: categorías, buscador, lista completa y los tres últimos. No usa todos.py: aquí se entra como entra la gente
#   python3 pruebas/inicio.py          todo
#   python3 pruebas/inicio.py fiestas  además deja en pruebas/fotos/ini_fiestas_*.png el inicio y una categoría vestidos de cada fiesta
import asyncio,subprocess,sys,json,re
from playwright.async_api import async_playwright
from PIL import Image
O='pruebas/fotos/ini_'; N=['Lola','Nico','Eva','Beto','Ana','Rosa']
BUSCA={'ahorcado':'agua','el ahorcado':'agua','2048':'fusion','simon dice':'simon','buscaminas':'minas','minesweeper':'minas','timbiriche':'cajas','puntitos':'cajas','wordle':'seis','Clue':'misterio','cluedo':'misterio','ajedres':'ajedrez','AJEDREZ':'ajedrez','chess':'ajedrez','sudoko':'sudoku','pupiletras':'sopa','uno':'locos','8':'locos','ocho locos':'locos','burro':'burra','parchis':'ludo','conecta4':'cuatro','conecta 4':'cuatro','4 en raya':'cuatro','othello':'reversi','barcos':'naval','hundir la flota':'naval','dudo':'dados','cachito':'dados','pictionary':'pinta','dibujar':'pinta','telefono malogrado':'tele','teléfono':'tele','mafia':'lobo','hombre lobo':'lobo','tabu':'tabu','mimica':'charadas','mímica':'charadas','espia':'impostor','impotor':'impostor','papa caliente':'bomba','veintiuno':'bj','black jack':'bj','blakjack':'bj','go fish':'pesca','escoba':'casino','bacgamon':'backgammon','tablas reales':'backgammon','100 peruanos':'popular','yo nunca':'probable','preguntas':'trivia','loteria':'bingo','jaque mate':'ajedrez','detective':'misterio','el misterio de la mansion':'misterio','poquer':'poker','palabra prohibida':'tabu','prohibida':'tabu','sopa':'sopa','juego de poker':'poker','triiva':'trivia','cahradas':'charadas'}
GRUPO={'cartas':{'poker','burra','locos','bj','pesca','casino'},'solo':25,'de a dos':6,'mesa':11,'rompecabezas':{'sudoku','minas','fusion','simon'},'ingenio':{'sudoku','minas'},'dibujo':{'pinta','tele'},'letras':{'sopa','escalera','seis','agua'},'palabras':{'sopa','escalera','seis','agua'}}
VACIO=['zzzz','xilofono','qwerty','!!!']
# Textos que se salen de su caja, o tarjetas que se pisan
MAL="""()=>{const o=[],W=innerWidth;if(document.documentElement.scrollWidth>W)o.push('ancho '+document.documentElement.scrollWidth);
 for(const e of document.querySelectorAll('.ctj h3,.ctj p,.ctj em,.ulj b,.ctb p,.bus input,.busv button,.gamecard h3,.gamecard p,h1,h2')){const r=e.getBoundingClientRect();if(!r.width)continue;const c=e.closest('.ctj,.ulj,.ctb,.gamecard,.seg')||document.body,q=c.getBoundingClientRect();const g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect();if(r.left<q.left-.5||r.right>q.right+.5||c!==document.body&&(r.bottom>q.bottom+.5||t.width&&(t.left<q.left+4||t.right>q.right-4)))o.push('sale: '+e.textContent.slice(0,30))}
 const b=[...document.querySelectorAll('#app button,#app input')].filter(e=>e.getBoundingClientRect().width);for(const e of b){const r=e.getBoundingClientRect();if(r.height<43.5&&!e.matches('.nver,.link')||r.width<40)o.push('chico: '+e.className+' '+Math.round(r.width)+'x'+Math.round(r.height))}return o}"""
FIE=[('normal','2027-03-10'),('anio','2027-01-01'),('reyes','2027-01-06'),('lima','2027-01-18'),('pisco','2027-02-06'),('carnaval','2027-02-07'),('valentin','2027-02-14'),('pascua','2027-03-28'),('madre','2027-05-09'),('padre','2027-06-20'),('inti','2027-06-24'),('ceviche','2027-06-28'),('patrias','2027-07-28'),('nino','2027-08-15'),('primavera','2027-09-23'),('halloween','2027-10-31'),('navidad','2027-12-25')]
async def main():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A;window.VUE=()=>vuelve();window.INIX=()=>INI;window.RSX=RS; const rurl =',1); W=subprocess.Popen(['python3','-m','http.server','8396','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]; U='http://localhost:8396/'
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else str(x)[:600],flush=True); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,on=0,mov='reduce',est=None,dia=None):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov,locale='es-PE',timezone_id='America/Lima'); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      if dia: await g.clock.set_fixed_time(dia+'T10:00:00-05:00')
      await g.route('**/config.js',lambda r:r.fulfill(body='',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript'))
      await g.goto(U+'config.js'); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':20,'scr':'home','players':[{'id':i+1,'name':v,'on':i<on,'c':i} for i,v in enumerate(N)],'set':{'recu':False},**(est or {})}); await g.goto(U); await g.wait_for_timeout(500); return g
    J=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.dataset.a)",s)
    # 1. Tamaños: todo cabe, en las dos vistas, en cada categoría y al buscar
    for w,h in((320,568),(360,640),(393,820),(430,932),(768,1024)):
      g=await cel(w,h,3); C=await g.evaluate("[...document.querySelectorAll('.ctj')].map(e=>[e.dataset.v,e.querySelector('h3').textContent])"); ok(f'{w}: nueve categorías con su mascota',len(C)==9 and await g.locator('.ctj>svg').count()==9,C); ok(f'{w}: inicio cabe',not (m:=await g.evaluate(MAL)),m); await g.screenshot(path=f'{O}{w}_cat.png',full_page=True)
      for k,n in C:
        await g.tap(f'.ctj[data-v={k}]'); await g.wait_for_timeout(60); ok(f'{w}: {n} cabe',not (m:=await g.evaluate(MAL)) and await g.inner_text('.gcs h1')==n,m); w==393 and await g.screenshot(path=f'{O}{w}_{k}.png',full_page=True); await g.tap('.top [data-a=home]')
      await g.tap('[data-a=busver][data-v=todos]'); ok(f'{w}: la lista completa cabe',not (m:=await g.evaluate(MAL)) and await g.locator('#bulis .gamecard').count()>=30,m); await g.fill('#busj','zzz'); ok(f'{w}: sin resultados cabe',not (m:=await g.evaluate(MAL)),m); await g.context.close()
    # 2. Cada juego está en su categoría, y "Para jugar solo" y "De a dos" salen de la tabla de la guía
    g=await cel(on=3); T=await g.evaluate("(()=>{const C=INIX().CATE;return C.map(c=>[c[0],c[1],c[2]()])})()"); D={k:L for k,_,L in T}; todos=await g.evaluate("(()=>{localStorage.setItem('tetoca.ver','todos');return 1})()"); await g.reload(); await g.wait_for_timeout(400); TJ=await J(g,'#bulis .gamecard')
    ok('la lista completa no repite ni pierde juegos',len(TJ)==len(set(TJ))==35,TJ); q=set().union(*[set(L) for k,L in D.items() if k not in('solo','dos')]); ok('todo juego tiene su categoría',q==set(TJ),q^set(TJ)); ok('ninguna categoría repite un juego',all(len(L)==len(set(L)) for L in D.values())); ok('cuántos hay en cada una',{k:len(L) for k,L in D.items()}=={'solo':25,'dos':6,'fiesta':10,'mentir':5,'pie':3,'cartas':6,'mesa':11,'letras':6,'ingenio':4},{k:len(L) for k,L in D.items()}); ok('los retos del día van primero en Para jugar solo',set(D['solo'][:4])=={'escalera','seis','sudoku','sopa'},D['solo'][:5])
    # 3. El interruptor se recuerda y no mueve nada de lo que tiene encima
    Y="['#busj','.uljs','.busv'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top))"; await g.evaluate("scrollTo(0,300)"); y0=await g.evaluate(Y); await g.evaluate("document.querySelector('[data-a=busver][data-v=cat]').click()"); ok('cambiar de vista no mueve el buscador, los últimos ni el interruptor',await g.evaluate(Y)==y0,(y0,await g.evaluate(Y))); await g.reload(); await g.wait_for_timeout(400); ok('se recuerda la vista elegida',await g.locator('.ctj').count()==9)
    # 4. Volver: a la categoría, en el mismo sitio, con el botón y con el gesto de atrás; y del inicio, igual
    for como in("document.querySelector('.top [data-a=home]').click()","VUE()"):
      await g.evaluate("document.querySelector('.ctj[data-v=mesa]').scrollIntoView({block:'center'})"); y=await g.evaluate("Math.round(scrollY)"); await g.evaluate("document.querySelector('.ctj[data-v=mesa]').click()"); ok('la categoría abre arriba',await g.evaluate("scrollY")==0); await g.evaluate("document.querySelector('.gcs [data-a=damas]').scrollIntoView({block:'center'})"); z=await g.evaluate("Math.round(scrollY)"); await g.evaluate("document.querySelector('.gcs [data-a=damas]').click()"); ok('entra al juego',await g.evaluate("SS.scr")=='g_damas'); await g.evaluate(como); ok('vuelve a Clásicos de mesa, donde estaba',[await g.evaluate("SS.scr"),await g.evaluate("SS.cat"),await g.evaluate("Math.round(scrollY)")]==['gcat','mesa',z] and z>50,(z,await g.evaluate("[SS.scr,scrollY]"))); await g.evaluate(como); ok('y de ahí al inicio, donde estaba',await g.evaluate("[SS.scr,SS.cat||'',Math.round(scrollY)]")==['home','',y],(y,await g.evaluate("[SS.scr,SS.cat,scrollY]")))
    await g.evaluate("AA.gcat('dos')"); await g.reload(); await g.wait_for_timeout(400); ok('si se recarga, sigue en la categoría',await g.evaluate("SS.scr+SS.cat")=='gcatdos'); await g.evaluate("AA.home()"); await g.evaluate("document.querySelector('.ulj').click()"); await g.evaluate("AA.home()"); ok('un juego abierto desde el inicio vuelve al inicio',await g.evaluate("SS.scr")=='home')
    # 5. El buscador
    async def busca(q): await g.fill('#busj',q); return await J(g,'#bures .gamecard')
    m=[(q,j,r[:3]) for q,j in BUSCA.items() if (r:=await busca(q))[:1]!=[j]]; ok(f'{len(BUSCA)} búsquedas encuentran primero lo que es',not m,m); m=[(q,x,len(r)) for q,x in GRUPO.items() if not ((r:=await busca(q)) and (len(r)==x if isinstance(x,int) else x<=set(r[:len(x)+1])))]; ok('las palabras de grupo muestran el grupo',not m,m)
    m=[q for q in VACIO if await busca(q)]; ok('lo que no existe no inventa resultados',not m,m); await g.fill('#busj','<img src=x onerror=alert(1)>'); ok('lo escrito se muestra tal cual',await g.locator('#bures img').count()==0 and '<img' in await g.inner_text('.buq'))
    await g.fill('#busj',''); await g.tap('#busj'); await g.keyboard.type('clue',delay=30); ok('el teclado sigue abierto mientras se escribe',await g.evaluate("document.activeElement.id")=='busj'); ok('con resultados se guarda lo demás',await g.locator('#bucas').is_hidden() and await g.get_attribute('[data-a=busx]','aria-label')=='Borrar'); await g.wait_for_timeout(450); r=await g.evaluate("[document.querySelector('.bus').getBoundingClientRect().top,document.querySelector('#bures .gamecard').getBoundingClientRect().top]"); ok('la caja sube y el primer resultado queda encima del teclado',0<=r[0]<70 and r[1]<250,r)
    await g.tap('[data-a=busx]'); ok('la X borra y vuelve a mostrar todo',await g.input_value('#busj')=='' and await g.locator('.ctj').first.is_visible() and await g.locator('#bures').is_hidden()); await g.fill('#busj','zzz'); await g.tap('[data-a=bustodo]'); ok('Ver todos los juegos los muestra',await g.locator('#bulis .gamecard').count()>=30 and await g.input_value('#busj')=='')
    await g.fill('#busj','ludo'); await g.tap('#bures .gamecard'); await g.evaluate("AA.home()"); ok('al volver de un juego, el buscador está limpio',await g.input_value('#busj')=='' and await g.locator('#bures').is_hidden()); await g.fill('#busj','ludo'); await g.evaluate("AA.sound()"); ok('si algo redibuja el inicio, la búsqueda sigue',await g.input_value('#busj')=='ludo' and await J(g,'#bures .gamecard')==['ludo']); await g.context.close()
    # 6. Los últimos: siempre tres; cuenta la partida que empieza, no mirar los ajustes. Y "Para jugar solo" abre cada juego listo para una persona, sin nadie marcado
    g=await cel(on=0); ok('sin partidas, tres para empezar',await J(g,'.ulj')==['charadas','impostor','escalera'] and 'Para empezar' in await g.inner_text('#bucas')); await g.evaluate("(AA.damas(),AA.home())"); ok('mirar los ajustes no cuenta',await J(g,'.ulj')==['charadas','impostor','escalera'])
    ma=[]; ult=[]
    for j in D['solo']:
      await g.evaluate("AA.gcat('solo')"); await g.evaluate("j=>{SS.set.modos[j]='sala';if(SS.set.gset&&SS.set.gset[j])SS.set.gset[j].modo='pasa';if(j==='poker')SS.set.kmodo='real';if(j==='burra')SS.set.umodo='pasa';if(j==='trivia')SS.set.vmode='equipos'}",j); await g.evaluate("j=>document.querySelector('.gcs .gamecard[data-a='+j+']').click()",j); await g.wait_for_timeout(40)
      s0=await g.evaluate("SS.scr"); await g.evaluate("document.querySelector('.foot .btn').click()"); await g.wait_for_timeout(1500 if j=='trivia' else 80); s1=await g.evaluate("SS.scr"); ult=[j]+[x for x in ult if x!=j]
      if s1 in(s0,'gcat','home') or not await g.locator('#sheet').is_hidden() or await g.evaluate("SS.ult")!=ult[:3]: ma.append((j,s0,s1,await g.evaluate("SS.ult")))
      await g.evaluate("(document.querySelector('#sheet:not([hidden])')&&AA.close&&AA.close(),AA.home())"); 
      if await g.evaluate("SS.scr")!='gcat': ma.append((j,'no volvió',await g.evaluate("SS.scr")))
    ok('los 25 empiezan sin marcar a nadie, cuentan como último y regresan a la categoría',not ma,ma); await g.evaluate("AA.home()"); ok('y se ven en el inicio',await J(g,'.ulj')==ult[:3] and 'Los últimos' in await g.inner_text('#bucas'),await J(g,'.ulj')); await g.context.close()
    g=await cel(on=6); ma=[]
    for j,ini in {'charadas':"AA.start()",'impostor':"AA.istart()",'bomba':"AA.bstart()",'tabu':"AA.xstart()",'probable':"AA.qstart()",'lobo':None,'bingo':None,'popular':"AA.gstart()",'pinta':"AA.gstart()",'tele':"AA.gstart()"}.items():
      await g.evaluate("j=>AA[j]()",j); await g.wait_for_timeout(40); await (g.evaluate(ini) if ini else g.evaluate("document.querySelector('.foot .btn').click()")); await g.wait_for_timeout(100)
      if j=='bingo': await g.evaluate("AA.ngo()")
      if await g.evaluate("SS.ult[0]")!=j: ma.append((j,await g.evaluate("[SS.scr,SS.ult]")))
      await g.evaluate("AA.home()")
    ok('los demás también cuentan al empezar',not ma,ma); await g.evaluate("INIX().jugo('pks')"); ok('el Poker contra la app es Poker',await g.evaluate("SS.ult[0]")=='poker'); await g.context.close()
    # 7. Lo pendiente se ve desde las categorías
    g=await cel(on=3); e=await g.evaluate("[...document.querySelectorAll('.ctj em')].map(e=>[e.closest('.ctj').dataset.v,e.textContent])"); ok('Palabras dice cuántos retos faltan',e==[['letras','Faltan 2 retos']],e); await g.evaluate("(AA.poker(),AA.kmodo('real'),AA.kstart())"); await g.wait_for_timeout(150); await g.evaluate("AA.home()"); e=await g.evaluate("[...document.querySelectorAll('.ctj em')].map(e=>[e.closest('.ctj').dataset.v,e.textContent])"); ok('un poker a medias se ve en sus categorías',[x for x in e if 'Poker' in x[1]]==[['mentir','Poker en curso'],['cartas','Poker en curso']],e); await g.context.close()
    # 8. Las mascotas se mueven, de a una, y con "reducir movimiento" se quedan quietas
    g=await cel(mov='no-preference'); n=await g.evaluate("document.querySelector('#bulis').getAnimations({subtree:true}).filter(a=>/^mz/.test(a.animationName)).length"); ok('las nueve mascotas tienen vida',n>=14,n); await g.context.close(); g=await cel(); ok('sin movimiento si así lo pide el celular',await g.evaluate("document.querySelector('#bulis').getAnimations({subtree:true}).length")==0); await g.context.close()
    # 9. Vestidas de fiesta: la tira de arriba no toca ningún texto
    fo=[]; ma=[]
    for k,d in FIE:
      g=await cel(on=3,dia=d); f=await g.evaluate("document.documentElement.dataset.fes||''"); x=await g.evaluate("[...document.querySelectorAll('.ctj h3')].map(e=>{const r=e.getBoundingClientRect(),c=e.closest('.ctj').getBoundingClientRect(),s=getComputedStyle(e);return r.top-c.top+(r.height-parseFloat(s.lineHeight)*Math.round(r.height/parseFloat(s.lineHeight)))/2})"); (min(x)>=14 or not f) or ma.append((k,x)); (m:=await g.evaluate(MAL)) and ma.append((k,m))
      if 'fiestas' in sys.argv: await g.evaluate("scrollTo(0,document.querySelector('#buh').getBoundingClientRect().top+scrollY-10)"); await g.wait_for_timeout(150); await g.screenshot(path=f'{O}f_{k}.png'); await g.evaluate("AA.gcat('mentir')"); await g.wait_for_timeout(150); await g.screenshot(path=f'{O}g_{k}.png'); fo.append(k)
      await g.context.close()
    ok('las 16 fiestas visten las categorías sin tocar un texto',not ma,ma)
    for i in range(0,len(fo),6):
      I=[Image.open(f'{O}{z}_{k}.png').convert('RGB').resize((300,626)) for z in 'fg' for k in fo[i:i+6]]; n=len(fo[i:i+6]); r=Image.new('RGB',(n*308,2*634),'#555'); [r.paste(x,((q%n)*308,(q//n)*634)) for q,x in enumerate(I)]; r.save(f'{O}fiestas_{i//6}.png')
    await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
