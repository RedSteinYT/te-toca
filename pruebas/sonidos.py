import asyncio,subprocess
from playwright.async_api import async_playwright
import todos # las tarjetas de todos los juegos, a la vista en el inicio
JS='''async()=>{const out=[];const SR=44100;const nombres=Object.keys(window.TTF({on:()=>true,T:()=>'<svg></svg>',cols:['#D93A30'],buzz(){}}).SND).filter(k=>!['cuenta','BURRITO','en'].includes(k));
for(const k of [...nombres,'win½','tick!','mecha!']){const o=new OfflineAudioContext(2,SR*3.6,SR);const X=window.TTF({on:()=>true,T:()=>'<svg></svg>',cols:['#D93A30'],buzz(){}});X.arma(o);let e='';o.suspend(.5).then(()=>{try{k==='win½'?X.SND.win(.5):k==='tick!'?X.SND.tick(2):k==='mecha!'?X.SND.mecha(1,1):X.SND[k]()}catch(x){e=String(x)}o.resume()});
const b0=await o.startRendering();const h=new OfflineAudioContext(1,SR*3.1,SR),q=h.createBufferSource(),f1=h.createBiquadFilter(),f2=h.createBiquadFilter();q.buffer=b0;f1.type=f2.type='highpass';f1.frequency.value=f2.frequency.value=380;q.connect(f1).connect(f2).connect(h.destination);q.start(0,.5);const b=await h.startRendering(),d=b.getChannelData(0);let P=0;for(const a of b0.getChannelData(0))P=Math.max(P,Math.abs(a));let p=0,nan=0,ult=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(!(a>=0))nan++;if(a>p)p=a;if(a>.004)ult=i}let mx=0;const w=SR*.05|0;for(let i=0;i<d.length;i+=w){let s=0;for(let j=i;j<i+w&&j<d.length;j++)s+=d[j]*d[j];mx=Math.max(mx,Math.sqrt(s/w))}
let z=0,n=0;for(let i=1;i<ult;i++){if(d[i]*d[i-1]<0)z++;n++}out.push([k,+p.toFixed(2),+(20*Math.log10(mx)).toFixed(1),+(ult/SR).toFixed(2),nan,e,+P.toFixed(2)])}return out}'''
async def main():
  W=subprocess.Popen(['python3','-m','http.server','8152','-d','app'],stdout=-3,stderr=-3); await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); await g.goto('http://localhost:8152/')
    for r in await g.evaluate(JS): print(f"{r[0]:10} pico {r[1]:<5} fuerza {r[2]:<6} dura {r[3]:<5} {'NAN' if r[4] else ''}{r[5]} total {r[6]}")
    await b.close()
  W.kill()
asyncio.run(main())
