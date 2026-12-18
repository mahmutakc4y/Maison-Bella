import {
 $, $$, S, clamp, rgb, faces, irises, lids, products, art, ctx, pictures,
 coatings, coverage, hardness, order, lightFilters, looks, icon, dialog, brief, stage
} from './data.js';
import { tone } from './audio.js';
import { hideCursor, coords, scale, current, setPan, toggleCompare } from './player.js';
import {
 sculpture, isTurned, turnFace, visiblePhoto, actorName,
 faceProfile, startingStyle, orbitMode, setOrbitMode
} from './scene.js';
import { active, modal, toast, toolsUI, options, progress, confirmChange, hideGuide } from './ui.js';
import {
 save, actions, id, config, goal, done, accessory, erase, blend,
 setErase, setBlend, persist, choose, commit, commission, start, download
} from './main.js';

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
  setOrbitMode(false);setPan(false);toolsUI();dialog.close();sampling=[m.index,m];$('#sampleHint').hidden=false;stage.classList.add('sampling')
 };
 $('#mixture').oninput=e=>{m.amount=+e.target.value;update()};
 $('#saveTone').onclick=()=>{
  if(favorites.includes(result))favorites.splice(favorites.indexOf(result),1);
  else{favorites.unshift(result);if(favorites.length>8)favorites.pop()}
  persist();mixPanel(m)
 };
 $('#takeTone').onclick=()=>{
  s.hex=result;setBlend(false);setErase(false);dialog.close();options();tone(488)
 };
 update()
}

// Physical customer in the salon chair. A square camera handles UV picking and exports;
// the screen camera sees the same projection through the actual stage viewport.

