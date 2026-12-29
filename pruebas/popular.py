# Respuesta popular: un celular que pasa de mano en mano, y salas con varios celulares. "fotos" solo deja las láminas
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/pop_'; URL='http://localhost:8261/'
SOBRA="(()=>{const o=[],W=innerWidth;for(const e of document.querySelectorAll('.jg *')){const r=e.getBoundingClientRect();if(!r.width||e.closest('svg')&&e.tagName!=='svg')continue;if(r.right>W+1||r.left<-1)o.push(['fuera',e.className.baseVal||e.className||e.tagName]);if(/^(B|SPAN|EM|SMALL|BUTTON|P)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth&&!e.closest('.ppx,.rjb'))o.push(['cortado',e.tagName,e.textContent.slice(0,30)])}return o})()"
def fuentes():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.__s=[];for(const k of["hoja","guarda","corcho","nota","clac","redoble","tachan","grillos","sello","nop","aviso","go"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);return f(...z)}}const rurl =',1)
  return a,open('app/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x); function sigue() {",1)
async def main():
  a,ju=fuentes(); mal=[]; er=[]; srv=lambda:subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8796','SECRETO':'p'},stdout=-3); S=srv(); W=subprocess.Popen(['python3','-m','http.server','8261','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.9)
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,n=4,mov='reduce',sala=False,set_=None):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8796";' if sala else '',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto(URL); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':30,'players':[{'id':i+1,'name':v,'on':i<n,'c':i} for i,v in enumerate(['Lola','Nico','Cristóbal','Eva','Ana','Maximiliano','Leo','Inés','Paco','Rosa','Hugo','Valentina'])],'scr':'home','set':set_ or {}}); await g.reload(); await g.wait_for_timeout(350); return g
    txt=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')",s)
    async def foto(g,k,mira=True):
      await g.wait_for_timeout(160); await g.screenshot(path=f'{O}{k}.png'); s=await g.evaluate(SOBRA) if mira else []; s and ok('entra bien: '+k,False,s[:6])
    async def pon(g,t,así=False):
      await g.fill('#rgu',t); await g.click('[data-f=popu] .btn'); await g.wait_for_timeout(60)
    # ---- un celular
    for w,h,n in((393,820,4),(320,568,12),(360,640,3)):
      t=f'{w}'; g=await cel(w,h,n); await g.click('.gamecard[data-a=popular]'); await foto(g,t+'_0ajustes',False); await g.click('.foot [data-a=gstart]'); await g.wait_for_timeout(120); ok(t+': empieza pasando el celular',await g.evaluate("SS.scr")=='gpasa'); await foto(g,t+'_1pasa',False)
      R=['lentes','Lentes','gafas','suegra','tráfico','trafico','sueño','','LENTE','reloj','suegras','sueño']
      for i in range(n):
        await g.click('[data-a=gver]'); await g.wait_for_timeout(70)
        if i==0:
          ok(t+': el cursor ya está en la caja',await g.evaluate("document.activeElement.id")=='rgu'); await foto(g,t+'_2escribe'); await pon(g,'dos palabras'); ok(t+': dos palabras no pasan',await g.evaluate("SS.gm.g.ya===undefined&&Object.keys(SS.gm.g.r).length===0")); await pon(g,'sebolla'); s=await txt(g,'.ppd'); ok(t+': pregunta qué quiso decir','¿Quisiste decir…?' in s and 'Cebolla' in s and 'Así: sebolla' in s,s); await foto(g,t+'_3quisiste'); await pon(g,'xqzwk'); ok(t+': sin parecidas, deja enviarla','No encuentro' in await txt(g,'.ppd') and 'Enviarla así' in await txt(g,'.ppd')); await foto(g,t+'_3nohay')
        if R[i]: await pon(g,R[i])
        else: await g.click('[data-a=ppaso]')
        await g.wait_for_timeout(110)
      ok(t+': al terminar, al centro',await g.evaluate("SS.gm.g.fase")=='listos' and 'al centro' in await txt(g,'.jg')); await foto(g,t+'_4listos'); await g.click('.ppp .btn'); await g.wait_for_timeout(200); await foto(g,t+'_5muestra'); ok(t+': tildes, plurales y sinónimos se juntan solos','Lentes' in await txt(g,'.ppg.top b') ,await txt(g,'.ppg')); 
      if n>3:
        k=await g.locator('.ppg').count(); await g.click('[data-a=pjun]'); await g.wait_for_timeout(150); await g.click('.ppj button >> nth=0'); await g.click('.ppj button >> nth=1'); await foto(g,t+'_6juntar',False); await g.click('[data-a=pjok]'); await g.wait_for_timeout(300); ok(t+': juntar une dos respuestas',await g.locator('.ppg').count()==k-1)
      v=await g.evaluate("(()=>{const g=SS.gm.g;return g.orden.map(i=>{const q=g.gr.find(q=>q.ids.includes(i));return q?q.ids.length-1:0})})()"); ok(t+': los puntos en pantalla son los de verdad',[int(x) for x in (await txt(g,'.ppx em')).split(' | ')]==v,v)
      while await g.evaluate("SS.scr")!='gfin':
        q=await g.evaluate("[SS.scr,SS.gm.g.fase,!!SS.gm.g.fin]")
        if q[2]: await g.wait_for_timeout(150); continue
        if q[0]=='gpasa': await g.click('[data-a=gver]'); await g.evaluate("TM({a:'puso',t:['pan','sol','mar'][Math.random()*3|0]})")
        elif q[1]=='listos': await g.evaluate("TM({a:'ver'})")
        elif q[1]=='muestra': await g.evaluate("TM({a:'seguir'})")
        await g.wait_for_timeout(90)
      await g.wait_for_timeout(200); await foto(g,t+'_7final',False); await g.evaluate("scrollTo(0,9999)"); await foto(g,t+'_7finalb',False); s=await txt(g,'#app'); ok(t+': final completo','La más popular' in s and 'undefined' not in s and 'NaN' not in s and ('Ganó' in s or 'Ganan' in s),s[:300])
    # en una tableta todo va al centro
    CEN="[...document.querySelectorAll('.jg>:not(.kpanel),.kpanel>*')].map(e=>{const r=e.getBoundingClientRect();return [e.className||e.tagName,Math.round(r.left+r.width/2-innerWidth/2)]}).filter(q=>Math.abs(q[1])>2)"
    for w,h in((768,1024),(1180,820)):
      g=await cel(w,h,6); await g.evaluate("AA.popular();AA.gstart();AA.gver()"); await g.wait_for_timeout(200); d=await g.evaluate(CEN); ok(f'{w}: la pregunta va al centro',not d,d)
      for t in ['pan','panes','sol','luna','sol','pan']: await g.evaluate("t=>{if(SS.scr==='gpasa')AA.gver();TM({a:'puso',t})}",t); await g.wait_for_timeout(120)
      await g.evaluate("TM({a:'ver'})"); await g.wait_for_timeout(300); d=await g.evaluate(CEN); ok(f'{w}: las respuestas van al centro',not d,d); await foto(g,f'{w}_ancho')
    # las preguntas no se repiten entre partidas
    g=await cel(n=3); vistas=[]
    for z in range(6): await g.evaluate("AA.popular();AA.gstart()"); vistas+=await g.evaluate("SS.gm.g.mazo")
    ok('48 preguntas seguidas, ninguna repetida',len(set(vistas))==48,len(set(vistas)))
    # recargar a media pregunta
    await g.click('[data-a=gver]'); await pon(g,'pan'); await g.reload(); await g.wait_for_timeout(500); ok('al reabrir sigue: le toca al siguiente',await g.evaluate("SS.scr")=='gpasa' and await g.evaluate("Object.keys(SS.gm.g.r).length")==1)
    # ---- sala
    N=['Nico','Valentina','Ramiro','Eva']; TAM=[(393,820),(360,640),(320,568),(412,915)]; G=[]
    for i,nm in enumerate(N):
      g=await cel(*TAM[i],n=0,sala=True,mov='no-preference' if i==0 else 'reduce')
      if i==0: await g.click('.gamecard[data-a=popular]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await foto(g,'s0_crear',False); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
      else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
      G.append(g)
    A=G[0]; await A.wait_for_function("RS.d.jug.length===4"); await foto(A,'s1_espera',False); await A.click('[data-a=rgo]'); [await g.wait_for_function("RS.d.fase==='juego'") for g in G]; await A.wait_for_timeout(900); await foto(A,'s2_escribe'); await foto(G[2],'s2_escribe320')
    q=[await txt(g,'.ppq p') for g in G]; ok('todos ven la misma pregunta',len(set(q))==1,q)
    await G[1].fill('#rgu','a medio escri'); await pon(A,'refri'); await A.wait_for_timeout(300); ok('lo que otro escribe no borra lo mío',await G[1].input_value('#rgu')=='a medio escri'); ok('la mía se ve, y las de los demás no','Refri' in await txt(A,'.ppm') and 'efri' not in await txt(G[1],'#app')); await foto(A,'s3_mia'); await A.click('[data-a=pcam]'); ok('cambiar trae mi palabra',await A.input_value('#rgu')=='refri'); await pon(A,'nevera'); await A.wait_for_timeout(200); ok('quedó la nueva','Nevera' in await txt(A,'.ppm'))
    await pon(G[1],'refrigerador'); await pon(G[2],'heladera'); 
    # el servidor se reinicia a media pregunta
    S.kill(); await A.wait_for_function("RS.st!=='on'"); S=srv(); [await g.wait_for_function("RS.st==='on'&&RS.d.jug.filter(q=>q.on).length===4",timeout=20000) for g in G]; ok('tras un reinicio sigue la misma pregunta',await A.evaluate("RS.d.b.ya.length")==3)
    await G[3].click('[data-a=ppaso]'); im=[]
    for i in range(9): await A.screenshot(path=f'/tmp/pa{i}.png')
    [await g.wait_for_function("RS.d.b.fase==='muestra'") for g in G]; await A.wait_for_timeout(1500); await foto(A,'s4_muestra'); await foto(G[2],'s4_muestra320'); ok('nevera y refrigerador se juntaron solas',await A.evaluate("RS.d.b.gr[0].ids.length")==2 and 'Sin respuesta' in await txt(A,'.pps'))
    await G[1].click('[data-a=pjun]'); await G[1].wait_for_timeout(200); await G[1].click('.ppj button >> nth=0'); await G[1].click('.ppj button >> nth=1'); await G[1].click('[data-a=pjok]'); [await g.wait_for_function("RS.d.b.fase==='voto'") for g in G]; await A.wait_for_timeout(300); await foto(A,'s5_voto'); await foto(G[2],'s5_voto320'); ok('quien propuso ya votó',await G[1].evaluate("RS.d.b.vo.yo")==1 and await A.evaluate("RS.d.b.vo.yo")is None)
    for g in(A,G[2],G[3]): await g.click('.jr2 .btn >> nth=0')
    [await g.wait_for_function("RS.d.b.fase==='muestra'") for g in G]; ok('la mayoría dijo que sí: se juntan',await A.evaluate("RS.d.b.gr.length")==1 and await A.evaluate("RS.d.b.pt[RS.d.yo]")==2); await A.wait_for_timeout(300); await foto(A,'s6_junto')
    for i,g in enumerate(G):
      await g.click('.jr2 .btn >> nth=1')
      if i==1: await A.wait_for_timeout(150); await foto(A,'s7_listos')
    [await g.wait_for_function("RS.d.b.k===2&&RS.d.b.fase==='escribe'") for g in G]; ok('cuando todos tocan Siguiente, sale otra pregunta',True)
    # empate en la votación: no se juntan
    for g,t in zip(G,['pan','sol','mar','luna']): await g.evaluate("t=>TM({a:'puso',t})",t)
    await A.wait_for_function("RS.d.b.fase==='muestra'"); ok('si nadie coincide lo dice','¡Nadie coincidió!' in await txt(A,'.ppe')); await foto(A,'s8_nadie'); await A.evaluate("TM({a:'juntar',x:RS.d.b.gr[0].k,y:RS.d.b.gr[1].k})"); await G[3].wait_for_function("RS.d.b.fase==='voto'"); await G[1].evaluate("TM({a:'voto',s:1})"); await G[2].evaluate("TM({a:'voto',s:0})"); await G[3].evaluate("TM({a:'voto',s:0})"); await A.wait_for_function("RS.d.b.fase==='muestra'"); ok('el empate es no',await A.evaluate("RS.d.b.gr.length")==4)
    # hasta el final
    for z in range(400):
      d=await A.evaluate("[RS.d.fase,RS.d.b&&RS.d.b.fase]")
      if d[0]=='fin': break
      if d[0]=='juego':
        for g in G: await g.evaluate("()=>{const b=RS.d.b;if(!b||RS.d.fase!=='juego')return;if(b.fase==='escribe'&&b.mia==null)TM({a:'puso',t:['pan','sol'][Math.random()*2|0]});else if(b.fase==='muestra'&&!b.li.includes(RS.d.yo))TM({a:'listo'})}")
      await A.wait_for_timeout(60)
    [await g.wait_for_function("RS.d.fase==='fin'") for g in G]; await A.wait_for_timeout(900); await foto(A,'s9_fin',False); s=await txt(A,'#app'); ok('final de la sala','La más popular' in s and 'undefined' not in s,s[:200]); s=await A.evaluate('[...new Set(__s)]'); ok('suena en cada momento',{'hoja','guarda','corcho','redoble','tachan','grillos','sello','nop'}<=set(s),s)
    # alguien se va a media pregunta: votan y siguen
    await A.click('[data-a=rgo]'); [await g.wait_for_function("RS.d.fase==='juego'") for g in G]; await G[3].click('[data-a=rexit]'); await G[3].click('[data-a=rbye]'); await A.wait_for_function("!!RS.d.consulta"); [await g.click('[data-a=rsig][data-v="1"]') for g in G[:3]]; await A.wait_for_function("!RS.d.consulta&&RS.d.fase==='juego'"); ok('se va uno, votan y sigue con tres',await A.evaluate("RS.d.b.orden.length")==3)
    await b.close()
  finally: S.kill(); W.kill()
  ok('sin errores de la app',not er,list(dict.fromkeys(er))[:5]); print('MAL',mal); sys.exit(bool(mal))
asyncio.run(main())
