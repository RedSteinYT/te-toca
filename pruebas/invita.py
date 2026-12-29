# Dibuja las invitaciones: 18 juegos por 3 mesas. uso: invita.py [juegos] [mesas]
import asyncio,subprocess,sys,base64
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8184','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.XX={get INV(){return CONVITE},get RJ(){return RJ}}; const rurl =',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':400,'height':800}); g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:m.type=='error' and er.append(m.text[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8184'); await g.wait_for_timeout(600)
    J=await g.evaluate("XX.INV.juegos"); R=await g.evaluate("Object.keys(XX.RJ)"); print('juegos con sala sin invitación:',[x for x in R if x not in J],'de más:',[x for x in J if x not in R])
    L=sys.argv[1].split(',') if len(sys.argv)>1 else J; M=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else [0,1,2]; ms=[]; kb=[]
    for j in L:
      for n in M:
        r=await g.evaluate("""async([j,n])=>{const t=performance.now(),f=await XX.INV.foto(j,'RSND',n),ms=performance.now()-t;const u=await new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result);r.readAsDataURL(f)});return [u.split(',')[1],Math.round(ms),f.size]}""",[j,n]); open(f'pruebas/fotos/inv_{j}_{n}.png','wb').write(base64.b64decode(r[0])); ms.append(r[1]); kb.append(r[2]//1024)
    print('ms',min(ms),'a',max(ms),'KB',min(kb),'a',max(kb),'errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