// The portrait, brush history and masks share a 1254 × 1254 coordinate plane.
// Register the portrait canvas to eye, nose and mouth rows in head-local metres.
export function makeupUV(x,y,male,f=face){
 const [left,right]=f.eye;
 const eyeX=e=>(e[0]+e[6])*.5;
 const eyes=(eyeX(left)+eyeX(right))*.5;
 const eyeY=(left[1]+right[1]+left[7]+right[7])*.25-8;
 const nose=male?.036:.033,mouth=male?.063:.062;
 const vertical=-y;
 const mix=(a,b,t)=>a+(b-a)*t;
 const scale=(eyeX(right)-eyeX(left))/(male?.066:.064);
 const v=vertical<0?eyeY+vertical*scale:
  vertical<nose?mix(eyeY,f.nose[1],vertical/nose):
  vertical<mouth?mix(f.nose[1],f.lip[1],(vertical-nose)/(mouth-nose)):
  f.lip[1]+(vertical-mouth)*scale;
 const center=mix(eyes,f.lip[0],clamp(vertical/mouth));
 return [clamp((center+x*scale)/S),1-clamp(v/S)];
}
// Feather the portrait inside its silhouette before projecting it onto the head.
export function portraitMask(f=face){
 const matte=surface();
 path(matte,f.face,36);
 const pixels=matte.getImageData(0,0,S,S).data;
 matte.canvas.width=0;
 return (u,v)=>{
  const x=Math.min(S-1,Math.floor(u*S)),y=Math.min(S-1,Math.floor((1-v)*S));
  return clamp((pixels[4*(y*S+x)+3]-126)/129);
 };
}
function surface(){
 const c=document.createElement('canvas');c.width=c.height=S;return c.getContext('2d',{willReadFrequently:true});
}
function path(c,d,blur=0,stroke=0){
 c.save(); if(blur)c.filter='blur('+blur+'px)';
 const p=new Path2D(d);if(stroke){c.lineWidth=stroke;c.stroke(p)}else c.fill(p);
 c.restore();
}
function haze(c,x,y,w,h,angle=0,a=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(.55,'rgba(255,255,255,'+a*.64+')');g.addColorStop(1,'#fff0');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function curve(e,t){
 const u=1-t;return [0,1].map(k=>u*u*u*e[k]+3*u*u*t*e[2+k]+3*u*t*t*e[4+k]+t*t*t*e[6+k]);
}
function lashes(c,e,side,mode){
 const count=[45,62,80][mode],dir=side?1:-1;
 let seed=21;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 c.save();c.filter='blur(.48px)';
 for(let j=0;j<count;j++){
  const t=((j+rand()*.94)/count)*.89,[x,y]=curve(e,t);
  const len=(10+14*rand()+mode*5.7)*(1-t*.59);
  const dx=dir*len*(1.18-1.77*t+rand()*.4),dy=(eyesClosed?1:-1)*len*(.34+1.05*Math.sin(t*3.14));
  const spread=.65+rand()*.72+mode*.29;
  // A translucent edge builds up around the tapered core on successive coats.
  c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+dx*.69,y+dy*.11,x+dx*.91,y+dy*.76);
  c.lineWidth=spread*2.7;c.globalAlpha=.16;c.stroke();
  c.beginPath();c.moveTo(x-spread,y+1);
  c.quadraticCurveTo(x+dx*.69-spread,y+dy*.09,x+dx,y+dy);
  c.quadraticCurveTo(x+dx*.69+spread,y+dy*.12,x+spread,y);
  c.globalAlpha=.62+.36*rand();c.fill();
 }
 c.restore();
}
let eyesClosed=false;
function remapStroke(a,p){
 if(a.id<4||a.id>6||!a.lock||!!a.closed===eyesClosed)return p;
 const [x,y]=p,side=+(x>face.axis),open=face.eye[side],shut=lids[face.key][side];
 const t=clamp((x-open[0])/(open[6]-open[0]));
 const y0=curve(open,t)[1],y1=curve(shut,t)[1];
 const stretch=a.id===4?1+clamp((y1-y0)/95):1;
 return [x,Math.round(eyesClosed?y1+(y-y0)*stretch:y0+(y-y1)/stretch)];
}
function setEyes(value){
 if(current||value===eyesClosed)return;
 eyesClosed=value;
 restore(actions);toolsUI();progress();
}
let face,style=0,jewel=null,clip=null,masks={},layers={},native,base,frame,lights,raw,preview=false,splitAt=.5;
function mask(id,mode=0){
 if(id>=20)return mask(0);
 let key=[id,[0,4,5,6].includes(id)&&eyesClosed,id===10?style:0,[2,5,6,7,10,13,15,16,17,18].includes(id)?mode:0].join('/');
 if(masks[key])return masks[key];
 if(id===10&&sculpture){
  const a=new Uint8Array(S*S);
  for(let i=0;i<a.length;i++)a[i]=mode?Math.round(170+85*Math.cos((i%S)*.17+Math.sin(i/S*.014)*4)):255;
  return masks[key]=a
 }
 const c=surface(),f=face,[nx,ny]=f.nose;
 c.fillStyle=c.strokeStyle='#fff';
 if(id===0||id===2||id===10){
  if(id===10){c.imageSmoothingQuality='high';c.drawImage(pictures[face.key+(style?'2':'')+'Mask'],0,0,S,S)}
  else if(!id)path(c,f.face,11);
  else{
   for(let s of [-1,1]){
    haze(c,nx+s*47,ny-46,26,107,-s*.18);
    haze(c,nx+s*224,ny+118,47,122,s*.44,.47);
   }
   haze(c,nx,ny-354,222,96,0,.36);
  }
 }else if(id===8||id===9){
  path(c,f.lips,2.2);
  c.globalCompositeOperation='destination-out';c.globalAlpha=.46;path(c,f.seam,1.1,3);
 }
 for(let side=0;side<2;side++){
  const dir=side?1:-1,e=eyesClosed&&[4,5,6].includes(id)?lids[f.key][side]:f.eye[side],[x,y]=e,[cx,cy]=f.cheek.slice(side*2),[mx,my]=curve(e,.5);
  const top='M'+x+' '+y+' C'+e.slice(2,8).join(' '),eye=top+' C'+e.slice(8).join(' ')+' '+x+' '+y+' Z';
  if(id===0){
   c.globalCompositeOperation='destination-out';if(!eyesClosed)path(c,eye,4);path(c,f.brow[side],5);path(c,f.lips,4);
   haze(c,nx+dir*39,ny+24,25,15);
  }
  if(id===1)haze(c,cx,cy,126,86,-dir*.45);
  if(id===2)haze(c,cx+dir*4,cy+63,139,mode?32:57,-dir*.53);
  if(id===3){
   haze(c,cx+dir*17,cy-43,95,35,-dir*.47);
   haze(c,mx+dir*17,my-48,63,18,-dir*.21,.75);
   haze(c,e[6],e[7],23,18,0,.74);
   if(!side){haze(c,nx,ny,31,16);haze(c,nx-5,ny-78,14,76);haze(c,...[f.lip[0],f.lip[1]-49,36,11]);haze(c,nx,ny+213,62,27,0,.6)}
  }
  if(id===4&&eyesClosed){
   haze(c,mx+dir*13,my-31,122,67,-dir*.09);
   haze(c,x+dir*5,y-18,59,50,-dir*.42,.6);
   c.globalCompositeOperation='destination-out';path(c,top+' v90 H'+x+' Z',2.4);c.globalCompositeOperation='source-over';
  }else if(id===4){
   haze(c,mx+dir*18,my-17,123,51,-dir*.18,.98);
   haze(c,x+dir*5,y-14,66,52,-dir*.4,.76);
   haze(c,mx+dir*33,my+43,73,20,-dir*.18,.53);
   c.globalCompositeOperation='destination-out';path(c,eye,1.7);
   c.globalCompositeOperation='source-over';
  }
  if(id===6)lashes(c,e,side,mode);
  if(id===5){
   const width=[4,8,13][mode],wing=[5,32,47][mode];
   let d=top+' L'+e[6]+' '+(e[7]-1);
   for(let i=50;i>=0;i--){
    const t=i/50,[a,b]=curve(e,t);
    d+=' L'+a+' '+(b-width*(1-t*t)-1);
   }
   d+=' Q'+(x+dir*wing*.6)+' '+(y-width*.7)+' '+(x+dir*wing)+' '+(y-wing*.62)+' Q'+(x+dir*wing*.6)+' '+(y+3)+' '+x+' '+(y+2)+'Z';
   path(c,d,.8);
  }
  if(id===7)path(c,f.brow[side],mode?3:6);
 }
 if(id>11)addDetails(c,id,mode);
 const a=new Uint8Array(S*S),data=c.getImageData(0,0,S,S).data;
 for(let i=0;i<a.length;i++){
  let v=data[i*4+3];
  if(id===10){
   const bright=lights[i];
   v=255*clamp((v-42)/181);
   if(mode)v*=clamp((bright-16)/55)*(.68+.3*Math.cos(i%S*.12+Math.sin(i/S*.009)*5));
  }
  a[i]=v;
 }
 c.canvas.width=0;return masks[key]=a;
}
function setBase(){
 const c=surface();c.drawImage(pictures[face.key+(style?'2':'')],0,0,S,S);
 if(eyesClosed){
  const overlay=surface();
  for(const e of face.eye){
   const [x,y]=curve(e,.5);
   overlay.beginPath();overlay.ellipse(x,y+15,105,68,0,0,Math.PI*2);
   overlay.filter='blur(9px)';overlay.fill();
  }
  overlay.filter='none';overlay.globalCompositeOperation='source-in';
  overlay.drawImage(pictures[face.key+'Lid'],0,0,S,S);
  c.drawImage(overlay.canvas,0,0);overlay.canvas.width=0;
 }
 const personality=faceProfile().seed;
 if(personality)individualDetail(c,personality);
 base=c.getImageData(0,0,S,S);frame=c.getImageData(0,0,S,S);
 if(!native||style===startingStyle())native=base;
 raw=base.data;lights=new Uint8Array(S*S);
 for(let i=0;i<lights.length;i++)lights[i]=(raw[4*i]*.26+raw[4*i+1]*.64+raw[4*i+2]*.1);
 c.canvas.width=0;
}
function accessories(){
 if(!jewel&&!clip)return;
 if(!jewel){const c=surface();drawClip(c,clip);return c.canvas}
 const [color,form]=jewel,c=surface(),tone=products[11].colors[color].hex;
 function gem(x,y,r,hue){
  const g=c.createRadialGradient(x-r*.32,y-r*.4,r*.08,x,y,r);
  g.addColorStop(0,'white');g.addColorStop(.22,hue);g.addColorStop(.73,hue);g.addColorStop(1,'#542311');
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
 }
 const gold=c.createLinearGradient(0,0,0,72);
 ['#ffdb91','#865128','#fff5db','#c47f35','#ffdb8e'].forEach((t,i)=>gold.addColorStop(i*.25,t));
 for(let i=0;i<4;i+=2){
  c.save();c.translate(face.ear[i],face.ear[i+1]);c.strokeStyle=gold;c.lineWidth=2;
  c.shadowColor='#381607aa';c.shadowBlur=4;c.shadowOffsetY=4;
  gem(0,0,10,tone);
  if(!form){
   c.lineWidth=5;c.strokeStyle=tone;c.beginPath();c.ellipse(0,32,20,33,0,0,Math.PI*2);c.stroke();
   c.shadowBlur=0;c.lineWidth=1.5;c.strokeStyle=gold;c.stroke();
  }else if(form===1){
   for(let k=1;k<5;k++)gem(0,k*10,4,'#ffdc8e');
   gem(0,55,15,tone);
  }else{
   for(let k=-2;k<=2;k++){
    const y=53-Math.abs(k)*11,x=k*12;
    c.beginPath();c.moveTo(0,4);c.lineTo(x,y);c.stroke();gem(x,y,7,tone);gem(x,y+16,5,'#fff4d6');
   }
   gem(0,23,12,tone);
  }c.restore();
 }
 if(clip)drawClip(c,clip);
 return c.canvas;
}
let jewels;
// Per-texel specular response and glitter for the angled WebGL view.
// Store removal state alongside the paint layers so undo and reference previews isolate it.
function strayHairs(){
 if(layers.groom)return layers.groom;
 const hairs=[],brow=mask(7,1);
 for(const e of face.eye){
  const dir=Math.sign(e[6]-e[0]);
  for(let n=0;n<14;n++){
   const x=Math.round(e[0]+(e[6]-e[0])*(n+.4)/14);
   const bottom=n%3!==0,step=bottom?-1:1;
   let y=Math.round(e[1])-(bottom?20:180);
   for(let k=0;k<160&&brow[y*S+x]<85;k++)y+=step;
   if(!(brow[y*S+x]>=85))continue;
   hairs.push({x,y:y-step*(9+n*7%10),dx:-dir*(6+n%6),removed:false});
  }
 }
 return layers.groom=hairs;
}
function drawBrows(x,y,w,h){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.strokeStyle='rgba(53,30,25,.72)';ctx.lineWidth=1.65;
 for(const {x,y,dx,removed} of strayHairs()){
  if(removed)continue;
  ctx.beginPath();ctx.moveTo(x,y+3);ctx.quadraticCurveTo(x+dx*.3,y-2,x+dx,y-4);ctx.stroke();
 }
 ctx.restore();
}
let browWarning=false;
function groom(a,p,q){
 if(a.id===23&&painted)return;
 const [x,y]=p,dx=q[0]-x,dy=q[1]-y;
 const distance=h=>{
  const t=clamp(((h.x-x)*dx+(h.y-y)*dy)/(dx*dx+dy*dy||1));
  return Math.hypot(h.x-x-t*dx,h.y-y-t*dy);
 };
 const candidates=strayHairs().filter(h=>h.removed===!!a.erase&&distance(h)<a.r).sort((l,r)=>distance(l)-distance(r));
 for(const h of candidates){
  h.removed=!a.erase;painted=true;removedHairs++;
  if(a.id===23)break;
 }
 if(!a.erase&&mask(7,1)[Math.round(q[1])*S+Math.round(q[0])]>110)browWarning=painted=true;
 if(painted)dirty=[0,0,S,S];
}
// Realistic cosmetic blend helpers preserving skin pores, shadows and 3D lighting.
function softLight(s,c){return (1-2*c)*s*s+2*c*s}
function screenBlend(s,c){return 1-(1-s)*(1-c)}
function render(x=0,y=0,w=S,h=S){
 const out=frame.data;
 for(let v=y;v<y+h;v++){
  const j=(v*S+x)*4;out.set(raw.subarray(j,j+w*4),j);coatings.fill(0,j/2,j/2+w*2);
 }
 for(const id of order){
  if(id===10&&sculpture)continue;
  const layer=layers[id];if(!layer||layer.opacity===0||(eyesClosed&&[14,17].includes(id)))continue;
  const {ink,finish}=layer, strength=products[id].power*(layer.opacity??1);
  for(let v=y;v<y+h;v++)for(let i=v*S+x,end=i+w;i<end;i++){
   const j=i*4;if(!ink[j+3])continue;
   const l=lights[i],mode=finish[i],a=strength*ink[j+3]/255;
   const d2=l-(lights[i-2]+lights[i+2]+lights[i-S*2]+lights[i+S*2])*.25||0;
   const d1=l-(lights[i-1]+lights[i+1]+lights[i-S]+lights[i+S])*.25||0;
   const detail=d2*.72+d1*.58;
   const glint=(Math.imul(i^(i>>>8),1597334677)>>>0)/4294967296;
   const dust=(glint-.5);
   let k=1,shine=0,blend=0,relief=detail,mulMix=0,softMix=0,screenMix=0,grainAmt=0;
   if(id===20){
    const u=i%S,row=Math.floor(i/S),d=Math.hypot(u%17-8,(row+7*Math.floor(u/17))%17-8);
    k=.85+.12*glint+(Math.abs(d-6)<1?.23:0);
   }
   if(id===22){blend=.72;shine=24+Math.max(0,l-130)*.62;relief*=.85}
   if(id===12){relief*=.62;k=.95+(l-152)*.0028;blend=mode?.12:.34;softMix=.34}
   if(id===13){k=.78+l*.0015;relief*=.65;mulMix=.48;softMix=.24}
   if(id===14){if(l>154)continue;k=lens(i,l,mode);relief*=.66}
   if(id===15){k=clamp(.95+(l-143)*.0065,.22,1.24);relief*=.85;mulMix=.32;softMix=.34}
   if(id===16){k=.68+glint*.48;shine=glint>.78?92:0}
   if(id===18){const u=i%S,z=(i/S)|0;k=.62+glint*.44;shine=(Math.sin(u*.86+z*.31)>.48?85:0)+(glint>.9?100:0)}
   if(id===17){relief*=.32;mulMix=.25}
   if(id===0){k=.94+(l-152)*.0032;relief*=.68;softMix=.38;blend=.12;shine=mode*clamp((l-159)*.14,0,12);grainAmt=mode===0?2.6:1.2}
   if(id===1){
    blend=.18;k=.88+(l-140)*.0038;mulMix=.42;softMix=.38;relief*=.92;
    grainAmt=mode===0?5.5:mode===1?2.8:3.6;
    shine=mode*(glint*9+Math.max(0,detail)*1.1);
   }
   if(id===2){
    k=clamp(l/168,.28,1.22);blend=.14;mulMix=.56;softMix=.30;relief*=.95;grainAmt=4.4;
   }
   if(id===3){
    blend=.18;screenMix=.42;softMix=.44;relief*=.82;grainAmt=2.4;
    shine=8+mode*(glint*10+Math.max(0,l-155)*.18)+Math.max(0,detail)*1.9;
   }
   if(id===4){
    blend=.12;k=.86+(l-132)*.0044;mulMix=.34;softMix=.36;relief*=.88;
    grainAmt=mode===0?5.2:mode===1?2.6:3.8;
    shine=mode*(glint*11+Math.max(0,detail)*1.25);
   }
   if(id===5||id===6){relief*=.28;mulMix=.24}
   if(id===7){k=clamp(l/144,.25,1.2);mulMix=.45;softMix=.25;relief*=1.35}
   if(id===8||id===9){
    const t=face.key==='maya'?109:146;
    k=clamp(1+(l-t)*.0072,.18,1.44);
    const matteLip=mode===0&&id===8;
    relief*=matteLip?1.08:.86;
    mulMix=id===9?.16:.34;
    softMix=id===9?.38:.34;
    const gloss=id===9?.92:mode===2?.64:mode===1?.32:.06;
    const ridge=Math.max(0,l-t-8+d2*.9+d1*.4);
    const specCurve=Math.min(138,ridge*ridge*.048+ridge*.32);
    shine=gloss*(specCurve+(id===9?11:mode===2?7:3));
    if(id===9){blend=.62;k*=.94}
    else if(matteLip){grainAmt=2.2}
   }
   if(mode===2&&[1,3,4,9].includes(id)&&glint>.93)shine+=(glint-.93)*1740;
   if(id===10){k=clamp(l/({lara:155,ada:110,maya:82,defne:91,selin:92,mina:80}[face.key]||98),.09,1.62);relief*=.52;blend=.16;shine=Math.max(0,l-142)*.45}
   const gloss=id===22?.9:id===9?.9:id===8?(mode===2?.62:mode===1?.34:.07):id===3?.32+mode*.18:id===4||id===1?.18*mode:id===16||id===18?.62:id===0?.09*mode:0;
   const flakes=id===16||id===18?.94:mode===2&&[1,3,4,9].includes(id)?.75:0;
   if(a>.01){
    coatings[i*2]=coatings[i*2]*(1-a)+255*a*gloss;
    coatings[i*2+1]=coatings[i*2+1]*(1-a)+255*a*flakes
   }
   const directMix=Math.max(0,1-mulMix-softMix-screenMix);
   const dustOff=grainAmt?dust*grainAmt*(.45+.55*(1-a)):0;
   for(let b=0;b<3;b++){
    const original=out[j+b],s=original/255,c=ink[j+b]/255;
    let mixed=0;
    if(mulMix)mixed+=mulMix*(s*c)*255;
    if(softMix)mixed+=softMix*softLight(s,c)*255;
    if(screenMix)mixed+=screenMix*screenBlend(s,c*.88)*255;
    if(directMix)mixed+=directMix*ink[j+b]*k;
    const target=mixed*(1-blend)+original*blend+relief+shine+dustOff;
    out[j+b]=original+a*(target-original);
   }
  }
 }
 ctx.putImageData(frame,0,0,x,y,w,h);
 drawBrows(x,y,w,h);
 if(jewels&&!sculpture){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(jewels,0,0);ctx.restore()}
 if(preview&&!sculpture)ctx.putImageData(native,0,0,0,0,Math.floor(S*splitAt),S);
 sculpture?.paint();
}
// Each stroke deposits at most its selected opacity, regardless of pointer frequency.
let pigmentArea=0,removedHairs=0;
let dirty,strokeMask,brushColor,painted,softInk;
// Blur premultiplied pigment, then brush the softened sample into the existing
// layer. The portrait underneath never goes through this filter.
function smoothSample(ink,r){
 const src=surface(),dst=surface();
 src.putImageData(new ImageData(ink,S,S),0,0);
 dst.filter='blur('+clamp(r*.19,2,23)+'px)';dst.drawImage(src.canvas,0,0);
 const sample=dst.getImageData(0,0,S,S).data;
 src.canvas.width=dst.canvas.width=0;
 return sample;
}
// Integrate coverage, not pointer-event count. Replays never debit inventory.
export function strokeCost(capacity){
 const load=pigmentArea/capacity;
 return {stock:.35+load*1.65,tool:.28+load*.52+removedHairs*.48};
}
function beginStroke(action){
 pigmentArea=removedHairs=0;
 const {id,mode,color}=action;
 if(id>=23){browWarning=painted=false;dirty=null;return}
 if(!layers[id])layers[id]={ink:new Uint8ClampedArray(S*S*4),finish:new Uint8Array(S*S)};
 if(!action.erase&&!action.blend)layers[id].variant=mode;
 softInk=action.blend?smoothSample(layers[id].ink,action.r):null;
 stampTravel=0;stampIndex=0;
 strokeMask=!action.freeDots&&!action.erase&&!action.blend&&(id===6||id>=20||action.lock||[10,13,14,16,17,18].includes(id))?mask(id,mode):null;
 brushColor=rgb(action.hex||products[id].colors[color].hex);coverage.fill(0);painted=false;dirty=null;
}
// A stable per-stroke grain keeps the spray pattern intact across undo, reopen and replay.
function sprayDot(i,seed){
 let v=Math.imul(i^seed,0x45d9f3b);
 v=Math.imul(v^(v>>>16),0x45d9f3b);
 return ((v^(v>>>16))>>>0)/4294967296
}
const POWDER_IDS=new Set([0,1,2,3,4,12]);
function tipDensity(q,z,index){
 if(q.point===2){
  const dust=q.dust*.01;
  return z*z*((1-dust)*.76+dust*(sprayDot(index,q.seed)>.61?1:.08))
 }
 const smooth=z*z*(3-2*z);
 if(q.erase||q.blend)return smooth;
 if(POWDER_IDS.has(q.id)){
  // Soft feathered airbrush profile with subtle powdery micro-texture at edges.
  const feather=Math.pow(smooth,q.id===1||q.id===2||q.id===3?1.52:1.34);
  const edge=1-smooth;
  const powder=.88+.22*sprayDot(index,(q.seed||313)^q.id*97);
  return clamp(feather*(1-edge*.22+edge*.22*powder));
 }
 if(q.id===8||q.id===9||q.id===15){
  // Smooth feathered lip edge that respects natural lip contour.
  return Math.pow(smooth,1.16);
 }
 return smooth;
}
function line(a,x,y,u,v){
 const {id,r,flow,erase,mode}=a,{ink,finish}=layers[id],dx=u-x,dy=v-y,len=dx*dx+dy*dy;
 const left=Math.max(0,Math.floor(Math.min(x,u)-r)),right=Math.min(S,Math.ceil(Math.max(x,u)+r));
 const top=Math.max(0,Math.floor(Math.min(y,v)-r)),bottom=Math.min(S,Math.ceil(Math.max(y,v)+r));
 if(left>=right||top>=bottom)return;
 const baseHard=a.point===2?0:(a.hard??(erase||a.blend?.34:hardness[id]));
 const hard=a.hard!==undefined?baseHard:POWDER_IDS.has(id)?Math.min(baseHard,[1,2,3].includes(id)?.12:.22):(id===8||id===9?Math.min(baseHard,.46):baseHard);
 const flat=a.point===1,rad=flat?a.angle*Math.PI/180:0;
 const sn=Math.sin(rad),cs=Math.cos(rad),aspect=flat?100/a.width:1;
 const hx=dx*cs+dy*sn,hy=(dy*cs-dx*sn)*aspect,norm=flat?hx*hx+hy*hy:len;
 // Buildable per-pass deposition: softer single pass that layers naturally on repeated strokes.
 const buildup=erase||a.blend?1:[1,2,3].includes(id)?.62:[0,4,12].includes(id)?.72:[8,9,15].includes(id)?.82:1;
 const strength=erase?255:flow*2.55*buildup;
 for(let j=top;j<bottom;j++)for(let k=left;k<right;k++){
  const i=j*S+k;
  let lim=strokeMask?strokeMask[i]:255;
  if(id===6&&strokeMask){
   if(lim)lim=Math.min(255,lim+ink[i*4+3]*.85);
   else if(!eyesClosed){
    // Only a wand crossing onto the lid transfers pigment between lashes.
    const t=len?clamp(((k-x)*dx+(j-y)*dy)/len):0;
    const cx=x+t*dx,cy=y+t*dy,e=face.eye[+(cx>face.axis)];
    const along=(cx-e[0])/(e[6]-e[0]);
    if(along>=0&&along<=1&&Math.abs(j-cy)<6&&Math.abs(k-cx)<14){
     const offset=curve(e,along)[1]-cy;
     if(offset>13&&offset<54)lim=32*clamp(1-Math.hypot((k-cx)/14,(j-cy)/6));
    }
   }
  }
  if(!lim)continue;
  const px=flat?(k-x)*cs+(j-y)*sn:k-x,py=flat?((j-y)*cs-(k-x)*sn)*aspect:j-y;
  const f=norm?clamp((px*hx+py*hy)/norm):0;
  const d2=(px-hx*f)**2+(py-hy*f)**2;
  if(d2>=r*r)continue;
  const z=Math.min(1,(1-Math.sqrt(d2)/r)/(1-hard));
  const amount=Math.round(strength*tipDensity(a,z,i)),old=coverage[i];
  if(amount<=old)continue;
  coverage[i]=amount;const p=i*4,prev=ink[p+3],delta=(amount-old)/(255-old);
  if(a.blend){
   if(!prev||!softInk[p+3])continue;
   const t=delta*clamp(softInk[p+3]/prev,0,1);
   for(let channel=0;channel<3;channel++)ink[p+channel]+=(softInk[p+channel]-ink[p+channel])*t;
   ink[p+3]+=(softInk[p+3]-prev)*delta*.36;
   painted=true;continue;
  }
  if(erase){if(prev)painted=true;ink[p+3]=prev*(1-delta);continue}
  if(id===21){
   const foam=layers[20]?.ink;
   if(!foam?.[p+3])continue;
   ink[p+3]=Math.max(prev,foam[p+3]);foam[p+3]=0;painted=true;continue;
  }
  const next=prev*(1-delta)+delta*lim;
  if(next<.5)continue;
  pigmentArea+=(amount-old)*lim/65025;
  const ratio=delta*lim/next;
  for(let c=0;c<3;c++)ink[p+c]+=(brushColor[c]-ink[p+c])*ratio;
  ink[p+3]=next;if(ratio>.19||prev===0)finish[i]=mode;painted=true;
 }
 if(!dirty)dirty=[left,top,right,bottom];
 else dirty=[Math.min(dirty[0],left),Math.min(dirty[1],top),Math.max(dirty[2],right),Math.max(dirty[3],bottom)];
}
function pressureTip(a,i){
 const pressure=a.force?.[i];
 if(pressure===undefined)return a;
 const load=Math.sqrt(pressure/100);
 return {...a,r:Math.max(1,a.r*(.28+.72*load)),flow:a.flow*(.25+.75*load)}
}
function segment(a,p,q,i){
 a=pressureTip(a,i);
 p=remapStroke(a,p);q=remapStroke(a,q);
 if(a.id>=23)return groom(a,p,q);
 if(a.freeDots)return placeDetails(a,p,q);
 line(a,...p,...q);
 if(a.sym){
  const mid=a.id===10&&sculpture?S*.5:[8,9,15].includes(a.id)?face.lip[0]:face.axis;
  line(a,2*mid-p[0],p[1],2*mid-q[0],q[1]);
 }
}
function flush(){
 if(!dirty)return;
 const [x,y,r,b]=dirty;dirty=null;render(x,y,r-x,b-y);
}
function applyAction(a){
 if(a.type==='look'){applyLook(a.steps)}
 else if(a.type==='opacity'){
  if(layers[a.id])layers[a.id].opacity=a.value;
 }else if(a.type==='wipe'){
  delete layers[a.id];
 }else if(a.type==='style'){
  style=a.value;delete layers[10];setBase();
 }else if(a.type==='clip'){clip=a.value;jewels=accessories()}
 else if(a.type==='jewel'){jewel=a.value;jewels=accessories()}
 else if(a.type==='clear'){layers={};style=startingStyle();jewel=clip=null;jewels=null;setBase()}
 else{
  beginStroke(a);a.points.forEach((p,i)=>segment(a,a.points[i-1]||p,p,i));dirty=null;
 }
}
function restore(actions){
 layers={};style=startingStyle();jewel=clip=null;jewels=null;setBase();
 for(let a of actions)applyAction(a);
 render();
}
function careBonus(){
 const washed=layers[21]?.ink,cream=layers[22]?.ink;
 if(!washed&&!cream)return 0;
 let area=0;
 for(let j=3;j<S*S*4;j+=124){
  if(layers[20]?.ink[j])continue;
  area+=(washed?.[j]||0)+(cream?.[j]||0)*(layers[22]?.opacity??1);
 }
 return .06*clamp(area*31/(255*200000));
}
function evaluate(id,color){
 if(id===19)return clip&&clip[0]===color?1:0;
 if(id===11)return jewel&&jewel[0]===color?1:0;
 if(!layers[id])return 0;
 const m=mask(id,[6,13,16,18].includes(id)?layers[id].variant||0:0),ink=layers[id].ink,ref=rgb(products[id].colors[color].hex);
 let total=0,good=0,outside=0;
 const decorative=[13,16,18].includes(id),sides=[0,0];
 let stray=0;
 for(let i=0;i<m.length;i+=3){
  const j=i*4,amount=ink[j+3]*(layers[id].opacity??1);
  total+=m[i];
  if(!amount)continue;
  if(decorative){
   const x=i%S,y=Math.floor(i/S),side=+(x>face.axis),e=face.eye[side];
   const [cx,cy]=id===13?[face.nose[0],face.nose[1]-40]:id===18?[e[0]+(side?1:-1)*10,e[1]+12]:[(e[0]+e[6])/2,e[1]-20];
   const near=Math.hypot((x-cx)/(id===13?265:id===16?143:87),(y-cy)/(id===13?105:87));
   if(near<1.13)sides[side]+=amount*clamp(1-Math.hypot(ink[j]-ref[0],ink[j+1]-ref[1],ink[j+2]-ref[2])/130);
   else stray+=amount
  }
  if(!m[i]){if(id!==5&&id!==6)outside+=amount;continue}
  const dist=Math.hypot(ink[j]-ref[0],ink[j+1]-ref[1],ink[j+2]-ref[2]);
  good+=Math.min(m[i],amount*1.34)*clamp(1-dist/130);
 }
 if(decorative){
  const quota=Math.max(1,total*.16+stray*.26);
  return (clamp(sides[0]/quota)+clamp(sides[1]/quota))*.5
 }
 return clamp((1+careBonus())*good/(total*(id===10?(sculpture?.104:.29):id===3?.47:id===16?.35:.72)+outside*.34||1));
}

