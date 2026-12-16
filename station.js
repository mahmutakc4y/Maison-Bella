// The chair, rolling tray and the artist's hand live in the shop's world coordinates.
let station=null;
function gripHand(T,parent,k){
 const hand=new T.Group();parent.add(hand);hand.rotation.y=-.38;
 const depth=k===8?.088:k===6||k===17?.105:.128;hand.scale.setScalar(.79);
 hand.position.set(0,-depth,0);
 const glove=new T.MeshStandardMaterial({color:0x522537,roughness:.56});
 const gold=new T.MeshStandardMaterial({color:0xe6bd81,metalness:.64,roughness:.23});
 const cuff=new T.MeshStandardMaterial({color:0x28202a,roughness:.83});
 function bead(x,y,z,w,h,d,mat=glove){
  const o=new T.Mesh(new T.SphereGeometry(1,22,16),mat);o.scale.set(w,h,d);o.position.set(x,y,z);hand.add(o);return o
 }
 function digit(coords,r){
  const path=new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a)));
  const g=new T.TubeGeometry(path,24,r,12,false);hand.add(new T.Mesh(g,glove));
  bead(...coords.at(-1),r,r,r);
 }
 bead(.034,-.055,.031,.037,.064,.025).rotation.x=-.42;
 bead(.024,-.04,.042,.029,.048,.024).rotation.z=.57;
 for(let i=0;i<4;i++){
  const y=-.019*i;
  digit([[.053,y-.023,.026],[.039,y+.005,.011],[.019,y+.015,-.005],[.002,y+.014,-.012],[-.01+i*.004,y+.005,-.004]],.0092-i*.00057)
 }
 digit([[.033,-.064,.043],[.004,-.038,.032],[-.01,-.016,.02],[-.003,.001,.013]],.012);
 const sleeve=new T.Mesh(new T.CylinderGeometry(.038,.071,.53,40),cuff);
 hand.add(sleeve);sleeve.position.set(.043,-.335,.14);sleeve.rotation.x=-.35;
 const seam=new T.Mesh(new T.TorusGeometry(.038,.0019,10,48),gold);hand.add(seam);seam.position.set(.042,-.093,.051);seam.rotation.x=1.23;
 return hand
}
function makeStation(T,world){
 const {scene,renderer}=world;
 const rack=new T.Group();rack.position.set(.638,1.222,-.177);rack.rotation.y=-.09;scene.add(rack);
 rack.userData.use='station';
 const metal=0xd8aa70,mahogany=0x5a3333,ink=0x352026;
 function add(p,g,c,x,y,z){
  const m=c.isMaterial?c:new T.MeshStandardMaterial({color:c,metalness:c===metal?.54:.08,roughness:.44});
  const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o
 }
 const box=(p,x,y,z,w,h,d,c)=>add(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const rod=(p,x,y,z,r,h,c,end=r)=>add(p,new T.CylinderGeometry(r,end,h,20),c,x,y,z);
 const board=box(rack,0,0,0,.676,.687,.043,mahogany);
 for(const x of [-.315,.315]){
  box(rack,x,-.719,.008,.023,.906,.034,metal);
  for(const z of [-.128,.145])rod(rack,x,-1.158,z,.042,.03,ink).rotation.z=Math.PI/2;
  box(rack,x,-1.12,0,.035,.043,.319,metal)
 }
 for(const y of [-.352,-.704,-1.07])box(rack,0,y,.016,.688,.034,.359,mahogany);
 for(let row=0;row<4;row++){
  box(rack,0,.16-row*.161,.05,.679,.008,.105,metal);
 }
 for(const x of [-.338,.338])box(rack,x,0,.028,.012,.695,.103,metal);
 box(rack,0,.344,0,.695,.012,.079,metal);
 const cells=[],targets=[],ray=new T.Raycaster(),pointer=new T.Vector2();
 const order=[8,9,15,1,4,0,2,3,5,6,7,12,13,16,17,14,18,10,11,19];
 const backing=document.createElement('canvas');backing.width=1800;backing.height=1800;
 const g=backing.getContext('2d');
 g.fillStyle='#4c3031';g.fillRect(0,0,1800,1800);
 for(let n=0;n<20;n++){
  const row=Math.floor(n/5),col=n%5,k=order[n],product=products[k],x=(col-2)*.13,y=.244-row*.161;
  const px=(x/.65+.5)*1800,py=(.5-y/.644)*1800;
  g.fillStyle='#301a23';g.beginPath();g.roundRect(px-166,py-214,332,428,21);g.fill();
  const grad=g.createLinearGradient(0,py-200,0,py+106);
  grad.addColorStop(0,'#fbddbc');grad.addColorStop(1,'#bc8474');
  g.fillStyle=grad;g.beginPath();g.roundRect(px-156,py-203,312,308,16);g.fill();
  g.textAlign='center';g.textBaseline='middle';g.font='bold 52px Manrope, Arial';
  g.fillStyle='#fff7e9';g.fillText(product.label,px,py+157,308);
  const item=new T.Group();item.position.set(x,y+.014,.061);rack.add(item);
  const tone=product.colors[product.base].hex;
  if([1,2,3,4,16,14].includes(k)){
   for(const [r,z,c] of [[.048,0,ink],[.046,.006,metal],[.041,.009,ink],[.038,.012,tone]]){
    const d=rod(item,0,0,z,r,.007,c);d.rotation.x=Math.PI/2
   }
   if(k===4)for(let j=0;j<3;j++)box(item,.022*(j-1),0,.018,.019,.049,.005,product.colors[3+j*2].hex)
   }else if(k===19){
   for(let j=-3;j<=3;j++)add(item,new T.OctahedronGeometry(.013,1),j%2?metal:0xfff3db,j*.012,j*.007,.012);
  }else if(k===18){
   for(let j=-1;j<=1;j++)add(item,new T.OctahedronGeometry(j?.015:.022,0),j?0x79a6bf:0xf3edd3,j*.029,j*.016,.012);
  }else if(k===11){
   for(const s of [-1,1]){
    add(item,new T.TorusGeometry(.018,.0025,8,24),metal,s*.023,.014,0);
    for(let l=0;l<3;l++)add(item,new T.OctahedronGeometry(.008,1),l===1?tone:metal,s*.023,-.008-l*.012,0)
   }
  }else{
   const brush=[10,12,6,17,9].includes(k);
   const pencil=[5,7,15,13].includes(k);
   const w=pencil?.006:brush?.011:.017;
   rod(item,0,-.016,0,w,.062,k===8?0x69152b:ink);
   for(const h of [-.04,.012])rod(item,0,h,0,w+.0008,.005,metal);
   rod(item,0,.021,0,w*.72,.017,metal);
   if(k===0)box(item,0,-.009,.002,.042,.062,.034,0xe9b891);
   if(k===10)box(item,0,.035,0,.063,.031,.015,0x733629);
   else rod(item,0,.04,0,pencil?.0001:w*.71,.027,k===8?0xbd253d:tone,pencil?.005:w*.75);
   item.rotation.z=-.23
  }
  const target=box(rack,x,y,.092,.129,.159,.018,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  target.userData.k=k;cells[k]={item,target};targets.push(target)
 }
 const map=new T.CanvasTexture(backing);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 add(rack,new T.PlaneGeometry(.65,.644),new T.MeshBasicMaterial({map}),0,.003,.023);
 const frame=box(rack,0,0,.103,.129,.159,.002,new T.MeshBasicMaterial({color:0xffeda4,opacity:.28,transparent:true,depthWrite:false}));frame.visible=false;
 const view=new T.PerspectiveCamera(36,1,.016,30);
 let mode='off',mix=0,anim=0,held=null,hover=-1,flight=null;
 const prompt=$('#toolPrompt'),tools=$('#chairTools');
 const smooth=t=>t*t*(3-2*t);
 function mark(k){
  hover=k;frame.visible=k>=0;
  if(frame.visible){frame.position.copy(cells[k].target.position);frame.position.z+=.015}
  prompt.textContent=k>=0?products[k].label+'  ·  Eline al':'Sehpadan bir ürün al';
  stage.style.cursor=k>=0?'pointer':'default'
 }
 function state(m){
  mode=m;
  if(m==='off')delete document.body.dataset.chair;
  else document.body.dataset.chair=m;
  tools.hidden=!['face','tray'].includes(m);prompt.hidden=m!=='tray';
  tools.innerHTML=icon(m==='tray'?'left':'brush')+(m==='tray'?'Koltuğa yaklaş':'Sehpaya uzan')+' <kbd>Tab</kbd>';
  if(m==='tray')mark(-1);
  if(m==='face')toolsUI();else if(m!=='off')sculpture?.wand();
  if(m!=='off')layout()
 }
 function framing(aspect){
  const portrait=aspect<.97;
  const extent=portrait?Math.max(.96,.80/aspect):Math.max(1.01,1.72/aspect);
  const centre=portrait?.65:aspect<1.23?.297:.254;
  return {centre,extent}
 }
 function stageCamera(screen,w,h){
  const aspect=w/h,{centre,extent}=framing(aspect);
  const distance=extent/(2*Math.tan(Math.PI*.1));
  view.position.set(centre,1.246,distance-.09).lerp(screen.position,1-mix);
  view.quaternion.identity().slerp(screen.quaternion,1-mix);
  const m=screen.projectionMatrix.elements;
  const tangent=Math.tan(Math.PI*.1),l=(a,b)=>.016*(a+(b-a)*mix);
  view.projectionMatrix.makePerspective(l((m[8]-1)/m[0],-tangent*aspect),l((m[8]+1)/m[0],tangent*aspect),l((m[9]+1)/m[5],tangent),l((m[9]-1)/m[5],-tangent),.016,30);
  view.projectionMatrixInverse.copy(view.projectionMatrix).invert();view.updateMatrixWorld()
 }
 function render(screen,w,h){
  // Roll the cart beside the artist to keep the orbit around the head clear.
  const travel=1-mix;rack.position.set(.638+.54*travel,1.222,-.177+.92*travel);
  if(mode==='off'||mode==='face')return false;
  stageCamera(screen,w,h);renderer.render(scene,view);return true
 }
 function motion(duration,fn,end){
  cancelAnimationFrame(anim);const start=performance.now();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)duration=1;
  function tick(now){
   const f=clamp((now-start)/duration);fn(f);sculpture.display();
   if(f<1)anim=requestAnimationFrame(tick);else{anim=0;end();sculpture.display()}
  }
  anim=requestAnimationFrame(tick)
 }
 function disposeFlight(){
  if(flight){flight.removeFromParent();flight.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});flight=null}
 }
 function leave(){
  cancelAnimationFrame(anim);anim=0;disposeFlight();state('off');mix=0;sculpture?.wand();
  rack.position.set(.638,1.222,-.177);frame.visible=false;held=null;cells.forEach(c=>c.item.visible=true)
 }
 function ready(){
  board.material.color.setHex(save.shop.tools?0x221b20:mahogany);
  held=id;state('face');sculpture.display()
 }
 function open(arrival=false){
  if(save.mode||mode==='moving')return;
  if(preview)toggleCompare();hideCursor();hideGuide();
  if(!arrival)turnFace(0,0);
  frame.visible=false;
  if(held!=null)cells[held].item.visible=true;
  if(arrival){mix=1;state('tray');sculpture.display();return}
  state('moving');motion(430,f=>mix=smooth(f),()=>state('tray'))
 }
 function take(k,color,guide=false){
  if(mode!=='tray')return;
  if(color!==undefined){settings[k].color=color;settings[k].hex=null}
  const cell=cells[k];held=k;frame.visible=false;
  const obj=makeApplicator(T,k,{hex:settings[k].hex||products[k].colors[settings[k].color].hex,mode:settings[k].mode,point:0});
  const parts=obj.children.slice();parts.forEach(o=>o.visible=false);
  gripHand(T,obj,k);flight=obj;scene.add(obj);
  const start=cell.item.getWorldPosition(new T.Vector3());
  state('moving');
  motion(795,f=>{
   const reach=smooth(clamp(f/.36)),pull=smooth(clamp((f-.36)/.64));
   if(f>=.36&&cell.item.visible){parts.forEach(o=>o.visible=true);cell.item.visible=false;tone(523,0,.15,.03)}
   obj.position.copy(start);
   obj.position.y+=.058-(1-reach)*.51-.122*pull;
   obj.position.x+=.07*(1-reach)-start.x*pull+.074*pull;
   obj.position.z+=.27*(1-reach)+Math.sin(pull*Math.PI)*.19-.15*pull;
   obj.rotation.set(-.53+.2*reach,0,.44+.29*pull);
   mix=1-smooth(clamp((f-.42)/.58))
  },()=>{
   disposeFlight();mix=0;state('face');choose(k,color);
   if(guide&&!accessory())showGuide();
   brief.classList.remove('open');sculpture.display()
  })
 }
 function get(e){
  const rect=stage.getBoundingClientRect();
  pointer.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
  ray.setFromCamera(pointer,view);
  return ray.intersectObjects(targets,false)[0]?.object.userData.k??-1
 }
 function project(k){
  const p=cells[k].target.getWorldPosition(new T.Vector3()).project(view),b=stage.getBoundingClientRect();
  return [b.left+(p.x+1)*.5*b.width,b.top+(1-p.y)*.5*b.height]
 }
 for(const type of ['pointerdown','pointermove','pointerup','wheel']){
  stage.addEventListener(type,e=>{
   if(mode!=='tray'&&mode!=='moving')return;
   e.stopImmediatePropagation();e.preventDefault();
   if(mode==='moving')return;
   const k=get(e);
   if(type==='pointermove'&&hover!==k){mark(k);sculpture.display()}
   if(type==='pointerdown'&&k>=0)take(k);
  },{capture:true,passive:false})
 }
 function toggle(){if(mode==='tray')take(held??id);else if(mode==='face')open()}
 tools.onclick=toggle;
 document.addEventListener('keydown',e=>{
  if(dialog.open||mode==='off'||current||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Tab'||e.code==='Escape'&&mode==='tray'){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)toggle()
  }else if(mode==='tray'&&(e.code==='KeyE'||e.code==='Enter')&&hover>=0){
   e.preventDefault();e.stopImmediatePropagation();take(hover)
  }else if(mode==='moving'||mode==='tray')e.stopImmediatePropagation()
 },true);
 return {ready,leave,take,open,render,project,rack,frame:framing,get mode(){return mode},get busy(){return mode==='moving'},get browsing(){return mode==='tray'}}
}


