// Pocket adaptations of silent screen games. All inputs are taps or visible hand signs.
export const gameNames={rps:'পাথর–কাগজ–কাঁচি',ttt:'টিক-ট্যাক-টো',bug:'পোকা ধরো',fish:'মাছ ধরো',fruit:'লাকি ফ্রুট',treasure:'গুপ্তধন',repeat:'ক্রম মনে রাখো',rhythm:'তালে টোকা',angry:'রাগী ইমো',hands:'হাত দেখাও',paint:'রঙ ছোড়ো',snake:'ইমোর স্নেক',race:'পাশার দৌড়'};
const rand=n=>Math.floor(Math.random()*n),num=n=>n.toLocaleString('bn-BD');
const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(board){return wins.some(([a,b,c])=>board[a]&&board[a]===board[b]&&board[b]===board[c])}
export function game(id,ui){
 const {say,button,clear,after,award,visual}=ui;
 let complete=false,gesture=()=>{},round=0,stamp=0;
 function finish(text,won=true){if(complete)return;complete=true;clear();say(text);if(won)award(id);button('আবার',ui.replay)}
 if(id==='rps'){
   say('ইশারা দেখান অথবা একটি বেছে নিন।');const choices=['✊','✋','✌️'];
   function move(i){const j=rand(3),result=(i-j+3)%3;finish(choices[i]+'  ·  '+choices[j]+'   '+['ড্র','আপনি জিতেছেন','ইমো জিতেছে'][result],result===1)}
   choices.forEach((x,i)=>button(x,()=>move(i)));gesture=k=>{const i=['Closed_Fist','Open_Palm','Victory'].indexOf(k);if(i>=0)move(i)};
 }else if(id==='ttt'){
   const board=Array(9).fill('');say('আপনি ×। ঘর বেছে নিন।');
   function draw(){clear();board.forEach((v,i)=>button(v||'·',()=>turn(i),!!v,'cell'))}
   function turn(i){if(board[i])return;board[i]='×';if(winner(board))return finish('আপনি জিতেছেন');if(board.every(Boolean))return finish('ড্র',false);
     const empty=board.map((v,i)=>v?-1:i).filter(i=>i>=0);
     function best(mark){return empty.find(i=>{const copy=board.slice();copy[i]=mark;return winner(copy)})}
     board[best('○')??best('×')??(empty.includes(4)?4:empty[rand(empty.length)])]='○';
     if(winner(board))return finish('ইমো জিতেছে',false);draw()}
   draw();
 }else if(id==='fish'){
   let biting=false;button('ছিপ ফেলুন',()=>{clear();visual('🎣');say('ভাসা ডুবলে টান দিন।');button('টান দিন',()=>biting?finish('ধরা পড়েছে '+['🐟','🐠','🐡'][rand(3)]):finish('বড্ড তাড়াতাড়ি!',false));
     after(()=>{if(complete)return;biting=true;visual('🫧');say('ভাসা ডুবেছে!');after(()=>finish('মাছ পালাল',false),2000)},1300+rand(2500))});
 }else if(id==='bug'||id==='paint'){
   let target=-1,aimSince=0;function board(){clear();target=rand(9);aimSince=0;say((id==='bug'?'পোকায় টোকা দিন':'লক্ষ্যে রং লাগান')+' · '+num(round)+'/৫');
     for(let i=0;i<9;i++)button(i===target?(id==='bug'?'🐞':'🎯'):'·',()=>{if(i!==target)return;if(++round===5)finish('পাঁচটিই ধরেছেন!');else board()},false,'cell')}
   board();
   gesture=(k,pos)=>{if(!['Open_Palm','Pointing_Up'].includes(k)||!pos){aimSince=0;return}
     const col=Math.min(2,Math.max(0,Math.floor((.5+pos.x)*3))),row=Math.min(2,Math.max(0,Math.floor((.5+pos.y)*3)));
     const cell=row*3+col;Array.from(ui.area.children).forEach((b,i)=>b.classList.toggle('aimed',i===cell));
     if(cell!==target){aimSince=0;return}if(!aimSince)aimSince=performance.now();else if(performance.now()-aimSince>520)ui.area.children[cell]?.click()
   };
 }else if(id==='fruit'){
   const fruits=['🍎','🍊','🍐'];say('কোন ফলটি উঠবে?');fruits.forEach(f=>button(f,()=>{const pick=fruits[rand(3)];visual(pick);finish(f===pick?'মিলে গেছে!':'উঠেছে '+pick,f===pick)}));
 }else if(id==='treasure'||id==='angry'){
   const secret=rand(9),opened=new Set();function pick(i){if(opened.has(i))return;opened.add(i);
     if(i===secret)return finish(id==='treasure'?'গুপ্তধন পেয়েছেন!':'ইমোর ঘুম ভাঙল!',id==='treasure');
     if(id==='treasure'&&opened.size===4)return finish('সুযোগ শেষ। ধন ছিল '+num(secret+1)+' নম্বরে।',false);
     if(id==='angry'&&opened.size===8)return finish('ঘুম না ভাঙিয়েই জিতেছেন!');draw()}
   function draw(){clear();say(id==='angry'?'ইমোকে না জাগিয়ে ঘর খুলুন।':'চারবারে গুপ্তধন খুঁজুন।');for(let i=0;i<9;i++)button(opened.has(i)?'·':num(i+1),()=>pick(i),opened.has(i),'cell')}draw();
 }else if(id==='repeat'){
   const colors=['🟣','🟢','🟠','🔵'],seq=[];let input=0,ready=false;
   function show(){ready=false;input=0;seq.push(rand(4));say('আলোর ক্রম দেখুন।');seq.forEach((n,i)=>{after(()=>visual(colors[n]),i*740);after(()=>visual('·'),i*740+490)});
     after(()=>{ready=true;say('এবার একই ক্রমে চাপুন।')},seq.length*740)}
   colors.forEach((v,i)=>button(v,()=>{if(!ready)return;if(seq[input++]!==i)return finish('ক্রম মেলেনি।',false);if(input===seq.length){if(seq.length===4)finish('চার ধাপই মনে রেখেছেন!');else show()}}));show();
 }else if(id==='rhythm'){
   let hit=false;function beat(){if(complete)return;hit=false;visual('●');stamp=performance.now();after(()=>visual('·'),460);after(()=>{if(!hit)finish('তাল ফসকে গেছে।',false);else beat()},1050)}
   say('● দেখলে টোকা দিন।');button('টোকা',()=>{if(!stamp||hit||performance.now()-stamp>460)return;hit=true;if(++round===5)finish('পাঁচটি তাল মিলেছে!')});after(beat,850);
 }else if(id==='hands'){
   visual('✋');say('ক্যামেরা চালু করে খোলা হাত দেখান।');gesture=k=>{if(k==='Open_Palm')finish('ইমো আপনার হাত দেখেছে!')};
 }else if(id==='race'){
   let a=0,b=0;say('ইমোর আগে ২০ ঘরে পৌঁছান।');button('পাশা ফেলুন',()=>{a+=1+rand(6);if(a>=20)return finish('আপনি আগে পৌঁছেছেন!');
     b+=1+rand(6);if(b>=20)return finish('ইমো আগে পৌঁছেছে।',false);say('আপনি '+num(a)+' · ইমো '+num(b))});
 }else if(id==='snake'){
   const size=8,n=size*size,path=[0];for(let y=0;y<size;y++)for(let x=1;x<size;x++)path.push(y*size+(y%2?size-x:x));
   for(let y=size-1;y>0;y--)path.push(y*size);
   let head=0,len=3,food=5;
   const grid=document.createElement('div');grid.className='snakeboard';ui.area.append(grid);
   const squares=Array.from({length:n},()=>grid.appendChild(document.createElement('i')));
   function step(){const body=Array.from({length:len},(_,i)=>path[(head-i+n)%n]);squares.forEach((s,i)=>s.className=i===food?'food':body.includes(i)?'body':'');
     if(body[0]===food){if(++len===9)return finish('ইমো ছয়টি ফল খেয়েছে!');food=path[(head+2+rand(6))%n]}head=(head+1)%n;after(step,210)}say('ইমো স্নেক খেলছে');step();
 }
 let previous='',last=0;return (k,pos)=>{if(complete)return;if(id==='bug'||id==='paint')return gesture(k,pos);if(!k){previous='';return}if(k!==previous&&performance.now()-last>600){previous=k;last=performance.now();gesture(k)}};
}