// Seeded iris colour, fine freckles and beauty spots stay fixed in skin UV space.
function individualDetail(c,seed){
 let state=seed>>>0;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const hue=['#906b46','#647754','#654635','#446472','#70402e','#a47c52','#457163'][(seed>>>9)%7];
 if(!eyesClosed){
  c.save();c.globalCompositeOperation='color';c.globalAlpha=.69;c.fillStyle=hue;
  for(let j=0;j<2;j++){
   const [x,y,r,p]=irises[face.key][j],e=face.eye[j];
   c.save();c.beginPath();c.moveTo(e[0],e[1]);c.bezierCurveTo(...e.slice(2,8));
   c.bezierCurveTo(e[8],e[9],e[10],e[11],e[0],e[1]);c.clip();
   c.beginPath();c.arc(x,y,r-1,0,Math.PI*2);c.arc(x,y,p,0,Math.PI*2);c.fill('evenodd');c.restore()
  }
  c.restore()
 }
 c.save();c.clip(new Path2D(face.face));c.globalCompositeOperation='multiply';
 const dots=(seed>>>2)%4===0?145:15;
 for(let i=0;i<dots;i++){
  const side=rand()>.5?2:0;
  const x=face.cheek[side]+(rand()+rand()-1)*138;
  const y=face.cheek[side+1]+(rand()+rand()-1)*69;
  const r=1+rand()**3*3;
  c.globalAlpha=.1+rand()*.32;
  const shade=c.createRadialGradient(x,y,r*.1,x,y,r);shade.addColorStop(0,'#8b553a');shade.addColorStop(1,'#ae755400');
  c.fillStyle=shade;c.fillRect(x-r,y-r,2*r,2*r)
 }
 if(seed%3!==0){
  const side=seed%2*2,x=face.cheek[side]+rand()*52-26,y=face.cheek[side+1]+40+110*rand();
  c.fillStyle='#612e1f';c.globalAlpha=.71;c.filter='blur(1.3px)';c.beginPath();c.ellipse(x,y,2.4+rand()*2,3+rand(),rand()*2,0,Math.PI*2);c.fill()
 }
 c.restore()
}

