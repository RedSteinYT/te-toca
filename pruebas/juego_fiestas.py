# Todo juego se mira vestido de cada fiesta antes de publicarse. Recorre su tarjeta, su menú, la ayuda, la carga, la sala, la partida y el final
#   python3 pruebas/juego_fiestas.py bingo         mide lo que se puede medir y arma su lámina: pruebas/fotos/fiestas_bingo.png
#   python3 pruebas/juego_fiestas.py bingo vista   después de mirar la lámina con calma: lo anota en pruebas/fiestas_vistas.json
#   python3 pruebas/juego_fiestas.py todos         los que hay (por ejemplo, si se agrega o se cambia una fiesta)
# construir.py no arma la página mientras a un juego le falte alguna fiesta en esa lista.
# Lo que mide: que nada se mueva, que todo texto se lea sobre el color y el dibujo de la fiesta, que la tira no pise un título,
# que la tira se note sobre el color de su tarjeta, que ningún botón se pierda en el fondo y que no quede el verde de siempre. Lo demás (que se vea lindo) lo decide quien mira la lámina.
import asyncio,subprocess,sys,io,json,os,hashlib,glob,re
from PIL import Image,ImageChops,ImageDraw,ImageFont
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from festivos import MIDE,AZ
from vestidos import vestidos,VISTAS
N=['Lola','Nico','Dante','Rosa','Nino','Abuela Rosa','Diego','Carla']
def huella(): return hashlib.sha256(b''.join(open(f,'rb').read() for f in sorted(glob.glob('app/*.js')+['app/app.css']))).hexdigest()
# Cómo se juega cada uno hasta el final, tocando. Los que usan la base común (alta, en juegos.js y letras.js) no necesitan nada
H='@pasa'
FLUJO={'charadas':['[data-a=start]'],'impostor':['[data-a=istart]',H,H,H,H,H,H,'[data-a=ivote]','[data-a=ipick]'],'bomba':['[data-a=bstart]','[data-a=blight]','[data-a=bpass]'],
 'tabu':['[data-a=xstart]','[data-a=xgo]','[data-a=xans][data-v=ok]','[data-a=xans][data-v=mal]'],'probable':['[data-a=qstart]','[data-a=qgo]',5000,'[data-a=qsel]','[data-a=qhit]'],'trivia':['[data-a=vstart]','[data-a=vgo]','.vo button','[data-a=vnext]'],
 'lobo':['[data-a=lstart]'],'poker':['[data-a=kstart]','[data-a=kact][data-v=call]']+['[data-a=kact][data-v=fold]']*5,'bingo':['[data-a=nrol]:not([data-v=sala])','[data-a=nlob]','[data-a=ngo]','[data-a=nnext]'],'burra':['[data-a=ustart]']}
