function plant(g,p,t,id){
 // 顶端卷须随生长推进，已长出的部分留在原位。
 const start=p[0][2],end=p.at(-1)[2];
 if(t<start||t>end+.59)return;
 let j=0;
 while(j<p.length-1&&p[j+1][2]<t)j++;
 const k=Math.min(p.length-1,j+1),a=p[j],b=p[k];
 const f=clamp((t-a[2])/(b[2]-a[2]||1));
 const x=mix(a[0],b[0],f),y=mix(a[1],b[1],f),u=p[Math.max(0,j-3)];
 const angle=Math.atan2(y-u[1],x-u[0]);
 g.save();g.globalAlpha=S(t,start,start+.09)*(1-S(t,end+.02,end+.54));
 g.lineCap='round';g.lineJoin='round';
 const main=id<6,sz=main?5:2.3;
 let limit=Math.max(start,t-(id<2?.99:.61));
 const r=p.findIndex(pt=>pt[2]>=limit);
 const first=p[Math.max(0,r)];
 const dist=Math.hypot(first[0]-x,first[1]-y);
 if(dist>1&&r>=0){
  g.beginPath();g.moveTo(first[0],first[1]);
  for(let n=Math.max(1,r+1);n<=j;n++)g.lineTo(...p[n].slice(0,2));
  g.lineTo(x,y);
  for(const [w,colors] of [[sz,['#62966600','#749367','#b6db72']],[sz*.67,['#f7f7d900','#fff1c9','#edf780']],[sz*.19,['#fffffe00','#fffff9','#ffffff']]]){
   g.lineWidth=w;g.strokeStyle=gradient(g,first[0],first[1],x,y,colors);g.stroke()
  }
 }
 const strength=S(t,start,start+.2)*(1-S(t,end-.1,end+.36));
 if(id===1||id===0||id===2||id===3){
  const curl=id===1?1:id===3?1:-1,rr=(id===1?32:id===0?16:13)*strength;
  if(rr>.4){
   g.save();g.translate(x,y);g.rotate(angle);
   g.scale(1,-curl);g.beginPath();g.moveTo(0,0);
   let xx=0,yy=0;
   for(let n=0;n<=80;n++){
    const theta=n*.1,rad=rr*(1-n*.0106);
    xx+=Math.cos(theta)*rad*.1;yy+=Math.sin(theta)*rad*.1;g.lineTo(xx,yy)
   }
   g.lineWidth=sz*.9;g.strokeStyle='#97cd71';g.stroke();g.lineWidth=sz*.53;g.strokeStyle='#fff6ba';g.stroke();
   el(g,xx,yy,4*strength,4*strength,'#fff5bd');
   g.restore()
  }
 }
 if(id!==1&&id!==0&&main){
  leaflet(g,x,y,angle-.2,22*strength,8*strength,.4,1)
 }
 g.restore()
}
function filaments(g,t){
 // 原琴上方的两列蕨片围绕各自的叶柄张开。
 for(let id=0;id<=1;id++){
  const p=paths[id];
  for(let j=9;j<p.length-4;j+=4){
   const [x,y,time]=p[j],age=t-time-.38*(1-S(time,2.35,3.05));
   if(age<.06||age>.67||id===0&&y>351)continue;
   const tangent=Math.atan2(p[j+1][1]-p[j-1][1],p[j+1][0]-p[j-1][0]);
   const az=tangent-(id?0:PI);
   const h=(.5+.5*S(x,264,455))*(1-.7*S(x,570,932));
   for(const side of [1,-1]){
    const fill=S(age,.09,.42),fade=1-S(age,.27,.59);
    const a=az+side*(.33+fill*.49);
    const len=(side===1?70:78)*h*fill;
    leaflet(g,x,y,a,len,12*fill*h,1,.77*fade)
   }
  }
 }
}
function bloomAccent(g,t){
 for(const [x,y,r,start] of blossoms){
  const v=t-start;if(v<-.11||v>.37)continue;
  const q=S(v,-.1,.23);
  g.save();g.globalAlpha=.32*S(v,-.04,.06)*(1-S(v,.07,.23));
  const color=x===322||x===477||x===349||x===532?'#ff8295':'#fff3df';
  for(let n=0;n<5;n++){
   g.save();g.translate(x,y);g.rotate(2*n*PI/5-.21);
   g.scale(r*(.10+.92*q),r*(.2+.7*q));
   shape(g,'M0 0 Q-.58 -.71 -.14 -.92 C.61 -1.1 .58 -.26 0 0',gradient(g,0,0,0,-1,['#feae94',color,'#fffdfc']));
   g.restore()
  }
  g.restore()
 }
}
function strand(g,t,i){
 const v=t-birth[i];
 if(v<0||i===5||t>land[i]+.43)return;
 const span=land[i]-birth[i],x=X[i],h=neck[i],q=clamp(v/span),d=t-land[i];
 const bounce=d>0?Math.exp(-8*d)*Math.sin(d*18):0;
 const L=(ends[i]-h)*(.35*q+.65*q*q*(3-2*q));
 const y=h+L+12*bounce;
 const dx=(1-Math.exp(-q*6))*Math.sin(q*4.7-i*.37+(d>0?d*9:0))*(5+3*sin(i*5))*Math.exp(-4*Math.max(0,d));
 const size=(i>9?.149:i===0?.186:.17)*(.08+.92*S(q,.17,.98))*(1+.1*bounce);
 const x2=x+dx+(i===0?-9:i===1?4:0)*Math.sin(PI*q);
 g.save();g.globalAlpha=S(q,0,.11)*(1-S(d,.25,.41));
 const tipX=x2+(pins[i]-x)*(1-q);
 const linepath='M'+pins[i]+' '+h+' Q'+mix(pins[i],tipX,.59)+' '+((h+y)/2)+' '+tipX+' '+y;
 line(g,linepath,'#aa879a',2.35);line(g,linepath,'#fffdf7',1.5);
 bell(g,tipX,y,size,-dx*.014,t,d>0?exp(-4*d):0,q);
 if(d>-.09)gleam(g,x2,y+17,41,.55*S(d,-.09,.01)*(1-S(d,.05,.34)));
 g.restore()
}
// 只取第六根弦原来的花铃。铃外留一圈过渡，边缘颜色跟随该高度的天空。
function sixthBell(plane){
 const tile=surface(48,46);
 const ctx=tile.getContext('2d');
 const sample=plane.getContext('2d').getImageData(X[5]-24,ends[5]-1,48,46);
 for(let y=0;y<46;y++)for(let x=0;x<48;x++){
  const edge=Math.min(23.5-Math.abs(x-23.5),45-y,y+1);
  const side=6+y*1.24-Math.abs(x-23.5);
  sample.data[4*(y*48+x)+3]*=S(Math.min(edge,side),0,3.5)
 }
 ctx.putImageData(sample,0,0);return tile
}
// 等待下拉时，悬点、花心、提示和箭头共用画面中线。松手后再向第六根弦过渡。
const entryAxis=W/2;
function first(g,t,original){
 if(t>3.17)return;
 const u=t-release,drag=S(t,begin,begin+.76);
 const shift=S(u,0,.93),soft=exp(-4*Math.max(0,u)),sway=u>0?Math.sin(u*10.4)*soft*(1-S(t,2.56,2.82)):0;
 const x=entryAxis-16*shift+23*sway;
 const y=373+409*drag-80*shift-44*sway;
 const anchorY=mix(Math.min(-130,H/2-g.canvas.height/g.getTransform().d/2-8),366,S(t,1.29,1.85));
 const anchorX=entryAxis-16*S(t,1.29,1.9);
 const scale=1.225-.21*drag-.844*shift;
 const p='M'+anchorX+' '+anchorY+' Q'+(x-3*sway)+' '+((y+anchorY)*.5)+' '+x+' '+y;
 g.save();g.globalAlpha=1-S(t,2.94,3.12);
 const w=2.5+4*scale;
 line(g,p,'#ac8595',w);
 line(g,p,gradient(g,0,anchorY,0,y,['#fff3d6','#fff','#fff9de']),w*.78);
 if(u>0&&u<.31)gleam(g,anchorX,mix(y,anchorY,S(u,0,.3)),43,.83*sin(u*PI/.31));
 const energy=u>0?exp(-3*u):0;
 const tilt=-.22*sway;
 g.restore();
 // 先在收小过程中接入原铃，再停到原像素上。下层已完全稳定之后才让出覆盖。
 const match=S(t,2.405,2.81);
 if(match<1)bell(g,x,y,scale,tilt,t,energy,1-.72*drag+.7*shift,S(u,0,.24));
 if(match>0){
  g.save();g.translate(x,y);g.rotate(tilt);
  const z=scale/.171;
  const settle=S(t,2.60,2.81);
  g.scale(z,z*mix(.896,1,settle));g.globalAlpha=match*(1-S(t,3.11,3.17));
  g.drawImage(original,-24,-1);g.restore()
 }
 if(t<1.4){
  g.save();g.globalAlpha=1-S(t,1.03,1.29);
  g.fillStyle='#29345a';g.textAlign='center';g.font='500 39px Inter,"PingFang SC","Microsoft YaHei",sans-serif';
  // 按首尾字的可见轮廓居中，消除不同字体两侧留白的差异。
  const labelX=entryAxis+(g.measureText('向').actualBoundingBoxLeft-g.measureText('拉').actualBoundingBoxRight)/2;
  for(let k=0;k<3;k++)g.fillText('向下拉'[k],labelX+(k-1)*45,1031);
  const a=1081-6*cos(t*6);
  line(g,'M'+(entryAxis-15)+' '+a+' l15 12 15 -12','#29345a',3.4);g.restore()
 }
}
function tuft(g,t){
 const a=S(t,1.46,1.84),fade=(1-S(t,2.39,2.84));
 if(a<=0||fade<=0)return;
 const x=545,y=368;
 leaflet(g,x,y,-1.6-.98*a+.15*sin(t*6),71*a,30*a,.7,fade);
 leaflet(g,x,y,-1.5+.6*a+.1*sin(t*6),84*a,31*a,.7,fade);
 gleam(g,x,y,34,S(t,1.49,1.91)*fade*.65)
}
function alignFrame(g,t){
  paintSky(performance.now());
  // 初见仍与第099版同大。松手回弹时对齐演奏页的弦心，此后不移动镜头。
  const w=g.canvas.width,h=g.canvas.height,s=Math.min(h/1470,w/1033.59375);
  const settle=S(t,release,2.81),z=settle?mix(s,dpr*scale,settle):s;
  const left=w/2-entryAxis*s;
  const top=h/2-701*s;
  g.resetTransform();g.clearRect(0,0,w,h);
  g.setTransform(z,0,0,z,settle?mix(left,dpr*ox,settle):left,settle?mix(top,dpr*(stage.offsetTop+oy),settle):top);
  g.lineCap='round';g.lineJoin='round';g.imageSmoothingQuality='high';
}
function mainAnimation(g,art,plane){
 const original=sixthBell(plane);
 const bins=field(art),src=art.data;
 const r=plane.getContext('2d'),render=r.createImageData(W,H);
 let prev=-1;
 render.data.set(src);
 for(let j=3;j<src.length;j+=4)render.data[j]=0;
 r.putImageData(render,0,0);
 
 return function frame(t){
  const end=Math.min(709,Math.floor(t*100)),dest=render.data;
  for(let q=Math.max(prev-18,0);q<=end;q++){
   const a=S(t,q*.01,q*.01+.164);
   for(const i of bins[q]){
    const j=i*4+3;dest[j]=src[j]*a;
   }
  }
  if(end>=190&&prev<662)r.putImageData(render,0,0);
  prev=end;
  alignFrame(g,t);
  g.drawImage(plane,0,0);
  if(t<6.55){
   paths.forEach((p,i)=>plant(g,p,t,i));
   shoots.forEach((p,i)=>plant(g,p,t,6+i));
   filaments(g,t);bloomAccent(g,t);
   for(let i=0;i<14;i++)strand(g,t,i)
  }
  first(g,t,original);tuft(g,t)
 }
}

