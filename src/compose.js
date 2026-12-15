// 一直用原琴的坐标。每行是花枝根部、成熟花萼的落点、四个侧芽。坐标向琴外展开。
const stems=[
 ['琴顶',325,162,429,116, [463,122],[374,87],[482,177],[505,90]],
 ['左下',283,893,222,941, [173,796],[233,840],[97,818],[112,953]],
 ['左肩',273,268,233,156, [183,242],[302,179],[248,315],[106,282]],
 ['右上',923,335,887,293, [818,351],[964,345],[805,263],[948,217]],
 ['右斜枝',733,829,755,810, [826,726],[783,867],[795,670],[905,920]],
 ['右下',591,966,653,995, [607,1065],[702,1044],[567,972],[711,970]],
 ['琴颈',510,191,595,170, [528,141],[619,128],[577,91],[664,232]],
 ['琴底左侧',328,1212,211,1214, [163,1176],[202,1232],[132,1232],[150,1112]],
 ['左侧',265,697,200,699, [212,608],[164,713],[201,743],[145,629]],
 ['琴底右侧',544,1224,690,1206, [665,1162],[643,1252],[768,1245],[760,1171]],
 ['左下',281,1052,187,1054, [227,1005],[157,1087],[224,1095],[122,1051]],
 ['琴颈',686,439,733,354, [666,367],[742,389],[776,294],[689,322]],
 ['琴钩',969,379,1014,469, [980,444],[1024,401],[1044,505],[1000,535]],
 ['右侧',891,603,916,574, [970,610],[914,516],[850,646],[1008,642]],
 ['左侧',264,394,136,345, [178,418],[150,334],[91,333],[192,386]],
 ['右斜枝下方',665,901,740,942, [790,945],[756,903],[868,963],[801,1083]]
];
const areas=stems.map(row=>row[0]);
// 每个花位需要不同花铃的组合。一组内同一个音只能提供一瓣。完成后消耗这组花瓣，另起一组。
// 次序决定花冠的偏转与侧花的种类。第一列为花铃序号（从 1 开始），其后是小花和逐层打开的花冠。
// 每层记录需要几组、花型、成熟半径和偏转角。每一层由本枝累积触发。
const recipes=[
 [[1,3,5],'blush',[5,'sakura',46,.16],[26,'shell',52,.07]],
 [[2,6,8,10],'shell',[3,'fan',78,-.03],[14,'fold',110,.12]],
 [[1,2,3],'jade',[2,'star',93,0],[8,'flare',121,-.04],[31,'wave',145,-.01]],
 [[1,5,4],'cup',[3,'hook',88,-.03],[10,'spire',90,.09],[28,'plume',84,.05]],
 [[3,6,5],'ivory',[3,'peach',69,.01],[10,'silver',115,.02],[32,'arch',139,.04]],
 [[4,6,8,11],'pink',[4,'jade',56,.15],[12,'orchid',77,.56]],
 [[2,4,8,14],'cup',[3,'chime',49,-.06],[11,'lantern',77,.03]],
 [[2,8,10],'jade',[4,'rose',91,.06],[20,'iris',103,-.35]],
 [[1,5,9],'blush',[3,'lily',47,.12],[20,'surf',73,-2.04]],
 [[2,6,10,13],'blush',[3,'magnolia',77,.03],[11,'sakura',89,.56]],
 [[3,8,11],'flax',[5,'shell',49,.01],[21,'sakura',64,-.37]],
 [[2,7,12],'sakura',[2,'pink',52,.02],[16,'jade',68,.09]],
 [[4,13,14],'ivory',[4,'chime',34,-.31],[21,'lantern',53,-.19]],
 [[2,6,14],'cream',[5,'pearl',49,.12],[26,'silk',71,-.07]],
 [[2,4,10,14],'shell',[3,'drops',61,.03]],
 [[1,9,5,6,7,8],'ivory',[3,'chime',58,-.06],[12,'cascade',86,-.04]]
];
const recipeBits=recipes.map(([keys])=>keys.reduce((bits,k)=>bits|(1<<(k-1)),0));
const reacts=Array.from({length:14},(_,i)=>recipeBits.flatMap((mask,k)=>mask&(1<<i)?[k]:[]));
const sideFlowers=['sakura','cream','flax','ivory','shell','blush','jade','periwinkle'];
let branches=[],indicated=null,lastTrigger=null,overBloom=null,changeText='',hits=[],dirty=true;
function reduceNotes(notes){
 const beds=recipes.map(()=>({hits:0,groups:0,mask:0,order:0,signature:0,source:[],pending:[],mass:0,dyad:0,mark:null,last:-1,first:[],pairs:0,step:0}));
 let mark=null,action='',phrase=0;
 function feed(i,j,amount){
  const d=beds[i];
  d.last=j;
  for(const p of [1,6,14,31,53])if(d.mass<p&&d.mass+amount>=p)d.first.push(j);
  d.mass+=amount;
 }
 for(let j=0;j<notes.length;j++){
  const e=notes[j],i=e.i,prev=notes[j-1],d=beds[i];
  d.hits++;d.step=e.step||0;
  if(prev?.i===i&&d.groups<2)d.pairs++;
  if(prev&&e.t-prev.t<.05&&Math.abs(heightOf(e)-heightOf(prev))>=3)d.dyad++;
  feed(i,j,1);
  action=areas[i]+(d.mass<5?'花苞 '+d.mass+' / 5':d.mass===5?'开出小花':'花枝舒展');
  for(const k of reacts[i]){
   const bed=beds[k],bit=1<<i;
   if(bed.mask&bit)continue;
   bed.mask|=bit;bed.pending.push(j);
   bed.order=bed.order*17+i+1;
   if(bed.mask!==recipeBits[k])continue;
   bed.mask=0;bed.groups++;bed.source=bed.pending;bed.pending=[];
   if(bed.groups===1)bed.signature=bed.order;
   bed.order=0;
   feed(k,j,k>=14?3:1);
   // 右斜枝须等右下枝的 4、6、8、11 合满六组，再由本枝 3、6、5 合成。
   // 记住开花那一刻的枝龄，长时间只反复弹三个音也不会跳过卷瓣阶段。
   if(k===4&&!bed.silver&&bed.groups>=recipes[k][3][0]&&beds[5].groups>=6){
    bed.silver={groups:bed.groups,mass:bed.mass}
   }
   action=areas[k]+(bed.mass<5?'合出新苞':bed.mass-(k>=14?3:1)<5?'合出小花':'又凑齐一组')
  }
  // 一句中至少出现三种花铃，琴底才会响应。旋律收尾的方向决定哪一侧抽芽。
  phrase|=1<<i;
  if((j+1)%8===0){
   const rest=phrase&(phrase-1);
   if(rest&(rest-1))feed(i>=notes[j-7].i?9:7,j,1);
   phrase=0
  }
  if(atRest(notes,j)){d.mark={i,anchor:j};mark=d.mark}
 }
 return {beds,mark,action}
}
function crown(i,d){
 let level=0;
 const row=recipes[i];
 if(d.mass>=8)for(let k=2;k<row.length&&d.groups>=row[k][0];k++)level=k;
 if(i===4&&level>=3){
  if(!d.silver)return 2;
  if(d.groups-d.silver.groups<12)return 3
 }
 return level
}
function reshape(notes,live=false){
 if(picking&&!browsing){
  capturePreview();
  const id=previewId();
  notes=id==='trio'?demos.max:demos[id]||[];
  live=false
 }else shownPreview=null;
 const {beds,mark,action}=reduceNotes(notes);
 // 三首连弹的最后一音触发最大盛开，回听始终对应实际弹过的音。
 const peak=notes.findLastIndex(e=>e.peak);
 if(peak>=0){
  const full=reduceNotes(demos.max.concat(notes.slice(peak+1))).beds;
  for(const [i,d] of beds.entries()){
   const {source,last,mark,first}=d;
   Object.assign(d,full[i],{source:source.length?source:null,last:last<0?peak:last,mark,played:first})
  }
 }
 indicated=mark;changeText=action;
 for(const [i,d] of beds.entries()){
  d.level=crown(i,d);
  const before=branches[i];
  if(live&&d.level&&d.level>(before?.level||0)){
   changeText=areas[i]+(i===4&&d.level===3?'合出卷瓣花':'合出新花冠');
   if(lastTrigger)lastTrigger.i=i
  }
 }
 branches=beds;
 arrange(live&&!calm);
 dirty=true
}