VERDE={'impostor':['final']} # aquí el verde dice quién ganó: los inocentes. No es un olvido
# Pantallas propias con el color de la fiesta a las que no se llega en dos toques
EXTRA={
 'tele':[('el viaje','const H="~##\';%vKjCg;c6^2V1O3H5A<<C8J5T6[8c;jAlHnOmVi^dd[gSi~##%/%>}$z$8}%b$x~##&N$x}\'6$8}\'\'%>~#$%b%gPP~#$&N%gPP~+$&)&0TO~##&,&8NTLTIRIPINJLKJNJ~##&K&8NTLTIRIPINJLKJNJ~##%/&+}$=%v~##%/&:}$=&I~##\'\'&+}\'s%v~##\'\'&:}\'s&I~&$%/\',}$z(7}\'6(7}\'\'\',",g=MO.tele.crear([1,2,3,4],{uno:true,s:90},n=>0,TELF.slice(0,14));for(let i=0;i<40&&g.fase!==\'revela\';i++){const d=g.turno;if(g.fase===\'dibuja\'&&!g.vi)MO.tele.mover(g,d,{a:\'abre\'});MO.tele.mover(g,d,{a:\'listo\',p:g.paso,v:g.paso%2?H:\'Un gato raro\'})}SS.gm={j:\'tele\',app:false,cfg:{},g,ve:1,nb:{}};for(let i=0;i<4;i++)MO.tele.mover(g,1,{a:\'pasa\'});SS.scr=\'gmesa\''),('quien decide','const H="~##\';%vKjCg;c6^2V1O3H5A<<C8J5T6[8c;jAlHnOmVi^dd[gSi~##%/%>}$z$8}%b$x~##&N$x}\'6$8}\'\'%>~#$%b%gPP~#$&N%gPP~+$&)&0TO~##&,&8NTLTIRIPINJLKJNJ~##&K&8NTLTIRIPINJLKJNJ~##%/&+}$=%v~##%/&:}$=&I~##\'\'&+}\'s%v~##\'\'&:}\'s&I~&$%/\',}$z(7}\'6(7}\'\'\',",g=MO.tele.crear([1,2,3,4],{uno:true,s:90},n=>0,TELF.slice(0,14));for(let i=0;i<40&&g.fase!==\'revela\';i++){const d=g.turno;if(g.fase===\'dibuja\'&&!g.vi)MO.tele.mover(g,d,{a:\'abre\'});MO.tele.mover(g,d,{a:\'listo\',p:g.paso,v:g.paso%2?H:\'Un gato raro\'})}SS.gm={j:\'tele\',app:false,cfg:{},g,ve:1,nb:{}};for(let i=0;i<5;i++)MO.tele.mover(g,1,{a:\'pasa\'});SS.scr=\'gmesa\''),('el sello','const H="~##\';%vKjCg;c6^2V1O3H5A<<C8J5T6[8c;jAlHnOmVi^dd[gSi~##%/%>}$z$8}%b$x~##&N$x}\'6$8}\'\'%>~#$%b%gPP~#$&N%gPP~+$&)&0TO~##&,&8NTLTIRIPINJLKJNJ~##&K&8NTLTIRIPINJLKJNJ~##%/&+}$=%v~##%/&:}$=&I~##\'\'&+}\'s%v~##\'\'&:}\'s&I~&$%/\',}$z(7}\'6(7}\'\'\',",g=MO.tele.crear([1,2,3,4],{uno:true,s:90},n=>0,TELF.slice(0,14));for(let i=0;i<40&&g.fase!==\'revela\';i++){const d=g.turno;if(g.fase===\'dibuja\'&&!g.vi)MO.tele.mover(g,d,{a:\'abre\'});MO.tele.mover(g,d,{a:\'listo\',p:g.paso,v:g.paso%2?H:\'Un gato raro\'})}SS.gm={j:\'tele\',app:false,cfg:{},g,ve:1,nb:{}};for(let i=0;i<5;i++)MO.tele.mover(g,1,{a:\'pasa\'});MO.tele.mover(g,1,{a:\'juzga\',v:2});SS.scr=\'gmesa\''),('final','const H="~##\';%vKjCg;c6^2V1O3H5A<<C8J5T6[8c;jAlHnOmVi^dd[gSi~##%/%>}$z$8}%b$x~##&N$x}\'6$8}\'\'%>~#$%b%gPP~#$&N%gPP~+$&)&0TO~##&,&8NTLTIRIPINJLKJNJ~##&K&8NTLTIRIPINJLKJNJ~##%/&+}$=%v~##%/&:}$=&I~##\'\'&+}\'s%v~##\'\'&:}\'s&I~&$%/\',}$z(7}\'6(7}\'\'\',",g=MO.tele.crear([1,2,3,4],{uno:true,s:90},n=>0,TELF.slice(0,14));for(let i=0;i<40&&g.fase!==\'revela\';i++){const d=g.turno;if(g.fase===\'dibuja\'&&!g.vi)MO.tele.mover(g,d,{a:\'abre\'});MO.tele.mover(g,d,{a:\'listo\',p:g.paso,v:g.paso%2?H:\'Un gato raro\'})}SS.gm={j:\'tele\',app:false,cfg:{},g,ve:1,nb:{}};while(!g.fin)MO.tele.mover(g,1,MO.tele.juzga(g)?{a:\'juzga\',v:1}:{a:\'pasa\'});SS.gm.fin=1;SS.scr=\'gfin\'')],
 'charadas':[('fin del turno',"SS.game={turns:[{t:0,p:1,words:[{w:'Perro',s:'ok'},{w:'Gato',s:'paso'}]},{t:1,p:2,words:[]}],i:0};SS.scr='result'"),('final',"SS.game={turns:[{t:0,p:1,words:[{w:'Perro',s:'ok'},{w:'Gato',s:'ok'}]},{t:1,p:2,words:[{w:'Sol',s:'ok'}]}]};SS.scr='final'")],
 'impostor':[('final',"SS.ig={ord:[1,2,3,4],imp:[2],out:[2],win:'inocentes',w:'Perro',c:'animales',bg:'#FFC531'};SS.scr='iresult'")],
 'bomba':[('final',"SS.bg={order:[1,2,3,4],max:3,lives:{1:2,2:0,3:0,4:0},out:[4,3,2],fell:{2:9,3:7,4:6},n:9};SS.scr='bend'")],
 'tabu':[('fin del turno',"SS.scr='xresult'"),('final',"SS.scr='xfinal'")],
 'probable':[('títulos',"SS.scr='qend'")],
 'trivia':[('final',"SS.scr='vend'"),('en pausa',"SS.vg.solo=true;SS.vg.parts=SS.vg.parts.slice(0,1);SS.scr='vready'"),('final solo',"SS.vg.best=null;SS.scr='vend'")],
 'bingo':[('revisar cartón',"SS.scr='nchk'"),('mi cartón',"{const c=SS.bn.code;SS.set.nrol='carton';SS.scr='nset';DR();const i=document.querySelector('#ncode');i.value=c;i.form.requestSubmit()}")],
 'poker':[('descanso',"SS.scr='kbreak'"),('cerrar cuentas',"SS.scr='kend'"),('historial vacío',"SS.pk.past=[];SS.scr='khist'"),('historial',"SS.pk.open='g1';SS.pk.past=[{key:'g1',upd:1,at:new Date().toISOString(),n:5,casa:1,pozo:10,paid:{},nets:SS.players.slice(0,4).map(p=>({id:p.id,name:p.name,net:[3,-1,-1.5,-.5][p.id-1],won:2,played:5}))}];SS.scr='khist'"),('cuentas',"SS.scr='kgame'"),('solo: ajustes',"SS.set.kmodo='app';SS.scr='ksetup'"),('solo: mesa',"SS.set.kmodo='app';SS.scr='ksetup';DR();document.querySelector('[data-a=gstart]').click()"),('solo: resultado',"const az=n=>Math.random()*n|0,g=SS.gm.g;for(let k=0;k<400&&g.fase==='mano';k++)g.turno==null?MO.pks.tic(g,az):MO.pks.solo(g,g.turno,az,2)"),('solo: gana',"SS.gm.g.fin={g:['uyo']};SS.scr='gfin'"),('solo: pierde',"SS.gm.g.sale.uyo={r:3,q:2};SS.gm.g.fin={g:[]};SS.scr='gfin'")]}
