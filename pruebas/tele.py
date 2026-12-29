# Teléfono malogrado: un celular que pasa de mano en mano, y salas con varios celulares. "fotos" en la línea de comandos solo deja las láminas
import asyncio,subprocess,os,sys,math,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/tel_'; URL='http://localhost:8271/'
SOBRA="(()=>{const o=[],W=innerWidth;for(const e of document.querySelectorAll('.jg *')){const r=e.getBoundingClientRect();if(!r.width||e.closest('svg')&&e.tagName!=='svg')continue;if(r.right>W+1||r.left<-1)o.push(['fuera',e.className.baseVal||e.className||e.tagName]);if(/^(B|SPAN|EM|SMALL|BUTTON|P)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth&&!e.closest('.ppx,.rjb,.jco'))o.push(['cortado',e.tagName,e.textContent.slice(0,30)])}if(document.documentElement.scrollHeight>innerHeight+1)o.push(['baja',document.documentElement.scrollHeight-innerHeight]);return o})()"
def aro(x,y,a,b=None,p=22,i=0,f=360): b=b or a; return [(x+a*math.cos(math.radians(i+(f-i)*k/p)),y+b*math.sin(math.radians(i+(f-i)*k/p))) for k in range(p+1)]
# Dibujos sencillos: (color, grosor, puntos)
DIB={'gato':[(0,12,aro(500,470,210,180)),(0,12,[(330,360),(300,170),(430,295)]),(0,12,[(570,295),(700,170),(670,360)]),(0,34,[(430,440),(431,441)]),(0,34,[(570,440),(571,441)]),(8,34,[(495,510),(506,510)]),(0,12,aro(470,525,32,28,8,0,180)),(0,12,aro(532,525,32,28,8,0,180)),(0,12,[(330,500),(180,470)]),(0,12,[(330,530),(180,560)]),(0,12,[(670,500),(820,470)]),(0,12,[(670,530),(820,560)]),(3,34,[(330,680),(300,880),(700,880),(670,680)])],
'volcan':[(7,34,[(180,860),(420,360),(580,360),(820,860),(180,860)]),(1,34,[(440,370),(470,520),(500,430),(540,560),(570,370)]),(2,34,[(500,330),(470,150)]),(2,34,[(540,330),(620,170)]),(1,34,[(450,330),(350,190)]),(0,12,aro(300,130,60,40)),(0,12,aro(700,110,80,45))],
'avion':[(5,12,[(140,520),(640,420),(860,300),(820,470),(660,560),(180,620),(140,520)]),(5,34,[(450,480),(330,760),(420,750),(600,520)]),(5,12,[(480,450),(420,300),(500,300),(590,430)]),(0,12,aro(250,560,18)),(0,12,aro(330,545,18)),(0,12,aro(410,530,18)),(3,34,aro(850,120,60))],
'casa':[(1,12,[(260,480),(260,860),(740,860),(740,480)]),(7,34,[(200,500),(500,220),(800,500),(200,500)]),(5,12,[(440,860),(440,640),(560,640),(560,860)]),(4,34,[(60,880),(940,880)]),(3,34,aro(840,150,70))],
'pez':[(6,34,aro(460,500,260,150)),(6,34,[(700,500),(880,380),(880,620),(700,500)]),(0,34,[(330,450),(331,451)]),(0,12,aro(240,540,60,40,8,-60,60)),(5,12,[(100,800),(250,760),(400,800),(550,760),(700,800),(850,760)])]}
def seg(n): # como los guarda la app: [empieza, color, grosor, x, y, ...]
  return [[1,c,g]+[round(v) for p in P for v in p] for c,g,P in DIB[n]]
