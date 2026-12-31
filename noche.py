# Te Toca de noche: a partir de app/app.css escribe app/noche.css, con los mismos selectores y en el mismo orden, solo los colores.
# La hoja se enciende y se apaga entera (app/noche.js): de día no existe, así que el diseño de siempre no puede cambiar por culpa de la noche.
#   python3 noche.py        escribe app/noche.css
import re,math,sys,os
FONDO,S1,S2,S3,TX,TX2,BORDE,PASTILLA,INDIGO='#0E1440','#1B2360','#2A3478','#3D4A98','#F7F0DF','#B9C1EE','#98A5F5','#F7F0DF','#4C5CD9'
TINTA='#1F2A6B'
OSC={'var(--ink)','#1F2A6B','#141A40','#0F1744','#1f2a6b'}; GRIS={'#454F80','#4A568F','#4A5590','#4A5487','#59628F','#5E678F','#5A638F','#6B75A8','#7F8BC2'}
BLANCO={'#fff','#FFF','#ffffff','#FFFFFF','var(--white)'}
VIVO={'var(--sun)','#FFC531','#FF9A3D','#F7A8C4','#FFB01F','#FFD15C'} # siguen brillando de noche, y encima llevan tinta oscura
TXT={'#B32A21':'#FF9A90','#C22B22':'#FF9A90','#A3261E':'#FF9A90','#A32720':'#FF9A90','var(--red)':'#FF8A7E','#0B7A4F':'#7BE6BC','#0B4E37':'#7BE6BC','#0B6B46':'#7BE6BC','var(--green)':'#7BE6BC','var(--blue)':'#9DB2FF','#8A5A00':'#FFD97A','#7A5200':'#FFD97A','#6B4A00':'#FFD97A','#C1281E':'#FF9A90','#C92B20':'#FF9A90','#0B5E41':'#7BE6BC','#0B6B4A':'#7BE6BC','#7780A8':'#9AA4D6','#7A84AE':'#9AA4D6'}
# Papel y cartas: siguen claros, un poco más suaves, con su tinta
PAPEL=re.compile(r'\.pc\b|\.mini\b|\.jca\b|\.jcv\b|\.carta|\.hoja|\.qr\b|\.vpg|\.pcv$|\.tile|\.lbk|\.jpa span|\.jpal button')
def rgb(h): h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h) in(3,4) else h; return tuple(int(h[i:i+2],16) for i in(0,2,4))
def hx(t): return '#%02X%02X%02X'%tuple(max(0,min(255,round(v))) for v in t)
def mez(a,b,k): a,b=rgb(a),rgb(b); return hx(tuple(x*k+y*(1-k) for x,y in zip(a,b)))
def luz(h): r,g,b=(v/255 for v in rgb(h)); return .2126*r+.7152*g+.0722*b
# El mismo color, de noche (OKLCH): son las mismas cuentas que noche.js
def lch(h):
  r,g,b=(v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4 for v in rgb(h)); l,m,s=(x**(1/3) for x in(.4122*r+.5363*g+.0514*b,.2119*r+.6807*g+.1074*b,.0883*r+.2817*g+.63*b)); A,B=1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s; return .2105*l+.7936*m-.0041*s,math.hypot(A,B),math.atan2(B,A)
def deLch(L,C,H):
  while 1:
    a,b=C*math.cos(H),C*math.sin(H); l,m,s=(L+.3963*a+.2158*b)**3,(L-.1056*a-.0639*b)**3,(L-.0895*a-1.2915*b)**3; q=(4.0767*l-3.3077*m+.231*s,-1.2684*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s)
    if C<.002 or all(-.002<v<1.002 for v in q): return hx(tuple(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055) for v in(max(0,x) for x in q)))
    C*=.94
