# Los juegos con racha y sus nombres, leídos de la app: así las pruebas y los dibujos no se olvidan de ninguno
import re,os,glob
_r=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); _t='\n'.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(_r+'/app/*.js'))) # cada juego puede vivir en su propio archivo
J=re.findall(r'(\w+):',re.search(r'const DIARIO = \{([^}]*)\}',_t)[1])
NOMBRE={j:re.search(r'\n  alta\("'+j+r'".*?\bn: "([^"]+)"',_t,re.S)[1] for j in J}
