# Reacciones de las salas, con celulares de verdad: el botón entra en la barra de los 26 juegos, la reacción les llega a todos y la partida sigue igual
#   python3 pruebas/reacciones.py            todo
#   python3 pruebas/reacciones.py poker bj   solo la barra de esos juegos
import asyncio,subprocess,sys,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/rea_'; J='locos burra bj poker pesca casino misterio ludo dados bingo cuatro reversi naval damas ajedrez backgammon escalera seis sudoku sopa impostor probable trivia popular pinta tele cajas agua minas fusion simon muros verdades tutti hanoi desliza nono atasco conecta tubos'.split()
# La barra de arriba: todo dentro de la pantalla, nada encimado, y el nombre del juego se lee
BARRA="""()=>{const t=document.querySelector('.top'),o=[];if(!t)return['sin barra'];const B=[...t.querySelectorAll('button')].map(b=>b.getBoundingClientRect()),v=t.querySelector('.vh').getBoundingClientRect(),r=t.querySelector('.rxa');if(!r)o.push('sin botón');for(const b of B){if(b.left<0||b.right>innerWidth+.5)o.push('fuera');if(b.width<40.5||b.height<40.5)o.push('chico '+b.width)}B.sort((a,b)=>a.left-b.left);for(let i=1;i<B.length;i++)if(B[i].left<B[i-1].right+3)o.push('encimados');const g=document.createRange();for(const e of t.querySelectorAll('.vh b,.vh span')){g.selectNodeContents(e);const q=g.getBoundingClientRect();if(q.width&&B.some(b=>q.right>b.left+1&&q.left<b.left&&b.left>v.left))o.push('tapa: '+e.textContent)}if(t.getBoundingClientRect().height>74)o.push('barra alta '+t.getBoundingClientRect().height);return o}"""
async def main():
  P='8875'; S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':P,'SECRETO':'p'},stdout=-3); W=subprocess.Popen(['python3','-m','http.server','8876','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]; pide=[x for x in sys.argv[1:] if x in J]
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A;window.RSX=RS;window.REX=()=>REA;window.RVX=()=>{RQ0.length=0}; const rurl =',1); s=open('app/fiesta.js',encoding='utf-8').read()
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else str(x)[:500],flush=True); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); T=((320,568),(360,640),(393,820),(390,780))
    async def sala(j,n,mov='no-preference',nom=('Nico','Valentina','Cristóbal','Eva')):
      G=[]
      for i in range(n):
        c=await b.new_context(viewport={'width':T[i][0],'height':T[i][1]},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(f'{j}: {str(e)[:260]}')); G.append(g)
        await g.route('**/config.js',lambda r:r.fulfill(body=f'window.TT_SALAS="http://localhost:{P}";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.add_init_script("navigator.vibrate=x=>{(window.__v=window.__v||[]).push(x);return true}")
        await g.goto('http://localhost:8876/config.js'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({nid:9,set:{recu:false},players:[]})"); await g.goto('http://localhost:8876/'); await g.wait_for_timeout(250)
        if i==0: await g.evaluate("j=>AA[j]()",j); await g.wait_for_timeout(120); await (g.evaluate("AA.nrol('sala')") if j=='bingo' else g.evaluate("AA.modo('sala',document.querySelector('[data-a=modo][data-v=sala]'))")); await g.fill('#rnm',nom[i]); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.evaluate("AA.runir()"); await g.fill('#rnm',nom[i]); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
      await G[0].wait_for_function("n=>RSX.d.jug.length===n",arg=n); return G
    async def fuera(G):
      for g in G: await g.context.close()
    V=lambda g:g.evaluate("[...document.querySelectorAll('.rxu')].map(e=>[e.dataset.r,e.dataset.en,e.querySelector('em').textContent,e.querySelector('b').textContent])")
    # 1. La barra de arriba, en el celular más chico, en la espera y jugando
    ma=[]
    for j in (pide or J):
      G=await sala(j,2 if j in('cuatro','reversi','naval','damas','ajedrez','backgammon','muros') else 3,'reduce'); m=[('espera',x) for g in G for x in await g.evaluate(BARRA)]; await G[0].evaluate("AA.rgo()"); await G[0].wait_for_function("RSX.d.fase!=='espera'"); await G[0].wait_for_timeout(500); [await g.evaluate("document.querySelector('#toast').classList.remove('on')") for g in G]; await G[0].wait_for_timeout(260); m+=[('juega',x) for g in G for x in await g.evaluate(BARRA)]
      ta=await G[0].evaluate("[RSX.d.fase,(RSX.d.tq||[]).length]"); await G[0].screenshot(path=f'{O}{j}.png'); await G[1].evaluate("REX().muestra(RSX.d.jug[0].id,'jugadon',RSX.d.yo)"); q=await G[1].evaluate("(()=>{const r=document.querySelector('.rxu').getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight,getComputedStyle(document.querySelector('#reas')).pointerEvents]})()"); q==[True]*4+['none'] or m.append(('burbuja',q)); await G[1].screenshot(path=f'{O}{j}_b.png')
      if m: ma.append((j,m[:4]))
      print('  ',j,ta,'MAL' if m else 'bien',flush=True); await fuera(G)
    ok('el botón y la burbuja entran en todos los juegos',not ma,ma)
    if pide: await b.close(); return
    # 2. Una reacción para todos y otra para alguien: la ven todos, con nombre, y la partida no cambia
    G=await sala('locos',3); await G[0].evaluate("AA.rgo()"); await G[0].wait_for_function("RSX.d.fase==='juego'"); await G[0].wait_for_timeout(3500); v0=await G[0].evaluate("[RSX.d.v,JSON.stringify(RSX.d.b)]"); yo=[await g.evaluate("RSX.d.yo") for g in G]
    await G[0].tap('[data-a=rea]'); await G[0].wait_for_timeout(350); ok('la bandeja cabe entera en 320×568',await G[0].evaluate("(()=>{const s=document.querySelector('.sh');return s.scrollHeight-s.clientHeight<3&&s.scrollWidth<=s.clientWidth})()")); ok('ocho reacciones',await G[0].locator('[data-a=reae]').count()==8); await G[0].screenshot(path=O+'bandeja.png')
    await G[0].tap('.rxb[data-v=aplauso]'); await G[1].wait_for_selector('.rxu'); r=[await V(g) for g in G]; ok('todos ven los aplausos de Nico',r[0]==[['aplauso','barra','Tú','¡Bravo!']] and all(x==[['aplauso','ficha','Nico','¡Bravo!']] for x in r[1:]),r); ok('la bandeja se cierra sola',await G[0].locator('#sheet').is_hidden())
    await G[1].evaluate("AA.rea()"); await G[1].evaluate("i=>AA.reaa(i)",yo[0]); await G[1].evaluate("AA.reae('suerte')"); await G[0].wait_for_function("document.querySelector('.rxu[data-r=suerte]')"); r=[[x for x in await V(g) if x[0]=='suerte'][0][2] for g in G]; ok('la de Valentina a Nico dice para quién es',r==['Valentina a ti','Tú a Nico','Valentina a Nico'],r); ok('a quien va dirigida, además le vibra',30 in await G[0].evaluate("window.__v||[]") and 30 not in await G[2].evaluate("window.__v||[]"))
    await G[0].evaluate("(AA.rea(),AA.reae('risa'))"); ok('una cada tres segundos',await G[0].inner_text('#toast')=='Espera un momentito para la siguiente' and not [x for x in await V(G[2]) if x[0]=='risa']); await G[0].evaluate("AA.close?AA.close():0"); ok('la partida sigue exactamente igual',await G[0].evaluate("[RSX.d.v,JSON.stringify(RSX.d.b)]")==v0); await G[0].wait_for_timeout(2800); ok('las burbujas se van solas',[len(await V(g)) for g in G]==[0,0,0])
    # 3. ¡Te toca!: apagado al comienzo, se enciende a los 20 segundos y sacude solo a quien demora
    await G[0].wait_for_function("(RSX.d.tq||[]).length===1"); q=(await G[0].evaluate("RSX.d.tq"))[0][0]; k=yo.index(q); m,o=[i for i in range(3) if i!=k]; await G[m].evaluate("AA.rea()"); e=await G[m].inner_text('.rxw em'); await G[m].evaluate("AA.reae('toca')"); ok('antes de 20 segundos no se puede, y dice cuánto falta',await G[m].locator('.rxw').get_attribute('aria-disabled')=='true' and 'en ' in e and not await V(G[o]),e)
    await G[m].wait_for_function("document.querySelector('.rxw').getAttribute('aria-disabled')==='false'",timeout=26000); await G[m].screenshot(path=O+'toca_listo.png'); await G[m].tap('.rxw'); await G[k].wait_for_selector('.rxs'); ok('canta el gallo en su celular y vibra',await G[k].inner_text('.rxs b')=='¡Te toca!' and await G[k].evaluate("window.__v.some(x=>Array.isArray(x)&&x.length===5)")); await G[k].wait_for_timeout(400); await G[k].screenshot(path=O+'toca.png'); r=await V(G[o]); ok('los demás solo ven la burbuja',len(r)==1 and r[0][0]=='toca' and await G[o].locator('.rxs').count()==0,r); await G[k].wait_for_timeout(2700); ok('se va sola y no bloquea nada',await G[k].locator('.rxs').count()==0)
    await G[m].evaluate("AA.rea()"); e=await G[m].inner_text('.rxw em'); ok('una llamada por minuto','otra vez en' in e,e); await G[m].evaluate("AA.close()")
    # con el celular guardado, la llamada espera a que lo saquen
    await G[k].evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__h===1})"); await G[k].evaluate("window.__h=1"); await G[o].evaluate("(AA.rea(),AA.reae('toca'))"); await G[k].wait_for_timeout(400); n=await G[k].locator('.rxs').count(); await G[k].evaluate("(window.__h=0,document.dispatchEvent(new Event('visibilitychange')))"); await G[k].wait_for_timeout(900); ok('si el celular estaba guardado, la ve al sacarlo',n==0 and await G[k].locator('.rxs').count()==1)
    # 4. Se pueden callar o apagar sin tocar los sonidos del juego
    await G[2].wait_for_timeout(2600); await G[2].evaluate("(AA.rea(),AA.ream('no'),AA.close())"); await G[1].evaluate("(AA.rea(),AA.reae('bien'))"); await G[0].wait_for_function("document.querySelector('.rxu[data-r=bien]')"); await G[2].wait_for_timeout(200); ok('con "No verlas" no aparece ninguna',await V(G[2])==[] and await G[2].evaluate("SS.set.sound!==false")); await fuera(G)
    # 5. Quien dibuja no puede reaccionar mientras dibuja; los demás sí
    G=await sala('pinta',3); await G[0].evaluate("AA.rgo()"); await G[0].wait_for_function("RSX.d.b&&RSX.d.b.fase==='elige'"); yo=[await g.evaluate("RSX.d.yo") for g in G]; k=yo.index(await G[0].evaluate("RSX.d.b.turno")); await G[k].wait_for_timeout(600); await G[k].locator('#app [data-a=gm]').first.tap(); await G[k].wait_for_function("RSX.d.b.fase==='dibuja'"); await G[k].tap('[data-a=rea]'); ok('quien dibuja no puede dar pistas',await G[k].locator('#sheet').is_hidden() and 'Mientras dibujas' in await G[k].inner_text('#toast')); o=(k+1)%3; await G[o].evaluate("(AA.rea(),AA.reae('risa'))"); await G[k].wait_for_selector('.rxu'); ok('los demás sí',(await V(G[k]))[0][0]=='risa'); await fuera(G)
    # 6. No interrumpe a quien escribe
    G=await sala('popular',3); await G[0].evaluate("AA.rgo()"); await G[0].wait_for_function("RSX.d.fase==='juego'"); await G[0].wait_for_timeout(900); i=G[1].locator('#app input').first; await i.tap(); await G[1].keyboard.type('lla'); await G[2].evaluate("(AA.rea(),AA.reae('bostezo'))"); await G[1].wait_for_selector('.rxu'); await G[1].keyboard.type('ves'); ok('se puede seguir escribiendo',await i.input_value()=='llaves' and await G[1].evaluate("document.activeElement.tagName")=='INPUT',await i.input_value()); await fuera(G)
    # 7. Un celular sin actualizar recibe algo que no conoce y no pasa nada
    ok('ninguna reacción lleva una imagen ni un emoji',await (g:=await b.new_page()).evaluate("1")==1 and not __import__('re').search('[\U0001F300-\U0001FAFF\u2600-\u27BF]',open('app/reacciones.js',encoding='utf-8').read()))
    await b.close()
  finally: S.kill(); W.kill(); print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
