# Dibuja la imagen que se comparte con todos los resultados posibles. uso: logro.py caso,caso
import asyncio,subprocess,sys,base64
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
JS="""()=>{const P=[2,2,2,2,2],M=[[0,0,0,0,0],[1,0,0,0,2],[0,2,2,0,2],[0,2,2,2,2],P],fecha='26 de diciembre',e=(n,frase,m={})=>({j:'escalera',ok:1,n,a:'LOBO',b:'GATO',frase,fecha,...m});
window.CASO={s1:{j:'seis',ok:1,f:[P],frase:'¡A la primera!',top:1,fecha},s3:{j:'seis',ok:1,f:[M[1],M[2],P],frase:'¡Qué rápido!',top:1,fecha},s5:{j:'seis',ok:1,f:M,frase:'¡Por poquito!',fecha},s6:{j:'seis',ok:1,f:[[0,0,1,0,0],...M],frase:'¡En la última!',fecha},sx:{j:'seis',ok:0,f:[...M.slice(0,4),M[3],M[3]],frase:'¡Se me escapó!',fecha},sr:{j:'seis',ok:0,f:[],frase:'¡Se me escapó!',fecha:'30 de septiembre'},
...(()=>{const B='600090702300467090900302040030006210180200007700045080070510900040003071060004823',q=(k)=>[...B].map((d,i)=>d!=='0'?0:i%k?1:2),d=m=>({j:'sudoku',ok:1,num:'4:32',sub:'sin errores',frase:'¡Sin un solo error!',top:1,q:[...B].map(d=>d!=='0'?0:1),fecha,...m});return{d0:d({}),d1:d({num:'12:08',sub:'con 1 error',frase:'¡Casi perfecto!',top:0}),d2:d({num:'1:04:10',sub:'con 2 errores',frase:'¡Por poquito!',top:0}),dx:d({ok:0,num:'',sub:'no salió',frase:'¡Me enredé!',top:0,q:q(3)})}})(),
e3:e(3,'¡Ruta perfecta!',{top:1}),e4:e(4,'¡Ruta perfecta!',{top:1}),e5:e(5,'¡Mejor que la app!',{top:1}),e6:e(6,'¡Casi perfecta!',{a:'NIEVE',b:'FUEGO',pis:1}),e7:e(7,'¡Con rodeos!',{pis:12}),e12:e(12,'¡Vaya paseo!',{lejos:1}),e32:e(32,'¡La vuelta al mundo!',{lejos:1}),e145:e(145,'¡La vuelta al mundo!',{lejos:1}),ex:e(0,'¡Me quedé abajo!',{ok:0}),ñ:e(4,'¡Ruta perfecta!',{a:'NIÑO',b:'PIÑA',top:1})}}"""
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8177','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':400,'height':800}); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.goto('http://localhost:8177'); await g.wait_for_timeout(500)
    if not await g.evaluate("!!window.TTLOGRO"): await g.add_script_tag(url='logro.js')
    await g.evaluate(JS); L=sys.argv[1].split(',') if len(sys.argv)>1 else await g.evaluate("Object.keys(CASO)")
    for c in L:
      r=await g.evaluate("""async c=>{const t=performance.now(),f=await TTLOGRO.foto(CASO[c]),ms=performance.now()-t;const u=await new Promise(s=>{const r=new FileReader();r.onload=()=>s(r.result);r.readAsDataURL(f)});return [u.split(',')[1],Math.round(ms),f.size,f.type]}""",c); open(f'pruebas/fotos/logro_{c}.png','wb').write(base64.b64decode(r[0])); print(c,r[1],'ms',r[2]//1024,'KB')
    print('errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
