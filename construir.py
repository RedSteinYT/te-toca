# Arma la página web (carpeta docs) a partir de app/: agrega configuración, instalación y copia sin conexión.
import os,re,shutil,hashlib,json,sys,datetime,glob
NUM='2.7.0' # número de versión: se sube a mano cuando hay algo grande
# ---------- Protocolo: ningún juego se publica incompleto ----------
# Con sala: su invitación (imagen en las tres mesas y mensaje) y su pantalla de "Conectando". Todos: su personaje en las imágenes de compartir la app
def protocolo(d='app'):
    import re
    L=lambda f:open(f'{d}/{f}',encoding='utf-8').read(); A,J,T,I,E=(L(f) for f in('app.js','juegos.js','letras.js','invita.js','espera.js')); rj=A[A.index('const RJ = {'):]; rj=rj[:rj.index('\n};')]
    con=(lambda q:set(re.findall(r'^  alta\("(\w+)"',q,re.M))-{x[0] for x in re.findall(r'^  alta\("(\w+)"(.*?)^  \}\);',q,re.M|re.S) if 'sinsala: 1' in x[1]})('\n'.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(d+'/*.js'))))|set(re.findall(r'^  (\w+): \{ n:',rj,re.M))|set(re.findall(r'^RJ\.(\w+) = \{',A,re.M))
    gru=J[J.index('const GRU = '):]; gru=gru[:gru.index('\n')]; todos=set(re.findall(r'"(\w+)"',''.join(re.findall(r'\[("\w+"(?:, "\w+")*)\]\]',gru))))
    esc=lambda t:(lambda q:todos if 'Object.keys(EL)' in q else set(re.findall(r'"(\w+)"',q)))((lambda q:q[:q.index('\n    }')])(I[I.index('// '+t):])); el=I[I.index('EL = {'):]; el=set(re.findall(r'(\w+): \[\(?\w*\)? ?=>|(\w+): \[f =>',el[:el.index('\n  };')])); el={x or y for x,y in el}
    F=[f'{j}: falta {q}' for q,h,n in(('su invitación de sala (G en invita.js)',set(re.findall(r'^    (\w+): \{ f: \[',I,re.M)),con),('su pantalla de Conectando (E en espera.js)',set(re.findall(r'^    (\w+): \{ son:',E,re.M)),con),('su personaje (EL en invita.js)',el,todos),('salir en la imagen de la combi',esc('La combi'),todos),('salir en la imagen de Se fue la luz',esc('Se fue la luz'),todos)) for j in sorted(n-h)]
    # Lo que comparten los juegos se explica una sola vez, en la guía. Cada ayuda dice arriba cuántos juegan y cómo, y cuenta solo lo suyo
    U=L("guia.js"); de=U[U.index("const DE = {"):]; de=set(re.findall(r'(\w+): "',de[:de.index("\n  const DATO")])); F+=[f'{j}: falta cuántos juegan y cómo, para su "Cómo se juega" (DE en guia.js)' for j in sorted(todos-de)]
    # Todo juego se encuentra: en una categoría del inicio, por lo menos ("Para jugar solo" y "De a dos" se arman solas y no cuentan), y con los otros nombres con que la gente lo busca
    N=L('inicio.js'); ca=re.findall(r'\n    \["(\w+)", "([^"]+)", \(\) => \[([^\]]*)\]',N); en={x for _,_,l in ca for x in re.findall(r'"(\w+)"',l)}; al=N[N.index('const ALIAS = {'):]; al=dict(re.findall(r'(\w+): "([^"]*)"',al[:al.index('\n  };')])); cara=N[N.index('const CARA = {'):]; cara=set(re.findall(r'\n    (\w+): \(\) =>',cara[:cara.index('\n  };')])); todas=re.findall(r'\n    \["(\w+)", "',N)
    F+=[f'{j}: falta su categoría en el inicio (CATE en inicio.js)' for j in sorted(todos-en)]+[f'{j}: está en una categoría y no es un juego (CATE en inicio.js)' for j in sorted(en-todos)]+[f'{j}: falta con qué otros nombres lo busca la gente (ALIAS en inicio.js)' for j in sorted(todos) if not al.get(j)]+[f'{k}: falta la mascota de esa categoría (CARA en inicio.js)' for k in todas if k not in cara]+([] if len(todas)>7 and len(ca)>5 else [f'no pude leer las categorías del inicio: {len(todas)}'])
    # Dos juegos con el mismo nombre de acción: el segundo anula al primero sin avisar (pasó con Lobo y Escalera)
    B=''.join(re.findall(r'^(?:const A = |Object\.assign\(A, )\{$.*?^\}\)?;',A,re.M|re.S)); pro=set(re.findall(r'(?:^  |[;})\]\w"], )(\w+): (?:async )?(?:\(|\w+ =>)',B,re.M)); otros=[(x,os.path.basename(f)) for f in sorted(glob.glob(d+'/*.js')) for x in re.findall(r'\bA\.(\w+) = (?!=)',open(f,encoding='utf-8').read())]
    F+=[f'{x}: ese nombre de acción ya existe y {f} lo pisa' for i,(x,f) in enumerate(otros) if x in pro or x in [y for y,_ in otros[:i]]]
    # Dos mensajes con la misma clave: el segundo tapa al primero (la pista de Sopa de letras tapó la de Escalera)
    men=[(k,os.path.basename(f)) for f in sorted(glob.glob(d+'/*.js')) for q in re.findall(r'(?:Object\.assign\(RE, \{|const RE = \{)(.*?)\}\)?;',open(f,encoding='utf-8').read(),re.S) for k in re.findall(r'(\w+): "',q)]; F+=[f'{k}: {f} tiene un mensaje con una clave que ya existe, y tapa al otro' for i,(k,f) in enumerate(men) if k in [x for x,_ in men[:i]]]
    # Una clase que se pone con condición (${x ? "clase" : ""}) y que en app.css ya es otra cosa: la viste de esa otra cosa (pasó con .lle, que pintaba de amarillo la escalera al llegar, y con .rev en Bingo)
    css=re.sub(r'@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}','',L('app.css')); solas={q[1] for m in re.finditer(r'([^{};]+)\{[^}]*\}',css) for x in m[1].split(',') if (q:=re.fullmatch(r'\s*\.([\w-]+)\s*',x))}; BIEN={'pop','pc mine','pc now2','btn rok','ppg top','sdc fi'}
    for f in sorted(glob.glob(d+'/*.js')):
        t=open(f,encoding='utf-8').read()
        for m in re.finditer(r'class="([\w-]+)[\w -]*(\$\{)',t):
            j=i=m.start(2); n=0
            while j<min(len(t),i+400) and not(t[j]=='"' and not n): n+=(t[j]=='{')-(t[j]=='}'); j+=1
            for b in re.findall(r'["\' ]([a-z][a-z0-9-]*)(?=["\' ])',t[i:j]):
                q=f'{m[1]} {b}'
                if b in solas and b!=m[1] and b not in BIEN and q not in BIEN: BIEN.add(q); F.append(f'.{b}: {os.path.basename(f)} se la pone a .{m[1]}, y en app.css .{b} ya es otra cosa')
    # Lo mismo con las que se ponen después, con classList: la campana del inicio sonaba con .sue, que ya era el cartel de ¡Dilas! de Subasta, y salía ancha y con el dibujo chiquito hasta redibujarse
    junta={b for m in re.finditer(r'([^{};]+)\{',css) for _,b in re.findall(r'([.#][\w-]+)\.([\w-]+)',m[1])}
    F+=[f'.{c}: {os.path.basename(f)} se la pone a algo que ya tiene su clase, y en app.css .{c} ya es otra cosa' for f in sorted(glob.glob(d+'/*.js')) for c in sorted({x for m in re.findall(r'classList\.(?:add|toggle)\(([^)]*)\)',open(f,encoding='utf-8').read()) for x in re.findall(r'"([\w-]+)"',m)}) if c in solas and c in junta]
    # Dos animaciones con el mismo nombre: vale la última y la otra se mueve mal sin avisar (pasó con el 3, 2, 1 y con las letras de Conectando)
    kf=re.findall(r'@keyframes ([\w-]+)',L('app.css')); F+=[f'{k}: hay dos animaciones con ese nombre en app.css, y la segunda anula a la primera' for k in sorted({k for k in kf if kf.count(k)>1})]
    if len(men)<60: F.append(f'no pude leer los mensajes de error: {len(men)}')
    # Toda fiesta saluda en la página de computadora, y ningún año se escribe a mano: sale de la fecha (f.y, y @@ en los dibujos)
    fe=open(d+'/festivos.js',encoding='utf-8').read(); fi=re.findall(r'^    (\w+): \{\s*(?:mini: 1, )?n: "[^"]*", (sal: )?',fe,re.M); F+=[f'{k}: falta su saludo (sal) para la página de computadora' for k,x in fi if not x]+[f'festivos.js: el año {a} está escrito a mano; usa f.y' for a in re.findall(r'(?<![#\w.])20[2-9]\d(?![\w.])',fe)]
    # Las clases de la página de computadora no se repiten en la app: sus estilos se pisan (pasó con .pcs y las cartas del Poker)
    pcl=lambda f:set(re.findall(r'\bpc[a-z0-9]+\b',' '.join(re.findall(r'class="([^"]*)"',open(f,encoding='utf-8').read())))); F+=[f'.{c}: la usan pc.js y {os.path.basename(f)}, y un estilo pisa al otro' for f in sorted(glob.glob(d+'/*.js')) if not f.endswith('/pc.js') for c in sorted(pcl(f)&pcl(d+'/pc.js'))]
    # Un celular que aún no se actualizó no puede entrar a la sala de un juego que no conoce: el servidor le pide actualizar (PIDE en server.js)
    V=open(d+'/../servidor/server.js',encoding='utf-8').read(); pide=dict(re.findall(r'(\w+): (\d+)',re.search(r'PIDE = \{([^}]*)\}',V)[1])); mio=int(re.search(r'JSON\.stringify\(\{ ver: (\d+),',A)[1]); VIE={'bingo','probable','impostor','trivia','poker','burra','locos','dados','cuatro','damas','ajedrez','naval','ludo','bj','pinta'}
    F+=[f'{j}: falta en PIDE, en servidor/server.js, con la versión mínima del celular (y súbela en app.js: ver)' for j in sorted(con-VIE-set(pide))]+[f'{j}: PIDE pide la versión {n} y app.js dice que es la {mio}' for j,n in pide.items() if int(n)>mio]
    # Las reglas son las mismas en el celular y en el servidor: si un archivo cambia en un lado y no en el otro, la sala juega distinto que la app
    F+=[f'{b}: app/{b} y servidor/{b} tienen que ser iguales' for f in sorted(glob.glob(d+'/../servidor/*.js')) if (b:=os.path.basename(f)) not in('juegos.js','reacciones.js') and os.path.exists(f'{d}/{b}') and open(f,'rb').read()!=open(f'{d}/{b}','rb').read()]
    # Los nonogramas se pintan al terminar: cada dibujo de tableros.js necesita su pixel art en pixeles.js. Y el deslizante, tantos dibujos como dice el motor
    X,B=L('pixeles.js'),L('tableros.js'); nb=re.search(r'NO: \{ (.*)',B)[1]
    for l in(5,10,15):
        a=[x.split('|')[0] for x in re.search(rf'\b{l}: "([^"]*)"',nb)[1].split('~')]; b=[x.split('|') for x in re.findall(r'^    "([^"]+)"',X[X.index(f'\n  {l}: ['):X.index('\n  ]',X.index(f'\n  {l}: ['))],re.M)]
        F+=[f'nonograma «{n}» de {l}: falta su pixel art en pixeles.js' for n in a if n not in[x[0] for x in b]]+[f'nonograma «{x[0]}» de {l}: su pixel art no es de {l} × {l}' for x in b if [len(r) for r in x[2].split()]!=[l]*l]
        if a!=[x[0] for x in b]: F.append(f'nonogramas de {l}: tableros.js y pixeles.js no llevan los mismos dibujos en el mismo orden')
        if len(a)!=len(set(a)): F.append(f'nonogramas de {l}: hay nombres repetidos')
    nd,md=len(re.findall(r'^    \["[^"]+", `',L('dibujos.js'),re.M)),int(re.search(r'const DIB = (\d+);',L('motores2.js'))[1])
    if nd!=md: F.append(f'el deslizante tiene {nd} dibujos en dibujos.js y motores2.js dice {md} (DIB)')
    if len(pro)<200: F.append(f'no pude leer las acciones: {len(pro)}')
    if len(con)<18 or len(todos)<22: F.append(f'no pude leer la lista de juegos: {len(con)} con sala, {len(todos)} en total')
    return con,todos,F
