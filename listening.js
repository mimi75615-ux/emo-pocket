import {audioContext} from './audio.js';
let serial=0,recognizer,trackStream,source,processor,again,restore=false,busy=false;
export function suspend(value){
  busy=value;if(value)recognizer?.abort();else if(restore)again?.();
}
export function stopMic(){
  serial++;restore=false;again=null;
  if(recognizer){recognizer.onend=null;recognizer.abort();recognizer=null}
  processor?.disconnect();source?.disconnect();trackStream?.getTracks().forEach(t=>t.stop());
  processor=source=trackStream=null;
}
export async function startMic(method,{status,heard,failed,transcribe}){
  stopMic();const id=serial;
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
  if(serial!==id){stream.getTracks().forEach(t=>t.stop());return}
  trackStream=stream;
  if(method==='browser'){
    const R=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!R)throw Error('ফোনের ভয়েস সেবা নেই। নিয়ন্ত্রণে ডিভাইসে Whisper বেছে নিন।');
    stream.getTracks().forEach(t=>t.stop());trackStream=null;
    const r=recognizer=new R();r.lang='bn-BD';r.continuous=false;r.interimResults=false;restore=true;
    again=()=>{setTimeout(()=>{if(serial===id&&!busy)try{r.start()}catch{}},400)};
    r.onstart=()=>status('বাংলা শুনছি');r.onend=again;
    r.onerror=e=>{if(!['no-speech','aborted'].includes(e.error)&&id===serial)failed(Error(e.error+' · ডিভাইসে Whisper-ও ব্যবহার করতে পারেন।'))};
    r.onresult=e=>{if(!busy&&id===serial)heard(e.results[e.resultIndex][0].transcript)};again();return;
  }
  const ctx=audioContext();source=ctx.createMediaStreamSource(stream);
  processor=ctx.createScriptProcessor(4096,1,1);source.connect(processor);processor.connect(ctx.destination);
  let chunks=[],quiet=0,elapsed=0,pending=false,preroll=null;
  processor.onaudioprocess=e=>{
    const samples=e.inputBuffer.getChannelData(0);
    if(busy||pending){chunks=[];quiet=elapsed=0;preroll=null;return}
    const rms=Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length);
    if(!chunks.length&&rms<.014){preroll=samples.slice();return}
    if(!chunks.length&&preroll)chunks.push(preroll);
    chunks.push(samples.slice());const seconds=samples.length/ctx.sampleRate;elapsed+=seconds;
    quiet=rms<.011?quiet+seconds:0;
    if(quiet<.72&&elapsed<14)return;
    const voiceSeconds=elapsed-quiet;const frames=chunks;chunks=[];quiet=elapsed=0;preroll=null;
    if(voiceSeconds<.23)return;
    const buffer=new Float32Array(frames.length*samples.length);frames.forEach((v,i)=>buffer.set(v,i*samples.length));
    const ratio=ctx.sampleRate/16000;const audio=Float32Array.from({length:Math.floor(buffer.length/ratio)},(_,i)=>buffer[Math.floor(i*ratio)]);
    pending=true;status('Whisper বাংলা শুনছে · প্রথমবার মডেল নামতে সময় লাগে');
    transcribe(audio).then(text=>{if(serial===id&&text)heard(text)}).catch(e=>{if(serial===id)failed(e)}).finally(()=>{pending=false;if(serial===id)status('বাংলা শুনছি · ডিভাইসে')});
  };
  status('বাংলা শুনছি · ডিভাইসে');
}