function furnishPrestige(T,room,{box,rod,group,label,metal,dark,white,oval}){
 const s=save.shop;
 if(s.espresso){
  const p=group(room,-1.42,1.012,-2.39);p.userData.use='advanced';
  box(p,0,.212,0,.43,.425,.306,0x76283d);box(p,0,.151,.164,.38,.265,.06,dark);
  box(p,0,.045,.152,.405,.048,.263,metal);box(p,0,.36,.126,.445,.121,.17,0x862c40);
  for(const x of [-.09,.09]){
   rod(p,x,.246,.195,.026,.098,metal);
   rod(p,x,.121,.192,.056,.091,white,.04);
   oval(p,x,.167,.192,.049,.006,.049,0x4d2720);
   oval(p,x,.36,.219,.029,.029,.014,metal)
  }
 }
 if(s.cabinet){
  const p=group(room,-2.39,0,-2.49);p.userData.use='advanced';
  box(p,0,.951,-.13,.68,1.9,.17,dark);
  for(const x of [-.338,.338])box(p,x,.97,0,.034,1.938,.42,metal);
  for(let k=0;k<6;k++){
   const y=.126+k*.344;
   box(p,0,y,0,.694,.04,.414,metal);
   for(let j=0;j<5;j++){
    const h=.12+.08*Math.sin(j*4+k)**2;
    rod(p,(j-2)*.125,y+.018+h*.5,.075,.048,h,[white,0xa65353,0xd19188,0x775262,0x71404a][(k+j)%5]);
    rod(p,(j-2)*.125,y+.038+h,.075,.033,.048,metal)
   }
  }
 }
 if(s.camera){
  const p=group(room,1.15,1.01,-2.19);p.userData.use='advanced';
  box(p,0,.125,0,.37,.25,.165,dark);box(p,0,.229,0,.38,.064,.178,0xc1b4a0);
  rod(p,0,.124,.133,.108,.148,metal).rotation.x=Math.PI/2;
  rod(p,0,.124,.172,.091,.11,0x171922).rotation.x=Math.PI/2;
  oval(p,.025,.15,.224,.035,.025,.013,0x54777c)
 }
 if(s.trophy){
  const p=group(room,3.796,1.146,1.78);p.userData.use='advanced';
  box(p,0,.049,0,.24,.098,.218,dark);rod(p,0,.151,0,.052,.115,metal);
  rod(p,0,.316,0,.142,.244,metal,.046);
  for(const x of [-.13,.13])oval(p,x,.34,0,.057,.071,.023,metal)
 }
}
