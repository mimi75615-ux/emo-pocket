from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/emo-qa/face.y4m','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':840,'height':393},permissions=['camera'])
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.requests=[];window.spoken=[];const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia=c=>{requests.push(c);if(c.audio)throw Error('microphone requested');return gum(c)};
        speechSynthesis.speak=u=>{spoken.push(u.text);throw Error('speech requested')};""")
    page.clock.install()
    page.goto('http://localhost:8765/')
    assert page.locator('#mic, #chat, #voice').count()==0
    page.click('#wake')
    assert page.locator('#pet').evaluate("e=>getComputedStyle(e).borderTopWidth==='0px'")
    page.click('#camera')
    page.wait_for_function("document.querySelector('#caption').textContent.includes('হাসি')",timeout=45000)
    page.wait_for_function("['happy','giggle','star'].includes(document.querySelector('#pet').dataset.mood)")
    assert page.evaluate('video.srcObject.getAudioTracks().length===0 && video.srcObject.getVideoTracks().length===1')
    page.click('#camera')
    assert page.evaluate('video.srcObject===null')
    page.click('#sound')
    for i in range(3):page.click('#pet')
    assert page.get_attribute('#pet','data-mood')=='grumpy'
    page.clock.run_for(1600)
    assert page.get_attribute('#pet','data-mood')=='tease'
    page.click('#play')
    page.clock.run_for(101000)
    assert page.get_attribute('#pet','data-mood')=='sleep'
    page.click('#pet')
    assert page.get_attribute('#pet','data-mood')=='startled'
    count=page.evaluate("""async()=>{const {faces}=await import('./face.js');const {games}=await import('./mind.js');
        for(const key of games.flat())if(!faces[key])throw Error(key);return Object.keys(faces).length}""")
    assert count==28
    result=page.evaluate("""async()=>{
      const {reactions,offsetAt}=await import('./mind.js');
      const traces=new Set(reactions.map(r=>JSON.stringify(r.steps.map((m,i)=>[m,r.durations[i],offsetAt(r.track,1/3),offsetAt(r.track,2/3)]))));
      const {palette,loadClip,schedule}=await import('./audio.js');
      const hashes=new Set(),loader=new AudioContext();
      const buffers=new Map(await Promise.all(['laugh','oh','hum','yawn'].map(async n=>[n,await loadClip(loader,n)])));
      for(const events of palette){
        const ctx=new OfflineAudioContext(1,32000,16000);schedule(ctx,events,buffers);
        const pcm=(await ctx.startRendering()).getChannelData(0);
        if(!pcm.some(x=>Math.abs(x)>.01))throw Error('silent variant');
        const ints=Int16Array.from(pcm,x=>Math.round(x*16000));
        const digest=await crypto.subtle.digest('SHA-256',ints.buffer);
        hashes.add(Array.from(new Uint8Array(digest)).join(','));
      }
      await loader.close();
      return [reactions.length,traces.size,palette.length,hashes.size];
    }""")
    assert result==[1000,1000,224,224],result
    print('Distinct movement timelines and rendered waveforms',result,flush=True)
    for name in ['laugh','oh','hum','yawn']:
        assert page.evaluate("""async name=>{const b=await fetch('./voice/'+name+'.ogg').then(r=>r.arrayBuffer());const ctx=new AudioContext();const a=await ctx.decodeAudioData(b);await ctx.close();return a.duration>0&&a.getChannelData(0).some(x=>Math.abs(x)>.01)}""",name)
    assert page.evaluate('requests.length===1 && requests[0].audio===false && spoken.length===0')
    assert not errors,errors
    print('28 poses, smile reaction, silent camera stream, tickle sequence, sleep/wake, four nonverbal audio clips passed')
