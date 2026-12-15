// 从历史缓存返回时也从花铃开始。正常切换标签不重置演奏。
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function arrivalFailed(){
 document.getElementById('arrival').hidden=true;
 document.querySelector('main').classList.remove('opening');
 document.getElementById('hint').textContent='花琴加载遇到问题，请刷新页面重试。'
}
window.arrivalFailed=arrivalFailed;
const entry=document.getElementById('arrival'),music=document.getElementById('overture');
const main=entry.parentElement,context=entry.getContext('2d');
let ready=false;
let renderEntry=t=>{
 alignFrame(context,t);first(context,t);tuft(context,t)
};
let phase='idle',time=0,pointer,down,depth,travel,from,stamp,queued;
function sizeEntry(){
 const dpr=Math.min(2.6,devicePixelRatio||1);
 entry.width=Math.round(entry.clientWidth*dpr);
 entry.height=Math.round(entry.clientHeight*dpr);
 travel=Math.min(entry.clientWidth,entry.clientHeight*1080/1536)*.393;
 if(ready)view(0);
 renderEntry(time)
}
function next(){
 cancelAnimationFrame(queued);queued=requestAnimationFrame(animate)
}
function enterInstrument(now){
 window.removeEventListener('keydown',onKey);
 window.removeEventListener('resize',sizeEntry);
 entry.remove();
 main.classList.remove('opening');
 stage.classList.add('ready');
 playingSince=now/1000;
 draw(now)
}
function animate(now){
 if(phase==='pull')return;
 if(phase==='idle')time=.51+.5*Math.sin(now*.0026);
 if(phase==='back'){
  const q=S(now-stamp,0,280);
  time=mix(from,.96,q);
  if(q===1)phase='idle'
 }
 if(phase==='play'){
  time=from+Math.max(0,now-stamp)/1000;
  // 后一秒原琴已静止，直接接管触控，入场余音自然收完。
  if(time>=6.6){enterInstrument(now);return}
 }
 renderEntry(time);next()
}
function beginPlay(start){
 from=start;time=start;music.currentTime=start;music.play().catch(()=>{});
 if(!ready){
  phase='waiting';music.pause();cancelAnimationFrame(queued);
  renderEntry(time);context.fillStyle='#164d65';context.textAlign='center';
  context.font='500 34px system-ui,sans-serif';context.fillText('花琴加载中…',entryAxis,1031);return
 }
 phase='play';stamp=performance.now();
 next()
}
entry.onpointerdown=e=>{
 if(phase!=='idle'||e.button!==0)return;
 phase='pull';pointer=e.pointerId;down=e.clientY;depth=0;
 entry.setPointerCapture(pointer)
};
entry.onpointermove=e=>{
 if(phase!=='pull'||e.pointerId!==pointer)return;
 depth=clamp((e.clientY-down)/travel);
 time=begin+.76*(.5-Math.sin(Math.asin(1-2*depth)/3));
 renderEntry(time)
};
entry.onpointerup=entry.onpointercancel=entry.onlostpointercapture=e=>{
 if(phase!=='pull'||e.pointerId!==pointer)return;
 if(depth>=.26&&e.type==='pointerup')beginPlay(time);
 else{phase='back';stamp=performance.now();from=time;next()}
};
function onKey(e){
 if(phase==='idle'&&['ArrowDown','Enter',' '].includes(e.key)){
  e.preventDefault();beginPlay(begin)
 }
}
window.addEventListener('keydown',onKey);
window.addEventListener('resize',sizeEntry);
sizeEntry();next();
// 首屏只需要花铃。等五张琴图解码好，接续当前的下拉进度。
return function(){
 const plane=surface(W,H),src=plane.getContext('2d',{willReadFrequently:true});
 src.drawImage(harpArt,0,0);
 renderEntry=mainAnimation(context,src.getImageData(0,0,W,H),plane);
 ready=true;
 if(phase==='waiting')beginPlay(from)
}