// Detail masks use deterministic pigment placement so an undo or a reload keeps the pattern.
function addDetails(c,id,mode){
 let seed=713;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const f=face;
 if(id===15){
  path(c,f.lips,[3.8,1.2,8][mode],[11,7,28][mode]);
  c.globalCompositeOperation='destination-in';path(c,f.lips,1.8);return;
 }
 if(id===13||id===16){
  const [nx,ny]=f.nose,amount=id===13?[90,207,371][mode]:[3500,280,790][mode];
  for(let k=0;k<amount;k++){
   const side=rand()<.5?-1:1;
   const [ex,ey]=f.eye[+(side>0)];
   const dx=(rand()-.34)*188;
   const x=id===13?nx+(rand()-.5)*458:ex-side*dx;
   const y=id===13?ny-50+(rand()+rand()-1)*82+(Math.abs(x-nx)*.065):ey+(rand()+rand()-1)*68-15;
   const soft=id===13?clamp((233-Math.abs(x-nx))/52):clamp(1.35-Math.hypot((dx-27)/70,(y-ey+14)/49));
   if(soft<.06)continue;
   const r=id===13?1+rand()**2*3.2:mode===0?.44+rand()*.96:1+rand()*2.8;
   c.globalAlpha=(.32+.68*rand())*soft;c.beginPath();
   if(id===16&&mode===1){
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4,l=i%2?r*.36:r*1.6;
     c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);
    }
   }else c.ellipse(x,y,r,r*(.6+rand()*.45),rand()*3,0,Math.PI*2);
   c.fill();
  }
  c.globalAlpha=1;
  if(id===13){const tmp=surface();tmp.drawImage(c.canvas,0,0);c.clearRect(0,0,S,S);c.filter='blur(.86px)';c.drawImage(tmp.canvas,0,0);c.filter='none';tmp.canvas.width=0}
 }
 for(let side=0;side<2;side++){
  const e=f.eye[side],dir=side?1:-1,[x,y]=e,[mx,my]=curve(e,.5);
  const eye='M'+x+' '+y+' C'+e.slice(2,8).join(' ')+' C'+e.slice(8).join(' ')+' '+x+' '+y+'Z';
  if(id===12){
   haze(c,mx,my+70,97,47,dir*-.1);
   haze(c,e[6],e[7]+14,29,22);
  }
  if(id===14){
   const [ix,iy,r,p]=irises[f.key][side];
   c.save();c.clip(new Path2D(eye));
   c.beginPath();c.arc(ix,iy,r-1,0,Math.PI*2);c.arc(ix,iy,p+.5,0,Math.PI*2);c.filter='blur(1px)';c.fill('evenodd');c.restore();
  }
  if(id===17){
   c.filter='blur(.53px)';
   const lower=[x,y,e[10],e[11],e[8],e[9],e[6],e[7]];
   for(let i=0;i<(mode?42:30);i++){
    const t=.08+rand()*.71,[a,b]=curve(lower,t);
    const dy=(6+rand()*10+mode*3)*(1-t*.7),dx=dir*dy*(.8-t*1.4+rand()*.35);
    c.globalAlpha=.45+rand()*.55;
    c.beginPath();c.moveTo(a-1,b+3);c.quadraticCurveTo(a+dx-1,b+5,a+dx,b+5+dy);c.quadraticCurveTo(a+dx+1,b+5,a+1,b+3);c.fill();
   }
   c.filter='none';c.globalAlpha=1;
  }
  if(id===18){
   const pattern=[[[17,6,8],[26,-11,4]],[[35,-13,4],[25,0,6],[12,16,7],[-5,25,5],[-21,32,3]],[[32,4,5],[19,-13,3],[6,12,4],[13,35,5],[-11,44,3],[-28,31,4],[-47,50,3],[-67,39,5],[-36,61,6]]][mode];
   for(const [a,b,r] of pattern){c.beginPath();c.arc(x+dir*a,y+b,r,0,2*Math.PI);c.fill()}
  }
  if([12,13,16].includes(id)){
   c.globalCompositeOperation='destination-out';path(c,eye,1.5);c.globalCompositeOperation='source-over';
  }
 }
}
function drawClip(c,clip){
 const [color,form]=clip,img=pictures.details;
 const w=img.width/4,h=img.height/2;
 const jewel=surface();jewel.drawImage(img,w*3+3,h,w-3,h,0,0,210,210);
 jewel.globalCompositeOperation='source-atop';jewel.globalAlpha=.32;jewel.fillStyle=products[19].colors[color].hex;jewel.fillRect(0,0,210,210);
 for(let side=0;side<2;side++){
  if(form!==2&&side!==form)continue;
  c.save();c.translate(face.axis+(side?1:-1)*(face.key==='maya'?247:238),face.key==='maya'?151:192);
  c.scale(side?-1:1,1);c.rotate(-.27);c.shadowColor='#160711bb';c.shadowOffsetY=7;c.shadowBlur=10;
  c.drawImage(jewel.canvas,0,0,210,210,-105,-105,210,210);c.restore();
 }
 jewel.canvas.width=0;
}
function lens(i,l,mode){
 const x=i%S,y=(i/S)|0,[ix,iy,r,p]=irises[face.key][+(x>face.axis)];
 const a=Math.atan2(y-iy,x-ix),d=Math.hypot(x-ix,y-iy);
 const ray=Math.sin(a*56)*.12+Math.sin(a*129+d*.14)*.16;
 return (.55+l*.0045+ray+Math.sin((d-p)*.23)*.18)*(1-(mode?.64:.36)*clamp((d-r+6)/4));
}

