// Perspective view at the player's eye height. Movement is relative to gaze.
function createTour(T,host,redraw,hit,activate){
 const camera=new T.PerspectiveCamera(67,1,.038,38);
 camera.rotation.order='YXZ';
 let enabled=false,yaw=0,pitch=-.13,x=0,z=2.37,frame=0,previous=0,distance=0;
 const keys=new Set(),movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const canMove=()=>enabled&&!walking&&!dialog.open&&!$('#shop').hidden;
 function resize(){
  camera.aspect=host.clientWidth/host.clientHeight||1;
  camera.fov=camera.aspect<.82?82:67;camera.updateProjectionMatrix();position()
 }
 function position(){
  camera.position.set(x,1.59+Math.sin(distance*6)*.012,z);
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
 }
 function look(dx,dy,a,b){yaw=a-dx*.0048;pitch=clamp(b-dy*.0045,-1.15,1.08);position();redraw()}
 function reset(){x=0;z=2.37;yaw=0;pitch=-.13;distance=0;resize()}
 function clear(){keys.clear();cancelAnimationFrame(frame);frame=0;previous=0}
 function toggle(){
  if(walking||dialog.open||$('#shop').hidden)return;
  enabled=!enabled;clear();$('#shop').classList.toggle('inside',enabled);
  $('#tour').textContent=enabled?'Genel bakış':'Dükkânı gez';
  $('#tour').setAttribute('aria-pressed',enabled);$('#overObject').hidden=true;
  if(enabled)reset();
  redraw()
 }
 const fixed=[
  [-.73,.73,-1.13,.46],[.28,1.14,-.58,.2],[-2.03,2.03,-3,-1.67],[1.66,4.48,1.05,2.51],
  [2.72,4.43,-2.02,.68],[-4.02,-2.97,-2.76,-1.6],[1.7,2.76,-2.7,-1.57],
  [-3.56,-1.56,1.85,3]
 ];
 const trolley=[-1.81,-.76,-1.02,.02],pump=[1,2.07,-1.17,-.15];
 function allowed(u,v){
  if(Math.abs(u)>4.06||v>2.67||v< -2.51)return false;
  function block([l,r,b,t]){return u>l&&u<r&&v>b&&v<t}
  return !(fixed.some(block)||save.shop.tools&&block(trolley)||save.shop.air&&block(pump))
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
  if(!e.repeat&&(e.code==='KeyV'||(enabled&&e.code==='Escape')))return toggle();
  if(!enabled)return;
  if(e.code==='KeyF'&&!e.repeat)return activate(hit({clientX:innerWidth/2,clientY:innerHeight/2}));
  if(movement.includes(e.code)){e.preventDefault();down(e.code)}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clear);
 for(const button of $$('#walkPad button')){
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);down(button.dataset.move)};
  button.onlostpointercapture=()=>keys.delete(button.dataset.move)
 }
 $('#tour').onclick=toggle;
 return {camera,get enabled(){return enabled&&!walking},get orientation(){return [yaw,pitch]},look,resize,reset,fix(){if(!allowed(x,z))reset()}}
}

