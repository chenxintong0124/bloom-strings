// 草稿沿用旧存储键。手动存档和清空前的自动存档独立保存，不随每次拨弦重写。
const versionsKey=key+'.versions';
let versions=[],browsing=false,previewRow=null;
const past=[],future=[];
function sameTake(row){
 if(row.tuning!==tuning||row.notes.length!==mine.length)return false;
 return row.notes.every((e,i)=>{
  const x=mine[i];
  return e.i===x.i&&e.t===x.t&&e.d===x.d&&e.v===x.v&&e.step===x.step&&e.tone===x.tone
 })
}
function readVersions(){
 try{
  const rows=JSON.parse(localStorage.getItem(versionsKey)||'[]');
  versions=rows.map(r=>({...r,notes:restoreNotes(r.notes,false)}));
  if(kept.length)versions.push({notes:kept,tuning:keptTuning,at:0});
  return true
 }catch{return false}
}
function loadVersions(){
 readVersions();
 for(const note of mine)past.push({note})
}
function archive(auto){
 if(!readVersions())return false;
 if(versions.some(sameTake))return true;
 const row={at:Date.now(),auto,tuning,notes:mine.map(noteData)};
 try{
  localStorage.setItem(versionsKey,JSON.stringify([row,...versions.filter(r=>r.at)].map(r=>({...r,notes:r.notes.map(noteData)}))));
  versions.unshift({...row,notes:restoreNotes(row.notes,false)});
  return true
 }catch{return false}
}
function snapshot(kind){return {kind,notes:mine.slice(),tuning}}
function editDone(text){
 take=mine;statusText=text;
 save();
 if(!stored)statusText='当前更改仅在本页有效，请检查浏览器存储空间';
 settle()
}
function applyTake(row){
 mine=row.notes.slice();tuning=row.tuning
}
function stepEdit(back){
 const from=back?past:future,to=back?future:past;
 if(!from.length)return;
 hush();
 const action=from.pop();
 let message;
 if(action.note){
  to.push(action);
  if(back)mine.pop();else mine.push(action.note);
  message=back?(mine.length?'已撤销 1 音，还剩 '+mine.length+' 音':'已撤销最后一音，点「重做」可恢复'):'已重做 1 音，共 '+mine.length+' 音'
 }else{
  to.push(snapshot(action.kind));
  const n=mine.length;
  applyTake(action);
  if(action.kind==='清空')message=back?'已撤销清空，恢复了 '+mine.length+' 音':'已清空 '+n+' 音，点「撤销」可整段恢复';
  else message=back?'已撤销恢复，'+(mine.length?'回到原来的 '+mine.length+' 音':'回到空琴'):'已恢复 '+mine.length+' 音，点「撤销」可回到恢复前'
 }
 editDone(message)
}
function versionDate(at){
 if(!at)return '旧版存档';
 const d=new Date(at),today=new Date(),yesterday=new Date();
 yesterday.setDate(today.getDate()-1);
 const pad=v=>String(v).padStart(2,'0');
 const day=d.toDateString()===today.toDateString()?'今天':d.toDateString()===yesterday.toDateString()?'昨天':d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate());
 return day+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
function openVersions(){
 hush();zoomTo(false);readVersions();previewRow=null;
 browsing=picking=true;
 const list=$('versionList');
 list.replaceChildren();
 for(const row of versions){
  const b=document.createElement('button');
  b.className='versionRow';b.setAttribute('aria-pressed','false');
  const picture=surface(100,126),ctx=picture.getContext('2d');
  picture.setAttribute('aria-hidden','true');
  reshape(row.notes);compose();
  ctx.imageSmoothingQuality='high';ctx.drawImage(plate,0,0,100,126);
  const name=document.createElement('span'),meta=document.createElement('small');
  meta.textContent=row.notes.length+' 音　·　'+(row.auto?'清空前自动保存':'手动保存');
  name.append(versionDate(row.at),meta);b.append(picture,name);
  if(sameTake(row)){
   const here=document.createElement('small');here.textContent='当前演奏';b.append(here)
  }
  b.insertAdjacentHTML('beforeend','<i><svg class="icon" aria-hidden="true"><use href="#iCheck"/></svg></i>');
  b.onclick=()=>{
   list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
   b.setAttribute('aria-pressed','true');previewRow=row;
   take=row.notes;settle()
  };
  list.append(b)
 }
 $('emptyVersions').hidden=!!versions.length;
 $('versionReturn').hidden=!!versions.length;
 $('restoreVersion').hidden=!versions.length;
 take=mine;settle();list.scrollTop=0;
 $('closeBook').focus({preventScroll:true})
}
function closeVersions(){
 browsing=picking=false;previewRow=null;take=mine;
 settle();$('load').focus({preventScroll:true})
}
function bindEdits(){
 $('undo').onclick=()=>stepEdit(true);
 $('redo').onclick=()=>stepEdit(false);
 $('keep').onclick=()=>{
  hush();
  statusText=archive(false)?'已保存 '+mine.length+' 音，可在「历史版本」查看':'保存失败，当前演奏仍保留，请重试';
  update()
 };
 $('load').onclick=openVersions;
 $('versionReturn').onclick=closeVersions;
 $('restoreVersion').onclick=()=>{
  if(!previewRow||sameTake(previewRow))return;
  past.push(snapshot('恢复'));future.length=0;
  applyTake(previewRow);
  browsing=picking=false;previewRow=null;
  editDone('已恢复 '+mine.length+' 音，点「撤销」可回到恢复前');
  $('undo').focus({preventScroll:true})
 };
 $('reset').onclick=()=>{
  hush();
  const n=mine.length;
  confirmAction('清空当前演奏？','花琴将回到初始状态。\n当前 '+n+' 音'+(versions.some(sameTake)?'已保存在「历史版本」中。':'会自动存入「历史版本」。'),'确认清空',()=>{
   if(!archive(true)){
    statusText='自动保存失败，未清空演奏';update();return
   }
   past.push(snapshot('清空'));future.length=0;mine=[];
   editDone('已清空 '+n+' 音，点「撤销」可整段恢复');
   $('undo').focus({preventScroll:true})
  })
 }
}
