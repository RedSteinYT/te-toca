# Las imágenes para compartir la app: las 15 de un día normal y las 3 de cada fiesta. Que se dibujen, que salgan todos los personajes, que el mensaje sea del día y cómo se elige cuál sale
#   python3 pruebas/invita_app.py                   todo
#   python3 pruebas/invita_app.py navidad normales  solo esas láminas, y cada imagen suelta en grande
#   python3 pruebas/invita_app.py navidad vista     después de mirar su lámina con calma: lo anota en pruebas/comparte_vistos.json
import asyncio,base64,collections,hashlib,io,json,os,re,subprocess,sys
from playwright.async_api import async_playwright
from PIL import Image
import todos # las tarjetas de todos los juegos, a la vista en el inicio
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('pruebas/fotos',exist_ok=True)
PARTE=('anio',1) # la lista de propósitos: por los bordes del cuaderno solo asoman algunos
NOTA='pruebas/comparte_vistos.json'; HECHO='pruebas/fotos/comparte.json'
def lee(f): return open(f,encoding='utf-8').read()
def huella(): return hashlib.sha256(b''.join(open(f,'rb').read() for f in ('app/convites.js','app/invita.js','app/letras.js'))).hexdigest()
def cambia(s,a,b): assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
MOCK="""window.EN=[];navigator.canShare=()=>true;navigator.share=async d=>{EN.push({t:d.text,f:d.files?d.files[0].size:0})};Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>EN.push({t,f:0})},configurable:true});"""
DIB="""async([n,f])=>{window.PJ=[];const t=performance.now(),a=await XX.C.fotoApp(n,f),ms=performance.now()-t;return{ms,kb:a.size/1024,pj:[...new Set(PJ)],t:XX.C.textoApp(n,f),u:await new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result.split(',')[1]);r.readAsDataURL(a)})}}"""
# El número del Año Nuevo está hecho de personajes: se siembran donde cae la tinta de cada cifra, así que cualquier año se tiene que leer
CIFRAS="""async()=>{await document.fonts.load('800 60px "Baloo TT"');const o=[],W=1080,H=1350;for(let y=2027;y<2127;y++){const A=String(y);let fuera=0,hueco=0,n=0;for(const [t,cy] of [[A.slice(0,2),356],[A.slice(2),720]]){const P=DEG(t,540,cy,520,78),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.font='800 520px "Baloo TT","Baloo 2",sans-serif';x.textAlign='center';x.fillText(t,540,cy+x.measureText('H').actualBoundingBoxAscent/2);const D=x.getImageData(0,0,W,H).data;n+=P.length;for(const [a,b] of P)if(D[((b|0)*W+(a|0))*4+3]<120)fuera++;let tin=0,vac=0;for(let q=0;q<W;q+=6)for(let b=0;b<H;b+=6)if(D[(b*W+q)*4+3]>120){tin++;if(!P.some(([a,d])=>Math.hypot(a-q,d-b)<78))vac++}hueco=Math.max(hueco,vac/tin)}o.push([y,fuera,+(hueco*100).toFixed(1),n])}return o}"""
async def main(K):
  sueltas=bool(K); mal=[]; er=[]; ok=lambda c,m:(None if c else mal.append(m)); W=subprocess.Popen(['python3','-m','http.server','8183','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8)
  aj=cambia(lee('app/app.js'),'const rurl =','window.XX={get C(){return CONVITE},get FE(){return FE},get A(){return A},cvlib:()=>cvlib(),prepapp:()=>prepapp(),get iapp(){return iapp},otra(){iapp=null}}; const rurl =')
  iv=cambia(lee('app/invita.js'),'const pj = (k, cx, cy, w, r = 0, o = {}) => {','const pj = (k, cx, cy, w, r = 0, o = {}) => { (window.PJ ??= []).push(k);')
  cv=cambia(cambia(lee('app/convites.js'),'P2.forEach(([a, b], i) => pj(','if (sal === "pos") return P2; P2.forEach(([a, b], i) => pj('),'  return { UNI, FES, APPX, FAPP, OBJ };','  window.DEG = (...a) => deGente(...a, "pos"); return { UNI, FES, APPX, FAPP, OBJ };')
  MAS=cambia(iv,'  // cx,cy es el centro de la cabeza\n','  for (let i = 0; i < +(window.MAS || 0); i++) EL["nuevo" + i] = [() => T([RED, BLUE, GREEN, SUN][i % 4], "yay"), ""];\n  // cx,cy es el centro de la cabeza\n')
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def nav(dia=None,sin=False,mas=0,lento=0):
      c=await b.new_context(viewport={'width':393,'height':792},has_touch=True,is_mobile=True,timezone_id='America/Lima',service_workers='block'); await c.add_init_script(MOCK+f'window.MAS={mas};'); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      async def va(r,t,q=0): await asyncio.sleep(q); await r.fulfill(body=t,content_type='text/javascript')
      await g.route('**/app.js',lambda r:va(r,aj)); await g.route('**/invita.js',lambda r:va(r,MAS)); await g.route('**/convites.js',lambda r:r.abort() if sin else va(r,cv,lento))
      if dia: await g.clock.install(time=dia)
      await g.goto('http://localhost:8183/'); await (g.clock.run_for(700) if dia else g.wait_for_timeout(700)); return g
    async def gira(g,pr): # con el reloj congelado hay que empujarlo
      t=asyncio.ensure_future(pr)
      while not t.done(): await g.clock.run_for(50); await asyncio.sleep(.01)
      return await t
    g=await nav(); ok(not await g.evaluate('!!window.TTCONV'),'convites.js se cargó al abrir la app: pesa, y solo hace falta al compartir')
    H=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(x=>x.dataset.a)"); EL=await g.evaluate('XX.C.elenco'); ok(len(H)>=30 and set(H)==set(EL),f'juegos sin personaje: {sorted(set(H)-set(EL))}, de más: {sorted(set(EL)-set(H))}')
    ok(await g.evaluate('XX.C.napp()')==5,'sin convites.js deben quedar las cinco de siempre'); await g.evaluate('XX.cvlib()'); N=await g.evaluate('XX.C.napp()'); ok(N==15,f'un día normal hay {N} imágenes y deben ser 15')
    D=await g.evaluate("""()=>{const R={};for(let d=new Date(2026,0,1,12);d.getFullYear()<2030;d.setDate(d.getDate()+1)){const f=XX.FE.cual(d);if(f)(R[f.id]??=[]).push([f,d.getFullYear(),d.getMonth()+1,d.getDate()])}return R}"""); F=list(D); K=K or ['normales',*F]; DI=set()
    def frase(t,q): ok(t.startswith('*¡Te Toca!*\n') and t.count('*')==4 and len(t)<430 and not re.search(r'undefined|NaN|=>|\$\{|null',t) and re.search(r'[a-zá-ú:,] charadas, Impostor',t),f'{q}: mensaje {t[:110]!r}')
    for n in range(15): t=await g.evaluate('n=>XX.C.textoApp(n)',n); frase(t,f'normal {n+1}'); DI.add(t); ok(not re.search(r'\bhoy\b|\b20\d\d\b',t,re.I),f'normal {n+1}: tiene fecha')
    for k in F: # cada día de fiesta de cuatro años
      ok(await g.evaluate('f=>XX.C.napp(f)',D[k][0][0])==3,f'{k}: no son 3'); vis=set()
      for f,a,m,d in D[k]:
        for n in range(3):
          t=await g.evaluate('([f,n])=>XX.C.textoApp(n,f)',[f,n]); vis.add(t); frase(t,f'{k} {n+1}')
          for y in re.findall(r'\b20\d\d\b',t): ok(k=='anio' and int(y) in ((a,) if m==1 else (a,a+1)),f'{k} {n+1}, {d}/{m}/{a}: dice {y}')
          if re.search(r'\bhoy\b',t,re.I): ok(f['falta']==0,f'{k} {n+1}, {d}/{m}: dice "hoy" y faltan {f["falta"]} días')
      ok(len(vis)>=3,f'{k}: mensajes repetidos'); DI|=vis
    ms=[]; kb=[]; EL=set(EL)
    async def lamina(g,k,f,ns,nom,gente,guarda=False):
      w,h=432,540; C=5 if len(ns)>3 else 3; L=Image.new('RGB',(C*(w+8),-(-len(ns)//C)*(h+8)),'#777'); vis=set()
      for i,n in enumerate(ns):
        r=await g.evaluate(DIB,[n,f]); q=base64.b64decode(r['u']); vis.add(hashlib.md5(q).hexdigest()); ms.append(r['ms']); kb.append(r['kb']); im=Image.open(io.BytesIO(q)).convert('RGB'); ok(im.size==(1080,1350),f'{k} {n+1}: mide {im.size}')
        if (f or n>2) and (k,n)!=PARTE: ok(gente<=set(r['pj']),f'{k} {n+1}: no salen {sorted(gente-set(r["pj"]))[:9]}')
        L.paste(im.resize((w,h),Image.LANCZOS),(i%C*(w+8),i//C*(h+8)))
        if guarda: im.save(f'pruebas/fotos/comparte_{k}_{n+1}.png')
      ok(len(vis)==len(ns),f'{k}: hay imágenes iguales'); L.save(f'pruebas/fotos/{nom}.png')
    dia=lambda k:None if k=='normales' else next(q[0] for q in D[k] if q[0]['falta']==0 and q[1]>2026)
    for k in K: await lamina(g,k,dia(k),range(15) if k=='normales' else range(3),f'comparte_{k}',EL,sueltas)
    ok(max(kb)<2000,f'una pesa {max(kb):.0f} KB'); print(f'{len(ms)} dibujos, de {min(ms):.0f} a {max(ms):.0f} ms y de {min(kb):.0f} a {max(kb):.0f} KB')
    A=await g.evaluate(CIFRAS); ok(len(A)==100 and not any(x[1] for x in A) and max(x[2] for x in A)<8 and min(x[3] for x in A)>24,f'el número del Año Nuevo no se lee: {[x for x in A if x[1] or x[2]>=8][:4]}'); print('100 años: la parte más vacía',max(x[2] for x in A),'%, personajes por número',min(x[3] for x in A),'a',max(x[3] for x in A)); await g.context.close()
    V=json.load(open(HECHO)) if os.path.exists(HECHO) else {}; V={x:y for x,y in V.items() if y==huella()}; V.update({x:huella() for x in K} if not mal else {}); json.dump(V,open(HECHO,'w'))
    if not sueltas:
      # con más juegos en la app, los diseños se acomodan solos
      for mas in (1,3,6): 
        g=await nav(mas=mas); await g.evaluate('XX.cvlib()'); E2=EL|{f'nuevo{i}' for i in range(mas)}
        for k in ['normales',*F]:
          for n in range(5,15) if k=='normales' else range(3): r=await g.evaluate(DIB,[n,dia(k)]); ok((k,n)==PARTE or (k,n)==('anio',0) and len(r['pj'])>29 or E2<=set(r['pj']),f'con {mas} juegos más, {k} {n+1}: no salen {sorted(E2-set(r["pj"]))[:6]}')
        if mas==6:
          for k in ['normales',*F]: await lamina(g,k,dia(k),range(5,15) if k=='normales' else range(3),f'comparte_mas_{k}',E2-({f'nuevo{i}' for i in range(6)}|EL if k=='anio' else set()))
        await g.context.close()
    # el sorteo: un día normal salen las 15; en una fiesta, solo las tres suyas; nunca la misma dos veces seguidas
    PIDE="""async v=>{const T=[];for(let i=0;i<v;i++){XX.otra();XX.prepapp();const q=await XX.iapp.q;await q.f;T.push(q.t)}return T}"""
    for q,k in (('2027-03-17T15:00:00Z',None),('2027-05-07T15:00:00Z','madre'),('2027-05-09T15:00:00Z','madre'),('2026-12-31T15:00:00Z','anio'),('2027-01-01T15:00:00Z','anio'),('2027-12-10T15:00:00Z','navidad'),('2027-07-24T15:00:00Z','patrias')):
      g=await nav(q); T=await gira(g,g.evaluate(PIDE,20 if k else 150)); f=await g.evaluate('XX.FE.fiesta()'); de=[await g.evaluate('([n,f])=>XX.C.textoApp(n,f)',[n,f]) for n in range(3 if k else 15)]
      ok((f or {}).get('id')==k and set(T)==set(de),f'{q[:10]}: salieron {len(set(T))} de {len(de)}'); ok(all(x!=y for x,y in zip(T,T[1:])),f'{q[:10]}: se repitió seguida'); print(q[:10],k or 'día normal',len(set(T)),'distintas en',len(T)); await g.context.close()
    TOCA="async v=>{for(let i=0;i<v;i++){XX.prepapp();await XX.A.share()}}"
    # la medianoche con la app abierta: lo que ya estaba dibujado hablaba del día anterior
    for q,antes,k in (('2027-01-01T04:58:00Z','2027','anio'),('2027-05-10T04:58:00Z',None,None)):
      g=await nav(q); await gira(g,g.evaluate('async()=>{XX.prepapp();await (await XX.iapp.q).f}')); v=await g.evaluate('async()=>(await XX.iapp.q).t'); await g.clock.run_for(4*60*1000); await gira(g,g.evaluate(TOCA,6)); E=[e['t'] for e in await g.evaluate('EN')]; f=await g.evaluate('XX.FE.fiesta()'); de=[(await g.evaluate('([n,f])=>XX.C.textoApp(n,f)',[n,f])) for n in range(3 if f else 15)]
      ok(len(E)==6 and all(any(e.startswith(t) for t in de) for e in E),f'pasada la medianoche del {q[:10]}: {[t[13:60] for t in E]}'); print('pasada la medianoche',q[:10],(f or {}).get('id')); await g.context.close()
    # si convites.js no llega, o tarda, se comparte igual con una de las cinco
    for n,o in (('no llega',dict(sin=True)),('tarda',dict(lento=6))):
      g=await nav(**o); await g.evaluate(TOCA,1 if o.get('lento') else 8); E=await g.evaluate('EN'); de=[await g.evaluate('n=>XX.C.textoApp(n)',n) for n in range(5)]; ok(len(E)==(1 if o.get('lento') else 8) and all(e['f'] and any(e['t'].startswith(t) for t in de) for e in E),f'convites.js {n}: {E[:2]}'); print('convites.js',n,len(E)); await g.context.close()
    # un celular lento
    g=await nav(); c=await g.context.new_cdp_session(g); await c.send('Emulation.setCPUThrottlingRate',{'rate':6}); L=[await g.evaluate("async()=>{const t=performance.now();XX.otra();XX.prepapp();await (await XX.iapp.q).f;return Math.round(performance.now()-t)}") for _ in range(5)]; print('celular lento, ms desde que se toca:',L); ok(max(L)<3500,f'en un celular lento tarda {max(L)} ms'); await b.close()
  finally: W.kill()
  print('errores:',er); print('MAL:',mal); return mal or er
def anota(K):
  V=json.load(open(HECHO)) if os.path.exists(HECHO) else {}; N=json.load(open(NOTA,encoding='utf-8')) if os.path.exists(NOTA) else {}; no=[k for k in K if V.get(k)!=huella()]
  if no or not K: return no or ['di cuáles miraste']
  s=lee('app/invita.js'); i=s.index(' EL = {'); J=sorted(set(re.findall(r'(\w+): \[(?:\(\)|\w+) =>',s[i:s.index('\n  };',i)])))
  for k in K: N[k]=J
  json.dump(dict(sorted(N.items())),open(NOTA,'w',encoding='utf-8'),ensure_ascii=False,indent=0); return []
if __name__=='__main__':
  a=[x for x in sys.argv[1:] if x!='vista']
  if 'vista' in sys.argv: f=anota(a); print('falta dibujarlas, o la app cambió después de la lámina:' if f else 'bien',f); sys.exit(1 if f else 0)
  sys.exit(1 if asyncio.run(main(a)) else 0)
