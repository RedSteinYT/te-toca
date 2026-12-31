# Te Toca de noche: recorre las pantallas de los 30 juegos, de día y de noche, y compara
#   python3 pruebas/noche.py            todos
#   python3 pruebas/noche.py locos bj   solo esos
# Mide que nada se mueva al anochecer, que todo texto y todo ícono se lea, que ninguna figura desaparezca, y que no quede una zona encandilando. Deja las pantallas en pruebas/fotos/noche_<juego>.png: que se vea lindo lo decide quien mira.
# Usa el mismo recorrido de juego_fiestas.py
import re,sys,io,os,asyncio
import numpy as np
from PIL import Image
s=open('pruebas/juego_fiestas.py',encoding='utf-8').read(); s=s[:s.index("if __name__=='__main__'")].replace('8214','8224').replace('8799','8829')
def cam(a,b):
  global s; assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
cam("FES=list(vestidos());","FES=['noche'];"); cam("""COL={k:(re.search(r'fon: "(#\\w{6})"',s[s.index(f'\\n    {k}: {{'):])[1]) for k in FES}""","COL={}"); cam("window.SS=S;window.DR=draw;","window.SS=S;window.DR=draw;window.__luz=v=>{S.set.luz=v;NO.cambia()};")
cam("([f,d])=>{__fes(f);if(d)DR();else window.TTFE.ultimo.viste(SS.scr)}","([f,d])=>{__luz(f?'noche':'dia');if(d)DR()}"); cam("x=await g.evaluate(MIRA,[COL.get(f,'#8FE3C4'),PAT(f) if f else [],corta]); im=","x=None; im="); cam("()=>{__fes('')}","()=>{__luz('dia')}"); cam("'height':820","'height':1400")
i=s.index("          Q=[]\n"); k=s.index("          [junta.setdefault"); s=s[:i]+"          Q=await mide(g,im,fo[0],corta)\n          if m!=base[0]: Q.append('se movió algo: '+str([(a,z) for a,z in zip(base[0],m) if a!=z][:1]))\n"+s[k:]
i=s.index("      # la lámina"); k=s.index("      print(('bien ' if not mal"); s=s[:i]+"      lamina(j,filas); R[j]=mal\n"+s[k:]; cam("{len(filas)} pantallas por {len(FES)} fiestas. Lámina: pruebas/fotos/fiestas_{j}.png","{len(filas)} pantallas. Lámina: pruebas/fotos/noche_{j}.png"); i=s.index("      o=f'pruebas/fotos/fiestas_{j}.ok'"); s=s[:i]+s[s.index("    await b.close()",i):]
cam("mal[:30]","mal[:60]")
cam(r"re.sub(r' \(\d+%\)| \([\d.]+\)$','',z)","z"); cam("m=json.loads(await g.evaluate(MIDE));","m=[x for x in json.loads(await g.evaluate(MIDE)) if not str(x[3]).startswith('Siempre de ')];")
TXT="""corta=>{const o=[],B=corta?document.querySelector(corta):document,q=corta?B.getBoundingClientRect():{left:6,top:6},H=document.querySelector('#sheet:not([hidden]) .sh');const vis=e=>{let p=1;for(let x=e;x&&x.nodeType===1;x=x.parentElement){const s=getComputedStyle(x);if(s.visibility==='hidden'||s.display==='none')return 0;p*=+s.opacity}return p},cima=(e,r)=>{const x=r.left+r.width/2,y=r.top+r.height/2;if(!e.closest('.stick,.foot')&&[...document.querySelectorAll('.stick,.foot')].some(k=>{const q=k.getBoundingClientRect();return y>q.top-14&&y<q.bottom&&q.height}))return false;if(x<0||y<0||x>=innerWidth||y>=innerHeight)return 0;const c=document.elementsFromPoint(x,y);return !H||H.contains(e)};
const W=document.createTreeWalker(B===document?document.body:B,4);while(W.nextNode()){const t=W.currentNode,e=t.parentElement;if(!t.data.trim()||e.closest('svg,script,style,#toast,#reas,.rn:not(.n0),.pc')||document.querySelector('.rev'))continue;if(!vis(e))continue;const g=document.createRange();g.selectNodeContents(t);for(const r of g.getClientRects()){if(r.width<5||r.height<8||!cima(e,r))continue;const s=getComputedStyle(e);o.push(['t',e.className+' '+t.data.trim().slice(0,24),r.left-q.left+6,r.top-q.top+6,r.width,r.height,s.color,vis(e),parseFloat(s.fontSize),+s.fontWeight,!!e.closest('[aria-disabled=true],:disabled')]);break}}
for(const e of (B===document?document.body:B).querySelectorAll('svg:not([data-t])')){if(e.parentElement.closest('svg')||e.closest('#fes,.tile'))continue;const r=e.getBoundingClientRect();if(r.width<14||r.width>48||r.height<10||!vis(e)||!cima(e,r))continue;o.push(['i',(e.parentElement.dataset.a||e.parentElement.className||'').toString().slice(0,30),r.left-q.left+6,r.top-q.top+6,r.width,r.height,'',vis(e),0,0,!!e.closest('[aria-disabled=true],:disabled')])}
for(const e of (B===document?document.body:B).querySelectorAll('*')){if(e.closest('svg,#fes,#toast,#reas,.rn:not(.n0),.pc')||e.children.length||e.textContent.trim()||e.matches('input,textarea,canvas,img'))continue;const r=e.getBoundingClientRect(),s=getComputedStyle(e),f=s.backgroundColor.match(/[\\d.]+/g).map(Number);if(r.width<5||r.height<4||r.width>innerWidth*.9||f.length>3&&f[3]<.05||!vis(e)||!cima(e,r))continue;const c=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(c!==e&&!(c&&c.contains(e)))continue;o.push(['f',(e.className||e.parentElement.className||e.tagName).toString().slice(0,30),r.left-q.left+6,r.top-q.top+6,r.width,r.height,'',vis(e),0,0,!!e.closest('[aria-disabled=true],:disabled')])}return o}"""
DET=os.environ.get('DETALLE'); VI='pruebas/noche_vistas.json' # los juegos que ya se miraron de noche: construir.py no deja publicar uno que falte
LUT=np.array([(v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in range(256)])
def luz(a): return a[...,0]*.2126+a[...,1]*.7152+a[...,2]*.0722
def razon(a,b): return (max(a,b)+.05)/(min(a,b)+.05)
def modo(z): # el color que más se repite: el fondo
  q=(z//8).reshape(-1,3); k=q[:,0].astype(int)*1024+q[:,1]*32+q[:,2]; v,n=np.unique(k,return_counts=True); m=v[n.argmax()]; return z.reshape(-1,3)[k==m].mean(0)
async def mide(g,im,dia,corta):
  Q=[]; A=np.array(im); D=np.array(dia); H,W=A.shape[:2]
  for t,q,x,y,w,h,col,op,px,pe,ap in await g.evaluate(TXT,corta):
    x0,y0,x1,y1=max(0,int(x)),max(0,int(y)),min(W,int(x+w+1)),min(H,int(y+h+1))
    if t=='f': # una figura sin letras (un punto, una casilla) que de día se distingue de lo que tiene alrededor y de noche se funde con él
      cx,cy=(x0+x1)//2,(y0+y1)//2; al=[(a,b) for a,b in((cx,y0-4),(cx,y1+3),(x0-4,cy),(x1+3,cy)) if 0<=a<W and 0<=b<H]
      if D.shape!=A.shape or not al or not(0<=cx<W and 0<=cy<H): continue
      dif=lambda I,a,b: int(np.abs(I[cy,cx].astype(int)-I[b,a]).max()); al=[q2 for q2 in al if dif(D,*q2)>=12] # los lados por donde de día se distingue
      if al and max(dif(A,*q2) for q2 in al)<=5: Q.append(f'de noche desaparece "{q}"'+(f' en {x:.0f},{y:.0f} {w:.0f}x{h:.0f}' if DET else ''))
      continue
    if x1-x0<6 or y1-y0<6: continue
    z=A[y0:y1,x0:x1]; f=modo(z); lf=luz(LUT[f.astype(int)])
    if t=='t': # letras grandes sobre un degradado: lo que más se repite puede ser la letra misma. Si hay bastante de otro color, el fondo es ese; si no lo hay, de verdad no se lee
      c0=np.array([float(v) for v in re.findall(r'[\d.]+',col)[:3]]); lej=np.abs(z.astype(int)-c0).max(2)>40
      if np.abs(f-c0).max()<=40 and lej.mean()>.25: f=modo(z[lej][None]); lf=luz(LUT[f.astype(int)])
    if t=='t': c=[float(v) for v in re.findall(r'[\d.]+',col)]; a=(c[3] if len(c)>3 else 1)*op; v=[c[i]*a+f[i]*(1-a) for i in range(3)]; r=razon(luz(LUT[np.array(v).astype(int)]),lf); tope=2.4 if ap else 3 if px>=22 or px>=17 and pe>=700 else 4.2
    else:
      L=luz(LUT[z]).ravel(); r=max(razon(np.percentile(L,97),lf),razon(np.percentile(L,3),lf)); tope=1.7 if ap else 2.2; z2=D[y0:y1,x0:x1]
      if z2.shape==z.shape: L2=luz(LUT[z2]).ravel(); l2=luz(LUT[modo(z2).astype(int)]); tope=min(tope,max(razon(np.percentile(L2,97),l2),razon(np.percentile(L2,3),l2))-.1)
    if r<tope: Q.append(f'cuesta {"leer" if t=="t" else "ver"} "{q}" ({r:.1f})'+(f' en {x:.0f},{y:.0f} {w:.0f}x{h:.0f} {col} sobre {f.astype(int).tolist()}' if DET else ''))
  L=luz(LUT[A]); b=float((L>.72).mean())
  if b>.22 and not corta: Q.append(f'encandila: {b:.0%} de la pantalla sigue clara')
  return Q
def lamina(j,filas):
  I=[(q,fo[-1]) for q,fo in filas]; W=300; I=[(q,i.crop((0,0,i.width,min(i.height,1000))).resize((W,int(min(i.height,1000)*W/i.width)),Image.LANCZOS)) for q,i in I]; n=7; F=[I[k:k+n] for k in range(0,len(I),n)]; al=[max(i.height for _,i in f)+8 for f in F]; K=Image.new('RGB',((W+8)*n,sum(al)),'#5b6070'); y=0
  for f,h in zip(F,al):
    for x,(q,i) in enumerate(f): K.paste(i,(x*(W+8),y))
    y+=h
  K.save(f'pruebas/fotos/noche_{j}.png')
exec(s)
# Lo que no es de un juego: inicio con sus dos vistas, buscador, categorías, guía, ventanas, historial y rachas. De día y de noche, en 393 y en 320
PASOS=[('inicio, categorías',"home()"),('inicio, el resto',"scrollTo(0,9999)"),('todos los juegos',"AA.bustodo?.();scrollTo(0,0)"),('buscar',"AA.bustodo?.();{const e=document.querySelector('#busj');e.focus();e.value='pokr';e.dispatchEvent(new Event('input',{bubbles:true}))}"),('buscar, nada',"{const e=document.querySelector('#busj');e.value='zzzzz';e.dispatchEvent(new Event('input',{bubbles:true}))}")]+[('categoría '+k,f"home();AA.gcat('{k}');scrollTo(0,0)") for k in('solo','dos','fiesta','mentir','pie','cartas','mesa','ingenio')]+[
 ('jugadores',"home();AA.people()"),('¡Te toca!',"cierra();REC()"),('guía',"cierra();AA.guia()"),('guía, un tema',"AA.guiatema(document.querySelectorAll('#sheet .gut')[1].dataset.k)"),('instalar',"cierra();AA.insta()"),('unirme',"cierra();AA.runir()"),('racha',"home();AA.lcamino('escalera')"),('racha de 14',"cierra();SS.est={sopa:{n:20,ok:20,per:9,racha:14,max:14,ult:HOYN()}};AA.lcamino('sopa')"),('sube de etapa',"cierra();EVO('sopa',5)"),('elegir la hora',"document.querySelector('.rev').remove();cierra();AA.sopa();AA.lavisa&&document.querySelector('[data-a=lavcam]')?.click()"),
 ('la hora',"document.querySelector('.avd').scrollIntoView({block:'end'})"),('mis palabras',"cierra();AA.charadas();AA.mine()"),('mis frases',"cierra();AA.probable();AA.qmine()"),('historial',"cierra();AA.khist()"),('manos',"cierra();AA.poker();AA.khands()"),('temas de la sopa',"cierra();AA.sopa();AA.sltem()")]
async def general(chicos=(393,320)):
  W=subprocess.Popen(['python3','-m','http.server','8224','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); mal=[]; er=[]
  a=open('app/app.js',encoding='utf-8').read().replace('const rurl =',"window.SS=S;window.AA=A;window.DR=draw;window.home=()=>{cierra();S.scr='home';draw();scrollTo(0,0)};window.cierra=()=>A.close&&!document.querySelector('#sheet').hidden&&A.close();window.TTluz=()=>NO.control();window.__luz=v=>{S.set.luz=v;NO.cambia()};const rurl =",1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w in chicos:
      c=await b.new_context(viewport={'width':w,'height':780 if w>330 else 568},has_touch=True,is_mobile=True,reduced_motion='reduce',locale='es-PE',timezone_id='America/Lima',service_workers='block'); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.clock.install(time='2027-03-10T15:00:00-05:00'); await g.clock.pause_at('2027-03-10T15:00:05-05:00'); filas=[]
      for f,t in(('app.js',a),('letras.js',open('app/letras.js',encoding='utf-8').read().replace('  const recuerda = () => {','  window.HOYN=()=>hoy().n;window.REC=()=>recuerda();window.EVO=(j,n)=>evoluciona(j,n);\n  const recuerda = () => {',1)),('config.js','window.TT_SALAS="http://localhost:8829";window.TT_PAGINA="https://redsteinyt.github.io/te-toca/";window.TT_AVISOS="http://localhost:8829";window.TT_WEB=true;window.TT_VER="x";window.TT_NUM="x";')): await g.route('**/'+f,(lambda t:lambda r:r.fulfill(body=t,content_type='text/javascript'))(t))
      await g.goto('http://localhost:8224/config.js'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({players:['Lola','Nico','Dante','Rosa','Nino','Abuela Rosa'].map((n,i)=>({id:i+1,name:n,on:i<4,c:i})),nid:30,scr:'home',set:{recu:false},ult:['locos','sopa','poker'],pk:{past:[{key:'g1',at:'2027-03-09T20:00:00Z',upd:1,n:4,casa:1,pozo:20,sb:.1,direct:false,paid:{},nets:[[1,'Lola',3],[2,'Nico',-1],[3,'Dante',-2]].map(([id,name,net])=>({id,name,net,won:1,played:4,c:id-1}))}]}})"); await g.goto('http://localhost:8224/'); await asyncio.sleep(.4); await g.clock.run_for(600)
      for q,js in PASOS:
        try: await g.evaluate("js=>{(0,eval)(js)}",js); await g.clock.run_for(700)
        except Exception as e: mal.append(f'{w} {q}: {str(e)[:160]}'); continue
        fo=[]; M=[]
        for l in('dia','noche'):
          await g.evaluate("l=>{const y=scrollY,s=document.querySelector('#sheet .sh'),t=s&&s.scrollTop;__luz(l);const L=document.querySelector('.luz');if(L)L.outerHTML=window.TTluz();scrollTo(0,y);if(s)s.scrollTop=t}",l); await g.clock.run_for(40); M.append([x for x in json.loads(await g.evaluate(MIDE)) if not str(x[3]).startswith('Siempre de ')]); fo.append(Image.open(io.BytesIO(await g.screenshot(animations='disabled'))).convert('RGB'))
        Q=await mide(g,fo[1],fo[0],None); 
        if M[0]!=M[1]: Q.append('se movió algo: '+str([(x,z) for x,z in zip(*M) if x!=z][:1]))
        mal+=[f'{w} {q}: {z}' for z in Q]; filas.append((q,fo)); await g.evaluate("__luz('dia')")
      if w>330: lamina('general',filas)
      else: lamina('general_320',filas)
      await c.close()
    await b.close()
  finally: W.kill()
  print('MAL ' if mal or er else 'bien','general, errores',er); [print('    ',x) for x in mal]; return mal+er
if __name__=='__main__':
  a=[x for x in sys.argv[1:] if x!='general']; ge='general' in sys.argv[1:] or not a
  if not sys.argv[1:]: t=open('app/juegos.js',encoding='utf-8').read(); t=t[t.index('const GRU = '):]; a=[x for q in re.findall(r'\[("\w+"(?:, "\w+")*)\]\]',t[:t.index('\n')]) for x in re.findall(r'"(\w+)"',q)]
  R=asyncio.run(revisa(a)) if a else {}; M=[j for j in R if R[j]]; L=set(json.load(open(VI))) if os.path.exists(VI) else set(); json.dump(sorted((L|set(R))-set(M)),open(VI,'w'))
  if ge and asyncio.run(general()): M.append('general')
  print('MAL',M); sys.exit(1 if M else 0)
