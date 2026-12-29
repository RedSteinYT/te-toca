import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8123','-d','app'],stderr=subprocess.DEVNULL)
  await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
    g=await c.new_page(); errs=[]
    g.on('response',lambda r:r.status>=400 and errs.append(r.url)); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await g.goto('http://localhost:8123/'); await g.wait_for_timeout(400)
    s=lambda n:g.screenshot(path=O+n+'.png')
    await s('01')
    await g.click('[data-a=people]')
    for n in ['Nico','Dante','Mamá','Tío Nino','Abuela Rosa']:
      await g.fill('#pname',n); await g.keyboard.press('Enter')
    await s('02'); await g.click('.sh .btn.ink'); await s('03')
    await g.click('[data-a=charadas]'); await g.screenshot(path=O+'04.png',full_page=True)
    async def tilt(u):  # beta con gamma 0: cos(beta)=u
      import math
      await g.evaluate("b=>{for(let i=0;i<8;i++)dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:b,gamma:0}))}",math.degrees(math.acos(u)))
    await tilt(0); await g.click('#sens [data-a=tilt]'); await s('05'); await tilt(.9); await s('06'); await g.click('.sh .btn.ink')
    await g.click('[data-a=start]'); await g.wait_for_timeout(500); await s('07')
    await g.click('[data-a=ready]'); await g.wait_for_timeout(300); await s('08')
    await g.wait_for_timeout(800)
    for _ in range(12): await tilt(0); await g.wait_for_timeout(100)
    await s('09'); await g.wait_for_timeout(2600)
    print('estado juego', await g.locator('.card').count())
    await tilt(0); await s('10')
    await tilt(.95); await g.wait_for_timeout(330); await s('11')
    await g.wait_for_timeout(900); print('sigue esperando volver', await g.locator('.fb').count())
    await tilt(0); await g.wait_for_timeout(200); print('nueva palabra', await g.locator('.fb').count()==0)
    await tilt(-.95); await g.wait_for_timeout(330); await s('12'); await tilt(0); await g.wait_for_timeout(700)
    # todas las palabras caben
    
    for vw in [(390,760),(320,568),(640,320),(844,390)]:
      await g.set_viewport_size({'width':vw[0],'height':vw[1]})
      print(vw,'no caben:',await g.evaluate("""()=>{const out=[],w=document.querySelector('.card .w'),c=document.querySelector('.card .tx'),L=document.querySelector('#land'),o=w.textContent;let min=999;for(const k of CATS)for(const x of k.words){w.textContent=x.split('|')[0];dispatchEvent(new Event('resize'));min=Math.min(min,parseFloat(w.style.fontSize));if(c.offsetHeight>L.clientHeight*.7||w.scrollWidth>c.clientWidth+1)out.push(x)}w.textContent=o;dispatchEvent(new Event('resize'));return [out,Math.round(min)]}"""))
    await g.set_viewport_size({'width':390,'height':760})
    await g.click('[data-a=pause]'); await g.wait_for_timeout(200); await s('13'); await g.click('[data-a=resume]')
    await g.set_viewport_size({'width':760,'height':360}); await g.wait_for_timeout(200); await s('14')
    await g.set_viewport_size({'width':390,'height':760})
    await g.evaluate("()=>{const o=performance.now.bind(performance);performance.now=()=>o()+70000}"); await g.wait_for_timeout(600); await s('15')
    await g.wait_for_timeout(1700); await s('16')
    await g.click('[data-a=fix]'); await g.click('[data-a=next]')
    # terminar rápido
    await g.evaluate("()=>{const k='tetoca.v1',o=JSON.parse(localStorage[k]);o.game.turns.forEach((t,i)=>{if(!t.words.length)t.words=[{w:'León',s:i%2?'ok':'paso'}]});o.game.i=o.game.turns.length-1;o.scr='result';localStorage[k]=JSON.stringify(o)}")
    await g.reload(); await g.wait_for_timeout(300); await g.click('[data-a=next]'); await g.wait_for_timeout(1500); await s('17')
    await g.click('[data-a=home]'); await g.click('[data-a=charadas]'); await g.click('[data-a=mine]'); await g.fill('#mword','El tío Nino bailando'); await g.set_input_files('#mfile','iconos/512.png'); await g.wait_for_timeout(500); await g.click('form[data-f=word] .btn'); await g.wait_for_timeout(200); await s('18')
    await g.click('.sh .btn.ink'); await g.click('[data-a=allcats]'); 
    if await g.locator('.cat[aria-pressed=true]').count()>0: await g.click('[data-a=allcats]')
    await g.click('[data-v=mias]'); await g.click('[data-a=start]'); await g.click('[data-a=ready]'); await g.click('[data-a=count]'); await g.wait_for_timeout(2700); await s('19')
    print('sin giro, botones', await g.locator('.taps').count()); print('ERR',errs)
    print('ancho', await g.evaluate('document.documentElement.scrollWidth'))
    await b.close()
  srv.kill()
asyncio.run(main())
