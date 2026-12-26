# Arma la página web (carpeta docs) a partir de app/: agrega configuración, instalación y copia sin conexión.
import os,shutil,hashlib,json,sys,datetime,glob
NUM='1.1.9' # número de versión: se sube a mano cuando hay algo grande
# ---------- Protocolo: ningún juego se publica incompleto ----------
# Con sala: su invitación (imagen en las tres mesas y mensaje) y su pantalla de "Conectando". Todos: su personaje en las imágenes de compartir la app
def protocolo(d='app'):
    import re
    L=lambda f:open(f'{d}/{f}',encoding='utf-8').read(); A,J,T,I,E=(L(f) for f in('app.js','juegos.js','letras.js','invita.js','espera.js')); rj=A[A.index('const RJ = {'):]; rj=rj[:rj.index('\n};')]
    con=set(re.findall(r'^  alta\("(\w+)"',J+'\n'+T,re.M))|set(re.findall(r'^  (\w+): \{ n:',rj,re.M))|set(re.findall(r'^RJ\.(\w+) = \{',A,re.M))
    gru=J[J.index('const GRU = '):]; gru=gru[:gru.index('\n')]; todos=set(re.findall(r'"(\w+)"',''.join(re.findall(r'\[("\w+"(?:, "\w+")*)\]\]',gru))))
    esc=lambda t:(lambda q:set(re.findall(r'"(\w+)"',q[:q.index('\n    }')])))(I[I.index('// '+t):]); el=I[I.index('EL = {'):]; el=set(re.findall(r'(\w+): \[\(?\w*\)? ?=>|(\w+): \[f =>',el[:el.index('\n  };')])); el={x or y for x,y in el}
    F=[f'{j}: falta {q}' for q,h,n in(('su invitación de sala (G en invita.js)',set(re.findall(r'^    (\w+): \{ f: \[',I,re.M)),con),('su pantalla de Conectando (E en espera.js)',set(re.findall(r'^    (\w+): \{ son:',E,re.M)),con),('su personaje (EL en invita.js)',el,todos),('salir en la imagen de la combi',esc('La combi'),todos),('salir en la imagen de Se fue la luz',esc('Se fue la luz'),todos)) for j in sorted(n-h)]
    # Dos juegos con el mismo nombre de acción: el segundo anula al primero sin avisar (pasó con Lobo y Escalera)
    B=''.join(re.findall(r'^(?:const A = |Object\.assign\(A, )\{$.*?^\}\)?;',A,re.M|re.S)); pro=set(re.findall(r'(?:^  |[;})\]\w"], )(\w+): (?:async )?(?:\(|\w+ =>)',B,re.M)); otros=[(x,os.path.basename(f)) for f in sorted(glob.glob(d+'/*.js')) for x in re.findall(r'\bA\.(\w+) = (?!=)',open(f,encoding='utf-8').read())]
    F+=[f'{x}: ese nombre de acción ya existe y {f} lo pisa' for i,(x,f) in enumerate(otros) if x in pro or x in [y for y,_ in otros[:i]]]
    if len(pro)<200: F.append(f'no pude leer las acciones: {len(pro)}')
    if len(con)<18 or len(todos)<22: F.append(f'no pude leer la lista de juegos: {len(con)} con sala, {len(todos)} en total')
    return con,todos,F
