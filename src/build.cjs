// 直接使用随站点保存的原图和声音，重建第 144 版。
const fs=require('node:fs');
process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8');
const out='../docs/';
const textures=['081','082','082','085','091'].map((version,index)=>
 '<img hidden id="art'+index+'" src="art'+index+'.png" alt="" data-edition="'+version+'">'
).join('\n')+[0,1].map(i=>'<img hidden id="parts'+i+'" src="parts'+i+'.png" alt="">').join('');
const entry='<canvas id="arrival" role="button" tabindex="0" aria-label="向下拉花铃进入花琴，也可以按向下键或回车"></canvas><audio id="overture" preload="auto" src="harp.mp3"></audio>';
const intro='const startArrival=(()=>{\n'+['bell','garden','motion','preview'].map(file=>read(file+'.js')).join('\n')+'\n})();';
const js=[read('audio.js'),read('instrument.js'),
 read('viewport.js'),read('math.js'),
 read('score.js'),read('pointer.js'),
 read('flowers.js'),read('compose.js'),read('growth.js'),read('play.js').replace('FULL_PIECE',read('concert.json')),read('selection.js'),read('versions.js'),read('events.js')].join('\n');
new Function(js);
fs.writeFileSync(out+'harp.js',js);
const encoded=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const header=read('header.html').replace('BRAND',encoded('files/brand.svg','image/svg+xml'));
const css=read('style.css').replace('INTER_FONT',encoded('files/inter-latin-wght-normal.woff2','font/woff2'));
const html=read('head.html')+'<title>Bloom Strings · 弦上花开 · 渐变 02</title>\n<meta name="version" content="渐变 02 · 144">\n<meta name="description" content="向下拉动花铃，拨响十四根琴弦。自由弹奏或跟随旋律，让花朵在弦上生长。">\n<style>'+css+
 '</style>\n'+read('files/icons.svg')+'<main class="opening" data-version="渐变 02">'+entry+header+
 textures+read('stage.html')+
 read('controls.html')+'\n<script>\n' +read('sky.js')+intro+'\n</script>\n<script defer src="harp.js?v=gradient-02-144" onerror="arrivalFailed()"></script>\n<!--\n'+
 read('files/Inter-LICENSE.txt')+read('files/Lucide-LICENSE.txt')+'\n--></html>\n';
fs.writeFileSync(out+'index.html',html);


