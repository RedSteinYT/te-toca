# Filma la entrada de la ventana "¡Te toca!" cuadro por cuadro, para revisarla a ojo
import asyncio,subprocess,json,io
from PIL import Image
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
T=[0,120,300,420,520,640,760,900,1040,1200,1500,2300]
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8188','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':390,'height':780}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
    await g.goto('http://localhost:8188/config.js'); n=await g.evaluate("(()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)})()")
    await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",{'nid':1,'est':{j:{'n':9,'ok':8,'per':0,'racha':r,'ult':n-1} for j,r in(('escalera',5),('seis',2))}})
    await g.add_init_script("new MutationObserver(()=>{const s=document.querySelector('#sheet');if(s&&s.dataset.k==='lrec'&&!window.__q){window.__q=1;requestAnimationFrame(()=>document.getAnimations().forEach(a=>a.pause()))}}).observe(document,{subtree:true,attributes:true,childList:true})")
    await g.goto('http://localhost:8188/?reto'); await g.wait_for_selector('.lrh'); await g.wait_for_timeout(300); I=[]
    for t in T:
      await g.evaluate("t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})",t); I.append(Image.open(io.BytesIO(await g.screenshot())).convert('RGB').resize((273,546)))
    c=Image.new('RGB',(6*283,2*556),'white'); [c.paste(i,(k%6*283,k//6*556)) for k,i in enumerate(I)]; c.save('pruebas/fotos/reto_cine.png'); print('errores',er); await b.close()
  W.kill()
asyncio.run(main())
