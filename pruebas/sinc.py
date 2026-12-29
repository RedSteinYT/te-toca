# Cuatro celulares en una sala, con animaciones de verdad: todos ven cada jugada, en orden, sin atrasarse, y terminan igual.
# uso: sinc.py [juegos] [jugadas] [apurado]   (apurado: juegan sin esperar a que termine la animación)
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
EST=open('pruebas/salas_mesas.py').read().split("EST='''")[1].split("'''")[0]
J=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else ['burra','locos','pesca','casino','dados','ludo','cuatro','damas','reversi','backgammon','ajedrez','naval','bj','misterio','poker']; N=int(sys.argv[2]) if len(sys.argv)>2 else 24; AP='apurado' in sys.argv; M=2 if 0 else 4
async def dale(g,m):
  try: await g.click('[data-a=rap][data-v=call]' if m%7!=5 else '[data-a=rap][data-v=fold]',timeout=3000)
  except Exception as e:
    await g.screenshot(path='/tmp/dale.png'); print('NO PUDO TOCAR',m,await g.evaluate("JSON.stringify([RS.d.v,RS.d.fase,RS.d.g&&RS.d.g.round&&RS.d.g.round.turn,RS.d.yo,AAN.queda(),(window.__v||[]).slice(-6)])"),str(e)[-500:],flush=True)