# ---------- Protocolo de las rachas: un juego con reto diario evoluciona entero, o no se publica ----------
# La lista de juegos con racha es DIARIO, en letras.js. La explicación completa está en el README, en "Agregar un juego con racha"
def firma(d='app'): return hashlib.sha256(open(f'{d}/racha.js','rb').read()).hexdigest() # con qué racha.js se dibujaron las notificaciones
def rachas(d='app',yo=None,raiz='.'):
    import re
    L=lambda f:open(f,encoding='utf-8').read(); R,T,J,E,V=(L(f'{d}/{f}') for f in('racha.js','letras.js','juegos.js','espera.js','avisos.js')); yo=yo or L(__file__); P=L(raiz+'/pruebas/rachas.py'); T='\n'.join([T]+[x for x in (L(f) for f in sorted(glob.glob(d+'/*.js')) if os.path.basename(f) not in('letras.js','juegos.js')) if '\n  alta("' in x]) # cada juego puede vivir en su propio archivo
    m=re.search(r'const DIARIO = \{([^}]*)\}',T); con=re.findall(r'(\w+):',m[1]) if m else []; F=[] if len(con)>1 else ['no pude leer los juegos con racha (DIARIO en letras.js)']
    # los que muestran un reto del día sin estar en la lista
    F+=[f'{j}: tiene reto del día, pero no está en DIARIO (letras.js)' for j in sorted(set(re.findall(r'(?:cuadroDia|bandaR)\("(\w+)"',T+J))-set(con))]
    def trozo(s,a,z): i=s.find(a); return s[i:s.find(z,i)] if i>=0 else ''
    def lista(s,j): q=re.search(r'\b'+j+r': \[((?:\s*"(?:[^"\\]|\\.)*",?)*)\s*\]',s); return re.findall(r'"((?:[^"\\]|\\.)*)"',q[1]) if q else []
    n8=len(json.loads(re.search(r'const UMB = (\[[^\]]*\])',R)[1])); D=json.loads(re.search(r'const DIAS = (\[[^\]]*\])',yo)[1])
    if json.loads(re.search(r'const UMB = (\[[^\]]*\])',R)[1])!=D: F.append('las etapas de racha.js (UMB) y las de la notificación (DIAS en construir.py) no son las mismas')
    nom,piel,mun,dice=trozo(R,'const NOMB =','\n'),trozo(R,'const PIEL =','\n  };'),trozo(R,'const MUNDO =','\n  };'),trozo(yo,'DICE = '+'{','] };')+']'; jue=trozo(yo,'JUEGO = '+'{','}'); base=trozo(R,'const BASE =','}')
    for j in con:
        o=trozo(J+'\n'+T,f'\n  alta("{j}"','\n  });'); n=re.search(r'\bn: "([^"]+)"',o); n=n[1] if n else '?'; pi,mu=trozo(piel,f'\n    {j}: [','\n    ]'),trozo(mun,f'\n    {j}: [','\n    ]'); lle=trozo(V,'const lleva =',';')
        for b,q in((len(set(lista(nom,j)))==n8,f'{n8} nombres de etapa distintos (NOMB en racha.js)'),
          (pi.count('\n      { c: ')==n8-1 and '[null' in pi,f'el traje de su mascota en las {n8} etapas (PIEL en racha.js)'),(len(re.findall(r'\n      \{ (?:m|b): ',mu))==n8,f'su mundo en las {n8} etapas (MUNDO en racha.js)'),(f'{j}:' in base,'el color de su mascota (BASE en racha.js)'),
          (f'cuadroDia("{j}"' in o,'el reto del día y su racha en los ajustes (cuadroDia)'),(f'bandaR("{j}"' in o,'la racha en la pantalla final (bandaR)'),(f'MA("{j}", "yay"' in o,'su mascota evolucionada en la pantalla final (MA)'),('K.retos()' in L(d+'/guia.js') and 'lista: () => Object.keys(DIARIO)' in T,'su racha en la guía y en su ayuda (K.retos en guia.js)'),
          (f'TJ.reto.mascota("{j}"' in E,'su mascota evolucionada en la pantalla de Conectando (espera.js)'),(f'"{j}"' in lle,'abrir el reto desde la notificación (lleva en avisos.js)'),('RETO.fichas()' in trozo(V,'A.lavcam =','\n') and 'Object.keys(DIARIO)' in trozo(T,'fichas: () =>','\n'),'su ficha en la campana, para elegir si se lo recuerdan (RETO.fichas en A.lavcam)'),
          (f'{j}: "{n}"' in jue,'su nombre en la notificación, igual que en el juego (JUEGO en construir.py)'),(len(set(lista(dice,j)))==n8,f'una frase de notificación por etapa (DICE en construir.py)'),
          (all(os.path.exists(f'{raiz}/iconos/aviso/{j}-{i}.{x}') for i in range(n8) for x in('png','jpg')),'los dibujos de su notificación: python3 pruebas/dibujos_aviso.py'),(f"'{j}':" in trozo(P,'ACABA={','}'),'su forma de terminar el reto (ACABA en pruebas/rachas.py)')):
            if not b: F.append(f'{j}: falta {q}')
    f=raiz+'/pruebas/dibujos_aviso.sha256'
    if not os.path.exists(f) or L(f).strip()!=firma(d): F.append('cambió racha.js y las notificaciones siguen con los dibujos de antes: python3 pruebas/dibujos_aviso.py')
    return con,F