// Free ornament strokes use evenly spaced impressions so touch, mouse and
// replay deposit the same marks. Keep the original masks for assisted strokes.
let stampTravel=0,stampIndex=0;
function placeDetails(a,p,q){
 const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
 const spacing=Math.max(3,a.r*(a.id===18?1.22:.63));
 const dab=(cx,cy)=>{
  const crystal=a.id===18,freckle=a.id===13;
  let seed=(Math.round(cx)*131+Math.round(cy)*53+stampIndex++*371+3709)>>>0;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function dot(x,y,r,flow,hard,angle=0,width=100){
   const d={...a,point:width===100?0:1,r:Math.max(1.12,r),flow:a.flow*flow,hard,angle,width};
   line(d,x,y,x,y);
   if(a.sym)line({...d,angle:-angle},2*face.axis-x,y,2*face.axis-x,y)
  }
  if(crystal){
   const shapes=[[[0,0,8],[10,-17,4]],[[0,0,7],[12,-17,5],[18,-32,4],[-17,12,5],[-35,19,3]],[[0,0,7],[18,-18,4],[33,13,6],[9,34,5],[-16,21,4],[-43,30,3],[-38,-9,6],[-55,-20,3]]];
   const scale=a.r/67,dir=cx>face.axis?1:-1;
   for(const [x,y,r] of shapes[a.mode])dot(cx+x*dir*scale,cy+y*scale,r*scale,1,.82);
   return
  }
  const density=(freckle?[12,25,44]:[192,18,57])[a.mode],amount=Math.max(1,Math.round(density*(a.r/(freckle?100:46))**2));
  for(let k=0;k<amount;k++){
   const t=rand()*Math.PI*2,d=k?Math.sqrt(rand()):0,x=cx+Math.cos(t)*d*a.r,y=cy+Math.sin(t)*d*a.r;
   const fade=(.58+.42*rand())*(1-d**4),r=freckle?1.7+rand()**2*3:a.mode===0?.7+rand():1.5+rand()*2;
   if(!freckle&&a.mode===1){dot(x,y,2*r,fade,.4,0,23);dot(x,y,2*r,fade,.4,90,23)}
   else dot(x,y,r,fade,freckle?.19:.53)
  }
 };
 if(!stampIndex){dab(...p);stampTravel=spacing}
 while(stampTravel<=len&&len){
  dab(p[0]+dx*stampTravel/len,p[1]+dy*stampTravel/len);stampTravel+=spacing
 }
 stampTravel-=len
}