async def main():
  S=subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]; mal=[]
  def cam(s,a,b): assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
  aj=cam(open('app/app.js').read(),'const rurl =','window.RS=RS; window.SS=S; window.AAN=AN; window.QQ=()=>RQ0.length; const rurl ='); aj=cam(aj,'RQ0.shift(); rview(','RQ0.shift(); (window.__v=window.__v||[]).push([m.d.b&&m.d.b.ev?m.d.b.ev.n:m.d.v,Date.now()-m.at,m.d.fase,m.d.v,RQ0.length]); rview('); aj=cam(aj,'const burrito = () => {','const burrito = () => { window.__b=(window.__b||0)+1;'); ju=cam(open('app/juegos.js').read(),"function sigue() {","window.TM=x=>mover(x); function sigue() {")
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for j in J:
      nj=2 if j in('cuatro','damas','reversi','backgammon','ajedrez','naval') else 3; G=[]; ro=0
      for i,nm in enumerate(['Nico','Valentina','Ramiro','Quieta'][:4]):
        c=await b.new_context(user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',viewport=[{'width':390,'height':780},{'width':360,'height':640},{'width':320,'height':568},{'width':390,'height':780}][i],has_touch=True,is_mobile=True,reduced_motion='reduce' if i==3 else 'no-preference'); g=await c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e,j=j:er.append(j+': '+str(e)[:300]))
        await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795";',content_type='text/javascript')); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/juegos.js',lambda r:r.fulfill(body=ju,content_type='text/javascript')); await g.goto('http://localhost:8152')
        if i==0: await g.click(f'.gamecard[data-a={j}]'); await g.click('[data-a=modo][data-v=sala]'); await g.fill('#rnm',nm); await g.click('.foot [data-a=rcrear]'); await g.wait_for_selector('.rlb'); cod=await g.inner_text('.rcod b')
        else: await g.click('[data-a=runir]'); await g.fill('#rnm',nm); await g.fill('#rcod',cod); await g.click('[data-f=rcod] .btn'); await g.wait_for_selector('.rlb')
        await g.evaluate("addEventListener('click',e=>{const q=e.target.closest('[data-a]');window.__cl=[q?q.dataset.a+' '+q.dataset.v:e.target.outerHTML.slice(0,90),RS.d.v]},true)"); G.append(g)
      A=G[0]; await A.wait_for_function("RS.d.jug.length===4"); await A.wait_for_timeout(2700); await A.click('[data-a=rgo]'); await A.wait_for_function("RS.d.fase!=='espera'"); m=0; de=0
      if j=='poker': [await g.evaluate("0") for g in G]
      for t in range(4000):
        d=await A.evaluate("({f:RS.d.fase,x:RS.d.b&&RS.d.b.fase})")
        if d['f']=='fin' or m>=N: break
        hizo=False
        for g in G:
          if await g.evaluate("QQ()" if AP else "QQ()||AAN.queda()>40"): continue
          if j=='burra':
            x=await g.evaluate("!!(RS.d.b&&RS.d.fase==='juego'&&RS.d.b.turno===RS.d.yo&&!RS.sucio)")
            if x:
              v=await g.evaluate("RS.d.v"); q=g.locator('.ur button, .um .si'); c=await q.count()
              if c: await q.nth(m%c).click(); hizo=True
          elif j=='poker':
            if d['f']=='res' and await g.evaluate("RS.d.fase==='res'") and await g.locator('.stick .btn').count(): v=await g.evaluate("RS.d.v"); await g.locator('.stick .btn').first.click(); hizo=True
            elif await g.evaluate("!!(RS.d.g&&RS.d.g.round&&RS.d.fase==='mano'&&RS.d.g.round.turn===RS.d.yo&&!RS.sucio)"): v=await g.evaluate("RS.d.v"); await dale(g,m); hizo=True
          else:
            x=await g.evaluate(EST)
            if x: v=await g.evaluate("RS.d.v"); await g.evaluate("x=>TM(x)",x); hizo=True
          if hizo:
            m+=1
            try: await g.wait_for_function("v=>RS.d.v>v",arg=v,timeout=6000)
            except Exception: mal.append((j,'no avanzó',v,m,await g.evaluate("[RS.d.v,RS.d.b&&RS.d.b.turno===RS.d.yo,RS.d.b&&RS.d.b.puede,RS.d.b&&JSON.stringify(RS.d.b.ev),RS.d.consulta,RS.d.faltan,document.querySelector('#toast').textContent,window.__cl]"))); await g.screenshot(path='/tmp/noav.png')
            break
        if not hizo:
          if j in('bj','dados'): await A.evaluate("RS.d.b&&['pago','muestra'].includes(RS.d.b.fase)&&RS.d.fase==='juego'&&AAN.queda()<40&&TM({a:'seguir'})")
          await A.wait_for_timeout(40)
      await A.wait_for_timeout(4200); L=[await g.evaluate("window.__v") for g in G]; F=[await g.evaluate("[RS.d.v,RS.d.fase,RS.d.b&&RS.d.b.ev?RS.d.b.ev.n:0,RS.d.b?RS.d.b.turno:RS.d.g&&RS.d.g.round&&RS.d.g.round.turn,AAN.queda()|0,document.querySelectorAll('#vuelo>*:not(.sel)').length]") for g in G]
      # orden y saltos
      V=[[x[3] for x in l] for l in L]
      for i,v in enumerate(V):
        if v!=sorted(v): mal.append((j,i,'desorden'))
      E=[list(dict.fromkeys(x[0] for x in l if x[2] in('juego','mano'))) for l in L]; base=E[0]
      for i,e in enumerate(E):
        c=min(len(e),len(base))
        if set(e[-c+1:])!=set(base[-c+1:]) and c>2: mal.append((j,i,'jugadas distintas',[z for z in set(e)^set(base)][:6]))
      if len({tuple(f[:4]) for f in F})>1: mal.append((j,'terminan distinto',F))
      if any(f[4] or f[5] for f in F): mal.append((j,'algo quedó volando',F,[await g.evaluate("document.querySelector('#vuelo').innerHTML.slice(0,200)") for g in G]))
      at=[max(x[1] for x in l) for l in L]; co=[max(x[4] for x in l) for l in L]; ex=''
      if j=='burra': bs=[await g.evaluate("window.__b||0") for g in G]; ex=f'rebuznos por celular {bs}'
      print(j,m,'jugadas | vistas por celular',[len(e) for e in E],'| mayor espera ms',at,'| mayor cola',co,ex,flush=True)
      for g in G: await g.context.close()
    print('MAL',mal,'errores',list(dict.fromkeys(er))[:6]); await b.close()
  S.kill(); web.kill()
asyncio.run(main())
