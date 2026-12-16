// A local palette. Blends mix absorption-to-scattering ratios per channel.
// This is an artistic approximation for RGB pigments, not a chemical formula.
function asHex(c){return '#'+c.map(a=>clamp(Math.round(a),0,255).toString(16).padStart(2,'0')).join('')}
function mixPigments(a,b,t){
 const A=rgb(a),B=rgb(b);
 const density=n=>{const r=(n+2)/257;return (1-r)**2/(2*r)};
 return asHex(A.map((n,i)=>{
  const v=density(n)*(1-t)+density(B[i])*t;
  return (1+v-Math.sqrt(v*v+2*v))*257-2
 }))
}
let sampling=null;
function cancelSample(){
 sampling=null;$('#sampleHint').hidden=true;stage.classList.remove('sampling')
}
function readSample(x,y){
 const target=coords(x,y);if(!target)return;
 const [u,v]=target;
 if(u<0||v<0||u>=S||v>=S)return;
 const [index,state]=sampling;
 let pixels;
 if(id===10&&sculpture){
  const canvas=sculpture.canvas;
  const scale=canvas.width/stage.clientWidth;
  const swatch=document.createElement('canvas');swatch.width=swatch.height=5;
  const g=swatch.getContext('2d');g.drawImage(canvas,x*scale-2,y*scale-2,5,5,0,0,5,5);
  pixels=g.getImageData(0,0,5,5).data
 }else pixels=ctx.getImageData(clamp(u-2,0,S-5),clamp(v-2,0,S-5),5,5).data;
 const channels=[0,0,0];
 for(let i=0;i<pixels.length;i+=4)for(let c=0;c<3;c++)channels[c]+=pixels[i+c]/25;
 state.colors[index]=asHex(channels);cancelSample();hideCursor();mixPanel(state)
}
function samplePaint(hex){
 const g=$('#mixDemo').getContext('2d'),[x,y]=face.cheek;
 const width=420,height=88;
 const image=g.createImageData(width,height),out=image.data,tone=rgb(hex);
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const p=(j*width+i)*4;
  const o=(Math.floor(y+(j-height/2)*.63)*S+Math.floor(x+32+(i-width/2)*.67))*4;
  const light=lights[o/4],grain=sprayDot(p,517);
  const offset=j-47+(i-210)*.032+Math.sin(i*.028)*1.4;
  const d=Math.hypot(Math.max(0,Math.abs(i-210)-156),offset);
  const feather=clamp((30+4*grain-d)/7);
  const opacity=feather*(.13+.82*clamp(i/365));
  for(let k=0;k<3;k++){
   const ink=tone[k]*clamp(1+(light-150)*.0035,.38,1.28)+(grain-.5)*14;
   out[p+k]=raw[o+k]*(1-opacity)+ink*opacity
  }
  out[p+3]=255
 }
 g.putImageData(image,0,0)
}
function mixPanel(state){
 if(accessory())return;
 if(preview)toggleCompare();
 hideCursor();hideGuide();
 const p=products[id],s=config(),favorites=save.favorites??=[];
 const m=state||{colors:[s.hex||p.colors[s.color].hex,p.colors[(s.color+1)%p.colors.length].hex],amount:38,index:1};
 const colorRow=(hex,i)=>'<button class="vial" data-vial="'+i+'"><i style="background:'+hex+'"></i><span>'+(i?'İkinci ton':'İlk ton')+'<small>'+hex.toUpperCase()+'</small></span></button>';
 const swatch=(hex,name)=>'<button class="swatch" aria-label="'+name+'" title="'+name+'" data-hex="'+hex+'" style="background-color:'+hex+'"></button>';
 modal('<h2>Renk atölyesi</h2><p>Değiştireceğin tonu seç. Paletten veya yüzün üzerinden renk al.</p>'+
  '<div id="vials">'+m.colors.map(colorRow).join('')+'</div>'+
  '<div class="palette">'+p.colors.map(c=>swatch(c.hex,c.name)).join('')+'</div>'+
  '<div class="row sampleRow"><label><input type="color" id="pickTone" value="'+m.colors[m.index]+'"> Özel ton</label><button class="secondary" id="sampleFace">'+icon('drop')+' Yüzden al</button></div>'+
  '<div class="row formula"><span id="mixRatio"></span><b id="pigmentCode"></b></div>'+
  '<label id="mixBar"><input aria-label="İkinci tonun payı" id="mixture" type="range" min="0" max="100" value="'+m.amount+'"><output></output></label>'+
  '<canvas id="mixDemo" width="420" height="88" aria-label="Ten üstünde düşükten yükseğe renk yoğunluğu"></canvas>'+
  (favorites.length?'<div class="row"><small>Kaydettiğim tonlar</small><small>'+favorites.length+' / 8</small></div><div id="favorites">'+favorites.map(hex=>swatch(hex,hex)).join('')+'</div>':'')+
  '<div class="actions"><button id="saveTone" class="secondary"></button><button id="takeTone" class="primary">Fırçaya al '+icon('brush')+'</button></div>');
 let result;
 function update(){
  result=mixPigments(...m.colors,m.amount/100);
  $('#pigmentCode').textContent=result.toUpperCase();
  $('#mixRatio').textContent='İlk ton %'+(100-m.amount)+' · İkinci ton %'+m.amount;
  $('#mixBar').style.background='linear-gradient(90deg,'+Array.from({length:11},(_,i)=>mixPigments(...m.colors,i/10)).join(',')+')';
  $('#saveTone').textContent=favorites.includes(result)?'Kayıttan çıkar':favorites.length===8?'En eskiyi değiştir':'Tonu kaydet';
  samplePaint(result)
 }
 $$('[data-vial]').forEach((el,i)=>{
  active(el,i===m.index);el.onclick=()=>{m.index=i;mixPanel(m)}
 });
 $$('#dialog [data-hex]').forEach(el=>el.onclick=()=>{
  if(el.closest('#favorites')){m.colors[0]=el.dataset.hex;m.amount=0;m.index=1}
  else m.colors[m.index]=el.dataset.hex;
  mixPanel(m)
 });
 $('#pickTone').onchange=e=>{m.colors[m.index]=e.target.value;mixPanel(m)};
 $('#sampleFace').onclick=()=>{
  orbitMode=pan=false;toolsUI();dialog.close();sampling=[m.index,m];$('#sampleHint').hidden=false;stage.classList.add('sampling')
 };
 $('#mixture').oninput=e=>{m.amount=+e.target.value;update()};
 $('#saveTone').onclick=()=>{
  if(favorites.includes(result))favorites.splice(favorites.indexOf(result),1);
  else{favorites.unshift(result);if(favorites.length>8)favorites.pop()}
  persist();mixPanel(m)
 };
 $('#takeTone').onclick=()=>{
  s.hex=result;blend=erase=false;dialog.close();options();tone(488)
 };
 update()
}