# ---------- Protocolo de las festividades: una fiesta se viste entera, o no se publica ----------
# El calendario es CAL y los diseños son F, en festivos.js. La explicación está en el README, en "Agregar una festividad"
def fiestas(d='app',raiz='.'):
    import re
    L=lambda f:open(f,encoding='utf-8').read(); S,M,P=L(f'{d}/festivos.js'),L(f'{d}/fiesta.js'),L(raiz+'/pruebas/festivos.py'); i=S.find('const CAL ='); c=S[i:S.find('\n  };',i)]; con=list(dict.fromkeys(re.findall(r'(?:\[|dos\()"(\w+)",',c)))
    i=S.find('\n  const F = {'); f=S[i:S.find('\n  };',i)]; D={q[0]:q[1] for q in re.findall(r'\n    (\w+): \{(.*?)(?=\n    \w+: \{|\n    //|$)',f,re.S)}; i=M.find('const JIN = {'); j=set(re.findall(r'\n    (\w+): \(\) =>',M[i:M.find('\n  };',i)])); cal=re.search(r"E=\{'anio'.*",P); cal=cal[0] if cal else ''
    TODO={'n':'su nombre','di':'lo que dice la cinta','cin':'los colores de la cinta','o':'el objeto que reemplaza a la "o" del logo','conf':'su confeti'}; GRAN={'fon':'el color de los menús','cie':'los dos colores del cielo','sue':'el color del suelo, que sigue hasta abajo en pantallas anchas','let':'los colores de las letras','bor':'el borde del logo','som':'la sombra del logo','esc':'el paisaje','duo':'los dos personajes','tira':'la tira de las tarjetas y ventanas','pat':'el dibujo de fondo de los menús','cae':'lo que cae del cielo'}
    F=[] if len(con)>15 and len(D)>15 else [f'no pude leer las fiestas de festivos.js: {len(con)} en CAL, {len(D)} en F']
    for k in con:
        if k not in D: F.append(f'{k}: está en el calendario y no tiene diseño (F en festivos.js)'); continue
        F+=[f'{k}: falta {t} ({q} en festivos.js)' for q,t in {**TODO,**({} if 'mini: 1' in D[k] else GRAN)}.items() if not re.search(r'(?:^|[\s,{])'+q+r'(?:: |\()',D[k])]
        if k not in j: F.append(f'{k}: falta su tonada (JIN en fiesta.js)')
        if f"'{k}':" not in cal and f"d['{k}']" not in P: F.append(f'{k}: falta su fecha en pruebas/festivos.py')
    F+=[f'{k}: tiene diseño y no está en el calendario (CAL en festivos.js)' for k in D if k not in con]
    return con,F
