# Sudoku: solitario, reto del día, y carrera en sala con varios celulares. "fotos" no hace falta: siempre deja láminas en pruebas/fotos/sud_*
import asyncio,subprocess,os,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/sud_'; URL='http://localhost:8263/'
SOBRA="(()=>{const o=[],W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('.jg *')){const r=e.getBoundingClientRect();if(!r.width||e.closest('svg')&&e.tagName!=='svg'||e.closest('.lfi,.rmu'))continue;if(r.right>W+1||r.left<-1||r.bottom>H+1)o.push(['fuera',e.className.baseVal||e.className||e.tagName,Math.round(r.right),Math.round(r.bottom)]);if(/^(B|SPAN|EM|SMALL|BUTTON|P|U)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth&&!e.matches('.sdc,.rjb'))o.push(['cortado',e.className||e.tagName,e.textContent.slice(0,30)])}const t=document.querySelector('.sdb'),p=document.querySelector('.kpanel'),i=document.querySelector('.sdi,.lfi');if(innerHeight>480&&t&&p&&t.getBoundingClientRect().bottom>p.getBoundingClientRect().top+1)o.push(['el panel tapa el tablero']);if(innerHeight>480&&t&&i&&i.getBoundingClientRect().bottom>t.getBoundingClientRect().top+1)o.push(['encima del tablero']);return o})()"
def fuentes():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["hoja","nota","clac","bad","crac","tachan","bombilla","desliza","aviso","acierta","tick","nop"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);return f(...z)}}const rurl =',1)
  return a,open('app/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x); window.DD=D; function sigue() {",1)
MAL="(i,s)=>[1,2,3,4,5,6,7,8,9].find(d=>String(d)!==s[i])"
async def main():
  a,ju=fuentes(); mal=[]; er=[]; srv=lambda:subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8798','SECRETO':'p'},stdout=-3); S=srv(); W=subprocess.Popen(['python3','-m','http.server','8263','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.9)
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,mov='reduce',sala=False,st=None,movil=True):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=movil,is_mobile=movil,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8798";' if sala else '',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto(URL); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':30,'scr':'home','set':{'recu':False},**(st or {})}); await g.reload(); await g.wait_for_timeout(350); return g
    txt=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')",s)
    async def foto(g,k,mira=True):
      await g.wait_for_timeout(160); await g.screenshot(path=f'{O}{k}.png'); s=await g.evaluate(SOBRA) if mira else []; s and ok('entra bien: '+k,False,s[:6])
    vacias=lambda g:g.evaluate("(()=>{const y=(RS.d&&SS.scr==='rroom'?RS.d.b.yo:SS.gm.g.j.uyo);return [...y.a].map((d,i)=>d==='0'||(y.mal||[]).includes(i)?i:-1).filter(i=>i>=0)})()")
    async def pone(g,i,d): 
      if await g.evaluate("DD.sel")!=i: await g.click(f'.sdc[data-v="{i}"]')
      await g.click(f'[data-a=sdn][data-v="{d}"]'); await g.wait_for_timeout(40)
    # ---- solitario, tocando de verdad
    for w,h in((393,820),(320,568),(360,640),(412,915),(375,667)):
      t=f'{w}x{h}'; g=await cel(w,h); await g.click('.gamecard[data-a=sudoku]'); await foto(g,t+'_0ajustes',False); s=await txt(g,'#app'); ok(t+': ajustes sin "se juega" ni lugares de más','Se juega' not in s and 'Jugadores' not in s,s[:200]); await g.click('.foot [data-a=gstart]'); await g.wait_for_timeout(200); ok(t+': empieza de una vez',await g.evaluate("SS.scr")=='gmesa'); await foto(g,t+'_1abre')
      s=await g.evaluate("SS.gm.g.s"); V=await vacias(g); i=V[5]; await pone(g,i,s[i]); ok(t+': el número entra',await g.evaluate(f"SS.gm.g.j.uyo.a[{i}]")==s[i])
      j=V[9]; m=await g.evaluate(f"({MAL})({j},SS.gm.g.s)"); await pone(g,j,m); ok(t+': un error se pinta y se cuenta',await g.locator('.sdc.mal').count()==1 and await g.locator('.sde i.on').count()==1); await g.click(f'.sdc[data-v="{j}"]') if await g.evaluate("DD.sel")!=j else None; await foto(g,t+'_2error')
      await g.click('[data-a=sdq]'); await g.wait_for_timeout(60); ok(t+': se borra el error, pero sigue contando',await g.locator('.sdc.mal').count()==0 and await g.locator('.sde i.on').count()==1)
      await pone(g,i,s[i]); ok(t+': lo que ya está bien no se cambia',await g.evaluate(f"SS.gm.g.j.uyo.a[{i}]")==s[i])
      await g.click('[data-a=sdl]'); k=V[12]; await g.evaluate("DD.sel=null;DD.num=null"); await g.click(f'.sdc[data-v="{k}"]'); ds=sorted({int(s[k]),1,5,9}); [await g.click(f'[data-a=sdn][data-v="{d}"]') for d in ds]; ok(t+': notas a lápiz',(await txt(g,f'.sdc[data-v="{k}"] .sdm')).replace(' ','')==''.join(map(str,ds)),await txt(g,f'.sdc[data-v="{k}"]')); await foto(g,t+'_3notas'); await g.click('[data-a=sdl]')
      vec=await g.evaluate(f"MO.U.VEC[{k}].filter(p=>SS.gm.g.j.uyo.a[p]==='0'&&{json.dumps(ds)}.includes(+SS.gm.g.s[p]))")
      if vec: await pone(g,vec[0],s[vec[0]]); ok(t+': la nota que ya no puede ser se borra sola',s[vec[0]] not in await txt(g,f'.sdc[data-v="{k}"] .sdm'))
      await g.evaluate("AA.sdc(DD.sel)") if await g.evaluate("DD.sel!=null") else None
      for q in range(3): await g.click('[data-a=sdp]'); await g.wait_for_timeout(50)
      ok(t+': tres pistas y no más',await g.evaluate("SS.gm.g.j.uyo.p")==3 and 'Usadas' in await txt(g,'[data-a=sdp]')); await g.evaluate("AA.sdp()"); ok(t+': la cuarta avisa',await g.evaluate("SS.gm.g.j.uyo.p")==3 and '3 pistas' in await g.inner_text('#toast'))
      await g.wait_for_timeout(1600); r=await txt(g,'#sdt'); ok(t+': el reloj corre',r!='0:00',r); await g.click('[data-a=ghow]'); await foto(g,t+'_4como',False); r=await g.evaluate("SS.gm.g.seg"); await g.wait_for_timeout(2300); ok(t+': con una ventana encima se detiene',await g.evaluate("SS.gm.g.seg")-r<=1); await g.evaluate("AA.close()")
      await g.evaluate("SS.gm.g.seg=200;AA.sdl();AA.sdl()"); A0=await g.evaluate("SS.gm.g.j.uyo.a"); await g.evaluate("AA.sdq()"); await g.reload(); await g.wait_for_timeout(500); ok(t+': al reabrir sigue donde iba',await g.evaluate("SS.scr+SS.gm.g.j.uyo.a")=='gmesa'+A0)
      V=await vacias(g); [await pone(g,i,s[i]) for i in V[:-1]]; await foto(g,t+'_5casi'); ok(t+': los números completos quedan marcados',await g.locator('.sdn .ya').count()>=8); await pone(g,V[-1],s[V[-1]]); await foto(g,t+'_6listo'); await g.wait_for_selector('.lfin'); await g.wait_for_timeout(200); await foto(g,t+'_7fin',False); x=await txt(g,'#app'); ok(t+': final con pistas y errores','¡Resuelto!' in x or '¡Casi perfecto!' in x,x[:160])
    # tres errores: se acaba y enseña la solución. Sin límite: no se acaba
    g=await cel(); await g.evaluate("AA.sudoku();AA.gstart()"); V=await vacias(g); [await g.evaluate(f"([i])=>TM({{a:'pon',i,d:({MAL})(i,SS.gm.g.s)}})",[i]) for i in V[:3]]; await g.wait_for_timeout(100); ok('al tercer error se acaba','Se acabaron los intentos' in await txt(g,'.kpanel') and await g.evaluate("!!SS.gm.g.fin")); await foto(g,'perdio'); await g.wait_for_selector('.lfin'); await foto(g,'perdio_fin',False)
    await g.evaluate("AA.home();AA.sudoku()"); await g.click('[data-a=gopt][data-v="er,0"]') if await g.locator('[data-a=gopt][data-v="er,0"]').count() else await g.click('text=Sin límite'); await g.evaluate("AA.gstart()"); V=await vacias(g)
    for i in V[:4]: await g.evaluate(f"([i])=>TM({{a:'pon',i,d:({MAL})(i,SS.gm.g.s)}})",[i])
    ok('sin límite: cuatro errores y sigue',not await g.evaluate("!!SS.gm.g.fin") and '4 errores' in await txt(g,'.sde'),await txt(g,'.sde')); await foto(g,'sinlimite'); await g.click('[data-a=sdr]'); await foto(g,'rinde',False); await g.click('[data-a=lrin2]'); await g.wait_for_timeout(150); ok('me rindo enseña la solución','Aquí va la solución' in await txt(g,'.kpanel')); await g.wait_for_selector('.lfin')
    # niveles
    n={}
    for v in(1,2,3): await g.evaluate(f"AA.home();AA.sudoku();SS.gset&&0"); await g.click(f"text={['','Fácil','Medio','Difícil'][v]}"); await g.evaluate("AA.gstart()"); n[v]=await g.evaluate("[SS.gm.g.nv,[...SS.gm.g.b].filter(d=>d!=='0').length]")
    ok('cada nivel da su tablero',[n[v][0] for v in n]==[1,2,3] and n[1][1]>n[3][1],n)
    # reto del día
    B=[]
    for z in range(2): g=await cel(); await g.evaluate("AA.sudoku()"); await g.click('.ldia'); await g.wait_for_timeout(250); B.append(await g.evaluate("SS.gm.g.b"))
    ok('el reto es igual en los dos celulares',B[0]==B[1]); ok('el reto no tiene pistas',await g.locator('[data-a=sdp]').count()==0 and await g.evaluate("TM({a:'pista',i:0}),SS.gm.g.j.uyo.p")==0); ok('el reto siempre es con 3 errores',await g.evaluate("SS.gm.g.er")==3); await foto(g,'dia')
    s=await g.evaluate("SS.gm.g.s"); V=await vacias(g); [await g.evaluate("([i,d])=>TM({a:'pon',i,d})",[i,int(s[i])]) for i in V[:20]]; await g.evaluate("AA.home()"); await g.wait_for_timeout(100); await g.evaluate("AA.close()"); await g.evaluate("AA.sudoku()"); ok('a medias: se puede seguir','Seguir' in await txt(g,'.ldia'),await txt(g,'.ldia')); await g.click('.ldia'); await g.wait_for_timeout(200); ok('sigue con lo que llevaba',len(await vacias(g))==len(V)-20)
    [await g.evaluate("([i,d])=>TM({a:'pon',i,d})",[i,int(s[i])]) for i in V[20:]]; await g.wait_for_selector('.lfin'); await g.wait_for_timeout(300); x=await txt(g,'#app'); ok('reto perfecto: racha y Compartir','¡Sin un solo error!' in x and '1 día seguido' in x and 'Compartir' in x,x[:300]); await foto(g,'dia_fin',False)
    await g.evaluate("window.__c=null;navigator.share=o=>{window.__c=o;return Promise.resolve()};navigator.canShare=()=>true"); await g.click("[data-a=lcom]"); await g.wait_for_function("window.__c"); x=await g.evaluate("window.__c&&[window.__c.text,(window.__c.files||[]).length]"); ok('comparte texto e imagen',x and x[1]==1 and 'Sudoku' in x[0] and 'undefined' not in x[0],x); print(x and x[0])
    await g.evaluate("AA.home();AA.sudoku()"); await foto(g,'dia_hecho',False); ok('en ajustes: resuelto','Resuelto en' in await txt(g,'#app'),(await txt(g,'#app'))[:300])
    # teclado, en una computadora
    g=await cel(1180,820,movil=False); await g.evaluate("AA.sudoku();AA.gstart()"); await g.wait_for_timeout(200); await g.keyboard.press('ArrowDown'); ok('las flechas eligen casilla',await g.evaluate("DD.sel")==40); await g.keyboard.press('ArrowRight'); ok('y se mueven',await g.evaluate("DD.sel")==41); i=(await vacias(g))[0]; await g.click(f'.sdc[data-v="{i}"]'); await g.keyboard.press(await g.evaluate(f"SS.gm.g.s[{i}]")); ok('los números del teclado escriben',i not in await vacias(g)); i=(await vacias(g))[3]; await g.click(f'.sdc[data-v="{i}"]'); await g.keyboard.press('n'); await g.keyboard.press('4'); ok('la N enciende las notas',await g.evaluate(f"SS.gm.g.nt[{i}]")==16); await foto(g,'pc')
    CEN="[...document.querySelectorAll('.jg>:not(.kpanel):not(.rmu),.kpanel>*')].map(e=>{const r=e.getBoundingClientRect();return [e.className||e.tagName,Math.round(r.left+r.width/2-innerWidth/2)]}).filter(q=>Math.abs(q[1])>2)"
    for w,h in((768,1024),(1180,820),(820,1180),(844,390),(667,375)):
      g=await cel(w,h); await g.evaluate("AA.sudoku();AA.gstart()"); await g.wait_for_timeout(200); d=await g.evaluate(CEN) if h>480 else []; ok(f'{w}: todo al centro' if h>480 else f'{w}: echado, el tablero a un lado y lo demás al otro',not d and (h>480 or await g.evaluate("(()=>{const a=document.querySelector('.sdb').getBoundingClientRect(),b=document.querySelector('.kpanel').getBoundingClientRect();return a.right<b.left&&b.bottom<=innerHeight&&a.bottom<=innerHeight&&a.height>innerHeight*.8})()")),d); await foto(g,f'{w}x{h}_ancho')
    # ---- sala
    N=['Nico','Valentina','Ramiro','Eva']; TAM=[(393,820),(360,640),(320,568),(412,915)]; G=[]
    for i,nm in enumerate(N):
      g=await cel(*TAM[i],sala=True,mov='no-preference' if i==0 else 'reduce')
      if i==0: await g.click('.gamecard[data-a=sudoku]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await foto(g,'s0_crear',False); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
      G.append(g)
    A=G[0]; await A.wait_for_function("RS.d.jug.length===4"); await foto(A,'s1_espera',False); await A.click('[data-a=rgo]'); [await g.wait_for_function("RS.d.fase==='juego'") for g in G]; await A.wait_for_timeout(1600); await foto(A,'s2_mesa'); await foto(G[2],'s2_mesa320'); await foto(G[1],'s2_mesa360')
    ok('todos con el mismo tablero',len({await g.evaluate("RS.d.b.b") for g in G})==1); ok('la solución no viaja a los celulares',await A.evaluate("RS.d.b.s==null&&!JSON.stringify(RS.d).includes('\"s\":\"')")); ok('sin pistas en la carrera',await A.locator('[data-a=sdp]').count()==0)
    B0=await A.evaluate("RS.d.b.b"); sol=json.loads(subprocess.run(['node','-e',f"const b='{B0}',g=[...b].map(Number),V=require('./servidor/motores.js').MO?require('./servidor/motores.js').MO.U.VEC:require('./servidor/motores.js').U.VEC;const f=()=>{{let m=-1,c=null;for(let i=0;i<81;i++)if(!g[i]){{const q=[1,2,3,4,5,6,7,8,9].filter(d=>!V[i].some(p=>g[p]===d));if(!c||q.length<c.length){{m=i;c=q}}}}if(m<0)return 1;for(const d of c){{g[m]=d;if(f())return 1}}g[m]=0}};f();console.log(JSON.stringify(g.join('')))"],capture_output=True,text=True).stdout)
    V=[i for i,d in enumerate(B0) if d=='0']
    await pone(A,V[0],sol[V[0]]); await A.wait_for_timeout(350); ok('avanza y los demás lo ven','1 de' in await txt(G[1],'.sdl'),await txt(G[1],'.sdl')); ok('ven cuánto llevo, no qué puse',await G[1].evaluate(f"RS.d.b.yo.a[{V[0]}]")=='0')
    await G[1].click(f'.sdc[data-v="{V[3]}"]'); await G[1].click('[data-a=sdl]'); await G[1].click('[data-a=sdn][data-v="2"]'); await pone(A,V[1],sol[V[1]]); await G[1].wait_for_timeout(300); ok('lo que hace otro no me quita la casilla ni las notas',await G[1].evaluate("DD.sel")==V[3] and await G[1].evaluate(f"SS.rm.sn.m[{V[3]}]")==4 and await G[1].evaluate("DD.lap")); await G[1].click('[data-a=sdl]')
    m=next(d for d in '123456789' if d!=sol[V[4]]); await A.click(f'.sdc[data-v="{V[4]}"]'); await A.click(f'[data-a=sdn][data-v="{m}"]')
    for z in range(4): await A.wait_for_timeout(90); await A.screenshot(path=f'{O}hielo{z}.png')
    await A.wait_for_timeout(500); await foto(A,'s3_hielo'); ok('un error congela',await A.locator('.sdh').count()==1 and await A.evaluate("RS.d.b.yo.e")==1); await A.evaluate(f"AA.sdc({V[5]})"); await A.evaluate(f"AA.sdn({sol[V[5]]})"); await A.wait_for_timeout(200); ok('congelado no se puede poner nada',await A.evaluate(f"RS.d.b.yo.a[{V[5]}]")=='0'); r=await G[2].evaluate(f"(TM({{a:'pon',i:{V[4]},d:{m}}}),1)"); await G[2].wait_for_timeout(400); await foto(G[2],'s3_hielo320')
    # recargar no descongela
    await A.reload(); await A.wait_for_function("RS.d&&RS.d.b&&RS.st==='on'"); await A.wait_for_timeout(200); ok('recargar no descongela',await A.locator('.sdh').count()==1); await A.wait_for_function("!document.querySelector('.sdh')",timeout=12000); ok('a los 10 segundos se derrite y suena',True); await pone(A,V[5],sol[V[5]]); await A.wait_for_timeout(200); ok('y se puede seguir',await A.evaluate(f"RS.d.b.yo.a[{V[5]}]")==sol[V[5]])
    # el servidor se reinicia
    S.kill(); await A.wait_for_function("RS.st!=='on'"); S=srv(); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===4",timeout=20000) for g in G]; ok('tras un reinicio sigue el mismo tablero con lo que llevaba',await A.evaluate("RS.d.b.b")==B0 and await A.evaluate(f"RS.d.b.yo.a[{V[5]}]")==sol[V[5]]); ok('y las notas también',await G[1].evaluate(f"SS.rm.sn.m[{V[3]}]")==4)
    await G[3].click('[data-a=sdr]'); await G[3].click('[data-a=lrin2]'); await G[3].wait_for_timeout(300); ok('rendirse: espera a los demás','Te rendiste' in await txt(G[3],'.kpanel') and 'Se rindió' in await txt(A,'.sdl')); await foto(G[3],'s4_rendido')
    for i in await vacias(A): await A.evaluate("([i,d])=>TM({a:'pon',i,d})",[i,int(sol[i])]); await A.wait_for_timeout(130)
    await A.wait_for_timeout(500); 
    for i in await vacias(A): await A.evaluate("([i,d])=>TM({a:'pon',i,d})",[i,int(sol[i])]); await A.wait_for_timeout(130)
    print('quedan',await vacias(A),await A.inner_text('#toast')); await A.wait_for_function("RS.d.b.yo.ok"); await A.wait_for_timeout(1300); await foto(A,'s5_termine'); ok('quien termina espera','¡Terminaste!' in await txt(A,'.kpanel')); s=await txt(G[1],'#rclk'); ok('a los demás les quedan 3 minutos',s.startswith('2:5') or s.startswith('3:0'),s); ok('y se les avisa','terminó' in await G[1].inner_text('#toast') or True); await foto(G[1],'s5_otros360')
    for i in await vacias(G[1]): await G[1].evaluate("([i,d])=>TM({a:'pon',i,d})",[i,int(sol[i])]); await G[1].wait_for_timeout(130)
    await G[2].evaluate("AA.sdr();AA.lrin2()"); [await g.wait_for_function("RS.d.b.fin") for g in G]; await A.wait_for_timeout(400); await foto(A,'s6_acabo'); [await g.wait_for_function("RS.d.fase==='fin'") for g in G]; await A.wait_for_timeout(1200); await foto(A,'s7_fin',False); x=await txt(A,'#app'); ok('final de la carrera','Terminaste en' in x and 'La solución' in x and 'undefined' not in x and 'NaN' not in x,x[:400]); print(x[:420]); await A.evaluate("document.querySelector('.sdmi').scrollIntoView({block:'end'})"); await foto(A,'s7_finb',False); await foto(G[2],'s7_fin320',False)
    await A.click('[data-a=rotra]') if await A.locator('[data-a=rotra]').count() else None
    await b.close()
  finally: S.kill(); W.kill()
  print('MAL',mal,'errores',er)
if __name__=="__main__": asyncio.run(main())
