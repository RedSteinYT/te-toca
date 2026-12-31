# Lo que dicen las reacciones (app/voces.mp3): una voz de verdad convertida en criatura y revisada con un reconocedor de voz para que se entienda.
# La voz base la eligió RedStein entre cinco (31 dic 2026): aguda, un poquito acelerada y cantadita. Está en VOCES, abajo, y es la de toda frase nueva; solo un personaje que lo pida lleva otra
#   python3 pruebas/voces.py prepara                      baja una sola vez la voz (Kokoro, licencia Apache 2.0) y el reconocedor (Whisper), en ~/.cache/te-toca-voces
#   python3 pruebas/voces.py juego1 "¡Mentiroso!"         graba una frase con esa clave, probando voces y rapideces hasta que se entienda. Se pueden dar varias frases: gana la que mejor se entienda
#     voz=viejito                                         si no se dice nada, la base. Las demás: grave, viejito, juez y gps
#   python3 pruebas/voces.py rehace [juego1 …]            vuelve a grabar todas las de frases.json, o esas: sirve si cambia la voz base
#   python3 pruebas/voces.py junta                        arma app/voces.mp3 con todas (pruebas/voces/*.flac) y anota VOCES en gestos.js
#   python3 pruebas/voces.py revisa [juego1 …]            escucha cada reacción completa, con sus efectos encima, y dice cuáles no se entienden
import sys,os,re,json,glob,subprocess,difflib,unicodedata,wave,base64,asyncio
CASA=os.path.expanduser('~/.cache/te-toca-voces'); W=CASA+'/sherpa-onnx-whisper-small/'; DIR='pruebas/voces'; # cada voz: el tono en hercios, qué tan chica es la garganta, cuánto sube y baja al hablar, y qué tan rápido va. Sin garganta, es la voz grabada con el tono cambiado
VOCES={'base':(342,1.42,1.6,1.22),'grave':(262,1.3,1.5,1.16),'viejito':(.92,1.05),'juez':(1.0,1.05),'gps':(1.02,1.05)}
TXT=DIR+'/frases.json'; GES='app/gestos.js'
def prepara():
  os.makedirs(CASA,exist_ok=True); subprocess.run([sys.executable,'-m','pip','install','-q','--break-system-packages','kokoro-onnx','sherpa-onnx','soundfile','pyworld'],check=True); k='https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
  for u,f in((k+'voices-v1.0.bin','voices.bin'),(k+'kokoro-v1.0.onnx','kokoro.onnx'),('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2','w.tar.bz2')): os.path.exists(f'{CASA}/{f}') or subprocess.run(['curl','-sSL','-o',f'{CASA}/{f}',u],check=True)
  subprocess.run(['tar','xjf','w.tar.bz2'],cwd=CASA,check=True)
def oido():
  import sherpa_onnx,numpy as np; R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'small-encoder.int8.onnx',decoder=W+'small-decoder.int8.onnx',tokens=W+'small-tokens.txt',language='es',task='transcribe',num_threads=2)
  def oye(a): b=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a); s=R.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(5000),b,np.zeros(8000)]).astype(np.float32)); R.decode_stream(s); return s.result.text.strip()
  return oye
def suena(t): # cómo suena, no cómo se escribe: sin tildes ni haches, v = b, z = s, ll = y
  t=t.lower().replace('ñ','#'); t=''.join(c for c in unicodedata.normalize('NFD',t) if unicodedata.category(c)!='Mn')
  for a,b in(('11','once'),('5','cinco'),('6','seis'),('7','siete')): t=t.replace(a,b)
  t=re.sub('[^a-z#]','',t); t=re.sub('c([ei])',r's\1',t).replace('ch','%').replace('qu','k').replace('c','k').replace('%','ch').replace('h','').replace('v','b').replace('z','s').replace('ll','y').replace('w','u'); return re.sub(r'(.)\1+',r'\1',t)
