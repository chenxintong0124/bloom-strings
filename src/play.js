// 固定音源的旧索引。028 多出的半音与高音追加，旧存档无需改写。
const scale23=bank.map(b=>b[0]),scale28=[48,50,55,57,58,59,60,62,64,65,67,69,71,72,74,76];
const layout28=[60,62,64,69,67,65,58,57,55,50,59,71,72,74];
for(const n of scale28){
 if(scale23.includes(n))continue;
 const ref=scale23.reduce((a,x,j)=>Math.abs(bank[a][2]-n)<=Math.abs(bank[j][2]-n)?a:j,0);
 bank.push([n,bank[ref][1],bank[ref][2]]);
 levels.push(levels[ref]);tails.push(tails[ref]);cutoff.push(cutoff[ref])
}
const indexOfTone=new Map(bank.map((b,i)=>[b[0],i]));
let tuning=28,keptTuning=28;
function toneFor(i,step=0,layout=tuning){
 if(layout===23)return scale23[tune[i]+step];
 return scale28[scale28.indexOf(layout28[i])+step]
}
const pitchOf=e=>e.pitch??indexOfTone.get(e.tone??toneFor(e.i));
const heightOf=e=>bank[pitchOf(e)][0];
const exercise=[3,5,8,3,5,8,5,3].map((n,j)=>({i:n-1,t:j*.5+(j>=4?1:0),d:.35,v:.68}));
const fullPiece=FULL_PIECE;

