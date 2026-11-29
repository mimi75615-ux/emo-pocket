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
 ['grumpy','sulk','wink','happy']
];
