import {
 $, $$, S, clamp, products, supplies, rooms, furniture, art, lightFilters, dialog, brief, stage, ring, viewAngles
} from './data.js';
import { tone, brushNoise, footfall, playing } from './audio.js';
import { station, triangles } from './world.js';
import {
 sculpture, isTurned, orbitDrag, orbitMode, setOrbitDrag, setOrbitMode, turnFace
} from './scene.js';
import {
 face, layers, preview, setPreview, splitAt, setSplitAt, eyesClosed, setEyes,
 beginStroke, strokeCost, segment, flush, render, painted, sampling, readSample, cancelSample,
 mixPanel, pressureTip
} from './paint.js';
import { toolsUI, hideGuide, showGuide, tipParams, toast, settingsPanel } from './ui.js';
import {
 save, levels, id, config, accessory, sym, lock, erase, blend,
 setErase, setBlend, walking, commit, historyStep, persist, enterRoom, shopRoom
} from './main.js';

let scale=1,tx=0,ty=0,unit=1,current=null,pan=false,space=false,drag=null,raf,points=new Map(),pinch;
let rightMouseDown=false,lastTouchpadWheel=0;
function isTouchpadWheel(e){
 if(e.deltaMode!==0){lastTouchpadWheel=0;return false}
 const hasX=Math.abs(e.deltaX)>0;
 const absWDY=typeof e.wheelDeltaY==='number'?Math.abs(e.wheelDeltaY):0;
 if(!hasX&&absWDY>=120&&absWDY%120===0){lastTouchpadWheel=0;return false}
 const now=performance.now();
 const absY=Math.abs(e.deltaY);
 const fine=(absWDY>0&&absWDY<120)||(absWDY===0&&absY>0&&absY<40);
 if(hasX||fine){lastTouchpadWheel=now;return true}
 return now-lastTouchpadWheel<180;
}

