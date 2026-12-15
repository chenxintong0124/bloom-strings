// 曲目选择和临时试听分开。只有点击“开始跟弹”才写入之后弹出的音。
const songIds=['song','star','city','trio'];
let picking=false,selection='',learnt=false;
function previewId(){return mode==='mine'?selection:mode}
let previousPreview=null,shownPreview=null,previewUntil=0;
function capturePreview(){
 const id=previewId();
 if(shownPreview===id)return;
 if(shownPreview!==null&&!calm){
  previousPreview??=surface(W,H);
  const ctx=previousPreview.getContext('2d');
  ctx.clearRect(0,0,W,H);ctx.drawImage(plate,0,0);
  previewUntil=performance.now()/1000+.32
 }else previewUntil=0;
 shownPreview=id
}
const isGuided=()=>!!follow&&follow.id!=='combine';
const inLesson=()=>isGuided()&&!learnt;
const introKey='huaqin.guide.firstTwo';
function setupSongs(){
 try{learnt=localStorage.getItem(introKey)==='1'}catch{}
 const stamps=[
  [['peach',.5,.5,.43,0]],
  [['hook',.47,.5,.425,0]],
  [['silver',.435,.5,.328,-.35]],
  [['hook',.30,.39,.29,-.3],['peach',.67,.44,.3,.2],['blush',.5,.70,.26,.5]]
 ];
 for(const [j,id] of songIds.entries()){
  const row=document.createElement('div');
  row.className='tuneRow';
  row.innerHTML='<label><input type="radio" name="piece" id="'+id+'"><span class="checkmark"><svg class="icon" aria-hidden="true"><use href="#iCheck"/></svg></span>'+
   '<canvas width="156" height="156" aria-hidden="true"></canvas><span class="tuneName">'+labels[id]+'<small>'+demos[id].length+' 音</small></span></label>'+
   '<button class="audition" id="preview-'+id+'"></button>';
  $('songs').append(row);
  const ctx=row.querySelector('canvas').getContext('2d');
  ctx.imageSmoothingQuality='high';
  for(const [name,x,y,r,angle] of stamps[j]){
   const b=buds[name],ratio=r*156/b.r;
   ctx.save();ctx.translate(x*156,y*156);ctx.rotate(angle);ctx.scale(ratio,ratio);
   ctx.drawImage(b.sprite,b.dx-b.x,b.dy-b.y);ctx.restore()
  }
  $(id).onchange=()=>{
   selection=id;
   if(mode!=='mine'&&mode!==id)choose('mine',true);
   else {reshape(take);update()}
  };
  $('preview-'+id).onclick=()=>{
   if(mode===id&&playing){choose('mine',true);return}
   selection=id;
   if(mode!==id)choose(id,true);
   play()
  }
 }
 $('mine').onclick=()=>{if(picking||follow||mode!=='mine'||playing)choose('mine')};
 $('guided').onclick=()=>{if((!picking||browsing)&&!isGuided())openPicker()};
 $('changeSong').onclick=openPicker;
 $('closeBook').onclick=()=>{if(browsing)return closeVersions();choose('mine');$('mine').focus({preventScroll:true})};
 $('startSong').onclick=()=>{
  if(!picking||!selection)return;
  guideSong(selection);
  $('changeSong').focus({preventScroll:true})
 };
 $('exitCombine').onclick=()=>choose('mine')
}
function openPicker(){
 selection=isGuided()?follow.id:'';choose('mine',true);
 if(document.activeElement.matches(':focus-visible'))$('song').focus({preventScroll:true})
}

