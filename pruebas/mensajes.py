# Imprime el mensaje de cada resultado posible, tal como sale de la app
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8181','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;const rurl =',1); lj=open('app/letras.js').read().replace('  A.lcom = async','  window.MENS=mensaje; A.lcom = async',1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/letras.js',lambda r:r.fulfill(body=lj,content_type='text/javascript')); await g.goto('http://localhost:8181'); await g.wait_for_timeout(500)
    L=await g.evaluate("""()=>{const D=new Date(),k=`${D.getFullYear()}-${D.getMonth()+1}-${D.getDate()}`,o=[],w='banda',X=['carne','sutil','perro','torre','perla','monte'];
      for(let n=1;n<7;n++)o.push(['seis '+n,MENS({j:'seis',cfg:{dia:k},g:{w,j:{uyo:{l:[...X.slice(0,n-1),w],ok:true}}}})]);o.push(['seis no',MENS({j:'seis',cfg:{dia:k},g:{w,j:{uyo:{l:X,ok:false}}}})]);o.push(['seis ayer',MENS({j:'seis',cfg:{dia:'2026-1-2'},g:{w,j:{uyo:{l:[w],ok:true}}}})]);
      for(const n of [3,4,5,6,7,10,11,19,20,145])o.push(['escalera '+n,MENS({j:'escalera',cfg:{dia:k},g:{a:'lobo',b:'gato',par:4,j:{uyo:{l:['lobo'],p:0,mej:{n,l:[]}}}}})]);o.push(['escalera con pista',MENS({j:'escalera',cfg:{dia:k},g:{a:'lobo',b:'gato',par:4,j:{uyo:{l:['lobo'],p:1,mej:{n:4,l:[]}}}}})]);o.push(['escalera no',MENS({j:'escalera',cfg:{dia:'2026-1-2'},g:{a:'niño',b:'piña',par:4,j:{uyo:{l:['niño'],p:0,mej:null}}}})]);return o}""")
    for n,t in L: print('---',n,len(t)); print('\n'.join(t.split('\n')[:5] if n not in('seis 5','escalera 5') else t.split('\n')))
    mal=[n for n,t in L if 'undefined' in t or 'NaN' in t or t.count('*')!=4 or 'BANDA' in t.upper()]; print('MAL',mal,'errores',er); await b.close()
  finally: srv.kill()
asyncio.run(main())
