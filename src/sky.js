// 渐变 02。低分辨率色场随琴平移，入场和演奏共用同一条时间轴。
const paintSky=(()=>{
 const canvas=document.getElementById('sky'),{width:w,height:h}=canvas;
 const ctx=canvas.getContext('2d',{alpha:false}),a=ctx.createImageData(w,h);
 const still=matchMedia('(prefers-reduced-motion:reduce)');
 const start=performance.now();
 let previous=-Infinity,lastPan=-1;
 return function paint(now,mode=0){
 if(lastPan===mode&&(still.matches||now-previous<32))return;
 previous=now;lastPan=mode;
 const {sin,cos,exp}=Math,p=((still.matches?0:(now-start)/9200)+.6)*2*Math.PI;
 const sq=x=>x*x;
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w+.19*mode,y=j/h;
  const flow=sin(5*x+3.5*y+p)+.45*cos(9*y-3*x-p);
  const u=x+.079*flow+.028*sin(9*x+6*y-p+flow)+.084*sin(p-3.1*y+.18*flow);
  const v=y+.108*cos(4.7*x-3.5*y-p)+.037*sin(7*x+5*y+p+flow)+.049*cos(p+3*x);
  const air=.5+.5*sin(6*u+2.3*v+.8*flow-p);
  const tint=.5+.5*cos(4.7*v-3.9*u+p);
  let r=65+28*air,gc=167+24*tint,b=255;
  const mix=(f,R,G,B)=>{r+=(R-r)*f;gc+=(G-gc)*f;b+=(B-b)*f};
  // 斜向铺开的天光穿过画面边缘，不围绕中心作径向衰减。
  mix(.81*exp(-sq((u+.50*v-.24)/.265)),185,248,255);
  mix(.62*exp(-sq((u-.32*v-.843)/.325)),165,223,255);
  mix(.53*exp(-sq((u-.67*v-.78)/.161)),251,251,255);
  mix(.44*exp(-sq((u+.38*v-.49)/.12)-sq((v+.05)/.4)),238,255,255);
  mix(.58*exp(-sq((v-.30*u-.262)/.31)),39,146+19*air,254);
  mix(.60*exp(-sq((v+.32*u-.97)/.25)),175,243,255);
  mix(.56*exp(-sq((u+.49*v-.55)/.228)-sq((v-.71)/.28)),185,224,255);
  mix(.71*exp(-sq((u+.31*v-1.095)/.147)-sq((v-.66)/.426)),232,254,255);
  const light=.5+.5*sin(8*u+7*v+flow-p);
  mix(.60*exp(-sq((x+.23*y-.57+.05*flow)/.51)-sq((y-.493)/.308)),30,155+9*air,254);
  mix(.60*exp(-sq((v-.68*u+.024)/.213)-sq((x-.03)/.32)),116,227,255);
  mix((.23+.68*light)*exp(-sq((u-.47*v+.081)/.156)),244,254,255);
  mix(.55*exp(-sq((u+.61*v-.325)/.181)),192,238,255);
  mix(.49*exp(-sq((u+.62*v-.697)/.146)-sq((y-.82)/.25)),165,252,255);
  mix(.88*exp(-sq((u+.34*v-.915+.118*sin(p+.7))/.188)-sq((v-.175)/.295)),255,249,252);
  mix(.45*exp(-sq((u+.57*v-1.345)/.181)),105,216,255);
  mix(.46*exp(-sq((u-.41*v+.148)/.158)-sq((v-.79)/.32)),232,248,255);
  // 天光只在两边穿过，保留弦后蓝色。
  const rim=1-exp(-sq((x-.51)/.244));
  const a1=x+.38*y-.145-.19*cos(p+1.7*y)+.041*flow;
  const a2=x-.23*y-.737-.165*sin(p-1.55*y)+.045*cos(p+y*6);
  mix(rim*.61*exp(-sq(a1/.158)-sq((y-.35-.22*sin(p))/.54)),247,255,255);
  mix(rim*.57*exp(-sq(a2/.168)-sq((y-.47+.21*cos(p))/.54)),239,253,255);
  mix(.36*exp(-sq((y+.026+.36*(v-y))/.23)),209,242,255);
  mix(.96*exp(-sq((y-1.046+.44*(v-y))/.29)),249,255,255);
  a.data[k++]=r;a.data[k++]=gc;a.data[k++]=b;a.data[k++]=255
 }
 ctx.putImageData(a,0,0)
 }
})();
paintSky(performance.now());