def criatura(a,hz,gar,canta,rap,mujer=0): # el tono, la garganta y la melodía se cambian por separado: por eso se entiende aunque quede tan aguda
  import numpy as np,pyworld as pw; a=a.astype(np.float64); f,t=pw.harvest(a,24000,f0_floor=70,f0_ceil=500); m=np.median(f[f>0]); S,A=pw.cheaptrick(a,f,t,24000),pw.d4c(a,f,t,24000); g=np.where(f>0,hz*np.clip((np.maximum(f,1)/m)**canta,.62,1.75),0); x=np.arange(S.shape[1]); e=gar/(1.16 if mujer else 1)
  S,A=(np.array([np.interp(x/e,x,r) for r in q]).copy(order='C') for q in(S,A)); return pw.synthesize(g,S,A,24000,5.0/rap)
def cinta(a,tono,rap):
  import soundfile as sf; p,q=CASA+'/_a.wav',CASA+'/_b.wav'; sf.write(p,a,24000); subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-af',f'asetrate={24000*tono:.0f},aresample=24000,atempo={rap/tono:.4f},highpass=f=120,equalizer=f=3200:t=q:w=1:g=4','-ar','24000',q],check=True); return sf.read(q)[0]
def claro(oye,tx,b): # qué tan clara es: como se grabó, un poco más aguda y un poco más grave (cada color tiene su tono) y con ruido de fondo
  import numpy as np; b=b/np.sqrt((b*b).mean())*.14; n=np.arange(len(b)); L=[b,np.interp(np.arange(0,len(b),1.07),n,b),np.interp(np.arange(0,len(b),.93),n,b),b+np.random.default_rng(1).normal(0,.022,len(b))]; O=[oye(x) for x in L]; R=[difflib.SequenceMatcher(None,suena(tx),suena(o)).ratio() for o in O]; return sum(R)/4,O[0]
def graba(L): # L: {clave: ([frases], voz)}
  import numpy as np,soundfile as sf; from kokoro_onnx import Kokoro
  K=Kokoro(CASA+'/kokoro.onnx',CASA+'/voices.bin'); oye=oido(); mal=[]
  for k,(frases,voz) in L.items():
    mejor=None; V=VOCES[voz]
    for tx,v,s in [(tx,v,s) for tx in frases for v in('em_alex','em_santa','ef_dora') for s in(.95,1.05,.86)]:
      a,_=K.create(tx,voice=v,speed=s,lang='es-419',trim=False); e=np.sqrt(np.convolve(a*a,np.ones(120)/120,'same')); i=np.where(e>.006*max(.1,e.max()/.12))[0]; a=a[max(0,i[0]-500):i[-1]+900]
      b=criatura(a,*V,v[1]=='f') if len(V)>2 else cinta(a,*V); r,o=claro(oye,tx,b)
      if mejor is None or r>mejor[0]+.001: mejor=(r,tx,o,b,v,s)
      if r>.985: break
    r,tx,o,b,v,s=mejor; sf.write(f'{DIR}/{k}.flac',b/np.abs(b).max()*.89,24000); T=json.load(open(TXT,encoding='utf-8')); T[k]=[tx,voz]; json.dump(dict(sorted(T.items())),open(TXT,'w',encoding='utf-8'),ensure_ascii=False,indent=0); print(f'{"bien" if r>.9 else "MAL "} {k}: «{tx}» se oye «{o}» (claridad {r:.0%}), {len(b)/24000:.2f} s, {v} {s}',flush=True); r<.9 and mal.append(k)
  print(len(L),'frases;','no se entienden: '+' '.join(mal) if mal else 'todas se entienden'); return mal
