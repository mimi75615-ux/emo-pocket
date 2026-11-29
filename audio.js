import {shuffledIndices} from './mind.js';
// Four wordless voices, arranged into short call-and-response gestures.
const voices=['laugh','oh','hum','yawn'];
const motifs=[
  [[0,0,.60],[.66,1,.27]],
  [[0,0,.23],[.28,0,.24],[.59,2,.48]],
  [[0,0,.42],[.55,3,.63]],
  [[0,0,.22],[.27,1,.24],[.56,2,.22],[.87,0,.36]],
  [[0,0,.64],[.49,2,.44],[1.02,1,.33]],
  [[0,0,.34],[.53,0,.37],[1.13,3,.42]],
  [[0,0,.35],[.29,3,.53],[.92,2,.23],[1.20,1,.24]]
];
// Pitch contour, response interval and articulation change as one gesture.
const deliveries=[
  [1,.12,.85,.00],[1.08,-.14,1.12,.08],[.92,.24,1.05,.16],
  [1.14,-.22,.81,.05],[.95,.04,1.33,.22],[1.04,.18,1.16,.29],
  [.88,.10,.94,.10],[1.12,-.06,1.26,.18]
];
export const palette=voices.flatMap((_,lead)=>motifs.flatMap(motif=>deliveries.map(([pitch,slope,tempo,cut])=>
  motif.map(([at,shift,length],i)=>({
    name:voices[(lead+shift)%voices.length],at:at*tempo,rate:pitch+slope*i/(motif.length-1),
    length,start:cut+(i%2)*.08,level:i===0?.67:.56
  }))
)));
const cache=new Map(), decks=new Map(), active=new Set();
let ctx,version=0;
export async function unlock(){ctx??=new AudioContext();await ctx.resume()}
export function quiet(){
  version++;for(const clip of active)clip.stop();active.clear();
}
export async function loadClip(context,name){
  if(!cache.has(name))cache.set(name,fetch('./voice/'+name+'.ogg').then(r=>{
    if(!r.ok)throw Error('অডিও লোড হয়নি');return r.arrayBuffer()
  }).then(b=>context.decodeAudioData(b)).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
}
export function schedule(context,events,buffers,onSource){
  const start=context.currentTime;
  for(const e of events){
    const clip=context.createBufferSource(),gain=context.createGain(),buffer=buffers.get(e.name);
    clip.buffer=buffer;clip.playbackRate.value=e.rate;
    const offset=Math.min(buffer.duration*.45,e.start),duration=Math.min(buffer.duration-offset,e.length);
    const at=start+e.at,end=at+duration/e.rate,fade=Math.min(.025,(end-at)/3);
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(e.level,at+fade);
    gain.gain.setValueAtTime(e.level,end-fade);gain.gain.linearRampToValueAtTime(0,end);
    clip.connect(gain).connect(context.destination);onSource?.(clip);
    clip.onended=()=>{active.delete(clip);clip.disconnect();gain.disconnect()};
    clip.start(at,offset,duration);
  }
}
export async function sound(name){
  quiet();if(!ctx)return;
  const id=version,lead=voices.indexOf(name);if(lead<0)return;
  const count=motifs.length*deliveries.length;
  if(!decks.get(name)?.length)decks.set(name,shuffledIndices(count));
  const events=palette[lead*count+decks.get(name).pop()];
  const names=[...new Set(events.map(e=>e.name))];
  const buffers=new Map(await Promise.all(names.map(async n=>[n,await loadClip(ctx,n)])));
  if(id===version)schedule(ctx,events,buffers,clip=>active.add(clip));
}
