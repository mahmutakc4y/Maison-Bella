import {clamp,shades,cuts,styles} from './data.js';
import {salonSound,brushNoise,tone} from './audio.js';

const steps=[
 ['Duş başlığı · Islat','Su tam ayarında!'],
 ['Şampuan · Köpürt','Köpükler çok güzel kokuyor.','shampoo'],
 ['Duş başlığı · Durula','Şampuan tamamen aktı.'],
 ['Bakım maskesi','Saçım yumuşacık oldu.','mask'],
 ['Fön · Kurut','İşte şimdi kurudu!'],
 ['Boya fırçası','Bu renk harika oldu!','dye'],
 ['Makas · Kesim','Uçlar çok daha sağlıklı.'],
 ['Son şekil','Tam istediğim gibi!']
];
export function hairService({state:s,order,view:v,say,choices,button,stage,refresh,spend,finish}){
 const {T,actor,hair,effects,group,rod,oval,box,camera}=v;
 const center=actor.head.getWorldPosition(new T.Vector3());
 const rig=group(effects,center.x,center.y,center.z);
 const tool=group(rig),gold=0xc39254,black=0x35202b;
 const shower=group(tool),dryer=group(tool),brush=group(tool),scissors=group(tool),iron=group(tool);
 rod(shower,.049,.068,0,.009,.13,gold).rotation.z=-.83;
 oval(shower,0,.019,0,.034,.012,.025,black);
 for(let i=-2;i<=2;i++)rod(shower,i*.011,-.028,0,.002,.09,0x70d9ff);
 rod(dryer,.036,.029,0,.025,.106,black,.038).rotation.z=1.57;
 rod(dryer,.066,-.01,0,.011,.07,gold);
 box(brush,0,.018,0,.044,.034,.012,black);
 rod(brush,0,.085,0,.008,.104,gold);
 for(const side of [-1,1]){
  box(scissors,side*.009,0,0,.007,.12,.003,0xbcc6cb).rotation.z=side*.23;
  v.mesh(scissors,new T.TorusGeometry(.013,.003,6,18),gold,side*.022,-.065,0);
  box(iron,0,side*.012,0,.134,.014,.023,side<0?black:gold).rotation.z=side*.08
 }
 tool.visible=false;
 const tools=[shower,brush,shower,brush,dryer,brush,scissors,iron];
 const foam=Array.from({length:40},(_,i)=>{
  const x=i%5-2,y=Math.floor(i/5);
  return oval(rig,x*.041+.008*Math.sin(i),.108-y*.029,.15-.008*x*x,.018,.019,.018,0xfff9ec)
 });
 const drops=Array.from({length:20},(_,i)=>oval(rig,(i%5-2)*.041,.1,.157,.003,.012,.003,0x81d5f8));
 const strand=hair.down.children[0].geometry.attributes.position;
 const original=strand.array.slice();
 // Preserve each strand's shading while applying dye only to the selected section.
 const locks=[];
 actor.head.traverse(o=>{
  if(!o.isMesh||!hair.materials.includes(o.material))return;
  const {position,color}=o.geometry.attributes;
  const zones=new Uint8Array(position.count);
  for(let i=0;i<zones.length;i++)zones[i]=clamp(Math.floor(2.5-position.getX(i)/.044),0,4);
  locks.push({material:o.material,base:o.material.color.clone(),color,values:color.array.slice(),zones})
 });
 let pigmentKey='';
 function pigment(){
  const key=JSON.stringify(s.paint);
  if(key===pigmentKey)return;
  pigmentKey=key;
  const tones=s.paint.map(i=>i==null?null:new T.Color(shades[i][1]));
  for(const {base,color,values,zones} of locks){
   for(let i=0;i<zones.length;i++){
    const dye=tones[zones[i]]||base;
    color.setXYZ(i,values[3*i]*dye.r,values[3*i+1]*dye.g,values[3*i+2]*dye.b)
   }
   color.needsUpdate=true
  }
 }
 s.zones??=[];s.paint??=[];
 let frame=0,lastShape='';
 function shape(){
  const cut=s.step>6?s.shape:-1,style=s.step>7?s.finish:-1;
  const key=cut+'/'+style;
  if(key===lastShape)return;
  lastShape=key;
  hair.up.visible=false;hair.down.visible=true;
  strand.array.set(original);
  for(let i=0;i<strand.count&&cut>=0;i++){
   const x=strand.getX(i),y=strand.getY(i),z=strand.getZ(i);
   const weight=clamp((.06-y)/.18);
   const end=cut===1?Math.max(-.147,y*.78):y*(cut===2?.61+Math.abs(x)*2:.92);
   const wave=style===1?.017*Math.sin(y*64+z*8):0;
   const volume=style===2?1+.26*weight:1;
   const radius=Math.hypot(x,z+.038)||1;
   const smooth=style===0?1+(.114/radius-1)*weight*.88:1;
   strand.setXYZ(i,x*volume*smooth+wave*weight,y+(end-y)*weight,(z+.038)*volume*smooth-.038)
  }
  strand.needsUpdate=true;
  hair.down.children[0].geometry.computeVertexNormals()
 }
 function wet(){
  return s.step===0?s.zones.length*20:s.step<4?100:s.step===4?100-s.zones.length*20:0
 }
 function update(){
  shape();
  pigment();
  hair.materials.forEach(m=>{
   m.color.setScalar(1-.004*wet()+(s.step===3?.12*s.zones.length:0));
   m.roughness=.58-.004*wet()
  });
  foam.forEach((o,i)=>o.visible=s.step===1?s.zones.includes(i%5):s.step===2&&!s.zones.includes(i%5));
  drops.forEach((o,i)=>o.visible=s.step===0?s.zones.includes(i%5):s.step===2||s.step===4&&!s.zones.includes(i%5))
 }
 function animate(){
  cancelAnimationFrame(frame);
  const start=performance.now();
  function tick(now){
   const t=clamp((now-start)/420);
   drops.forEach((o,i)=>o.position.y=.14-((i*.223+t)%1)*.27);
   scissors.rotation.z=.3*Math.sin(t*6);
   tool.visible=t<1;
   v.draw();
   if(t<1)frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 function apply(zone){
  const k=s.step;
  if(k>=steps.length||s.zones.includes(zone))return;
  const stock=steps[k][2];
  if(stock&&!spend(stock,k===5?3:2))return;
  if(k===5)s.paint[zone]=s.color;
  s.zones.push(zone);
  tool.position.set((zone-2)*.042,k===6?-.15:.045,.21);
  tool.children.forEach(o=>o.visible=o===tools[k]);
  if([0,2,4].includes(k))salonSound(k===4);else brushNoise(24,{id:8});
  if(s.zones.length===5){
   const mismatch=k===5?s.paint.some(c=>c!==order.color):k===6?s.shape!==order.shape:k===7?s.finish!==order.finish:false;
   say(!order.practice&&mismatch?'Biraz farklı oldu, isteğime tekrar bakar mısın?':steps[k][1]);
   s.step++;s.zones=[];tone(740)
  }
  refresh();animate()
 }
 function render(){
  update();
  if(s.step===steps.length)return finish();
  const k=s.step,[title,,stock]=steps[k];
  stage((k+1)+'/8 · '+(k===7?(s.finish===1?'Maşa':s.finish===2?'Yuvarlak fırça':'Düzleştirici'):title)+
   (k<=4?' · Islaklık %'+wet():k===5?' · '+shades[s.color][0]:'')+' · Saçı tara veya bölge seç',s.zones.length*20,stock);
  if(k===5)choices('color',shades);
  if(k===6||k===7)choices(k===6?'shape':'finish',k===6?cuts:styles);
  for(let i=0;i<5;i++){
   const done=s.zones.includes(i);
   const b=button(done?'✓':String(i+1),()=>apply(i),done);
   b.disabled=done;b.setAttribute('aria-label','Saç bölgesi '+(i+1))
  }
  if(order.practice&&k<5){
   button('Adımı geç →',()=>{s.step++;s.zones=[];tone(620);refresh()});
  }
 }
 return {render,begin(){
  v.zoom(()=>v.cameraAt([center.x,center.y+.24,center.z+.75],[center.x,center.y-.02,center.z+.06],42));
  say(order.practice?'Saçımı dilediğin gibi şekillendir, oklarla müşteri değiştirebilirsin.':'Saçımı beş tutama ayıralım.')
 },stroke(x,y){
  const p=new T.Vector3(x,y,.5).unproject(camera).sub(camera.position);
  p.multiplyScalar((center.z+.12-camera.position.z)/p.z).add(camera.position).sub(center);
  if(Math.abs(p.x)<.13&&p.y>-.32&&p.y<.19)apply(clamp(Math.floor(p.x/.044+2.5),0,4))
 },score:()=>40+s.paint.filter(c=>c===order.color).length*6+15*Number(s.shape===order.shape)+15*Number(s.finish===order.finish),
 stop(pay){
  cancelAnimationFrame(frame);
  if(!pay){
   strand.array.set(original);strand.needsUpdate=true;
   hair.down.children[0].geometry.computeVertexNormals();
   for(const {material,base,color,values} of locks){
    material.color.copy(base);material.roughness=.58;
    color.array.set(values);color.needsUpdate=true
   }
  }
 }}
}
