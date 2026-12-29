# Poker contra la app: se juega entero, no toca nada de lo real (historial, cuentas, partida en curso) y entra en todos los tamaños
import asyncio,subprocess,sys,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
O='pruebas/fotos/pks_'
def js():
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.RS=RS;window.SS=S;window.AA=A;window.AAN=AN;window.SNDX=SND;window.__s=[];for(const k of["reparte","baraja","clac","ficha","fichas","desliza","caja","tachan","turno","baja","latido"]){const f=SND[k];SND[k]=(...z)=>{window.__s.push(k);return f(...z)}}const rurl =',1)
  j=open('app/juegos.js',encoding='utf-8').read().replace("function sigue() {","window.TM=x=>mover(x);window.SIG=()=>sigue(); function sigue() {",1); return a,j
SOBRA="(()=>{const o=[],W=innerWidth;for(const e of document.querySelectorAll('.jg *')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden'||e.closest('svg')&&e.tagName!=='svg')continue;if(r.right>W+1||r.left<-1)o.push(['fuera',e.className.baseVal||e.className||e.tagName]);if(/^(B|SPAN|EM|SMALL|BUTTON)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth)o.push(['cortado',e.tagName,e.textContent.slice(0,30)])}const p=document.querySelector('.kpanel');if(p){const t=p.getBoundingClientRect().top;for(const e of document.querySelectorAll('.ksl>div')){const r=e.getBoundingClientRect();if(r.bottom>t+1)o.push(['tapado',e.innerText])}if(p.scrollHeight>p.clientHeight+1)o.push(['panel con desplazamiento'])}return o})()"
REAL={'cfg':{'pozo':20,'sb':.2,'rounds':10,'casa':1,'order':[1,2,3],'deck':'cel'},'g':None,'undo':[],'pre':None,'picks':[],'sel':[],'direct':False,'paid':{},'past':[{'key':'g1','upd':1,'at':'2026-12-20T20:00:00.000Z','n':4,'nets':[{'id':1,'name':'Lola','c':0,'net':5},{'id':2,'name':'Nico','c':1,'net':-5}],'casa':1,'paid':{}}]}
async def main():
  a,ju=js(); W=subprocess.Popen(['python3','-m','http.server','8252','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.7); er=[]; mal=[]; U='http://localhost:8252/'
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def cel(w=393,h=820,n=0,mov='reduce',est=None,**c):
      x=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await x.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/config.js',lambda r:r.fulfill(body='',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=a,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto(U); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':9,'players':[{'id':i+1,'name':v,'on':i<n,'c':i} for i,v in enumerate(['Lola','Nico','Cristóbal','Eva','Ana'])],'scr':'home','set':{'gset':{'pks':{'riv':3,**c}}},**(est or {})}); await g.reload(); await g.wait_for_timeout(350); return g
    async def abre(g): await g.click('.gamecard[data-a=poker]'); await g.evaluate("SS.set.kmodo==='app'||AA.kmodo('app')"); await g.click('.foot [data-a=gstart]'); await g.wait_for_timeout(120)
    G=lambda g,x:g.evaluate('SS.gm.g.'+x); txt=lambda g,s:g.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' | ')",s)
    async def foto(g,k,mira=True):
      await g.wait_for_timeout(200); f=f'{O}{k}.png'; await g.screenshot(path=f); s=await g.evaluate(SOBRA) if mira else []; s and ok('entra bien: '+k,False,s[:6]); return f
    turno="SS.gm&&(SS.gm.g.turno==='uyo'||SS.gm.g.fase==='res')"
    async def toca(g): await g.wait_for_function(turno,timeout=40000); return await G(g,"fase")=='mano'
    async def hasta_res(g,v='call'):
      while await toca(g): await g.click(f'[data-a=kact][data-v={v}]' if v!='allin' else '[data-a=kallin]'); v=='allin' and await g.click('#sheet [data-a=kact]'); await g.wait_for_timeout(60)
    # 1. el inicio y los ajustes: sin nadie marcado ofrece jugar solo, con tres sigue como siempre
    g=await cel(); ok('sin nadie marcado, la ficha del Poker invita a jugar','Solo o en grupo' in await txt(g,'.gamecard.pok')); await g.click('.gamecard.pok'); ok('abre en Contra la app',await g.get_attribute('[data-a=kmodo][data-v=app]','aria-pressed')=='true' and await g.locator('[data-a=gstart]').count()==1 and await g.locator('[data-a=kstart]').count()==0); await foto(g,'1_ajustes')
    await g.click('[data-a=kmodo][data-v=real]'); ok('Entre nosotros está completo: cartas, La Casa, montos y rondas',await g.locator('[data-a=kdeck]').count()==2 and 'La Casa' in await txt(g,'h2') and await g.locator('[data-a=kstart]').count()==1 and 'S/' in await txt(g,'.opts'))
    g=await cel(n=3); await g.click('.gamecard.pok'); ok('con 3 marcados abre como siempre, Entre nosotros',await g.get_attribute('[data-a=kmodo][data-v=real]','aria-pressed')=='true' and await g.locator('[data-a=kstart]').count()==1); await g.click('[data-a=modo][data-v=sala]'); ok('en Varios celulares no aparece Contra la app',await g.locator('[data-a=kmodo]').count()==0); await g.click('[data-a=modo][data-v=cel]') if await g.locator('[data-a=modo][data-v=cel]').count() else await g.locator('[data-a=modo]').first.click()
    # 2. no toca nada de lo real: historial, cuentas por pagar, montos elegidos y pagos
    g=await cel(n=3,est={'pk':REAL}); await g.click('.gamecard.pok'); antes=await g.evaluate("JSON.stringify(SS.pk)"); await g.evaluate("AA.home()"); await g.wait_for_timeout(200); await abre(g)
    for r in range(3):
      await hasta_res(g,['call','allin','fold'][r])
      if r==0: await foto(g,'2_resultado',False)
      if r<2 and await G(g,'sale.uyo')is None: await g.click('.stick [data-a=gm]'); await g.wait_for_timeout(100)
      else: break
    ok('después de jugar, lo real está idéntico',await g.evaluate("JSON.stringify(SS.pk)")==antes); ok('no hay S/ en ninguna parte','S/' not in await txt(g,'#app')); await g.click('[data-a=gquit]'); ok('al salir avisa','Se pierde esta partida' in await txt(g,'#sheet') and 'historial' in await txt(g,'#sheet'),await txt(g,'#sheet')); await g.click('[data-a=gbye]'); ok('salir vuelve a los ajustes del Poker',await g.evaluate("SS.scr")=='ksetup' and await g.evaluate("SS.gm")is None)
    await g.click('[data-a=khist]'); await g.wait_for_timeout(200); ok('el historial sigue con su única partida, en soles',await g.evaluate("SS.pk.past.length")==1 and 'S/ 5' in await txt(g,'#app'),await txt(g,'#app'))
    # 3. con una partida real a medias: jugar no la borra
    g=await cel(n=3); await g.click('.gamecard.pok'); await g.click('[data-a=kstart]'); await g.wait_for_timeout(200); await g.evaluate("AA.home()"); m=await g.evaluate("JSON.stringify(SS.pk.g)"); ok('hay una partida real en curso','en curso' in await txt(g,'.gamecard.pok')); await g.click('.gamecard.pok'); ok('la retoma, como siempre',await g.evaluate("SS.scr") in('ktable','kpass') and await g.evaluate("JSON.stringify(SS.pk.g)")==m)
    # 4. recargar a media mano
    g=await cel(riv=2); await abre(g); await toca(g); m=await g.evaluate("[SS.gm.g.t.round&&SS.gm.g.t.round.cards.hole.uyo.join(),SS.gm.g.t.n,SS.gm.g.t.info.uyo.stack]"); await g.reload(); await g.wait_for_timeout(500); ok('al volver a abrir sigue en la misma mano',await g.evaluate("SS.scr")=='gmesa' and await g.evaluate("[SS.gm.g.t.round&&SS.gm.g.t.round.cards.hole.uyo.join(),SS.gm.g.t.n,SS.gm.g.t.info.uyo.stack]")==m); await hasta_res(g); ok('y la termina',await G(g,'fase')=='res')
    # 5. los botones: siempre los cuatro, fuera de turno solo avisan
    g=await cel(riv=5); await abre(g)
    for i in range(30):
      if await G(g,"turno") not in('uyo',None): break
      if await G(g,"turno")=='uyo': await g.click('[data-a=kact][data-v=call]')
      await g.wait_for_timeout(40)
    n0=await g.evaluate("SS.gm.g.t.round.p.uyo.fold"); await g.evaluate("clearTimeout(0)"); await g.click('[data-a=kact][data-v=fold]',force=True); await g.wait_for_timeout(60); ok('retirarse fuera de turno no hace nada y avisa',(await g.evaluate("SS.gm.g.t.round.p.uyo.fold"))==n0 and 'no es tu turno' in await txt(g,'#toast, .toast'),await txt(g,'#toast, .toast')); ok('siempre están los cuatro botones',await g.locator('.acts .btn').count()==4)
    # 6. subir: el monto escrito, con coma de miles, el mínimo y el máximo
    g=await cel(riv=1); await abre(g); await toca(g); await g.click('[data-a=kraise]'); await foto(g,'3_subir',False); await g.fill('#kamt','55'); await g.dispatch_event('#kamt','input'); ok('se puede escribir 55','55' in await txt(g,'#kput') or await g.input_value('#kamt')=='55',await txt(g,'#kput')); await g.fill('#kamt','1'); await g.click('[data-a=kdoraise]'); await g.wait_for_timeout(80); ok('por debajo del mínimo avisa sin soles','El mínimo es' in await txt(g,'#toast, .toast') and 'S/' not in await txt(g,'#toast, .toast'),await txt(g,'#toast, .toast'))
    await g.fill('#kamt','60'); await g.click('[data-a=kdoraise]'); await g.wait_for_timeout(60); ok('sube a 60',await g.evaluate("SS.gm.g.t.round?SS.gm.g.t.round.p.uyo.bet:.6")==.6 or await G(g,'fase')=='res',await g.evaluate("SS.gm.g.t.round.p.uyo.bet"))
    # 7. todos los tamaños y cantidades de rivales, con probabilidad a la vista
    for w,h in((320,568),(360,640),(393,820),(412,915),(768,1024)):
      for riv in(1,3,5):
        g=await cel(w,h,riv=riv,pro=1); await abre(g); await toca(g); await foto(g,f'4_{w}_{riv}'); ok(f'{w}x{h}, {riv} rivales: muestra la probabilidad','de cada 100' in await txt(g,'.kpr') or await G(g,'fase')=='res')
        if riv==5:
          if await G(g,'fase')=='mano': await g.click('[data-a=kact][data-v=fold]'); await g.wait_for_timeout(50)
          if await G(g,'fase')=='mano': await foto(g,f'5_{w}_fuera'); await g.click('.pksa'); await g.wait_for_timeout(100); ok(f'{w}: saltar lleva al resultado',await G(g,'fase')=='res')
          await foto(g,f'6_{w}_res',False)
    for w,h in((393,820),(360,640),(320,568)):
      for pro in(0,1):
        for z in range(6):
          g=await cel(w,h,riv=4,pro=pro); await abre(g)
          if not await toca(g): await g.context.close(); continue
          M="[document.querySelector('.kpanel'),document.querySelector('.felt')].map(e=>Math.round(e.getBoundingClientRect().top)).join()"; a1=await g.evaluate(M); await g.click('[data-a=kact][data-v=fold]'); await g.wait_for_timeout(30)
          if await G(g,'fase')!='mano': continue
          a2=await g.evaluate(M); ok(f'{w}, probabilidad {pro}: al retirarse la mesa no se mueve',a1==a2,(a1,a2)); await foto(g,f'c_{w}_{pro}'); break
    # 8. una partida con final, entera: se gana o se pierde y se puede jugar otra
    vis=set()
    for q in range(14):
      if vis>={'gana','pierde'}: break
      g=await cel(riv=1,niv=1); await abre(g)
      for r in range(60):
        await hasta_res(g,'allin'); s=await txt(g,'.stick .btn')
        if 'Repartir' not in s: break
        await g.click('.stick [data-a=gm]'); await g.wait_for_timeout(60)
      gano=await G(g,'sale.uyo') is None; k='gana' if gano else 'pierde'; await g.click('.stick [data-a=gm]'); await g.wait_for_function("SS.scr==='gfin'",timeout=6000)
      if k in vis: continue
      vis.add(k); await foto(g,f'7_final_{k}',False); t=await txt(g,'#app'); ok(f'final cuando la persona {k}',('¡Ganaste!' in t and 'todas las fichas' in t) if gano else ('Quedaste en el puesto 2 de 2' in t),t[:200]); ok('la tabla habla de fichas y rondas',('sin fichas en la ronda' in t) and 'S/' not in t and 'undefined' not in t and 'NaN' not in t,t); await g.click('[data-a=gstart]'); await g.wait_for_timeout(150); ok('Otra partida reparte de nuevo con 1,000',await g.evaluate("[SS.scr,Object.keys(SS.gm.g.sale).length,SS.gm.g.t.n].join()")=='gmesa,0,1')
    ok('se vieron los dos finales',vis=={'gana','pierde'},vis)
    # 9. sin final: quien se queda sin fichas recibe otras 1,000
    g=await cel(riv=1,fin=0); await abre(g); v=''
    for r in range(40):
      await hasta_res(g,'allin'); s=await txt(g,'.stick')
      if 'Recibir 1,000' in s or 'recibe otras 1,000' in s: v=s; await foto(g,'8_recibe',False); await g.click('.stick [data-a=gm]'); await g.wait_for_timeout(80); break
      await g.click('.stick [data-a=gm]'); await g.wait_for_timeout(60)
    ok('sin final, se recupera y sigue',v and await g.evaluate("SS.gm.g.orden.every(i=>SS.gm.g.t.info[i].stack+(SS.gm.g.t.round?SS.gm.g.t.round.p[i].bet:0)>=9.99)") and await G(g,'fin')is None,v)
    # 10. suben las ciegas y lo dice
    g=await cel(riv=2); await abre(g); await toca(g); await g.evaluate("SS.gm.g.t.n=6"); await hasta_res(g,'fold'); await g.wait_for_timeout(80); await g.click('.stick [data-a=gm]'); await g.wait_for_timeout(60); ok('en la ronda 7 suben las ciegas y lo anuncia','¡Suben las ciegas! 20 y 40' in await txt(g,'.uev') or 'ciegas 20 y 40' in await txt(g,'.vh'),await txt(g,'.uev, .vh'))
    # 11. ayuda y manos desde la mesa
    await g.evaluate("AA.ghow()"); await g.wait_for_timeout(200); ok('Cómo se juega explica el modo','Contra la app' in await txt(g,'#sheet') and 'nada va al historial' in await txt(g,'#sheet')); await g.click('#sheet [data-a=khands]'); await g.wait_for_timeout(300); ok('las manos se ven como cartas en fila',await g.evaluate("(()=>{const c=[...document.querySelectorAll('.hands li:first-child .pc')].map(e=>e.getBoundingClientRect());return c.length===5&&c.every(r=>Math.abs(r.top-c[0].top)<2)})()")); await foto(g,'9_manos',False)
    # 12. con animaciones: se oye y nada queda pegado
    g=await cel(riv=3,mov='no-preference'); await g.click('.gamecard.pok'); await g.click('.foot [data-a=gstart]'); F=[]
    for i in range(10): await g.screenshot(path='/tmp/x.png'); F.append(Image.open('/tmp/x.png').convert('RGB').resize((393,820)))
    await toca(g); await g.wait_for_timeout(600); F.append(Image.open(await foto(g,'b1')).convert('RGB').resize((393,820))); await hasta_res(g); await g.wait_for_timeout(1500); F.append(Image.open(await foto(g,'b2',False)).convert('RGB').resize((393,820)))
    k=Image.new('RGB',(6*403,2*830),'#777'); [k.paste(f,(i%6*403,i//6*830)) for i,f in enumerate(F)]; k.save(O+'b_anima.png'); s=await g.evaluate('[...new Set(__s)]'); ok('suena: reparte, fichas y caja',{'baraja','caja'}<=set(s) and ({'ficha','fichas'}&set(s)),s); ok('nada queda volando',await g.evaluate("AAN.queda()")<40 and await g.locator('.vuela, .fv').count()==0)
    # 13. si toco Atrás del celular o cierro la hoja a media mano, no se rompe
    g=await cel(riv=2); await abre(g); await g.evaluate("AA.gquit()"); await g.wait_for_timeout(1500); n1=await g.evaluate("SS.gm.g.ev.n"); await g.click('[data-a=gsigue]'); await toca(g); ok('Seguir jugando continúa la mano',await g.evaluate("SS.gm.g.ev.n")>=n1)
    await b.close()
  finally: W.kill()
  ok('sin errores de la app',not er,er[:4]); print('MAL',mal); sys.exit(bool(mal))
asyncio.run(main())
