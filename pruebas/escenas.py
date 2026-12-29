# Escenas armadas a mano, filmadas. uso: escenas.py nombre,nombre
import asyncio,subprocess,sys,io,base64
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
E={ # nombre: (juego, rivales, preparar, jugada, ms)
'naval_da':('naval',1,"G.fase='tiros';G.turno='uyo';const b=G.f.u0[0];window.X={a:'tiro',i:b.y*10+b.x}","TM(X)",900),
'naval_hunde':('naval',1,"G.fase='tiros';G.turno='uyo';const b=G.f.u0[4],h=b.h;G.ti.uyo=G.ti.uyo||[];G.ti.u0=[b.y*10+b.x];window.X={a:'tiro',i:(b.y+(h?0:1))*10+b.x+(h?1:0)}","TM(X)",1500),
'dados_res':('dados',3,"G.turno='uyo';G.ap={n:4,c:3,id:'u2'};G.fase='apuesta'","TM({a:'mentira'})",3000),
'bj_reparte':('bj',2,"","TM({a:'apuesta',n:50})",3600),
'ajedrez_come':('ajedrez',1,"G.turno='uyo';const b=G.s.b;b[27]=b[11];b[11]=null;b[36]=b[52];b[52]=null","TM({a:'mueve',f:36,h:27})",1100),
'ajedrez_caballo':('ajedrez',1,"G.turno='uyo'","TM({a:'mueve',f:62,h:45})",900),
'ajedrez_enroque':('ajedrez',1,"G.turno='uyo';const b=G.s.b;b[61]=b[62]=null","TM({a:'mueve',f:60,h:62})",900),
'ajedrez_mate':('ajedrez',1,"G.turno='uyo';const b=G.s.b;b[31]=b[59];b[59]=null;b[34]=b[61];b[61]=null","TM({a:'mueve',f:31,h:13})",2600),
'bj_pago':('bj',2,"G.r=1;G.turno=null;G.fase='pago'","AAN.queda()",400),
'cuatro_gana':('cuatro',1,"G.turno='uyo';const k=G.orden.indexOf('uyo');G.t[38]=G.t[39]=G.t[40]=k","TM({a:'cae',c:6})",1700),
'ludo_come':('ludo',1,"G.turno='uyo';G.dado=5;G.libre=true;G.f.uyo[0]=2;const kk=(G.k.uyo*13+7)-G.k.u0*13;G.f.u0[1]=(kk+52)%52","TM({a:'ficha',q:0})",1700),
'locos_ocho':('locos',3,"G.turno='uyo';G.man.uyo[0]='8d';G.pend=0","TM({a:'tirar',c:'8d',p:'h'})",1200),
'mis_ir':('misterio',3,"G.turno='uyo';G.fase='mueve';G.dado=[4,5];G.np=9;G.al=[-9,-8]","TM({a:'ir',p:-9})",1400),
'mis_dado':('misterio',3,"G.turno='uyo';G.fase='inicio'","TM({a:'tirar'})",1100),
'mis_trampa':('misterio',3,"G.turno='uyo';G.fase='inicio';G.pos[G.per.uyo]=-7","TM({a:'pasadizo',r:4})",1200),
'mis_pregunta':('misterio',3,"G.turno='uyo';G.fase='sugiere';G.pos[G.per.uyo]=-6","TM({a:'sugerir',s:'s4',arma:'a2'})",1800),
'mis_acusa':('misterio',3,"G.turno='uyo';G.fase='sugiere';G.pos[G.per.uyo]=-6","TM({a:'acusar',s:G2().sol.s,arma:G2().sol.a,l:G2().sol.l})",6200),
'bur_roba':('burra',3,"G.turno='uyo';G.esc={s:'d',lo:0,hi:3};const T='uyo';for(const i of G.orden)G.man[i]=G.man[i].filter(c=>c!='5d'&&c!='As'&&!['Ad','2d','3d','4d'].includes(c));G.man.u2=['As'];","AA.uroba('0')",4600),
'bur_robada':('burra',3,"G.turno='u0';G.esc={s:'d',lo:0,hi:3};for(const i of G.orden)G.man[i]=G.man[i].filter(c=>c!='5d'&&!['Ad','2d','3d','4d'].includes(c));","ROB()",1000),
'bur_fin':('burra',1,"G.turno='uyo';G.esc={s:'d',lo:0,hi:3};G.man={uyo:['5d'],u0:['As']};G.faltan=[];","AA.upone('5d')",6500)}
async def main(L):
  W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN;window.AA=A;window.DR=()=>keep();window.G2=()=>S.gm.g;window.ROB=()=>{const u=S.ug,n=u.g.ev.n;const i=u.g.man.uyo.findIndex(c=>c!=="As");const c=u.g.man.uyo;BU.robar(u.g,"u0",k=>k-1);RS.unue=1;usonido(uvista(),n);keep();RS.unue=0;console.log(JSON.stringify(u.g.ev))}; const rurl =',1); ju=open('app/juegos.js').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for nom in L:
      j,riv,pre,act,ms=E[nom]; c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=await c.new_page(); g.on('pageerror',lambda e:er.append(nom+' '+str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript'))
      await g.goto('http://localhost:8152'); await g.evaluate("([j,r])=>localStorage['tetoca.v1']=JSON.stringify({scr:'home',set:{gset:{[j]:{modo:'app',niv:1,riv:r}},umodo:'app',uriv:r}})",[j,riv]); await g.reload(); await g.wait_for_timeout(500)
      await g.locator(f'.gamecard[data-a={j}]').tap(); await g.wait_for_timeout(400); await g.locator('.foot .btn').tap(); await g.wait_for_timeout(200); await g.evaluate("AAN.queda()"); 
      if j!='burra' and pre: await g.evaluate("js=>{const G=SS.gm.g;eval(js);G.ev={n:G.ev.n+1,k:SS.gm.j==='locos'?'pasa':'x',id:'uyo'};DR()}",pre)
      if j=='burra': await g.evaluate("js=>{const G=SS.ug.g;eval(js);DR()}",pre)
      await g.wait_for_timeout(1700 if j!='bj' else 200)
      if j=='burra': await g.evaluate("js=>{const G=SS.ug.g;eval(js);DR()}",pre)
      d=await c.new_cdp_session(g); F=[]
      async def cuadro(e): F.append(e['data']); await d.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
      d.on('Page.screencastFrame',lambda e:asyncio.create_task(cuadro(e))); await d.send('Page.startScreencast',{'format':'jpeg','quality':70,'everyNthFrame':1}); await g.wait_for_timeout(60); await g.evaluate(act); await g.wait_for_timeout(ms); await d.send('Page.stopScreencast')
      I=[Image.open(io.BytesIO(base64.b64decode(x))) for x in F]; n=8; I=[I[round(q*(len(I)-1)/(n-1))] for q in range(n)] if len(I)>=n else I; w,h=I[0].size; H=Image.new('RGB',(int(w*.55+5)*len(I),int(h*.55)),'white')
      for q,i in enumerate(I): H.paste(i.resize((int(w*.55),int(h*.55))),(q*int(w*.55+5),0))
      H.save(f'/tmp/re_{nom}.png'); print(nom,len(F),'cuadros'); await c.close()
    print('errores',er); await b.close()
  W.kill()
asyncio.run(main(sys.argv[1].split(',') if len(sys.argv)>1 else list(E)))
