import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8134','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':390,'height':780}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.goto('http://localhost:8134')
    async def put(js):
      await g.evaluate("js=>{const o={players:['Lola','Nico','Dante','Mamá'].map((n,i)=>({id:i+1,name:n,on:true,c:i})),nid:9,scr:'home',set:{}};(new Function('o',js))(o);localStorage['tetoca.v1']=JSON.stringify(o)}",js); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1']).scr")
    W="o.players.map(p=>({id:p.id,name:p.name,net:[3,-1,-1.5,-.5][p.id-1],won:2,played:5}))"
    ends={'final':("o.scr='final';o.game={turns:[{t:0,p:1,words:[{w:'a',s:'ok'}]},{t:1,p:2,words:[]}]}",'setup'),
     'iresult':("o.scr='iresult';o.ig={ord:[1,2,3,4],imp:[2],out:[2],win:'inocentes',w:'Perro',c:'animales',bg:'#FFC531'}",'isetup'),
     'bend':("o.scr='bend';o.bg={order:[1,2,3,4],max:3,lives:{1:2,2:0,3:0,4:0},out:[4,3,2],fell:{2:9,3:7,4:6},n:9}",'bsetup'),
     'kgame':(f"o.scr='kgame';const k={{key:'g1',upd:1,at:new Date().toISOString(),n:5,casa:1,pozo:10,paid:{{}},nets:{W}}};o.pk={{cfg:{{order:[1,2,3,4],casa:1,sb:.1,pozo:10,rounds:0}},g:null,undo:[],pre:null,picks:[],sel:[],paid:{{}},past:[k],open:'g1'}}",'khist')}
    for k,(js,setup) in ends.items():
      await put(js); assert await st()==k,(k,await st()); await g.wait_for_timeout(500); await g.screenshot(path=O+'f_'+k+'.png',full_page=True)
      await g.click('.ends3 [data-a=home]'); assert await st()=='home'
      await put(js); await g.locator('.ends3 div button').first.click(); print(k,'inicio ok, ajustes ->',await st())
    # poker en curso: salir y volver
    await put(""); await g.click('[data-a=poker]'); await g.click('[data-a=kstart]'); await g.click('[data-a=kact][data-v=call]'); a=await g.evaluate("JSON.stringify(JSON.parse(localStorage['tetoca.v1']).pk.g)")
    await g.click('[data-a=kstop]'); await g.wait_for_timeout(300); await g.screenshot(path=O+'f_stop.png'); await g.click('[data-a=khome]'); assert await st()=='home' and 'en curso' in await g.inner_text('.gamecard.pok'); await g.click('[data-a=poker]'); assert await st()=='ktable' and a==await g.evaluate("JSON.stringify(JSON.parse(localStorage['tetoca.v1']).pk.g)"); print('poker se retoma igual')
    # inicio con el boton de Claude simulado, varios tamaños
    await put("")
    for w,h in ((390,780),(360,640),(320,568),(412,915)):
      await g.set_viewport_size({'width':w,'height':h})
      r=await g.evaluate("()=>{const e=document.querySelector('claude-share');e.style.cssText='display:inline-block;width:150px;height:48px;background:#fff;border-radius:16px';const a=e.getBoundingClientRect(),R=document.createRange();R.selectNodeContents(document.querySelector('.word'));const m=document.querySelector('.word').getBoundingClientRect();return [a.bottom,m.top,m.bottom,document.querySelector('.panel').getBoundingClientRect().top,document.documentElement.scrollWidth]}"); print(w,h,[round(x) for x in r])
      await g.screenshot(path=O+f'f_home{w}.png')
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
