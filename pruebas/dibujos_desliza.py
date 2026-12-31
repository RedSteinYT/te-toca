# Los dibujos del Rompecabezas deslizante: se ven, son los que dice motores2.js, y ninguna pieza se confunde con otra en 3 × 3, 4 × 4 ni 5 × 5. Con «hoja» deja una lámina en fotos/dibujos_desliza.png
import asyncio,os,re,sys,io,base64
from playwright.async_api import async_playwright
from PIL import Image,ImageChops,ImageStat
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
async def main():
  D=open('app/dibujos.js',encoding='utf8').read(); n=int(re.search(r'const DIB = (\d+);',open('app/motores2.js',encoding='utf8').read())[1]); mal=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':600,'height':600}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.set_content('<body style="margin:0"><img id="q" width="600" height="600" style="display:block"><script>'+D+'</script>'); L=await g.evaluate('TTDIB.map(d=>d[0])'); H=[]
    if len(L)!=n: mal.append(f'motores2.js dice {n} dibujos y hay {len(L)}')
    if len(set(L))!=len(L): mal.append('nombres repetidos')
    for k,nm in enumerate(L):
      ok=await g.evaluate("""k=>new Promise(s=>{const i=document.getElementById('q');i.onload=()=>s(1);i.onerror=()=>s(0);i.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">'+TTDIB[k][1]+'</svg>')})""",k)
      if not ok: mal.append(nm+': no se dibuja'); continue
      im=Image.open(io.BytesIO(await g.screenshot())).convert('RGB'); H.append(im); peor=(999,''); par=[]
      for l in(3,4,5):
        z=600//l; P=[im.crop((x*z,y*z,x*z+z,y*z+z)).resize((40,40),Image.BILINEAR) for y in range(l) for x in range(l)][:-1]
        for a in range(len(P)):
          for c in range(a): d=sum(ImageStat.Stat(ImageChops.difference(P[a],P[c])).mean)/3; peor=min(peor,(d,f'{l}×{l}: la {c+1} y la {a+1}')); d>=4 or par.append(f'{l}×{l} {c+1}-{a+1}')
      print('bien ' if peor[0]>=4 else 'MAL  ',f'{nm}: las dos piezas más parecidas, {peor[1]}, difieren {peor[0]:.1f}',*par); peor[0]>=4 or mal.append(nm)
    await b.close()
    if 'hoja' in sys.argv:
      S=Image.new('RGB',(5*316+16,-(-len(H)//5)*316+16),'#1F2A6B')
      for k,i in enumerate(H): S.paste(i.resize((300,300),Image.LANCZOS),(16+k%5*316,16+k//5*316))
      S.save('pruebas/fotos/dibujos_desliza.png')
  print('MAL',mal,'errores',er); assert not mal and not er
asyncio.run(main())
