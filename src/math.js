function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function gleam(x,y,r){
 halo(x,y,r*2.7,'#ffedaca8');
 g.save();g.translate(x,y);g.scale(r*.78,r);g.beginPath();g.moveTo(0,-1);
 for(let k=0;k<4;k++){
   g.quadraticCurveTo(0,0,1,0);g.rotate(PI*.5)
 }
 fill('#fffeeb');g.restore()
}
