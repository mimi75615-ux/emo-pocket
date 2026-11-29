let ctx,workerReady,current,revision=0;
export function audioContext(){return ctx??=new AudioContext()}
export async function unlock(){await audioContext().resume()}
const decoded=new Map();
let reaction=null,reactionVersion=0,linesReady;
export async function voiceClip(name,context=audioContext()){
  if(!decoded.has(name)){
    const get=async()=>{
      const response=await fetch('./voice/'+name+'.ogg');
      if(!response.ok)throw Error('কণ্ঠের অডিও লোড হয়নি।');
      return context.decodeAudioData(await response.arrayBuffer());
    };
    decoded.set(name,get().catch(error=>{decoded.delete(name);throw error}));
  }
  return decoded.get(name);
}
function fixedLines(){
  return linesReady??=fetch('./voice/lines.json').then(response=>response.json()).then(lines=>
    new Map(Object.entries(lines).map(([key,text])=>[text,key]))
  ).catch(error=>{linesReady=null;throw error});
}
export function stopReaction(){
  reactionVersion++;
  if(reaction){reaction.stop();reaction=null}
}
const reactionClips={awake:'coo',happy:'laugh',curious:'hum',sulk:'huff',yawn:'yawn',surprise:'oh'};
export async function reactSound(mood){
  stopReaction();
  const clip=reactionClips[mood];if(!clip)return;
  const id=reactionVersion,ctx=audioContext(),buffer=await voiceClip(clip);
  if(id!==reactionVersion)return;
  await new Promise(resolve=>{
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;reaction=source;
    const duration=Math.min(buffer.duration,clip==='laugh'?1.35:1.1);
    gain.gain.setValueAtTime(.68,ctx.currentTime);
    gain.gain.setTargetAtTime(.001,ctx.currentTime+Math.max(.02,duration-.09),.022);
    source.connect(gain).connect(ctx.destination);
    source.onended=()=>{source.disconnect();gain.disconnect();if(reaction===source)reaction=null;resolve()};
    source.start(0,0,duration);
  });
}
function synthesizer(){
  if(!workerReady)workerReady=new Promise((resolve,reject)=>{
    let engine;const fail=()=>{clearTimeout(timer);engine.worker.terminate();workerReady=null;reject(Error('বাংলা কণ্ঠ ডাউনলোড হয়নি। আবার চেষ্টা করুন।'))};
    const timer=setTimeout(fail,30000);
    engine=new eSpeakNG('./voice-worker.js',()=>engine.list_voices(voices=>{
      const bn=voices.find(v=>v.languages.some(x=>x.name==='bn'));
      if(!bn)return fail();
      engine.set_voice(bn.identifier);engine.set_rate(159);engine.set_pitch(77);clearTimeout(timer);resolve(engine);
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
  const play=async buffer=>{
    if(id!==revision)return;
    await new Promise(resolve=>{const source=audioContext().createBufferSource();current=source;source.buffer=buffer;source.connect(ctx.destination);source.onended=()=>{if(current===source)current=null;source.disconnect();resolve()};source.start()});
  };
  try{
    const clip=(await fixedLines()).get(text);
    if(clip){await play(await voiceClip(clip));return}
  }catch{/* Device speech covers a missing bundled clip. */}
  if(id!==revision)return;
  const voice=synth?.getVoices().find(v=>/^bn\b/i.test(v.lang));
  if(voice){
    const played=await new Promise(resolve=>{
      const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.99;u.pitch=1.26;
      const timer=setTimeout(()=>{resolve(false);if(id===revision)synth.cancel()},Math.max(5500,text.length*150));
      u.onend=()=>{clearTimeout(timer);resolve(true)};u.onerror=()=>{clearTimeout(timer);resolve(false)};synth.speak(u);
    });
    if(played||id!==revision)return;
  }
  await play(await synthesize(text));
}