# ---------- Todo juego se mira vestido de cada fiesta ----------
# Quien agrega un juego, una fiesta o cambia los colores de una, mira las láminas de pruebas/juego_fiestas.py y las anota. Está en el README, en "Agregar un juego"
def vistas(todos,d='app',raiz='.'):
    import sys; sys.path.insert(0,raiz+'/pruebas'); from vestidos import vestidos,VISTAS
    F=vestidos(d); V=json.load(open(f'{raiz}/{VISTAS}',encoding='utf-8')) if os.path.exists(f'{raiz}/{VISTAS}') else {}; M=[]
    if len(F)<13: M.append(f'no pude leer los colores de las fiestas: {len(F)}')
    for j in sorted(todos):
        x=[k for k in F if V.get(j,{}).get(k)!=F[k]]
        if x: M.append(f"{j}: falta mirarlo con {'todas las fiestas' if len(x)==len(F) else ', '.join(x)} (python3 pruebas/juego_fiestas.py {j})")
    return M
# ---------- De noche ----------
# app/noche.css sale de app/app.css (noche.py) y se guarda ya hecho: si cambian los estilos de día y nadie lo rehace, lo nuevo se queda sin su noche. Está en el README, en "Modo noche"
def denoche(todos,d='app',raiz='.'):
    import sys; sys.path.insert(0,raiz); import noche as N
    L=lambda f:open(f,encoding='utf-8').read(); H=L(d+'/index.html'); F=[] if L(d+'/noche.css')==N.arma(d) else ['cambiaron los estilos y la noche quedó atrás: python3 noche.py']
    if not re.search(r'href="app\.css"><link rel="stylesheet" href="noche\.css" id="noche" media="not all">\n<script>',H): F.append('index.html: noche.css va justo después de app.css, apagada, y con la línea que la enciende antes de dibujar')
    f=raiz+'/pruebas/noche_vistas.json'; V=json.load(open(f,encoding='utf-8')) if os.path.exists(f) else []
    return F+[f'{j}: falta mirarlo de noche (python3 pruebas/noche.py {j}, y ver pruebas/fotos/noche_{j}.png)' for j in sorted(set(todos)-set(V))]
