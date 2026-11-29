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
    page.route('https://api.open-meteo.com/**',lambda route:route.fulfill(json={'current':{'temperature_2m':25,'weather_code':0}}))
    page.goto('http://localhost:8765/')
    assert page.locator('#gallery,#portraits,#wake').count()==0
    page.wait_for_function("pet.dataset.cue==='wake'")
    assert page.get_attribute('#pet','data-expression')=='0'
    page.reload()
    page.wait_for_function("pet.dataset.expression==='1'")
    page.wait_for_function("pet.dataset.cue==='idle'",timeout=32000)
    assert page.evaluate("captures.length===0")
    page.click('#pet')
    page.locator('#camera').focus()
    page.click('#camera')
    page.wait_for_function("pet.dataset.cue==='expression-happy'",timeout=60000)
    assert page.evaluate('video.srcObject.getAudioTracks().length===0 && captures[0].audio===false')
    page.locator('#camera').focus()
    page.click('#camera')
    assert page.evaluate('video.srcObject===null')
    result=page.evaluate("""async()=>{
      const {expressions}=await import('./catalog.js'),{drawPortrait}=await import('./face.js');
      const {palette,loadClip,schedule}=await import('./audio.js');
      const hashes=new Set(),images=new Set(),loader=new AudioContext();
      const buffers=new Map(await Promise.all(['laugh','oh','hum','yawn'].map(async n=>[n,await loadClip(loader,n)])));
      const canvas=document.createElement('canvas');canvas.width=96;canvas.height=52;const c=canvas.getContext('2d',{willReadFrequently:true});
      async function hash(b){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).join(',')}
      let outlines=0;
      const fill=c.fill.bind(c);
      c.fill=(...args)=>{outlines++;return fill(...args)};
      for(const e of expressions){
        outlines=0;
        c.resetTransform();c.fillStyle='#05080c';c.fillRect(0,0,96,52);c.translate(48,26);c.scale(.34,.34);drawPortrait(c,e.id);
        if(outlines!==2)throw Error("Expected two eye outlines");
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
        const {companion}=await import('./mind.js'),events=[];const b=companion(x=>events.push(x.key));b.wake(0);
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
    page.locator('#play').focus()
    page.click('#play')
    assert page.locator('#activityMenu button').count()==25
    def feature(key):
        if page.is_visible('#activityBack'): page.click('#activityBack')
        page.click('[data-feature="'+key+'"]')
    feature('rps');page.locator('#activityActions button').first.click()
    assert 'আবার' in page.locator('#activityActions').inner_text()
    feature('ttt');page.locator('#activityActions button').first.click()
    assert page.locator('#activityActions button:disabled').count()==2
    feature('bug')
    for _ in range(5): page.get_by_role('button',name='🐞').click()
    assert 'পাঁচটিই' in page.locator('#activityMsg').inner_text()
    feature('magic');page.get_by_role('button',name='শুরু',exact=True).click()
    for answer in ['আছে','নেই','আছে','নেই','নেই']:
        page.get_by_role('button',name=answer,exact=True).click()
    assert '৫' in page.locator('#activityMsg').inner_text()
    feature('dice');page.get_by_role('button',name='পাশা ফেলুন').click()
    assert page.locator('#activityProp').inner_text() in '⚀⚁⚂⚃⚄⚅'
    feature('photo');page.get_by_role('button',name='পেন্সিল স্কেচ').click()
    page.wait_for_selector('#activityActions a[download="emo-sketch.png"]',timeout=30000)
    feature('friends');page.get_by_label('নাম',exact=True).fill('Test')
    page.get_by_role('button',name='আমার মুখ মনে রাখো').click()
    page.wait_for_function("activityMsg.textContent.includes('মনে রেখেছি')",timeout=90000)
    page.get_by_role('button',name='আমাকে চিনতে পারো?').click()
    page.wait_for_function("activityMsg.textContent.includes('পরিচিত মুখ: Test')",timeout=30000)
    feature('clock');page.get_by_role('button',name='টাইমার চালু').click()
    assert page.evaluate("JSON.parse(localStorage.getItem('emo-pocket-life-v1')).due>Date.now()")
    page.get_by_role('button',name='সময় বাতিল').click()
    feature('care');page.get_by_role('button',name='আদর',exact=True).click()
    assert page.evaluate("JSON.parse(localStorage.getItem('emo-pocket-life-v1')).care>=1")
    feature('theater');page.get_by_role('button',name='ছবি আঁকা',exact=True).click()
    assert page.locator('#activityProp canvas').count()==1
    feature('book');assert 'পোকা ধরো' in page.locator('#activityActions').inner_text()
    assert page.evaluate("captures.every(c=>c.audio===false)")
    print('Activity hub, RPS, tic-tac-toe, bug hunt, number magic, dice, photo sketch, face enrollment and matching, timer, care, theatre and achievements passed',flush=True)
    habits=page.evaluate("""async()=>{
      const {companion}=await import('./mind.js');
      const {occasion,weatherCare,soothe,dailyScript}=await import('./habits.js');
      const events=[],b=companion(e=>events.push(e.key));
      const outside={present:true,face:{x:.32,y:0}},inside={present:true,face:{x:0,y:0}};
      b.wake(0);
      let t=0;
      function until(key,frame,count=1){
        const deadline=t+120000;
        while(events.filter(k=>k===key).length<count&&t<deadline){t+=500;b.see(frame,t);b.tick(t)}
        if(t>=deadline)throw Error('Missing '+key);
      }
      until('invitation',outside);
      until('answered',inside);
      until('invitation',inside,2);
      until('unanswered',inside);
      b.touch('tender',t+500,'left');
      b.cameraOff();t+=13000;b.touch('play',t,'right');
      t+=28000;b.start('piano',t);for(let i=0;i<3;i++){t+=9000;b.tick(t)}
      const now=new Date(2026,3,14,12).getTime(),data={};
      weatherCare(data,{temperature_2m:25,weather_code:61},now);
      const before=data.restUntil;soothe(data,now+13000);
      return [events,before-data.restUntil,occasion(new Date(now)),dailyScript('⚽')];
    }""")
    events,delta,holiday,activity=habits
    assert events.count('invitation')==2 and events.count('answered')==2 and 'unanswered' in events,events
    assert 'touch-right-play' in events and [e for e in events if e.startswith('piano-')]==['piano-0','piano-1','piano-2','piano-3'],events
    assert (delta,holiday,activity)==(300000,'newyear','fishing')
    print('Attention, response, sulking, reconciliation, touch zone, solo routine, weather care and calendar passed',flush=True)
    sequence=page.evaluate("""async()=>{
      const {playNext}=await import('./cycle.js');
      const ids=[];
      for(let i=0;i<2001;i++)await playNext(e=>ids.push(e.id));
      return [new Set(ids.slice(0,1000)).size,ids.every((n,i)=>n===(ids[0]+i)%1000),ids[0]===ids[2000]];
    }""")
    assert sequence==[1000,True,True],sequence
    print('Two complete ordered cycles and reload continuity passed',flush=True)
    assert not errors,errors