// The full-size download is rendered locally. Only compact previews and brush paths are saved.
function compareSheet(){
 const sheet=document.createElement('canvas'),before=surface();
 sheet.width=S*2+6;sheet.height=S+152;
 const c=sheet.getContext('2d');
 before.putImageData(native,0,0);
 c.fillStyle='#2c1e21';c.fillRect(0,0,sheet.width,sheet.height);
 c.filter=lightFilters[save.light];c.drawImage(isTurned()?sculpture.capture(S,true):before.canvas,0,0);c.drawImage(visiblePhoto(),S+6,0);c.filter='none';
 c.fillStyle='#efc599';c.fillRect(S,0,6,S);
 c.textAlign='center';c.font='600 60px Bella, Georgia';c.fillText('Önce',S*.5,S+94);c.fillText('Sonra',S*1.5+6,S+94);
 c.fillStyle='#fff3e3';c.font='italic 60px Bella, Georgia';c.fillText(save.sign||'Maison Bella',S+3,S+94,S-120);
 const a=document.createElement('a');a.download='Maison Bella - '+actorName()+' - Karşılaştırma.png';a.href=sheet.toDataURL();a.click();
}
function reopen(a){
 const change=()=>{
  save.mode=1;save.model=a.model??faces.findIndex(f=>f.name===a.name);save.studioPerson=a.person||null;
  if(a.lighting!==undefined)save.light=a.lighting;save.studio=structuredClone(a.steps);dialog.close();start();
  if(a.lids)setEyes(true);if(a.view)turnFace(a.view.yaw,a.view.pitch);
  toast('Görünümün kopyası serbest stüdyoda açıldı.');
 };
 if(save.studio.length)confirmChange('Stüdyoda açılsın mı?','Serbest moddaki mevcut çalışmanın yerini bu görünümün bir kopyası alacak. Randevun korunur.',change);
 else change();
}
function report(scores){
 const pending=scores.map((v,i)=>[v,i]).filter(([v])=>!done(v));
 if(!pending.length)return '';
 return '<div class="corrections">'+pending.map(([v,i])=>{
  const [k,c]=goal()[i],p=products[k];
  return '<button data-task="'+i+'"><i style="background:'+p.colors[c].hex+'"></i>'+p.label+' · '+p.colors[c].name+'<span>%'+Math.round(v*100)+'</span>'+icon('arrow')+'</button>';
 }).join('')+'</div>';
}
function wireReport(){
 $('#sheet').onclick=compareSheet;
 $$('.corrections button').forEach(b=>b.onclick=()=>{
  dialog.close();$$('.task')[+b.dataset.task].click();
 });
}

