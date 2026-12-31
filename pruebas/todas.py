# Corre las pruebas de Te Toca una tras otra y dice cuáles pasan. Se usa desde cualquier carpeta.
#   python3 pruebas/todas.py              todas (unas dos horas)
#   python3 pruebas/todas.py rapidas      las que revisan lo básico (cinco minutos)
#   python3 pruebas/todas.py invita pc    solo esas
# Aparte quedan las que filman para revisar a ojo animaciones y diseño: cine, cine_sala, escenas, fiestas, mov, real, reto_cine, burra_real, letras, logro, logro_racha, evolucion, oye, sonidos, tres_mesas y fotos_inst
import subprocess,sys,os,re,time,signal
RAPIDAS='seguro choques gestos ayudas inicio tacto dibujos_desliza reto avisos avisos_antes campana tema avisos-envio bingo lobo.js manos mansion.js popular.js telefono.js motores2.js invita convites invita_app espera conecta pc invitar offline actualiza mensajes run logro2 hist atras_sala ventanas qr'.split()
LARGAS='nuevos.py locos.py reversi.py pesca.py casino.py backgammon.py festivos pizarra bj_seguro poker_solo.js poker_solo.py popular.py tele.py juegos-fiestas rachas rachas-chico servidor baraja centimos atras atras-viejo pausa ancho entra reacciones.py letras_sala letras_espera letras2 tramposo tramposo-chico lobo.py bin bom burra pok tab tri vir pro imp fin solo sala salas4 salas_mesas sinc mesas cambio dibujo reloj reglas mansion.py quedarse version insta toques noche.py gorros.py anios.py interruptor'.split()
CON={'juegos-fiestas':['juego_fiestas.py','todos'],'rachas-chico':['rachas.py','320','568'],'atras-viejo':['atras.py','viejo'],'tramposo-chico':['tramposo.py','320','568']}
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(RAIZ); os.makedirs('pruebas/fotos',exist_ok=True)
def orden(n):
  if n=='avisos-envio': return ['npm','test','--prefix','avisos']
  if n=='servidor': return ['npm','test','--prefix','servidor']
  a=CON.get(n) or [n if '.' in n else n+('.py' if os.path.exists(f'pruebas/{n}.py') else '.js')]
  return ['node' if a[0].endswith('.js') else sys.executable,'pruebas/'+a[0],*a[1:]]
def corre(n):
  t=time.time(); P=subprocess.Popen(orden(n),stdin=-3,stdout=-1,stderr=-2,text=True,errors='replace',start_new_session=True)
  try: s,_=P.communicate(timeout=1500); rc=P.returncode
  except subprocess.TimeoutExpired: s,rc='no terminó en 25 minutos',99
  try: os.killpg(P.pid,signal.SIGKILL) # si algo quedó abierto, un servidor por ejemplo, estorbaría a la siguiente
  except ProcessLookupError: pass
  malo=rc or re.search(r'(?:errores|MAL|mal|ERR|bad)\]?:? \[(?!\])',s) or re.search(r'^MAL (?!\[|0 \[)',s,re.M)
  print(('FALLA ' if malo else 'bien  ')+f'{n:16}{time.time()-t:5.0f} s',flush=True)
  if malo: print('    '+'\n    '.join(l[:300] for l in s.strip().split('\n')[-12:]),flush=True)
  return not malo
if __name__=='__main__':
  L=sys.argv[1:] or RAPIDAS+LARGAS; L=RAPIDAS if L==['rapidas'] else L; F=[n for n in L if not corre(n)]
  print('\nTODO BIEN' if not F else '\nFALLAN: '+', '.join(F)); sys.exit(bool(F))
