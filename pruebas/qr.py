import asyncio,subprocess,os
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
import cv2,numpy as np
def sv(): return subprocess.Popen(['node','servidor/server.js'],env={**os.environ,'PORT':'8795','SECRETO':'p'},stdout=-3)
def escena(img,out,ang=0,esc=.55,bl=0,persp=0):
  W,H=1280,720; s=cv2.resize(img,None,fx=esc,fy=esc,interpolation=cv2.INTER_AREA); h,w=s.shape[:2]; bg=np.full((H,W,3),(70,90,110),np.uint8)
  src=np.float32([[0,0],[w,0],[w,h],[0,h]]); cx,cy=W/2,H/2; a=np.deg2rad(ang); R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]); d=(src-[w/2,h/2]); d[:,0]*=1-persp*(d[:,1]/h); d=(d@R.T+[cx,cy]).astype(np.float32)
  f=cv2.warpPerspective(s,cv2.getPerspectiveTransform(src,d),(W,H),dst=bg,borderMode=cv2.BORDER_TRANSPARENT); 
  if bl: f=cv2.GaussianBlur(f,(bl,bl),0)
  f=cv2.convertScaleAbs(f,alpha=.8,beta=20); n=np.random.default_rng(1).normal(0,7,f.shape); f=np.clip(f+n,0,255).astype(np.uint8); cv2.imwrite('/tmp/cam.png',f); cv2.imwrite('/tmp/foto.jpg',f); subprocess.run(['ffmpeg','-y','-loglevel','error','-loop','1','-i','/tmp/cam.png','-t','1','-r','10','-pix_fmt','yuvj420p','-q:v','3',out],check=True)
async def main():
  S=sv(); web=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1); er=[]
  async with async_playwright() as p:
    async def nav(w=390,h=780,cam=None,perm=True):
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream']+([f'--use-file-for-fake-video-capture={cam}'] if cam else [])); c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,permissions=['camera'] if perm else []); g=await c.new_page(); g.set_default_timeout(12000); g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('**/config.js',lambda r:r.fulfill(body='window.TT_SALAS="http://localhost:8795"; window.TT_PAGINA="https://redsteinyt.github.io/te-toca/";',content_type='text/javascript')); await g.goto('http://localhost:8152'); return b,g
    b0,A=await nav(); await A.click('[data-a=trivia]'); await A.click('[data-a=modo][data-v=sala]'); await A.fill('#rnm','Nico'); await A.click('[data-a=rcrear]'); await A.click('[data-a=rinv]'); await A.wait_for_timeout(500); await A.screenshot(path='/tmp/qr_sala.png'); img=cv2.imread('/tmp/qr_sala.png'); cod=await A.inner_text('.rcod b')
    for k,(ang,esc,bl,pe) in enumerate([(0,.45,0,0),(18,.45,3,.12),(-35,.42,3,.2),(90,.4,5,.1),(8,.28,3,.1)]):
      escena(img,'/tmp/cam.mjpeg',ang,esc,bl,pe); w,h=((390,780),(320,568))[k%2]; b,g=await nav(w,h,'/tmp/cam.mjpeg'); await g.click('[data-a=runir]')
      if k!=1: await g.fill('#rnm',f'J{k}')
      if k<2: await g.screenshot(path=f'/tmp/qr_unir{k}.png',full_page=True)
      await g.click('[data-a=rqr]')
      if k==0: await g.wait_for_timeout(60); await g.screenshot(path='/tmp/qr_cam.png')
      if k==1: await g.wait_for_function("document.querySelector('#sheet').hidden"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/qr_nombre.png'); assert await g.input_value('#rcod')==cod; await g.fill('#rnm','J1'); await g.click('[data-f=rcod] .btn')
      await g.wait_for_selector('.rlb'); print(ang,esc,'entró:',await g.inner_text('.rcod b')==cod); 
      await b.close()
    # QR ajeno, sin permiso y con foto
    q=await A.evaluate("()=>{const q=qrcode(0,'M');q.addData('https://otra.com/hola');q.make();return q.createDataURL(8,24)}"); import base64; g0=cv2.imdecode(np.frombuffer(base64.b64decode(q.split(',')[1]),np.uint8),1)
    if g0 is None: from PIL import Image; import io; g0=np.array(Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB'))
    escena(g0,'/tmp/otro.mjpeg',5,1.5); b,g=await nav(cam='/tmp/otro.mjpeg'); await g.click('[data-a=runir]'); await g.fill('#rnm','Z'); await g.click('[data-a=rqr]'); await g.wait_for_function("document.querySelector('#qm').textContent.includes('no es de una sala')"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/qr_otro.png'); await g.click('.sh .btn.ink'); print('cámara apagada al cerrar:',await g.evaluate("!document.querySelector('#qv')")); await b.close()
    escena(img,'/tmp/x.mjpeg',12,.42,3,.1); b,g=await nav(perm=False); await g.evaluate("()=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('x','NotAllowedError'));}"); await g.click('[data-a=trivia]'); await g.click('[data-a=modo][data-v=sala]'); await g.click('[data-a=rtipo][data-v=unir]'); await g.fill('#rnm','Foto'); await g.click('[data-a=rqr]'); await g.wait_for_function("document.querySelector('#qm').textContent.includes('permiso')"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/qr_permiso.png'); await g.set_input_files('#qfile','/tmp/foto.jpg'); await g.wait_for_selector('.rlb'); print('con foto entró:',await g.inner_text('.rcod b')==cod); await b.close()
    await b0.close(); print('errores',er)
  S.kill(); web.kill()
asyncio.run(main())
