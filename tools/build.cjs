const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const data=(f,t)=>'data:'+t+';base64,'+fs.readFileSync('assets/'+f).toString('base64');
const assets={},fonts=[];
for(const file of fs.readdirSync('assets')){
 if(file.endsWith('.png')&&file!=='extra.png')assets[file.slice(0,-4)]=data(file,'image/png');
 if(file.endsWith('.woff2')){
 const ext=file.includes('ext-'),style=file.includes('italic')?'italic':'normal',family=file.startsWith('manrope')?'Manrope':'Bella';
 fonts.push('@font-face{font-family:'+family+';font-style:'+style+';font-weight:100 900;src:url('+data(file,'font/woff2')+') format("woff2");'+(ext?'unicode-range:U+0100-024F,U+1E00-1EFF;':'')+'}');
 }
}
let js=['data.js','geometry.js',...(fs.existsSync('cast.js')?['castdata.js','cast.js']:[]),'variety.js','applicators.js','station.js','expression.js','studio3d.js','precision.js','pigments.js','portrait.js','paint.js','detail.js','album.js','lookbook.js','styling.js','guest.js','decor.js','tour.js','room.js','game.js','shop.js','diary.js','reference.js','showroom.js'].map(read).join('\n');
new Function(js);
let html=read('studio.html').replace('/* STYLE */',()=>fonts.join('')+read('studio.css')+read('lounge.css')+read('showroom.css')+read('station.css')).replace('/* IMAGES */{}',()=>JSON.stringify(assets)).replace('/* SCRIPT */',()=>js);
html=html.replace('/* THREE */',()=>read('node_modules/three/build/three.min.js'));
const licenses=read('node_modules/three/LICENSE')+'\n'+['manrope','cormorant-garamond'].map(n=>read('assets/'+n+'-LICENSE.txt')).join('\n');
html=html.replace('</body>',()=>'<script type="text/plain" id="font-licenses">'+licenses+'</script></body>');
fs.writeFileSync('index.html',html);
console.log('Maison Bella • '+Object.keys(assets).length+' görsel • '+(Buffer.byteLength(html)/1e6).toFixed(1)+' MB');
