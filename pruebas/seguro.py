# El seguro de construir.py: tiene que quejarse si a un juego con racha o a una festividad le falta cualquier pieza, y no quejarse si están todas
import re,os,shutil,subprocess
from diarios import J
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D='/tmp/seguro'; mal=[]
def arma(cambia=lambda:None):
  shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'/pruebas')
  for f in('app','iconos'): shutil.copytree(f'{RAIZ}/{f}',f'{D}/{f}')
  os.makedirs(D+'/servidor',exist_ok=True)
  for f in('servidor/server.js','construir.py','noche.py','noche-extra.css','pruebas/noche_vistas.json','pruebas/rachas.py','pruebas/festivos.py','pruebas/vestidos.py','pruebas/fiestas_vistas.json','pruebas/dibujos_aviso.sha256','pruebas/convites_vistos.json','pruebas/comparte_vistos.json'): shutil.copy(f'{RAIZ}/{f}',f'{D}/{f}')
  cambia(); r=subprocess.run(['python3','construir.py','','',D+'/sale'],cwd=D,capture_output=True,text=True); return r.returncode,r.stdout+r.stderr
def edita(f,a,b,n=1):
  def x():
    s=open(f'{D}/{f}',encoding='utf-8').read(); assert re.search(a,s,re.S),(f,a); open(f'{D}/{f}','w',encoding='utf-8').write(re.sub(a,b,s,count=n,flags=re.S))
    if f=='app/racha.js': import hashlib; open(D+'/pruebas/dibujos_aviso.sha256','w').write(hashlib.sha256(open(f'{D}/{f}','rb').read()).hexdigest())
  return x
def ok(q,b,x=''): print(('bien ' if b else 'MAL  ')+q,'' if b else x[:400]); b or mal.append(q)
r,s=arma(); ok('con todo en su sitio, arma la página',r==0,s)
j=J[-1]
for q,c,dice in (('sin una etapa en los nombres',edita('app/racha.js',r'("Archimago"), "Gran leyenda"',r'\1'),'nombres de etapa'),('con dos etapas que se llaman igual',edita('app/racha.js','"Gran leyenda"','"Archimago"'),'nombres de etapa'),
  ('un juego de sala que no pide actualizar la app',edita('servidor/server.js',r', tele: \d+',''),'tele: falta en PIDE'),('una versión mínima que nadie tiene',edita('servidor/server.js',r', tele: \d+',', tele: 99'),'app.js dice que es la'),
  ('sin un traje',edita('app/racha.js',r'(\n    seis: \[null,)\n[^\n]*',r'\1'),'el traje'),('sin un mundo',edita('app/racha.js',r'(\n    seis: \[)\n[^\n]*',lambda m:m[1] if 'b: [' in m[0] else m[0],2),'su mundo'),
  ('sin racha en el final',edita('app/letras.js',r'bandaR\("seis"',r'nadaR("seis"'),'pantalla final'),('sin su racha en la guía',edita('app/letras.js',r'lista: \(\) => Object\.keys\(DIARIO\)','lista: () => ["seis"]'),'en la guía'),('un juego sin sus datos en la ayuda',edita('app/guia.js',r', seis: "De 1 a 12\|sala"',''),'cuántos juegan y cómo'),('un juego sin categoría',edita('app/inicio.js',r'"escalera", "seis", "sudoku", "sopa", "trivia"\], \[ROSA','"escalera", "seis", "sudoku", "trivia"], [ROSA'),'sopa: falta su categoría'),('un juego que el buscador no conoce por otro nombre',edita('app/inicio.js',r'seis: "wordle[^"]*"','seis: ""'),'seis: falta con qué otros nombres'),('una categoría sin mascota',edita('app/inicio.js',r'\n    pie: \(\) => hoja','\n    pies: () => hoja'),'pie: falta la mascota'),('sin evolucionar en Conectando',edita('app/espera.js',r'TJ\.reto\.mascota\("seis"',r'T(GREEN'),'Conectando'),
  ('sin abrir desde la notificación',edita('app/avisos.js',r'(\["escalera"), "seis"',r'\1'),'abrir el reto'),('sin una frase de notificación',edita('construir.py',r', "Hasta las leyendas tienen tarea hoy\."',''),'frase de notificación'),('con otro nombre en la notificación',edita('construir.py','seis: "Seis intentos"','seis: "Wordle"'),'su nombre en la notificación'),
  ('sin las fichas para elegir de qué juegos avisar',edita('app/avisos.js',r'\$\{RETO\.fichas\(\)\}',''),'su ficha en la campana'),('sin un dibujo',lambda:os.remove(f'{D}/iconos/aviso/seis-3.jpg'),'los dibujos'),('con dibujos viejos',lambda:open(D+'/app/racha.js','a').write('// x\n'),'dibujos de antes'),('sin su prueba',edita('pruebas/rachas.py',"'seis':palabra",''),'terminar el reto'),
  ('fuera de la lista',edita('app/letras.js',r'escalera: "up", seis: "wink"','escalera: "up", ocho: "wink"'),'no está en DIARIO')):
  r,s=arma(c); ok(f'{q}: no la arma y dice por qué',r!=0 and dice in s,f'{r} {s}')
