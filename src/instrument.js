// 同一把琴一直在场。原稿中的十四个铃心及弦首固定。
const W=1122,H=1402,arts=[0,1,2,3,4].map(i=>$('art'+i)),parts=[$('parts0'),$('parts1')];
const anchors=[365,400,439,470,506,545,582,610,644,678,707,738,773,810];
const rests=[850,785,691,539,620,728,760,705,662,618,577,605,565,535];
const bridge=[274,291,319,350,377,412,438,468,489,506,516,510,486,455];
const steps=[53,48,43,34,33,32,30,28,26,22,17,18,16,14];
const bellRadius=[24,23,26,22,28,20,24,21,24,23,23,21,22,22];
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const plate=surface(W,H),harpArt=surface(W,H),rack=plate.getContext('2d');

let playingSince=0,pan=0,panFrom=0,panStart=0;
function view(t){
 lens=interp(lens,magnify?1:0,calm?1:.19);
 if(Math.abs(lens-Number(magnify))<.002)lens=Number(magnify);
 scale=interp(Math.min(width/1090,height/1380),Math.min(width/514,height/655),lens);
 // 按枝叶与花铃的视觉重心校正；窄屏和放大状态保留两侧空间。
 const shift=clamp((width/scale-1122)/280)*70;
 ox=width/2-scale*interp(561-shift,574,lens);
 const center=height/2-scale*interp(685,627,lens);
 const progress=calm?1:smooth((t-panStart)/.56);
 pan=interp(panFrom,Number(picking),progress);
 oy=center+(calm?0:sin((t-playingSince)*1.28)*1.25);
 if(pan&&pickerArea){
  const a=pickerArea;
  const zoom=interp(a.scale,a.scale*1.75,lens);
  scale=interp(scale,zoom,pan);
  ox=interp(ox,a.x-zoom*interp(561,574,lens),pan);
  oy=interp(oy,a.y-zoom*interp(685,627,lens),pan)
 }
}
function locate(q){
 let best=Math.max(24,15/scale),index=-1;
 for(const [k,f] of flowers.entries()){
  const d=Math.hypot(f.fx-q.x,(f.fy-q.y)*.86);
  if(d<best){best=d;index=k}
 }
 if(index>=0)return index;
 best=Math.max(14,6/scale);
 for(const [k,f] of flowers.entries()){
  const d=Math.abs(f.fx-q.x);
  if(q.y>bridge[k]+5&&q.y<f.fy&&d<best){best=d;index=k}
 }
 return index
}
function bell(i,t,now){
 const f=flowers[i],x=anchors[i],y=rests[i],r=bellRadius[i];
 let strength=0,sway=0,miss=0;
 for(const e of ring){
  if(e.i!==i)continue;
  const a=now-e.start;if(a<0)continue;
  miss=e.missed?clamp(1-a/.52):0;
  const end=endTime(e),hold=Math.min(e.d??end,end*.78);
  strength=Math.max(strength,clamp(a/.031)*clamp(1-(a-hold)/(end-hold))*(.54+.55*e.v));
  sway+=sin(a*14)*Math.exp(-a*3.7)*(6+12*e.v)*e.dir
 }
 const drag=heldPoint?.i===i;
 f.o=interp(f.o,Math.max(strength,drag?.75:hover===i?.24:0),.56);
 f.fx=f.x=x+(calm?0:clamp(sway,-10,10));
 const dest=drag?heldPoint.y:y-display[i]*steps[i];
 f.y=calm?dest:interp(f.y,dest,drag?.65:.32);
 if(Math.abs(f.y-dest)<.08)f.y=dest;
 f.fy=f.y;
 const dy=f.y-y,dx=f.x-x;
 if(Math.abs(dy)+Math.abs(dx)>.35){
  const cut=y-r+1;
  g.save();
  g.beginPath();g.ellipse(x,y,r,r*.91,0,0,TAU);g.clip();
  g.clearRect(x-r-1,y-r-1,r*2+2,r*2+2);
  g.restore();
  if(dy<0)g.clearRect(x-4,cut+dy,8,2-dy);
  const top=cut+Math.min(0,dy)-2,mid=bridge[i]+(top-bridge[i])*.46;
  if(Math.abs(dx)>.45){
   path('rgba(255,246,208,.84)',1.4,()=>{g.moveTo(x,bridge[i]);g.quadraticCurveTo(x+dx,mid,x,top)})
  }
  for(const [tint,w] of [['#ae878e',2.2],['#fffbea',1.25]]){
   path(tint,w,()=>{g.moveTo(x,top);g.lineTo(f.x,f.y-r*.65)})
  }
  g.save();g.beginPath();g.ellipse(f.x,f.y,r,r*.9,0,0,TAU);g.clip();
  g.drawImage(harpArt,x-r,y-r,2*r,2*r,f.x-r,f.y-r,2*r,2*r);
  g.restore()
 }
 if(f.o>.02){
  const light=(miss?'#ff91b0':'#ffefa2')+Math.round(165*f.o).toString(16).padStart(2,'0');
  halo(f.fx,f.y,r*2.2,light);
  gleam(f.fx+r*.53,f.y-r*.6,7*f.o)
 }
 if(miss){
  g.save();g.globalAlpha=miss;
  path('#e85982',1.8/scale,()=>g.arc(f.fx,f.fy,r+(calm?3:3+7*(1-miss))/scale,0,TAU));
  g.restore()
 }
 if(display[i]!==0)gleam(f.x,f.y-r,5)
}
function bellLens(f,t,target=false){
 const radius=(target?22:Math.max(15,Math.min(32,39*scale)))/scale;
 const inner=radius*.754;
 g.save();g.translate(f.fx,f.fy);
 if(!calm)g.rotate(t*1.55);
 dot(0,0,inner,target?'#fff5c02a':'#d4ffff26');
 path(target?'#fffffffa':'#ffffffaa',(target?1.6:1)/scale,()=>g.arc(0,0,radius,0,TAU));
 const edge=grad(-inner,-inner*.5,inner,inner*.5,'#ffffff12','#ffffff27','#ffffff9c','#fff');
 path(edge,1.2/scale,()=>g.arc(0,0,inner,0,TAU));
 g.restore()
}
function cueOnFlower(t){
 if(hover>=0&&!picking&&!playing&&(!follow||hover!==nextKey()))bellLens(flowers[hover],t);
 if(follow){cueFollow(t);return}
 if(!playing?.shown){
  return
 }
 const f=flowers[playing.series[playing.shown-1].i],x=f.fx,y=f.fy;
 const r=Math.max(22,7/scale)+(calm?0:cos(t*4.8));
 halo(x,y,r*1.7,'#fff1a688');
 path('#fffdf2',1/scale,()=>g.arc(x,y,r,0,TAU));
 gleam(x+.7*r,y-.7*r,3.3/scale)
}
function draw(now){
 const active=pan!==Number(picking)||playing||hands.size||follow||ring.length||lens!==Number(magnify)||dirty||flowers.some((f,i)=>Math.abs(f.o-(hover===i?.24:0))>.01||Math.abs(f.y-rests[i]+display[i]*steps[i])>.1);
 if(now-lastAnim<(active?14:38)){requestAnimationFrame(draw);return}
 lastAnim=now;tick();
 const t=now/1000,c=clock();
 view(t);paintSky(now,pan);
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,width,height);
 const clip=picking&&pickerArea&&lens>0;
 if(clip){
  const {w,h}=pickerArea;
  g.save();g.beginPath();g.rect(0,0,w,h);g.clip()
 }
 g.translate(ox,oy);g.scale(scale,scale);g.lineCap='round';g.imageSmoothingQuality='high';
 ring=ring.filter(e=>c-e.start<4);
 drawGrowth(t,c);
 if(!picking||browsing){
  for(let i=0;i<14;i++)bell(i,t,c);
  cueOnFlower(t);showMarker()
 }else $('marker').hidden=true;
 if(clip)g.restore();
 requestAnimationFrame(draw)
}
