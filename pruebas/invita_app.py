# Las cinco imágenes para compartir la app: se dibujan, están todos los personajes y los mensajes empiezan con el nombre
import asyncio,subprocess,base64
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8183','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.XX={get C(){return CONVITE}}; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':400,'height':800}); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8183'); await g.wait_for_timeout(600)
    ME={'locos':'locos','pinta':'pinta'}; H=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(x=>x.dataset.a)"); EL=await g.evaluate("XX.C.elenco"); print('juegos',len(H),'sin personaje:',[x for x in H if x not in EL],'de más:',[x for x in EL if x not in H])
    fu=open('app/invita.js').read(); 
    for n,k in ((3,'La combi'),(4,'Se fue la luz')):
      i=fu.index('// '+k); t=fu[i:fu.index('\n    }',i)]; print(k,'faltan:',[x for x in EL if f'"{x}"' not in t])
    c=await g.context.new_cdp_session(g)
    for v in (1,6):
      await c.send('Emulation.setCPUThrottlingRate',{'rate':v}); ms=[]
      for n in range(5):
        r=await g.evaluate("""async n=>{const t=performance.now(),f=await XX.C.fotoApp(n),ms=performance.now()-t;const u=await new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result);r.readAsDataURL(f)});return [u.split(',')[1],Math.round(ms),f.size>>10]}""",n); ms.append((r[1],r[2])); open(f'pruebas/fotos/app_{n}.png','wb').write(base64.b64decode(r[0]))
      print('procesador',v,'(ms, KB)',ms)
    print('\n=====\n'.join([await g.evaluate("n=>XX.C.textoApp(n)",n) for n in range(5)])); print('errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