r,s=arma(edita('app/letras.js',r'(const DIARIO = \{)',r'\1 ajedrez: "up",')); n=len(re.findall(r'ajedrez: falta',s)); ok(f'un juego nuevo con racha y sin nada hecho: pide las {n} piezas',r!=0 and n==13,s)
for q,c,dice in (('una fiesta sin tonada',edita('app/fiesta.js',r'\n    inti: \(\) =>','\n    intx: () =>'),'inti: falta su tonada'),('una fiesta sin diseño',edita('app/festivos.js',r'\n    pascua: \{','\n    pascux: {'),'pascua: está en el calendario'),
  ('una fiesta sin paisaje',edita('app/festivos.js',r'(\n    padre: \{.*?\n      )esc: ',r'\1exc: '),'padre: falta el paisaje'),('una chiquita sin su dibujo en el logo',edita('app/festivos.js',r'(\n    ceviche: \{.*?\n      )o: ',r'\1x: '),'ceviche: falta el objeto'),('una fiesta sin su fecha en la prueba',edita('pruebas/festivos.py',"'primavera':",'"otra":'),'primavera: falta su fecha')):
  r,s=arma(c); ok(f'{q}: no la arma y dice por qué',r!=0 and dice in s,f'{r} {s}')
for q,c,dice in (('un juego nuevo que nadie miró con las fiestas',edita('pruebas/fiestas_vistas.json',r'"dados": \{[^}]*\},?',''),'dados: falta mirarlo con todas las fiestas'),('un juego al que le falta una fiesta',edita('pruebas/fiestas_vistas.json',r'("ludo": \{[^}]*?)"inti": "\w+",?\s*',r'\1'),'ludo: falta mirarlo con inti'),
  ('una fiesta que cambió de color',edita('app/festivos.js',r'(\n    padre: \{.*?fon: ")#\w{6}',r'\1#D3E7FA'),'ajedrez: falta mirarlo con padre')):
  r,s=arma(c); ok(f'{q}: no la arma y dice por qué',r!=0 and dice in s,f'{r} {s}')
for q,c,dice in (('una clase que ya es otra cosa',edita('app/letras.js',r'\$\{tic \? "tic" : ""\}','${tic ? "lle" : ""}'),'.lle ya es otra cosa'),('dos animaciones con el mismo nombre',lambda:open(D+'/app/app.css','a').write('@keyframes pum{to{opacity:0}}\n'),'pum: hay dos animaciones'),('un estilo nuevo sin su noche',lambda:open(D+'/app/app.css','a').write('.nuevo{background:#fff}\n'),'la noche quedó atrás'),('un juego que nadie miró de noche',edita('pruebas/noche_vistas.json',r'"ludo",\s*',''),'ludo: falta mirarlo de noche'),('la noche que se enciende tarde',edita('app/index.html',r'media="not all">\n<script>.*?</script>','media="not all">'),'antes de dibujar')):
  r,s=arma(c); ok(f'{q}: no la arma y dice por qué',r!=0 and dice in s,f'{r} {s}')
