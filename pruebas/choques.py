# Dos juegos no pueden usar el mismo nombre para una acción, una pantalla o una ventana: el segundo dejaría sin efecto al primero.
# Y todo botón dibujado debe tener su acción
import asyncio,subprocess,re,glob
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8186','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; aj=open('app/app.js').read(); vig=[]
  for n in ('A','SCR','SH'):
    m=re.search(r'^const '+n+r' = \{',aj,re.M); assert m,n; aj=aj[:m.start()]+f'const {n} = __vig("{n}", {{'+aj[m.end():]
    i=m.start(); k=re.search(r'^\};?',aj[i:],re.M); aj=aj[:i+k.start()]+'});'+aj[i+k.end():]; vig.append(n)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':390,'height':780}); g.on('pageerror',lambda e:er.append(str(e)[:300]))
    await g.add_init_script("window.__D=[];window.__N={};window.__vig=(n,o)=>new Proxy(o,{set(t,k,v){if(k in t&&t[k]!==v)__D.push(n+'.'+String(k)+'  '+new Error().stack.split('\\n').slice(2,4).map(x=>x.replace(/.*\\//,'')).join(' < '));t[k]=v;__N[n]=t;return true}})")
    await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8186'); await g.wait_for_timeout(800)
    D=await g.evaluate('__D'); K=set(await g.evaluate('Object.keys(__N.A)')); print('nombres vigilados',await g.evaluate('Object.entries(__N).map(([k,o])=>k+" "+Object.keys(o).length)')); usa=set(); [usa.update(re.findall(r'data-a="(\w+)"',open(f).read())) for f in glob.glob('app/*.js')]; D+=['botón sin acción: '+x for x in sorted(usa-K)]; print('\n'.join(D)); print('MAL',D,'errores',er); await b.close()
  W.kill()
asyncio.run(main())