function applyLook(steps){
 layers={};jewel=clip=null;
 for(const [id,color,mode,flow,second] of steps){
  if(id===11){jewel=[color,mode];continue}
  if(id===19){clip=[color,mode];continue}
  const ink=new Uint8ClampedArray(S*S*4),finish=new Uint8Array(S*S),m=mask(id,mode);
  const a=rgb(products[id].colors[color].hex),b=second===undefined?a:rgb(products[id].colors[second].hex);
  for(let i=0;i<m.length;i++){
   if(!m[i])continue;
   const x=i%S,y=(i/S)|0;
   let t=0;
   if(id===4)t=clamp((Math.abs(x-face.axis)-71)/139);
   if(id===8)t=clamp(Math.hypot((x-face.lip[0])/126,(y-face.lip[1])/63));
   t=t*t*(3-2*t);
   for(let k=0;k<3;k++)ink[i*4+k]=a[k]+(b[k]-a[k])*t;
   ink[i*4+3]=m[i]*flow/100;finish[i]=mode;
  }
  layers[id]={ink,finish,variant:mode};
 }
 jewels=accessories();
}
function lookbook(){
 modal('<h2>Stil kataloğu</h2><p>Bir görünüm seç. Saç modelin korunur ve ürünler düzenleyebileceğin katmanlar halinde uygulanır. Geri alarak önceki çalışmana dönebilirsin.</p><div class="recipes">'+looks.map(([name,note,steps])=>{
  const shades=steps.filter(s=>[1,3,4,8,9,14].includes(s[0])).map(([i,k])=>'<i style="background:'+products[i].colors[k].hex+'"></i>').join('');
  return '<button><span class="row"><h3>'+name+'</h3><span>'+shades+'</span></span><small>'+note+'</small></button>';
 }).join('')+'</div>');
 $$('.recipes button').forEach((el,i)=>el.onclick=()=>{
  const [name,,steps]=looks[i];
  dialog.close();brief.classList.remove('open');commit({type:'look',steps});
  choose(8,steps.find(x=>x[0]===8)[1]);toast(name+' uygulandı. Katmanlardan düzenleyebilirsin.');
 });
}


