"""Exercise the two optional downloadable models in an actual Chromium worker."""
import shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which('google-chrome'), args=['--no-sandbox'])
    page = browser.new_page()
    page.goto('http://localhost:8765/')
    page.click('#settings')
    page.uncheck('#voice')
    result = page.evaluate("""async () => {
      const buffer=await (await import('./audio.js')).synthesize('আমি বাংলা ভাষায় কথা বলি।');
      const offline=new OfflineAudioContext(1,Math.ceil(buffer.duration*16000),16000);
      const source=offline.createBufferSource();source.buffer=buffer;source.connect(offline.destination);source.start();
      const audio=(await offline.startRendering()).getChannelData(0);
      const worker=new Worker('./models.js',{type:'module'});
      const message=await new Promise((ok,no)=>{worker.onmessage=e=>ok(e.data);worker.onerror=e=>no(Error(e.message));worker.postMessage({id:1,kind:'listen',audio})});
      worker.terminate();return message;
    }""")
    print('Whisper transcript for synthetic Bengali audio:', result, flush=True)

    page.check('#ai')
    page.fill('#query','আকাশের রং কী?')
    page.click('#chat button')
    page.wait_for_function("JSON.parse(localStorage.getItem('emo')).history.length>0",timeout=250000)
    response=page.text_content('#caption')
    print('Optional model reply:',response,flush=True)
    assert response and 'মডেল চালু হয়নি' not in response and 'বুঝতে পারিনি' not in response

    assert result.get('text') and any('\u0980' <= c <= '\u09ff' for c in result['text']), result
