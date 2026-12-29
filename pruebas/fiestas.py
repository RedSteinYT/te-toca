# Filma en tiempo real los juegos de fiesta, el poker y los menús. uso: fiestas.py [grupo,...]  -> /tmp/re_<nombre>.png
import asyncio,subprocess,sys,io,base64,json
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from PIL import Image
N=['Lola','Nico','Dante','Mamá','Nino','Abuela Rosa','Diego','Carla','Papá']
async def main(G):
  W=subprocess.Popen(['python3','-m','http.server','8168','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js').read().replace('const rurl =','window.SS=S;window.AAN=AN;window.AA=A;window.DR=()=>keep(); const rurl =',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    class T:
      async def abre(t,n=5,scroll=0,**k):
        t.c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); g=t.g=await t.c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript'))
        await g.goto('http://localhost:8168'); await g.evaluate("([N,k])=>localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:30,scr:'home',set:k})",[N[:n],k]); await g.reload(); await g.wait_for_timeout(900)
        t.F=[]; t.d=await t.c.new_cdp_session(g)
        async def cuadro(e): t.F.append((e['metadata']['timestamp'],e['data'])); await t.d.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
        t.d.on('Page.screencastFrame',lambda e:asyncio.create_task(cuadro(e))); return g
      async def film(t,nom,act,ms,n=9):
        t.F.clear(); await t.d.send('Page.startScreencast',{'format':'jpeg','quality':70,'everyNthFrame':1}); await t.g.wait_for_timeout(40)
        await (t.toca(act) if act.startswith('[') or act.startswith('.') or act.startswith('#') else t.g.evaluate(act)); await t.g.wait_for_timeout(ms); await t.d.send('Page.stopScreencast')
        F=t.F; z=F[0][0]; e=F[-1][0]; I=[]
        for q in range(n): I.append(Image.open(io.BytesIO(base64.b64decode(min(F,key=lambda x:abs(x[0]-(z+(e-z)*(q/(n-1))**1.25)))[1]))))
        w,h=I[0].size; H=Image.new('RGB',(int(w*.5+5)*n,int(h*.5)),'white')
        for q,i in enumerate(I): H.paste(i.resize((int(w*.5),int(h*.5))),(q*int(w*.5+5),0))
        H.save(f'/tmp/re_{nom}.png'); r=await t.g.evaluate("[AAN.queda(),document.querySelectorAll('#vuelo>.vu:not(.sel)').length]"); print(nom,len(F),'cuadros en',round(e-z,2),'s','VOLANDO '+str(r) if r[0]<5 and r[1] else '')
      async def toca(t,s,x=0): await t.g.locator(s).nth(x).tap()
      async def fin(t): await t.c.close()
    t=T()
    if 'poker' in G:
      g=await t.abre(4); await t.toca('[data-a=poker]'); await g.wait_for_timeout(400); await t.film('k_ini','[data-a=kstart]',1300); await t.film('k_ve','[data-a=kact][data-v=call]',900); await t.toca('[data-a=kraise]'); await g.wait_for_timeout(300); await t.film('k_sube','[data-a=kdoraise]',900)
      for _ in range(12):
        if await g.locator('[data-a=kstreet]').count(): break
        await t.toca('[data-a=kact][data-v=call]' if await g.locator('[data-a=kact][data-v=call]').count() else '[data-a=kact][data-v=check]'); await g.wait_for_timeout(700)
      await t.film('k_flop','[data-a=kstreet]',1400); await t.film('k_retira','[data-a=kact][data-v=fold]',900); await t.fin()
      g=await t.abre(3,kdeck='cel'); await t.toca('[data-a=poker]'); await t.toca('[data-a=kdeck][data-v=cel]'); await t.film('k_cel','[data-a=kstart]',1300)
      await g.evaluate("()=>{const e=document.querySelector('#hold');const r=e.getBoundingClientRect();}"); B=await g.locator('#hold').bounding_box(); await g.mouse.move(B['x']+80,B['y']+100); await t.film('k_mira','0',10); await g.mouse.down(); await g.wait_for_timeout(500); await g.screenshot(path='/tmp/re_k_mira2.png'); await g.mouse.up()
      for k in range(3):
        B=await g.locator('#hold').bounding_box(); await g.mouse.move(B['x']+80,B['y']+100); await g.mouse.down(); await g.wait_for_timeout(200); await g.mouse.up(); await g.wait_for_timeout(100)
        if k<2: await t.toca('#seen'); await g.wait_for_timeout(700)
        else: await t.film('k_mesa','#seen',1500)
      for _ in range(12):
        if await g.locator('[data-a=kstreet]').count(): break
        await t.toca('[data-a=kact][data-v=call]' if await g.locator('[data-a=kact][data-v=call]').count() else '[data-a=kact][data-v=check]'); await g.wait_for_timeout(700)
      await t.film('k_flopv','[data-a=kstreet]',1400); await t.toca('[data-a=kallin]'); await g.wait_for_timeout(300); print(await g.evaluate("[...document.querySelectorAll('.sh [data-a]')].map(e=>e.dataset.a+':'+(e.dataset.v||'')).join(' ')")); await t.film('k_allin','.sh .btn:not(.white)',1300); await t.fin()
    if 'bomba' in G:
      g=await t.abre(4); await t.toca('[data-a=bomba]'); await g.wait_for_timeout(300); await t.film('b_ini','[data-a=bstart]',700); await t.film('b_pre','[data-a=blight]',800); await t.film('b_pasa','[data-a=bpass]',800); await t.toca('[data-a=bpause]'); await g.evaluate("()=>{const o=JSON.parse(localStorage['tetoca.v1']);o.bg.left=700;o.bg.total=30000;localStorage['tetoca.v1']=JSON.stringify(o)}"); await g.reload(); await g.wait_for_timeout(500); await t.film('b_boom','[data-a=bgo]',2600); await t.film('b_sig','[data-a=bnext]',700); await t.fin()
    if 'prob' in G:
      g=await t.abre(4,scroll=1); await t.toca('[data-a=probable]'); await t.toca('[data-a=qstart]'); await g.wait_for_timeout(500); await t.film('q_va','[data-a=qgo]',3400); await g.wait_for_selector('[data-a=qhit]'); await t.toca('[data-a=qsel][data-v="2"]'); await t.film('q_da','[data-a=qhit]',1200); await t.film('q_sig','[data-a=qnext]',700); await t.fin()
    if 'trivia' in G:
      g=await t.abre(3); await t.toca('[data-a=trivia]'); await t.toca('[data-a=vstart]'); await g.wait_for_timeout(500); await t.film('v_va','[data-a=vgo]',800); q=await g.evaluate("SS.vg.q"); i=q['o'].index(q['a']); await t.film('v_bien',f'.vo button:nth-child({i+1})',1100); await t.film('v_sig','[data-a=vnext]',600); await t.toca('[data-a=vgo]'); await g.wait_for_timeout(500); q=await g.evaluate("SS.vg.q"); i=next(k for k,o in enumerate(q['o']) if o!=q['a']); await t.film('v_mal',f'.vo button:nth-child({i+1})',1100); await t.fin()
    if 'tabu' in G:
      g=await t.abre(4); await t.toca('[data-a=tabu]'); await t.toca('[data-a=xstart]'); await g.wait_for_timeout(400); await t.film('x_va','[data-a=xgo]',800); await t.film('x_ok','[data-a=xans][data-v=ok]',800); await t.film('x_mal','[data-a=xans][data-v=mal]',800); await t.film('x_paso','[data-a=xans][data-v=paso]',800); await t.fin()
    if 'impostor' in G:
      g=await t.abre(4); await t.toca('[data-a=impostor]'); await t.toca('[data-a=istart]'); await g.wait_for_timeout(500)
      for k in range(4):
        B=await g.locator('#hold').bounding_box(); await g.mouse.move(B['x']+100,B['y']+150); await g.mouse.down(); await g.wait_for_timeout(60); await g.screenshot(path=f'/tmp/re_i_a{k}.png') if k==0 else 0; await g.wait_for_timeout(300); await g.mouse.up(); await t.film('i_pasa','#seen',700) if k==0 else await t.toca('#seen'); await g.wait_for_timeout(450)
      await g.screenshot(path='/tmp/re_i_c.png'); await t.film('i_voto','[data-a=ivote]',700); await g.wait_for_timeout(300); await t.film('i_rev','[data-a=ipick]',3200); await t.fin()
    if 'bingo' in G:
      g=await t.abre(4); await t.toca('[data-a=bingo]'); await t.toca('[data-a=nlob]'); await g.wait_for_timeout(400); code=await g.evaluate("SS.bn.code"); await t.film('n_va','[data-a=ngo]',1300); await t.film('n_sig','[data-a=nnext]',1300); C=t.c
      j=T(); h=await j.abre(1); await j.toca('[data-a=bingo]'); await j.toca('[data-a=nrol][data-v=carton]'); await h.fill('#ncode',code); await j.film('n_carton','[data-f=ncode] .btn',900); await j.film('n_marca','.ncart button',700)
      for i in (1,2): await j.toca('.ncart button',i); await h.wait_for_timeout(120)
      await j.film('n_linea','.ncart button:nth-child(4)',1300); await j.fin(); await C.close()
    if 'lobo' in G:
      g=await t.abre(8); await t.toca('[data-a=lobo]'); await t.toca('[data-a=lstart]'); await g.wait_for_timeout(400)
      for i in range(7):
        B=await g.locator('#hold').bounding_box(); await g.mouse.move(B['x']+100,B['y']+100); await g.mouse.down(); await g.wait_for_timeout(200)
        if i==0: await g.screenshot(path='/tmp/re_l_carta.png')
        await g.mouse.up(); await g.wait_for_timeout(100); await t.toca('[data-a=lseen]'); await g.wait_for_timeout(350)
      await t.film('l_noche','[data-a=lgo]',1500); v=set()
      for k in range(14):
        s=await g.evaluate("SS.scr")
        if s=='lnight':
          if await g.locator('.lgr button').count(): await t.toca('.lgr button',k%3)
          await g.wait_for_timeout(120); f=await g.evaluate("AA.lstep&&SS.scr"); await t.film('l_paso%d'%k,'[data-a=lstep]',900); z=await g.evaluate("SS.scr"); print(f,z)
          if z=='lfall': break
        else: break
      if await g.evaluate("SS.scr")=='lfall': await t.film('l_debate','[data-a=lsigue]',900)
      await t.fin()
    if 'char' in G:
      g=await t.abre(4); await t.toca('[data-a=charadas]'); await g.wait_for_timeout(300); await g.evaluate("SS.set.tap=true"); await t.film('c_ini','[data-a=start]',700); await t.toca('[data-a=ready]'); await g.wait_for_timeout(600)
      if await g.locator('[data-a=count]').count(): await t.film('c_cuenta','[data-a=count]',3200)
      await t.film('c_ok','[data-a=ok]',900); await t.film('c_paso','[data-a=paso]',900)
      await t.fin()
    if 'menu' in G:
      g=await t.abre(4); await t.film('m_inicio',"location.reload()",1500) if 0 else None
      await g.evaluate("SS.scr='bset'"); await t.film('m_gente','[data-a=people]',600); await g.fill('#pname','Zoe'); await t.film('m_nuevo',"document.querySelector('#pname').form.requestSubmit()",600); await t.film('m_cierra','.sh .btn.ink',500); await t.film('m_juego','[data-a=ludo]',700); await t.film('m_seg','.seg button[aria-pressed=false]',500); await t.film('m_ayuda','[data-a=ghow]',500); await t.fin()
    print('errores',er); await b.close()
  W.kill()
asyncio.run(main(sys.argv[1].split(',') if len(sys.argv)>1 else ['poker','bomba','prob','trivia','tabu','impostor','bingo','lobo','menu']))