let penHover=null,indicatorFrame=0;
function hideCursor(){
 penHover=null;sculpture?.wand();ring.style.display='none';$('#loupe').hidden=true;$('#outlines').style.display='none'
}
function queueCursor(x,y,touch=false){
 penHover={x,y,touch};
 if(!indicatorFrame)indicatorFrame=requestAnimationFrame(()=>{indicatorFrame=0;updateCursor()})
}
function onSurface(x,y){
 if(isTurned()&&id!==10)return sculpture.project(x,y);
 return [x,y]
}
function outline(u,v,r,tip){
 const angle=(tip.angle||0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 const ratio=tip.point===1?tip.width/100:1,out=[];
 for(let i=0;i<64;i++){
  const t=i*Math.PI/32,a=r*Math.cos(t),b=ratio*r*Math.sin(t);
  let [x,y]=onSurface(u+a*c-b*s,v+a*s+b*c);
  const [cx,cy]=onSurface(u,v);if(Math.hypot(x-cx,y-cy)>r*1.65){x=cx+a*c-b*s;y=cy+a*s+b*c}
  out.push([originX+unit*x,originY+unit*y])
 }
 return out
}
function updateCursor(){
 if(!penHover||accessory()||pan||space||drag||orbitMode||orbitDrag||preview||points.size>1||!$('#shop').hidden||dialog.open)return hideCursor();
 const {x,y,touch}=penHover,tip=current||tipParams(),point=current?.points.at(-1)||coords(x,y);
 if(!point)return hideCursor();
 const [u,v]=id===10&&isTurned()?[(x-originX)/unit,(y-originY)/unit]:point;
 const [sx,sy]=onSurface(u,v),cx=originX+unit*sx,cy=originY+unit*sy,r=current?pressureTip(current,current.points.length-1).r:config().size;
 const shape=outline(u,v,r,tip);
 const svg=$('#outlines'),path=pts=>'M'+pts.map(a=>a.map(q=>q.toFixed(2)).join(',')).join('L')+'Z';
 svg.style.display='block';$('#primaryEdge').setAttribute('d',path(shape));
 const mid=[8,9,15].includes(id)?face.lip[0]:face.axis;
 $('#twinEdge').setAttribute('d',sym&&!(id===10&&isTurned())?path(outline(2*mid-u,v,r,tip)):'');
 Object.assign(ring.style,{display:'block',left:cx+'px',top:cy+'px'});
 ring.classList.toggle('touch',touch);
 ring.style.setProperty('--ink',erase?'white':config().hex||products[id].colors[config().color].hex);
 sculpture?.wand(sx,sy,touch);
 const lens=$('#loupe');
 lens.hidden=!save.lens;
 if(!save.lens)return;
 const diam=lens.offsetWidth,half=diam/2;
 const left=innerWidth>900?$('#brief').getBoundingClientRect().right+12:6;
 const right=innerWidth>900?$('#kit').getBoundingClientRect().left-12:innerWidth-6;
 const bottom=(innerWidth<=900?$('#kit').getBoundingClientRect().top-stage.getBoundingClientRect().top:stage.clientHeight)-6;
 let lx=cx+half+40,ly=cy-half-32;
 if(lx+half>right)lx=cx-half-40;
 if(ly<half)ly=cy+half+32;
 lens.style.left=clamp(lx-half,left,Math.max(left,right-diam))+'px';
 lens.style.top=clamp(ly-half,6,Math.max(6,bottom-diam))+'px';
 const g=lens.getContext('2d'),k=2.75,mag=unit*k,side=diam/mag;
 g.save();g.scale(lens.width/diam,lens.height/diam);
 g.fillStyle='#281f21';g.fillRect(0,0,diam,diam);
 g.filter=lightFilters[save.light];if(sculpture){
  const c=sculpture.canvas,d=c.width/stage.clientWidth,z=diam/k;
  g.drawImage(c,(cx-z/2)*d,(cy-z/2)*d,z*d,z*d,0,0,diam,diam)
 }else g.drawImage(art,sx-side/2,sy-side/2,side,side,0,0,diam,diam);g.filter='none';
 g.beginPath();for(const [a,b] of shape)g.lineTo(half+(a-cx)*k,half+(b-cy)*k);
 g.closePath();
 for(let d of [-1,1]){
  g.moveTo(half+d*3,half);g.lineTo(half+d*10,half);
  g.moveTo(half,half+d*3);g.lineTo(half,half+d*10)
 }
 g.strokeStyle='#26192196';g.lineWidth=2.2;g.stroke();g.strokeStyle='#fff9ee';g.lineWidth=1;g.stroke();g.restore()
}

// Share the salon footprints with the pets and allow extra clearance for turns.
const fixed=[
 [-.73,.73,-1.13,.46],[.28,1.14,-.58,.2],[-2.03,2.03,-3.9,-2.53],[2.82,5.5,1.72,3.18],
 [4.18,5.56,-1.72,.82],[-5.55,-4.65,-3.72,-2.75],[2.18,3.12,-3.72,-2.75],
 [-4.55,-2.65,2.75,3.9],[-4.72,-3.38,-3.78,-2.42]
];
const trolley=[-2.02,-.94,-1.02,.02],pump=[1.12,2.18,-1.17,-.15],cabinet=[-3.15,-1.95,-3.9,-2.85];
export function allowed(u,v,margin=0){
 if(v>3.5-margin){
  if(margin||!rooms.some(r=>save.rooms[r.key]))return false;
  if(v<4.26)return Math.abs(u-.85)<.56;
  if(v<5.58)return Math.abs(u)<5.36;
  const room=rooms.find(r=>Math.abs(u-r.x)<(v<6.32?.56:1.55));
  if(!room||!save.rooms[room.key]||v>9.46)return false;
  const x=u-room.x;
  if(room.key==='lounge')return v<8.01;
  if(room.key==='wash')return v<8.88&&(v<7.43||x>.1);
  return v<9.18&&(Math.abs(v-7.95)>.69||Math.abs(x)>1.07);
 }
 if(Math.abs(u)>5.3-margin||v< -3.35+margin)return false;
 function block([l,r,b,t]){return u>l-margin&&u<r+margin&&v>b-margin&&v<t+margin}
 if(fixed.some(block)||save.shop.tools&&block(trolley)||save.shop.air&&block(pump)||save.shop.cabinet&&block(cabinet))return false;
 return !furniture.some(({key,x,z,space})=>space&&save.decor[key]&&
  Math.abs(x-u)<space[0]+.28+margin&&Math.abs(z-v)<space[1]+.28+margin);
}

// Perspective view at the player's eye height. Movement is relative to gaze.
function createTour(T,host,redraw,hit,activate){
 const camera=new T.PerspectiveCamera(67,1,.038,44);
 camera.rotation.order='YXZ';
 let enabled=false,yaw=0,pitch=-.13,x=0,z=2.85,frame=0,previous=0,distance=0;
 const keys=new Set(),movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const canMove=()=>enabled&&!walking&&!dialog.open&&!$('#shop').hidden&&!shopRoom?.isWindowView?.()&&!shopRoom?.isCoffeeSeated?.();
 function resize(){
  camera.aspect=host.clientWidth/host.clientHeight||1;
  camera.fov=camera.aspect<.82?82:67;camera.updateProjectionMatrix();position()
 }
 function position(){
  camera.position.set(x,1.59+Math.sin(distance*6)*.012,z);
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
 }
 function look(dx,dy,a,b){yaw=a-dx*.0048;pitch=clamp(b-dy*.0045,-1.15,1.08);position();redraw()}
 function reset(){x=0;z=2.85;yaw=0;pitch=-.13;distance=0;resize()}
 function clear(){keys.clear();cancelAnimationFrame(frame);frame=0;previous=0}
 function toggle(){
  if(walking||dialog.open||$('#shop').hidden)return;
  if(enabled){
   if(shopRoom?.isCoffeeSeated?.())shopRoom.closeCoffeeSeat();
   if(shopRoom?.isWindowView?.())shopRoom.closeWindowView();
  }
  enabled=!enabled;clear();$('#shop').classList.toggle('inside',enabled);
  $('#tour').textContent=enabled?'Genel bakış':'Dükkânı gez';
  $('#tour').setAttribute('aria-pressed',enabled);$('#overObject').hidden=true;
  if(enabled)reset();
  redraw()
 }
 function step(t){
  frame=0;
  if(!canMove()||!keys.size){clear();return}
  const dt=previous?Math.min(.085,(t-previous)/1000):.016;previous=t;
  const press=(a,b)=>Number(keys.has(a)||keys.has(b));
  const u=press('KeyD')-press('KeyA'),v=press('KeyW','ArrowUp')-press('KeyS','ArrowDown');
  yaw+=(press('ArrowLeft')-press('ArrowRight'))*dt*1.84;
  const speed=dt*2.12/Math.max(1,Math.hypot(u,v));
  const xx=x+speed*(u*Math.cos(yaw)-v*Math.sin(yaw)),zz=z-speed*(v*Math.cos(yaw)+u*Math.sin(yaw));
  const lastBeat=Math.floor(distance/.62);
  if(allowed(xx,z)){distance+=Math.abs(xx-x);x=xx}
  if(allowed(x,zz)){distance+=Math.abs(zz-z);z=zz}
  if(Math.floor(distance/.62)!==lastBeat)footfall(lastBeat);
  position();redraw();frame=requestAnimationFrame(step)
 }
 function down(code){
  if(!canMove())return;
  keys.add(code);if(!frame)frame=requestAnimationFrame(step);
  $('#overObject').hidden=true
 }
 window.addEventListener('keydown',e=>{
  if(dialog.open||$('#shop').hidden||walking||e.altKey||e.metaKey||e.ctrlKey)return;
  if(!e.repeat&&e.code==='KeyV'){
   if(shopRoom?.isCoffeeSeated?.())shopRoom.closeCoffeeSeat();
   if(shopRoom?.isWindowView?.())shopRoom.closeWindowView();
   return toggle();
  }
  if(!enabled)return;
  if((e.code==='KeyF'||e.code==='Space')&&!e.repeat){
   if(shopRoom?.isCoffeeSeated?.()){e.preventDefault();shopRoom.sipCoffee();return}
   if(e.code==='KeyF'){
    if(shopRoom?.closeWindowView?.())return;
    return activate(hit({clientX:host.clientWidth/2,clientY:host.clientHeight/2}));
   }
  }
  if(movement.includes(e.code)){if(shopRoom?.isWindowView?.()||shopRoom?.isCoffeeSeated?.())return;e.preventDefault();down(e.code)}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clear);
 $('#tour').onclick=toggle;
 function placeAvatar(model){
  model.position.set(x,camera.position.y-1.59,z);
  model.rotation.y=yaw+Math.PI;
 }
 return {camera,placeAvatar,get enabled(){return enabled&&!walking},get orientation(){return [yaw,pitch]},look,resize,reset,fix(){if(!allowed(x,z))reset()}}
}


let originX=0,originY=0;
function layout(){
 const w=stage.clientWidth,h=stage.clientHeight,small=innerWidth<=900;
 const mid=small?w/2:($('#brief').getBoundingClientRect().right+$('#kit').getBoundingClientRect().left)/2;
 const width=small?w:$('#kit').getBoundingClientRect().left-$('#brief').getBoundingClientRect().right;
 const size=Math.min(h*1.07,width*1.68)*scale;
 unit=size/S;tx=clamp(tx,-(scale-1)*size/scale*.54,(scale-1)*size/scale*.54);
 ty=clamp(ty,-(scale-1)*size/scale*.55,(scale-1)*size/scale*.55);
 originX=mid-size/2+tx;originY=h*.47-size*.465+ty+(document.body.dataset.chair?(innerWidth<=900?29:32):0);
 art.style.width=size+'px';art.style.transform='translate('+originX+'px,'+originY+'px)';
 $('#guide').style.cssText=art.style.cssText;
 const sculpt=$('#sculpt');sculpt.style.filter=art.style.filter;sculpture?.resize();
 $('#zoom').textContent=+scale.toFixed(1)+'×';$('#in').disabled=scale>=(save.shop.mirror?6:4);$('#out').disabled=scale<=1;
 $('#split').style.left=originX+splitAt*size+'px';
 if(penHover)queueCursor(penHover.x,penHover.y,penHover.touch);
}
function coords(x,y){
 const u=(x-originX)/unit,v=(y-originY)/unit;
 if(id===10&&isTurned())return sculpture.hairPoint(u,v)?.paint||null;
 if(isTurned())return u>=0&&v>=0&&u<=S&&v<=S?sculpture.hit(u,v):null;
 return [Math.round(u),Math.round(v)]
}
function zoomBy(factor,x,y){
 const old=scale;scale=clamp(scale*factor,1,save.shop.mirror?6:4);
 if(scale<1.04)scale=1;
 if(x!==undefined){const ratio=scale/old;tx+=(x-originX-unit*S*.5)*(1-ratio);ty+=(y-originY-unit*S*.465)*(1-ratio)}
 else{tx*=scale/old;ty*=scale/old}
 layout();
}
function focusArea(){
 let [x,y]=[8,9,15].includes(id)?face.lip:[4,5,6,7,12,14,16,17,18].includes(id)?[face.axis,face.eye[0][1]-20]:id===10||id===19?[face.axis,265]:[face.axis,619];
 [x,y]=onSurface(x,y);
 tx=(S*.5-x)*unit;ty=(S*.465-y)*unit;layout();
}

function toggleCompare(){
 setPreview(!preview);setSplitAt(.5);$('#split').style.display=preview?'block':'none';toolsUI();layout();render();
 if(preview)toast('Karşılaştırmak için çizgiyi kaydır.');
}

function drawTo(p,device){
 const last=current.points.at(-1);
 if(current.wear){
  // Keep the displaced coordinates in the stroke for identical undo/redo.
  const slip=current.wear*Math.min(4,current.r*.09);
  p=[Math.round(p[0]+slip*Math.sin(p[1]/31)),Math.round(p[1]+slip*Math.cos(p[0]/29))];
 }
 if(last&&last[0]===p[0]&&last[1]===p[1])return;
 const pressure=device?.pointerType==='pen'&&device.pressure>0?Math.round(device.pressure*100):current.force?.at(-1);
 if(pressure!==undefined){current.force??=Array(current.points.length).fill(100);current.force.push(pressure)}
 current.points.push(p);segment(current,last||p,p,current.points.length-1);
 if(painted&&usage(current)?.exhausted){finishStroke();return}
 if(last&&playing)brushNoise(Math.hypot(last[0]-p[0],last[1]-p[1]),current);
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;flush()});
}
function moveSplit(x){setSplitAt(clamp((x-originX)/(S*unit)));layout();if(!sculpture)render()}
function local(e){return [e.clientX,e.clientY-stage.getBoundingClientRect().top]}
function usage(a){
 if(save.mode||a.erase||a.blend)return;
 const spec=supplies[a.id],level=levels(a.id);
 if(!spec.tool&&!spec.stock)return;
 const cost=strokeCost(spec.capacity);
 const stock=spec.stock?Math.max(0,level.stock-cost.stock):level.stock;
 const tool=spec.tool?Math.max(0,level.tool-cost.tool):level.tool;
 return {stock,tool,exhausted:!stock||!tool};
}
function finishStroke(){
 if(!current)return;
 flush();const a=current;current=null;
 if(painted){
  const used=usage(a);
  if(used)Object.assign(levels(a.id),{stock:used.stock,tool:used.tool});
  commit(a,true);
  if(used?.exhausted)toast(used.stock?'Araç eskidi · Yenile':'Tükendi · Ürünü doldur');
 }else toast(a.erase?'Bu bölgede seçili üründen yok.':products[a.id].tip);
}
let tap=null;
function startMark(x,y,device){
 sculpture?.neutral();
 const point=coords(x,y);if(!point)return;
 const {size,flow,color,mode}=config();
 const level=levels(id);
 const limited=!save.mode&&!erase&&!blend;
 if(limited&&!level.stock)return toast('Tükendi · Sarf Malzeme & Yenileme bölümünden doldur.');
 if(limited&&!level.tool)return toast('Araç eskidi · Kullanmadan önce yenile.');
 if(layers[id]?.opacity===0){commit({type:'opacity',id,value:1});toast('Katman görünür hale geldi.')}
 current={...tipParams(),freeDots:!lock&&!erase&&!blend&&[13,16,18].includes(id),id,blend,hex:config().hex,closed:eyesClosed,color,mode,r:size,flow:save.shop.tools||save.mode||lock?flow:flow*.7,sym,lock,erase,points:[]};
 if(limited&&level.tool<25)current.wear=1-level.tool/32;
 beginStroke(current);drawTo(point,device)
}
function touchSpan(){
 const [[a,b],[c,d]]=[...points.values()];
 return {size:Math.max(1,Math.hypot(a-c,b-d)),x:(a+c)*.5,y:(b+d)*.5}
}

