# Los juegos con racha y sus nombres, leídos de la app: así las pruebas y los dibujos no se olvidan de ninguno
import re,os
_r=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); _t=open(_r+'/app/letras.js',encoding='utf-8').read()+'\n'+open(_r+'/app/juegos.js',encoding='utf-8').read()
J=re.findall(r'(\w+):',re.search(r'const DIARIO = \{([^}]*)\}',_t)[1])
NOMBRE={j:re.search(r'\n  alta\("'+j+r'".*?\bn: "([^"]+)"',_t,re.S)[1] for j in J}
