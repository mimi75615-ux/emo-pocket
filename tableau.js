// Small screen-only scenes drawn below the companion's eyes.
export function tableau(canvas,icon,alive){
 const c=canvas.getContext('2d'),start=performance.now();canvas.width=240;canvas.height=92;
 function render(t){if(!alive()||!canvas.isConnected)return;const s=(t-start)/1000,a=s*Math.PI;
 c.clearRect(0,0,240,92);c.lineWidth=3;c.strokeStyle='#68e4e6';c.fillStyle='#68e4e6';c.lineCap='round';c.textAlign='center';
 const glyph=(text,x,y,size=32)=>{c.font=size+'px system-ui';c.fillText(text,x,y)};
 const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 const ball=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 if(icon==='🎨'||icon==='🌻'){
   const n=7,step=Math.floor(s*2)%11;line(115,75,115,46);for(let i=0;i<Math.min(step+1,n);i++){
    c.fillStyle='#ffd27d';ball(115+15*Math.sin(i*2*Math.PI/n),35+15*Math.cos(i*2*Math.PI/n),7)}
   c.fillStyle='#77d7b4';ball(115,35,7);glyph('🖌️',152+15*Math.sin(a),39+7*Math.cos(a),23)
 }else if(['⚽','🏀','🎾','🏋️'].includes(icon)){
   line(42,76,195,76);glyph(icon,120+48*Math.sin(a*.65),71-42*Math.abs(Math.sin(a)),28)
 }else if(icon==='🎣'){
   const y=53+5*Math.sin(a);line(54,65,119,14);line(119,14,148,y);glyph('🐟',145+31*Math.sin(s*1.3),79,20);ball(148,y,4)
 }else if(['📰','📖'].includes(icon)){
   for(const side of [-1,1]){c.save();c.translate(119,36);c.scale(side,1);c.strokeRect(0,-14,36,42);for(let j=0;j<4;j++)line(6,-5+j*7,30,-5+j*7);c.restore()}
   line(119,20,119+35*Math.cos(a*.48),17);line(119+35*Math.cos(a*.48),17,119+35*Math.cos(a*.48),58)
 }else if(['🌙','💤'].includes(icon)){glyph('☾',113,59,48);for(let i=0;i<3;i++){const f=(s*.32+i/3)%1;c.globalAlpha=1-f;glyph('z',132+f*28,54-f*36,12+8*f)}c.globalAlpha=1}
 else if(icon==='🎹'){for(let i=0;i<8;i++){c.fillStyle=i===Math.floor(s*3)%8?'#68e4e6':'#dae6ea';c.fillRect(64+i*14,45,12,29)}c.fillStyle='#68e4e6';glyph('♪',113+28*Math.sin(s),34,24)}
 else if(['☕','🍲','🍜','🥪'].includes(icon)){glyph(icon,116,71,42);for(let i=0;i<3;i++){const f=(s*.6+i/3)%1;c.globalAlpha=1-f;line(105+i*11+Math.sin(f*8)*3,34-f*21,108+i*11,29-f*21)}c.globalAlpha=1}
 else if(['💻','⌨️','📺'].includes(icon)){c.strokeRect(83,16,72,44);line(119,60,119,69);line(102,71,137,71);if(icon==='📺')glyph('🐟',119+19*Math.sin(s*2),48,20);else for(let i=0;i<3;i++)line(90,28+i*9,96+((s*25+i*12)%49),28+i*9)}
 else{glyph(icon,120,53+5*Math.sin(s*2),41);for(let i=0;i<5;i++){const f=(s*.4+i/5)%1;c.globalAlpha=1-f;ball(120+Math.cos(i*2)*36*f,39+Math.sin(i*2)*27*f,2)}c.globalAlpha=1}
 requestAnimationFrame(render)}
 requestAnimationFrame(render);
}
