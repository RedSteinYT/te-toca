# La melodía de Te Toca: suena y bailan al tocar el logo o a las mascotas en un día normal, no se encima, se apaga al salir y al final todo queda igual
import asyncio,subprocess,json
from playwright.async_api import async_playwright
from PIL import Image
AJ=lambda:open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A;window.SNDX=SND;window.WAKEX=wake;window.__tema=0;{const f=SND.tema;SND.tema=()=>{window.__tema++;f()};const g=SND.fes;SND.fes=k=>{window.__fes=k;g(k)}}const rurl =',1)
# cuenta las notas que de verdad se programan
ESPIA="(()=>{window.__osc=0;const f=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){window.__osc++;return f.apply(this,a)}})()"
MIDE="JSON.stringify([...document.querySelectorAll('#app button,#app h1,#app h2,#app .panel')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))"
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8233','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.7); er=[]; mal=[]; U='http://localhost:8233/'; aj=AJ()
  def ok(q,b,x=''):
    print(('bien ' if b else 'MAL  ')+q,'' if b else x); b or mal.append(q)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required'])
    async def cel(w=393,h=820,mov='no-preference',q='',est={'nid':1},dia=(2027,2,10)):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,reduced_motion=mov); g=await c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e)[:250])); await g.add_init_script(ESPIA+";(()=>{const D=Date;window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+DES)}static now(){return D.now()+DES}};const DES=new D(%d,%d,%d,15).getTime()-D.now()})()"%dia)
      await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto(U+'config.js'); await g.evaluate("o=>localStorage['tetoca.v1']=JSON.stringify(o)",est); await g.goto(U+q); await g.wait_for_timeout(700); return g
    toca=lambda g,s='.home .duo':g.evaluate("s=>document.querySelector(s).dispatchEvent(new MouseEvent('click',{bubbles:true}))",s)
    for w,h in((320,568),(393,820),(768,1024)):
      g=await cel(w,h); html=await g.evaluate("document.querySelector('.hero').innerHTML"); m0=await g.evaluate(MIDE); o0=await g.evaluate('__osc'); await toca(g); await g.wait_for_timeout(120); o1=await g.evaluate('__osc'); ok(f'{w}: tocar a las mascotas toca la melodía',await g.evaluate('__tema')==1 and o1-o0>60,(o0,o1)); ok(f'{w}: y bailan',await g.evaluate("document.querySelectorAll('.duo g').length>=4&&!!document.querySelector('.choca')"))
      for _ in range(3): await toca(g,'.home .word'); await toca(g)
      ok(f'{w}: tocar varias veces no encima otra',await g.evaluate('__osc')==o1 and await g.evaluate('__tema')==1); ok(f'{w}: nada más se mueve de su sitio',await g.evaluate(MIDE.replace('#app h1,',''))==json.dumps([x for x in json.loads(m0)],separators=(',',':')) or await g.evaluate(MIDE)==m0,'')
      if w!=768: # una foto en cada momento, con el baile detenido
        F=[]
        for t in (0,155+110,465+110,775,775+80,930,1085,1240+60,17*155+60,22*155+110,27*155,28*155):
          await g.evaluate("t=>document.getAnimations().forEach(a=>{if(a.effect.getTiming().iterations===Infinity)return;a.pause();a.currentTime=t})",t); await g.screenshot(path='/tmp/t.png',clip={'x':0,'y':0,'width':w,'height':330}); F.append(Image.open('/tmp/t.png').convert('RGB').resize((w,330)))
        k=Image.new('RGB',(w*6+50,670),'#777'); [k.paste(f,((i%6)*(w+10),i//6*340)) for i,f in enumerate(F)]; k.save(f'pruebas/fotos/tema_{w}.png'); await g.evaluate("document.getAnimations().forEach(a=>{if(a.playState==='paused')a.play()})")
      await g.wait_for_timeout(5200); ok(f'{w}: al terminar, todo queda como estaba',await g.evaluate("document.querySelector('.hero').innerHTML")==html,''); await toca(g); await g.wait_for_timeout(100); ok(f'{w}: y se puede tocar otra vez',await g.evaluate('__tema')==2 and await g.evaluate('__osc')>o1); await g.context.close()
    g=await cel(); await toca(g); await g.wait_for_timeout(300); await g.click('.gamecard[data-a=seis]'); await g.wait_for_timeout(300); ok('entrar a un juego la apaga',await g.evaluate("SS.scr")=='gset' or await g.evaluate("SS.scr")!='home',await g.evaluate("SS.scr")); o=await g.evaluate('__osc'); await g.evaluate("AA.home()"); await g.wait_for_timeout(200); await toca(g); await g.wait_for_timeout(100); ok('al volver al inicio empieza de nuevo, sin esperar a la anterior',await g.evaluate('__tema')==2 and await g.evaluate('__osc')>o+60); await g.context.close()
    g=await cel(est={'nid':1,'set':{'sound':False}}); o=await g.evaluate('__osc'); await toca(g); await g.wait_for_timeout(150); ok('silenciada: bailan sin sonar',await g.evaluate('__osc')==o and await g.evaluate("!!document.querySelector('.choca')")); await g.context.close()
    g=await cel(mov='reduce'); o=await g.evaluate('__osc'); await toca(g); await g.wait_for_timeout(150); ok('con menos movimiento: suena sin bailar',await g.evaluate('__osc')>o+60 and not await g.evaluate("!!document.querySelector('.choca')")); await g.context.close()
    g=await cel(q='?fiesta=navidad'); await toca(g,'.home .hero'); await g.wait_for_timeout(200); o=await g.evaluate('__osc'); await toca(g,'.home .hero'); await toca(g,'.home .hero'); ok('en una fiesta suena la suya, y tampoco se encima',await g.evaluate('__fes')=='navidad' and await g.evaluate('__tema')==0 and await g.evaluate('__osc')==o); await g.context.close()
    g=await cel(q='?fiesta=lima'); await toca(g); await g.wait_for_timeout(150); ok('en una fiesta chiquita, la suya',await g.evaluate('__fes')=='lima' and await g.evaluate('__tema')==0); await g.context.close()
    # 28 de febrero: cambia la música y nada de lo que se ve
    async def nota(g): return await g.evaluate("SNDX.TEMA.M.length")
    async def foto(dia,q=''):
      g=await cel(dia=dia,q=q,mov='reduce'); await g.wait_for_timeout(300); await g.add_style_tag(content='*{animation:none!important;transition:none!important}'); await g.evaluate("(document.querySelector('#sheet:not([hidden]) [data-a=close]')||{click(){}}).click()"); await g.wait_for_timeout(300); x=await g.screenshot(); n=await nota(g); o=await g.evaluate('__osc'); await toca(g); await g.wait_for_timeout(120); f=await g.evaluate('__osc')-o; await g.context.close(); return x,n,f
    a,b1,c1=await foto((2027,1,27)),await foto((2027,1,28)),await foto((2027,2,1)); ok('28 de febrero: otra música',a[1]==16 and c1[1]==16 and b1[1]==25 and b1[2]!=a[2],(a[1:],b1[1:],c1[1:])); ok('y se ve exactamente igual que el día anterior y el siguiente',a[0]==b1[0]==c1[0])
    a,b1=await foto((2028,1,27)),await foto((2028,1,28)); print('    27 y 28 de febrero de 2028, en Carnaval:',a[1],b1[1]); ok('si cae en Carnaval, se ve igual y suena el cumpleaños',a[0]==b1[0] and b1[1]==25 and b1[2]!=a[2] and b1[2]>100,(a[1:],b1[1:]))
    g=await cel(dia=(2027,1,28)); html=await g.evaluate("document.querySelector('.hero').innerHTML"); await toca(g); await g.wait_for_timeout(200); ok('bailan a ese ritmo',await g.evaluate("!!document.querySelector('.choca')")); await g.wait_for_timeout(7600); ok('y al terminar todo queda igual',await g.evaluate("document.querySelector('.hero').innerHTML")==html); await g.context.close()
    g=await cel(); await toca(g,'.panel h2'); await g.wait_for_timeout(100); ok('tocar otra cosa no la enciende',await g.evaluate('__tema')==0); await g.context.close(); await b.close()
  finally: W.kill()
  print('MAL',mal,'errores',er)
if __name__=='__main__': asyncio.run(main())