# ---------- Invitaciones a una sala ----------
# Un día normal salen al azar 5 por juego: las 3 mesas y sus 2 únicas. En una fiesta solo salen las 3 de esa fiesta, que sirven para todos los juegos.
# Si a un juego o a una fiesta le faltara una, compartir fallaría ese día. Está en el README, en "Invitaciones para compartir una sala"
def convites(con,fes,d='app',raiz='.'):
    S=open(d+'/convites.js',encoding='utf-8').read(); F=[]
    def trozos(ini,fin,item): # las invitaciones de cada lista, una por una
        R={}
        for m in re.finditer(ini,S,re.M):
            t=S[m.end():]; t=t[:t.index(fin)]; p=[x.start() for x in re.finditer(item,t,re.M)]; R[m[1]]=[t[a:b] for a,b in zip(p,p[1:]+[len(t)])]
        return R
    U=trozos(r'^    (\w+): \[$','\n    ]',r'^      \{ t: '); X=trozos(r'^  FES\.(\w+) = \[$','\n  ];',r'^    \{ t: ')
    F+=[f'{j}: tiene {len(U.get(j,[]))} de sus 2 invitaciones únicas (UNI)' for j in sorted(con) if len(U.get(j,[]))!=2]+[f'{k}: tiene {len(X.get(k,[]))} de sus 3 invitaciones de fiesta (FES)' for k in sorted(fes) if len(X.get(k,[]))!=3]+[f'{k}: hay invitaciones de una fiesta que no existe' for k in sorted(set(X)-set(fes))]
    for q,L in list(U.items())+list(X.items()):
        for n,t in enumerate(L,1):
            if not re.search(r'\brotulo\(|\bCOD\b|Código de la sala',t): F.append(f'{q}, invitación {n}: falta que diga "Código de la sala" junto a las letras')
            if not re.search(r'\bdi: ',t): F.append(f'{q}, invitación {n}: falta su mensaje (di)')
            if re.search(r'[a-zá-úñA-Z,:¡¿] (?!2048)20[2-9]\d(?!\d)|["`>¡¿](?!2048)20[2-9]\d["`<!?,.]',t): F.append(f'{q}, invitación {n}: hay un año escrito a mano; sale de la fecha (f.y)')
    # Una fiesta de varios días empieza antes de su fecha: un "hoy" escrito fijo mentiría. Solo vale si depende de f.falta
    for k,L in X.items():
        if k in('lima','pisco','ceviche'): continue # duran un solo día
        for n,t in enumerate(L,1):
            c=t.split(', d(cod')[0]
            if re.search(r'\b[Hh]oy\b',c) and 'f.falta' not in c: F.append(f'{k}, invitación {n}: dice "hoy" y la fiesta dura varios días; que dependa de la fecha (f.falta)')
    for q,ini,fin,que in(('OBJ',r'^    return \{$','\n    };','sus 3 objetos para las escenas de fiesta (OBJ)'),('FR','','','su frase al pie de las de fiesta (FR)')):
        if q=='OBJ': m=re.search(r'const OBJ = [\s\S]*?\n    return \{\n([\s\S]*?)\n    \};',S); h=set(re.findall(r'^      (\w+): \[',m[1],re.M)) if m else set()
        else: m=re.search(r'const FR = \{(.*)\};',S); h=set(re.findall(r'(\w+): "[^"]+"',m[1])) if m else set()
        F+=[f'{j}: falta {que}' for j in sorted(set(con)-h)]
    # Dibujada no basta: alguien la miró, con cada juego y en cada fiesta
    f=raiz+'/pruebas/convites_vistos.json'; V=json.load(open(f,encoding='utf-8')) if os.path.exists(f) else {}
    falta={}
    for j in sorted(con):
        for k in ['unicas',*sorted(fes)]:
            if k not in V.get(j,[]): falta.setdefault(k,[]).append(j)
    F+=[f'falta mirar las invitaciones de {k}: {"todos los juegos" if len(L)==len(con) else ", ".join(L)} (python3 pruebas/convites.py {k}, y ver pruebas/fotos/convites_{k}.png)' for k,L in falta.items()]
    return F
# ---------- Imágenes para compartir la app ----------
# Un día normal sale una de 15: las 5 de invita.js y las 10 de APPX. En una fiesta solo salen las 3 suyas (FAPP). Está en el README, en "Imágenes para compartir la app"
UN_DIA=('lima','pisco','ceviche') # las fiestas que duran un solo día: ahí un "hoy" fijo no miente
def comparte(todos,fes,d='app',raiz='.'):
    S=open(d+'/convites.js',encoding='utf-8').read(); I=open(d+'/invita.js',encoding='utf-8').read(); F=[]; E={}
    def partes(t,item): p=[x.start() for x in re.finditer(item,t,re.M)]; return [t[a:b] for a,b in zip(p,p[1:]+[len(t)])]
    i=I.index('  const APP = ['); a=I[i:I.index('\n  ], DICE = [',i)]; b=len(re.findall(r'^    \(\) => \{',a,re.M)); i=I.index('], DICE = ['); m=len(re.findall(r'"[^"]+"',I[i:I.index('\n  ];',i)]))
    if b!=5 or m!=5: F.append(f'las imágenes base para compartir la app son {b} y sus frases {m}: deben ser 5 y 5 (APP y DICE en invita.js)')
    i=S.find('  APPX.push('); j=S.find('  FAPP.',i); E['normales']=[re.split(r'\n  const (?:FAPP|deGente)',x)[0] for x in partes(S[i:j],r'^  APPX\.push\(')]
    if len(E['normales'])!=10: F.append(f'compartir la app: hay {len(E["normales"])} de las 10 imágenes de un día normal (APPX)')
    for x in re.finditer(r'^  FAPP\.(\w+) = \[$',S,re.M): t=S[x.end():]; E[x[1]]=partes(t[:t.index('\n  ];')],r'^    \{ di: ')
    F+=[f'{k}: tiene {len(E.get(k,[]))} de sus 3 imágenes para compartir la app (FAPP)' for k in sorted(fes) if len(E.get(k,[]))!=3]+[f'{k}: hay imágenes para compartir la app en una fiesta que no existe' for k in sorted(set(E)-set(fes)-{'normales'})]
    for k,L in E.items():
        for n,t in enumerate(L,1):
            q=f'{k}, compartir la app {n}'; c=re.split(r', d\(\w*\) \{',t)[0]
            if not re.search(r'\bdi: ',t): F.append(f'{q}: falta su mensaje (di)')
            elif not re.search(r'[\wáéíóúñ:,] ["`]$',c): F.append(f'{q}: su mensaje tiene que terminar en un espacio y leerse seguido de "charadas, Impostor…"')
            if not re.search(r'[Tt]e [Tt]oca|\bpieA\(',t): F.append(f'{q}: falta el nombre de la app')
            if re.search(r'[a-zá-úñA-Z,:¡¿] (?!2048)20[2-9]\d(?!\d)|["`>¡¿](?!2048)20[2-9]\d["`<!?,.]',t): F.append(f'{q}: hay un año escrito a mano; sale de la fecha (f.y)')
            if re.search(r'\b[Hh]oy\b',re.sub(r'//.*','',t)) and k not in UN_DIA and 'f.falta' not in t: F.append(f'{q}: dice "hoy" y no siempre es ese día; que dependa de la fecha (f.falta)')
            if re.search(r'\bpj\("',t): F.append(f'{q}: pone un personaje a mano; que salgan de TODOS o de quien(), así un juego nuevo entra solo')
    # Dibujada no basta: alguien la miró con los juegos que hay
    f=raiz+'/pruebas/comparte_vistos.json'; V=json.load(open(f,encoding='utf-8')) if os.path.exists(f) else {}
    for k in ['normales',*sorted(fes)]:
        x=sorted(set(todos)-set(V.get(k,[])))
        if x: F.append(f'falta mirar las imágenes para compartir la app de {k}{" con "+", ".join(x) if len(x)<len(todos) else ""} (python3 pruebas/invita_app.py {k}, y ver pruebas/fotos/comparte_{k}.png)')
    return F
