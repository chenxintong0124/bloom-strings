// 浏览器只读原画。演奏途中的花瓣从五张核对稿取样，按花萼位置接到枝干。
const cuttings={
 rose:[3,234,1214,220,1172,89,'M143 1165 Q150 1112 198 1109 Q223 1096 252 1111 Q286 1094 302 1124 L299 1155 L319 1170 L304 1184 L285 1198 L292 1214 Q271 1222 247 1210 Q225 1290 185 1252 L184 1233 Q115 1242 131 1200Z'],
 magnolia:[3,704,1197,714,1165,82,'M612 1176 Q609 1153 665 1158 Q618 1102 658 1112 L688 1126 Q706 1089 742 1102 Q756 1114 756 1144 Q781 1125 801 1135 Q798 1175 752 1192 Q770 1231 744 1255 Q689 1245 689 1199 Q643 1198 612 1176Z'],
 star:[1,242,141,236,111,96,'M99 1H357L346 99L301 132Q355 150 336 204L329 205Q345 174 282 169L244 147Q177 156 157 188L162 156L187 117L98 102Z'],
 blush:[1,402,146,411,118,34,'M370 82H455V135L422 149L397 148L376 135Z'],
 cup:[1,950,313,947,292,29,'M911 263H982L975 299L953 319L939 312L908 299Z'],
 lily:[1,171,688,144,674,37,'M90 626H167L164 660L178 690L155 692L138 722H90Z'],
 peach:[1,809,793,852,756,56,'M807 783L810 758Q800 723 819 714Q830 680 864 706Q912 700 892 746Q925 755 899 777L882 790Q909 840 830 795L804 797Z'],
 pearl:[1,922,706,938,688,58,'M857 709Q880 675 914 680L904 625L1004 637L1008 749L957 750L931 715L920 710L903 713L891 701Z'],
 hook:[2,908,369,937,341,86,'M832 333Q856 292 910 302L857 252L934 243L1042 278L1041 463L983 456Q984 412 934 383Q930 402 879 433L886 393L901 359L878 338Z'],
 pink:[2,832,405,850,375,36,'M804 386Q800 366 824 361Q814 334 851 346Q889 328 884 367Q900 402 877 400Q848 429 836 402Q813 408 804 386Z'],
 flare:[3,236,201,227,140,132,'M75 16H425V166L416 189L391 211Q396 154 341 181L321 215L308 211L296 172L268 196L234 204L210 185L172 181L140 196L107 215L76 211Z'],
 fan:[3,194,939,120,901,80,'M26 780L145 779L190 810L218 849L213 889L188 916L202 943L192 950L167 948L137 986L106 1014L40 996Z'],
 silver:[3,730,841,871,785,121,'M725 848L712 801L739 794L741 746L794 686L796 651L842 626L867 628L860 652L920 642L1064 660L1070 958L742 948Q833 890 785 841L751 840L732 855L717 839Z'],
 chime:[3,546,224,546,266,45,'M488 260L511 241L538 225L537 212H552L555 228Q595 233 610 254L606 269Q588 264 570 255L575 277L562 282L567 310L554 319L553 341H544L544 317L522 315L528 289L524 267Q489 297 496 262Z'],
 spire:[3,891,327,904,304,83,'M803 229L976 202L1013 268L961 303L1012 341L991 380L951 344L917 392L894 339L867 331L818 338L854 291L862 279Z'],
 drops:[3,138,357,112,492,65,'M38 398L88 383L137 349L151 354L171 373L192 388L194 414L154 416L197 455L213 490L177 480L170 609L159 716L55 716L25 465Z'],
 arch:[4,749,844,881,754,131,'M746 849 Q751 821 768 791 C741 749 785 666 835 677 Q869 610 920 615 Q967 627 932 683 L986 663 L1056 684 L1060 803 L995 870 L905 912 Q875 890 857 841 Q828 779 746 849Z'],
 wave:[4,235,277,189,180,137,'M11 28H404L457 159L435 228 Q400 211 371 205 L356 202 Q311 205 283 230 Q260 256 258 277 Q156 254 106 288 L71 276 L12 265Z'],
 cascade:[4,687,952,702,1041,88,'M605 1054L634 1025L623 1020L645 990L671 966L679 939H697L697 955L741 965L810 988L838 1087L741 1143L665 1130L645 1112L665 1103L641 1094L643 1080L611 1075Z'],
 plume:[4,866,383,939,329,94,'M801 262L948 222H1121L1109 445L1034 393L988 382L945 368L913 364L863 389L849 370L862 343Z']
};
const buds={};
function prepare(){
 const sheet=surface(W,H),s=sheet.getContext('2d',{willReadFrequently:true});
 for(const [idx,img] of arts.entries()){
  s.drawImage(img,0,0);
  const pixels=s.getImageData(4,0,1,H).data;
  if(!idx){
   // 入场和演奏使用相同的透明琴身，天空只由页面的竖直渐变提供。
   const frame=s.getImageData(0,0,W,H),p=frame.data;
   for(let y=0;y<H;y++){
    const j=y*4;
    for(let i=y*W*4;i<(y+1)*W*4;i+=4){
     const diff=(p[i]-pixels[j])**2+(p[i+1]-pixels[j+1])**2+(p[i+2]-pixels[j+2])**2;
     const alpha=smooth((Math.sqrt(diff)-13)/27);
     if(alpha>0&&alpha<1)for(let k=0;k<3;k++)p[i+k]=pixels[j+k]+(p[i+k]-pixels[j+k])/Math.max(.5,alpha);
     p[i+3]=255*alpha
    }
   }
   harpArt.getContext('2d').putImageData(frame,0,0);continue
  }
  for(const [name,[source,ax,ay,x,y,r,d]] of Object.entries(cuttings)){
   if(source!==idx)continue;
   s.clearRect(0,0,W,H);s.save();s.clip(new Path2D(d));s.drawImage(img,0,0);s.restore();
   const left=Math.max(0,x-2*r-12),top=Math.max(0,y-3*r-32);
   const frame=s.getImageData(left,top,4*r+24,6*r+64),p=frame.data;
   for(let k=0;k<p.length;k+=4){
    if(!p[k+3])continue;
    if(p[k]<123&&p[k+2]>207&&p[k+1]>158&&p[k+2]-p[k]>97&&['chime','pearl','peach','drops'].includes(name)){p[k+3]=0;continue}
    const j=(top+Math.floor(k/(4*frame.width)))*4;
    const diff=(p[k]-pixels[j])**2+(p[k+1]-pixels[j+1])**2+(p[k+2]-pixels[j+2])**2;
    p[k+3]*=clamp((diff-85)/470)
   }
   const sprite=surface(frame.width,frame.height);
   sprite.getContext('2d').putImageData(frame,0,0);
   buds[name]={sprite,dx:left-ax,dy:top-ay,x:x-ax,y:y-ay,r}
  }
 }
 // 复用第054版的透明花苞、陪叶。以萼或叶柄为原点。
 const roots=[[52,381],[442,379],[858,382],[49,784],[443,785],[855,785],[41,1188],[444,1187],[844,1190]];
 const heads=[[163,263],[389,256],[777,217],[1116,260],[164,529],[549,562],[774,536],[1014,582],[274,895],[340,854],[661,883],[1106,648],[286,1084],[472,1091],[661,1206],[1100,1130]];
 const names=['flax','ivory','periwinkle','sakura','jade','shell','cream','closed','ripple','steel','silk','lantern','fold','orchid','surf','iris'];
 for(const [set,origins] of [roots,heads].entries()){
  const n=set?4:3,unit=parts[set].width/n;
  origins.forEach(([x,y],j)=>{
   const l=j%n*unit,t=Math.floor(j/n)*unit,sprite=surface(Math.round(unit),Math.round(unit));
   sprite.getContext('2d').drawImage(parts[set],l,t,unit,unit,0,0,sprite.width,sprite.height);
   buds[set?names[j]:'leaf'+j]={sprite,dx:l-x,dy:t-y,x:l+unit/2-x,y:t+unit/2-y,r:set?126:216}
  })
 }
}
