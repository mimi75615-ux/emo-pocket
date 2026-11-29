import {expressions} from './catalog.js';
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
const leadFor={joy:0,mischief:0,affection:2,watch:2,calm:2,wonder:1,startle:1,grumpy:2,sad:2,bored:3,sleepy:3};
export const palette=expressions.map(e=>{
  const lead=leadFor[e.eyeMood], motif=motifs[(e.eye+e.variation*3)%motifs.length];
  const [pitch,slope,tempo,cut]=deliveries[(e.eye*3+e.variation)%deliveries.length];
  return motif.map(([at,shift,length],i)=>({name:voices[(lead+shift)%4],at:at*tempo*(.90+e.variation*.012),
    rate:(pitch+slope*i/(motif.length-1))*(.93+e.eye*.0039),length:length*(.9+e.variation*.01),
    start:cut+(i%2)*.08,level:i===0?.67:.56}));
});
const cache=new Map(),active=new Set();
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
export async function sound(expressionId){
  quiet();if(!ctx)return;
  const id=version,events=palette[expressionId];
  const names=[...new Set(events.map(e=>e.name))];
  const buffers=new Map(await Promise.all(names.map(async n=>[n,await loadClip(ctx,n)])));
  if(id===version)schedule(ctx,events,buffers,clip=>active.add(clip));
}

export function pianoPhrase(part){
  if(ctx?.state!=='running')return;
  quiet();
  const phrases=[[0,4],[7,4,2],[5,9,7],[4,2,0]];
  for(const [i,semitone] of phrases[part].entries()){
    const at=ctx.currentTime+i*.32,o=ctx.createOscillator(),gain=ctx.createGain();
    o.frequency.value=261.63*2**(semitone/12);
    gain.gain.setValueAtTime(.001,at);gain.gain.linearRampToValueAtTime(.09,at+.015);
    gain.gain.exponentialRampToValueAtTime(.001,at+.44);
    o.connect(gain).connect(ctx.destination);active.add(o);
    o.onended=()=>{active.delete(o);o.disconnect();gain.disconnect()};
    o.start(at);o.stop(at+.46);
  }
}
