let ctx,workerReady,current,revision=0;
export function audioContext(){return ctx??=new AudioContext()}
export async function unlock(){await audioContext().resume()}
const tunes={awake:[392,587,784],happy:[660,880,1108,990],curious:[440,660],sulk:[330,245],yawn:[480,320],sleep:[250,190],surprise:[530,1000]};
export function chirp(mood,context=audioContext()){
  const notes=tunes[mood]||tunes.curious;
  notes.forEach((hz,i)=>{
    const start=context.currentTime+.085*i, osc=context.createOscillator(),amp=context.createGain();
    osc.type=i%2?'sine':'triangle';osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(hz*1.12,start+.07);
    amp.gain.setValueAtTime(.0001,start);amp.gain.exponentialRampToValueAtTime(.095,start+.012);amp.gain.exponentialRampToValueAtTime(.0001,start+.11);
    osc.connect(amp).connect(context.destination);osc.start(start);osc.stop(start+.12);
  });
}
function synthesizer(){
  if(!workerReady)workerReady=new Promise((resolve,reject)=>{
    let engine;const fail=()=>{clearTimeout(timer);engine.worker.terminate();workerReady=null;reject(Error('বাংলা কণ্ঠ ডাউনলোড হয়নি। আবার চেষ্টা করুন।'))};
    const timer=setTimeout(fail,30000);
    engine=new eSpeakNG('./voice-worker.js',()=>engine.list_voices(voices=>{
      const bn=voices.find(v=>v.languages.some(x=>x.name==='bn'));
      if(!bn)return fail();
      engine.set_voice(bn.identifier);engine.set_rate(152);engine.set_pitch(66);clearTimeout(timer);resolve(engine);
    }));
    engine.worker.addEventListener('error',fail,{once:true});
    engine.worker.addEventListener('message',e=>{if(e.data?.error)fail()});
  });return workerReady;
}
export async function synthesize(text){
  const engine=await synthesizer();return new Promise((resolve,reject)=>{
    const chunks=[];let size=0;const timer=setTimeout(()=>reject(Error('কণ্ঠ সাড়া দেয়নি।')),18000);
    engine.synthesize(text,samples=>{
      if(samples){const chunk=new Float32Array(samples);chunks.push(chunk);size+=chunk.length;return}
      clearTimeout(timer);if(!size)return reject(Error('বাংলা অডিও তৈরি হয়নি।'));
      const buffer=audioContext().createBuffer(1,size,44100);let offset=0;
      for(const chunk of chunks){buffer.copyToChannel(chunk,0,offset);offset+=chunk.length}
      resolve(buffer);
    });
  });
}
export function silence(){revision++;if(current){current.stop();current=null}speechSynthesisSafe()?.cancel()}
function speechSynthesisSafe(){return window.speechSynthesis}
export async function speak(text){
  silence();const id=revision,synth=speechSynthesisSafe();
  const voice=synth?.getVoices().find(v=>/^bn\b/i.test(v.lang));
  if(voice){
    const played=await new Promise(resolve=>{
      const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.96;
      const timer=setTimeout(()=>{resolve(false);if(id===revision)synth.cancel()},Math.max(5500,text.length*150));
      u.onend=()=>{clearTimeout(timer);resolve(true)};u.onerror=()=>{clearTimeout(timer);resolve(false)};synth.speak(u);
    });
    if(played||id!==revision)return;
  }
  const buffer=await synthesize(text);if(id!==revision)return;
  await new Promise(resolve=>{const source=audioContext().createBufferSource();current=source;source.buffer=buffer;source.connect(ctx.destination);source.onended=()=>{if(current===source)current=null;resolve()};source.start()});
}