# Las invitaciones para compartir una sala: 2 únicas por juego, 3 por fiesta, el código con su letrero, nada escrito a mano que caduque
I='app/convites.js'
for q,c,dice in (('un juego con una sola invitación única',edita(I,r'\{ t: "¡El pozo está servido!"','{t: "¡El pozo está servido!"'),'poker: tiene 1 de sus 2'),('una fiesta con solo dos invitaciones',edita(I,r'\{ t: \(\) => "¡Jo, jo… juguemos!"','{t: () => "¡Jo, jo… juguemos!"'),'navidad: tiene 2 de sus 3'),
  ('una invitación que no dice Código de la sala',edita(I,r'rotulo\(540, 672, 46, -1\);',''),'falta que diga "Código de la sala"'),('un año a mano en el título',edita(I,r'`¡Feliz \$\{f\.y\}!`','"¡Feliz 2027!"'),'hay un año escrito a mano'),('un año a mano en el mensaje',edita(I,r'Abre, que el \$\{f\.y\} empieza','Abre, que el 2027 empieza'),'hay un año escrito a mano'),
  ('un hoy fijo en una fiesta de varios días',edita(I,'di: "Bajó por la chimenea','di: "Hoy bajó por la chimenea'),'dice "hoy" y la fiesta dura varios días'),('un juego sin sus objetos de fiesta',edita(I,r'\n      ludo: \[','\n      ludo2: ['),'ludo: falta sus 3 objetos'),('un juego sin su frase de fiesta',edita(I,r'ludo: "Sal con un 6",? ?',''),'ludo: falta su frase'),
  ('una invitación sin su mensaje',edita(I,r'\bdi: "','dii: "'),'falta su mensaje'),('un juego que nadie miró en una fiesta',edita('pruebas/convites_vistos.json',r'("ludo": \[[^\]]*?)"inti",?\s*',r'\1'),'falta mirar las invitaciones de inti: ludo'),('un juego que nadie miró en ninguna',edita('pruebas/convites_vistos.json',r'"dados": \[[^\]]*\],?',''),'falta mirar las invitaciones de')):
  r,s=arma(c); ok(f'{q}: no la arma y dice por qué',r!=0 and dice in s,f'{r} {s}')
# Las imágenes para compartir la app: 15 de un día normal y 3 por fiesta, con todos los personajes y nada escrito a mano que caduque
for q,c,dice in (('una imagen menos de un día normal',edita(I,r'APPX\.push\(\{ k: "cine"','APPX.pus({ k: "cine"'),'hay 9 de las 10 imágenes'),('una de las cinco de siempre sin su frase',edita('app/invita.js',r'"En caso de aburrimiento, abre esto: ", ',''),'deben ser 5 y 5'),('una fiesta con dos imágenes',edita(I,r'\{ di: \(\) => "Este panetón','{di: () => "Este panetón'),'navidad: tiene 2 de sus 3 imágenes'),
  ('una fiesta sin ninguna',edita(I,r'FAPP\.inti = ','FAPP.inti2 = '),'inti: tiene 0 de sus 3 imágenes'),('un mensaje que no se lee con lo que sigue',edita(I,r'relleno de ", d\(\)','relleno de juegos.", d()'),'su mensaje tiene que terminar en un espacio'),('una imagen sin el nombre de la app',edita(I,r'pieA\("Y relleno de puros juegos"\);',''),'falta el nombre de la app'),
  ('un año a mano al compartir',edita(I,r'El \$\{f\.y\} empieza jugando','El 2027 empieza jugando'),'hay un año escrito a mano'),('un hoy fijo al compartir',edita(I,r'Querido Papá Noel: me porté','Hoy me porté'),'dice "hoy" y no siempre es ese día'),('un personaje puesto a mano',edita(I,r'pj\(quien\(i, 4\)','pj("burra"'),'pone un personaje a mano'),
  ('imágenes que nadie miró',edita('pruebas/comparte_vistos.json',r'"madre": \[[^\]]*\],?',''),'falta mirar las imágenes para compartir la app de madre'),('un juego nuevo que nadie miró al compartir',edita('pruebas/comparte_vistos.json',r'"ludo",?\s*',''),'compartir la app de anio con ludo')):
  r,s=arma(c); ok(f'{q}: no la arma y dice por qué',r!=0 and dice in s,f'{r} {s}')
shutil.rmtree(D,ignore_errors=True); print('MAL',mal)