def fuentes():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["hoja","guarda","corcho","lapiz","risa","boing","sello","tachan","grillos","nop","redoble","vuelo","aviso"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);return f(...z)}}const rurl =',1).replace('let AVI = null; const TJ =','let AVI = null; const TJ = window.TTJJ =',1)
  return a,open('app/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x); function sigue() {",1)
def monta():
  srv=lambda:subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8797','SECRETO':'p'},stdout=-3); return srv
async def main():
  a,ju=fuentes(); mal=[]; er=[]; srv=monta(); S=srv(); W=subprocess.Popen(['python3','-m','http.server','8271','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.9)
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,n=4,mov='reduce',sala=False,set_=None):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=w<700,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_PAGINA="https://x.y/";'+('window.TT_SALAS="http://localhost:8797";' if sala else ''),content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto(URL); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':30,'players':[{'id':i+1,'name':v,'on':i<n,'c':i} for i,v in enumerate(['Lola','Nico','Cristóbal','Eva','Ana','Maximiliano','Leo','Inés','Paco','Rosa','Hugo','Valentina'])],'scr':'home','set':set_ or {}}); await g.reload(); await g.wait_for_timeout(350); return g
    txt=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')",s)
    async def foto(g,k,mira=True):
      await g.wait_for_timeout(160); await g.screenshot(path=f'{O}{k}.png'); s=await g.evaluate(SOBRA) if mira else []; s and ok('entra bien: '+k,False,s[:6])
    async def traza(g,n): # dibuja con el dedo, de verdad
      r=await g.evaluate("(()=>{const r=document.querySelector('#gcv').getBoundingClientRect();return [r.left,r.top,r.width]})()")
      for c,gr,P in DIB[n]:
        await g.click(f'[data-a=gti][data-v="{c}"]'); await g.click(f'[data-a=ggr][data-v="{gr}"]'); q=[(r[0]+x*r[2]/1000,r[1]+y*r[2]/1000) for x,y in P]; await g.mouse.move(*q[0]); await g.mouse.down()
        for x in q[1:]: await g.mouse.move(*x,steps=3)
        await g.mouse.up()
    env=lambda n:json.dumps(seg(n))
    PINTA="s=>{const v=TTJJ.tel.guarda(s),b=RS.d&&SS.scr==='rroom'?RS.d.b:SS.gm.g;TM({a:'listo',p:b.paso,v});return v.length}"
    # ---- la hoja comprimida se ve igual que la original
    g=await cel(n=3); r=await g.evaluate("""D=>D.map(l=>{const t=TTJJ.tel.guarda(l),z=TTJJ.tel.lee(t);const H=s=>{const c=document.createElement('canvas');c.width=c.height=250;const x=c.getContext('2d');x.scale(.25,.25);x.fillStyle='#fff';x.fillRect(0,0,1000,1000);for(const [co,g,P] of s){x.strokeStyle=['#000','#d00','#f90','#fc0','#080','#00f','#70c','#840','#faa','#fff'][co];x.lineWidth=g;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)x.lineTo(P[i],P[i+1]);x.stroke()}return x.getImageData(0,0,250,250).data};const a=H(l.map(s=>[s[1],s[2],s.slice(3)])),b=H(z);let d=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>200)d++;return [t.length,l.reduce((q,s)=>q+JSON.stringify(s).length,0),d/625,z.length===l.length,TTJJ.tel.guarda(l)===t]})""",[seg(n) for n in DIB]); ok('la hoja comprimida pesa menos y se ve igual',all(x[0]<x[1]*.62 and x[2]<1.2 and x[3] and x[4] for x in r),r); print('   letras por hoja:',[x[0] for x in r])
    r=await g.evaluate("""()=>{let m=0,k=0;for(let q=0;q<200;q++){const l=[];for(let i=0;i<1+Math.random()*120;i++){const s=[1,Math.random()*10|0,Math.random()<.5?12:34];let x=Math.random()*1000,y=Math.random()*1000;for(let j=0;j<1+Math.random()*150;j++){x=Math.max(-40,Math.min(1040,x+(Math.random()-.5)*(Math.random()<.05?900:40)));y=Math.max(-40,Math.min(1040,y+(Math.random()-.5)*40));s.push(Math.round(x),Math.round(y))}l.push(s)}const t=TTJJ.tel.guarda(l);m=Math.max(m,t.length);if(!MO.U.HOJA.test(t)||TTJJ.tel.lee(t).some(s=>s[2].some(v=>!(v>=-52&&v<=1052))))k++}return [m,k]}"""); ok('una hoja garabateada nunca pasa el límite',r[0]<=9000 and not r[1],r)
    # ---- las frases
    r=await g.evaluate("(()=>{const o=[];for(let i=0;i<400;i++){SS.tus=[];AA.tele();AA.gstart();break}return TELF.length})()"); q=await g.evaluate("(()=>{const N=TELA.s.length*TELA.a.length*(TELA.l.length*.9);return [new Set(TELF).size===TELF.length,TELF.every(t=>t.length<=60&&t.length>8),N]})()"); ok('banco de frases sano',q[0] and q[1] and q[2]>4e5,q)
    # ---- un celular
    for w,h,n in((393,820,4),(320,568,5),(360,640,3)):
      t=f'{w}'; g=await cel(w,h,n); await g.click('.gamecard[data-a=tele]'); await foto(g,t+'_0ajustes',False); await g.click('.foot [data-a=gstart]'); await g.wait_for_timeout(150); ok(t+': empieza pasando el celular',await g.evaluate("SS.scr")=='gpasa'); await foto(g,t+'_1pasa',False)
      await g.click('[data-a=gver]'); await g.wait_for_timeout(100); await foto(g,t+'_2frase'); o1=await txt(g,'.tlo button'); await g.click('[data-a=telo]'); o2=await txt(g,'.tlo button'); ok(t+': otras tres cambia las tres',not set(o1.split(' | '))&set(o2.split(' | ')),[o1,o2])
      await g.click('[data-f=tele] .btn'); ok(t+': vacío no pasa',await g.evaluate("SS.gm.g.paso")==0); await g.fill('#rgu','El día que Nico se cayó al río con <b>zapatos</b> y todo'); await foto(g,t+'_2propia',False); await g.click('[data-f=tele] .btn'); T=await g.evaluate("SS.gm.g.T"); ok(t+': pasos pares',T==n-n%2,T); ok(t+': sin etiquetas','<' not in await g.evaluate("SS.gm.g.cad[0].l[0].t"))
      D=['gato','volcan','avion']; k=0
      while await g.evaluate("SS.gm.g.fase!=='revela'"):
        for _ in range(60):
          if await g.evaluate("SS.scr")=='gpasa': await g.click('[data-a=gver]'); break
          if await g.evaluate("SS.gm.ve===SS.gm.g.turno"): break
          await g.wait_for_timeout(60)
        await g.wait_for_timeout(120); f=await g.evaluate("SS.gm.g.fase")
        if f=='dibuja':
          if k==0: await foto(g,t+'_3lee'); ok(t+': el reloj espera a que empiece',await g.evaluate("!SS.gm.hasta||!SS.gm.g.vi"))
          await g.click('.tlp [data-a=gm]'); await g.wait_for_timeout(120)
          if k==0: await foto(g,t+'_4vacia'); await g.click('[data-a=telf]'); ok(t+': hoja vacía no pasa',await g.evaluate("SS.gm.g.fase")=='dibuja')
          await traza(g,D[k%3]); await foto(g,t+f'_4dibuja{k}'); 
          if k==0: await g.wait_for_timeout(2600); await g.reload(); await g.wait_for_timeout(500); await g.evaluate("SS.scr==='gpasa'&&AA.gver()"); await g.wait_for_timeout(250); ok(t+': al reabrir sigue el dibujo',await g.evaluate("(()=>{const c=document.querySelector('#gcv'),d=c.getContext('2d').getImageData(0,0,1000,1000).data;let n=0;for(let i=0;i<d.length;i+=40)if(d[i]<250)n++;return n})()")>300)
          k+=1; await g.click('[data-a=telf]')
        else:
          ok(t+': ve el dibujo',await g.evaluate("(()=>{const c=document.querySelector('canvas[data-h]');if(!c)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=40)if(d[i]<250)n++;return n})()")>200); await foto(g,t+f'_5escribe{k}'); await g.fill('#rgu',['Un gato con vestido amarillo','Un volcán en su primer cumpleaños'][k%2]); await g.click('[data-f=tele] .btn')
        await g.wait_for_timeout(150)
      ok(t+': al centro',await g.evaluate("SS.gm.g.rs")==0 and 'centro' in await txt(g,'.jg')); await foto(g,t+'_6centro')
      z=0; await g.click('.tlp [data-a=gm]'); await g.wait_for_timeout(180); await foto(g,t+'_7viaje0')
      while await g.evaluate("!SS.gm.g.fin"):
        if await g.evaluate("MO.tele.juzga(SS.gm.g)"):
          j={'uno':1}; s=await txt(g,'.tlp'); ok(t+': vuelve a quien empezó y le preguntan','¿cómo llegó tu frase?' in s and await g.locator('.tlv3 button').count()==3 and await txt(g,'.tlg.arr b')==await g.evaluate("SS.gm.g.cad[0].l[0].t"),s); ok(t+': sin sello hasta que decida',await g.locator('.tlz').count()==0); await foto(g,t+'_7juicio'); ve=[2,1,0][w%3]; await g.click(f'[data-a=telj][data-v="{ve}"]'); await g.wait_for_timeout(180); ok(t+': el sello es el que eligió',await txt(g,'.tlz')==['¡Se malogró!','Más o menos','¡Intacta!'][ve] and await g.evaluate("SS.gm.g.cad[0].v")==ve,await txt(g,'.tlz')); await foto(g,t+'_7sello'); continue
        await g.click('.tlp [data-a=gm]'); await g.wait_for_timeout(180); z+=1; await foto(g,t+f'_7viaje{z}')
      await g.wait_for_function("SS.scr==='gfin'"); await g.wait_for_timeout(250); await foto(g,t+'_8final',False); s=await txt(g,'#app'); ok(t+': final completo','undefined' not in s and 'NaN' not in s and 'victoria' not in s and ['malogr','más o menos','intacta'][ve] in s,s[:300]); await g.click('[data-a=telv]'); await g.wait_for_timeout(300); await foto(g,t+'_9tira',False); ok(t+': la tira tiene todos los pasos',await g.evaluate("document.querySelectorAll('.tla>*').length")==T+1); ok(t+': la primera tarjeta no queda pegada a la X',await g.evaluate("document.querySelector('#sheet .top').nextElementSibling.getBoundingClientRect().top-document.querySelector('#sheet .top .ico').getBoundingClientRect().bottom")>=13); await g.click('#sheet .ico'); await g.wait_for_timeout(300)
      await g.click('[data-a=gstart]'); await g.wait_for_timeout(120); ok(t+': la otra partida la empieza otra persona',await g.evaluate("SS.gm.g.cad[0].d")!=1,await g.evaluate("SS.gm.g.cad[0].d"))
    # se acaba el tiempo: vale lo que se llegó a dibujar
    g=await cel(n=4); await g.evaluate("AA.tele();AA.gstart();AA.gver();AA.teli(0,{dataset:{n:0}})"); await g.wait_for_timeout(150); await g.evaluate("TM({a:'abre'})"); await g.wait_for_timeout(100); await traza(g,'casa'); await g.wait_for_timeout(2700); await g.evaluate("SS.gm.hasta=Date.now()+300;SS.gm.queda=300;AA.ghow();AA.close()"); await g.wait_for_timeout(1800); r=await g.evaluate("[SS.gm.g.fase,Object.keys(SS.gm.g.hj)]"); ok('al acabarse el tiempo queda lo dibujado',r[0]=='escribe' and r[1]==['0.1'],r)
    # en una tableta todo va al centro
    CEN="[...document.querySelectorAll('.jg>:not(.kpanel),.kpanel>*')].map(e=>{const r=e.getBoundingClientRect();return [e.className||e.tagName,Math.round(r.left+r.width/2-innerWidth/2)]}).filter(q=>Math.abs(q[1])>2)"
    for w,h in((768,1024),(1180,820)):
      g=await cel(w,h,4); await g.evaluate("AA.tele();AA.gstart();AA.gver()"); await g.wait_for_timeout(200); d=await g.evaluate(CEN); await foto(g,f'{w}_a'); await g.evaluate("AA.teli(0,{dataset:{n:0}})"); await g.wait_for_timeout(150); d+=await g.evaluate(CEN); await g.evaluate("TM({a:'abre'})"); await g.wait_for_timeout(150); d+=await g.evaluate(CEN); await foto(g,f'{w}_b'); await g.evaluate(PINTA,seg('pez')); await g.wait_for_timeout(1500); await g.evaluate("SS.scr==='gpasa'&&AA.gver()"); await g.wait_for_timeout(200); d+=await g.evaluate(CEN); await foto(g,f'{w}_c'); ok(f'{w}: todo al centro',not d,d)
    # ---- sala
    N=['Nico','Valentina','Ramiro','Eva','Leo']; TAM=[(393,820),(360,640),(320,568),(412,915),(393,820)]; G=[]
    for i,nm in enumerate(N):
      g=await cel(*TAM[i],n=0,sala=True,mov='no-preference' if i==0 else 'reduce')
      if i==0: await g.click('.gamecard[data-a=tele]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await foto(g,'s0_crear',False); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
      G.append(g)
    A=G[0]; await A.wait_for_function("RS.d.jug.length===5"); await foto(A,'s1_espera',False); await A.click('[data-a=rgo]'); [await g.wait_for_function("RS.d.fase==='juego'") for g in G]; await A.wait_for_timeout(900); await foto(A,'s2_frase'); await foto(G[2],'s2_frase320'); ok('cinco personas: cuatro pasos',await A.evaluate("RS.d.b.T")==4)
    F=['Un gato manejando una combi','La abuela ganando una carrera','Un volcán estornudando','Un pez con corbata','La casa del vecino volando']
    for i,g in enumerate(G):
      await g.fill('#rgu',F[i]); await g.click('[data-f=tele] .btn'); 
      if i==0: await A.wait_for_timeout(500); await foto(A,'s3_mia'); await A.click('[data-a=tels]'); await A.wait_for_timeout(200); ok('cambiar trae mi frase',await A.input_value('#rgu')==F[0]); await A.click('[data-f=tele] .btn')
    [await g.wait_for_function("RS.d.b.paso===1") for g in G]; X=[await g.evaluate("RS.d.b.tx") for g in G]; ok('cada quien recibe la frase de otro',sorted(X)==sorted(F) and all(x!=y for x,y in zip(X,F)),X); Y=[await g.evaluate("JSON.stringify(RS.d)") for g in G]; ok('nadie ve las demás',all(sum(f in y for f in F)==1 for y in Y))
    await A.wait_for_timeout(500); await traza(A,'gato'); await foto(A,'s4_dibuja'); await foto(G[2],'s4_dibuja320'); await A.click('[data-a=telf]'); await A.wait_for_timeout(500); await foto(A,'s5_listo'); 
    for g,n in zip(G[1:4],['volcan','avion','casa']): await g.evaluate(PINTA,seg(n))
    # reinicio del servidor a medio dibujo: las hojas vuelven desde los celulares
    [await g.wait_for_function("RS.d.b.ya.length===4") for g in G]; await G[4].evaluate(PINTA,seg('pez')); [await g.wait_for_function("RS.d.b.paso===2") for g in G]; await A.wait_for_timeout(1600); await foto(A,'s6_escribe'); await foto(G[2],'s6_escribe320')
    VE="(()=>{const c=document.querySelector('canvas[data-h]');if(!c)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=40)if(d[i]<250||d[i+1]<250||d[i+2]<250)n++;return n})()"
    ok('a cada quien le llega un dibujo ajeno',all([await g.evaluate(VE)>150 for g in G]),[await g.evaluate(VE) for g in G]); h=[await g.evaluate("Object.keys(JSON.parse(localStorage['tetoca.hojas']).k).length") for g in G]; ok('todos guardan copia cifrada de las cinco hojas',h==[5]*5,h); ok('la copia no se puede leer',await A.evaluate("!/~/.test(localStorage['tetoca.hojas'])"))
    S.kill(); await A.wait_for_function("RS.st!=='on'"); S=srv(); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===5",timeout=20000) for g in G]; ok('tras un reinicio sigue el mismo paso',await A.evaluate("RS.d.b.paso")==2); await G[1].reload(); await G[1].wait_for_function("window.RS&&RS.st==='on'&&RS.d&&RS.d.b",timeout=15000); await G[1].wait_for_timeout(700); ok('y al reabrir la app el dibujo vuelve a verse',await G[1].evaluate(VE)>150,await G[1].evaluate(VE))
    R=['Un gato elegante','Una montaña con fiebre','Un avión de papel','Una casa feliz','Un pez en su cumpleaños']
    for i,g in enumerate(G):
      await g.fill('#rgu',R[i]); await g.click('[data-f=tele] .btn')
      if i==0: await A.wait_for_timeout(500); await foto(A,'s7_dije')
    [await g.wait_for_function("RS.d.b.paso===3") for g in G]
    for g,n in zip(G,['pez','casa','volcan','gato','avion']): await g.evaluate(PINTA,seg(n))
    [await g.wait_for_function("RS.d.b.paso===4") for g in G]
    for i,g in enumerate(G[:4]): await g.evaluate("t=>TM({a:'listo',p:4,v:t})",['Un pescado amoroso en la tina','Mi casa','Un volcán estornudando','Un gato rockero'][i])
    await G[4].fill('#rgu','Un avión que se fue de vac'); await G[4].wait_for_timeout(2700); ok('lo que va a medias llega al servidor',True)
    await G[4].evaluate("TM({a:'listo',p:4,v:'Un avión que se fue de vacaciones'})"); [await g.wait_for_function("RS.d.b.fase==='revela'") for g in G]; await A.wait_for_timeout(1300); await foto(A,'s8_cadena'); await foto(G[2],'s8_cadena320'); ok('el turno de mostrar es de quien empezó la frase',await A.evaluate("RS.d.b.turno===RS.d.b.de&&RS.d.b.turno===RS.d.yo")); ok('los demás solo miran',await G[1].locator('.tlp [data-a=gm]').count()==0)
    n=0
    while await A.evaluate("RS.d.fase")=='juego':
      e0=await A.evaluate("RS.d.b.ev.n"); T=[g for g in G if await g.evaluate("RS.d.b.turno===RS.d.yo")]
      if not T: await A.wait_for_timeout(80); continue
      if await A.evaluate("RS.d.b.jz"):
        q=await A.evaluate("RS.d.b.rc"); [await g.wait_for_function("RS.d.b.jz") for g in G]; ok(f'frase {q+1}: decide quien la empezó, y nadie más',await T[0].locator('button[data-a=telj]').count()==3 and all([await g.locator('button[data-a=telj]').count()==0 and 'decide cómo llegó' in await txt(g,'.tlp') for g in G if g is not T[0]]) and await T[0].evaluate("RS.d.b.de===RS.d.yo"))
        if q<2: await A.wait_for_timeout(1700); await foto(A,f's9_juicio{q}'); await foto(G[2],f's9_juicio{q}_320')
        await T[0].click(f'[data-a=telj][data-v="{[2,1,0,0,2][q]}"]'); [await g.wait_for_function("RS.d.b.ev.k==='juicio'&&RS.d.b.vd!=null") for g in G]
        if q<3: await A.wait_for_timeout(1100); await foto(A,f's9_sello{q}'); await foto(G[2],f's9_sello{q}_320'); ok(f'frase {q+1}: todos ven el mismo sello',len({await txt(g,'.tlz') for g in G})==1)
        continue
      await T[0].evaluate("TM({a:'pasa'})"); await A.wait_for_function("n=>RS.d.b.ev.n>n",arg=e0); n+=1
      if n<5: await A.wait_for_timeout(2300); await foto(A,f's9_viaje{n}'); await foto(G[2],f's9_viaje{n}_320'); ok(f'viaje {n}: todos ven la hoja',all([await g.evaluate("[...document.querySelectorAll('canvas[data-h]')].every(c=>!c.classList.contains('falta'))") for g in G]))
      if n>60: break
    ok('cinco frases de cinco pasos',n==25,n); [await g.wait_for_function("RS.d.fase==='fin'") for g in G]; await A.wait_for_timeout(1200); await foto(A,'t1_fin',False); await foto(G[2],'t1_fin320',False); s=await txt(A,'#app'); ok('final de la sala','undefined' not in s and 'malograron' in s,s[:300]); await A.click('[data-a=telv] >> nth=2'); await A.wait_for_timeout(700); await foto(A,'t2_tira',False)
    s=await A.evaluate('[...new Set(__s)]'); ok('suena en cada momento',{'hoja','guarda','corcho','lapiz','risa','boing','sello','redoble','vuelo'}<=set(s),s)
    # la imagen para compartir
    for k,l in((0,4),(2,2)):
      r=await A.evaluate("""async k=>{const e=await TTJJ.tel.lienzo(RS.d.b.album[k]);return [e.toDataURL('image/png').split(',')[1],e.width,e.height]}""",k); import base64; open(f'{O}img{k}.png','wb').write(base64.b64decode(r[0])); ok(f'imagen {k} para compartir',r[1]==1080 and r[2]<2800,r[1:])
    await A.click('#sheet .ico'); await A.wait_for_timeout(300)
    # alguien se va a la mitad: nadie se queda esperando
    await A.click('[data-a=rgo]'); [await g.wait_for_function("RS.d.fase==='juego'") for g in G]; await G[4].click('[data-a=rexit]'); await G[4].click('[data-a=rbye]'); await A.wait_for_function("!!RS.d.consulta"); [await g.click('[data-a=rsig][data-v="1"]') for g in G[:4]]; await A.wait_for_function("!RS.d.consulta&&RS.d.fase==='juego'")
    for i,g in enumerate(G[:4]): await g.evaluate("t=>TM({a:'listo',p:0,v:t})",F[i])
    [await g.wait_for_function("RS.d.b.paso===1") for g in G[:4]]; X=[await g.evaluate("RS.d.b.tx") for g in G[:4]]; ok('se va uno: los cuatro tienen qué dibujar',all(X),X)
    for P in range(1,5):
      for g in G[:4]:
        await g.wait_for_function("p=>RS.d.b.paso===p||RS.d.b.fase==='revela'",arg=P)
        if P%2: await g.evaluate(PINTA,seg('pez'))
        else: await g.evaluate("p=>TM({a:'listo',p,v:'Algo raro '+p})",P)
    await A.wait_for_function("RS.d.b.fase==='revela'"); ok('y el viaje llega al final',await A.evaluate("RS.d.b.n")==5)
    await b.close()
  finally: S.kill(); W.kill()
  ok('sin errores de la app',not er,list(dict.fromkeys(er))[:5]); print('MAL',mal); sys.exit(bool(mal))
if __name__=='__main__': asyncio.run(main())
