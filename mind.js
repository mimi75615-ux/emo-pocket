export const moods={awake:'জেগে আছি',curious:'কৌতূহলী',happy:'খুশি',sulk:'অভিমান',yawn:'হাই তুলছি',sleep:'ঘুমাচ্ছি',surprise:'অবাক'};
export function memory(raw){
  let m;try{m=JSON.parse(raw)}catch{}
  return {name:typeof m?.name==='string'?m.name:'',notes:Array.isArray(m?.notes)?m.notes.filter(x=>typeof x==='string'):[],history:Array.isArray(m?.history)?m.history.filter(x=>typeof x?.q==='string'):[],visits:Number(m?.visits)||0};
}
export function answer(q,m){
  const t=q.trim().replace(/[।?!？]+$/,'');let match;
  if(/আমার নাম (কী|কি)|আমাকে কী নামে/.test(t))return m.name?'তোমার নাম '+m.name+'।':'তোমার নাম কী?';
  if((match=t.match(/^(?:আমার নাম|আমাকে ডাকবে)\s+(.{1,60})$/u))){m.name=match[1];return m.name+'! তোমার নামটা মনে রাখলাম।'}
  if((match=t.match(/মনে (?:রাখো|রেখো|রাখ)\s*[,،]?\s*(.+)/))){m.notes=[...new Set([...m.notes,match[1]])].slice(-80);return 'মনে রাখলাম।';}
  if(/কী মনে|কি মনে|মনে আছে|মনে করিয়ে/.test(t))return m.notes.length?'তুমি বলেছিলে, '+m.notes.slice(-3).join('। '):'আমাকে «মনে রাখো» বলে কিছু বলতে পারো।';
  if(/আগের কথা|আগে কী/.test(t))return m.history.length?'শেষবার তুমি বলেছিলে, '+m.history.at(-1).q:'এটাই আমাদের প্রথম কথা।';
  if(/কয়টা|কয়টা|সময়|সময়/.test(t))return new Date().toLocaleTimeString('bn-BD',{hour:'numeric',minute:'numeric'});
  if(/ঘুম/.test(t))return 'চোখ দুটো একটু বুজি। আদর করলে আবার উঠব।';
  if(/মন খারাপ|কষ্ট|ক্লান্ত/.test(t))return 'আমি পাশে আছি। আজ কী হয়েছে বলবে?';
  if(/খুশি|আনন্দ|ভালো লাগ/.test(t))return 'শুনে আমারও হাসি পেল! কী নিয়ে এত আনন্দ?';
  if(/কে তুমি|তোমার নাম/.test(t))return 'আমি ইমো। ডাকলেই এই চোখ দুটো খুলব।';
  if(/কেমন/.test(t))return 'তোমাকে পেয়ে খুশি। তোমার দিনটা কেমন যাচ্ছে?';
  if(/হ্যালো|হাই|সালাম|ইমো/.test(t))return 'এই যে '+(m.name||'বন্ধু')+'! আমি শুনছি।';
  return null;
}
export function idleMood(ms){return ms>=95000?'sleep':ms>=83000?'yawn':ms>=18000?'curious':'awake'}
export function classify(scores){if(!scores)return '';return scores.happy>.76?'happy':scores.surprised>.72?'surprise':scores.sad>.78?'sulk':''}
