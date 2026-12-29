# Graba los sonidos en archivos para medirlos y verlos
import asyncio,subprocess,sys,base64,numpy as np
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
JS='''async([k,a,s])=>{const SR=44100,o=new OfflineAudioContext(1,SR*s,SR);const X=window.TTF({on:()=>true,T:()=>'<svg></svg>',cols:['#D93A30'],buzz(){}});X.arma(o);X.SND[k](...a);const b=await o.startRendering();const d=b.getChannelData(0);const u=new Uint8Array(d.buffer);let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(t)}'''
async def main(L):
  W=subprocess.Popen(['python3','-m','http.server','8161','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); R={}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); await g.goto('http://localhost:8161/index.html')
    for k,a,s in L: R[k+str(a)]=np.frombuffer(base64.b64decode(await g.evaluate(JS,[k,a,s])),np.float32)
    await b.close()
  W.kill(); return R
if __name__=='__main__':
  L=[('burra',[4],5)]+[(k,[],2.6) for k in 'vuelo baja desliza arrebata baraja mazo brinco boing ay silbido clop tumba redoble platillo chiste grillos sello bolillero caja fichas corcho tachan latido uuu aplauso hoja carta pieza ok win'.split()]
  R=asyncio.run(main(L))
  for k,x in R.items():
    on=np.nonzero(np.abs(x)>.004)[0]; print(f"{k:14} pico {np.abs(x).max():.2f}  fuerza {np.sqrt((x[on[0]:on[-1]]**2).mean()):.3f}  dura {on[-1]/44100:.2f}s")
  np.save('/tmp/burra.npy',R['burra[4]'])
