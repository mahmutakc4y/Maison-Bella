import {clamp,shapes,finishes,shades,rooms,ANNEX_Z} from './data.js';
import {tone,brushNoise} from './audio.js';

// A curved nail plate with independent widths at the cuticle and free edge.
function plate(T,shape){
 const g=new T.BufferGeometry(),points=[],indices=[];
 for(let j=0;j<=20;j++){
  const t=j/20,edge=Math.max(0,(t-.5)*2);
  const width=Math.sqrt(1-Math.max(0,1-t*4)**2)*
   (shape===1?1-.13*edge**8:shape===2?1-.96*edge**1.6:Math.sqrt(1-edge**2));
  for(let i=0;i<=10;i++){
   const x=(i/5-1)*width,k=j*11+i;
   points.push(x*.008,.0024*(1-x*x)-.001*(2*t-1)**2,(t-.5)*(shape===2?.026:.022));
   if(i&&j)indices.push(k-12,k-1,k,k-12,k,k-11)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();
 return g
}

export function nailService({state:s,order,view:v,say,choices,button,stage,refresh,spend,finish,lock}){
 const {T,effects,group,oval,rod,mesh,box,camera,actor}=v;
 const nx=rooms.find(r=>r.key==='nails').x,nz=ANNEX_Z+2;
 const hands=group(effects,nx-.07,.856,nz),tips=[];
 hands.rotation.y=Math.PI/2;
 const skin=actor.limbs?.[0]?.hand?.children?.[0]?.material?.color??0xd89870;
 const lamp=new T.PointLight(0x833cff,0,.44);effects.add(lamp);lamp.position.set(nx+.135,.94,nz);
 const file=box(effects,0,0,0,.028,.009,.14,0xba8b95),brush=group(effects);
 rod(brush,0,.024,0,.004,.048,0x38232e);
 rod(brush,0,.071,0,.011,.055,0xb99052);
 const cotton=oval(effects,0,0,0,.02,.012,.02,0xfffaf2);
 let frame=0,tool='Oje',last=-1;
 s.tips??=Array.from({length:10},()=>({}));
 const arms=[];
 const plates=shapes.map((_,i)=>plate(T,i));
 for(const side of [-1,1]){
  const palm=group(hands,side*.075,0,-.102);
  // Connect each moving wrist to its sleeve as it slides under the lamp.
  const sleeve=actor.limbs.find(l=>l.s===side).hand.getWorldPosition(new T.Vector3());
  const forearm=rod(effects,0,0,0,.031,1,skin,.04);
  const axis=new T.Vector3(0,1,0),wrist=new T.Vector3();
  arms.push(()=>{
   palm.localToWorld(wrist.set(0,0,-.05));
   forearm.position.lerpVectors(sleeve,wrist,.5);
   forearm.scale.y=sleeve.distanceTo(wrist);
   forearm.quaternion.setFromUnitVectors(axis,wrist.sub(sleeve).normalize())
  });
  oval(palm,0,0,-.05,.037,.023,.07,skin);
  oval(palm,0,.004,.01,.051,.021,.064,skin);
  for(let i=0;i<5;i++){
   const thumb=i===0,length=[.064,.091,.1,.094,.077][i];
   const digit=group(palm,(i-2.25)*side*.021,.004,thumb?-.002:.017);
   digit.rotation.y=side*(thumb?-.24:(i-2.4)*.087);
   const w=thumb?.014:i===4?.0098:.011;
   for(let part=0;part<3;part++){
    const z=length*(part+.5)/3;
    oval(digit,0,0,z,w,.012,length*.234,skin);
    if(part<2)oval(digit,0,0,z+length/6,w,.011,w,skin)
   }
   const root=group(digit,0,.011,length-.006);
   root.scale.setScalar(w/.011);
   const nail=mesh(root,plates[0],0xeeb9ad,0,0,0);
   const spill=oval(root,.009,-.002,0,.004,.002,.009,0xaa3355);
   const stone=mesh(root,new T.OctahedronGeometry(.003),0xffdd91,0,.005,-.003);
   const glints=group(root);
   for(let j=0;j<9;j++)oval(glints,(j%3-1)*.0036,.0025,(Math.floor(j/3)-1)*.005,.00077,.00046,.00077,0xffe8ba);
   tips.push({root,nail,spill,stone,glints})
  }
 }
 const hide=()=>{file.visible=brush.visible=cotton.visible=false};
 hide();
 function apply(i,outside=false){
  if(s.step>1)return;
  const t=s.tips[i],filing=s.step===0;
  if(filing){
   if(t.shape===s.shape)return;
   t.shape=s.shape
  }else if(tool==='Aseton'){
   if(t.spill==null||!spend('acetone',1))return;
   delete t.spill;say('Şimdi kenarı tertemiz!')
  }else if(tool==='Taş'){
   if(t.color==null)return say('Önce oje sürelim.');
   t.stone=!t.stone
  }else if(outside){
   if(t.spill!=null||!spend('polish',.5))return;
   t.spill=s.color;say('Kenara taştı, asetonla silebilir misin?')
  }else{
   if(t.color===s.color&&t.finish===s.finish||!spend('polish',1))return;
   t.color=s.color;t.finish=s.finish;
   say(order.practice?'Dilersen taş da ekleyebilirsin.':t.color===order.color&&t.finish===order.finish?'Renk ve bitiş tam istediğim gibi!':'Renk ve bitişe bir daha bakalım.')
  }
  hide();const item=filing?file:tool==='Aseton'?cotton:brush;
  const position=tips[i].root.getWorldPosition(new T.Vector3());
  item.visible=true;brushNoise(16,{id:filing?7:8});
  cancelAnimationFrame(frame);
  const start=performance.now();
  function dab(now){
   const f=clamp((now-start)/290);
   item.position.copy(position);item.position.y+=.009;
   if(filing)item.position.z+=.034*Math.sin(f*11);
   else item.position.x+=(f-.5)*.023;
   if(f===1)hide();else frame=requestAnimationFrame(dab);
   v.draw()
  }
  refresh();dab(start)
 }
 function stroke(x,y){
  if(s.step>1)return;
  let nearest=-1,distance=Infinity;
  const ray=new T.Raycaster();ray.setFromCamera({x,y},camera);
  for(const [i,{root}] of tips.entries()){
   const local=ray.ray.clone().applyMatrix4(root.matrixWorld.clone().invert());
   const p=local.at(-local.origin.y/local.direction.y,new T.Vector3());
   const d=Math.hypot(p.x/.008,p.z/.012);
   if(d<distance){distance=d;nearest=i}
  }
  if(distance>1.78||last===nearest)return;
  last=nearest;
  apply(nearest,distance>1.05)
 }
 function cure(){
  lock(true);hide();cancelAnimationFrame(frame);tone(620);say('Işık yanıyor, ellerimi sabit tutuyorum.');
  const start=performance.now();
  function tick(now){
   const t=clamp((now-start)/2350),slide=clamp(Math.min(t,1-t)*5);
   hands.position.x=nx-.07+.227*slide*slide*(3-2*slide);
   lamp.intensity=t>.2&&t<.8?.085:0;
   stage('UV · Kurutuluyor',100*t);v.draw();
   if(t<1)frame=requestAnimationFrame(tick);
   else{lock(false);s.step=3;tone(880);say('Tırnaklarım hazır!');refresh()}
  }
  frame=requestAnimationFrame(tick)
 }
 function render(){
  tips.forEach(({nail,spill,stone,glints},i)=>{
   const t=s.tips[i];
   nail.geometry=plates[t.shape??0];
   nail.material.color.set(t.color==null?t.shape==null?0xe9af9e:0xffd5c3:shades[t.color][1]);
   nail.material.roughness=t.finish===1?.95:.14;
   nail.material.metalness=t.finish===2?.32:.04;
   spill.visible=t.spill!=null;
   if(spill.visible)spill.material.color.set(shades[t.spill][1]);
   glints.visible=t.finish===2;stone.visible=!!t.stone
  });
  if(s.step===3)return finish();
  if(s.step===2){
   stage('3/3 · Elleri lambaya yerleştir',0);
   button('UV ile kurut',cure,true);return
  }
  const filed=s.step===0,done=s.tips.filter(t=>t[filed?'shape':'color']!=null).length;
  const stains=s.tips.filter(t=>t.spill!=null).length;
  stage((filed?'1/3 · Törpü':'2/3 · '+(tool==='Oje'?shades[s.color][0]:tool))+' · Tırnaklara dokun · '+done+'/10'+(stains?' · '+stains+' taşma':''),done*10,
   filed||tool==='Taş'?null:tool==='Oje'?'polish':'acetone');
  if(filed)choices('shape',shapes);
  else{
   for(const name of ['Oje','Aseton','Taş'])button(name,()=>{tool=name;refresh()},tool===name);
   if(tool==='Oje'){choices('color',shades);choices('finish',finishes)}
  }
  const row=document.createElement('div');row.className='nailRow';
  for(let i=0;i<10;i++){
   const t=s.tips[i],ready=t[filed?'shape':'color']!=null;
   const b=button(t.spill!=null?'!':String(i+1),()=>apply(i),ready);
   b.setAttribute('aria-label','Tırnak '+(i+1));
   if(t.color!=null)b.style.boxShadow='inset 0 -5px '+shades[t.color][1];
   if(i===0)b.parentNode.append(row);
   row.append(b)
  }
  if(done===10)button(filed?'Ojeye geç':'UV’ye geç',()=>{s.step++;refresh()},true)
 }
 return {render,stroke,release(){last=-1},begin(){
  v.zoom(()=>{
   arms.forEach(align=>align());
   if(s.step===2)v.cameraAt([nx+.6,.978,nz],[nx+.15,.889,nz],54);
   else v.cameraAt([nx+.06,1.29,nz],[nx-.076,.87,nz],48)
  });
  say(order.practice?'Şekli, rengi ve bitişi sen seç; oklarla müşteri değiştirebilirsin.':'Tırnak uçlarımı '+shapes[order.shape].toLocaleLowerCase('tr')+' törpüler misin?')
 },stop(){cancelAnimationFrame(frame);plates.forEach(g=>g.dispose())},
 score:()=>s.tips.reduce((sum,t)=>sum+2+2*(t.shape===order.shape)+3*(t.color===order.color)+2*(t.finish===order.finish)+(t.spill==null?1:-1),0)}
}