def junta():
  import numpy as np,soundfile as sf; T=[np.zeros(4800)]; V={}; t=.2
  for f in sorted(glob.glob(DIR+'/*.flac')):
    a,_=sf.read(f); e=np.sqrt(np.convolve(a*a,np.ones(480)/480,'same')); q=a[e>.12*e.max()]; a=np.tanh(a*(.17/np.sqrt((q*q).mean()))*1.15)/1.15; a=a/max(1,np.abs(a).max()/.95); a[:60]*=np.linspace(0,1,60); a[-600:]*=np.linspace(1,0,600); V[os.path.basename(f)[:-5]]=(round(t,3),round(len(a)/24000,2)); T+=[a,np.zeros(4320)]; t+=len(a)/24000+.18
  sf.write(CASA+'/_v.wav',np.concatenate(T),24000); subprocess.run(['ffmpeg','-y','-v','error','-i',CASA+'/_v.wav','-c:a','libmp3lame','-b:a','64k','-cutoff','11500','-ac','1','-ar','24000','-map_metadata','-1','app/voces.mp3'],check=True)
  s=open(GES,encoding='utf-8').read(); q='    const VOCES = { '+', '.join(f'{k}: [{a:g}, {b:g}]' for k,(a,b) in V.items())+' };\n'; open(GES,'w',encoding='utf-8').write(re.sub(r'    const VOCES = \{.*\};\n',lambda m:q,s)); print(len(V),'frases,',round(t),'s,',os.path.getsize('app/voces.mp3')//1024,'KB')
async def ondas(ks,n):
  from playwright.async_api import async_playwright
  S=subprocess.Popen([sys.executable,'-m','http.server','8188','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); await g.goto('http://localhost:8188/'); await g.add_script_tag(url='/gestos.js')
      R=await g.evaluate('''async([ks,n])=>{const SR=24000,O={},F=()=>window.TTF({on:()=>true,T:()=>'<svg></svg>',cols:['#D93A30'],buzz(){}}),Y=F();let fr;Y.SND.voces();while(!((fr=Y.SND.voces()) instanceof AudioBuffer))await new Promise(r=>setTimeout(r,100));for(const k of ks){const o=new OfflineAudioContext(1,SR*3,SR),X=F();X.arma(o);X.SND.voces(fr);o.suspend(.1).then(()=>{X.SND.gesto(k,n);o.resume()});const d=(await o.startRendering()).getChannelData(0),z=new Int16Array(d.length);for(let i=0;i<z.length;i++)z[i]=Math.max(-1,Math.min(1,d[i]))*32767;let s='';new Uint8Array(z.buffer).forEach(b=>s+=String.fromCharCode(b));O[k]=btoa(s)}return O}''',[ks,n]); await b.close(); return R
  finally: S.kill()
def revisa(L):
  import numpy as np; T=json.load(open(TXT,encoding='utf-8')); s=open(GES,encoding='utf-8').read(); s=s[s.index('    const D = {'):]; oye=oido(); D={}
  for l in re.findall(r'(\w+): \(\) => \{ (.*?) \}(?=, \w+: \(\) =>|,?$)',s,re.M): # la frase completa de cada reacción, en el orden en que se dice
    q=re.findall(r'dice\("(\w+)"',l[1]); q=[x for i,x in enumerate(q) if x not in q[:i]]
    if q and l[0]!='agua2': D[l[0]]=' '.join(T[x][0] for x in q)
  D={k:v for k,v in D.items() if not L or k in L}; mal=[]
  for n in(0,3):
    R=asyncio.run(ondas(list(D),n))
    for k,t in D.items(): a=np.frombuffer(base64.b64decode(R[k]),np.int16)/32768; o=oye(a); x=suena(t); r=sum(b.size for b in difflib.SequenceMatcher(None,x,suena(o)).get_matching_blocks() if b.size>1)/len(x); r<(.8 if not n else .6) and (mal.append(k),print(f'{k}{" repetida" if n else ""}: «{t}» se oye «{o}»',flush=True))
  print(len(D),'reacciones que hablan;','no se entienden: '+' '.join(sorted(set(mal))) if mal else 'todas se entienden'); return mal
if __name__=='__main__':
  a=sys.argv[1:] or ['']; voz=next((x[4:] for x in a if x.startswith('voz=')),'base'); a=[x for x in a if not x.startswith('voz=')]
  if a[0]=='prepara': prepara()
  elif a[0]=='junta': junta()
  elif a[0]=='revisa': sys.exit(1 if revisa(a[1:]) else 0)
  elif a[0]=='rehace': T=json.load(open(TXT,encoding='utf-8')); sys.exit(1 if graba({k:([t],v) for k,(t,v) in T.items() if not a[1:] or k in a[1:]}) else 0)
  elif len(a)>1: sys.exit(1 if graba({a[0]:(a[1:],voz)}) else 0)
  else: print(open(__file__,encoding='utf-8').read().split('\nimport')[0])