// Walls cut away in the overview, plus the wash station and retail shelf.
function interior(T,room,h,refit){
 const {group,box,rod,oval,mesh,label,finishes,metal,dark,white,oak,glow}=h;
 const inner=group(room);
 inner.visible=false;
 const wood=refit?0x854747:0x665347,porcelain=refit?0xffedcf:0xc2bbaa;
 const back=group(inner,0,0,3.04);back.rotation.y=Math.PI;
 const right=group(inner,4.53,0,0);right.rotation.y=-Math.PI/2;
 for(const [p,w] of [[back,9.18],[right,6.18]]){
  box(p,0,1.78,0,w,3.56,.17,finishes.wall(refit));
  box(p,0,.43,.1,w,.86,.065,wood);box(p,0,.88,.15,w,.06,.08,metal);
  box(p,0,3.48,.11,w,.14,.13,wood);
  for(let j=-w/2;j<w/2;j+=.48)box(p,j,.43,.134,.03,.84,.04,refit?metal:dark);
 }
 box(inner,0,3.63,0,9.2,.16,6.18,refit?0xe7d8c0:0xb4a691);
 for(let n of [-1,1]){
  rod(inner,n*2.11,3.52,.23,.412,.064,metal);rod(inner,n*2.11,3.47,.23,.381,.058,glow())
 }
 // Storage, folded towels and a ceramic shampoo basin.
 const wash=group(back,2.56,0,.16);wash.userData.use='room';
 box(wash,0,.479,.322,1.575,.936,.644,wood);box(wash,0,.96,.33,1.63,.105,.71,porcelain);
 for(let s of [-1,1]){
  box(wash,s*.382,.5,.658,.71,.787,.05,refit?0xc9856b:oak);
  box(wash,s*.131,.64,.722,.053,.186,.066,metal)
 }
 for(let n=0;n<4;n++)box(wash,-.562,1.056+n*.077,.317,.327,.078,.431,n%2?porcelain:0xd08778);
 const bowl=group(wash,.158,1.015,.363);
 const curve=[[.01,.02],[.14,.012],[.28,.04],[.356,.127],[.39,.212],[.385,.235],[.353,.231],[.327,.158],[.274,.077],[.153,.061],[0,.059]];
 const basin=mesh(bowl,new T.LatheGeometry(curve.map(v=>new T.Vector2(...v)),52),porcelain,0,0,0);
 basin.scale.set(1.133,1,.81);basin.material.side=T.DoubleSide;
 rod(bowl,0,.062,0,.051,.013,metal);
 const tap=new T.CatmullRomCurve3([[0,0,-.305],[0,.317,-.305],[0,.379,-.241],[0,.337,-.158]].map(p=>new T.Vector3(...p)));
 mesh(bowl,new T.TubeGeometry(tap,24,.024,10,false),metal,0,0,0);
 for(let s of [-1,1])rod(bowl,.11*s,.15,-.291,.036,.293,metal);
 for(let n=0;n<2;n++){
  const height=1.71+n*.596;
  box(wash,0,height,.164,1.58,.046,.35,wood);
  for(let k=0;k<7;k++){
   const x=-.637+.213*k,y=.145+((k+n)%3)*.056;
   if(!refit&&(k+n)%3===1)continue;
   rod(wash,x,height+.023+y/2,.14,.071,y,[0x95454d,0xf1e4c8,0x477569][(n+k)%3]);
   rod(wash,x,height+.023+y+.04,.14,.041,.08,metal);
   rod(wash,x,height+.023+y/2,.14,.073,.062,white)
  }
 }
 // Salon price board and appointment book.
 const sign=group(back,.18,2.13,.132);sign.userData.use='plan';
 box(sign,0,0,0,1.92,1.745,.091,metal);
 box(sign,0,0,.05,1.838,1.669,.023,0x2c2226);
 const rows=['RANDEVULAR','09.00    •    11.00','13.00    •    15.00','AJANDAYI AÇ'];
 rows.forEach((s,i)=>label(sign,s,0,.565-i*.37,.067,1.638,.313,'#302127',i?'#fff1d9':'#ffba75'));
 for(let i=0;i<3;i++){
  const ad=group(right,1.37-i*1.385,2.054,.125);ad.userData.use='tools';
  box(ad,0,0,0,1.097,1.51,.074,metal);box(ad,0,0,.048,1.016,1.426,.034,white);
  const tex=new T.Texture(pictures[faces[[5,0,3][i]].key]);tex.needsUpdate=true;tex.colorSpace=T.SRGBColorSpace;
  mesh(ad,new T.PlaneGeometry(.938,1.02),new T.MeshBasicMaterial({map:tex}),0,.132,.071);
  label(ad,['BAKIR','GÜL','GECE'][i],0,-.536,.072,.94,.218,'#ffe4c6','#643337')
 }
 // The cutaway surfaces should not block the directional key light.
 inner.traverse(o=>o.castShadow=false);
 return inner
}

// Render the polished mirror through an off-axis frustum matching its aperture.
function salonMirror(T,renderer,scene){
 const camera=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(640,416);
 target.texture.repeat.x=-1;target.texture.offset.x=1;
 const material=new T.MeshBasicMaterial({map:target.texture,color:0xdce3de});
 return (eye,panel,visible)=>{
  if(!panel.userData.glass)panel.userData.glass=panel.material;
  if(!visible){panel.material=panel.userData.glass;return}
  panel.material=material;
  const {x,y,z}=eye.position,mz=panel.position.z+.03,depth=z-mz;
  if(depth<.01)return;
  camera.position.set(x,y,mz-depth);camera.rotation.y=Math.PI;
  camera.projectionMatrix.makePerspective(x-1.17,x+1.17,2.695-y,1.175-y,depth+.002,30);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  panel.visible=false;
  try{
   renderer.setRenderTarget(target);renderer.render(scene,camera)
  }finally{
   renderer.setRenderTarget(null);panel.visible=true
  }
 }
}
