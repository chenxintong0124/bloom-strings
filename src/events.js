function guideSong(id){
 const notes=id==='combine'?Array.from({length:18},(_,j)=>({i:chordKeys[j%6]-1})):demos[id];
 choose('mine');
 // 所有拨弦都进入演奏，曲谱只统计依次弹对的音。
 follow={notes,id,index:0};
 update()
}
function nextKey(){return follow.notes[follow.index]?.i}

function followMessage(){
 const j=follow.index;
 if(follow.id==='combine'){
  const aim=['合花苞','开小花','生垂铃'][Math.floor(j/6)];
  return aim+'　'+(j%6+1)+' / 6　·　拨左起第 '+(nextKey()+1)+' 朵'
 }
 return labels[follow.id]+'　'+(j+1)+' / '+follow.notes.length+' 音　·　拨左起第 '+(nextKey()+1)+' 朵'
}
function cueFollow(t){
 if(!follow)return;
 const i=nextKey();
 if(i==null)return;
 const f=flowers[i],x=f.fx,y=f.fy;
 if(inLesson())positionCoach(f);
 halo(x,y,38/scale,'#ffefadce');
 bellLens(f,t,true)
}
function press(id,i,q=null,dir=1,quick=false){
 if(picking||i<0||i>=14||playing||hands.has(id))return;
 if(follow?.id==='combine'&&(quick||hands.size||nextKey()!==i)){
  hint(followMessage());
  return
 }
 unlock();
 if(mode!=='mine'){
  const closeView=magnify;choose('mine');zoomTo(closeView)
 }
 const now=clock(),last=mine.at(-1);
 if(epoch===null)epoch=now-(last?last.t+Math.max(last.d+.14,.6):0);
 // 连续演奏的留白原样保存。只在同一指针事件掠过多弦时错开起音。
 const time=last?Math.max(last.t+(quick?.034:.001),now-epoch):0;
 const step=follow?0:display[i],tone=follow?layout28[i]:toneFor(i,step);display[i]=step;
 const e={i,t:time,v:quick?.49:.68,step,tone,pitch:indexOfTone.get(tone)};
 const voice=sound(e,e.t+epoch,dir);
 if(follow){
  if(i===nextKey())follow.index++;
  else voice.note.missed=true
 }
 if(follow?.id==='trio'&&follow.index===follow.notes.length)e.peak=true;
 e.d=.14;
 hands.set(id,{...voice,start:voice.note.start,e,i,q,sweep:quick,initial:step});
 playedThisVisit=true;
 past.push({note:e});future.length=0;mine.push(e);remember[i]=e.v;focus=i;overBloom=null;lastTrigger={i,time:voice.note.start};
 reshape(mine,true);
 statusText='';
 if(inLesson()&&follow.index>=2){
  learnt=true;
  try{localStorage.setItem(introKey,'1')}catch{}
 }
 if(follow&&follow.index===follow.notes.length){
  statusText=follow.id==='combine'?'右斜枝下方合出了垂铃 · 点它听六个音':'《'+labels[follow.id]+'》弹完了 · 点花回听，或保存演奏';
  follow=null
 }
 save();update()
}
function end(id){
 const h=hands.get(id);if(!h)return;
 if(h.tuning){heldPoint=null;$('tag').hidden=true;statusText='第 '+(h.i+1)+' 朵已调好，再拨一次听听'}
 h.note.d=h.e.d=clamp(clock()-h.start,.14,2.65);
 h.release();hands.delete(id);focus=hover=-1;
 save();update()
}
function setTone(h,step){
 h.note.d=.14;h.release();
 display[h.i]=step;h.e.step=step;h.e.tone=toneFor(h.i,step);h.e.pitch=indexOfTone.get(h.e.tone);
 const voice=sound({...h.e,d:undefined},clock());
 h.note=voice.note;h.release=voice.release;
 reshape(take,true);save()
}
stage.onpointerdown=e=>{
 if(picking||e.button!==0||playing||e.target===$('marker'))return;
 const q=point(e);
 const nearKey=flowers.some(f=>Math.hypot(f.fx-q.x,f.fy-q.y)<Math.max(18,9/scale));
 const hit=nearKey||follow||hands.size?null:bloomAt(q);
 if(hit){e.preventDefault();play(hit);return}
 // 优先按实际落点找最近的花铃，只在空白处放宽亮圈的点击范围。
 let i=locate(q);
 if(i<0&&follow){
  const next=flowers[nextKey()];
  if(Math.hypot(next.fx-q.x,next.fy-q.y)*scale<=18)i=nextKey()
 }
 if(i<0)return;
 e.preventDefault();stage.setPointerCapture(e.pointerId);press(e.pointerId,i,q)
};
stage.onpointermove=e=>{
 if(playing)return;
 const q=point(e),id=e.pointerId,p=hands.get(id);
 if(!p){
  overBloom=bloomAt(q);hover=e.pointerType==='mouse'?locate(q):-1;
  stage.style.cursor=hover>=0||overBloom?'pointer':'default';return
 }
 if(follow)return;
 const dx=(q.x-p.q.x)*scale,dy=(q.y-p.q.y)*scale;
 if(!p.sweep&&(p.tuning||Math.abs(dy)>=12&&Math.abs(dy)>1.5*Math.abs(dx))){
  p.tuning=true;
  const drag=dy/Math.max(27,steps[p.i]*scale);
  const step=clamp(p.initial-Math.round(drag),-1,1);
  heldPoint={i:p.i,y:rests[p.i]-clamp(p.initial-drag,-1.07,1.07)*steps[p.i]};
  if(step!==display[p.i])setTone(p,step);
  const msg=step===0?'原音':step<0?'降低一级':'升高一级';
  const tag=$('tag');tag.textContent=msg;tag.hidden=false;
  tag.style.left=clamp(ox+anchors[p.i]*scale,50,width-50)+'px';
  tag.style.top=Math.max(40,oy+heldPoint.y*scale-20)+'px';
  hint('第 '+(p.i+1)+' 朵　·　'+msg+'，松手保留');return
 }
 if(Math.abs(dx)<Math.min(7,9*scale))return;
 const dir=Math.sign(q.x-anchors[p.i]);if(!dir)return;
 for(let i=p.i+dir;i>=0&&i<14;i+=dir){
  const dist=(anchors[i]-q.x)*dir;if(dist>8)break;
  end(id);press(id,i,q,dir,true)
 }
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>end(e.pointerId);
stage.onpointerleave=()=>{hover=-1;overBloom=null};
stage.oncontextmenu=e=>e.preventDefault();
$('marker').onclick=()=>{const h=currentSpot();if(h&&!playing)play(h)};
function confirmAction(title,body,action,run){
 const box=$('confirmBox');
 $('askTitle').textContent=title;$('askBody').textContent=body;
 $('accept').textContent=action;
 box.returnValue='';
 $('accept').onclick=e=>{e.preventDefault();box.close('ok');run()};
 box.showModal()
}
function tabKeys(list){
 const buttons=[...list.children];
 list.onkeydown=e=>{
  const i=buttons.indexOf(e.target),n=buttons.length;
  const j={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
  if(i<0||j===undefined)return;
  e.preventDefault();buttons[j].focus();buttons[j].click()
 }
}
function helpTopic(id){
 for(const name of ['basic','bloom','record']){
  const active=name===id;
  $(name).hidden=!active;
  $(name+'Tab').tabIndex=active?0:-1;
  $(name+'Tab').setAttribute('aria-selected',String(active))
 }
 $('backToHarp').hidden=id==='bloom';
 $('combine').hidden=id!=='bloom';
 $('guide').querySelector('.guideBody').scrollTop=0
}
function guideArt(){
 const c=$('basic').querySelector('canvas').getContext('2d');
 c.scale(2,2);
 for(const [j,k] of [2,3,1,4,5].entries()){
  const r=bellRadius[k],x=56+j*80,y=[64,43,82,54,72][j];
  c.strokeStyle='#fffcf5';c.lineWidth=1.8;c.beginPath();c.moveTo(x,0);c.lineTo(x,y-12);c.stroke();
  if(j===2){
   c.beginPath();c.arc(x,y,30,0,2*Math.PI);c.fillStyle='#ffe59f88';c.fill();c.stroke()
  }
  c.save();c.beginPath();c.ellipse(x,y,23,22,0,0,2*Math.PI);c.clip();
  c.drawImage(harpArt,anchors[k]-r,rests[k]-r,r*2,r*2,x-23,y-23,46,46);
  c.restore()
 }
 for(const [j,name] of ['closed','ivory','chime'].entries()){
  const b=buds[name],g=$('bloom').querySelectorAll('canvas')[j].getContext('2d');
  const scale=[24,32,29][j]/b.r;
  g.translate(96,80);g.scale(2*scale,2*scale);
  g.drawImage(b.sprite,b.dx-b.x,b.dy-b.y)
 }
}
function setupGuide(){
 const guide=$('guide');
 for(const id of ['basic','bloom','record'])$(id+'Tab').onclick=()=>helpTopic(id);
 guideArt();
 $('guideBtn').onclick=()=>{
  if(browsing)closeVersions();
  else if(picking&&mode!=='mine')choose('mine',true);
  else if(playing)$('listen').click();
  helpTopic('basic');guide.showModal()
 };
 $('close').onclick=$('backToHarp').onclick=()=>guide.close();
 $('combine').onclick=()=>{guide.close();guideSong('combine')};
 for(const section of guide.querySelectorAll('details'))section.ontoggle=()=>{
  if(section.open)section.scrollIntoView({block:'nearest'})
 };
 for(const layout of [23,28]){
  $('t'+layout).onclick=()=>{
   tuning=layout;save();update()
  }
 }
 for(const dialog of document.querySelectorAll('dialog'))dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 }
}
function attach(){
 readSaved();loadVersions();
 for(const btn of document.querySelectorAll('[data-icon]'))label(btn.id,btn.dataset.icon,btn.textContent);
 for(const group of document.querySelectorAll('[role=tablist]'))tabKeys(group);
 setupSongs();
 for(const id of ['pause','mix']){
  $(id).onclick=()=>{$('guide').close();choose(id);play()}
 }
 setupGuide();
 let beforePeak;
 $('exitPeak').onclick=$('show').onclick=()=>{
  $('guide').close();
  if(mode!=='max'){
   beforePeak={picking,follow};
   choose('max');$('exitPeak').focus({preventScroll:true})
  }else{
   choose('mine',beforePeak.picking);
   follow=beforePeak.follow;update()
  }
 };
 function seek(n){
  hush();take=demos[mode].slice(0,n);statusText='';settle()
 }
 $('seek').oninput=()=>seek(Number($('seek').value));
 $('listen').onclick=()=>{
  if(playing){if(playing.grow&&mode!=='mine')seek(playing.shown);else{if(playing.grow)statusText='已停止回放，可继续弹奏';hush();settle()}return}
  play()
 };
 bindEdits();
 $('zoom').onclick=()=>{zoomTo(!magnify);statusText='';update()};
 $('mute').onclick=()=>{
  muted=!muted;$('overture').muted=muted;harp?.mute(muted);update()
 };
 window.addEventListener('keydown',e=>{
  if(!stage.classList.contains('ready')||e.repeat||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
  if(browsing&&e.key==='Escape'){closeVersions();return}
  if(picking&&e.key==='Escape'){choose('mine');$('mine').focus();return}
  if(e.code==='Space'&&playing&&!e.target.closest('button,input')){e.preventDefault();$('listen').click();return}
  if(e.code.startsWith('Key'))press(e.code,keys.indexOf(e.code.slice(3).toLowerCase()))
 });
 window.addEventListener('keyup',e=>end(e.code));
 window.addEventListener('blur',()=>{for(const id of [...hands.keys()])end(id)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing?.grow&&mode!=='mine')seek(playing.shown);else{hush();settle()}}});
 choose('mine');new ResizeObserver(resize).observe(stage);
 const layout=new ResizeObserver(measurePicker);
 layout.observe(stage);layout.observe($('book'));
 resize();view(0);startArrival()
}
Promise.all([...arts,...parts].map(img=>img.decode())).then(()=>{prepare();attach()}).catch(err=>{arrivalFailed();console.error(err)})

