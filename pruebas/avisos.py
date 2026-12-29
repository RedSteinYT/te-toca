# La notificación del reto del día, de punta a punta en un Chrome: el interruptor, lo que se le manda al servidor (simulado) y lo que muestra sw.js en cada caso
import asyncio,subprocess,json,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/avisos_'; U='http://localhost:8194/'
HOY="(()=>{const d=new Date();return [Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`]})()"
# El buzón de verdad lo da Google: aquí se simula, lo demás es lo real
FALSO="""{const k='buzon.falso',mk=()=>{const v=localStorage[k];return v?{endpoint:v,options:{},toJSON:()=>({endpoint:v,keys:{p256dh:'x',auth:'y'}}),unsubscribe:async()=>{delete localStorage[k];return true}}:null};
PushManager.prototype.getSubscription=async()=>mk();PushManager.prototype.subscribe=async o=>{if(!o.userVisibleOnly||o.applicationServerKey.length!==65)throw new Error('clave');localStorage[k]='https://fcm.googleapis.com/fcm/send/'+Math.random().toString(36).slice(2);return mk()}}"""
CLAVE='BCamsW_DOcXosaFPmTC8nNsZ3JW2xQEXRpvy1w2lYcWIIoJKX7gpKn3Iva_ZzLvZjCpAcnlEqpqCgAyOfvjMi1c'
async def main():
  subprocess.run(['python3','construir.py','https://te-toca-salas.onrender.com','https://redsteinyt.github.io/te-toca/','/tmp/web94'],check=True,stdout=-3)
  W=subprocess.Popen(['python3','-m','http.server','8194','-d','/tmp/web94'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); serv={'n':200,'l':[]}
    async def cel(permiso=True,est=None,q=''):
      c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion='reduce',locale='es-PE',timezone_id='America/Lima')
      if permiso: await c.grant_permissions(['notifications'],origin=U)
      await c.add_init_script(FALSO+('' if permiso else ";Object.defineProperty(Notification,'permission',{get:()=>'denied'})"))
      async def sv(r):
        H={'access-control-allow-origin':'*','access-control-allow-headers':'content-type'}
        if serv['n']==0: return await r.abort()
        if r.request.method=='OPTIONS': return await r.fulfill(status=204,headers=H)
        if r.request.method=='POST': serv['l'].append((r.request.url.split('/')[-1],json.loads(r.request.post_data)))
        n=serv['n']; cola=serv.get('cola') or []; x={'ok':1}
        if r.request.method=='POST' and cola: n,x=cola.pop(0)
        await r.fulfill(status=n,headers=H,json={'k':CLAVE} if r.request.url.endswith('clave') else x)
      await c.route('https://te-toca-avisos.netlify.app/**',sv); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.set_default_timeout(6000)
      await g.goto(U+'config.js'); n,k=await g.evaluate(HOY); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",est(n,k) if est else {'nid':1}); await g.goto(U+q); await g.wait_for_function("navigator.serviceWorker.controller",timeout=30000); await g.wait_for_timeout(500); return c,g,n,k
    st=lambda g:g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    toast=lambda g:g.evaluate("[...document.querySelectorAll('#toast,.toast')].map(e=>e.textContent).join(' ')")
    async def ajustes(g): # los interruptores viven en la campana del inicio
      await g.evaluate("(()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.scr='home';addEventListener('pagehide',()=>localStorage['tetoca.v1']=JSON.stringify(o));location.href='/'})()"); await g.wait_for_timeout(1200); await g.evaluate("document.querySelector('.htp .rcm').click()"); await g.wait_for_timeout(500)
    async def empuja(c,g,t='reto'):
      w=c.service_workers[0]; await w.evaluate("async()=>{for(const n of await registration.getNotifications())n.close()}"); d=await c.new_cdp_session(g); reg=[]; d.on('ServiceWorker.workerRegistrationUpdated',lambda e:reg.extend(e['registrations'])); await d.send('ServiceWorker.enable'); await g.wait_for_timeout(300)
      await d.send('ServiceWorker.deliverPushMessage',{'origin':U,'registrationId':reg[0]['registrationId'],'data':json.dumps({'t':t})}); await g.wait_for_timeout(700)
      return await w.evaluate("async()=>(await registration.getNotifications()).map(n=>({t:n.title,b:n.body,r:n.renotify,i:n.icon,g:n.image,p:n.badge,a:(n.actions||[]).map(x=>x.title),s:n.silent,d:n.data}))")
    toca=lambda c,a='':c.service_workers[0].evaluate("async a=>{const n=(await registration.getNotifications())[0];self.dispatchEvent(new NotificationEvent('notificationclick',{notification:n,action:a}))}",a)
    R=lambda r,ult:{'n':r,'ok':r,'per':0,'racha':r,'max':r,'ult':ult}
    # el interruptor
    c,g,n,k=await cel(est=lambda n,k:{'nid':1,'est':{'escalera':R(5,n-1),'seis':R(31,n-1)}}); s0=await st(g); print('claves del estado:',[x for x in s0 if x not in('nid',)][:20])
    await ajustes(g); await g.locator('[data-a=lavisa]').first.scroll_into_view_if_needed(); await g.screenshot(path=O+'ajustes.png')
    ok('apagadas al empezar, sin pedir nada',not serv['l'] and await g.get_attribute('[data-a=lavisa][data-v=false]','aria-pressed')=='true')
    await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(900); l=serv['l']; ok('encender: anota el celular y pide el saludo',len(l)==1 and l[0][0]=='anota' and l[0][1].get('hola') is True and l[0][1]['hecho'] is False and l[0][1]['z']=='America/Lima',l); ok('nada personal en lo que viaja',set(l[0][1])=={'s','z','hecho','hola','a'} and l[0][1]['a']==[19,22],l[0][1].keys())
    ok('el botón queda en Sí',await g.get_attribute('[data-a=lavisa][data-v=true]','aria-pressed')=='true'); ok('lo confirma',"7 p. m." in await toast(g),await toast(g)); await g.screenshot(path=O+'encendida.png')
    await g.reload(); await g.wait_for_timeout(900); ok('abrir otra vez el mismo día no repite el envío',len(serv['l'])==1,serv['l'])
    # lo que muestra sw.js
    N=await empuja(c,g,'hola'); ok('saludo',len(N)==1 and 'avisar' in N[0]['t'],N); print('   ',N)
    N=await empuja(c,g); ok('faltan los dos: gana la racha más larga con su dibujo',len(N)==1 and '31' in N[0]['t'] and N[0]['g'].endswith('seis-5.jpg') is False or 'seis-4' in N[0]['g'],N); print('   ',N)
    for u in (N[0]['i'],N[0]['g'],N[0]['p']): ok('existe '+u.split('/')[-1],(await g.request.get(u)).ok)
    await toca(c); await g.wait_for_timeout(1200); ok('tocarla con la app abierta va al reto',(await st(g))['scr']=='gmesa' and (await st(g))['gm']['j']=='seis',(await st(g))['scr']); await g.screenshot(path=O+'reto.png')
    N=await empuja(c,g); await toca(c,'no'); await g.wait_for_timeout(500); N=await empuja(c,g); ok('"Hoy no": si llega otra, ya no insiste',N[0]['a']==[] and N[0]['s'],N)
    await g.goto(U); await g.wait_for_timeout(900); ok('"Hoy no" también vale para la ventana al abrir',(await st(g))['set'].get('recno')==k,(await st(g))['set'])
    # la campana de la ventana
    await g.evaluate("(()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.scr='home';delete o.set.recno;addEventListener('pagehide',()=>localStorage['tetoca.v1']=JSON.stringify(o));caches.delete('tt-aviso');sessionStorage.clear();location.href='/?reto'})()"); await g.wait_for_timeout(2000); ok('la campana de la ventana muestra que están encendidas',await g.get_attribute('#sheet .rcm','aria-pressed')=='true'); await g.screenshot(path=O+'campana.png')
    # apagar
    await ajustes(g); await g.click('[data-a=lavisa][data-v=false]'); await g.wait_for_timeout(700); ok('apagar: el servidor borra el celular',serv['l'][-1][0]=='borra' and not await g.evaluate("localStorage['buzon.falso']"),serv['l'][-1]); ok('queda en No',await g.get_attribute('[data-a=lavisa][data-v=false]','aria-pressed')=='true')
    # un buzón que nace muerto
    serv['l'].clear(); serv['cola']=[(410,{'e':'buzon'}),(200,{'ok':1,'hola':1})]; await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(1200); l=serv['l']; ok('el primer buzón no sirve: pide otro solo, sin tocar nada más',len(l)==2 and l[0][1]['s']['endpoint']!=l[1][1]['s']['endpoint'] and l[1][1].get('hola') and (await st(g))['set'].get('avisa') and 'Listo' in await toast(g),(l,await toast(g)))
    # el buzón murió después: al abrir otro día, el servidor lo avisa y la app pide uno nuevo
    serv['l'].clear(); serv['cola']=[(200,{'otra':1}),(200,{'ok':1})]; v=await g.evaluate("localStorage['buzon.falso']"); await g.evaluate("(()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.avi.f='ayer';addEventListener('pagehide',()=>localStorage['tetoca.v1']=JSON.stringify(o));location.href='/'})()"); await g.wait_for_timeout(1800); l=serv['l']; ok('si el buzón murió, se renueva al abrir la app',len(l)==2 and l[0][1].get('ya') is True and l[0][1]['s']['endpoint']==v and l[1][1]['s']['endpoint']!=v and not l[1][1].get('ya') and not l[1][1].get('hola'),l)
    await g.reload(); await g.wait_for_timeout(900); ok('y ya no repite',len(serv['l'])==2,serv['l'])
    await ajustes(g); serv['cola']=[(200,{'ok':1}),(410,{}),(410,{})]; await g.click('[data-a=lavisa][data-v=false]'); await g.wait_for_timeout(700); await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(1200); ok('si tampoco sirve el segundo, lo explica y queda apagada',not (await st(g))['set'].get('avisa') and 'Prueba' in await toast(g),await toast(g)); serv['cola']=[]
    # sin internet y con el servidor caído
    serv['n']=0; await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(900); ok('servidor sin respuesta: lo explica y queda apagado',not (await st(g))['set'].get('avisa') and 'Prueba' in await toast(g),await toast(g)); serv['n']=503; await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(900); ok('servidor lleno: lo explica',not (await st(g))['set'].get('avisa') and 'Prueba' in await toast(g),await toast(g)); serv['n']=200
    await c.set_offline(True); await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(500); ok('sin internet: lo explica','internet' in await toast(g),await toast(g)); await c.close()
    # sin permiso
    c,g,n,k=await cel(permiso=False); await ajustes(g); await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(700); ok('bloqueadas por el celular: enseña cómo permitirlas',await g.evaluate("document.querySelector('#sheet').dataset.k")=='avno',await toast(g)); await g.screenshot(path=O+'bloqueadas.png'); await c.close()
    # los avisos del día, de uno a cinco, con el reloj del celular en cada hora
    D={'nid':1,'set':{'avisa':True}}
    for hs,horas,r in(([9,13,18,22],[(9,'¡Te toca!','Buenos días'),(13,'¡Oye! Se te olvidó','hace 4 horas'),(18,'¿Sigues ahí?','Te guardé tu lugar'),(22,'Antes de dormir','Quedan 2 horas')],12),([6,10,14,18,22],[(6,'¡Te toca!','Buenos días'),(10,'¡Oye! Se te olvidó','hace 4 horas'),(14,'¿Sigues ahí?','Te guardé tu lugar'),(18,'Se va el día','Quedan 6 horas'),(22,'Antes de dormir','Quedan 2 horas')],0),([15,18,22],[(15,'¡Te toca!',''),(18,'¡Oye! Se te olvidó','hace 3 horas'),(22,'Antes de dormir','Quedan 2 horas')],365),([19,22],[(19,'¡Te toca!',''),(22,'Antes de dormir','Quedan 2 horas')],0),([23],[(23,'¡Te toca!','')],40),([12,17,22],[(17,'¡Te toca!',''),(22,'Antes de dormir','')],3)):
      c,g,n,k=await cel(est=lambda n,k:{**D,'set':{'avisa':True,'avh':hs[0]},'est':{'seis':R(r,n-1)}}); w=c.service_workers[0]; await g.wait_for_timeout(300)
      for h,t,x in horas:
        await w.evaluate("h=>{self.__h||(self.__h=Date.prototype.getHours);Date.prototype.getHours=()=>h}",h); N=await empuja(c,g); ok(f'eligió las {hs[0]}: a las {h} dice lo suyo',N[0]['t'].startswith(t) and x in N[0]['b'] and 'NaN' not in N[0]['b'] and 'undefined' not in N[0]['b'] and (r<2 or str(r) in N[0]['t']),N); print('   ',h,'|',N[0]['t'],'|',N[0]['b'])
      await c.close()
    # una sola notificación, falten los retos que falten; y si llega otra, reemplaza a la que estaba
    ini=await cel(est=lambda n,k:{**D,'est':{'seis':R(8,n-1)}}); c,g,n,k=ini; w=c.service_workers[0]; X=['Ajedrez','Impostor','Bingo','Damas']
    async def llegan(veces):
      await empuja(c,g); d=await c.new_cdp_session(g); reg=[]; d.on('ServiceWorker.workerRegistrationUpdated',lambda e:reg.extend(e['registrations'])); await d.send('ServiceWorker.enable'); await g.wait_for_timeout(300)
      for _ in range(veces-1): await d.send('ServiceWorker.deliverPushMessage',{'origin':U,'registrationId':reg[0]['registrationId'],'data':json.dumps({'t':'reto'})}); await g.wait_for_timeout(500)
      return await w.evaluate("async()=>(await registration.getNotifications()).map(n=>({t:n.title,b:n.body}))")
    for m in range(5):
      if m: await w.evaluate("async([j,x])=>{JUEGO[j]=x;DICE[j]=DICE.seis;const c=await caches.open('tt-aviso'),q=await(await c.match('racha')).json();q.j[j]={r:0,u:0,h:false};await c.put('racha',new Response(JSON.stringify(q)))}",[X[m-1].lower(),X[m-1]])
      L=await llegan(3); tx=L[0]['b'] if L else ''; esp=['También te falta Escalera.','También te faltan Escalera y Ajedrez.','También te faltan otros 3 retos.','También te faltan otros 4 retos.','También te faltan otros 5 retos.'][m]; ok(f'faltan {m+2} retos y llegan 3 avisos seguidos: queda una sola notificación, y los cuenta todos',len(L)==1 and '8' in L[0]['t'] and tx.endswith(esp),L); print('   ',m+2,'|',L[0]['t'],'|',tx)
    await c.close()
    # un juego nuevo no se nombra hasta que esa persona lo juega; con racha, es uno más
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(4,n-1)}}); N=await empuja(c,g); ok('a quien nunca jugó Sudoku no se le nombra','Sudoku' not in N[0]['t']+N[0]['b'] and 'Seis intentos' in N[0]['b'],N); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(4,n-1),'sudoku':R(15,n-1)}}); N=await empuja(c,g); ok('con la racha más larga en Sudoku, habla Sudoku con su dibujo','15' in N[0]['t'] and N[0]['g'].endswith('sudoku-3.jpg') and 'Escalera' in N[0]['b'],N); print('   ',N[0]['t'],'|',N[0]['b']); await toca(c); await g.wait_for_timeout(1200); ok('y al tocarla abre el Sudoku de hoy',(await st(g))['scr']=='gmesa' and (await st(g))['gm']['j']=='sudoku'); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(4,n-1),'seis':R(8,n-1),'sudoku':R(15,n-1),'sopa':R(31,n-1)}}); N=await empuja(c,g); ok('con los cuatro en racha, una sola notificación: la más larga, con su dibujo, y cuenta las otras tres',len(N)==1 and '31' in N[0]['t'] and N[0]['g'].endswith('sopa-4.jpg') and N[0]['b'].endswith('También te faltan otros 3 retos.'),N); print('   ',N[0]['t'],'|',N[0]['b']); await toca(c); await g.wait_for_timeout(1200); ok('y al tocarla abre la Sopa de hoy',(await st(g))['scr']=='gmesa' and (await st(g))['gm']['j']=='sopa'); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(4,n-1),'sudoku':R(15,n-1)}}); N=await empuja(c,g); ok('a quien nunca jugó Sopa de letras no se le nombra','Sopa' not in N[0]['t']+N[0]['b'],N); await c.close()
    # un celular que guardó su resumen antes de que existiera Sudoku
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'seis':R(8,n-1)}}); await c.service_workers[0].evaluate("async()=>{const c=await caches.open('tt-aviso'),q=await(await c.match('racha')).json();delete q.j.sudoku;await c.put('racha',new Response(JSON.stringify(q)))}"); N=await empuja(c,g); ok('con un resumen de antes tampoco se nombra','Sudoku' not in N[0]['t']+N[0]['b'] and '8' in N[0]['t'],N); await c.close()
    # cumple el que nombra la notificación y aún falta otro: la que quedó arriba ya no dice algo falso
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'seis':R(8,n-1)}}); w=c.service_workers[0]; cu=lambda:w.evaluate("async()=>(await registration.getNotifications()).length"); await empuja(c,g); await g.reload(); await g.wait_for_timeout(900); ok('abrir la app sin cumplir nada: la notificación sigue',await cu()==1)
    await g.evaluate("([n,k])=>{const o=JSON.parse(localStorage['tetoca.v1']);o.est.seis={...o.est.seis,racha:9,ult:n};o.dia={seis:{k,g:{fin:1,j:{uyo:{ok:true,l:[]}}}}};addEventListener('pagehide',()=>localStorage['tetoca.v1']=JSON.stringify(o));location.reload()}",[n,k]); await g.wait_for_timeout(1300); ok('cumplió ese reto: se quita, aunque falte otro',await cu()==0); N=await empuja(c,g); ok('y la siguiente habla del que falta','Escalera' in N[0]['t']+N[0]['b']+N[0]['g'] or 'escalera' in N[0]['g'],N); ok('sin nombrar el que ya hizo','Seis' not in N[0]['t']+N[0]['b'],N); await c.close()
    # "Hoy no" en la notificación: el servidor se entera y ese día no manda más
    c,g,n,k=await cel(est=lambda n,k:{**D}); w=c.service_workers[0]; await empuja(c,g); await w.evaluate("()=>{self.__v=[];PushManager.prototype.getSubscription=async()=>({toJSON:()=>({endpoint:'https://fcm.googleapis.com/fcm/send/z',keys:{}})});self.fetch=async(u,o)=>{self.__v.push([u,o]);return new Response('{}')}}"); await toca(c,'no'); await g.wait_for_timeout(500); v=await w.evaluate("self.__v"); ok('"Hoy no" le pide al servidor callar por hoy',len(v)==1 and v[0][0].endswith('/anota') and json.loads(v[0][1]['body'])['hecho'] is True and json.loads(v[0][1]['body'])['z']=='America/Lima',v); await c.close()
    # de qué juegos: lo que no eligió no se nombra, no cuenta como pendiente y no viaja
    serv['l'].clear(); c,g,n,k=await cel(est=lambda n,k:{'nid':1,'est':{'escalera':R(5,n-1),'seis':R(31,n-1)}}); await g.click('.htp .rcm'); ok('empiezan todos elegidos y la muestra es de la racha más larga',await g.locator('.avj[aria-pressed=true]').count()==2 and await g.get_attribute('#sheet .avm','data-j')=='seis'); await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(900); v=len(serv['l'])
    await g.click('.avj[data-v=seis]'); await g.wait_for_timeout(1400); s=await st(g); ok('quitar uno se guarda, cambia la muestra y no viaja nada: el servidor ya sabe que falta un reto',s['set']['sin']==['seis'] and await g.get_attribute('#sheet .avm','data-j')=='escalera' and len(serv['l'])==v,(s['set'].get('sin'),serv['l'][v:])); await g.screenshot(path=O+'juegos.png')
    N=await empuja(c,g); ok('la notificación habla solo del elegido, aunque el otro tenga más racha','5 días' in N[0]['t'] and 'escalera-1' in N[0]['g'] and 'Seis' not in N[0]['t']+N[0]['b'] and '31' not in N[0]['t']+N[0]['b'],N); print('   ',N[0]['t'],'|',N[0]['b'])
    await g.evaluate("([n,k])=>{const o=JSON.parse(localStorage['tetoca.v1']);o.scr='home';o.est.escalera={...o.est.escalera,racha:6,ult:n};o.dia={escalera:{k,g:{fin:1,j:{uyo:{ok:true,mej:{n:5,l:[]},l:[]}}}}};addEventListener('pagehide',()=>localStorage['tetoca.v1']=JSON.stringify(o));location.href='/?reto'}",[n,k]); await g.wait_for_timeout(1800); ok('cumplió el único que eligió: el servidor ya no manda más hoy',serv['l'][-1][0]=='anota' and serv['l'][-1][1]['hecho'] is True,serv['l'][-1]); ok('ni la ventana le insiste con el otro',await g.evaluate("document.querySelector('#sheet').dataset.k")!='lrec'); N=await empuja(c,g); ok('y si llegara, dice que ya cumplió','cumplido' in N[0]['t'] and N[0]['s'],N)
    await g.click('.htp .rcm'); await g.click('.avj[data-v=seis]'); await g.wait_for_timeout(1400); ok('volver a elegir el que falta: hoy todavía le llega',serv['l'][-1][1]['hecho'] is False,serv['l'][-1]); N=await empuja(c,g); ok('y ahora sí lo nombra','31' in N[0]['t'],N); await g.click('.avj[data-v=seis]'); await g.click('.avj[data-v=escalera]'); await g.wait_for_timeout(1400); s=await st(g); ok('ninguno: el servidor olvida el celular, sin perder el permiso',serv['l'][-1][0]=='borra' and s['set']['avisa'] is True and not s.get('avi') and await g.evaluate("!!localStorage['buzon.falso']"),(serv['l'][-1],s.get('avi')))
    ok('la campana y los dos interruptores dicen que no',await g.get_attribute('.htp .rcm','aria-pressed')=='false' and await g.get_attribute('[data-a=lavisa][data-v=false]','aria-pressed')=='true' and await g.get_attribute('[data-a=lavabr][data-v=false]','aria-pressed')=='true'); N=await empuja(c,g); ok('si llegara una atrasada, no nombra a nadie ni apura',N[0]['t']=='Hoy descansas' and N[0]['s'] and N[0]['a']==[],N); v=len(serv['l']); await g.reload(); await g.wait_for_timeout(900); ok('abrir la app sin juegos elegidos no anota nada',len(serv['l'])==v,serv['l'][v:])
    await g.click('.htp .rcm'); await g.click('[data-a=lavisa][data-v=true]'); await g.wait_for_timeout(1600); ok('Sí los vuelve a elegir todos y lo anota, sin saludo repetido',await g.locator('.avj[aria-pressed=true]').count()==2 and serv['l'][-1][0]=='anota' and not serv['l'][-1][1].get('hola') and await g.get_attribute('.htp .rcm','aria-pressed')=='true',serv['l'][-1])
    # el mismo interruptor, dentro de cada juego
    await g.click('#sheet [data-a=close]'); await g.click('#app [data-a=escalera]'); await g.wait_for_timeout(400); t=await g.inner_text('[data-avc=como]'); ok('en sus ajustes dice cómo se lo recuerda','Al abrir Te Toca y con aviso a las 7' in t.replace('\xa0',' '),t); await g.click('[data-v="escalera-"]'); await g.wait_for_timeout(300); ok('No, desde el juego, es solo para ese juego',(await st(g))['set']['sin']==['escalera'] and await g.get_attribute('[data-v="escalera-"]','aria-pressed')=='true' and 'no te lo' in await g.inner_text('[data-avc=como]')); await g.click('.avl'); await g.wait_for_timeout(300); ok('y la campana dice lo mismo',await g.get_attribute('.avj[data-v=escalera]','aria-pressed')=='false' and await g.get_attribute('.avj[data-v=seis]','aria-pressed')=='true'); await g.click('.avj[data-v=escalera]'); await g.click('#sheet [data-a=close]'); ok('y al revés',await g.get_attribute('[data-v="escalera+"]','aria-pressed')=='true')
    # se va de la app justo después de tocar: el cambio no se pierde
    v=len(serv['l']); await g.click('[data-v="escalera-"]'); await g.click('.avl'); await g.click('.avj[data-v=seis]'); await g.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))"); await g.wait_for_timeout(350); ok('salir justo después de un cambio: el cambio viaja igual',serv['l'][-1][0]=='borra' and len(serv['l'])>v,serv['l'][v:]); await c.close()
    # un estado raro guardado no rompe nada
    c,g,n,k=await cel(est=lambda n,k:{'nid':1,'set':{'sin':'seis','avh':'9'}}); await g.click('.htp .rcm'); ok('un dato raro guardado cuenta como todos elegidos y a las 7',await g.locator('.avj[aria-pressed=true]').count()==2 and '7' in await g.inner_text('.avx strong')); await c.close()
    # textos y dibujos de cada etapa, y los casos del día
    D={'nid':1,'set':{'avisa':True}}
    for r in (0,1,2,3,7,14,30,60,100,365):
      c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(r,n-1)}}); N=await empuja(c,g); print('   ',r,'|',N[0]['t'],'|',N[0]['b'],'|',N[0]['g'].split('/')[-1]); et=sum(r>=x for x in (3,7,14,30,60,100,365)); ok(f'racha {r}',N[0]['g'].endswith(f'escalera-{et}.jpg'),N); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(40,n-3)}}); N=await empuja(c,g); ok('racha ya perdida: no la menciona','40' not in N[0]['t']+N[0]['b'],N); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D,'est':{'escalera':R(4,n),'seis':R(9,n)},'dia':{j:{'k':k,'g':{'fin':1,'j':{'uyo':{'ok':True,'mej':{'n':5,'l':[]},'l':[]}}}} for j in('escalera','seis')}}); N=await empuja(c,g); ok('ya cumplió los dos: no apura',N[0]['s'] and not N[0]['r'] and N[0]['a']==[] and 'cumplido' in N[0]['t'],N); await g.reload(); await g.wait_for_timeout(900); ok('al abrir con todo hecho, la notificación se quita sola',await c.service_workers[0].evaluate("async()=>(await registration.getNotifications()).length")==0); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D},q='?va=seis'); await g.wait_for_timeout(800); s=await st(g); ok('abrir desde la notificación va directo al reto',s['scr']=='gmesa' and s['gm']['j']=='seis' and 'va=' not in g.url,(s['scr'],g.url)); await c.close()
    c,g,n,k=await cel(est=lambda n,k:{**D}); await g.evaluate("document.querySelector('#app [data-a=ajedrez]').click()"); await g.wait_for_timeout(500); await g.click('[data-a=gstart]'); await g.wait_for_timeout(1500); s=await st(g); print('    pantalla:',s['scr']); N=await empuja(c,g); await toca(c); await g.wait_for_timeout(900); k2=await g.evaluate("document.querySelector('#sheet').dataset.k"); ok('con una partida a medias pregunta antes',k2=='avmed',(k2,s['scr'])); await g.screenshot(path=O+'a_medias.png')
    if k2=='avmed': await g.click('[data-a=lavdej]'); await g.wait_for_timeout(900); s=await st(g); ok('dejarla lleva al reto',s['scr']=='gmesa' and s['gm']['cfg'].get('dia'),s['scr'])
    await c.close(); await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
if __name__=="__main__": asyncio.run(main())
