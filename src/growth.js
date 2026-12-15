// 从枝根在原琴上生长。所有演奏、拖进度、回放、取回都绘制同一份合成结果。
const petals=new Map();
let lastFrame=0,moving=false;

function fork(x,y,u,v,k,bow){
 return [interp(x,u,k)+2*k*(1-k)*(v-y)*bow,interp(y,v,k)-2*k*(1-k)*(u-x)*bow]
}
function addPart(i,k,root,x,y,name,r,angle,bow,anchor,live,marked=false){
 const id=i*10+k;
 const old=petals.get(id);
 const target={rx:root[0],ry:root[1],x,y,r,angle};
 const now=!live?{...target}:old?old.now:{...target,x:root[0],y:root[1],r:.1};
 let previous=old?.previous,fade=old?.fade??1;
 if(!live){fade=1;previous=null}
 else if(old&&old.name!==name){previous={name:old.name,r:old.now.r,angle:old.now.angle};fade=0}
 if(previous&&previous.name===name){previous=null;fade=1}
 petals.set(id,{i,k,id,name,now,target,previous,fade,anchor,bow,marked})
}
function arrange(live){
 if(!live)petals.clear();
 for(const [i,d] of branches.entries()){
  if(!d.mass)continue;
  const [label,rx,ry,tipX,tipY,...side]=stems[i];
  const recipe=recipes[i],mass=d.mass;
  const reach=.26+.48*clamp(mass/6)+.26*clamp(mass/62);
  const factor=i===0?.6+.4*reach:d.level?Math.max(.79,reach):reach;
  let x=interp(rx,tipX,factor),y=interp(ry,tipY,factor);
  const azimuth=Math.atan2(tipY-ry,tipX-rx);
  const lean=((d.signature%9)-4)*.016+.05*d.step;
  const bow=(i%2?-.19:.19);
  let name=mass<5?'closed':recipe[1],r=mass<5?14+mass*3:28+clamp((mass-5)/9)*8;
  let angle=name==='closed'?azimuth+.79:clamp(azimuth+1.57,-.46,.46)+lean;
  if(d.level){
   const [need,kind,full,turn]=recipe[d.level];
   // 早期小花仍按原有速度打开，等待邻枝成熟时保留全部侧芽。
   const next=i===4&&d.level===2?7:recipe[d.level+1]?.[0];
   const age=clamp((d.groups-need+.35)/(next-need||13));
   const flourish=.63+.25*Math.sqrt(age)+.12*clamp((mass-8)/42);
   name=kind;r=full*flourish;angle=turn+lean;
   // 同音反复与级进上行会长出不同的主次关系。
   if(i===2&&d.level===2&&d.pairs){name='jade';r*=.75}
   if(i===4&&d.level===2&&d.signature>=5*289){name='pearl';r*=.77}
   // 合成后从收拢状态展开，停手时保留当前开放度。
   if(name==='silver')r*=.55+.45*clamp((mass-d.silver.mass)/4);
   if(i===3&&d.level===2&&d.pairs)r*=1.25;
   if(i===2&&name==='flare')y+=41;
   if(i===2&&name==='wave'){y+=119;x-=6}
  }
  // 花冠成熟后继续抽出侧芽。相邻两音改变花萼朝向、花枝长度和开放度，松手后保留。
  if(mass<6){
   angle+=.05*(mass-3)
  }else{
   angle+=.032*sin(mass*.56);
   r+=1.75*sin(mass*.84)
  }
  addPart(i,0,[rx,ry],x,y,name,r,angle,bow,d.mark?.anchor??d.last,live,!!d.mark);
  for(let k=0;k<4;k++){
   const count=mass-[5,13,30,52][k];if(count<=0)break;
   const base=fork(rx,ry,x,y,[.54,.33,.76,.48][k],bow);
   const [a,b]=side[k],direction=Math.atan2(b-base[1],a-base[0]);
   const seed=d.first[k+1];
   const flower=sideFlowers[(i*3+k*5+seed)%sideFlowers.length];
   const unfold=.26+.54*clamp(count/6)+.2*clamp((count-6)/30);
   const bud=count<5;
   const size=bud?10+count*2.6:(20+[9,5,3,0][k]*clamp(count/12)+1.8*sin(count*.51+k));
   const turn=bud?direction+.79:clamp(Math.atan2(Math.cos(direction),-Math.sin(direction)),-.93,.93);
   const bend=3.2*sin(count*.69+k);
   addPart(i,k+1,base,interp(base[0],a,unfold)-bend*Math.sin(direction),
      interp(base[1],b,unfold)+bend*Math.cos(direction),bud?'closed':flower,size,turn+.1*sin(count*.73),k%2?.19:-.17,d.played?(d.played[k+1]??d.last):seed,live)
  }
  if(mass>68){
   const base=fork(rx,ry,x,y,.61,bow),count=mass-68;
   const t=azimuth+.8+.32*sin(count*.31);
   const l=29+clamp(count/29)*37+9*sin(count*.47);
   const s=(count-1)%12;
   addPart(i,5,base,base[0]+Math.cos(t)*l,base[1]+Math.sin(t)*l,s<4?'closed':sideFlowers[(Math.floor(count/12)+i)%8],12+(s<4?s*2:6+6*sin((s-4)*.4)),s<4?t+.79:lean+.4*sin(t),-.16,d.last,live)
  }
 }
 moving=live
}
function stamp(name,x,y,r,t,alpha=1){
 const p=buds[name],size=r/p.r;
 rack.save();rack.translate(x,y);rack.rotate(t);rack.scale(size,size);rack.globalAlpha=alpha;
 rack.drawImage(p.sprite,p.dx,p.dy);rack.restore();
 return [x+(p.x*cos(t)-p.y*sin(t))*size,y+(p.x*sin(t)+p.y*cos(t))*size]
}
function twig(p){
 const {rx,ry,x,y,r}=p.now;
 const w=p.k?2.35:2.75+clamp(r/60)*1.7;
 rack.beginPath();rack.moveTo(rx,ry);
 rack.quadraticCurveTo((rx+x)*.5+(y-ry)*p.bow,(ry+y)*.5-(x-rx)*p.bow,x,y);
 rack.strokeStyle='#87646a';rack.lineWidth=w;rack.stroke();
 const line=rack.createLinearGradient(rx,ry,x,y);
 line.addColorStop(0,'#e3aa8c');line.addColorStop(.38,'#fff3d9');line.addColorStop(1,'#89b87b');
 rack.strokeStyle=line;rack.lineWidth=w*.66;rack.stroke();
 if(p.k)return;
 const mass=branches[p.i].mass;
 const direction=Math.atan2(y-ry,x-rx);
 const base=fork(rx,ry,x,y,.39,p.bow);
 const length=Math.min(1,Math.hypot(x-rx,y-ry)/35);
 const leaf=[7,1,3,0,6,7,3,2,0,3,7,8,8,0,1,4][p.i];
 const a=direction+.785+(p.i%2?-.61:.56);
 stamp('leaf'+leaf,...base,(10+28*clamp(mass/10)+15*clamp(mass/65))*length,a+.08*sin(mass*.46));
 if(mass>10){
  const b=fork(rx,ry,x,y,.68,p.bow);
  stamp('leaf'+[3,7,5,2][p.i%4],...b,clamp((mass-10)/15)*40*length,direction+.785+(p.i%2?.67:-.64))
 }
}
function compose(){
 rack.clearRect(0,0,W,H);
 rack.drawImage(harpArt,0,0);
 hits=[];
 const parts=[...petals.values()].sort((a,b)=>b.k-a.k||a.i-b.i);
 for(const p of parts)twig(p);
 for(const p of parts){
  const {x,y,r,angle}=p.now;
  if(p.previous)stamp(p.previous.name,x,y,p.previous.r,p.previous.angle,1-p.fade);
  const [cx,cy]=stamp(p.name,x,y,r,angle,p.fade);
  hits.push({i:p.i,k:p.k,x:cx,y:cy,r,anchor:p.anchor,marked:p.marked,id:p.id,combo:!p.k&&!p.marked&&branches[p.i].level?branches[p.i].source:null})
 }
 dirty=false
}
function drawGrowth(t,now){
 const dt=clamp(t-lastFrame,.004,.07);lastFrame=t;
 if(moving){
  moving=false;
  for(const p of petals.values()){
   if(p.previous){
    p.fade=clamp(p.fade+dt*3.9);
    if(p.fade>=1)p.previous=null;else moving=true
   }
   for(const key of ['rx','ry','x','y','r','angle']){
    const v=p.target[key];
    if(p.now[key]===v)continue;
    const delta=v-p.now[key];
    if(Math.abs(delta)<(key==='angle'?.002:.08))p.now[key]=v;
    else{p.now[key]+=delta*(1-Math.exp(-dt*14));moving=true}
   }
  }
  dirty=true
 }
 if(dirty)compose();
 g.drawImage(plate,0,0);
 if(picking&&!browsing&&previousPreview&&previewUntil>t){
  g.save();g.globalAlpha=smooth((previewUntil-t)/.32);
  g.drawImage(previousPreview,0,0);g.restore()
 }
 const pulse=lastTrigger?clamp(1-(now-lastTrigger.time)/.6):0;
 for(const h of hits){
  const hover=overBloom?.id===h.id||playing?.spot?.id===h.id;
  const glow=lastTrigger?.i===h.i&&h.k===0?pulse:0;
  const mark=h.marked&&mode==='mine';
  if(hover||glow||mark){
   const r=Math.max(8/scale,h.r);
   halo(h.x,h.y,r*1.35,hover||mark?'#fff19e9c':'#ffefa1'+Math.round(134*glow).toString(16).padStart(2,'0'));
   gleam(h.x+.3*r,h.y-.43*r,(hover||mark?3.8:glow*5)/scale)
  }
 }
}
function atRest(notes,j){
 const e=notes[j],next=notes[j+1];
 if(!next||next.t-e.t-e.d<.8)return false;
 const gaps=[];
 for(let k=Math.max(1,j-3);k<=j;k++){
  const dt=notes[k].t-notes[k-1].t;
  if(dt>.07)gaps.push(dt)
 }
 gaps.sort((a,b)=>a-b);
 return !!gaps.length&&next.t-e.t>=1.65*gaps[Math.floor(gaps.length/2)]
}
function currentSpot(){
 if(!indicated&&take.length===1&&mode==='mine')return hits.find(h=>h.i===take[0].i);
 return hits.find(h=>h.marked&&h.anchor===indicated?.anchor)
}
function bloomAt(q){
 let best=null,dist=Infinity;
 for(const h of hits){
  const l=Math.hypot(q.x-h.x,q.y-h.y);
  if(l>Math.max(h.r*1.15,17/scale))continue;
  const value=l/(1+h.r*scale*.014)-(h.marked?2/scale:0);
  if(value<dist){dist=value;best=h}
 }
 return best
}
function showMarker(){
 const h=currentSpot(),el=$('marker');
 const visible=h&&!picking&&!playing&&!magnify&&lens<.15&&!hands.size&&mode==="mine"&&!follow;
 const fresh=el.hidden;
 el.hidden=!visible;
 if(!visible)return;
 const x=clamp(ox+scale*h.x,52,width-52),y=oy+scale*h.y;
 const top=y-(h.r*scale+7)<38?y+h.r*scale+43:y-h.r*scale-7;
 // 枝条随风摆动时，回听按钮保留稳定的落指位置。
 if(fresh||Math.abs(parseFloat(el.style.left)-x)>5)el.style.left=Math.round(x)+'px';
 if(fresh||Math.abs(parseFloat(el.style.top)-top)>5)el.style.top=Math.round(top)+'px'
}