export function setPan(v){ pan = v; }
export function resetViewport(){ scale=1; tx=ty=0; layout(); }

export function initPlayerControls(){
$('#zoom').onclick=()=>{scale=1;tx=ty=0;layout()};
$('#in').onclick=()=>{zoomBy(1.4);focusArea()};$('#out').onclick=()=>zoomBy(1/1.4);
window.addEventListener('resize',layout);
stage.onwheel=e=>{
 e.preventDefault();
 const x=e.clientX,y=e.clientY-stage.getBoundingClientRect().top;
 if(e.ctrlKey){
  zoomBy(clamp(Math.exp(-e.deltaY*.01),.75,1.35),x,y);
  return;
 }
 const rightHeld=rightMouseDown||Boolean(e.buttons&2);
 if(rightHeld){
  if(e.deltaY)zoomBy(e.deltaY>0?1/1.14:1.14,x,y);
  return;
 }
 if(isTouchpadWheel(e)){
  if(scale>1){
   tx-=e.deltaX;ty-=e.deltaY;layout();
  }else if(sculpture){
   turnFace(viewAngles.yaw-e.deltaX*.18,viewAngles.pitch-e.deltaY*.12);
  }
  return;
 }
 if(accessory()||preview||!e.deltaY)return;
 const radius=$('#radius'),min=+radius.min||1,max=+radius.max||142;
 const step=config().size<=16?2:config().size<=50?4:6;
 radius.value=clamp(config().size+(e.deltaY<0?step:-step),min,max);
 radius.dispatchEvent(new Event('input'));
 if(!sampling&&!pan&&!space)queueCursor(x,y,false);
};
window.addEventListener('pointerdown',e=>{if(e.button===2)rightMouseDown=true},true);
window.addEventListener('pointerup',e=>{if(e.button===2)rightMouseDown=false},true);
window.addEventListener('pointercancel',()=>{rightMouseDown=false},true);
stage.oncontextmenu=e=>e.preventDefault();

$('#compare').onclick=toggleCompare;
$('#eyes').onclick=()=>setEyes(!eyesClosed);

stage.onpointerdown=e=>{
 hideGuide();
 if(e.button>2)return;
 if(sampling){if(e.button===0)readSample(...local(e));else cancelSample();e.preventDefault();return}
 stage.setPointerCapture(e.pointerId);
 const [x,y]=local(e);points.set(e.pointerId,[x,y]);
 if(points.size>1){
  tap=null;finishStroke();drag=null;setOrbitDrag(null);pinch=touchSpan();hideCursor();return
 }
 pinch=null;
 if(preview)return moveSplit(x);
 if(sculpture&&(e.button===2||orbitMode&&!space)){setOrbitDrag([x,y,viewAngles.yaw,viewAngles.pitch]);hideCursor();return}
 if(space||pan||e.button===1){drag=[x-tx,y-ty];hideCursor();return}
 if(accessory())return toast(products[id].tip);
 if(eyesClosed&&[14,17].includes(id))setEyes(false);
 if(e.pointerType==='touch')tap=[x,y];
 else startMark(x,y,e);
 queueCursor(x,y,e.pointerType==='touch')
};
stage.onpointermove=e=>{
 const [x,y]=local(e);
 if(points.has(e.pointerId))points.set(e.pointerId,[x,y]);
 if(points.size>1){
  const pair=touchSpan();
  if(pinch){
   zoomBy(pair.size/pinch.size,pinch.x,pinch.y);
   tx+=pair.x-pinch.x;ty+=pair.y-pinch.y;layout()
  }
  pinch=pair;return
 }
 if(pinch)return;
 if(preview){if(points.has(e.pointerId))moveSplit(x);return}
 if(orbitDrag){turnFace(orbitDrag[2]+(x-orbitDrag[0])*.24,orbitDrag[3]+(y-orbitDrag[1])*.12);return}
 if(orbitMode&&!drag)return;
 if(drag){tx=x-drag[0];ty=y-drag[1];layout();return}
 if(tap&&Math.hypot(x-tap[0],y-tap[1])>3){startMark(...tap);tap=null}
 if(current){
  const p=coords(x,y),last=current.points.at(-1),speed=(save.speed||85)/100;
  if(!p||id===10&&Math.abs(last[0]-p[0])>S/2){finishStroke();hideCursor();return}
  drawTo(p.map((n,k)=>Math.round(last[k]+speed*(n-last[k]))),e)
 }
 if(!sampling&&!pan&&!space&&!accessory())queueCursor(x,y,e.pointerType==='touch')
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
 if(!points.delete(e.pointerId))return;
 if(!points.size)pinch=null;
 if(tap&&e.type==='pointerup')startMark(...tap);
 tap=null;
 if(current&&e.type==='pointerup'){const p=coords(...local(e));if(p)drawTo(p)}
 drag=null;setOrbitDrag(null);finishStroke();
 if(e.pointerType==='touch'||e.type!=='pointerup')hideCursor();
 else if(!points.size)queueCursor(...local(e))
};
stage.onpointerleave=hideCursor;
document.onkeydown=e=>{
 if(e.key==='Escape'){
  if(e.repeat)return;
  if(dialog.open){e.preventDefault();dialog.close();return}
  if(!$('#shop').hidden){
   e.preventDefault();
   if(walking){$('#skip').click();return}
   if(shopRoom?.closeCoffeeSeat?.())return;
   if(shopRoom?.closeWindowView?.())return;
   if($('#shop').classList.contains('inside')){$('#tour').click();return}
   settingsPanel();
   return;
  }
  if(current)return;
  e.preventDefault();
  if(sampling){cancelSample();return}
  if(preview){toggleCompare();return}
  enterRoom();
  return;
 }
 if(dialog.open||current)return;
 if(!$('#shop').hidden){
  if(e.code==='KeyH'&&!walking&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('#shopHelp').click();
  return
 }
 if(e.ctrlKey||e.metaKey){
  if(['z','y'].includes(e.key.toLowerCase())){e.preventDefault();historyStep(e.key.toLowerCase()==='y'||e.shiftKey)}
 }else if(e.code==='Space'&&(e.target===document.body||e.target.matches('button:focus:not(:focus-visible)'))){space=true;toolsUI();e.preventDefault()}
 else if(e.code==='KeyC')mixPanel();
 else if(e.code==='KeyM')$('#lens').click();
 else if(e.code==='KeyQ')$('#turnLeft').click();
 else if(e.code==='KeyE')$('#turnRight').click();
 else if(e.code==='KeyR')$('#turnMode').click();
 else if(e.code==='Digit0')$('#straight').click();
 else if(e.code==='KeyB')$('#blend').click();
 else if(e.code==='KeyH')$('#hint').click();
 else if(e.code==='KeyF')$('#wandToggle').click();
 else if(e.code==='KeyG')setEyes(!eyesClosed);
 else if(e.key==='['||e.key===']'){$('#radius').value=config().size+(e.key===']'?5:-5);$('#radius').dispatchEvent(new Event('input'))}
};
document.onkeyup=e=>{if(e.code==='Space'){space=false;toolsUI()}};
window.onblur=()=>{rightMouseDown=false;space=false;finishStroke();tap=pinch=drag=null;setOrbitDrag(null);points.clear();hideCursor()};
}

export {
 createTour, isTouchpadWheel, penHover, hideCursor, queueCursor, onSurface, outline, updateCursor,
 scale, tx, ty, unit, originX, originY, current, pan, space, drag, points,
 layout, coords, zoomBy, focusArea, toggleCompare, drawTo, moveSplit, local,
 finishStroke, startMark, touchSpan
};
