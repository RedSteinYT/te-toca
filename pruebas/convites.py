# Las invitaciones a una sala que no son las tres mesas: las 2 únicas de cada juego y las 3 de cada fiesta, con todos los juegos, y cómo se elige cuál sale
#   python3 pruebas/convites.py                 todo
#   python3 pruebas/convites.py navidad unicas  solo esas láminas, y cada imagen suelta en grande
#   python3 pruebas/convites.py navidad vista   después de mirar su lámina con calma: lo anota en pruebas/convites_vistos.json
import asyncio,base64,collections,glob,hashlib,io,json,os,re,subprocess,sys
from playwright.async_api import async_playwright
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('pruebas/fotos',exist_ok=True)
NOTA='pruebas/convites_vistos.json'; HECHO='pruebas/fotos/convites.json'
def huella(): return hashlib.sha256(b''.join(open(f,'rb').read() for f in ('app/convites.js','app/invita.js','app/letras.js'))).hexdigest()
XX="window.XX={"+",".join(f"get {k}(){{return {v}}}" for k,v in dict(INV="CONVITE",RJ="RJ",FE="FE",RS="RS",A="A",HAT="HAT",cvlib="cvlib",prepinv="prepinv",invi="invi").items())+"};const rurl ="
MOCK="""window.EN=[];navigator.canShare=()=>true;navigator.share=async d=>{EN.push({t:d.text,f:d.files?d.files[0].size:0})};Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>EN.push({t,f:0})},configurable:true});"""
DIB="""async([j,n,f,c])=>{const t=performance.now(),a=await XX.INV.foto(j,c,n,f),ms=performance.now()-t;return{ms,kb:a.size/1024,t:XX.INV.texto(j,c,n,f),u:await new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result.split(',')[1]);r.readAsDataURL(a)})}}"""
async def main(K):
  sueltas=bool(K); mal=[]; er=[]; ok=lambda c,m:(None if c else mal.append(m)); W=subprocess.Popen(['python3','-m','http.server','8186','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8)
  aj=open('app/app.js',encoding='utf-8').read(); assert aj.count('const rurl =')==1; aj=aj.replace('const rurl =',XX)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def nav(dia=None,sin=False):
      c=await b.new_context(viewport={'width':393,'height':792},has_touch=True,is_mobile=True,timezone_id='America/Lima',service_workers='block'); await c.add_init_script(MOCK); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300]))
      await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
      if sin: await g.route('**/convites.js',lambda r:r.abort())
      if dia: await g.clock.install(time=dia)
      await g.goto('http://localhost:8186/'); await (g.clock.run_for(700) if dia else g.wait_for_timeout(700)); return g
    g=await nav(); ok(not await g.evaluate('!!window.TTCONV'),'convites.js se cargó al abrir la app: pesa, y solo hace falta en una sala')
    await g.evaluate('XX.cvlib()'); J=await g.evaluate('XX.INV.juegos'); N=await g.evaluate('Object.fromEntries(Object.entries(XX.RJ).map(([k,v])=>[k,v.n]))')
    q=await g.evaluate('Object.keys(XX.HAT).filter(h=>!h.startsWith("f_")&&/<text/.test(XX.HAT[h])&&!XX.INV.conLetras(h))'); ok(not q,f'gorros con letras que en las invitaciones salen en blanco (LET en invita.js): {q}')
    # cada día del calendario con fiesta, de cuatro años: los textos distintos que salen
    D=await g.evaluate("""()=>{const R={};for(let d=new Date(2026,0,1,12);d.getFullYear()<2030;d.setDate(d.getDate()+1)){const f=XX.FE.cual(d);if(f)(R[f.id]??=[]).push([f,d.getFullYear(),d.getMonth()+1,d.getDate()])}return R}""")
    F=list(D); K=K or ['unicas',*F]; ok(set(J)==set(N),f'juegos con sala sin invitación: {sorted(set(N)-set(J))}'); ms=[]; kb=[]; peso=[]
    for k in F:
      for f,a,m,d in D[k]:
        for n in range(3):
          t=await g.evaluate('([f,n])=>XX.INV.texto("poker","RSND",n,f)',[f,n]); ok(not re.search(r'undefined|NaN|=>|\$\{|null',t),f'{k} {n+1}: texto roto {t[:80]}')
          for y in re.findall(r'\b20\d\d\b',t): ok(k=='anio' and int(y) in ((a,) if m==1 else (a,a+1)),f'{k} {n+1}, {d}/{m}/{a}: dice {y}')
          if re.search(r'\bhoy\b',t,re.I): ok(f['falta']==0,f'{k} {n+1}, {d}/{m}: dice "hoy" y faltan {f["falta"]} días')
    for k in K:
      f=None if k=='unicas' else next(q[0] for q in D[k] if q[0]['falta']==0); ns=[3,4] if k=='unicas' else [0,1,2]; w,h=196,245; R=-(-len(J)//13); L=Image.new('RGB',(13*(w+4),len(ns)*R*(h+4)),'#777'); vis=collections.Counter()
      for a,n in enumerate(ns):
        for i,j in enumerate(J):
          r=await g.evaluate(DIB,[j,n,f,'RSND']); q=base64.b64decode(r['u']); vis[hashlib.md5(q).hexdigest()]+=1; ms.append(r['ms']); kb.append(r['kb']); peso.append((round(r['kb']),k,j,n)); im=Image.open(io.BytesIO(q)).convert('RGB'); ok(im.size==(1080,1350),f'{k} {j}: mide {im.size}')
          L.paste(im.resize((w,h),Image.LANCZOS),(i%13*(w+4),(a*R+i//13)*(h+4))); t=r['t']; ok(t.count('*')==4 and f'Vamos a jugar {N[j]}*' in t and '*Sala RSND*' in t and len(t)<420,f'{k} {j} {n}: mensaje {t[:90]!r}')
          if sueltas: im.save(f'pruebas/fotos/convite_{k}_{a+1}_{j}.png')
      ok(max(vis.values())==1,f'{k}: hay invitaciones iguales entre juegos'); L.save(f'pruebas/fotos/convites_{k}.png')
    ok(max(kb)<2000,f'una pesa {max(kb):.0f} KB'); print(f'{len(ms)} dibujos, de {min(ms):.0f} a {max(ms):.0f} ms y de {min(kb):.0f} a {max(kb):.0f} KB; las que más pesan: {sorted(peso)[-4:]}'); await g.context.close()
    V=json.load(open(HECHO)) if os.path.exists(HECHO) else {}; V={x:y for x,y in V.items() if y==huella()}; V.update({x:huella() for x in K} if not mal else {}); json.dump(V,open(HECHO,'w'))
    # el sorteo: un día normal salen las cinco y ninguna de fiesta; en una fiesta, solo las tres suyas; nunca la misma dos veces seguidas
    PIDE="""async([j,v])=>{XX.RS.d={juego:j,sala:'RSND'};const T=[];for(let i=0;i<v;i++){XX.prepinv();const q=await XX.invi.q;await q.f;T.push(q.t.split('\\n')[0])}XX.RS.d=null;return T}"""
    async def gira(g,pr): # con el reloj congelado hay que empujarlo
      t=asyncio.ensure_future(pr)
      while not t.done(): await g.clock.run_for(50); await asyncio.sleep(.01)
      return await t
    for dia,k in (('2027-03-17T15:00:00Z',None),('2027-05-07T15:00:00Z','madre'),('2027-05-09T15:00:00Z','madre'),('2026-12-31T15:00:00Z','anio'),('2027-01-01T15:00:00Z','anio'),('2027-12-24T15:00:00Z','navidad')):
      g=await nav(dia); T=await gira(g,g.evaluate(PIDE,['ludo',24])); u=set(T); de=await g.evaluate("f=>[...Array(XX.INV.cuantas(f))].map((_,n)=>XX.INV.texto('ludo','RSND',n,f).split('\\n')[0])",await g.evaluate('XX.FE.fiesta()'))
      ok(u==set(de) and len(de)==(3 if k else 5),f'{dia[:10]}: salieron {sorted(u)}'); ok(all(x!=y for x,y in zip(T,T[1:])),f'{dia[:10]}: se repitió seguida'); print(dia[:10],k or 'día normal',dict(collections.Counter(T))); await g.context.close()
    # la medianoche del 31 con la sala abierta: lo que ya estaba dibujado hablaba del año anterior
    g=await nav('2027-01-01T04:58:00Z'); await gira(g,g.evaluate("async()=>{XX.RS.d={juego:'poker',sala:'RSND'};XX.prepinv();await (await XX.invi.q).f}")); await g.clock.run_for(4*60*1000); await gira(g,g.evaluate("async()=>{for(let i=0;i<9;i++)await XX.A.rshare()}")); E=[e['t'] for e in await g.evaluate('EN')]
    ok(len(E)==9 and not any('última' in t or 'A las doce' in t or '2026' in t for t in E) and any('2027' in t for t in E),f'pasada la medianoche: {[t[:40] for t in E]}'); print('pasada la medianoche:',sorted({t.split(chr(10))[0] for t in E})); await g.context.close()
    # si convites.js no llega, se comparte igual con las tres mesas
    g=await nav(sin=True); await g.evaluate("async()=>{XX.RS.d={juego:'poker',sala:'RSND'};for(let i=0;i<8;i++)await XX.A.rshare()}"); E=await g.evaluate('EN'); ok(len(E)==8 and all(e['f'] and 'Sala RSND' in e['t'] for e in E),f'sin convites.js: {E[:2]}'); print('sin convites.js:',sorted({e['t'].split(chr(10))[0] for e in E})); await b.close()
  finally: W.kill()
  print('errores:',er); print('MAL:',mal); return mal or er
def anota(K):
  V=json.load(open(HECHO)) if os.path.exists(HECHO) else {}; N=json.load(open(NOTA,encoding='utf-8')) if os.path.exists(NOTA) else {}; no=[k for k in K if V.get(k)!=huella()]
  if no or not K: return no or ['di cuáles miraste']
  s=open('app/invita.js',encoding='utf-8').read(); s=s[s.index('  const G = {'):]; J=re.findall(r'^    (\w+): \{ f: \[',s,re.M)
  for j in J: N[j]=sorted({*N.get(j,[]),*K})
  json.dump(dict(sorted(N.items())),open(NOTA,'w',encoding='utf-8'),ensure_ascii=False,indent=0); return []
if __name__=='__main__':
  a=[x for x in sys.argv[1:] if x!='vista']
  if 'vista' in sys.argv: f=anota(a); print('falta dibujarlas, o la app cambió después de la lámina:' if f else 'bien',f); sys.exit(1 if f else 0)
  sys.exit(1 if asyncio.run(main(a)) else 0)
