from playwright.sync_api import sync_playwright
import os
import shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN') or shutil.which('google-chrome'),args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/emo-qa/face.y4m','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':840,'height':393},permissions=['camera','microphone']); errors=[]
 page.clock.install();page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://localhost:8765/')
 page.click('#settings');page.uncheck('#voice');page.click('dialog form button');page.click('#wake');assert page.text_content('#mood')=='খুশি'
 assert page.locator('#pet').evaluate("e=>getComputedStyle(e).borderTopWidth==='0px' && getComputedStyle(e).boxShadow==='none'")
 assert page.locator('#pet canvas').evaluate("e=>e.width>100 && e.height>60")
 metrics=page.evaluate("""async()=>{
   const {voiceClip}=await import('./audio.js');
   const result={};
   for(const key of ['laugh','hum','huff','yawn','oh','coo','hello']){
     const b=await voiceClip(key),data=b.getChannelData(0);
     result[key]=Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length);
   }
   return result;
 }""")
 print('Decoded child reactions and Bengali greeting:',metrics,flush=True)
 assert min(metrics.values())>.001
 page.click('#camera');page.wait_for_function("document.querySelector('#camInfo').textContent.includes('হাসি')",timeout=45000)
 page.wait_for_timeout(1300);print('Camera, smile',page.text_content('#camInfo'),page.text_content('#caption'),page.locator('.gaze').get_attribute('style'),flush=True)
 page.click('#camera');assert page.evaluate('video.srcObject===null')
 pcm=page.evaluate("""async()=>{const buffer=await (await import('./audio.js')).synthesize('আমার নাম নিশাত');const samples=buffer.getChannelData(0);let peak=0;for(const x of samples)peak=Math.max(peak,Math.abs(x));return {frames:samples.length,peak}}""")
 print('Bengali speech PCM',pcm,flush=True);assert pcm['peak']>.01 and pcm['frames']>4410
 print('Mic audio' ,page.evaluate("""async()=>{const s=await navigator.mediaDevices.getUserMedia({audio:true});const a=new AudioContext(),n=a.createAnalyser();a.createMediaStreamSource(s).connect(n);let peak=0;for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,70));const b=new Float32Array(n.fftSize);n.getFloatTimeDomainData(b);peak=Math.max(peak,...b.map(Math.abs))}s.getTracks().forEach(t=>t.stop());await a.close();return peak}"""),flush=True)
 page.click('#settings');page.fill('#query','আমার নাম নিশাত');page.click('#chat button');page.wait_for_timeout(100);page.reload();page.click('#settings');page.uncheck('#voice');page.fill('#query','আমার নাম কী?');page.click('#chat button');page.wait_for_timeout(200);assert 'নিশাত' in page.text_content('#caption')
 for i in range(3):page.click('#pet')
 assert page.get_attribute('#pet','data-mood')=='sulk'
 page.click('#pet');page.clock.run_for(31000);page.clock.run_for(18500);print('Autonomous prompt',page.text_content('#caption'),flush=True);page.clock.run_for(35200);print('Yawn',page.get_attribute('#pet','data-mood'),flush=True);page.clock.run_for(13000);print('Sleep',page.get_attribute('#pet','data-mood'),flush=True)
 page.click('#full');print('Fullscreen',page.evaluate('!!document.fullscreenElement'),'errors',errors,flush=True)
 assert not errors and page.get_attribute('#pet','data-mood')=='sleep'
