function point(e){
 const b=stage.getBoundingClientRect();
 return {x:(e.clientX-b.left-ox)/scale,y:(e.clientY-b.top-oy)/scale}
}