# el amarillo oscurecido se ve verdoso: de noche se corre hacia el ámbar
def ambar(H): h=math.degrees(H)%360; return math.radians(h-(h-52)*.75) if 60<h<120 else H
def tarjeta(c): L,C,H=lch(c); H=ambar(H); return deLch(max(.25,L) if L<.36 else min(.5,.235+L*.31),min(C,.15),H)
def sombra(c): L,C,H=lch(c); H=ambar(H); return deLch(max(.15,min(.36,L*.5)),min(C,.12),H)
VARS={'var(--sun)':'#FFC531','var(--red)':'#D93A30','var(--blue)':'#2F5BEA','var(--green)':'#12805A'}
TARJETA=re.compile(r'\.gamecard(?!\.nu|\.rn)'); TABLERO=re.compile(r'\.j[dabr]\b|\.jrv|\.jbg|\.jtb|\.pz\b|\.jlu|\.jna|\.mca|\.mtr|\.es[lwh]\b|\.lmin>div::|\.mfi|\.mha|\.mpt|\.jcu|\.rvv|\.cjh|\.bmw|\.bmt|\.bmh|\.bmq|\.bmo svg|\.aga|\.fsb|\.fst|\.smb|\.smf|\.dzt|\.dzm|\.ngg|ngv|\.ngn|\.ngo|\.ngx|\.ngp|\.ax[tpsc]\b|\.pc\.chip|\.fcin|#fcin')
def reglas(s,i=0,fin=None):
  L=[]; n=len(s)
  while i<n:
    while i<n and s[i].isspace(): i+=1
    if s.startswith('/*',i): i=s.index('*/',i)+2; continue
    if i>=n or s[i]=='}': return L,i+1
    j=i
    while s[j] not in '{;}': j=s.index('*/',j)+2 if s.startswith('/*',j) else j+1
    if s[j]==';': L.append((s[i:j],None)); i=j+1; continue
    c=s[i:j].strip(); c=re.sub(r'/\*.*?\*/','',c,flags=re.S)
    if c.startswith('@') and not c.startswith('@font-face') : q,i=reglas(s,j+1); L.append((c,q)); continue
    k=s.index('}',j); L.append((c,s[j+1:k])); i=k+1
  return L,i
def partes(d): # declaraciones, sin romper los paréntesis
  o,p,a=[],0,''
  for c in d:
    if c=='(': p+=1
    if c==')': p-=1
    if c==';' and not p: o.append(a); a=''
    else: a+=c
  o.append(a); return [tuple(x.strip() for x in q.split(':',1)) for q in o if ':' in q]
COL=re.compile(r'#[0-9a-fA-F]{3,8}\b|var\(--(?:ink|white|sun|red|blue|green|mint|soft)\)|rgba?\([^)]*\)|\bwhite\b')
def fondo(c):
  if c in BLANCO: return 'var(--s1)'
  if c in OSC: return 'var(--pi)'
  if c in VIVO or c in('var(--red)','var(--blue)','var(--green)'): return c
  if c in('var(--mint)','#8FE3C4'): return 'var(--fnn)'
  if c=='var(--soft)': return '#1F4C5C'
  m=re.fullmatch(r'rgba\(255,255,255,(0?\.\d+)\)',c)
  if m and float(m[1])>=.3: return 'rgba(255,255,255,.13)' if float(m[1])>=.4 else 'rgba(255,255,255,.2)' # velo claro
  if c.startswith('#') and len(c) in(4,7):
    l=luz(c); r,g,b=rgb(c); s=max(r,g,b)-min(r,g,b)
    if l>.62: return ('var(--s2)' if l>.78 else 'var(--s3)') if s<44 else 'var(--s3)' if lch(c)[1]<.055 and 40<math.degrees(lch(c)[2])%360<115 else mez(deLch(.4,.075,ambar(lch(c)[2])),FONDO,.84) if 40<math.degrees(lch(c)[2])%360<112 else mez(c,FONDO,.27) # las cremas, mezcladas, se ven grises
    if l<.05: return c
  return c
def linea(c): # bordes y sombras
  if c in OSC: return 'var(--bo)'
  if c in BLANCO: return 'var(--s1)'
  if c.startswith('rgba(31,42,107') or c.startswith('rgba(15,23,68'): a=float('0'+c[:-1].split(',')[-1].lstrip('0') or 0); return f'rgba(3,6,26,{min(.7,a*2.1):.2f})'
  if c.startswith('#') and len(c) in(4,7) and luz(c)>.55 and max(rgb(c))-min(rgb(c))<60: return '#0A0F33' if luz(c)<.86 else 'var(--s3)'
  return c