function analyzeStrokeReaction(a,completedNow=false){
 if(a?.points&&a.id>=23)return {type:browWarning?'browStop':'browSafe',mood:browWarning?'warn':'happy',care:true};
 if(a?.points&&a.id>=20&&!a.erase&&!a.blend)return {type:['foam','rinse','hydrate'][a.id-20],mood:'happy',care:true};
 if(save.mode)return {type:'freestyle',mood:'happy'};
 if(!a)return null;
 if(a.type==='clear')return {type:'greeting',mood:'hint'};
 if(a.type==='wipe')return {type:'erase',mood:'hint',productId:a.id};
 if(a.type==='style'){
  const extra=commission();
  if(extra.k===10&&a.value===extra.finish)return {type:'taskDone',mood:'happy',productId:10};
  return {type:'happyColor',mood:'happy',productId:10};
 }
 if(a.erase)return {type:'erase',mood:'hint',productId:a.id};
 if(a.blend)return {type:'blend',mood:'happy',productId:a.id};
 const k=a.type==='jewel'?11:a.type==='clip'?19:a.id;
 if(k===undefined||!products[k])return null;
 const tasks=goal();
 const target=tasks.find(([t])=>t===k);
 if(!target){
  if(k===10&&commission().k===10)return {type:'happyColor',mood:'happy',productId:k};
  return {type:'wrongProduct',mood:'warn',productId:k};
 }
 const [tk,tc]=target;
 if(a.type==='jewel'||a.type==='clip'){
  if(!a.value)return {type:'erase',mood:'hint',productId:k};
  if(a.value[0]===tc){
   const allDone=tasks.every(([gk,gc])=>done(evaluate(gk,gc)));
   return {type:allDone?'almostDone':completedNow?'taskDone':'happyColor',mood:'happy',productId:k,targetColor:tc};
  }
  return {type:'wrongColor',mood:'warn',productId:k,targetColor:tc};
 }
 const applied=rgb(a.hex||products[k].colors[a.color].hex);
 const ref=rgb(products[k].colors[tc].hex);
 const colorDist=Math.hypot(applied[0]-ref[0],applied[1]-ref[1],applied[2]-ref[2]);
 if(colorDist>78)return {type:'wrongColor',mood:'warn',productId:k,targetColor:tc};
 const layer=layers[k];
 if(layer){
  const m=mask(k,[13,16,18].includes(k)?(layer.variant||0):0),ink=layer.ink,op=layer.opacity??1;
  let inside=0,outside=0,heavyPx=0,maskPx=0;
  for(let i=0;i<m.length;i+=9){
   const alpha=ink[i*4+3]*op;
   if(m[i]>35)maskPx++;
   if(!alpha)continue;
   if(m[i]>18){
    inside+=alpha;
    if(alpha>232)heavyPx++;
   }else if(![5,6,13,16,18].includes(k)){
    outside+=alpha;
   }
  }
  if(outside>inside*.42&&outside>1800)return {type:'overdone',mood:'warn',productId:k};
  if([0,1,2,3,4,12].includes(k)&&maskPx>0&&(heavyPx/maskPx)>.72&&(a.flow||0)>=88){
   return {type:'overdone',mood:'warn',productId:k};
  }
 }
 const allDone=tasks.every(([gk,gc])=>done(evaluate(gk,gc)));
 if(allDone)return {type:'almostDone',mood:'happy',productId:k,targetColor:tc};
 if(completedNow)return {type:'taskDone',mood:'happy',productId:k,targetColor:tc};
 return {type:'happyColor',mood:'happy',productId:k,targetColor:tc};
}

export function setEyesClosed(v){ eyesClosed = v; }
export function setFace(v){ face = v; }
export function setStyle(v){ style = v; }
export function setMasks(v){ masks = v; }
export function setPreview(v){ preview = v; }
export function setSplitAt(v){ splitAt = v; }
export function snapshotPaintState(){
 return {layers,style,jewel,clip,jewels,native,raw,base,frame,lights,eyesClosed,masks};
}
export function restorePaintState(original){
 ({layers,style,jewel,clip,jewels,native,raw,base,frame,lights,eyesClosed,masks}=original);
}

export {
 asHex, mixPigments, sampling, cancelSample, readSample, samplePaint, mixPanel,
 surface, path, haze, curve, lashes, eyesClosed, remapStroke, setEyes,
 face, style, jewel, clip, masks, layers, native, base, frame, lights, raw, preview, splitAt,
 jewels, dirty, painted,
 mask, setBase, accessories, render, smoothSample, beginStroke, sprayDot, tipDensity,
 line, pressureTip, segment, flush, applyAction, restore, evaluate,
 individualDetail, addDetails, drawClip, lens, placeDetails,
 compareSheet, reopen, report, wireReport, applyLook, lookbook, analyzeStrokeReaction
};