# ---------- Reacciones de las salas ----------
# Todo juego con sala trae sus 3 reacciones únicas, además de las generales: dibujo, grito y sonido propios. Está en el README, en "Las tres reacciones de cada juego"
def gestos(con,d='app',raiz='.'):
    L=lambda f:open(f,encoding='utf-8').read(); S,R,A,V=L(d+'/gestos.js'),L(d+'/reacciones.js'),L(d+'/app.css'),L(raiz+'/servidor/reacciones.js'); C=L(d+'/gestos.css'); F=[]
    i=S.index('    const GEN = {'); j=S.index('    const SOLO = {',i); gen=re.findall(r'^      (\w+): \["([^"]+)", "([^"]+)", c => ',S[i:j],re.M); t=S[j:S.index('\n    };',j)]; p=[(m[1],m.start()) for m in re.finditer(r'^      (\w+): \[$',t,re.M)]
    solo={k:re.findall(r'^        \["([^"]+)", "([^"]+)", c => (.*)$',t[a:b],re.M) for (k,a),(_,b) in zip(p,p[1:]+[('',len(t))])}; z=S[S.index('  sonidos(P) {'):]; son=set(re.findall(r'(?:^      |[,;] )(\w+): \(\) =>',z,re.M)); niv=set(re.findall(r'(\w+): [\d.]+',z[z.index('const NIV = {'):])); vie=set(re.findall(r'(\w+): "',re.search(r'GES = \{([^}]*)\}',L(d+'/fiesta.js'))[1]))
    F+=[f'{k}: tiene {len(solo.get(k,[]))} de sus 3 reacciones únicas (SOLO en gestos.js)' for k in sorted(con) if len(solo.get(k,[]))!=3]+[f'{k}: tiene reacciones y no es un juego con sala' for k in sorted(set(solo)-set(con))]
    F+=[f'{k}{n}: falta su sonido (D en gestos.js)' for k in sorted(solo) for n in(1,2,3) if f'{k}{n}' not in son]+[f'{k}: falta su sonido' for k,_,_ in gen if k not in son|vie]+[f'{k}: falta medir su volumen (python3 pruebas/gestos.py --niveles)' for k in sorted(son-niv)]
    todas=[(k,g) for k,_,g in gen]+[(f'{k}{n}',x[1]) for k,l in solo.items() for n,x in enumerate(l,1)]; F+=[f'{k}: grita lo mismo que otra reacción ({g})' for i,(k,g) in enumerate(todas) if g in [y for _,y in todas[:i]]]
    li=lambda t,n:re.findall(r'"(\w+)"',re.search(n+r' = \[([^\]]*)\]',t)[1]); ap=li(R,'FEL')+li(R,'MOL')+['toca']; F+=[f'{k}: está dibujada y no sale en la bandeja (FEL o MOL en reacciones.js)' for k,_,_ in gen if k not in ap]+[f'{k}: sale en la bandeja y no tiene dibujo (GEN en gestos.js)' for k in ap if k not in [x[0] for x in gen]]+[f'{k}: el servidor no la deja pasar (LISTA en servidor/reacciones.js)' for k in ap+li(R,'SUYAS') if k not in li(V,'LISTA')]
    vo=set(re.findall(r'(\w+): \[',re.search(r'const VOCES = \{(.*)\};',z)[1])); F+=[f'{k}: dice una frase que no está grabada (python3 pruebas/voces.py {k} "la frase", y después junta)' for k in sorted(set(re.findall(r'dice\("(\w+)"',z))-vo)]+([] if os.path.exists(d+'/voces.mp3') else ['falta app/voces.mp3 (python3 pruebas/voces.py junta)'])
    us=set(re.findall(r'G\("(\w+)"',S[:S.index('  sonidos(P) {')]))|set(re.findall(r'ga g-(\w+)',S))|set(re.findall(r'cl: "(\w+)"',S)); F+=[f'.g-{k}: gestos.js la usa y no se mueve (gestos.css)' for k in sorted(us) if f'.gva .g-{k}{{' not in C]
    kf=re.findall(r'@keyframes ([\w-]+)',C); F+=[f'{k}: gestos.css repite el nombre de una animación' for k in sorted({k for k in kf if kf.count(k)>1 or f'@keyframes {k}{{' in A})]
    if len(gen)<13 or len(solo)<40 or len(son)<120: F.append(f'no pude leer las reacciones: {len(gen)} generales, {len(solo)} juegos, {len(son)} sonidos')
    f=raiz+'/pruebas/gestos_vistos.json'; V=json.load(open(f,encoding='utf-8')) if os.path.exists(f) else []
    return F+[f'{k}: falta mirar sus reacciones (python3 pruebas/gestos.py {k}, y ver pruebas/fotos/gestos_{k}.png)' for k in sorted(set(con)|{'generales'}) if k not in V]
