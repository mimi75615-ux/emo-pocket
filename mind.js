export function classify(s){
  if(!s)return '';
  for(const [label,mood,limit] of [['happy','happy',.76],['surprised','surprise',.72],['sad','sad',.78],['angry','shy',.83],['fearful','startled',.83],['disgusted','puzzled',.83]]){
    if(s[label]>limit)return mood;
  }
  return '';
}
// Each game has anticipation, a reveal, and a short settling pose.
export const games=[
 ['suspicious','wink','tease','giggle'],['tiptoe','hide','peek','happy'],
 ['proud','dance','bounce','giggle'],['curious','puzzled','dizzy','surprise'],
 ['bored','sneeze','startled','shy'],['shy','love','wink','happy'],
 ['curious','star','bounce','proud'],['tease','dodge','peek','giggle'],
 ['grumpy','sulk','wink','happy'],
 ['peek','suspicious','hide','tease'],['awake','surprise','star','love'],
 ['tiptoe','startled','dodge','proud'],['dance','dizzy','puzzled','wink'],
 ['shy','peek','happy','hide'],['curious','sneeze','surprise','giggle'],
 ['bored','yawn','startled','dance'],['grumpy','puzzled','shy','love'],
 ['dodge','tease','hide','peek'],['happy','bounce','dizzy','sulk'],
 ['sad','curious','star','happy'],['proud','wink','tiptoe','peek'],
 ['sleep','peek','hide','giggle'],['suspicious','puzzled','sneeze','shy'],
 ['giggle','dodge','wink','love'],['awake','dance','star','proud']
];
// Each track describes a distinct sweep in x, y and head tilt, including its return.
export const tracks=[
 [[0,0,0],[-29,-3,-.12],[-11,1,-.04],[0,0,0]],
 [[0,0,0],[27,-2,.13],[12,2,.05],[0,0,0]],
 [[0,0,0],[0,-23,0],[0,5,0],[0,0,0]],
 [[0,0,0],[4,20,.06],[-4,-8,-.04],[0,0,0]],
 [[0,0,0],[-20,6,-.14],[22,-7,.14],[0,0,0]],
 [[0,0,0],[16,12,.09],[-14,13,-.09],[0,0,0]],
 [[0,0,0],[-12,-16,.12],[16,-14,-.11],[0,0,0]],
 [[0,0,0],[2,-6,-.24],[-2,6,.21],[0,0,0]]
];
const rhythms=[[750,750,750,950],[350,380,1050,800],[1180,330,420,900],[420,1140,460,760],[680,410,1250,1050]];
export const reactions=games.flatMap(steps=>tracks.flatMap((_,track)=>rhythms.map(durations=>({steps,track,durations}))));
export function shuffledIndices(count){
 const ids=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 return ids;
}
export function offsetAt(track,progress){
 const phase=Math.min(3,Math.max(0,progress*3)),index=Math.min(2,Math.floor(phase));
 const f=phase-index,s=f*f*(3-2*f);
 return tracks[track][index].map((v,k)=>v+(tracks[track][index+1][k]-v)*s);
}
