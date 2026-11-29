from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('google-chrome'),args=[
        '--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
        '--use-file-for-fake-video-capture=/tmp/emo-qa/face.y4m','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':840,'height':393}, permissions=['camera'])
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.captures=[];const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia=c=>{captures.push(c);if(c.audio)throw Error('microphone requested');return gum(c)};""")
    page.goto('http://localhost:8765/')
    page.click('#wake')
    page.click('#camera')
    page.wait_for_function("pet.dataset.cue==='expression-happy'",timeout=60000)
    assert page.evaluate('video.srcObject.getAudioTracks().length===0 && captures[0].audio===false')
    page.click('#camera')
    assert page.evaluate('video.srcObject===null')
    page.click('#gallery');assert page.locator('#tiles button').count()==20
    page.click('#next');page.locator('#tiles button').first.click()
    assert page.get_attribute('#pet','data-expression')==str((20*137)%1000)
    result=page.evaluate("""async()=>{
      const {expressions}=await import('./catalog.js'),{drawPortrait}=await import('./face.js');
      const {palette,loadClip,schedule}=await import('./audio.js');
      const hashes=new Set(),images=new Set(),loader=new AudioContext();
      const buffers=new Map(await Promise.all(['laugh','oh','hum','yawn'].map(async n=>[n,await loadClip(loader,n)])));
      const canvas=document.createElement('canvas');canvas.width=96;canvas.height=52;const c=canvas.getContext('2d',{willReadFrequently:true});
      async function hash(b){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).join(',')}
      for(const e of expressions){
        c.resetTransform();c.fillStyle='#05080c';c.fillRect(0,0,96,52);c.translate(48,26);c.scale(.34,.34);drawPortrait(c,e.id);
        images.add(await hash(c.getImageData(0,0,96,52).data.buffer));
        const ctx=new OfflineAudioContext(1,32000,16000);schedule(ctx,palette[e.id],buffers);
        const pcm=(await ctx.startRendering()).getChannelData(0);
        if(!pcm.some(x=>Math.abs(x)>.01))throw Error('silent '+e.id);
        hashes.add(await hash(Int16Array.from(pcm,x=>Math.round(x*16000)).buffer));
      }
      await loader.close();return [expressions.length,images.size,hashes.size]
    }""")
    print('Still portraits, unique thumbnail pixels, unique sound PCM',result,flush=True)
    assert result==[1000,1000,1000]
    cues=page.evaluate("""async()=>{
        const {companion}=await import('./mind.js'),events=[];const b=companion((e,x)=>events.push(x.key));b.wake(0);
        for(let t=100;t<=18000;t+=200){b.see({present:true,hand:'Thumb_Up'},t);b.tick(t)}
        return events;
    }""")
    assert cues.count('hand-Thumb_Up')==1 and cues[0]=='wake',cues
    for kind,filename in [('hand','hand.jpg'),('object','object.jpg')]:
        observation=page.evaluate("""async ([kind,file])=>{
          const {loadSceneModel,inspectScene}=await import('./scene.js');const model=await loadSceneModel(kind);
          const img=new Image();img.src='./'+file;await img.decode();
          try{return inspectScene(kind,model,img,performance.now())}finally{model.close()}
        }""",[kind,filename])
        print(kind,observation,flush=True);assert observation['label'],observation
    assert not errors,errors
