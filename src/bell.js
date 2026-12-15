// 独立绘制的花萼、花瓣、花丝。局部坐标原点在悬点，花铃在重力下回正。
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const {sin,cos,exp,sqrt,PI}=Math;
function S(t,a,b){let k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
function gradient(g,x,y,X,Y,colors){
 const a=g.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a
}
function shape(g,d,color,edge,w=1){
 const p=new Path2D(d);g.fillStyle=color;g.fill(p);
 if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}
}
function line(g,d,color,w){
 g.lineWidth=w;g.strokeStyle=color;g.stroke(new Path2D(d))
}
function el(g,x,y,a,b,col){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);g.fill()
}
function gleam(g,x,y,r,alpha){
 if(alpha<=0||r<1)return;
 g.save();g.globalAlpha*=clamp(alpha);
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,'#fffce2');grad.addColorStop(.14,'#fff3bda8');grad.addColorStop(.53,'#fff6e138');grad.addColorStop(1,'#fff9da00');
 el(g,x,y,r,r,grad);g.restore()
}
function bell(g,x,y,size,angle,t,energy,petal,drift=1){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 const L=(...p)=>gradient(g,...p);
 // 花瓣的两个外翼分别绕萼展开，后层内瓣透光。
 shape(g,'M0 27 C-74 39 -121 136 -54 198 C-14 236 60 221 76 175 C100 98 38 34 0 27Z',L(0,49,0,220,['#c3205e','#ea5394','#f491b4','#ffc2d9','#fff3f2']),'#fff1ee',1.55);
 for(let k=-2;k<=2;k++){
  const dx=18*k;
  line(g,'M0 72 Q'+dx+' 135 '+dx*1.36+' '+(212-k*k*4),'#fff8f632',1.4)
 }
 for(const s of [-1,1]){
  g.save();g.scale(s,1);g.translate(0,28);
  g.rotate(.04+.18*(1-petal)+.024*sin(t*3.5+1.1*s*drift)+energy*.062*sin(t*14+.5*s));
  shape(g,'M0 3 C43 31 112 66 121 125 C129 167 99 190 61 169 C21 147 10 67 0 3Z',L(26,20,85,184,['#cf276c','#ff6ea8','#ff9bc3','#ffc9df','#fff5f6']),'#fff3ed',1.7);
  shape(g,'M7 24 C23 86 31 145 83 173 C39 166 17 126 7 24Z',L(21,20,78,183,['#b3346842','#ffa2bda1','#fffefaab']));
  for(let j=0;j<7;j++)line(g,'M12 22 Q'+(37+10*j)+' '+(108-6*j)+' '+(50+10*j)+' '+(156+16*sin(j*.43)),'#fff7f53c',.85);
  g.restore()
 }
 // 三条金色花丝独立摆动，花药比花冠晚一点回摆。
 if(size>.06)for(const k of [-1,1,0]){
  const dx=32*k+7*energy*sin(11*t+.49*k)+1.8*drift*sin(t*2.8), h=k?140:164;
  line(g,'M'+(10*k)+' 62 Q'+(k*17+dx*.33)+' 115 '+dx+' '+h,L(0,68,0,154,['#df8852','#fff0a7','#fff5d5']),3.3);
  el(g,dx,h,7.6,8.4,L(dx-4,h-6,dx+5,h+7,['#fff8ca','#ffdb79','#db7a44']));
  el(g,dx-2,h-3,2.7,2.3,'#fffee7')
 }
 for(const s of [-1,1]){
  g.save();g.scale(s,1);g.translate(0,25);
  g.rotate(.03*sin(t*2.9+s*drift)+.035*energy*sin(t*17+s));
  shape(g,'M2 4 C31 34 91 41 114 110 C90 85 51 107 16 75 C4 64 -2 29 2 4Z',L(22,19,57,113,['#cf175b','#fa5192','#ff8fbf','#ffd6ed','#fffbe9']),'#fff5f5',1.7);
  for(let j=0;j<5;j++)line(g,'M8 19 Q'+(24+6*j)+' '+(64-6*j)+' '+(40+j*15)+' '+(87+j*2),'#fff6ef6e',1);
  g.restore()
 }
 const metal=L(-40,24,43,45,['#5f6d81','#e4ecf7','#fffaf5','#92858e','#61778a','#fff','#8c9dae']);
 shape(g,'M-8 20 C-14 43 -29 46 -52 64 C-34 70 -13 60 0 54 C16 61 40 69 52 64 Q18 41 8 20Z',metal,'#fff6eb',1);
 shape(g,'M-5 19 Q-6 34 -24 56 C-19 69 20 69 24 56 Q8 36 5 19Z',L(-26,51,24,59,['#998e98','#d5e4ed','#fff','#fffbf1','#a28a99']),'#fff9ef',1.3);
 shape(g,'M0 0 C-6 7 -18 20 -6 26 Q0 29 7 25 C18 19 4 5 0 0Z',L(-9,20,10,15,['#9a8797','#fff','#e5f1f8','#a96979']),'#fffcf0',1.2);
 line(g,'M-8 28 Q-2 31 9 28','#ac705e',2);line(g,'M-7 29 L8 29','#fff5e7',1.2);
 if(energy>.03)gleam(g,0,124,84,.47*energy);
 g.restore()
}
// 细枝上的嫩叶，先抽出中脉，再舒展两侧。
function leaflet(g,x,y,theta,len,wide,fold,alpha){
 if(len<.2||alpha<=0)return;
 g.save();g.globalAlpha*=clamp(alpha);g.translate(x,y);g.rotate(theta);g.scale(len/100,wide/29);
 const color=gradient(g,0,-22,0,28,['#ffffeb','#dcf8a9','#8bdfa8','#5fcbb3','#caf6ea']);
 shape(g,'M0 0 Q20 -40 100 -9 Q41 32 0 0Z',color,'#fdffdd',1.4);
 line(g,'M0 0 Q52 -14 99 -9','#fffcd5',1.4+fold);
 g.restore()
}