const city=fullPiece.slice(74).map(e=>({...e,t:e.t-fullPiece[74].t}));
const finale=fullPiece.slice();
for(let k=0;k<720;k++){
 const e=fullPiece[k%304],i=(e.i+Math.floor(k/14)+k)%14;
 finale.push({...e,i,t:112+k*.21,d:.26,tone:layout28[i]})
}
const chordKeys=[1,9,5,6,7,8];
const demos={pause:exercise,song:score,mix:shuffled,star,city,trio:fullPiece,max:finale};
const labels={pause:'停一拍',song:'两只老虎',mix:'换个顺序',star:'小星星',city:'爱乐之城',trio:'三首连弹',max:'最大盛开'};
const key='huaqin.music.inbloom.gradient02',oldKey='huaqin.music.inbloom.023';
let follow=null;
let playedThisVisit=false;
const hint=s=>{
 const area=$('hint');area.textContent=s;
 if(area.classList.contains('freeHint')){
  area.textContent=(touchInput.matches?'轻点':'点击')+'花铃弹奏，按住拖动连弹'
 }
};
const noteData=({i,t,d,v,step,tone,peak})=>({i,t,d,v,step,tone,peak});
function restoreNotes(list,legacy){
 return list.map(e=>{
  const tone=legacy?scale23[e.pitch??tune[e.i]]:e.tone;
  const step=legacy?(e.pitch??tune[e.i])-tune[e.i]:e.step;
  if(!indexOfTone.has(tone)||!Number.isInteger(e.i)||e.i<0||e.i>=14||![-1,0,1].includes(step)||![e.t,e.d,e.v].every(Number.isFinite))throw Error('音符记录不完整');
  return {...noteData(e),step,tone,pitch:indexOfTone.get(tone)}
 })
}
function readSaved(){
 try{
  const value=localStorage.getItem(key)||localStorage.getItem("huaqin.music.inbloom.112")||localStorage.getItem("huaqin.music.inbloom.111")||localStorage.getItem("huaqin.music.inbloom.110")||localStorage.getItem("huaqin.music.inbloom.108")||localStorage.getItem("huaqin.music.inbloom.107")||localStorage.getItem("huaqin.music.inbloom.101")||localStorage.getItem("huaqin.music.inbloom.100")||localStorage.getItem("huaqin.music.inbloom.094")||localStorage.getItem("huaqin.music.inbloom.093")||localStorage.getItem("huaqin.music.inbloom.092")||localStorage.getItem('huaqin.music.inbloom.054')||localStorage.getItem("huaqin.music.inbloom.042"),data=JSON.parse(value||localStorage.getItem(oldKey));
  if(!data)return;
  const a=restoreNotes(data.mine,!value),b=restoreNotes(data.kept,!value);
  mine=a;kept=b;tuning=value?data.tuning:23;keptTuning=value?data.keptTuning:23;
 }catch{stored=false}
}
function save(){
 try{
  localStorage.setItem(key,JSON.stringify({version:138,edition:"渐变 02",tuning,keptTuning,mine:mine.map(noteData),kept:kept.map(noteData)}));
  stored=true
 }catch{stored=false}
}
function lengths(notes){
 display=zeros();
 for(const e of notes)display[e.i]=e.step??0
}
function label(id,icon,copy){
 const button=$(id);
 if(button.dataset.glyph===icon&&button.textContent===copy)return;
 button.dataset.glyph=icon;
 if(id==='zoom'||id==='mute')button.setAttribute('aria-label',copy);
 button.innerHTML='<svg class="icon" aria-hidden="true"><use href="#i'+icon+'"/></svg><span></span>';
 button.lastChild.textContent=copy
}
function update(){
 const own=mode==='mine',p=playing,n=take.length,at=p?.grow?p.shown:n,total=own?n:demos[mode].length;
 updatePanel();
 for(const k of [23,28])$('t'+k).setAttribute('aria-pressed',String(tuning===k));
 $('edition').hidden=picking||!!follow||own;
 if(!$('edition').hidden)$('edition').textContent=p?.spot?p.shown+' / '+p.series.length+' 音':at+' / '+total+' 音';
 const full=mode==='max';
 $('exitPeak').hidden=!full;
 $('show').disabled=full;
 $('zoom').setAttribute('aria-pressed',String(magnify));
 label('zoom',magnify?'ZoomOut':'ZoomIn',magnify?'全琴':'放大');
 $('mute').setAttribute('aria-pressed',String(muted));
 label('mute',muted?'VolumeX':'Volume2',muted?'开声':'静音');
 const replay=own||p?.spot;
 $('listen').hidden=picking&&!browsing||!!follow;
 $('listen').classList.toggle('solid',!own);
 label('listen',p?replay?'Square':'Pause':'Play',p?replay?'停止':'暂停':own?'回放':at===total?'重播':at?'继续':'播放');
 $('seek').hidden=own||!!p?.spot;
 if(!own){
  $('seek').max=total;$('seek').value=at;
  $('seek').setAttribute('aria-valuetext',at+' 音，共 '+total+' 音')
 }
 const free=own&&!follow,blocked=!!p||browsing;
 for(const id of ['undo','redo','reset','keep','load'])$(id).hidden=!free;
 $('actions').classList.toggle('many',free);
 $('undo').disabled=blocked||!past.length;
 $('redo').disabled=blocked||!future.length;
 $('listen').disabled=browsing||free&&!n;
 $('reset').disabled=blocked||!n;
 $('keep').disabled=blocked||!n||versions.some(sameTake);
 $('load').disabled=blocked;
 $('restoreVersion').disabled=!previewRow||sameTake(previewRow);
 const accent=browsing?'load':free&&p?'listen':statusText.startsWith('已撤销')?'redo':statusText.startsWith('已保存')?'load':/^已(重做|恢复|清空)/.test(statusText)?'undo':'';
 for(const btn of $('actions').querySelectorAll('button'))btn.classList.toggle('on',btn.id===accent);
 // 旧存档不算这次的首音。弹过后清空或撤销，工具栏仍保留。
 const first=free&&!picking&&!p&&!playedThisVisit;
 $('actions').hidden=first||isGuided()||picking&&!browsing;
 $('hint').classList.toggle('freeHint',first&&!magnify&&!statusText&&stored);
 if(browsing)return hint(previewRow?'正在预览 '+n+' 音，关闭后回到当前演奏':versions.length?'选择一个版本，预览当时的花琴':'关闭后可继续弹奏');
 if(picking)return;
 $('storageHint').textContent=stored?'演奏保存在当前浏览器，请用同一浏览器和地址重新打开。':'本机存储不可用，关闭页面后演奏会丢失。';

 if(p?.spot?.combo)return hint('合花的弦序　'+p.series.map(e=>e.i+1).join(' · '));
 if(p?.spot)return hint('回听第 '+(p.spot.from+1)+'–'+(p.spot.from+p.series.length)+' 音');
 if(isGuided())return hint(follow.index===0?'每弹一个音，花枝就长一点。':'跟着亮光慢慢弹，不用赶节拍。');
 if(follow)return hint(followMessage());
 if(statusText){
  hint(statusText);
  if(/^已保存|保存失败/.test(statusText))$('hint').insertAdjacentHTML('afterbegin','<svg class="icon" aria-hidden="true"><use href="#i'+(statusText.startsWith('已')?'CircleCheck':'CircleAlert')+'"/></svg>');
  return
 }
 if(!stored&&own&&!p)return hint('无法保存当前演奏，请检查浏览器存储空间');
 if(magnify)return hint('上下拖动花铃调音，左右滑动连弹');
 if(p?.paused)return hint('这里停了一拍，留意左肩');
 if(!own&&p)return hint('正在示范《'+labels[mode]+'》，拖动进度条查看开花过程');
 if(!own&&at===total)return hint('点新开的花回听，或拖动进度条看它生长');
 if(!own)return hint(at?changeText+' · 从第 '+(at+1)+' 音继续':'从第一音开始，看花枝一点点长出来');
 if(p){
  hint('正在回放　'+p.shown+' / '+n+' 音');
  $('hint').insertAdjacentHTML('beforeend','<span class="playLine"><i style="width:'+p.shown/n*100+'%"></i></span>');
  return
 }
 hint('')
}
function settle(){
 ring=[];overBloom=null;hover=focus=-1;lastTrigger=null;
 remember=zeros();for(const e of take)remember[e.i]=e.v;
 lengths(take);reshape(take);hits=[];lastAnim=0;update()
}
function hush(){
 for(const id of [...hands.keys()])end(id);
 playing=null;harp?.stop();epoch=null;ring=[];heldPoint=null
}
function zoomTo(flag){
 magnify=flag
}
function choose(name,pick=false){
 hush();browsing=false;previewRow=null;follow=null;picking=pick;mode=name;statusText='';
 take=mode==='mine'?mine:demos[name];
 zoomTo(false);settle()
}
function play(spot=null){
 const startAt=!spot&&mode!=='mine'&&take.length<demos[mode].length?take.length:0;
 if(!spot&&mode!=='mine')take=demos[mode];
 if(!take.length)return;
 unlock();hush();follow=null;zoomTo(false);statusText='';
 const from=spot?Math.max(0,Math.min(spot.anchor-3,take.length-8)):0;
 const notes=spot?.combo?spot.combo.map((j,k)=>({...take[j],t:k*.4})):spot?take.slice(from,from+8):take;
 const series=notes.map(e=>({...e,t:e.t-notes[0].t}));
 const grow=!spot;
 if(grow){
  const begin=series.slice(0,startAt);
  remember=zeros();lengths(begin);reshape(begin);hits=[]
 }
 playing={grow,series,start:clock()+.11-series[startAt].t,k:startAt,shown:startAt,spot:spot?{...spot,from}:null,
  finish:Math.max(...series.map(e=>e.t+endTime({...e,pitch:pitchOf(e)})))};
 ring=[];overBloom=null;update()
}
function tick(){

 for(const h of hands.values()){
  const elapsed=clock()-h.start;
  if(elapsed>h.e.d+.055&&h.e.d<1.2){h.e.d=elapsed}
 }
 
 const p=playing;
 if(!p)return;
 const now=clock()-p.start;
 while(p.k<p.series.length&&p.series[p.k].t<=now+.18){
  const e=p.series[p.k++];sound(e,p.start+e.t)
 }
 let updated=false;
 while(p.shown<p.series.length&&p.series[p.shown].t<=now){
  const e=p.series[p.shown++];lastTrigger={i:e.i,time:p.start+e.t};
  if(!p.spot)display[e.i]=e.step??0;
  remember[e.i]=e.v;updated=true
 }
 if(updated&&p.grow&&!picking)reshape(p.series.slice(0,p.shown),true);
 const paused=mode==='pause'&&p.shown===4&&now>2.04;
 if(updated||paused!==p.paused){p.paused=paused;update()}
 if(now>=p.finish+.05){
  if(picking){choose('mine',true);return}
  if(mode==='mine'&&!p.spot)statusText='回放结束，可继续弹奏';
  playing=null;settle()
 }
}
