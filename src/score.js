// 《两只老虎》曲谱。第六朵改为 F4，第九朵改为 G3，其余与留声版相同。
const tune=[4,5,6,9,8,7,5,4,2,5,6,8,5,4];


const phrases=[
 [[1,2,3,1],[1,1,1,1],[.65,.53,.67,.52]],
 [[3,6,5],[1,1,2],[.61,.55,.71]],
 [[5,4,5,6,3,1],[.5,.5,.5,.5,1,1],[.69,.61,.55,.51,.62,.51]],
 [[1,9,1],[1,1,2],[.60,.49,.63]]
];
const score=[];
let seconds=0;
for(let bar=0;bar<8;bar++){
 const [flowers,durations,weights]=phrases[bar>>1];
 const beat=[.54,.55,.54,.56,.54,.56,.55,.60][bar];
 flowers.forEach((flower,k)=>{
   const span=durations[k]*beat;
   const last=(bar===7&&k===2);
   score.push({i:flower-1,t:seconds,v:weights[k]-(bar%2)*.052,d:last?1.68:span*.84,bar,k});
   seconds+=span;
 });
}

// 对照保留音的数量、每个起音时刻、时值、力度和最后三个音。
const order=[8,4,4,2,5,2,4,4,0,5,0,5,4,2,0,0,1,5,0,0,2,0,2,3,4,0,1,3,2,0,8,0];
const shuffled=score.map((e,k)=>({...e,i:order[k]}));
// 《小星星》完整六句，同一组垂花、同一套琴音。
const highLine=[0,0,4,4,3,3,4],lowLine=[5,5,2,2,1,1,0],bridgeLine=[4,4,5,5,2,2,1];
const star=[highLine,lowLine,bridgeLine,bridgeLine,highLine,lowLine].flatMap((line,b)=>{
 const beat=.48;
 return line.map((i,k)=>({i,t:(8*b+k)*beat,d:k===6?(b===5?1.58:.86):.396,v:[.66,.54,.68,.55,.67,.56,.65][k]}))
});
let ac,harp,muted=false,playing=null,mode='song',mine=[],take=[];
// 设备尚未开始输出时，照常记录拨弦节奏并开花。设备启动后重新对齐播放时刻。
let audioMark=-1,wallMark=0,offset=0,visual=0;
function clock(){
 if(!ac)return 0;
 const t=ac.currentTime,wall=performance.now()/1000;
 if(t!==audioMark){
   offset=Math.max(offset,visual-t);
   audioMark=t;wallMark=wall
 }
 visual=t+offset+Math.max(0,wall-wallMark-.09);
 return visual
}
const hands=new Map();
let epoch=null,stored=true,kept=[],statusText='';
function unlock(){
 if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
   ac.resume();harp=makeHarp(ac);harp.mute(muted)
 }
 if(ac.state!=='running')ac.resume()
}
function sound(e,t,dir=1){
 const note={...e,pitch:pitchOf(e),start:t,dir};
 ring.push(note);
 const now=clock();
 if(now-offset-ac.currentTime>.08)return {note,release(){}};
 return {note,release:harp.play(note,Math.max(ac.currentTime,t-offset))}
}
