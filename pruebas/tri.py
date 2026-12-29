import asyncio,subprocess,random,json,time
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
O='pruebas/fotos/'; random.seed(11)
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8140','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,locale='es-PE'); g=await c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); s=lambda n,f=False:g.screenshot(path=O+n+'.png',full_page=f)
    N=['Lola','Nico','Dante','Mamá','Tío Nino','Abuela Rosa']
    async def boot(n,**k):
      await g.goto('http://localhost:8140'); await g.evaluate("([N,k])=>{localStorage['tetoca.v1']=JSON.stringify({players:N.map((n,i)=>({id:i+1,name:n,on:true,c:i%8})),nid:20,scr:'home',set:k})}",[N[:n],k]); await g.reload()
    st=lambda: g.evaluate("JSON.parse(localStorage['tetoca.v1'])")
    await boot(3); await g.evaluate('scrollTo(0,9999)'); await s('t0'); await g.click('[data-a=trivia]'); await s('t1',True); await g.click('[data-a=vhow]'); await g.wait_for_timeout(250); await s('t2'); await g.click('.sh .btn.ink'); await g.click('[data-a=vstart]'); await g.wait_for_timeout(500); await s('t3')
    exp={i:[0,0,0] for i in (1,2,3)}; vistas=[]; vueltas=[]
    for k in range(30):
      V=(await st())['vg']; q=V['q']; who=V['parts'][V['i']]['id']; pl=V['plan'][V['r']]; vueltas.append((V['r'],pl['c'],pl['d'])); vistas.append(q['t'])
      await g.click('[data-a=vgo]'); assert await g.inner_text('.vt h1')==q['t']; assert await g.locator('.vo button').count()==4
      if k==0: await g.wait_for_timeout(300); await s('t4')
      if k==4: # recargar: cambia la pregunta sin castigo
        await g.reload(); W=(await st())['vg']; assert (await st())['scr']=='vready' and W['q']['t']!=q['t'] and W['parts']==V['parts']; q=W['q']; vistas.append(q['t']); await g.click('[data-a=vgo]')
      x=random.random()
      if x<.6: await g.click(f".vo button >> nth={q['o'].index(q['a'])}"); exp[who][0]+=1
      elif x<.85: await g.click(f".vo button >> nth={next(i for i,o in enumerate(q['o']) if o!=q['a'])}"); exp[who][1]+=1
      else: await g.click('[data-a=vpass]'); exp[who][2]+=1
      P=next(z for z in (await st())['vg']['parts'] if z['id']==who); assert [P['ok'],P['bad'],P['pass']]==exp[who]
      if k in (1,2,3): await s(f't{4+k}')
      if k==6: # anular deja todo como estaba
        await g.click('[data-a=vnull]'); Z=(await st())['vg']; P=next(z for z in Z['parts'] if z['id']==who); P0=next(z for z in V['parts'] if z['id']==who); assert P['ok']==P0['ok'] and P['bad']==P0['bad'] and P['pass']==P0['pass'] and abs(P['ms']-P0['ms'])<1; exp[who]=[P0['ok'],P0['bad'],P0['pass']]; vistas.append(Z['q']['t']); await g.click('[data-a=vgo]'); await g.click('[data-a=vpass]'); exp[who][2]+=1
      await g.click('[data-a=vnext]')
    assert len(set(vueltas))==10 and len(set(vistas))==len(vistas); await g.wait_for_timeout(500); await s('t8',True); print(exp, await g.inner_text('.te')); 
    # desempates
    for nm,ps in dict(errores=[(5,3,2,9e4),(5,1,4,19e4),(4,0,6,1e3)],tiempo=[(5,2,3,9e4),(5,2,3,8.99e4),(5,3,2,1e3)],total=[(5,2,3,9e4),(5,2,3,9e4),(1,0,0,0)]).items():
      await g.evaluate("ps=>{const o=JSON.parse(localStorage['tetoca.v1']);o.scr='vend';o.vg.parts=ps.map((p,i)=>({id:i+1,ok:p[0],bad:p[1],pass:p[2],ms:p[3]}));localStorage['tetoca.v1']=JSON.stringify(o)}",ps); await g.reload(); print(nm,'|',await g.inner_text('.big'),'|',await g.inner_text('.te'))
    # tiempo agotado real
    await g.click('[data-a=vsetup]'); await g.click("[data-k=vtime][data-v='15']"); await g.click('[data-a=vstart]'); await g.click('[data-a=vgo]'); t=time.time(); await g.wait_for_selector('.vm',timeout=20000); P=(await st())['vg']; print('agotado a',round(time.time()-t,1),[ (z['ok'],z['bad'],z['pass'],z['ms']) for z in P['parts']][0])
    # equipos
    await boot(6,vmode='equipos',nt=3,vn=5); await g.click('[data-a=trivia]'); await s('t9',True); await g.click('[data-a=vstart]'); await g.wait_for_timeout(400); await s('t10')
    for w,h in ((390,780),(360,640),(320,568)):
      await boot(2); await g.set_viewport_size({'width':w,'height':h}); await g.click('[data-a=trivia]'); await g.click('[data-a=vstart]'); await g.click('[data-a=vgo]')
      f="""()=>{const o=[];const H=document.querySelector('.vt h1'),B=[...document.querySelectorAll('.vo button span')],F=document.querySelector('.vq');for(const c in TRI)for(const q of TRI[c]){H.textContent=q[1];B.forEach((b,i)=>b.textContent=q[2+i]);if(F.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth)o.push([q[1],F.scrollHeight-innerHeight])}return o}"""
      a=await g.evaluate(f); await g.click('[data-a=vpass]'); d=await g.evaluate(f); print(w,h,'no caben',len(a),len(d),a[:2])
    print('errores',er); await b.close()
  srv.kill()
asyncio.run(main())
