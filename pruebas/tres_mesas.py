# Las tres mesas para invitar a la sala de un juego, en una sola lámina: python3 pruebas/tres_mesas.py popular
import asyncio,subprocess,base64,sys,io
from PIL import Image
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main(js):
  srv=subprocess.Popen(['python3','-m','http.server','8184','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.XX={get C(){return CONVITE}}; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':400,'height':800}); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8184'); await g.wait_for_timeout(600); print(await g.evaluate("Object.keys(XX.C)"))
    for j in js:
      I=[]
      for n in range(3):
        r=await g.evaluate("""async([j,n])=>{const f=await XX.C.foto(j,'KLMR',n);return await new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result.split(',')[1]);r.readAsDataURL(f)})}""",[j,n]); I.append(Image.open(io.BytesIO(base64.b64decode(r))).convert('RGB').resize((540,675)))
      k=Image.new('RGB',(550*3,675)); [k.paste(i,(n*550,0)) for n,i in enumerate(I)]; k.save(f'pruebas/fotos/mesas_{j}.png')
    print('errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main(sys.argv[1:]))
