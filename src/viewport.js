let width,height,dpr,scale=1,ox=0,oy=0,magnify=false,lens=0,hover=-1,lastAnim=0;
const flowers=anchors.map((a,i)=>({x:a,y:rests[i],dx:0,dy:0,bend:0,o:0,last:-10,fx:0,fy:0}));
let spread=zeros(),remember=zeros(),display=zeros(),ring=[],heldPoint=null,focus=-1;
const interp=(a,b,t)=>a+(b-a)*t;
function resize(){
 width=stage.clientWidth;height=stage.clientHeight;dpr=Math.min(2.6,devicePixelRatio||1);
 canvas.width=Math.round(dpr*width);canvas.height=Math.round(dpr*height);
}
function path(color,w,fn){g.beginPath();fn();g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function fill(c){g.fillStyle=c;g.fill()}
function grad(x,y,u,v,...colors){
 const a=g.createLinearGradient(x,y,u,v);
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a;
}
function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);fill(c)}
function halo(x,y,r,c){
 const light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,c);light.addColorStop(1,c.slice(0,7)+'00');
 g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);
}