def texto(c): return 'var(--tx)' if c in OSC else 'var(--t2)' if c in GRIS else TXT.get(c,c)
def noche(sel,dec):
  D=partes(dec); o=[]; bg=None; co=None; papel=bool(PAPEL.search(sel))
  for p,v in D:
    if p in('background','background-color'):
      q=COL.findall(v); 
      if q or v in('none','transparent') or 'var(' in v: bg=v
    if p=='color': co=v
  if TABLERO.search(sel): return ';'.join(f'{p}:{v}' for p,v in D if p in('background','background-color','color','box-shadow','border','fill','stroke','outline'))
  if TARJETA.search(sel):
    q=lambda f:lambda m:f(VARS.get(m[0],m[0])) if m[0].startswith('#') or m[0] in VARS else m[0]; return ';'.join(f'{p}:{v}' for p,v in [(p,COL.sub(q(tarjeta),v) if p=='background' else COL.sub(q(sombra),v) if p=='box-shadow' else TX if p=='color' else None) for p,v in D] if v)
  if '--b' in [p for p,_ in D] and '.btn' in sel: # los botones de colores
    q={'#fff':(S2,TX,'#0A0F33'),'var(--ink)':(INDIGO,'#fff','#2B3790')}.get(dict(D)['--b']); D0=dict(D)
    if '[aria-disabled' in sel and dict(D)['--b'] in('#B9D9CC','#E9ECF6'): q=('#2B356F','#8E99D2','#141B4B')
    if q: return f'--b:{q[0]};--c:{q[1]};--d:{q[2]}'
    return ';'.join(f'{p}:{TINTA if v=="var(--ink)" else v}' for p,v in D if p in('--b','--c','--d','box-shadow'))
  if not any(p in('background','background-color','color','box-shadow','border','border-color','border-top','border-bottom','outline','fill','stroke','--c','--fg','--fondo','caret-color','text-shadow') and COL.search(v) or p in('background','color','box-shadow') for p,v in D): return ''
  b0=bg and COL.fullmatch(bg.replace(' !important','').replace('!important','').strip()) and bg.replace('!important','').strip()
  for p,v in D:
    imp='!important' if '!important' in v else ''; w=v.replace('!important','').strip()
    if papel:
      if p in('background','background-color'): w=re.sub(r'#fff\b|var\(--white\)','#F3ECDC',w)
      elif p=='color' and w in OSC: o.append(('--tx',TINTA))
      elif p in('box-shadow','border'): w=COL.sub(lambda m:m[0] if m[0] not in('#C9D0EA','#DCE2F4','#D3D9EE') else '#CFC7B4',w)
      if p in('background','background-color','color','box-shadow','border','fill','stroke','outline'): o.append((p,w+imp))
      continue
    if p in('background','background-color'):
      if b0 in OSC and co is None: w2='#0A0F33' if b0!='var(--ink)' else INDIGO; o.append((p,w2+imp))
      elif b0 in OSC and GRANDE.search(sel): o.append((p,INDIGO+imp))
      else: o.append((p,COL.sub(lambda m:fondo(m[0]),w)+imp))
    elif p=='color':
      if b0 in OSC and w in BLANCO and not GRANDE.search(sel): o+=[('--tx',TINTA),('--t2','#4A5487'),('color',TINTA+imp)]
      elif b0 in VIVO: o.append((p,(TINTA if w in OSC else w)+imp))
      else: o.append((p,COL.sub(lambda m:texto(m[0]),w)+imp))
    elif p in('box-shadow','border','border-color','border-top','border-bottom','border-left','border-right','outline','text-shadow','filter'): o.append((p,(w if p in('text-shadow','filter') else COL.sub(lambda m:linea(m[0]),w))+imp))
    elif p in('fill','stroke'): o.append((p,COL.sub(lambda m:texto(m[0]) if m[0] in OSC|GRIS else m[0],w)+imp))
    elif p in('--fondo',): o.append((p,w+imp))
    elif p=='--fg': o.append((p,texto(w)+imp))
    elif p=='--c' and '[aria-disabled' in sel and '.btn' in sel: o.append((p,'#8E99D2'))
  if papel and b0 in BLANCO: o=[('--tx',TINTA),('--t2','#4A5487')]+o+([('color',TINTA)] if co is None else [])
  elif b0 in VIVO: o=[('--tx',TINTA),('--t2','#4A5487')]+o+([('color',TINTA)] if co is None else [])
  elif b0 and b0 not in OSC and fondo(b0)!=b0: o=[('--tx',TX),('--t2',TX2)]+o+([('color','var(--tx)')] if co is None else [])
  return ';'.join(f'{p}:{v}' for p,v in o)
GRANDE=re.compile(r'\.unir|#toast|\.roff|\.btn\.ink|\.rcl\b|\.stk|\.sel\b')
def escribe(L):
  o=''
  for c,d in L:
    if d is None or c.startswith(('@font-face','@keyframes','@-webkit-keyframes')): continue
    if isinstance(d,list): x=escribe(d); o+=f'{c}{{{x}}}' if x else ''; continue
    if c==':root': continue
    x=noche(c,d); o+=f'{c}{{{x}}}\n' if x else ''
  return o
CABEZA=f"/* Lo escribe noche.py a partir de app.css. No se edita a mano: los retoques van en noche-extra.css */\n:root{{color-scheme:dark;--tx:{TX};--t2:{TX2};--s1:{S1};--s2:{S2};--s3:{S3};--bo:{BORDE};--pi:{PASTILLA};--fnn:{FONDO}}}\n"
def arma(raiz='app'): L,_=reglas(open(f'{raiz}/app.css',encoding='utf-8').read()+'\n'); return CABEZA+escribe(L)+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'noche-extra.css'),encoding='utf-8').read()
if __name__=='__main__': s=arma(); open('app/noche.css','w',encoding='utf-8').write(s); print(len(s)>>10,'KB')