MIRA="""([fon,pat,solo])=>{const X=[],L=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},R=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},num=s=>{const m=(s.match(/[\\d.]+/g)||[]).map(Number);return m.length<3?null:[m[0],m[1],m[2],m[3]===undefined?1:m[3]]},hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),F=hex(fon),D=pat.map(hex),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),nom=e=>(e.dataset&&e.dataset.a?e.dataset.a+' ':'')+(e.textContent||'').trim().slice(0,26);
const suelo=e=>{let o=1;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);const c=num(s.backgroundColor);if(x!==document.body&&s.backgroundImage!=='none'&&!s.backgroundImage.startsWith('url('))return {o:x};if(c&&c[3]>.9)return dist(c,F)<4?{f:1}:{c,o:x};if(c&&c[3]>0)return {o:x}}return {f:1}};
const T={};const W=document.createTreeWalker(document.body,4);while(W.nextNode()){const t=W.currentNode,e=t.parentElement;if(!t.data.trim()||!e||e.closest('svg,script,style,[aria-hidden=true],#toast')||!e.closest('#app,#sheet'))continue;const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();if(!b.width||b.bottom<0||b.top>innerHeight+2000)continue;const s=getComputedStyle(e),px=parseFloat(s.fontSize);let o=1;for(let x=e;x;x=x.parentElement)o*=+getComputedStyle(x).opacity;if(o<.05||s.visibility==='hidden')continue;
 const g=suelo(e),k=num(s.color);if(g.f){const mez=B=>k.slice(0,3).map((v,i)=>v*k[3]*o+B[i]*(1-k[3]*o)),z=Math.min(...[F,...D].map(B=>R(mez(B),B)));T[nom(e)+'|'+Math.round(b.top+scrollY)]=[+z.toFixed(2),px>=24||px>=18.6&&+s.fontWeight>=700?3:4.5]}
 for(const q of ['.gamecard','.sh']){const c=e.closest(q);if(c&&(!solo||c.matches(solo))){const y=b.top-c.getBoundingClientRect().top+c.scrollTop+(b.height-px)/2;if(y<12)X.push('la tira pisa: '+nom(e))}}}
const B={};for(const e of document.querySelectorAll('#app button,#app .chip,#app .card,#app section,#app input')){const r=e.getBoundingClientRect();if(!r.width)continue;const s=getComputedStyle(e),c=num(s.backgroundColor);if(!c||c[3]<.9||s.backgroundImage.includes('gradient')||parseFloat(s.borderTopWidth)>1||s.boxShadow!=='none'||!e.parentElement)continue;const g=suelo(e.parentElement);if(g.f)B[nom(e)+'|'+Math.round(r.top+scrollY)]=Math.round(dist(c,F))}
let v=0;for(const e of document.querySelectorAll('body,#app *')){const c=num(getComputedStyle(e).backgroundColor),r=e.getBoundingClientRect();if(c&&c[3]>.9&&dist(c,[143,227,196])<4&&!e.closest('svg'))v=Math.max(v,Math.min(r.width,innerWidth)*Math.min(r.height,innerHeight)/innerWidth/innerHeight)}
return {X,T,B,v}}"""
def tira(a,b): # qué parte de la tira se nota sobre la tarjeta
  w=a.width; d=ImageChops.difference(*(i.crop((24,8,w-24,20)) for i in (a,b))).tobytes(); n=len(d)//3; return sum(d[k]**2+d[k+1]**2+d[k+2]**2>3600 for k in range(0,n*3,3))/n