const touchInput=matchMedia('(pointer:coarse)');
function updatePanel(){
 const guided=isGuided(),active=(picking&&!browsing)||guided;
 $('switch').classList.toggle('following',active);
 $('guided').setAttribute('aria-pressed',String(active));
 $('mine').setAttribute('aria-pressed',String(!active&&mode==='mine'));
 $('book').hidden=!picking;
 if($('versionPanel').hidden===browsing){
  $('book').classList.toggle('versions',browsing);
  $('versionPanel').hidden=!browsing;
  $('songs').hidden=$('songFoot').hidden=browsing;
  $('songTitle').textContent=browsing?'历史版本':'选择曲目';
  $('closeBook').setAttribute('aria-label',browsing?'关闭历史版本':'关闭选曲，回到自由弹奏');
  $('load').setAttribute('aria-expanded',String(browsing))
 }
 $('player').hidden=picking&&!browsing;
 $('songProgress').hidden=!guided;
 $('exitCombine').hidden=follow?.id!=='combine';
 $('coach').hidden=!inLesson();
 $('hint').hidden=picking&&!browsing||guided&&!inLesson();
 stage.inert=picking;
 const main=stage.parentElement;
 main.classList.toggle('following',guided);
 main.classList.toggle('studio',!picking&&!follow&&mode==='mine');
 const picker=picking&&!browsing, which=previewId();
 $('finishCaption').hidden=!picker||magnify;
 if(picker)$('finishCaption').textContent=which?'《'+labels[which]+'》  ·  盛开预览':'选择一首曲目，看看弹完后的花琴';
 main.classList.toggle('previewing',mode==='max');
 if(main.classList.contains('choosing')!==picking){
  main.classList.toggle('choosing',picking);
  panFrom=pan;panStart=performance.now()/1000;
  measurePicker()
 }
 const slider=$('seek');
 if(picking&&!browsing){
  $('startSong').disabled=!selection;
  for(const id of songIds){
   const radio=$(id),row=radio.closest('.tuneRow');
   radio.checked=selection===id;
   const preview=mode===id,on=preview&&playing,copy=on?'停止':preview?'继续':'试听';
   row.classList.toggle('sounding',preview);
   const total=demos[id].length;
   row.querySelector('small').textContent=preview?(on?'试听中':'已暂停')+' · '+(playing?.shown??take.length)+' / '+total+' 音':total+' 音';
   if(preview&&slider.parentElement!==row)row.append(slider);
   label('preview-'+id,on?'Square':'Play',copy);
   $('preview-'+id).setAttribute('aria-label',copy+labels[id])
  }
 }
 if((!picking||mode==='mine')&&slider.parentElement!==$('actions'))$('listen').after(slider);
 if(guided){
  const n=follow.index,total=follow.notes.length;
  const art=$('pieceArt');
  if(art.dataset.id!==follow.id){
   const ctx=art.getContext('2d');
   ctx.clearRect(0,0,156,156);
   ctx.drawImage($(follow.id).parentNode.querySelector('canvas'),0,0);
   art.dataset.id=follow.id
  }
  $('songName').textContent=labels[follow.id];
  $('count').textContent=n+' / '+total+' 音';
  $('progress').style.width=n/total*100+'%';
  if(inLesson()){
   const k=keys[nextKey()].toUpperCase();
   $('coach').querySelector('strong').textContent=n?'再点这一朵':touchInput.matches?'轻点这朵花铃':'点击亮起的花铃';
   $('coach').querySelector('span').innerHTML=n?'每弹一音，花枝长一点':touchInput.matches?'跟着亮光，按自己的节奏弹':'也可以按键盘上的 <kbd>'+k+'</kbd> 键';
   if(n&&!touchInput.matches&&matchMedia('(min-width:730px) and (min-height:541px)').matches)$('coach').querySelector('strong').innerHTML='点下一朵或按 <kbd>'+k+'</kbd> 键'
  }
 }

}
function positionCoach(f){
 const el=$('coach'),x=ox+scale*f.fx,y=oy+scale*f.fy;
 el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
 const left=x>=width*.5||x>310,available=left?x:width-x;
 const distance=width>=730?Math.min(available-218,Math.max(50,scale*500-Math.abs(x-ox-scale*561))):34;
 el.style.setProperty('--reach',Math.round(distance)+'px');
 el.classList.toggle('toRight',!left);
}
let pickerArea=null;
function measurePicker(){
 if(!picking)return;
 const b=$('book').getBoundingClientRect(),s=stage.getBoundingClientRect();
 const side=getComputedStyle($('book')).getPropertyValue('--side').trim()==='1';
 const w=side?b.left-s.left:s.width,h=side?s.height:Math.max(1,b.top-s.top-4);
 const size=side?Math.min(w/1220,h/1410):Math.min(w/1090,h/1380);
 const x=side?Math.max(w*.545,w-670*size):w/2;
 pickerArea={x,y:h/2,scale:size,w,h};
 $('finishCaption').style.left=(x-153*size)+'px';
 $('finishCaption').style.top=(s.top+h/2+656*size+Math.min(38,Math.max(16,h*.048)))+'px'
}
