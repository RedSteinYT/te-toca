# La imagen del logro con cada etapa de la racha, para revisarla a ojo
import asyncio,subprocess,sys,base64,io
from PIL import Image
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
from diarios import J
# Una partida terminada de cada juego con racha
PARTIDA={"sopa":{'t':'mar','n':10,'b':'A'*100,'nv':2,'seg':131,'w':[{'x':x,'w':x.upper(),'a':0,'z':1} for x in 'ballena delfín tiburón pulpo cangrejo estrella medusa coral tortuga caballito'.split()],'h':['uyo']*10,'j':{'uyo':{'p':0}}},"escalera":{'a':'vino','b':'puma','par':6,'j':{'uyo':{'l':['vino'],'p':0,'mej':{'n':6,'l':[]}}}},"seis":{'w':'cobre','j':{'uyo':{'l':['perla','carne','cobre'],'ok':True}}},"sudoku":{'nv':1,'seg':754,'b':'600090702300467090900302040030006210180200007700045080070510900040003071060004823','s':(Z:='654891732328467195917352648435786219186239457792145386273518964849623571561974823'),'j':{'uyo':{'ok':True,'e':0,'a':Z}}},"nono":{'seg':312,'cf':{'l':10},'T':[{'l':10}],'j':{'uyo':{'ok':True}}},"conecta":{'seg':95,'cf':{'l':7},'T':[{'l':7,'p':[[0,20],[4,30],[8,40],[11,33],[15,45],[24,48],[37,43]]}],'j':{'uyo':{'ok':True}}}}
async def main():
  S=subprocess.Popen(['python3','-m','http.server','8192','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(.8); er=[]
  aj=open('app/app.js',encoding='utf-8').read().replace('const rurl =','window.SS=S;window.AA=A;const rurl =',1); lj=open('app/letras.js',encoding='utf-8').read().replace('  let foto1 = null; const retrato','  window.VEST=vestida; let foto1 = null; const retrato',1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.route('**/app.js',lambda r:r.fulfill(body=aj,content_type='text/javascript')); await g.route('**/letras.js',lambda r:r.fulfill(body=lj,content_type='text/javascript')); await g.goto('http://localhost:8192/'); await g.wait_for_timeout(500); I=[]
    for j in J:
      for r in [int(x) for x in sys.argv[1:]] or [1,4,10,20,45,80,150,400]:
        u=await g.evaluate("""async([j,r,G])=>{const d=new Date(),n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),k=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;SS.est={[j]:{n:9,ok:9,per:1,racha:r,ult:n}};const g=G;const f=await TTLOGRO.foto(await VEST({j,cfg:{dia:k},g}));return new Promise(s=>{const q=new FileReader();q.onload=()=>s(q.result);q.readAsDataURL(f)})}""",[j,r,PARTIDA[j]]); I.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((324,405),Image.LANCZOS))
    n=len(I)//len(J); c=Image.new('RGB',(n*332,len(J)*413),'white'); [c.paste(i,(k%n*332,k//n*413)) for k,i in enumerate(I)]; c.save('pruebas/fotos/logro_racha.png'); print('errores',er); await b.close()
  S.kill()
asyncio.run(main())