_c,_t,_f=protocolo()
if _f: sys.exit('NO SE PUBLICA. Protocolo incompleto:\n  '+'\n  '.join(_f))
print(f'protocolo completo: {len(_t)} juegos, {len(_c)} con sala')
SALAS=sys.argv[1] if len(sys.argv)>1 else "https://te-toca-salas.onrender.com"; PAG=sys.argv[2] if len(sys.argv)>2 else "https://redsteinyt.github.io/te-toca/"; D=sys.argv[3] if len(sys.argv)>3 else "docs"
_f=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5))); VER=os.environ.get('TT_VER') or f"{_f.day} {'ene feb mar abr may jun jul ago sep oct nov dic'.split()[_f.month-1]}, {_f:%H:%M}"
shutil.rmtree(D,ignore_errors=True); shutil.copytree('app',D); shutil.copytree('iconos',D+'/iconos')
open(D+'/config.js','w').write(f'window.TT_SALAS = "{SALAS}"; window.TT_PAGINA = "{PAG}"; window.TT_WEB = true; window.TT_VER = "{VER}"; window.TT_NUM = "{NUM}";\n')
h=open(D+'/index.html').read(); h=h.replace('<link rel="stylesheet" href="app.css">','<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="iconos/180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Te Toca">\n<meta name="description" content="Muchos juegos para reuniones familiares, con o sin internet.">\n<meta property="og:title" content="Te Toca"><meta property="og:description" content="Muchos juegos para reuniones familiares, con o sin internet."><meta property="og:image" content="'+PAG+'iconos/vista.png">\n<link rel="stylesheet" href="app.css">')
import re; h=re.sub(r'<link rel="icon"[^>]*>','<link rel="icon" href="iconos/192.png">',h); h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h); open(D+'/index.html','w').write(h)
json.dump(dict(name="Te Toca",short_name="Te Toca",description="Juegos para reuniones familiares",lang="es",start_url="./",scope="./",display="standalone",categories=["games"],background_color="#8FE3C4",theme_color="#8FE3C4",icons=[dict(src="iconos/192.png",sizes="192x192",type="image/png"),dict(src="iconos/512.png",sizes="512x512",type="image/png"),dict(src="iconos/512m.png",sizes="512x512",type="image/png",purpose="maskable")],screenshots=[dict(src=f"iconos/foto-{i}.webp",sizes="1080x2160",type="image/webp",form_factor="narrow",label=t) for i,t in enumerate(("Muchos juegos para la familia","Misterio en la mansión","La Burra","Ludo"),1)]),open(D+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
open(D+'/.nojekyll','w').close()
F=sorted(os.path.relpath(os.path.join(r,f),D) for r,_,fs in os.walk(D) for f in fs if f not in('sw.js','.nojekyll') and not f.startswith('foto-')) # las fotos son solo para el aviso de instalar: no se guardan sin conexión
v=hashlib.sha256(b''.join(open(D+'/'+f,'rb').read() for f in F)).hexdigest()[:12]
H={f:hashlib.sha256(open(D+'/'+f,'rb').read()).hexdigest()[:16] for f in F}; H={'./':H['index.html'],**H}
open(D+'/sw.js','w').write('// Guarda todo Te Toca en el celular. Se genera con construir.py\nconst V = "tetoca-%s", F = %s;\n'%(v,json.dumps(H)))
open(D+'/sw.js','a').write('''// Al actualizar solo baja lo que cambió: lo demás se copia de lo que ya está guardado
const hu = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
const trae = async (c, viejos, f) => {
  if (await c.match(f)) return;
  for (const o of viejos) { const r = await o.match(f); if (r && await hu(await r.clone().arrayBuffer()) === F[f]) return c.put(f, r); }
  for (let i = 0; ; i++) try {
    const r = await fetch(new Request(f + "?v=" + F[f], { cache: "reload" })); if (!r.ok) throw 0;
    if (await hu(await r.clone().arrayBuffer()) !== F[f]) throw 1; return await c.put(f, r);
  } catch (e) { if (i > 3) throw e; await new Promise(k => setTimeout(k, 1500 * (i + 1))); }
};
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(V), viejos = await Promise.all((await caches.keys()).filter(k => k.startsWith("tetoca-") && k !== V).reverse().map(k => caches.open(k))), L = Object.keys(F);
  await Promise.all(Array.from({ length: 6 }, async () => { while (L.length) await trae(c, viejos, L.shift()); })); await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("tetoca-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
''')
print(len(F),'archivos',round(sum(os.path.getsize(D+'/'+f) for f in F)/1e6,1),'MB versión',v)
