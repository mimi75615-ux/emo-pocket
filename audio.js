// Nonverbal clips only. No input stream is created by the audio context.
const cache=new Map();
let ctx,source,version=0;
export async function unlock(){ctx??=new AudioContext();await ctx.resume()}
export function quiet(){version++;if(source){source.stop();source=null}}
export async function sound(name){
  quiet();if(!name||!ctx)return;
  const id=version;
  if(!cache.has(name))cache.set(name,fetch('./voice/'+name+'.ogg').then(r=>{
    if(!r.ok)throw Error('অডিও লোড হয়নি');return r.arrayBuffer()
  }).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(name);throw e}));
  const buffer=await cache.get(name);if(id!==version)return;
  const clip=ctx.createBufferSource(),gain=ctx.createGain();source=clip;clip.buffer=buffer;
  clip.playbackRate.value=.97+Math.random()*.09;
  const duration=Math.min(buffer.duration,name==='laugh'?1.6:1.05);
  gain.gain.value=.7;gain.gain.setTargetAtTime(.001,ctx.currentTime+Math.max(.02,duration/clip.playbackRate.value-.08),.02);
  clip.connect(gain).connect(ctx.destination);
  clip.onended=()=>{clip.disconnect();gain.disconnect();if(source===clip)source=null};
  clip.start(0,0,duration);
}
