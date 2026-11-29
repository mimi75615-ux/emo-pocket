import {expressions} from './catalog.js';

const key='emo-pocket-next-gesture-v1';
let fallback=0;
export function playNext(render){
  function advance(){
    let id=fallback;
    try{
      const saved=Number(localStorage.getItem(key));
      if(Number.isInteger(saved)&&saved>=0&&saved<expressions.length)id=saved;
    }catch{}
    fallback=(id+1)%expressions.length;
    try{localStorage.setItem(key,String(fallback))}catch{}
    render(expressions[id]);
  }
  if(navigator.locks)return navigator.locks.request(key,advance);
  advance();
}