_c,_t,_f=protocolo(); _r,_g=rachas(); _f+=_g; _d,_g=fiestas(); _f+=_g; _f+=vistas(_t)+denoche(_t)+convites(_c,_d)+comparte(_t,_d)+gestos(_c)
if _f: sys.exit('NO SE PUBLICA. Protocolo incompleto:\n  '+'\n  '.join(_f))
print(f'protocolo completo: {len(_t)} juegos, {len(_c)} con sala, {len(_r)} con racha, {len(_d)} festividades')
AVI=os.environ.get('TT_AVISOS','https://te-toca-avisos.netlify.app') # quién envía la notificación del reto del día (carpeta avisos)
SALAS=sys.argv[1] if len(sys.argv)>1 else "https://te-toca-salas.onrender.com"; PAG=sys.argv[2] if len(sys.argv)>2 else "https://redsteinyt.github.io/te-toca/"; D=sys.argv[3] if len(sys.argv)>3 else "docs"
_f=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5))); VER=os.environ.get('TT_VER') or f"{_f.day} {'ene feb mar abr may jun jul ago sep oct nov dic'.split()[_f.month-1]}, {_f:%H:%M}"
shutil.rmtree(D,ignore_errors=True); shutil.copytree('app',D); shutil.copytree('iconos',D+'/iconos')
open(D+'/config.js','w').write(f'window.TT_SALAS = "{SALAS}"; window.TT_PAGINA = "{PAG}"; window.TT_AVISOS = "{AVI}"; window.TT_WEB = true; window.TT_VER = "{VER}"; window.TT_NUM = "{NUM}";\n')
h=open(D+'/index.html').read(); h=h.replace('<link rel="stylesheet" href="app.css">','<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="iconos/180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Te Toca">\n<meta name="description" content="Muchos juegos para reuniones familiares, con o sin internet.">\n<meta property="og:title" content="Te Toca"><meta property="og:description" content="Muchos juegos para reuniones familiares, con o sin internet."><meta property="og:image" content="'+PAG+'iconos/vista.png">\n<link rel="stylesheet" href="app.css">')
import re; h=re.sub(r'<link rel="icon"[^>]*>','<link rel="icon" href="iconos/192.png">',h); h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h); open(D+'/index.html','w').write(h)
# theme_color es la barra de botones de Android, abajo. Android la copia al instalar (o al actualizar la app instalada) y acepta un solo color, que no cambia de día a noche ni mientras se juega: ni la página ni su meta theme-color la tocan, esa es solo la de arriba.
# Por eso es el azul de la noche: verde se veía mal de noche; sin color, la pinta Chrome a su manera (según la versión, negra siempre o como el tema del celular, aunque Te Toca esté en otro). Un Chrome que ya entienda color_scheme_dark usa ese de noche
BARRA='#0E1440'
json.dump(dict(name="Te Toca",short_name="Te Toca",description="Juegos para reuniones familiares",lang="es",start_url="./",scope="./",display="standalone",categories=["games"],background_color="#8FE3C4",theme_color=BARRA,color_scheme_dark=dict(theme_color=BARRA,background_color=BARRA),icons=[dict(src="iconos/192.png",sizes="192x192",type="image/png"),dict(src="iconos/512.png",sizes="512x512",type="image/png"),dict(src="iconos/512m.png",sizes="512x512",type="image/png",purpose="maskable")],screenshots=[dict(src=f"iconos/foto-{i}.webp",sizes="1080x2160",type="image/webp",form_factor="narrow",label=t) for i,t in enumerate(("Muchos juegos para la familia","Misterio en la mansión","La Burra","Ludo"),1)]),open(D+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
open(D+'/.nojekyll','w').close()
F=sorted(os.path.relpath(os.path.join(r,f),D) for r,_,fs in os.walk(D) for f in fs if f not in('sw.js','.nojekyll') and not f.startswith('foto-') and not r.endswith('/aviso')) # las fotos de instalar y los dibujos de las notificaciones solo se usan con internet: no se guardan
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

// ---------- La notificación del reto del día ----------
// El servidor solo dice "es la hora". Qué juego falta, cuántos días van y con qué dibujo se decide aquí, con lo que dejó anotado la app (avisos.js)
const DIAS = [0, 3, 7, 14, 30, 60, 100, 365], JUEGO = { escalera: "Escalera", seis: "Seis intentos", sudoku: "Sudoku", sopa: "Sopa de letras", nono: "Nonogramas", conecta: "Conecta colores" }, DICE = {
  escalera: ["El reto de hoy ya está listo. ¿Subes?", "Desde el tejado se ve bonito, pero falta subir hoy.", "Aquí en las nubes todos preguntan por ti.", "Llegamos hasta la cumbre. ¡No me sueltes ahora!", "Astronauta llamando a la Tierra: ¿dónde estás?", "Las estrellas se quedan despiertas para verte jugar.", "Cruzamos una galaxia entera. No la perdamos hoy.", "Las leyendas nunca se saltan un día."],
  seis: ["La palabra de hoy sigue en secreto.", "Las letras ya están encendidas. Solo faltas tú.", "Tengo la varita lista. Me falta tu palabra.", "Las letras de cristal son delicadas: que no se rompa la racha.", "Si no juegas hoy, se viene la tormenta.", "El dragón tiene hambre de letras.", "Lo leí en las estrellas: hoy sí juegas.", "Hasta las leyendas tienen tarea hoy."],
  sudoku: ["El tablero de hoy ya te está esperando.", "Ya le saqué punta al lápiz. Solo faltas tú.", "Hay números escondidos y soy detective. ¿Vamos?", "Tic, tac: mi reloj dice que es hora de tu tablero.", "La pirámide no se abre sin el tablero de hoy.", "Tengo todas las luces prendidas para tu tablero.", "Di la vuelta al infinito y todavía falta el de hoy.", "Hasta los cerebros legendarios resuelven el de hoy."],
  sopa: ["La sopa de hoy ya está servida.", "El agua ya hierve. Solo faltan tus palabras.", "El chef recomienda la sopa de hoy.", "El caldero burbujea y pregunta por ti.", "Está que arde: ven por tu sopa de hoy.", "Desde el fondo del mar te guardé unas letras.", "La mesa real está puesta y falta el invitado: tú.", "Hasta las leyendas se toman su sopa."],
  nono: ["El dibujo de hoy sigue escondido.", "Los crayones ya tienen punta. Solo faltas tú.", "Puse el caballete en la plaza y nadie sabe qué pintar.", "El muro de hoy está en blanco. ¿Lo pintamos?", "Me falta una piececita del mosaico: la de hoy.", "En el museo hay un marco vacío con tu nombre.", "Mojé el pincel en una galaxia. ¿Qué dibujamos?", "Toda obra maestra necesita el dibujo de hoy."],
  conecta: ["Los colores de hoy siguen sueltos.", "Se apagó un foco de la guirnalda: el de hoy.", "Estoy arriba del poste y me falta un cable.", "El faro está encendido y no te veo llegar.", "Toda la ciudad tiene luz, menos tu tablero.", "La aurora de hoy no se teje sola.", "Hay dos estrellas que solo tú puedes unir.", "Hasta la luz más legendaria se enciende cada día."] };
const VIEJOS = { escalera: 1, seis: 1 }; // un juego que la app todavía no anotó en este celular es uno que nadie ha jugado aquí: no se recuerda
const hoyN = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, hoyK = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// Siempre es una sola notificación, falten los retos que falten: manda el de la racha más larga y los demás van nombrados en el texto. Si llega otra, reemplaza a la anterior (tag "reto")
// e.x: el juego que la persona no quiere que le recuerden. No se nombra ni cuenta como pendiente
// q.hs: las horas de hoy, de una a cinco, calculadas por la app (plan, en avisos.js). Con el reloj se sabe qué aviso toca: 0 el que eligió, 1 "se te olvidó", 2 "¿sigues ahí?", 3 "se va el día" y 4 "antes de dormir", que es siempre el de las 10 p. m.
// "sale" guarda a qué hora salió el primero de hoy: los de en medio solo dicen lo suyo si de verdad se le avisó antes
const HH = h => `${h === 13 ? "a la" : "a las"} ${h % 12 || 12} ${h < 12 ? "a" : "p"}. m.`;
const muestra = async que => {
  let q = {}, no = false, sale = null; try { const c = await caches.open("tt-aviso"), r = await c.match("racha"), x = await c.match("no"), y = await c.match("sale"); if (y) { sale = await y.json(); if (sale.k !== hoyK()) sale = null; } if (r) q = await r.json(); no = !!x && await x.text() === hoyK(); } catch {}
  const n = hoyN(), mismo = q.n === n, L = Object.keys(JUEGO).map(j => { const e = (q.j || {})[j] || {}; const x = !!e.x || !(q.j || VIEJOS)[j]; return { j, no: x, falta: !x && !(mismo && e.h), r: e.u >= n - 1 ? e.r || 0 : 0 }; }).sort((a, b) => a.no - b.no || b.r - a.r), F = L.filter(x => x.falta), o = F[0] || L[0], et = DIAS.reduce((m, d, i) => o.r >= d ? i : m, 0), otro = F[1], mas = F.slice(1).map(x => JUEGO[x.j]);
  const hs = Array.isArray(q.hs) && q.hs.length ? q.hs : [19], h0 = new Date(Date.now() + 12e4).getHours(), i0 = Math.max(0, hs.filter(h => h <= h0).length - 1), va = sale ? h0 - sale.h : 0, cual = !i0 ? 0 : hs[i0] === 22 ? 4 : va > 0 ? Math.min(i0, 3) : 0, ra = o.r > 1 ? `tu racha de ${o.r} días` : `tu reto de ${JUEGO[o.j]}`;
  const hola = que === "hola", descansa = L.every(x => x.no) || F.length > 0 && (no || mismo && !!q.no), listo = !hola && (!F.length || descansa), t = hola ? "¡Listo! Así te voy a avisar" : listo ? descansa ? "Hoy descansas" : "¡Reto cumplido!" : cual ? [`¡Oye! Se te olvidó ${ra}`, `¿Sigues ahí? Te espera ${ra}`, `Se va el día: ${o.r > 1 ? "salva" : "haz"} ${ra}`, `Antes de dormir, ${o.r > 1 ? "salva" : "haz"} ${ra}`][cual - 1] : o.r > 1 ? `¡Te toca! Salva tu racha de ${o.r} días` : o.r ? "¡Te toca! Ayer empezaste una racha" : `¡Te toca! Aún no has hecho tu reto de ${JUEGO[o.j]}`;
  const queda = h0 < 23 ? `Quedan ${24 - h0} horas para la medianoche. ` : "Queda una hora para la medianoche. ", b = hola ? `Será ${HH(hs[0])}, y solo si te falta un reto. Si se te olvida, te lo recuerdo.` : listo ? descansa ? "Mañana hay retos nuevos." : "Mañana hay retos nuevos. ¡Te espero!" : [h0 < 12 ? "¡Buenos días! " : "", `Te avisé hace ${va === 1 ? "una hora" : va + " horas"}. `, "Te guardé tu lugar. ", queda, queda][cual] + DICE[o.j][et] + (mas.length > 2 ? ` También te faltan otros ${mas.length} retos.` : mas.length > 1 ? ` También te faltan ${mas[0]} ${/^h?i/i.test(mas[1]) ? "e" : "y"} ${mas[1]}.` : otro && otro.r > 1 ? ` También están en juego tus ${otro.r} días de ${JUEGO[otro.j]}.` : otro ? ` También te falta ${JUEGO[otro.j]}.` : "");
  if (!hola && !listo && !sale) try { await (await caches.open("tt-aviso")).put("sale", new Response(JSON.stringify({ k: hoyK(), h: h0 }))); } catch {}
  return self.registration.showNotification(t, { body: b, icon: `iconos/aviso/${o.j}-${et}.png`, image: `iconos/aviso/${o.j}-${et}.jpg`, badge: "iconos/aviso/placa.png", tag: "reto", renotify: !listo, lang: "es", silent: listo, vibrate: listo ? undefined : [90, 60, 90, 60, 220], data: { j: o.j }, actions: hola || listo ? [] : [{ action: "va", title: "¡Voy!" }, { action: "no", title: "Hoy no" }] });
};
// "Hoy no": se le dice al servidor, para que hoy no mande los avisos que falten
const calla = async () => { try { const s = await self.registration.pushManager.getSubscription(); if (s) await fetch("@AVI@/anota", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ s: s.toJSON(), z: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Lima", hecho: true }) }); } catch {} };
self.addEventListener("push", e => { let q = "reto"; try { q = e.data.json().t; } catch {} e.waitUntil(muestra(q)); });
self.addEventListener("notificationclick", e => {
  e.notification.close(); const j = (e.notification.data || {}).j;
  if (e.action === "no") return e.waitUntil(Promise.all([caches.open("tt-aviso").then(c => c.put("no", new Response(hoyK()))), calla()]));
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async L => { const c = L.find(x => new URL(x.url).pathname.startsWith(new URL("./", location).pathname)); if (c) { try { await c.focus(); } catch {} return c.postMessage({ va: j }); } return self.clients.openWindow("./?va=" + j); }));
});
'''.replace('@AVI@',AVI))
print(len(F),'archivos',round(sum(os.path.getsize(D+'/'+f) for f in F)/1e6,1),'MB versión',v)
