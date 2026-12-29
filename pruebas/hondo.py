# Corre otra prueba con el celular en modo noche y, cada vez que esa prueba espera, mira si algún texto de la pantalla no se lee.
#   python3 pruebas/hondo.py mesas.py locos bj     (lo que sigue al nombre son los argumentos de esa prueba)
# Sirve para llegar a lo que noche.py no alcanza: medias partidas, avisos, manos ganadoras. Fotos en pruebas/fotos/hondo/
import sys,os,io,re,time,asyncio
import numpy as np
from PIL import Image
import playwright.async_api as PA
N=open('pruebas/noche.py',encoding='utf-8').read(); os.environ['DETALLE']='1'; T={'re':re,'np':np,'os':os,'Image':Image}; exec(N[N.index('TXT="""'):N.index('def lamina')],T); mide=T['mide']
O='pruebas/fotos/hondo/'; os.makedirs(O,exist_ok=True); pr=sys.argv[1].replace('.py',''); vio={}; ult={}; antes={}; n=[0,0]
nc=PA.Browser.new_context; np0=PA.Browser.new_page; wt=PA.Page.wait_for_timeout
async def ctx(self,**k): k['color_scheme']='dark'; return await nc(self,**k)
async def pag(self,**k): k['color_scheme']='dark'; return await np0(self,**k)
async def espera(self,ms):
  t=time.time()
  if t-ult.get(self,0)>.5 and n[0]<900 and ms>=60:
    ult[self]=t
    try:
      if await self.evaluate("document.documentElement.hasAttribute('data-noche')"):
        im=Image.open(io.BytesIO(await self.screenshot(scale='css'))).convert('RGB'); n[0]+=1; ahora=set()
        for q in await mide(None or self,im,im,None):
          k=re.sub(r' en -?\d+,.*? rgb| rgb',' rgb',re.sub(r'\d+','#',q)); 
          if 'encandila' in q: k='encandila'
          ahora.add(k)
          if k not in antes.get(self,()): continue # a mitad de una animación puede leerse mal: cuenta si sigue así en la mirada siguiente
          if vio.setdefault(k,0)<1: n[1]+=1; f=f'{O}{pr}_{n[1]}.png'; im.save(f); print(f'HONDO {pr} {n[1]}: {q}',flush=True)
          vio[k]+=1
        antes[self]=ahora
    except Exception as e:
      if not any(x in str(e) for x in('closed','navigat','destroyed')): print('HONDO error',str(e)[:160])
    ms-=min(ms,(time.time()-t)*1000)
  return await wt(self,ms)
PA.Browser.new_context=ctx; PA.Browser.new_page=pag; PA.Page.wait_for_timeout=espera
sys.argv=['pruebas/'+sys.argv[1]]+sys.argv[2:]; sys.path.insert(0,'pruebas')
src=re.sub(r'\b8(\d{3})\b',r'9\1',open(sys.argv[0],encoding='utf-8').read()) # otros puertos: puede correr a la vez que las demás pruebas
try: exec(compile(src,sys.argv[0],'exec'),{'__name__':'__main__','__file__':sys.argv[0]})
except SystemExit: pass
except BaseException as e: print('HONDO la prueba terminó con',repr(e)[:200])
print(f'HONDO {pr}: {n[0]} pantallas miradas, {len(vio)} cosas')