async def revisa(js):
  FES=list(vestidos()); srv=[subprocess.Popen(['python3','-m','http.server','8214','-d','app'],stdout=-3,stderr=-3)]; await asyncio.sleep(.8); R={}
  s=open('app/festivos.js',encoding='utf-8').read(); COL={k:(re.search(r'fon: "(#\w{6})"',s[s.index(f'\n    {k}: {{'):])[1]) for k in FES}
  fj=s.replace('const pide = new','let pide = new',1).replace('  const API = {','  window.__fes = f => { pide = f || null; dia = -1; med = ""; monta(); };\n  const API = {',1); assert '__fes' in fj and 'let pide' in fj
  aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.DR=draw;window.RSS=RS;const rurl =',1); ju=open('app/juegos.js',encoding='utf-8').read().replace('function sigue() {','window.TM=x=>mover(x); function sigue() {',1); ju=ju.replace('if (m.app) { const b = q.find(','if (m.app) { return; const b = q.find(',1); assert 'return; const b = q.find(' in ju # el rival no juega mientras se toman las fotos: la pantalla tiene que ser la misma en todas
  PAT=lambda k:list(dict.fromkeys(re.findall(r'#[0-9A-Fa-f]{6}',PATS[k])))
  DIA=re.findall(r'(\w+): "',re.search(r'const DIARIO = \{([^}]*)\}',open('app/letras.js',encoding='utf-8').read())[1]); RAC=[int(x) for x in re.search(r'UMB = \[0, ([^\]]*)\]',open('app/racha.js',encoding='utf-8').read())[1].split(',')]
  letra=ImageFont.truetype(next(iter(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')+glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True))),15)
  def sirve(t): return lambda r:r.fulfill(body=t,content_type='text/javascript')
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for j in js:
      mal=[]; er=[]; filas=[]; hubo=set(); junta={}
      c=await b.new_context(viewport={'width':393,'height':820},has_touch=True,is_mobile=True,reduced_motion='reduce',locale='es-PE',timezone_id='America/Lima',service_workers='block'); await c.add_init_script(AZ); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:250])); await g.clock.install(time='2027-03-10T15:00:00-05:00'); await g.clock.pause_at('2027-03-10T15:00:05-05:00')
      for f,t in(('festivos.js',fj),('app.js',aj),('juegos.js',ju),('config.js','window.TT_SALAS="http://localhost:8799";window.TT_PAGINA="https://redsteinyt.github.io/te-toca/";window.TT_AVISOS="";window.TT_WEB=true;window.TT_VER="x";window.TT_NUM="x";')): await g.route('**/'+f,sirve(t))
      nom=N[:2] if j in('cuatro','damas','reversi','backgammon','ajedrez','naval') else N[:6]
      async def abre():
        await g.goto('http://localhost:8214/config.js'); await g.evaluate("N=>{localStorage.clear();localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:30,scr:'home',set:{},yo:'Lola',ver:'x'})}",nom); await g.goto('http://localhost:8214/'); await asyncio.sleep(.4); await g.clock.run_for(600)
      await abre(); PATS=await g.evaluate("Object.fromEntries(Object.entries(window.TTFE.ultimo.F).filter(([k,f])=>f.pat).map(([k,f])=>[k,f.pat[0]]))")
      async def foto(q,redibuja=True,corta=None):
        k0=await g.evaluate("[SS.scr,!!document.querySelector('#sheet:not([hidden]) .sh')].join()"); fo=[]; base=None
        for f in ['']+FES:
          try: await g.evaluate("([f,d])=>{__fes(f);if(d)DR();else window.TTFE.ultimo.viste(SS.scr)}",[f,redibuja])
          except Exception as e: mal.append(f'{q}: no se pudo dibujar con {f}: {str(e)[:120]}'); return
          await g.clock.run_for(17)
          if corta: await g.evaluate("q=>document.querySelector(q).scrollIntoView({block:'center'})",corta)
          m=json.loads(await g.evaluate(MIDE)); x=await g.evaluate(MIRA,[COL.get(f,'#8FE3C4'),PAT(f) if f else [],corta]); im=Image.open(io.BytesIO(await g.screenshot(animations='disabled'))).convert('RGB')
          if corta: B=await g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}",corta); im=im.crop([max(0,int(B[0])-6),max(0,int(B[1])-6),int(B[2])+6,int(B[3])+6])
          fo.append(im)
          if not f: base=(m,x); continue
          Q=[]
          if m!=base[0]: Q.append('se movió algo: '+str([(a,z) for a,z in zip(base[0],m) if a!=z][:1]))
          Q+=x['X']; Q+=[f'cuesta leer "{k.split("|")[0]}" ({z})' for k,(z,t) in x['T'].items() if z<t and z<base[1]['T'].get(k,[99])[0]-.05]; Q+=[f'se pierde en el fondo: {k.split("|")[0]}' for k,z in x['B'].items() if z<16 and base[1]['B'].get(k,99)>=16]
          if corta and tira(fo[0],im)<.15: Q.append(f'la tira de la fiesta casi no se distingue del color de su tarjeta ({tira(fo[0],im):.0%})')
          if x['v']>.2 and q not in VERDE.get(j,[]): Q.append(f'quedó el verde de siempre ({x["v"]:.0%} de la pantalla)')
          [junta.setdefault((q,re.sub(r' \(\d+%\)| \([\d.]+\)$','',z)),[]).append(f) for z in dict.fromkeys(Q)]
        igual=all(not ImageChops.difference(fo[0],i).getbbox() for i in fo[1:]) if len({i.size for i in fo})==1 else False; filas.append((q,fo[:1] if igual else fo)); hubo.add(q); await g.evaluate("()=>{__fes('')}"); return k0
      async def toca(s):
        if isinstance(s,int): await g.clock.run_for(s); return
        if s==H:
          B=await g.locator('#hold').bounding_box(); await g.mouse.move(B['x']+60,B['y']+90); await g.mouse.down(); await g.clock.run_for(400); await g.mouse.up(); await g.clock.run_for(300); await g.locator('#seen').click(); await g.clock.run_for(400); return
        if s.startswith('@'): await g.evaluate(s[1:-1]); await g.clock.run_for(300); return
        await g.evaluate("s=>document.querySelector(s).click()",s); await g.clock.run_for(700)
      cierra="(()=>{const b=[...document.querySelectorAll('.sh [data-a=close],.sh .btn.ink')].pop();b&&b.click()})()"
      try:
        tj=f'.gamecard[data-a={j}]'; await foto('tarjeta',corta=tj); 
        # con racha la tarjeta cambia de diseño: también cada etapa con cada fiesta
        for r in RAC if j in DIA else []:
          await g.evaluate("([j,r])=>{const d=new Date(),n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);SS.est={...SS.est,[j]:{n:r+3,ok:r+1,per:0,racha:r,ult:n-1}};DR()}",[j,r]); await foto(f'racha de {r}',corta=tj)
        if j in DIA: await g.evaluate("j=>{delete SS.est[j];DR()}",j)
        await g.evaluate("scrollTo(0,0)"); await toca(tj); await foto('menú')
        if await g.locator('button:has-text("Cómo se juega")').count(): await g.evaluate("[...document.querySelectorAll('button')].find(b=>/Cómo se juega/.test(b.textContent)).click()"); await g.clock.run_for(500); await foto('ayuda',False); await g.evaluate(cierra); await g.clock.run_for(500)
        # la sala: la carga (el servidor aún no responde) y la sala abierta
        if await g.locator('[data-a=modo][data-v=sala]').count() or j=='bingo':
          if j=='bingo': await toca('[data-a=nrol][data-v=sala]') if await g.locator('[data-a=nrol][data-v=sala]').count() else None
          else: await toca('[data-a=modo][data-v=sala]')
          await toca('[data-a=rwho]')
          await foto('menú de sala'); await g.evaluate("[...document.querySelectorAll('#app button')].filter(b=>/Crear sala/.test(b.textContent)).pop().click()"); await g.clock.run_for(1500); await foto('conectando')
          S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8799','SECRETO':'p'},stdout=-3,stderr=-3); srv.append(S)
          for _ in range(60):
            await g.clock.run_for(1000); await asyncio.sleep(.12)
            if await g.locator('.rlb').count(): break
          await g.clock.run_for(900)
          if await g.locator('.rlb').count(): await foto('sala')
          else: mal.append('la sala no abrió')
          S.kill(); S.wait(); await abre()
          await toca(tj)
        # la partida
        n=0; antes=await g.evaluate("SS.scr")
        for s in FLUJO.get(j,['.foot [data-a=gstart],.foot [data-a=gdia],[data-a=gstart],[data-a=gdia],.foot .btn']):
          try: await toca(s)
          except Exception as e: mal.append(f'la partida se atascó en {s}: {str(e)[:120]}'); break
          a=await g.evaluate("SS.scr")
          if a!=antes or n==0: n+=1; await foto(f'partida {n}'); antes=a
        if await g.locator('[data-a=gver]').count(): await toca('[data-a=gver]'); await foto('partida 2')
        if await g.locator('[data-a=gquit]').count(): await toca('[data-a=gquit]'); await foto('salir',False); await g.evaluate(cierra); await g.clock.run_for(400)
        if await g.evaluate("!!SS.gm&&SS.scr==='gmesa'"): await foto('final') if await g.evaluate("(()=>{try{const m=SS.gm,o=m.g.orden||m.g.j||['uyo'];m.g.fin=m.g.fin||{g:[o[0]]};m.fin=1;SS.scr='gfin';DR();return SS.scr==='gfin'&&!!document.querySelector('.ends3,.nend,h1')}catch(e){return false}})()") else None
        for q,x in EXTRA.get(j,[]): 
          try: await g.evaluate("x=>{(new Function(x))();document.querySelector('#sheet').hidden=true}",x); await g.clock.run_for(300); await foto(q)
          except Exception as e: mal.append(f'{q}: {str(e)[:160]}')
      except Exception as e: mal.append('se cortó: '+str(e)[:300])
      await c.close(); mal+=['error de la app: '+e for e in dict.fromkeys(er)]+[f"{q}, {'todas las fiestas' if len(L)==len(FES) else ', '.join(L)}: {z}" for (q,z),L in junta.items()]
      # la lámina: una fila por pantalla, una columna por fiesta
      W=172; al=[max(int(i.height*W/i.width) for i in fo)+8 for _,fo in filas]; K=Image.new('RGB',(110+(W+8)*(len(FES)+1),26+sum(al)),'#5b6070'); D=ImageDraw.Draw(K); y=26
      for z,f in enumerate(['normal']+FES): D.text((114+z*(W+8),4),f,font=letra,fill='#fff')
      for (q,fo),h in zip(filas,al):
        for w_,t in enumerate(q.split(' ')): D.text((6,y+8+w_*18),t,font=letra,fill='#fff')
        for z,i in enumerate(fo): K.paste(i.resize((W,int(i.height*W/i.width)),Image.LANCZOS),(110+z*(W+8),y))
        if len(fo)==1: D.text((110+W+20,y+20),'Igual en todas las fiestas',font=letra,fill='#fff')
        y+=h
      os.makedirs('pruebas/fotos',exist_ok=True); K.save(f'pruebas/fotos/fiestas_{j}.png'); R[j]=mal; falta=[x for x in('tarjeta','menú','ayuda') if x not in hubo]+([] if any(x.startswith('partida') for x in hubo) else ['partida'])
      if falta: mal.append('no llegué a: '+', '.join(falta)+'. Agrega su camino en FLUJO')
      print(('bien ' if not mal else 'MAL  ')+f'{j}: {len(filas)} pantallas por {len(FES)} fiestas. Lámina: pruebas/fotos/fiestas_{j}.png'+''.join('\n     '+m for m in mal[:30]),flush=True)
      o=f'pruebas/fotos/fiestas_{j}.ok'; open(o,'w').write(huella()) if not mal else os.path.exists(o) and os.remove(o)
    await b.close()
  finally: [x.kill() for x in srv]
  return R
def anota(js):
  V=json.load(open(VISTAS,encoding='utf-8')) if os.path.exists(VISTAS) else {}; F=[]
  for j in js:
    o=f'pruebas/fotos/fiestas_{j}.ok'; t=open(o).read() if os.path.exists(o) else ''
    if not t: F.append(f'{j}: primero corre python3 pruebas/juego_fiestas.py {j} y que salga bien')
    elif t!=huella(): F.append(f'{j}: la app cambió desde su lámina. Vuelve a armarla y mírala')
    else: V[j]=vestidos(); print(f'anotado {j}: visto en {len(V[j])} fiestas')
  json.dump(dict(sorted(V.items())),open(VISTAS,'w',encoding='utf-8'),ensure_ascii=False,indent=1); return F
if __name__=='__main__':
  a=[x for x in sys.argv[1:] if x!='vista']
  if not a: sys.exit('Dime qué juego: python3 pruebas/juego_fiestas.py bingo')
  if a==['todos']: s=open('app/juegos.js',encoding='utf-8').read(); s=s[s.index('const GRU = '):]; a=[x for q in re.findall(r'\[("\w+"(?:, "\w+")*)\]\]',s[:s.index('\n')]) for x in re.findall(r'"(\w+)"',q)]
  if 'vista' in sys.argv: F=anota(a); print('MAL' if F else 'bien',F); sys.exit(1 if F else 0)
  R=asyncio.run(revisa(a)); M=[j for j in R if R[j]]; print('MAL',M); sys.exit(1 if M else 0)
