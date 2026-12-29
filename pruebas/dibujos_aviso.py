# Dibuja las imágenes de las notificaciones (iconos/aviso): una por juego y por etapa de la racha. Hay que correrlo si cambia app/racha.js
import asyncio,subprocess,os,io,base64,hashlib
from diarios import J,NOMBRE
from PIL import Image
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
async def main():
  os.makedirs('iconos/aviso',exist_ok=True); S=subprocess.Popen(['python3','-m','http.server','8193','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8)
  aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.TTT=T;window.HHH=HAT;const rurl =',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.goto('http://localhost:8193/'); await g.wait_for_timeout(500)
    L=await g.evaluate("""async NOMBRE=>{const R=TTR({T:TTT,HAT:HHH,INK:'#1F2A6B',RED:'#D93A30',SUN:'#FFC531',BLUE:'#2F5BEA',GREEN:'#12805A'}),o=[];await document.fonts.load('800 60px "Baloo TT"');await document.fonts.load('600 60px "Baloo TT"');const F='"Baloo TT","Baloo 2",sans-serif';
      for(const j in NOMBRE)for(let n=0;n<8;n++){const luz=R.MUNDO[j][n].t==='#fff',mas=await R.imagen(R.suelta(j,n,n%2?'side':'yay')),ay=await R.imagen(R.suelta(j,n,'ay'));
        let c=document.createElement('canvas'),x;c.width=1024;c.height=512;x=c.getContext('2d');x.drawImage(await R.imagen(R.paisaje(j,n,512,256)),0,0,1024,512);x.drawImage(ay,486,-6,560,560);
        x.lineJoin='round';const t=(s,X,Y,z,p)=>{x.font=`${p} ${z}px ${F}`;x.strokeStyle=R.MUNDO[j][n].b[0];x.lineWidth=z*.22;x.strokeText(s,X,Y);x.fillStyle=luz?'#fff':'#1F2A6B';x.fillText(s,X,Y)};t('¡Te toca!',54,232,124,800);t(NOMBRE[j],58,306,58,800);
        o.push([`${j}-${n}.jpg`,c.toDataURL('image/png')]);
        c=document.createElement('canvas');c.width=c.height=256;x=c.getContext('2d');x.beginPath();x.arc(128,128,128,0,7);x.clip();x.drawImage(await R.imagen(R.paisaje(j,n,170,170)),0,0,256,256);x.drawImage(ay,-16,-4,288,288);o.push([`${j}-${n}.png`,c.toDataURL('image/png')])}
      const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=96;x.fillStyle='#fff';const r=(a,b,w,h,q)=>{x.beginPath();x.roundRect(a,b,w,h,q);x.fill()};for(const a of [4,50]){r(a,22,42,22,8);r(a+13,28,16,48,7)}x.globalCompositeOperation='destination-out';for(const a of [14,30,60,76]){x.beginPath();x.arc(a+3,33,4.6,0,7);x.fill()}o.push(['placa.png',c.toDataURL('image/png')]);return o}""",NOMBRE)
    for f,u in L:
      i=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
      if f.endswith('jpg'): i.convert('RGB').save('iconos/aviso/'+f,quality=84,progressive=True)
      else: i.save('iconos/aviso/'+f)
    print(len(L),'dibujos',round(sum(os.path.getsize('iconos/aviso/'+f) for f,_ in L)/1024),'KB errores',er); await b.close()
  S.kill(); er or open('pruebas/dibujos_aviso.sha256','w').write(hashlib.sha256(open('app/racha.js','rb').read()).hexdigest()+'\n')
  I=[Image.open(f'iconos/aviso/{j}-{n}.jpg').resize((400,200)) for j in J for n in range(8)]; K=[Image.open(f'iconos/aviso/{j}-{n}.png').resize((96,96)) for j in J for n in range(8)]; c=Image.new('RGB',(max(4*408,len(K)*100),2*len(J)*208+104),'#ddd'); [c.paste(i,(k%4*408,k//4*208)) for k,i in enumerate(I)]; [c.paste(i,(k*100,2*len(J)*208+8),i) for k,i in enumerate(K)]; os.makedirs('pruebas/fotos',exist_ok=True); c.save('pruebas/fotos/avisos.png')
asyncio.run(main())
