# Quién entra a la app y a quién se le invita a seguir en el celular. Usa la página ya armada (docs) en una dirección que no es localhost
import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
U={'Windows':("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36",0,1366,650,1),
'Laptop táctil':("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",10,1366,650,1),
'Mac':("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15",0,1440,800,1),
'Linux':("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",0,1920,970,1),
'Tele Android':("Mozilla/5.0 (Linux; Android 11; BRAVIA 4K VH2) AppleWebKit/537.36 Chrome/120.0 Safari/537.36",0,1920,1080,1),
'Tele Samsung':("Mozilla/5.0 (SMART-TV; Linux; Tizen 7.0) AppleWebKit/537.36 SamsungBrowser/5.0 TV Safari/537.36",0,1920,1080,1),
'Android':("Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Mobile Safari/537.36",5,393,760,0),
'Android, sitio de escritorio':("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",5,980,1890,0),
'iPhone':("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",5,390,664,0),
'Dentro de WhatsApp o Facebook':("Mozilla/5.0 (Linux; Android 13; SM-A135M; wv) AppleWebKit/537.36 Version/4.0 Chrome/143.0 Mobile Safari/537.36 [FB_IAB/FB4A]",5,360,640,0),
'Tableta Android':("Mozilla/5.0 (Linux; Android 13; SM-X200) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",5,800,1280,0)}
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8180','-d','docs'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]; mal=[]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--host-resolver-rules=MAP te-toca.test 127.0.0.1','--unsafely-treat-insecure-origin-as-secure=http://te-toca.test:8180'])
    for n,(ua,t,w,h,pc) in U.items():
      mov=t==5; c=await b.new_context(user_agent=ua,viewport={'width':w,'height':h},has_touch=mov,is_mobile=mov); await c.add_init_script(f"Object.defineProperty(Navigator.prototype,'maxTouchPoints',{{get:()=>{t}}})"); g=await c.new_page(); g.on('pageerror',lambda e:er.append(n+' '+str(e)[:200])); await g.goto('http://te-toca.test:8180/'); await g.wait_for_timeout(700)
      r=await g.evaluate("[!!document.querySelector('#pc'),!!document.querySelector('.home'),document.title]"); ok=r[0]==bool(pc) and r[1]!=bool(pc); print('bien' if ok else 'MAL',n,r); ok or mal.append(n); await c.close()
    c=await b.new_context(viewport={'width':1366,'height':650},permissions=['clipboard-read','clipboard-write']); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('http://te-toca.test:8180/?sala=RSND'); await g.wait_for_timeout(900)
    async def ok(x,m): r=await g.evaluate(x); print('bien' if r else 'MAL',m); r or mal.append(m)
    await ok("document.querySelector('.pct>p').textContent.includes('RSND')&&document.querySelector('.pcv b').textContent==='Sala RSND'",'la invitación a una sala sigue al celular')
    await ok("navigator.serviceWorker.getRegistrations().then(r=>!r.length)",'en la computadora no se descarga la app')
    await g.click('[data-p=copia]'); await g.wait_for_timeout(200); await ok("navigator.clipboard.readText().then(t=>t==='https://redsteinyt.github.io/te-toca/?sala=RSND')",'copiar da el link de la sala'); await ok("document.querySelector('[data-p=copia] span').textContent==='Link copiado'",'y avisa')
    await g.click('[data-p=burra]'); await g.wait_for_timeout(100); await g.click('[data-p=pasa]'); await g.wait_for_timeout(900); await ok("!document.querySelector('#pc')&&!!document.querySelector('#rcod')&&document.querySelector('#rcod').value==='RSND'",'"Entra aquí" abre la app en esa sala'); await ok("navigator.serviceWorker.getRegistrations().then(r=>r.length===1)",'y ahí sí se guarda')
    await g.reload(); await g.wait_for_timeout(700); await ok("!document.querySelector('#pc')",'al recargar no vuelve a preguntar'); g2=await c.new_page(); await g2.goto('http://te-toca.test:8180/'); await g2.wait_for_timeout(700); r=await g2.evaluate("!!document.querySelector('#pc')"); print('bien' if r else 'MAL','en otra pestaña sí'); r or mal.append('otra pestaña')
    # En cada fiesta y en un día normal, de día y de noche: el saludo grande, los créditos y el código caben, se leen y nada se encima
    import os,sys,re,io; s=open('pruebas/noche.py',encoding='utf-8').read(); exec("import os,re,numpy as np\nfrom PIL import Image\n"+s[s.index('TXT='):s.index('def lamina')],globals()); from PIL import Image,ImageDraw
    fj=open('app/festivos.js',encoding='utf-8').read(); IDS=re.findall(r'^    (\w+): \{\s*(?:mini: 1, )?n: "',fj,re.M); V=[(1366,650),(1920,970),(860,700),(1280,600),(700,800),(600,900)]; L=[]
    if len(IDS)!=16: mal.append(f'fiestas {len(IDS)}')
    for esq in('light','dark'):
      for k,f in enumerate(['no']+IDS):
        for w,h in [V[0],V[1+(k+(esq=='dark'))%5]]:
          c=await b.new_context(viewport={'width':w,'height':h},color_scheme=esq); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto(f'http://te-toca.test:8180/?fiesta={f}'); await g.wait_for_timeout(1500)
          r=await g.evaluate("""f=>{const Q=s=>[...document.querySelectorAll(s)],R=s=>document.querySelector(s).getBoundingClientRect(),o=[],cel=Math.min(...Q('.pcc,.pcc .pcl svg').map(x=>x.getBoundingClientRect().left)),ancho=innerWidth>640,A=Q('.pcr a').map(a=>a.href);
            if(A.join()!=='https://www.youtube.com/@RedStein,https://www.tiktok.com/@redstein_la,https://github.com/RedSteinYT')o.push('créditos '+A);for(const a of Q('.pcr a,.pcb button')){const r=a.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(e&&!a.contains(e))o.push('algo tapa '+a.textContent);if(r.right>innerWidth||r.left<0||ancho&&r.right>cel)o.push('no cabe '+a.textContent)}
            const pcg=Math.min(...Q('.pcg svg').map(x=>x.getBoundingClientRect().top));if(R('.pcr').bottom>pcg)o.push('los créditos tocan la fila de mascotas');if(ancho&&R('.pcc').bottom>pcg+8)o.push('el celular toca la fila de mascotas');const P=document.querySelector('#pc');if(P.scrollWidth>P.clientWidth)o.push('se desborda a lo ancho');
            const t=document.querySelector('.pcf');if(!!t!==(f!=='no'))o.push('saludo '+!!t);if(t){const B=Q('.pcf i,.pcf svg').map(x=>x.getBoundingClientRect()),d=Math.max(...B.map(x=>x.right)),a=Math.min(...B.map(x=>x.top)),z=parseFloat(getComputedStyle(t).fontSize);if(d>innerWidth||ancho&&d>cel)o.push('el saludo no cabe '+[d|0,cel|0]);if(a<4)o.push('el saludo se sale por arriba');if(z<parseFloat(getComputedStyle(document.querySelector('.pct h1')).fontSize)*1.6)o.push('el saludo no es lo más grande '+z);if(R('.pcfc').bottom>R('.pct h1').top)o.push('la cinta toca el texto');const lz=c=>{const v=c.match(/\\d+/g).slice(0,3).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722},bo=lz(getComputedStyle(document.querySelector('.pcfb')).color);for(const c of new Set(Q('.pcfl i').map(i=>getComputedStyle(i).color)))if((lz(c)+.05)/(bo+.05)<2.6)o.push('una letra no resalta de su borde '+c);if(!document.querySelector('.pcfc').textContent.includes('RedStein'))o.push('sin firma')}return o}""",f)
          im=Image.open(io.BytesIO(await g.screenshot())).convert('RGB'); r+=[q for q in await mide(g,im,im,None) if not re.match(r'cuesta leer " ."',q) and ('encandila' not in q or esq=='dark')]; print('bien' if not r else 'MAL',esq,f,w,h,r or ''); r and mal.append(f'{esq} {f} {w}x{h}')
          if (w,h)==V[0]: x=im.resize((455,216)); ImageDraw.Draw(x).text((4,3),f,fill='#f33'); L.append(x)
          await c.close()
    for d,q in(('2026-12-30','¡Feliz 2027!'),('2027-12-31','¡Feliz 2028!'),('2028-01-01','¡Feliz 2028!'),('2031-01-02','¡Feliz 2031!'),('2026-12-20','¡Feliz Navidad!'),('2027-07-28','¡Felices Fiestas Patrias!'),('2027-02-14','¡Feliz San Valentín!'),('2027-03-03','')): # el año sale solo de la fecha, sin tocar nada
      c=await b.new_context(viewport={'width':1366,'height':650},timezone_id='America/Lima'); g=await c.new_page(); await g.clock.install(time=d+'T17:00:00Z'); await g.goto('http://te-toca.test:8180/'); await g.clock.run_for(900); t=await g.evaluate("[(document.querySelector('.pcf')||{getAttribute:()=>''}).getAttribute('aria-label'),[...document.querySelectorAll('.pcc .pcl text')].map(x=>x.textContent).join()]"); si=t[0]==q and ('Feliz 20' not in q or t[1]==q[7:11]); print('bien' if si else 'MAL',d,t); si or mal.append(d); await c.close()
    K=Image.new('RGB',(460*6,220*6),'#666'); [K.paste(x,((i%6)*460,(i//6)*220)) for i,x in enumerate(L)]; os.makedirs('pruebas/fotos',exist_ok=True); K.save('pruebas/fotos/pc_fiestas.png')
    await b.close()
  finally: srv.kill()
  print('MAL',mal,'errores',er)
asyncio.run(main())
