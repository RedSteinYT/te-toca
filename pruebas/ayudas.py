# Las 30 ayudas y la guía: abren, caben en 320 y 393, dicen cuántos juegan, son cortas, y de la guía se vuelve a la ayuda de donde se vino
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
LARGAS={'misterio':290,'lobo':250,'casino':225} # las que tienen muchas reglas; las demás, 190 palabras como máximo
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8381','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  def ok(q,b,x=''):
    if not b: print('MAL  '+q,x); mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w in(320,393):
      c=await b.new_context(viewport={'width':w,'height':760},has_touch=True,is_mobile=True,locale='es-PE',reduced_motion='reduce'); g=await c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:200])); U='http://localhost:8381/'
      await g.goto(U+'config.js'); await g.evaluate("localStorage['tetoca.v1']=JSON.stringify({nid:20,players:['Nico','Eva','Beto','Lola','Pepa','Toño','Lucho','Rosa'].map((n,i)=>({id:i+1,name:n,on:true,c:i}))})"); await g.goto(U); await g.wait_for_timeout(500)
      J=await g.evaluate("[...document.querySelectorAll('.gamecard')].map(e=>[e.dataset.a,e.querySelector('h3').textContent])"); ok(f'{w}: están los juegos',len(J)>=30,len(J)); q=0
      mide="(()=>{const s=document.querySelector('.sh');return s.scrollWidth<=s.clientWidth&&![...s.querySelectorAll('section,.gud span,.gua,.gut')].some(e=>{const r=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+1||r.right>innerWidth-10||r.left<10})})()"
      for j,n in J:
        await g.evaluate("j=>document.querySelector('.gamecard[data-a='+j+']').click()",j); await g.wait_for_timeout(120); await g.evaluate("[...document.querySelectorAll('button')].find(b=>/Cómo se juega/.test(b.textContent)).click()"); await g.wait_for_timeout(120)
        k,t,d=await g.evaluate("[document.querySelector('#sheet').dataset.k,document.querySelector('#sheet .how').innerText,document.querySelector('#sheet .gud').innerText]"); L=len(t.split()); q+=L; ok(f'{w} {j}: cabe',await g.evaluate(mide)); ok(f'{w} {j}: es corta',L<=LARGAS.get(j,190),L); ok(f'{w} {j}: dice cuántos juegan',any(x in d for x in('Desde','De ','Solo')),d); ok(f'{w} {j}: no repite lo de la guía','votan si siguen' not in t and 'puede volver y seguir' not in t and 'a los 3, 7, 14' not in t)
        await g.evaluate("document.querySelector('.gua').click()"); await g.wait_for_timeout(90); r=await g.evaluate("[document.querySelector('#sheet').dataset.k,[...document.querySelectorAll('.gut[data-ab=\"1\"]')].map(e=>e.dataset.k).join(),document.querySelector('#sheet .btn.ink').textContent]"); ok(f'{w} {j}: abre la guía y ofrece volver',r[0]=='guia' and r[2]=='Volver a '+n and r[1]==('racha' if 'Reto del día' in d else ''),r)
        await g.evaluate("document.querySelector('[data-a=guiavuelve]').click()"); await g.wait_for_timeout(90); ok(f'{w} {j}: vuelve a su ayuda',await g.evaluate("[document.querySelector('#sheet').dataset.k,document.querySelector('#sheet .how').innerText]")==[k,t]); await g.evaluate("document.querySelector('#sheet [data-a=close]').click()"); await g.wait_for_timeout(60); await g.evaluate("document.querySelector('#app [data-a=home]').click()"); await g.wait_for_timeout(90)
      print(w,len(J),'ayudas,',q,'palabras')
      # la guía desde el inicio: siete temas, uno abierto a la vez, y todos caben
      await g.locator('.gui').scroll_into_view_if_needed(); await g.locator('.gui').tap(); await g.wait_for_timeout(200); T=await g.evaluate("[...document.querySelectorAll('.gut')].map(e=>e.dataset.k)"); ok(f'{w}: la guía tiene sus temas',len(T)==8,T); ok(f'{w}: desde el inicio no ofrece volver a ningún juego',await g.locator('[data-a=guiavuelve]').count()==0)
      for k in T:
        await g.locator(f'.gut[data-k={k}] button').tap(); await g.wait_for_timeout(420); r=await g.evaluate("k=>{const A=[...document.querySelectorAll('.gut[data-ab=\"1\"]')],e=A[0];return [A.length,e&&e.dataset.k===k,e&&e.querySelector('button').getAttribute('aria-expanded'),e&&e.querySelector('.guc').offsetHeight>40]}",k); ok(f'{w} guía {k}: se abre sola',r==[1,True,'true',True],r); ok(f'{w} guía {k}: cabe',await g.evaluate(mide))
      t=await g.evaluate("document.querySelector('.gut[data-k=racha]').textContent"); ok(f'{w}: la guía nombra todos los retos',all(x in t for x in('Escalera','Seis intentos','Sudoku','Sopa de letras')) and all(x in t for x in('3','7','14','30','60','100','365')),t)
      await g.locator('.gut[data-ab="1"] button').tap(); await g.wait_for_timeout(300); ok(f'{w}: tocar el abierto lo cierra',await g.locator('.gut[data-ab="1"]').count()==0); await c.close()
    await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
