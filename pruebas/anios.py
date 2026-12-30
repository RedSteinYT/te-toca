# El año nunca se escribe a mano: la cinta, el sombrero y todo lo que muestre un año salen de la fecha del celular, también si la medianoche llega con la app abierta
import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
  mal=[]
  W=subprocess.Popen(['python3','-m','http.server','8897','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.7)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for d in ('2026-12-30','2026-12-31','2027-01-01','2027-12-30','2027-12-31','2028-01-02','2035-12-31'):
      c=await b.new_context(viewport={'width':393,'height':792},timezone_id='America/Lima',has_touch=True,is_mobile=True,service_workers='block'); g=await c.new_page(); await g.clock.install(time=d+'T17:00:00Z'); await g.goto('http://localhost:8897/'); await g.clock.run_for(900)
      LEE="[document.querySelector('#fcin').textContent,[...document.querySelectorAll('.fduo text')].map(x=>x.textContent).join(),[...new Set((document.querySelector('#fcin').innerHTML+document.querySelector('#fes').innerHTML).match(/\\b20[2-9]\\d\\b/g)||[])].join()]"
      y=str(int(d[:4])+(d[5:7]=='12')); q={'30':f'Faltan 2 días para el {y}','31':'¡Hoy es la gran noche!'}.get(d[8:],f'¡Feliz {y}!'); r=await g.evaluate(LEE); si=r==[q,y,y]; print('bien' if si else 'MAL',d,r); si or mal.append(d)
      if d=='2026-12-31': await g.clock.run_for(13*3600*1000); r=await g.evaluate(LEE); si=r==['¡Feliz 2027!','2027','2027']; print('bien' if si else 'MAL','pasa la medianoche con la app abierta',r); si or mal.append('medianoche')
      await c.close()
  finally: W.kill()
  print('MAL',mal)
asyncio.run(main())
