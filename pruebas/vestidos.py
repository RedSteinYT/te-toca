# De cada fiesta grande, lo que viste a los juegos: el color, la tira y el dibujo de fondo. Lo usan construir.py y juego_fiestas.py.
# Si algo de eso cambia, su firma cambia, y los juegos se vuelven a mirar con esa fiesta
import re,hashlib
def vestidos(d='app'):
  s=open(f'{d}/festivos.js',encoding='utf-8').read(); i=s.find('\n  const F = {'); f=s[i:s.find('\n  };',i)]
  return {k:hashlib.sha256('|'.join(re.findall(r'fon: "[^"]*"|(?:tira|pat): \[[^\n]*',b)).encode()).hexdigest()[:10] for k,b in re.findall(r'\n    (\w+): \{(.*?)(?=\n    \w+: \{|\n    //|$)',f,re.S) if 'mini: 1' not in b and 'fon: "' in b}
VISTAS='pruebas/fiestas_vistas.json'
