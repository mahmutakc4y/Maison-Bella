import {
 $, S, clamp, faces, irises, landmarks, products, art, pictures, faceShells, petFullness, petCritical, pets, collars, rooms, furniture, cashValues, drawerStock,
 SALON_HX, SALON_HZ, ANNEX_Z, baseIndex, icon, order, dialog, brief, stage
} from './data.js';
import { tone, footfall, doorChime, petWarning, coffeeBrewSound, coffeeSipSound, getRadioState, onRadioChange } from './audio.js';
import { createTour, allowed, isTouchpadWheel, hideCursor, coords, layout, toggleCompare, current } from './player.js';
import {
 sculpture, turnFace, sampleComplexion, sculptIdentity, skinColor,
 hairPigment, silk, hairCanvas, createGuestHead, onHeadsReady
} from './scene.js';
import { face, style, layers, preview, render, asHex } from './paint.js';
import {
 avatarPanel, petPanel, toolsUI, showGuide, hideGuide, displayHour, slot, planner, schedulePanel, tillPanel, radioPanel, visitor, unlockRoom, toast
} from './ui.js';
import { save, walking, id, settings, accessory, choose, start, storePanel } from './main.js';

// Salon tools. Profiles are in millimetres measured from the contact point.
// Material resources are local to one tool, so swapping products is safe.
function makeApplicator(T,id,options={}){
 const {hex='#b14a59',mode=0,erase=false,blend=false,point=0}=options;
 const root=new T.Group(),TAU=Math.PI*2;
 root.name='Uygulayıcı';
 const ink=new T.Color(hex),ivory=new T.Color(0xffe6c5),brown=new T.Color(0x402623);
 const satin=0xe3ac72,rose=0xd49275,dark=0x2d1821,light=0xf8e7d6;
 const material=(color,roughness=.48,metalness=.02,vertexColors=false)=>
  new T.MeshStandardMaterial({color,roughness,metalness,vertexColors});
 const gold=material(satin,.215,.44,true),copper=material(rose,.285,.38,true);
 const black=material(dark,.21,.18,true),pearl=material(light,.26,.1,true);
 const enamel=material(ink.clone().lerp(brown,.18),.25,.15,true);
 const colorOf=c=>c?.isColor?c:new T.Color(c);
 const mix=(a,b,t)=>colorOf(a).clone().lerp(colorOf(b),t);
 const lerp=(a,b,t)=>a+t*(b-a);
 let seed=3319+id*391+mode*113;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const clamp01=x=>Math.min(1,Math.max(0,x));
 function draw(g,mat,x=0,d=0,z=0){
  g.scale(.001,.001,.001);
  const obj=new T.Mesh(g,mat);
  obj.position.set(x*.001,-d*.001,z*.001);
  root.add(obj);
  return obj
 }
 function surface(pos,col,index,mat){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setIndex(index);g.computeVertexNormals();
  return draw(g,mat)
 }
 // Soft-box strips around polished metal flutes remain visible even without
 // an environment cubemap. The light-dependent specular is still physical.
 function glints(a,mat){
  const lobe=(t,p)=>Math.pow(Math.max(0,Math.cos(a-t)),p);
  const f=.68+.25*lobe(-.4,4)+1.6*lobe(-.78,89)+.84*lobe(.62,35)+.55*lobe(2.5,20)-.25*lobe(.08,50);
  return mat===gold||mat===copper?f:mat===black?1+.8*f:.84+.16*f
 }
 // [depth, radius X, radius Z, X offset, bevel slope, colour].
 function profile(rows,mat,N=56,adjust){
  const pos=[],col=[],idx=[];
  rows.forEach(([d,r,z=r,dx=0,slope=0,tone],j)=>{
   for(let k=0;k<N;k++){
    const a=k*TAU/N,x=Math.sin(a)*r,p=[dx+x,d+slope*x,Math.cos(a)*z];
    if(adjust)adjust(p,j,a);
    pos.push(p[0],-p[1],p[2]);
    const c=tone||new T.Color().setScalar(glints(a,mat));
    col.push(c.r,c.g,c.b);
    if(j){
     const u=(j-1)*N+k,v=(j-1)*N+(k+1)%N;
     idx.push(u,u+N,v,v,u+N,v+N)
    }
   }
  });
  return surface(pos,col,idx,mat)
 }
 function rim(d,r,h=.82,mat=gold,rz=r){
  const b=Math.min(h*.3,.19);
  return profile([[d,r-b,rz-b],[d+b,r,rz],[d+h-b,r,rz],[d+h,r-b,rz-b]],mat)
 }
 function tube(d,e,r,mat,rz=r){
  const b=Math.min((e-d)*.24,r*.09,.35);
  return profile([[d,0],[d,r-b,rz-b],[d+b,r,rz],[e-b,r,rz],[e,r-b,rz-b],[e,0]],mat)
 }
 function stroke(nodes,r,mat){
  const curve=new T.CatmullRomCurve3(nodes.map(([x,d,z])=>new T.Vector3(x,-d,z)));
  return draw(new T.TubeGeometry(curve,nodes.length*3,r,7,false),mat)
 }
 function seal(d,r){
  const mat=material(0xffd99c,.28,.36);
  for(let j=-1;j<=1;j++){
   const p=[[0,.62],[.13,.28],[.12,-.14],[0,-.47],[-.12,-.14],[-.13,.28],[0,.62]];
   stroke(p.map(([a,b])=>{
    const x=r*(a+j*(.62-b)*.44);
    return [x,d+b*r,Math.sqrt(Math.max(0,r*r-x*x))+.04]
   }),r*.026,mat)
  }
 }
 function grip(d,r,mat=black){
  profile([[d,0],[d,r*.9],[d+1,r],[d+8,r],[d+24,r*.965],[154,r*.89],[192,r*.77],[197,r*.73],[198,r*.66],[198,0]],mat);
  rim(d+1,r+.07,1.2);rim(d+3.43,r+.06,.45);
  rim(193,.773*r,2.1);rim(196.5,.743*r,.73,copper);
  profile([[197.9,r*.68],[199.2,r*.59],[199.9,r*.39],[200,0]],gold);
  seal(d+14,r*.986)
 }
 // Tapered triangular fibres, batched for a single draw per bundle.
 function fibres(scatter,rough=.64){
  const pos=[],col=[],idx=[];
  function tuft(path,r,start,end){
   const offset=pos.length/3;
   for(let j=0;j<path.length;j++){
    const [x,d,z]=path[j],t=j/(path.length-1),c=mix(start,end,t);
    const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)];
    const k=new T.Vector3(b[0]-a[0],a[1]-b[1],b[2]-a[2]).normalize();
    const u=new T.Vector3(0,0,1);
    if(Math.abs(k.z)>.85)u.set(1,0,0);
    u.cross(k).normalize();
    const v=k.clone().cross(u),w=r*(1-.97*t*t);
    for(let n=0;n<3;n++){
     const f=Math.sin(n*TAU/3)*w,h=Math.cos(n*TAU/3)*w;
     pos.push(x+f*u.x+h*v.x,-d+f*u.y+h*v.y,z+f*u.z+h*v.z);
     col.push(c.r,c.g,c.b);
     if(j){
      const i=offset+(j-1)*3+n,m=offset+(j-1)*3+(n+1)%3;
      idx.push(i,m,i+3,i+3,m,m+3)
     }
    }
   }
  }
  scatter(tuft);
  const mat=material(0xffffff,rough,.015,true);mat.side=T.DoubleSide;
  return surface(pos,col,idx,mat)
 }
 function powder(width,thick,length,shape){
  const flat=shape==='angle'||shape==='tint',fan=shape==='fan',load=shape==='tint';
  const slant=shape==='angle'?.52:0;
  const tinge=blend?new T.Color(0xf4decc):mix(ink,ivory,load?.016:.08);
  const rootColor=mix(brown,dark,.46);
  const shaft=mix(0xb87c5b,0xefd3b8,fan?.65:.32);
  const base=width*(fan?.24:load?.95:flat?.77:.63),baseZ=thick*(flat?.79:.61);
  // A nearly-square haircut tip, a swept fan, and a round powder crown
  // are distinct both in silhouette and in the flow of individual hairs.
  const shapeAt=t=>{
   const round=flat?1-.069*t**8:Math.pow(1-t**(fan?18:5),.49);
   return [lerp(base,width,Math.sin(t*1.8))*round,lerp(baseZ,thick,Math.sin(t*1.8))*round]
  };
  const depth=(t,x)=>length*(1-t)+slant*(width+x)*t*t+(fan?.017*x*x*t:0);
  const rows=[];
  for(let i=19;i>=0;i--){
   const t=Math.sin(i/19*Math.PI*.5),[r,z]=shapeAt(t);
   let c=mix(rootColor,shaft,clamp01((t-.16)*1.66));
   c.lerp(tinge,clamp01((t-.55)*2.8));
   rows.push([depth(t,0)+.38,r,z,0,slant*t*t,c])
  }
  if(flat)rows.unshift([depth(1,0)+.25,0,0,0,0,tinge]);
  profile(rows,material(0xffffff,.84,.01,true),76,(p,j,a)=>{
   if(fan)p[1]+=.017*p[0]*p[0]*(1-j/20);
   p[0]*=1+.012*Math.cos(33*a);p[2]*=1+.019*Math.sin(34*a)
  });
  fibres(tuft=>{
   for(let i=0;i<(width>9?580:340);i++){
    const a=TAU*random(),s=Math.sin(a),c=Math.cos(a);
    const spread=1.01+(random()-.4)*.125,root=random()*.27,bow=(random()-.5)*1.15;
    const tip=random()*.84;
    const path=[];
    for(let n=0;n<=9;n++){
     const t=lerp(root,1,n/9),[r,z]=shapeAt(t);
     const x=r*s*lerp(1,spread,t)+bow*t*t;
     path.push([x,Math.max(0,depth(t,x)+tip*t),z*c*lerp(1,spread,t)])
    }
    const f=.62+random()*.87;
    tuft(path,width>8?.099:.066,mix(rootColor,shaft,.17).multiplyScalar(f),tinge.clone().multiplyScalar(f))
   }
  });
  const handle=Math.max(3.9,Math.min(7.2,base*.81));
  profile([[length-.87,base+.36,baseZ+.33],[length+2,base+.41,baseZ+.38],[length+7,base+.35,baseZ+.36],
   [length+16,lerp(base,handle,.5),lerp(baseZ,handle,.5)],[length+25,handle,handle],[length+31,handle,handle]],load?black:copper);
  rim(length-.95,base+.44,1.16,gold,baseZ+.49);
  rim(length+4.4,base+.49,.41,gold,baseZ+.46);
  rim(length+6,base+.42,.36,gold,baseZ+.45);
  rim(length+27,handle+.11,1.3);
  grip(length+30,handle,blend||id===3?pearl:load?enamel:black)
 }
 function lipstick(){
  const wax=material(ink,[.72,.42,.22][mode]||.4,.015,true);
  const row=[[2.31,0],[2.44,1.9],[2.76,3.35],[3.1,4.46],[3.39,4.9],[3.72,5.17],[4.4,5.34],[6.2,5.42],[11,5.42],[17,5.41],[22.3,5.36]];
  profile(row,wax,72,(p,j,a)=>{
   // Elliptic slice at the tip, blended back to the round stick.
   const f=clamp01((18-p[1])/10);
   p[1]+=.655*f*p[0];
   p[2]*=1-.08*f;
   p[0]+=(1-j/23)*.9
  });
  const mount=tube(20.6,45.3,6.46,gold);
  mount.position.x=.00054;
  const lip=rim(20.37,6.53,.64,copper);lip.position.x=.00054;
  const seat=profile([[20.23,5.46],[20.17,5.61],[20.17,6.1],[20.35,6.46]],black);
  seat.position.x=.00054;
  for(let j=0;j<4;j++)rim(36+j*.92,6.62,.52,copper).position.x=.00054;
  profile([[40.8,6.9],[41,7.72],[41.58,7.99],[47.34,8.1],[48.05,7.95],[49.8,7.78],[50.3,8.15],[91,8.15],[92,7.46],[93,6.5]],gold);
  rim(42.8,8.08,1.42,black);
  rim(48.2,8.02,1.3,enamel);
  profile([[50.1,8.2],[50.53,8.45],[51,8.6],[89,8.6],[90,8.41],[90.7,8.1]],black,84,(p,j,a)=>{
   if(j===2||j===3){const k=1+.012*Math.cos(28*a);p[0]*=k;p[2]*=k}
  });
  rim(52.86,8.78,.62);rim(54.12,8.78,.42);
  seal(66,8.65);rim(85.9,8.78,1.29);
  grip(91.8,7.21,enamel)
 }
 function mascara(short){
  const L=short?21:31,plump=short?2.35:mode===0?3.55:mode===1?4.91:4.08;
  const wet=mix(ink,dark,.08);
  profile([[.12,.03],[1,.82],[L,.93],[L+1,1.24],[L+4,1.46],[110,1.46]],material(wet,.26,.07,true));
  const radius=t=>plump*(mode===2?.43+.62*t:.48+.5*Math.pow(Math.sin(Math.PI*t),.46))+.14;
  const bend=t=>mode===2?1.85*Math.sin(Math.PI*t):0;
  const helix=[];
  for(let j=0;j<168;j++){
   const t=j/167,a=t*TAU*10;
   helix.push([.99*Math.sin(a)+bend(t),.49+t*(L-.76),.99*Math.cos(a)])
  }
  stroke(helix,.193,material(wet,.41,.2));
  fibres(tuft=>{
   for(let j=0;j<620;j++){
    const t=j/620,a=t*TAU*18+Math.PI*(j%2);
    const r=radius(t)*(.91+.13*random()),d=.9+t*(L-1.7),x=bend(t);
    const outline=[.14,.69,1].map(s=>[x+r*s*Math.sin(a),d-s*(.31+.38*random()),s*r*Math.cos(a)]);
    tuft(outline,short?.106:.153,wet,mix(ink,0x120c11,.15))
   }
  },.32);
  tube(L+.1,L+5,1.53,black);
  tube(L+4,108,1.58,black);
  rim(98,1.72,1.28);rim(100.5,1.72,.63);
  profile([[103,1.5],[103.54,4.8],[104.6,5.21],[109.6,5.39],[111,7.16]],gold);
  grip(110,7.27,short?copper:black)
 }
 function pencil(){
  const wood=id===15,angled=id===7,freckle=id===13;
  const tip=material(ink,wood?.68:.37,.02,true);
  const r=wood?3.67:4.09;
  if(wood){
   profile([[0,.12],[.31,.37],[1.84,.83],[4.33,1.29],[7.8,1.45]],tip);
   profile([[4.23,1.21],[4.6,1.37],[14.5,3.58],[16,3.62]],material(0xe6ba8e,.68,.05,true),48,(p,j,a)=>{
    if(j>=2)p[1]+=.62*Math.cos(6*a)
   });
   profile([[14.4,r],[15.2,r],[37,r],[50,r*.96]],enamel,48,(p,j,a)=>{
    if(!j)p[1]+=.62*Math.cos(6*a)
   });
   rim(37.43,r+.05,.46)
  }else if(angled){
   profile([[.85,0],[1.02,1.75,.64,0,.52],[3,1.86,.67,0,.47],[10.45,1.91,.83]],tip);
   profile([[9.54,1.86,.84],[9.8,2.28,1.4],[19,3.24,3],[29,r],[50,r]],black);
   rim(28.96,r+.06,1.55,gold)
  }else{
   const nib=freckle?.86:mode===0?.8:mode===1?1.12:1.53;
   profile([[0,.04],[1.1,.145],[6.5,nib],[11.2,1.46],[13.7,1.47]],tip);
   profile([[12,1.47],[12.5,1.84],[19,2.01],[24,2.83],[29,r],[50,r]],freckle?pearl:black);
   rim(29,r+.16,1.5);rim(32,r+.12,.51)
  }
  rim(44,r+.17,3.54,gold);
  grip(49,r,wood?enamel:freckle?pearl:black)
 }
 function doeFoot(){
  const gloss=id===9;
  const coating=material(ink,gloss?.2:.65,.025,true);
  const bend=gloss?2.3:.39;
  const rows=[[0,0],[.22,.96],[.8,1.73],[2.2,2.28],[5.64,2.65],[9.12,2.49],[11.24,1.63],[13.4,1.51]];
  profile(rows,coating,44,(p,j)=>{
   const w=clamp01(p[1]/12);
   p[0]+=bend*(w-1);p[2]*=gloss?.69:.89;
   if(j>0&&j<6)p[1]+=p[2]*.18
  });
  fibres(tuft=>{
   for(let j=0;j<360;j++){
    const a=TAU*random(),s=Math.sin(a),c=Math.cos(a),d=1.01+random()*8.95;
    const t=Math.sin(Math.PI*d/11),x=bend*(d/12-1);
    const path=[1.94,2.79].map((k,i)=>[x+s*k*(.608+.4*t),d-i*.46,c*k*(gloss?.69:.89)*(.608+.4*t)]);
    tuft(path,.064,ink,ink)
   }
  },gloss?.29:.6);
  tube(12.24,102,1.62,pearl);
  profile([[95,1.6],[97,4.63],[99,6.38],[106,6.67]],gold);
  rim(100,6.53,2.57,enamel);grip(104,6.95,gloss?copper:pearl)
 }
 function silicone(){
  const tint=erase?new T.Color(0xfff6ec):mix(ink,0xfff5e8,.51);
  if(erase){
   profile([[0,.02],[.6,3.2],[2.1,5.43],[4.9,7.18],[11.2,8.01],[15.6,6.76],[20.6,3.38]],material(tint,.89,0,true));
   fibres(tuft=>{
    for(let i=0;i<720;i++){
     const a=random()*TAU,t=random()*Math.PI,r=8*Math.sin(t);
     const path=[0,.25,.64].map(k=>[Math.sin(a)*r*(1+k*.07),10-Math.cos(t)*9.8+k,Math.cos(a)*r*(1+k*.07)]);
     tuft(path,.089,ivory,tint)
    }
   });
  }else{
   profile([[0,0],[.79,3.25],[1.72,5.13],[2.21,5.35],[2.94,5.02],[4.7,2.39],[8.07,1.97],[20,2.41]],material(tint,.22,.01,true));
   rim(2.22,5.39,.62,enamel)
  }
  tube(18,62,erase?3.44:2.58,pearl);
  rim(19.18,erase?3.56:2.67,.94);
  profile([[59,erase?3.48:2.65],[61,4.83],[66.24,4.88]],copper);
  grip(64,5.01,pearl)
 }
 function picker(){
  const gem=draw(new T.OctahedronGeometry(2.31),material(ink,.14,.24),0,2.29,0);
  gem.rotation.y=.34;
  profile([[3.27,.59],[4.01,1.06],[11.68,2.09],[16.81,2.27]],pearl);
  profile([[14.26,2.29],[15,2.96],[25,3.94],[32,4.17]],gold);
  rim(23.72,3.92,1.32,black);
  grip(31,4.36,enamel)
 }
 function airbrush(){
  const nickel=material(0xe1d5c3,.22,.43,true);
  profile([[.48,.3],[.96,1.56],[2.4,1.53],[4.23,2.8],[8.45,2.93],[11.58,4.12],[15.89,4.11],[20.17,6.38],[96,6.38]],nickel);
  tube(0,2,.29,black);
  rim(6.65,3.17,1.31,gold);
  for(let j=0;j<3;j++)rim(11.52+j*1.14,4.26,.68,copper);
  rim(21,6.51,2.14);rim(25,6.51,.72,black);
  // A gravity feed pot and a separate spring-loaded pad.
  function mount(o,d,x){
   o.rotation.z=Math.PI*.44;
   o.position.set(x*.001,-d*.001,0)
  }
  mount(tube(0,10,2.42,gold),39,5);
  mount(profile([[-.5,2.63],[1,4.55],[8,8.9],[12,9.47],[13.22,9.08]],nickel),37.6,14);
  mount(rim(8.4,9.74,2.5,enamel),37.6,14);
  mount(tube(12.34,14.13,9.95,gold),37.6,14);
  mount(tube(14.1,14.76,8.61,black),37.6,14);
  mount(tube(14.65,15.11,6.73,enamel),37.6,14);
  mount(tube(0,6,2.28,nickel),63,6);
  mount(tube(5.65,7.1,5.41,gold),63,6);
  mount(tube(7.1,7.68,4.79,black),63,6);
  mount(tube(-8,2,3.76,gold),82,-6);
  mount(tube(-10,-4,4.26,black),82,-6);
  stroke([[-15,83,0],[-21,91,0],[-24,123,-1],[-37,165,-11],[-38,197,-14]],2.39,material(dark,.7));
  rim(81,6.53,3);rim(90,6.75,2);
  grip(94,6.64,enamel)
 }
 if(erase)silicone();
 else if(blend)powder(11,9.82,26,'round');
 else if(point===2)airbrush();
 else if(point===1){
  const breadth=[0,1,2,3,10].includes(id)?10.5:5.72;
  powder(breadth,Math.max(1.4,breadth*(options.width||32)/100),breadth+11,'angle')
 }
 else switch(id){
  case 0:powder(15.6,13.7,25,'round');break;
  case 1:powder(18.1,16.45,43,'round');break;
  case 2:powder(13.4,8.31,32,'angle');break;
  case 3:powder(24.86,3.37,36,'fan');break;
  case 4:powder(6.27,3.16,16.2,'round');break;
  case 5:case 7:case 13:case 15:pencil();break;
  case 6:case 17:mascara(id===17);break;
  case 8:lipstick();break;
  case 9:case 12:doeFoot();break;
  case 10:powder(20,3.63,36,'tint');break;
  case 14:silicone();break;
  case 16:powder(7.11,4.38,20,'fan');break;
  default:picker()
 }
 // Offset the very top of bevelled tips back onto the contact axis.
 // Keep the root transform untouched for the caller's surface orientation.
 let top=-Infinity,x=0;
 for(const part of root.children){
  const a=part.geometry.attributes.position;
  if(part.position.y<-.02)continue;
  for(let i=0;i<a.count;i++){
   const h=part.position.y+a.getY(i);
   if(h>top){top=h;x=part.position.x+a.getX(i)}
  }
 }
 const offset=!(erase||blend||point===2)&&(point===1||[2,8,9,12].includes(id))?-x:0;
 for(const part of root.children){
  part.position.x+=offset;part.position.y-=top;
  part.castShadow=false;part.receiveShadow=false
 }
 return root
}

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
  if(cells[held])cells[held].item.visible=true;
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
  if(e.code==='Escape')return;
  if(e.code==='Tab'){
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
  const p=group(room,-1.42,1.012,-3.25);p.name='espressoMachine';p.userData.use='coffee';
  box(p,0,.212,0,.43,.425,.306,0x76283d);box(p,0,.151,.164,.38,.265,.06,dark);
  box(p,0,.045,.152,.405,.048,.263,metal);box(p,0,.36,.126,.445,.121,.17,0x862c40);
  // Portafilter handle & steam wand
  rod(p,-.09,.22,.285,.014,.14,dark).rotation.x=Math.PI/2;
  rod(p,.175,.21,.195,.009,.17,metal).rotation.z=-.18;
  const lampMat=new T.MeshBasicMaterial({color:0x76e08c});
  oval(p,0,.36,.218,.017,.017,.012,lampMat,false);
  const stream=group(p);stream.visible=false;
  for(const x of [-.09,.09]){
   rod(p,x,.246,.195,.026,.098,metal);
   rod(p,x,.121,.192,.056,.091,white,.04);
   oval(p,x,.167,.192,.049,.006,.049,0x4d2720);
   oval(p,x,.36,.219,.029,.029,.014,metal);
   rod(stream,x,.182,.192,.007,.07,0x3c1f16,undefined,false);
  }
  room.userData.espresso={root:p,lamp:lampMat,stream};
 }
 if(s.cabinet){
  const p=group(room,-2.55,0,-3.35);p.userData.use='advanced';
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
  const p=group(room,1.15,1.01,-3.05);p.userData.use='advanced';
  box(p,0,.125,0,.37,.25,.165,dark);box(p,0,.229,0,.38,.064,.178,0xc1b4a0);
  rod(p,0,.124,.133,.108,.148,metal).rotation.x=Math.PI/2;
  rod(p,0,.124,.172,.091,.11,0x171922).rotation.x=Math.PI/2;
  oval(p,.025,.15,.224,.035,.025,.013,0x54777c)
 }
 if(s.trophy){
  const p=group(room,4.92,1.146,2.43);p.userData.use='advanced';
  box(p,0,.049,0,.24,.098,.218,dark);rod(p,0,.151,0,.052,.115,metal);
  rod(p,0,.316,0,.142,.244,metal,.046);
  for(const x of [-.13,.13])oval(p,x,.34,0,.057,.071,.023,metal)
 }
}

// Triangulate the measured landmarks in the plane of the source portrait.
// Cache only numeric data, since individual guests dispose their GPU resources.
function triangles(points){
 const count=points.length;
 const p=points.concat([[-2*S,-S],[3*S,-S],[.5*S,3*S]]);
 function triangle(a,b,c){
  const [x,y]=p[a],u=p[b][0]-x,v=p[b][1]-y,l=p[c][0]-x,h=p[c][1]-y;
  const denom=2*(u*h-v*l);
  if(Math.abs(denom)<1e-5)return null;
  const m=u*u+v*v,n=l*l+h*h;
  const dx=(m*h-n*v)/denom,dy=(n*u-m*l)/denom;
  return {ids:[a,b,c],x:x+dx,y:y+dy,r:dx*dx+dy*dy}
 }
 let pool=[triangle(count,count+1,count+2)];
 for(let i=0;i<count;i++){
  const border=new Map(),keep=[];
  for(const t of pool){
   if((p[i][0]-t.x)**2+(p[i][1]-t.y)**2>t.r+.00001){keep.push(t);continue}
   const a=t.ids;
   for(let j=0;j<3;j++){
    const l=a[j],h=a[(j+1)%3],key=Math.min(l,h)*2048+Math.max(l,h);
    if(border.has(key))border.delete(key);else border.set(key,[l,h])
   }
  }
  for(const [l,h] of border.values()){
   const t=triangle(l,h,i);if(t)keep.push(t)
  }
  pool=keep
 }
 return pool.filter(t=>t.ids.every(i=>i<count)).flatMap(t=>t.ids)
}
function guestSurface(T,key){
 if(!faceShells.has(key)){
  const pts=landmarks[key].slice(0,468),mid=(pts[234][0]+pts[454][0])/2,eye=irises[key][0][1];
  const rx=(pts[454][0]-pts[234][0])*.5,ry=pts[152][1]-eye;
  for(const i of [127,162,21,54,103,67,109,10,338,297,332,284,251,389,356]){
   const [u,v,z]=pts[i],q=(u-mid)/rx;
   pts.push([u+7*q,v-Math.max(7,ry*(.274-.224*q*q)),z-96+54*q*q])
  }
  const position=[],uv=[],colors=[];
  for(const [u,v,z] of pts){
   const q=(u-mid)/rx,t=(eye-v)/ry,shade=1-.23*Math.pow(Math.abs(q),4)-.15*clamp((-t-.74)*4);
   const depth=.079+z*(.068/rx)-.021*clamp(t*2.4);
   position.push(q*.083*(1-z/3600),t*.127,depth);
   const inward=clamp((Math.abs(q)-.72)/.26)**2;
   const ty=clamp((-t-.76)/.23);
   uv.push((u-q*rx*(.094*inward+.074*ty))/S,1-(v-ry*(.013*ty+.024*inward))/S);
   colors.push(shade,shade,shade)
  }
  // Sweep the contour toward the back of the skull rather than ending
  // the mesh at the projected outline. Sample skin inside the silhouette.
  const indices=triangles(pts),edges=new Map();
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
   const a=indices[i+j],b=indices[i+(j+1)%3];
   const id=Math.min(a,b)*2048+Math.max(a,b);
   if(edges.has(id))edges.delete(id);else edges.set(id,[a,b])
  }
  const shellEnd=indices.length,rim=new Map();
  for(const [a,b] of edges.values()){
   for(const j of [a,b])if(!rim.has(j)){
    const x=position[3*j],y=position[3*j+1],z=position[3*j+2],u=uv[2*j],v=uv[2*j+1];
    const start=position.length/3;rim.set(j,start);
    for(let i=1;i<=4;i++){
     const t=i/4,f=t*t;
     position.push(x*(1-.27*f),y*(1-.36*f),z*(1-t)-.061*t);
     const tone=.73-.24*t;
     colors.push(tone,tone,tone);
     uv.push(u+(mid/S-u)*.08*t,v+.009*t)
    }
   }
   for(let j=0;j<4;j++){
    const l=rim.get(a)+j,r=rim.get(b)+j;
    const left=j?l-1:a,right=j?r-1:b;
    indices.push(left,right,l,l,right,r)
   }
  }
  faceShells.set(key,{position,uv,colors,indices,shellEnd})
 }
 const {position,uv,colors,indices}=faceShells.get(key),g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.userData.shellEnd=faceShells.get(key).shellEnd;
 return g
}

// Continuous swept hair sheets with striated UVs. The foundation closes the
// silhouette, overlapping ribbons give volume, fine flyaways break the edge.
// Coordinates in the styling guides are in millimetres, relative to the eyes.
function salonHair(T,head,index,base,{group,mesh,oval,profile,studio=false}){
 const variant=(profile?.seed||0)>>>0;
 const up=group(head),down=group(head),materials=[],shade=new T.Color(base);
 let seed=923+index+(variant%100003);
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const {sin,cos,PI,pow,sqrt}=Math,tau=PI*2;
 const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>sat(t)**2*(3-2*sat(t));
 const split=variant?(variant%73)-36:[-29,3,32,-8,26,-33][index];
 const length=variant?164+((variant>>>8)%217):[339,231,168,353,286,360][index];
 const curl=variant?((variant>>>12)%6):[2,5,1,0,2,3][index];
 const fullness=variant?(variant%8)*.65:[3,6,3,0,1,3][index];
 const phase=rand()*tau;
 // All three meshes keep object-local materials. The studio owns silk(T)
 // and adds the per-client cylindrical paint texture in hairCanvas.
 const texture=studio?silk(T):null;
 function createMaterial(){
  const mat=new T.MeshStandardMaterial({
   color:shade,side:T.DoubleSide,vertexColors:true,roughness:.50,
   map:texture,bumpMap:texture,bumpScale:.00014
  });
  materials.push(mat);return mat
 }
 function bundle(parent,make){
  const pos=[],uv=[],col=[],idx=[];
  // The crosswise coordinate of each hair card is aligned to strand U.
  function patch(width,steps,flow,uScale,vScale,tint,feather){
   const start=pos.length/3,offset=rand(),vo=rand();
   const n=studio?width:Math.max(1,Math.round(width*.69));
   const m=studio?steps:Math.max(7,Math.round(steps*.65));
   for(let i=0;i<=m;i++){
    const t=i/m;
    for(let j=0;j<=n;j++){
     const s=j/n,[x,y,z]=flow(s,t);
     pos.push(x*.001,y*.001,z*.001);
     uv.push(offset+s*uScale,vo+t*vScale);
     const root=.58+.42*ease(t*5.6);
     const k=tint*root*(.89+.11*sin(t*PI))*(feather?.74+.26*sin(s*PI):1);
     col.push(k*1.025,k,k*.967);
     if(j&&i){
      const a=start+i*(n+1)+j;
      idx.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
     }
    }
   }
  }
  // One continuous surface plus independently combed wisps. Every lock
  // follows the same guide field so neighbouring highlights stay aligned.
  function comb(flow,num,depth,breadth,steps,amount,columns,closed=false){
   patch(columns,steps,(s,t)=>flow(s,t,-.8),breadth,1.45,.77,false);
   const count=studio?num:Math.ceil(num*.78);
   for(let j=0;j<count;j++){
    const center=(j+.25+.51*rand())/count;
    const span=(.53+.73*rand())/count,high=depth*(.31+.77*rand());
    const wave=rand()*tau,f=rand()*.091;
    const layer=.79+rand()*.73;
    patch(5,steps,(s,t)=>{
     const end=ease((t-.71)/.29);
     const lateral=center+(s*2-1)*span*(1-end*.994)+span*.31*sin(t*6+wave);
     const u=closed?lateral:sat(lateral);
     const height=high*(.46+.54*sin(s*PI))*(.53+.47*sin(t*PI));
     return flow(u,t*(1-f),height)
    },span*breadth*2,1.8,layer,true)
   }
   const strands=studio?amount:Math.floor(amount*.22);
   for(let j=0;j<strands;j++){
    const fraction=j%6===0,center=rand(),q=rand()*tau;
    const start=rand()*.18,end=.75+rand()*.25;
    const lift=(fraction?1.92:1.1)*depth*(.39+.79*rand());
    const radius=(.06+rand()**3*.53)/Math.max(1,breadth*67);
    patch(1,steps,(s,t)=>{
     const u=center+.016*sin(t*tau+q)+radius*(s*2-1)*(.1+sin(t*PI));
     return flow(closed?u:sat(u),mix(start,end,t),lift*(.24+.76*sin(PI*t)))
    },.003,1,.73+rand()*1.26,false)
   }
  }
  make(patch,comb);
  const g=new T.BufferGeometry();
  for(const [k,v,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  mesh(parent,g,createMaterial(),0,0,0)
 }
 // Cardinal interpolation avoids the faceted turns of a polyline. The
 // control rows run from the part through the temple towards the nape.
 function curve(points,t){
  const n=points.length-1,k=sat(t)*n,j=Math.min(n-1,Math.floor(k)),u=k-j;
  const a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(n,j+2)];
  const f=u*(1-u)*.5;
  const out=[];
  for(let i=0;i<3;i++)out.push(mix(b[i],c[i],u)+f*((1-u)*(2*b[i]-a[i]-c[i])+u*(2*c[i]-b[i]-d[i])));
  return out
 }
 function field(rows,steps){
  // Cache one meridian per longitudinal sample. Bounded local lifetime.
  const meridians=Array.from({length:steps+1},(_,i)=>rows.map(row=>curve(row,i/steps)));
  return (u,t)=>{
   const f=sat(t)*steps,i=Math.min(steps-1,Math.floor(f));
   const p=curve(meridians[i],u),q=curve(meridians[i+1],u);
   return [mix(p[0],q[0],f-i),mix(p[1],q[1],f-i),mix(p[2],q[2],f-i)]
  }
 }
 bundle(head,(patch,comb)=>{
  // Subsurface under the part. Hugs the skull crown smoothly without a forehead step or part gap.
  patch(58,24,(u,t)=>{
   const a=u*tau,b=PI*(.015+.968*t),r=sin(b);
   const y=18+123*cos(b),z=-49+92*r*cos(a);
   const ear=Math.exp(-(((y+22)/40)**2)-(((z+18)/36)**2))*Math.abs(sin(a));
   return [(91-24*ear)*r*sin(a),y,z]
  },3.1,1.5,.51,false);
  for(const side of [-1,1]){
   const p=side*split,bulk=fullness+Math.max(0,-p*.21);
   const guide=field([
    [[p,64,79],[p*.74+20,67,78],[p*.45+42,65,73],[63,51,58],[73,26,44],[77,5,29],[79,-13,18],[80,-29,4],[76,-48,-36]],
    [[p,89,89],[p*.7+25,96+bulk,88],[p*.35+54,95+bulk,77],[79,77,60],[90,45,39],[93,11,18],[94,-7,-2],[92,-30,-27],[70,-60,-54]],
    [[p*.86,120,56],[p*.7+23,130+bulk,54],[p*.4+48,123+bulk,48],[78,93,28],[93,59,10],[100,23,-14],[97,-10,-37],[83,-45,-55],[52,-82,-64]],
    [[p*.63,140,3],[p*.5+22,143+bulk,0],[p*.34+52,132+bulk,-6],[78,110,-18],[93,76,-36],[98,28,-50],[91,-13,-67],[76,-58,-75],[43,-94,-70]],
    [[p*.45,142,-42],[p*.31+24,141+bulk,-45],[49,130+bulk,-54],[74,106,-65],[90,71,-76],[92,20,-89],[77,-21,-99],[57,-68,-92],[30,-99,-77]],
    [[p*.2,126,-90],[19,121,-93],[37,112,-103],[56,92,-113],[66,64,-121],[68,18,-126],[56,-27,-122],[41,-71,-107],[18,-101,-82]],
    [[1,100,-128],[0,93,-134],[0,82,-142],[0,66,-146],[0,43,-149],[0,17,-150],[0,-29,-144],[0,-72,-121],[0,-101,-87]]
   ],48);
   function scalp(u,t,h){
    const [x,y,z]=guide(u,t);
    const bulk=sin(t*PI),edge=ease(u*8);
    const wave=(1+.75*fullness)*sin(26*u+3*t+phase)*bulk;
    const push=wave+h*(.38+.62*bulk);
    const close=1-ease((u-.94)/.06),seam=(1-ease(12*t));
    // Softly tuck the front/temple hairline onto the skull and draw the nape cleanly toward the neck.
    const lineTuck=(1-ease(u*10))*3.4;
    const napeTuck=ease((t-.8)/.2)*5.5;
    let ox=x+push*bulk*close-1.1*seam-lineTuck*.45-napeTuck*.35;
    const oy=y+push*(1-t*1.57)+.9*edge-lineTuck*.2;
    const oz=z+push*cos(u*PI)-lineTuck*.85+napeTuck*.6;
    const ear=Math.exp(-(((oy+23)/36)**2)-(((oz+18)/28)**2))*ease((ox-38)/26);
    ox+=Math.max(0,95-ox)*ear*.82;
    return [side*ox,oy,oz]
   }
   comb(scalp,24,4.2,2.25,34,86,50);
   // Hairline wisps sweep back out of the forehead instead of hanging as
   // hard vertical ends. Tiny offsets are different on either side.
   for(let k=0;k<(studio?74:17);k++){
    const v=rand()*.72,span=.115+rand()*.27,loose=rand()*4.5;
    const radius=.00042+rand()**3*.0024;
    patch(1,13,(s,t)=>{
     const a=t*span+v;
     const [x,y,z]=scalp(t*.132+radius*s*sin(t*PI),a,1.5+loose*sin(t*PI));
     return [x-side*loose*(1-t),y-(1-t)*loose,z+(1-t)*2]
    },.004,.6,.78+rand()*.75,false)
   }
  }
 });
 bundle(down,(patch,comb)=>{
  const coily=curl===5,straight=curl===0,short=length<210;
  const waves=coily?4.7:straight?.76:1.13+curl*.24;
  // Side sections descend in front of the shoulders, the centre sections
  // slide down the back. Their different fall lines form a soft U-shaped cut.
  function curtain(u,t,h){
   const a=(u-.5)*PI*1.255,q=sin(a),b=cos(a),side=Math.abs(q);
   const crown=ease(t*3.5),body=ease((t-.22)*3.2),tip=t**3;
   const angle=t*waves*tau+sin(8*u+phase)*.67+5*u+1.3;
   const ripple=sin(20*u+1.7*angle)*2.3;
   const wave=(straight?2:coily?14:7+curl*2)*sin(angle)*body;
   const d=length*(.98+.075*b+.025*sin(u*31)+.037*sin(u*15+phase));
   const radius=77+fullness+22*crown+(short?9:14)*body+wave*(1-.24*side)+ripple+h+(coily?17*body:0);
   const x=q*(radius-(short?20:6)*tip)+7*sin(angle*.8)*body;
   const y=91-t*(91+d)+7*sin(13*u)*t*t;
   const z=-38-b*(radius+18)+body*(straight?3:12)*cos(angle)+body*ease((.26-b)*2.5)*(31+21*t);
   return [x,y,z]
  }
  comb(curtain,coily?63:51,coily?12:7,3.6,coily?44:34,studio?158:52,84);
  // Narrow, layered tendrils at the temples, with staggered lengths. Each
  // goes to a point and curls away from the cheek before falling forward.
  for(const side of [-1,1]){
   const pieces=coily?12:straight?4:7;
   for(let k=0;k<pieces;k++){
    const q=k/pieces,w=rand()*1.3,reach=(short?.68:.75)+.23*q+.09*rand();
    const wave=coily?14:straight?2:6+curl*1.8,wide=7+rand()*8;
    const len=Math.min(324,length*reach),spacing=.83+.17*rand();
    function sideLock(s,t,h){
     const f=t*PI*(coily?8.1:straight?.8:3.13)+phase+w+.57*q;
     const v=ease(t*4),ridge=wide*sin(PI*(.16+.84*t))**.75;
     const y=87-(len+87)*t;
     const sweep=(s-.5)*2*ridge,crest=sin(PI*s)*ridge*.34;
     const x=76+15*q+v*(15+9*q)+wave*sin(f)*v+5*sin(t*PI)*sin(w)-10*t**3;
     const z=55-29*q+v*(4-12*q+wave*cos(f)*spacing)+ease((-y-99)/139)*153;
     return [side*(x+sweep*.74+crest*.37+h),y,z+crest+sweep*.42+h*.43]
    }
    patch(6,coily?39:31,(s,t)=>sideLock(s,t,0),.22,1.27,.75+.54*rand(),true);
    for(let j=0;j<(studio?7:2);j++){
     const lift=rand()*5,offset=rand(),l=.8+.2*rand();
     patch(1,26,(s,t)=>sideLock(offset+.017*s*sin(t*PI),t*l,lift*(.22+sin(PI*t))),.003,1,.85+.86*rand(),false)
    }
   }
  }
 });
 bundle(up,(patch,comb)=>{
  // Swept spiral bun; the centre dips inward. Loose curls wrap the bun
  // tangentially, interleaving when the customer has a braided style.
  const high=variant?93+((variant>>>5)%52):[106,143,92,118,94,123][index];
  const curly=index===1||curl===5,braid=index===2;
  const size=curly?88:braid?67:72;
  function twist(u,t,h){
   const a=tau*(u+t*.30);
   const distance=(size+h)*sin(.1+2.94*t);
   const radial=distance*(1+.047*sin(8*a+phase)+.033*sin(13*a));
   const z=-98-72*cos(PI*t)+27*ease((.23-t)/.23);
   return [cos(a)*radial,high+sin(a)*radial*.89,z]
  }
  comb(twist,32,8,3.7,28,113,66,true);
  const count=curly?54:braid?33:22;
  for(let j=0;j<count;j++){
   const a=tau*j/count,q=rand(),r=(curly?17:braid?12:9)+rand()*6;
   const shift=phase+j,depth=curly?77*q:12*q;
   const loops=curly?2.27:braid?1.13:.61;
   function loop(s,t,h){
    const b=a+.44*t,f=t*loops*tau+shift;
    const wave=sin(f)*r;
    const R=(size*(curly?.98:.87)+wave+h)*(.65+.35*sin(t*PI));
    const d=-148+depth+t*41+cos(f)*r;
    const w=(s-.5)*2*sin(PI*t)*r*.57;
    return [cos(b)*R+sin(b)*w,high+.93*sin(b)*R-cos(b)*w,d+sin(PI*s)*3]
   }
   patch(4,curly?26:16,(s,t)=>loop(s,t,0),.23,.97,.91+.61*rand(),true);
   if(studio)for(let k=0;k<3;k++){
    const f=rand();
    patch(1,19,(s,t)=>loop(f+s*.016*sin(t*PI),t,3.8),.008,.82,.71+rand(),false)
   }
  }
  for(const side of [-1,1])for(let i=0;i<(studio?21:6);i++){
   const a=rand(),length=18+rand()*46;
   patch(1,16,(s,t)=>{
    const x=side*(78+6*a+sin(PI*t)*(6+3*a)+s*.43*sin(PI*t));
    return [x,43-length*t,45-17*t+7*sin(a*4+t*PI)]
   },.006,.4,.87+.52*rand(),false)
  }
 });
 function style(k){
  if(profile?.gender==='male'){up.visible=false;down.visible=!!k;return}
  up.visible=[1,4].includes(index)?!k:!!k;
  down.visible=!up.visible
 }
 function tint(dye){
  for(const m of materials){
   m.color.copy(shade);
   if(texture)m.color.multiplyScalar(1.28);
   if(dye)m.color.lerp(new T.Color(dye),.72)
  }
 }
 style(0);tint(null);return {style,tint,up,down,materials}
}

// Articulated salon customers. Local Y is up and +Z is the direction of travel.
// Rings define elliptical cross-sections, with forward offsets for the profile.
function createCustomer(T,scene,modelIndex,helpers){
 const {group,mesh,rod,oval,metal}=helpers;
 const customer=group(scene),spine=group(customer,0,.08,0),head=group(spine,0,.64,0),limbs=[];
 const baseId=baseIndex(modelIndex);
 const skin=helpers.shared?sampleComplexion(T).getHex():skinColor(baseId);
 const customerInfo=helpers.profile;const hair=hairPigment(baseId,customerInfo);
 const wardrobe=customerInfo?.seed||0;
 const cape=salonCape(T,spine,wardrobe||modelIndex);
 const jacket=[0xa74c51,0xc99a58,0x596858,0x886c86,0x395560,0x57757c,0x733344,0xb19b82,0x304663,0x37524a,0x9a5740,0xcca0a5][wardrobe?(wardrobe>>>7)%12:baseId];
 const coat=new T.MeshStandardMaterial({color:jacket,roughness:.91});
 const trim=wardrobe?(wardrobe>>>13)%3:modelIndex%3;
 const trousers=[0x312933,0x513431,0x3f3c39,0x352d34,0x46333e,0x262a34][baseId];
 const accent=[0xf9d2ad,0xffdfab,0xffdfb8,0xe9c7d6,0xd7ccc0,0xe6cb96][baseId];
 function rings(parent,sections,color,x=0,y=0,z=0){
  const geo=new T.BufferGeometry(),vertices=[],indices=[],weave=[],n=32;
  sections.forEach(([h,w,d,offset=0],j)=>{
   for(let i=0;i<n;i++){
    const t=i*Math.PI*2/n;
    const f=color===coat?1+.017*Math.cos(t*8+h*21)+.009*Math.sin(t*13):1;
    vertices.push(Math.sin(t)*w*f,h,Math.cos(t)*d*f+offset);
    weave.push(i/n,h)
    if(j>0){
     const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
     indices.push(a,b,a+n,b,b+n,a+n)
    }
   }
  });
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  geo.setAttribute('uv',new T.Float32BufferAttribute(weave,2));
  const surface=mesh(parent,geo,color,x,y,z);surface.material.side=T.DoubleSide;return surface
 }
 function piping(p,xyz,r,c){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(xyz.map(v=>new T.Vector3(...v))),14,r,6,false),c,0,0,0)
 }
 const fabric=document.createElement('canvas');fabric.width=fabric.height=256;
 const c=fabric.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,256,256);
 c.fillStyle='#230f192e';
 for(let i=0;i<256;i+=3){c.fillRect(i,0,.8,256);c.fillRect(0,i,256,.6)}
 if(trim===1)for(let i=0;i<256;i+=32){
  c.fillStyle='#34210f57';c.fillRect(i,0,3,256);c.fillRect(0,i,256,3);
  c.fillStyle='#34210f99';c.fillRect(i+6,0,1,256);c.fillRect(0,i+6,256,1)
 }
 if(trim===2)for(let i=0;i<256;i+=32)for(let j=0;j<256;j+=32){
  c.fillStyle='#22182978';c.beginPath();c.arc(i+((j/32)%2?22:6),j+16,3,0,Math.PI*2);c.fill()
 }
 coat.map=new T.CanvasTexture(fabric);coat.map.wrapS=coat.map.wrapT=T.RepeatWrapping;coat.map.repeat.set(2,3);coat.map.colorSpace=T.SRGBColorSpace;
 oval(customer,0,.04,0,.188,.12,.125,trousers);
 rings(spine,[[-.063,.201,.142],[-.008,.203,.136],[.097,.163,.107],[.145,.156,.109],[.245,.17,.126,.013],[.305,.184,.144,.016],[.375,.183,.125],[.41,.212,.099],[.449,.188,.088],[.48,.076,.064],[.485,.05,.046]],coat);
 rings(spine,[[.105,.162,.11],[.137,.161,.112]],0x51322c);
 oval(spine,0,.121,.112,.031,.018,.005,metal);
 for(let n=0;n<3;n++)oval(spine,0,.175+n*.061,.126+.017*n,.007,.007,.006,metal);
 const collarBand=rod(spine,0,.474,.005,.074,.05,coat,.099);
 if(trim===1)oval(spine,0,.395,.126,.023,.029,.008,metal);
 if(!helpers.shared)rod(spine,0,.502,.002,.051,.118,skin,.06);
 for(let s of [-1,1]){
  const collar=trim===0?[[.067,.487,.043],[.084,.438,.085],[.042,.36,.144],[0,.294,.165]]:
   trim===1?[[.055,.492,.048],[.083,.454,.087],[.062,.413,.108],[0,.39,.137]]:
   [[.079,.488,.043],[.104,.451,.076],[.092,.406,.098],[.058,.362,.137],[0,.346,.152]];
  piping(spine,collar.map(([x,y,z])=>[s*x,y,z]),trim===2?.002:.003,trim===2?metal:accent);
  if(trim===2)for(let k=0;k<6;k++)oval(spine,s*.013*k,.347+.035*(k/6)**2,.15-.0017*k,.007,.007,.007,accent);
  else piping(spine,[[s*.145,.35,.082],[s*.124,.238,.094],[s*.107,.137,.085]],.0028,accent);
  const hip=group(customer,s*.095,0,0),knee=group(hip,0,-.435,0),ankle=group(knee,0,-.43,0);
  rings(hip,[[-.46,.065,.065],[-.412,.068,.071],[-.21,.084,.092],[-.084,.099,.114],[.016,.095,.104],[.057,.058,.068]],trousers);
  oval(knee,0,.006,0,.068,.068,.072,trousers);
  rings(knee,[[-.421,.055,.063],[-.38,.052,.058],[-.18,.068,.071,-.009],[-.10,.072,.078,-.012],[.012,.064,.07]],trousers);
  rings(ankle,[[-.074,.056,.128,.061],[-.058,.056,.13,.06],[-.031,.056,.116,.045],[.008,.051,.068],[.047,.052,.056]],0x322022);
  oval(ankle,0,-.067,.059,.056,.014,.131,0x24191c);
  const arm=group(spine,s*.208,.402,0),elbow=group(arm,0,-.286,0),hand=group(elbow,0,-.249,0);
  rings(arm,[[-.305,.049,.052],[-.27,.05,.054],[-.245,.055,.059],[-.233,.052,.058],[-.176,.059,.067],[-.032,.066,.079],[.009,.066,.078],[.031,.054,.062],[.048,.038,.052],[.059,.005,.008]],coat);
  oval(elbow,0,0,0,.05,.05,.052,jacket);
  rings(elbow,[[-.25,.04,.042],[-.205,.042,.044],[-.072,.054,.056],[.015,.05,.052]],coat);
  rod(elbow,0,-.234,0,.044,.018,accent);oval(hand,0,-.026,0,.024,.05,.039,skin);
  for(let digit=0;digit<4;digit++){
   const z=(digit-1.5)*.016,length=[.029,.035,.037,.033][digit];
   const knuckle=oval(hand,-s*.002,-.059-length*.48,z,.01,length,.009,skin);
   knuckle.rotation.z=-s*.14
  }
  oval(hand,-s*.023,-.039,.028,.012,.031,.012,skin);
  arm.rotation.z=s*.094;
  limbs.push({hip,knee,ankle,arm,elbow,hand,s});
 }
 let coiffure={down:new T.Group(),style(){},tint(){}},setLook=()=>{};
 if(!helpers.shared){
 const customerKey=faces[modelIndex].key;
 const image=document.createElement('canvas');image.width=image.height=768;
 const tex=new T.CanvasTexture(image);tex.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide});
 mesh(head,sculptIdentity(guestSurface(T,customerKey),customerInfo?.features),material,0,0,0);
 coiffure=salonHair(T,head,baseId,hair,helpers);
 for(const s of [-1,1]){
  oval(head,s*.083,-.024,.003,.015,.033,.018,skin);
  oval(head,s*.09,-.049,.015,.008,.01,.008,metal)
 }
 setLook=function(source){
  const g=image.getContext('2d');g.drawImage(source,0,0,image.width,image.height);tex.needsUpdate=true;
  let dye=null;
  if(source===art&&layers[10]&&layers[10].opacity!==0){
   const ink=layers[10].ink,swatch=[0,0,0];let n=0;
   for(let i=0;i<ink.length;i+=148){
    if(ink[i+3]<60)continue;
    for(let k=0;k<3;k++)swatch[k]+=ink[i+k];n++
   }
   if(n>10)dye=asHex(swatch.map(k=>k/n))
  }
  coiffure.tint(dye)
 }
 setLook(pictures[customerKey]);
 }
 const hairstyle=coiffure.style;
 function move(t,entering){
  const smooth=x=>x*x*(3-2*x),ramp=(a,b)=>smooth(clamp((t-a)/(b-a)));
  const step=clamp((t-.09)/.59),turn=ramp(.625,.8),sit=ramp(.811,.997),back=ramp(.81,.988);
  cape.visible=sit>.75;collarBand.visible=!cape.visible;
  cape.scale.y=.08+.92*ramp(.921,.995);cape.position.y=.493*(1-cape.scale.y);
  const gait=step*12,grounded=clamp(Math.min(step,1-step)*17);
  const direction=entering?1:-1;
  const sway=Math.sin(gait*Math.PI)*grounded;
  const bend=ramp(.72,.9)-ramp(.9,1);
  const rest=.941-.266*sit;
  const rise=-Math.pow(Math.cos(gait*Math.PI),2)*.046*grounded;
  customer.position.set(-6.90*(1-step),rest+rise,.75-.371*ramp(.30,.68)-.799*back);
  customer.rotation.y=direction*(Math.PI*.5*(1-turn)+.18*Math.sin(ramp(.29,.68)*Math.PI));
  spine.rotation.x=.27*bend-.012*sit+.042*grounded;
  spine.rotation.y=sway*.084;
  spine.rotation.z=.026*sway;
  head.rotation.y=-spine.rotation.y*.72+direction*.16*Math.sin(turn*Math.PI)+.014*sit;
  head.rotation.z=.028*sway-.008*sit;
  coiffure.down.rotation.z=-.052*Math.sin(gait*Math.PI-.54)*grounded;
  coiffure.down.rotation.x=-spine.rotation.x*.23+grounded*.033;
  head.rotation.x=-spine.rotation.x*.65+Math.sin(gait*2*Math.PI)*grounded*.015;
  for(const {s,hip,knee,ankle,arm,elbow,hand} of limbs){
   const coord=(gait+(s===1?1:0))%2;
   // Keep the stance foot planted while the hip travels above it.
   const swing=coord>1;
   const stride=direction*.562*(swing?smooth(coord-1)-.5:.5-coord);
   const lift=swing?.10*Math.sin((coord-1)*Math.PI)**2:0;
   const forward=grounded*stride+.452*back;
   const drop=rest+rise-.084-grounded*lift-.15*ramp(.756,.902);
   const a=.435,b=.43,d=clamp(Math.hypot(forward,drop),.05,a+b);
   const flex=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
   hip.rotation.x=-Math.atan2(forward,drop)-Math.atan2(b*Math.sin(flex),a+b*Math.cos(flex));
   knee.rotation.x=flex;
   ankle.rotation.x=-(hip.rotation.x+flex)+lift*2.2;
   arm.rotation.z=s*(.094+.372*sit);
   arm.rotation.x=grounded*stride*.94-sit*.09;
   elbow.rotation.y=-s*.34*sit;
   elbow.rotation.x=-.21-Math.max(-stride,0)*grounded*.4-sit*1.04;
   hand.rotation.x=.23*sit;hand.rotation.z=-s*.55*sit;
  }
  customer.visible=t>0
 }
 function glance(point){
  const dx=point.x-customer.position.x,dz=point.z-customer.position.z;
  head.rotation.y=clamp(Math.atan2(dx,Math.max(.4,dz))*.62,-.58,.58);
  head.rotation.x=.022-clamp((point.y-1.44)/Math.hypot(dx,dz),-.09,.12)
 }
 return {root:customer,limbs,spine,head,cape,move,setLook,hairstyle,glance}
}

// A folded satin cape hangs from the collarbones and rests over both shoulders.
// The drape is attached to the spine and follows the seated skeleton.
function salonCape(T,spine,seed){
 const cloak=new T.Group();spine.add(cloak);
 const color=[0x532437,0x382b3e,0x233b3c,0x572f31,0x2b3147][seed%5];
 const silk=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.56,vertexColors:true});
 const edge=new T.MeshStandardMaterial({color:0xdaa86a,metalness:.45,roughness:.36});
 const path=[
  [.508,.063,.058,.002],[.49,.12,.093,.002],[.477,.194,.124,.004],
  [.461,.251,.138,.004],[.435,.294,.154,.008],[.4,.304,.166,.012],
  [.31,.298,.184,.02],[.208,.285,.194,.031],[.106,.271,.199,.058],
  [.048,.268,.201,.087],[.017,.274,.224,.106]
 ].map(p=>new T.Vector3(p[1],p[0],p[2]));
 const curve=new T.CatmullRomCurve3(path),points=[],colors=[],index=[];
 const rows=56,cols=176;
 function at(t,a){
  const v=curve.getPoint(t);
  const f=1+(.021*Math.cos(18*a-.7*t)+.013*Math.sin(29*a+t)+.007*Math.sin(37*a+3*t))*(.35+.65*t);
  return new T.Vector3(Math.sin(a)*v.x*f,v.y-.006*Math.sin(11*a)*t*t,.002+.11*t**3+v.z*f*Math.cos(a))
 }
 for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
  const t=i/rows,a=j*Math.PI*2/cols,k=i*cols+j,l=i*cols+(j+1)%cols;
  points.push(...at(t,a).toArray());
  const s=.84+.13*Math.sin(18*a-.7*t)+.07*Math.sin(29*a+t)-.26*(1-t)**4;
  colors.push(s,s,s);
  if(i)index.push(k-cols,l-cols,k,k,l-cols,l)
 }
 const g=new T.BufferGeometry();g.setIndex(index);
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const fabric=new T.Mesh(g,silk);fabric.receiveShadow=true;cloak.add(fabric);
 for(const t of [0,.017,.963,.98]){
  const cord=Array.from({length:116},(_,i)=>at(t,i*2*Math.PI/116));
  cloak.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cord,true),140,t===0?.0028:.0014,8,true),edge))
 }
 const pin=new T.Mesh(new T.OctahedronGeometry(.009,1),edge);pin.position.copy(at(.054,0));cloak.add(pin);
 return cloak
}

// Painted finishes and street views for the salon. All artwork is drawn locally.
function salonMaterials(T){
 const cache=new Map();
 function finish(key,w,h,draw,light=false){
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  let seed=473;const r=()=>((seed=seed*16807%2147483647)/2147483647);
  function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
  function fade(top,base){const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,top);f.addColorStop(1,base);rect(0,0,w,h,f)}
  function blob(x,y,a,b,col,tilt=0){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,tilt,0,2*Math.PI);g.fill()}
  function path(pts,col,width=1){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=width;g.stroke()}
  draw({g,r,rect,fade,blob,path,w,h});
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const material=light?new T.MeshBasicMaterial({map:texture}):new T.MeshStandardMaterial({map:texture,roughness:.73});
  cache.set(key,material);return material
 }
 function wall(newPaint){
  return finish('wall'+newPaint,1800,720,({r,rect,fade,blob,path})=>{
   fade(newPaint?'#f2c6b1':'#948a78',newPaint?'#ce8d89':'#d5ba99');
   if(newPaint){
    for(let x=0;x<1800;x+=56){
     rect(x,0,1,720,'#f7d0a8');
     for(let y=0;y<720;y+=100)path([[x+28,y],[x+53,y+50],[x+28,y+100],[x+3,y+50],[x+28,y]],'#fadaaf77',2)
    }
   }else{
    for(let i=0;i<18000;i++)blob(r()*1800,r()*720,1+r()*6,1+r()*4,r()>.5?'#ede2d410':'#3f2b2112');
    for(let [x,y] of [[53,185],[481,61],[1433,229],[1753,470],[192,451],[817,172],[1240,450]]){
     for(let j=0;j<90;j++){
      const px=x+(r()-.5)*85,py=y+(r()-.5)*121;
      blob(px,py,3+r()*12,3+r()*17,'#60473046');
      if(j%8===0)rect(px,py,r()*5,10+r()*74,'#322e181f')
     }
     for(let j=0;j<16;j++){
      const nx=x+34*(r()-.5),ny=y+6+r()*12;
      path([[x,y],[nx,ny]],'#493325ec',1+r()*2);
      if(r()>.72)path([[x,y],[x+16,y+5],[x+28,y+3],[x+41,y+13]],'#493325a9',1.4);
      x=nx;y=ny
     }
    }
    for(let i=0;i<90;i++)rect(r()*1800,0,3+r()*14,r()*114,'#38280e09')
   }
   fade('#30201761','#2d130900')
  })
 }
 function boards(fixed){
  return finish('floor'+fixed,1800,1200,({r,g,rect,blob,path})=>{
   rect(0,0,1800,1200,'#443126');
   const palette=fixed?['#c18554','#d59968','#b87a52','#ce8a55']:['#8b745f','#a5876e','#887765','#98795d'];
   for(let j=0;j<20;j++)for(let x=-((j%3)*140);x<1800;x+=420){
    const y=60*j;g.save();g.beginPath();g.rect(x,y,418.5,58.5);g.clip();
    rect(x,y,420,60,palette[Math.floor(r()*4)]);
    const q=x+r()*420;
    for(let k=0;k<53;k++){
     const a=x+r()*460-110,b=y+r()*60;
     const end=a+r()*310;
     const offset=(b-y-30)*.26;
     g.lineWidth=.3+r()*1.24;g.strokeStyle=k%3?'#2b120c20':'#ffe7c126';g.beginPath();g.moveTo(a,b);
     g.bezierCurveTo(q,b+offset,q+60,b-offset,end,b+r()*2);g.stroke()
    }
    for(let n=1;n<=4;n++)blob(q,y+28,n*5,n*1.2,'#33160522');
    if(!fixed){
     for(let n=0;n<3;n++)blob(x+r()*410,y+r()*55,2,2,'#332721ae');
     for(let n=0;n<4;n++){
      const u=x+r()*320,v=y+r()*60;path([[u,v],[u+r()*110,v+r()*22]],n%2?'#412e2572':'#fbe6be67',r()*3)
     }
    }
    rect(x,y,418,1.2,'#fff3dc70');g.restore()
   }
  })
 }
 function street(side,period){
  return finish('street'+side+'-'+period,384,512,({r,rect,fade,blob,path})=>{
   fade(['#8bafc8','#69abd7','#87bde4','#d5a5a0','#534470'][period],['#ffe7c4','#ffe6be','#ffedc9','#ffb279','#f19964'][period]);
   for(let n=0;n<19;n++)blob(r()*384,60+r()*93,r()*87,10+r()*22,'#fff4e556');
   for(let j=0;j<2;j++)for(let i=-1;i<5;i++){
    const x=i*148+(side>0?34:-22)+j*38,y=186+r()*121+90*j;
    rect(x,y,146,400,j?'#b7937c':'#ae9e97');rect(x,y-6,148,12,'#7c615d');
    for(let a=0;a<3;a++)for(let b=0;b<4;b++){
     rect(x+14+a*45,y+20+b*57,29,36,'#e6cdb5');rect(x+18+a*45,y+22+b*57,21,29,r()<.3?'#ffe0a2':'#716565')
    }
    rect(x+110,y-34,17,31,'#99766a')
   }
   for(let q=0;q<3;q++){
    const x=r()*384,y=235+r()*177;path([[x,513],[x,y]],'#79634e',11);
    for(let i=0;i<88;i++){const a=r()*Math.PI*2,b=r()*78;blob(x+Math.cos(a)*b,y+Math.sin(a)*b,12+r()*21,10+r()*21,i%2?'#597257a4':'#9e9b55a4')}
   }
   fade(['#ffeabc4f','#fff8cf2a','#ffe1ac33','#ff975457','#39356591'][period],['#f9c2894f','#f9c28932','#ffa47752','#ee784879','#221532ad'][period]);
   if(period>=3){
    for(let i=0;i<44;i++){
     const x=Math.floor(r()*9)*45+8,y=260+Math.floor(r()*5)*57;
     if(period===4||r()>.8)rect(x,y,19,22,period===4?'#ffd27aaf':'#ffcf6a6a')
    }
   }
   for(let i=0;i<8;i++)rect(i*48,0,48,40+6*Math.abs(i-4),i%2?'#9f5351':'#ffe2bb');
   for(let x of [32,192,231])path([[x+153,0],[x-41,512]],'#fff6e139',x===32?40:20)
  },true)
 }
 function glass(lit){
  return finish('glass'+lit,900,560,({r,fade,path,blob})=>{
   fade('#8e9a9e','#f3ded3');
   for(let x of [130,258,634,790])path([[x,0],[x-235,560]],'#fffff857',x===130?115:34);
   if(!lit){
    for(let i=0;i<1500;i++)blob(900*r(),560*r(),8*r(),6*r(),'#5651401a');
    for(let i=0;i<7;i++){
     const a=i*.89,len=150+r()*235;
     let x=716,y=129;
     for(let j=0;j<8;j++){
      const u=x+Math.cos(a)*len/8+32*r()-16,v=y+Math.sin(a)*len/8+26*r()-13;
      path([[x-2,y],[u-2,v]],'#fffff7cc',3);path([[x,y],[u,v]],'#493a33',2);x=u;y=v
     }
    }
   }
  })
 }
 function carpet(){
  return finish('carpet',740,520,({rect,blob,path})=>{
   rect(0,0,740,520,'#7f313f');
   for(let i of [8,17,50,56])path([[i,i],[740-i,i],[740-i,520-i],[i,520-i],[i,i]],'#f5c28d',i===17?5:2);
   for(let i=0;i<4;i++)for(let t=34;t<(i%2?501:719);t+=24){
    const x=i%2?i===1?35:705:t,y=i%2?t:i===0?35:485;blob(x,y,6,6,'#e6ad80')
   }
   for(let x=83;x<684;x+=41)for(let y=85;y<449;y+=41)path([[x-12,y],[x,y-15],[x+12,y],[x,y+15],[x-12,y]],'#c789654b',2)
  })
 }
 return {wall,boards,street,glass,carpet}
}


function framedArtMaterial(T,image,aspect){
 const w=512,h=Math.round(w/aspect),c=document.createElement('canvas');
 c.width=w;c.height=h;
 const g=c.getContext('2d');
 g.fillStyle='#efe0ce';g.fillRect(0,0,w,h);
 if(image){
  const iw=image.naturalWidth||image.width||w,ih=image.naturalHeight||image.height||h;
  const imgAspect=iw/ih;
  let sx=0,sy=0,sw=iw,sh=ih;
  if(imgAspect>aspect){sw=ih*aspect;sx=(iw-sw)/2}
  else{sh=iw/aspect;sy=(ih-sh)*.35}
  g.save();
  g.filter='saturate(.58) contrast(.82) brightness(1.04) sepia(.26) blur(.7px)';
  g.drawImage(image,sx,sy,sw,sh,0,0,w,h);
  g.restore();
 }
 // Warm pastel glaze so portraits blend softly into the painted salon walls.
 g.fillStyle='rgba(246,222,202,.24)';g.fillRect(0,0,w,h);
 g.fillStyle='rgba(218,175,165,.10)';g.fillRect(0,0,w,h);
 // Subtle matte watercolor-paper grain.
 g.fillStyle='rgba(255,247,236,.07)';
 for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);
 g.fillStyle='rgba(96,68,58,.04)';
 for(let x=0;x<w;x+=6)g.fillRect(x,0,1,h);
 const vig=g.createRadialGradient(w*.5,h*.46,w*.24,w*.5,h*.5,Math.max(w,h)*.72);
 vig.addColorStop(0,'rgba(255,244,230,0)');
 vig.addColorStop(1,'rgba(92,62,54,.22)');
 g.fillStyle=vig;g.fillRect(0,0,w,h);
 const tex=new T.CanvasTexture(c);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshStandardMaterial({map:tex,roughness:.9,metalness:.02});
}

// Walls cut away in the overview, plus the wash station and retail shelf.
function interior(T,room,h,refit){
 const {group,box,rod,oval,mesh,wallBox,label,finishes,metal,dark,white,oak,glow,trim}=h;
 const inner=group(room);
 inner.visible=false;
 const wood=trim,porcelain=refit?0xffedcf:0xc2bbaa,wallMat=finishes.wall(refit);
 const back=group(inner,0,0,SALON_HZ);back.rotation.y=Math.PI;
 const right=group(inner,SALON_HX,0,0);right.rotation.y=-Math.PI/2;
 const details=group(inner);
 const backDetails=group(details,0,0,SALON_HZ);backDetails.rotation.y=Math.PI;
 const rightDetails=group(details,SALON_HX,0,0);rightDetails.rotation.y=-Math.PI/2;
 inner.userData.details=details;
 // Leave a 1.7 m opening centred at world x = .85.
 for(const [p,w] of [[group(back,2.94),5.88],[group(back,-3.79),4.18],[right,SALON_HZ*2+.1]]){
  wallBox(p,0,1.78,0,w,3.56,.17,wallMat);
  box(p,0,.43,.1,w,.86,.065,wood,false).userData.occluder=true;
  box(p,0,.88,.15,w,.06,.08,metal,false).userData.occluder=true;
  box(p,0,3.48,.11,w,.14,.13,wood,false).userData.occluder=true;
  for(let j=-w/2;j<w/2;j+=.48)box(p,j,.43,.134,.03,.84,.04,refit?metal:dark,false).userData.occluder=true;
 }
 box(inner,0,3.63,0,SALON_HX*2+.16,.16,SALON_HZ*2+.1,refit?0xe7d8c0:0xb4a691,false).userData.occluder=true;
 for(let n of [-1,1]){
  rod(inner,n*2.8,3.52,.3,.412,.064,metal,undefined,false);rod(inner,n*2.8,3.47,.3,.381,.058,glow(),undefined,false)
 }
 // Storage, folded towels and a ceramic shampoo basin (major furniture always visible in interior).
 const wash=group(back,3.6,0,.16);wash.userData.use='room';
 box(wash,0,.479,.322,1.575,.936,.644,wood,false);box(wash,0,.96,.33,1.63,.105,.71,porcelain,false);
 for(let s of [-1,1]){
  box(wash,s*.382,.5,.658,.71,.787,.05,refit?0xc9856b:oak,false);
  box(wash,s*.131,.64,.722,.053,.186,.066,metal,false)
 }
 for(let n=0;n<4;n++)box(wash,-.562,1.056+n*.077,.317,.327,.078,.431,n%2?porcelain:0xd08778,false);
 const bowl=group(wash,.158,1.015,.363);
 const curve=[[.01,.02],[.14,.012],[.28,.04],[.356,.127],[.39,.212],[.385,.235],[.353,.231],[.327,.158],[.274,.077],[.153,.061],[0,.059]];
 const basin=mesh(bowl,new T.LatheGeometry(curve.map(v=>new T.Vector2(...v)),40),porcelain,0,0,0,false);
 basin.scale.set(1.133,1,.81);basin.material.side=T.DoubleSide;
 rod(bowl,0,.062,0,.051,.013,metal,undefined,false);
 const tap=new T.CatmullRomCurve3([[0,0,-.305],[0,.317,-.305],[0,.379,-.241],[0,.337,-.158]].map(p=>new T.Vector3(...p)));
 mesh(bowl,new T.TubeGeometry(tap,20,.024,8,false),metal,0,0,0,false);
 for(let s of [-1,1])rod(bowl,.11*s,.15,-.291,.036,.293,metal,undefined,false);
 // Small multi-part shampoo bottles on shelves go into innerDetails for frustum culling.
 const washProps=group(backDetails,3.6,0,.16);washProps.userData.use='room';
 for(let n=0;n<2;n++){
  const height=1.71+n*.596;
  box(wash,0,height,.164,1.58,.046,.35,wood,false);
  for(let k=0;k<7;k++){
   const x=-.637+.213*k,y=.145+((k+n)%3)*.056;
   if(!refit&&(k+n)%3===1)continue;
   rod(washProps,x,height+.023+y/2,.14,.071,y,[0x95454d,0xf1e4c8,0x477569][(n+k)%3],undefined,false);
   rod(washProps,x,height+.023+y+.04,.14,.041,.08,metal,undefined,false);
   rod(washProps,x,height+.023+y/2,.14,.073,.062,white,undefined,false)
  }
 }
 // Salon price board and appointment book (always visible in interior).
 const sign=group(back,1.15,2.13,.132);sign.scale.setScalar(.69);sign.userData.use='plan';
 box(sign,0,0,0,1.92,1.745,.091,metal,false);
 box(sign,0,0,.05,1.838,1.669,.023,0x2c2226,false);
 const rows=['RANDEVULAR','09.00    •    11.00',save.rooms.lounge?'13.00 • 15.00 • 17.00':'13.00    •    15.00','AJANDAYI AÇ'];
 rows.forEach((s,i)=>label(sign,s,0,.565-i*.37,.067,1.638,.313,'#302127',i?'#fff1d9':'#ffba75'));
 for(let i=0;i<3;i++){
  const ad=group(rightDetails,1.65-i*1.65,2.054,.125);ad.userData.use='tools';
  box(ad,0,0,0,1.097,1.51,.074,metal,false);box(ad,0,0,.048,1.016,1.426,.034,white,false);
  const artMat=framedArtMaterial(T,pictures[faces[[5,0,3][i]].key],.88/1.24);
  mesh(ad,new T.PlaneGeometry(.88,1.24),artMat,0,0,.071,false);
 }
 // The cutaway surfaces should not block the directional key light.
 inner.traverse(o=>o.castShadow=false);
 return inner
}

// Rigged dogs provide clips. Static meshes use a short alternating stride
// below the shoulders, preserving the original vertex positions at rest.
function petGait(T,asset,band,color){
 const root=asset.scene;
 if(asset.animations.some(a=>a.name==='Walk')){
  const mixer=new T.AnimationMixer(root);
  const clips=new Map(asset.animations.map(a=>[a.name,a]));
  const neck=root.getObjectByName('Neck2'),point=new T.Vector3();
  let active;
  return (dt,time,moving,eating)=>{
   const action=mixer.clipAction(clips.get(eating?'Eating':moving?'Walk':'Idle'));
   if(active!==action){
    active?.fadeOut(.18);
    action.reset().fadeIn(.18).play();active=action;
   }
   mixer.update(dt);
   if(color&&neck){
    neck.getWorldPosition(point);
    band.position.copy(band.parent.worldToLocal(point));
   }
  };
 }
 const legs=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  const pos=o.geometry.attributes.position;
  o.geometry.computeBoundingBox();
  const {min,max}=o.geometry.boundingBox,h=max.y-min.y;
  const vertices=[];
  for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),z=pos.getZ(i),x=pos.getX(i);
   const weight=clamp(1-(y-min.y)/(.36*h));
   // Fold the hind legs under the hips when the animal settles.
   const rear=clamp((.12-z/h)*2.6);
   const drop=rear*Math.min(.24*h,(y-min.y)*.68);
   if(weight>0||rear>0)vertices.push({i,y,z,weight,drop,rear,side:Math.sign(x*z)});
  }
  legs.push({pos,vertices,h});
 });
 let sitting=0;
 return (dt,time,walking,eating)=>{
  sitting+=((walking||eating?0:1)-sitting)*Math.min(1,dt*5);
  for(const {pos,vertices,h} of legs){
   for(const {i,y,z,weight,side,drop,rear} of vertices){
    const phase=time*12+(side>0?Math.PI:0);
    const swing=walking?Math.sin(phase):0;
    const lift=walking?Math.max(0,Math.cos(phase)):0;
    pos.setY(i,y+h*weight*.062*lift-drop*sitting);
    pos.setZ(i,z+h*(weight*swing*.112+rear*sitting*(.09+.15*weight)));
   }
   pos.needsUpdate=true;
  }
 };
}

// Three.js shop, one unit = one metre. The chair faces the open side of the room.
function makeRoom(host){
 const T=window.THREE, scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,5,-5,.1,80);
 const renderer=new T.WebGLRenderer({canvas:$('#sculpt'),antialias:true,alpha:true,preserveDrawingBuffer:true});
 const canvas=renderer.domElement;canvas.hidden=false;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const markShadows=()=>{renderer.shadowMap.needsUpdate=true};
 host.append(renderer.domElement);
 const hemi=new T.HemisphereLight(0xfff4dd,0xb7a1ad,1.85);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe4c0,2.25);sun.position.set(4,9,5);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-9.5,right:9.5,top:10.5,bottom:-9.5,near:.1,far:34});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;scene.add(sun);
 const finishes=salonMaterials(T);
 let room,door,person,actor,angle=.47,tilt=.48,zoom=1,animating=false,guest=-1,actorSeed=-1,token=0;
 const metal=0xb48b5b,dark=0x392b2a,white=0xf6e3ca,oak=0x925c39;
 function group(p,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
 function noShadow(g){g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g}
 function mesh(p,geo,color,x,y,z,shadow=true){
  const isGlow=color?.isMeshBasicMaterial;
  const a=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.66,metalness:color===metal?.55:.035}));
  a.position.set(x,y,z);p.add(a);
  a.castShadow=shadow&&!isGlow;a.receiveShadow=!isGlow;return a
 }
 const box=(p,x,y,z,w,h,d,c,shadow=true)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z,shadow);
 const rod=(p,x,y,z,r,h,c,b=r,shadow=true)=>mesh(p,new T.CylinderGeometry(r,b,h,24),c,x,y,z,shadow);
 function oval(p,x,y,z,w,h,d,c,shadow=true){const a=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z,shadow);a.scale.set(w,h,d);return a}
 // Map wall UVs by world height [0..3.56] so segmented/cutaway walls match main walls with zero seam.
 function wallBox(p,x,y,z,w,h,d,mat,shadow=false){
  const geo=new T.BoxGeometry(w,h,d);
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){
   const vy=clamp((y+pos.getY(i))/3.56,0,1);
   uv.setY(i,vy);
  }
  uv.needsUpdate=true;
  const m=mesh(p,geo,mat,x,y,z,shadow);
  m.userData.occluder=true;
  return m
 }
 function label(p,str,x,y,z,w,h,bg,fg,font='Georgia',width=1024){
  const c=document.createElement('canvas');c.width=width;c.height=Math.round(h/w*width);
  const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.min(c.height*.7,1.51*c.width/str.length)+'px '+font;g.fillText(str,c.width/2,c.height*.52);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z,false);return m
 }
 function dispose(g){if(!g)return;g.traverse(a=>{if(a.isInstancedMesh)a.dispose();a.skeleton?.dispose();a.geometry?.dispose();a.material?.map?.dispose();a.material?.dispose()});g.removeFromParent()}
 function resize(){
  if(!host.clientWidth)return;
  const w=host.clientWidth,h=host.clientHeight,a=w/h,y=Math.max(7.65,9.35/a)/zoom;
  if(canvas.parentNode!==host)host.append(canvas);
  const ratio=Math.min(1.65,devicePixelRatio,2048/w,1600/h);
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
  canvas.style.filter='';
  tour.resize();camera.zoom=1;Object.assign(camera,{left:-y*a,right:y*a,top:y,bottom:-y});
  camera.position.set(18*Math.sin(angle),1.25+18*Math.tan(tilt),2.35+18*Math.cos(angle));camera.lookAt(0,1.25,2.35);camera.updateProjectionMatrix();draw()
 }
 let counter,contents,terminal,posScreen,transaction,fromDesk=false,tillHand=null,handPickup=0,handDelivery=0,prevHeldCount=0;
 const POS_KEYS=['1','2','3','4','5','6','7','8','9','clear','0','ok'];
 const POS_LABELS=['1','2','3','4','5','6','7','8','9','C','0','✓'];
 const tillCamera=new T.PerspectiveCamera(38,1,.02,20);
 scene.add(tillCamera);
 const inks={200:'#844780',100:'#316d9e',50:'#b85e26',20:'#287254',10:'#b63a50',5:'#775788',1:'#916820',Kart:'#163966'};
 function flatLabel(parent,text,x,y,z,w,h,bg){
  const sign=label(parent,text,x,y,z,w,h,bg,'#fff8e0','Arial',256);
  sign.rotation.x=-Math.PI/2;
  return sign;
 }
 function currency(parent,d,x,y,z,count=1){
  const pile=group(parent,x,y,z),coin=d===1;
  const depth=coin?.009:.004,n=Math.min(10,count);
  for(let i=0;i<n;i++){
   if(coin)rod(pile,0,(i+.5)*depth,0,.064,depth,metal,undefined,false);
   else box(pile,0,(i+.5)*depth,0,.217,depth,.126,i%2?white:inks[d],false);
  }
  if(!coin){
   for(const side of [-1,1])box(pile,side*.096,n*depth+.002,0,.005,.001,.112,metal,false);
  }
  const title=d==='Kart'?'KART':d+' ₺';
  flatLabel(pile,title,0,n*depth+.001,0,coin?.094:.21,coin?.071:.121,inks[d]);
  return pile;
 }
 function buildHeldCash(tray){
  dispose(tillHand);tillHand=null;
  if(!transaction||transaction.isCard)return;
  tillHand=group(tillCamera);
  const skin=save.avatar?.skin||0xe6b596,cuff=save.avatar?.apron||0x7c3648;
  const rig=group(tillHand);
  rig.name='heldCashRig';
  // 1st-person right forearm cuff, wrist, palm and fingers connected seamlessly in view.
  const palm=group(rig,.018,-.044,.024);palm.rotation.set(.2,-.16,-.1);
  oval(palm,0,0,0,.044,.021,.052,skin,false);
  const arm=group(palm,.005,-.005,.042);arm.rotation.set(-.24,.06,-.05);
  const wrist=rod(arm,0,0,.032,.029,.072,skin,.032,false);wrist.rotation.x=Math.PI/2;
  const band=rod(arm,0,0,.07,.036,.015,metal,.037,false);band.rotation.x=Math.PI/2;
  const sleeve=rod(arm,0,0,.155,.036,.165,cuff,.041,false);sleeve.rotation.x=Math.PI/2;
  for(let f=0;f<4;f++){
   const fx=-.026+f*.0175;
   oval(palm,fx,-.003,-.046,.009,.009,.027,skin,false).rotation.x=.32;
  }
  const bills=tray.filter(d=>d>1),coins=tray.filter(d=>d===1);
  const fan=group(rig,-.002,.008,-.016);
  const shownBills=bills.slice(-10);
  const mid=(shownBills.length-1)/2;
  shownBills.forEach((d,i)=>{
   const offset=i-mid;
   const note=group(fan,offset*.017,Math.abs(offset)*-.0026+.022,i*.0024);
   note.rotation.set(-.05,offset*-.04,-offset*.11);
   box(note,0,0,0,.128,.074,.0024,white,false);
   box(note,0,0,.0014,.119,.065,.0012,inks[d],false);
   label(note,d+' ₺',0,0,.0026,.11,.055,inks[d],'#fff8e3','Arial',256);
  });
  coins.slice(-8).forEach((_,i)=>{
   const col=i%4,row=Math.floor(i/4);
   const c=group(palm,-.024+col*.018,.021+row*.007,.01-col*.004);
   c.rotation.x=.42;
   rod(c,0,0,0,.017,.0048,metal,undefined,false);
   flatLabel(c,'1 ₺',0,.0032,0,.025,.018,inks[1]);
  });
  // Thumb gently pinching the front of the held bills/coins.
  const thumb=group(palm,-.03,.019,.022);thumb.rotation.set(.18,.36,-.44);
  oval(thumb,0,0,0,.013,.012,.033,skin,false);
  positionTillHand();
 }
 function positionTillHand(){
  if(!tillHand)return;
  tillHand.visible=!!(transaction?.focused&&!transaction.isCard);
  if(!tillHand.visible)return;
  const aspect=tillCamera.aspect||1.5;
  const hasCash=tillHand.userData.count>0;
  const e=handDelivery*handDelivery*(3-2*handDelivery);
  const baseX=clamp(.105*aspect,.058,.165),baseY=hasCash?-.046:-.082,baseZ=-.55;
  const pop=Math.sin(handPickup*Math.PI)*.018;
  tillHand.position.set(
   baseX*(1-e)+.008*e,
   baseY*(1-e)+.052*e+pop,
   baseZ*(1-e)-1.02*e
  );
  tillHand.rotation.set(-.34*e,-.1*(1-e),-.05*(1-e));
 }
 function deliverPayment(done){
  if(!tillHand||!transaction?.focused){done();return}
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?90:380;
  const step=now=>{
   if(!transaction){done();return}
   handDelivery=clamp((now-start)/duration);
   positionTillHand();
   draw();
   if(handDelivery<1)requestAnimationFrame(step);
   else done();
  };
  requestAnimationFrame(step);
 }
 function buildCounter(){
  box(counter,-.36,.026,.146,1.125,.052,.65,dark,false);
  box(counter,-.36,.13,-.185,1.125,.26,.035,dark,false).rotation.x=-.18;
  label(counter,'MAISON BELLA',-.36,.16,-.156,.71,.13,'#35202a','#eac88a');
  for(let i=0;i<=4;i++)box(counter,-.91+i*.275,.072,.146,.013,.072,.65,metal,false);
  for(const z of [-.161,.15,.46])box(counter,-.36,.07,z,1.11,.05,.013,metal,false);
  updatePayment(drawerStock(save.coins),[]);
 }
 function updatePosDisplay(text,bg='#106554'){
  if(transaction){transaction.posDisplay=text;transaction.posBg=bg}
  if(!posScreen||!terminal)return;
  dispose(posScreen);
  posScreen=group(terminal);
  flatLabel(posScreen,text,0,.138,-.117,.27,.144,bg);
  draw();
 }
 function updatePayment(stock,tray){
  dispose(contents);contents=group(counter);
  cashValues.forEach((d,i)=>{
   const x=-.773+i%4*.275,z=i<4?-.008:.305;
   const cell=group(contents,x,.053,z);
   cell.userData.cash=d;
   box(cell,0,.002,0,.258,.004,.28,0x241b23,false);
   if(stock[d])currency(cell,d,0,.006,-.043,stock[d]);
   flatLabel(cell,d+' ₺ ×'+stock[d],0,.014,.087,.224,.073,stock[d]?inks[d]:'#403c42');
  });
  terminal=group(contents,.44,0,.16);
  terminal.scale.set(.74,.72,.74);
  terminal.userData.cash='pos';
  box(terminal,0,.066,0,.313,.13,.48,0x252333,false);
  box(terminal,0,.132,-.117,.288,.008,.16,0x141722,false);
  posScreen=group(terminal);
  const screenText=transaction?(transaction.isCard?(transaction.posDisplay||'0 ₺'):transaction.money+' ₺'):'POS';
  flatLabel(posScreen,screenText,0,.138,-.117,.27,.144,transaction?.posBg||'#106554');
  for(let i=0;i<12;i++){
   const kx=(i%3-1)*.082,kz=.004+Math.floor(i/3)*.061;
   const keyColor=i===11?0x2f9e66:i===9?0xc93b47:0xf4eee6;
   const keyBg=i===11?'#2f9e66':i===9?'#c93b47':'#f4eee6';
   const keyInk=i===11||i===9?'#fff8e8':'#2c1d25';
   const keyNode=group(terminal,kx,.138,kz);
   keyNode.userData.cash='pos:'+POS_KEYS[i];
   box(keyNode,0,0,0,.067,.018,.049,keyColor,false);
   const cap=label(keyNode,POS_LABELS[i],0,.0105,0,.062,.044,keyBg,keyInk,'Arial',128);
   cap.rotation.x=-Math.PI/2;
  }
  buildHeldCash(tray);
  if(tillHand){
   tillHand.userData.count=tray.length;
   if(tray.length>prevHeldCount){
    const pStart=performance.now();
    const bounce=now=>{
     if(!tillHand||!transaction)return;
     handPickup=clamp((now-pStart)/150);
     positionTillHand();draw();
     if(handPickup<1)requestAnimationFrame(bounce);else handPickup=0;
    };
    requestAnimationFrame(bounce);
   }
   prevHeldCount=tray.length;
   positionTillHand();
  }
  if(transaction)draw();
 }
 function focusPayment(){
  if(!transaction||animating||transaction.focused)return;
  transaction.focused=true;handDelivery=0;transaction.ready();
 }
 function beginPayment(bills,money,select,arrived,ready){
  if(windowView)windowView=null;
  if(coffeeSeat)coffeeSeat=null;
  transaction={money,select,ready,focused:false,isCard:bills[0]==='Kart'};
  handDelivery=0;handPickup=0;prevHeldCount=0;
  animating=true;closingIn=false;resize();
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?160:route?6100:3000;
  function approach(now){
   const t=clamp((now-start)/duration),step=clamp((t-.26)/.74);
   if(route){
    const rise=clamp(t/.12),travel=clamp((t-.12)/.88);
    const distance=travel*route.length;
    const segment=route.path.find(part=>distance<=part.end)||route.path.at(-1);
    const {a,b,start,end,yaw,previous}=segment;
    const f=clamp((distance-start)/(end-start));
    if(rise<1)actor.move(1-rise*.32,false);
    else actor.move(.09+.59*((travel*2)%1),true);
    person.position.lerpVectors(a,b,f);
    person.position.y=route.seatY+rise*(.941-route.seatY);
    const turn=clamp((distance-start)*3+rise-1);
    person.rotation.y=(previous+(yaw-previous)*turn)*clamp((1-t)*18);
    if(t>=1)route=null
   }else if(t<.26)actor.move(1-t*.32/.26,false);
   else{
    actor.move(.68-step*.59,false);
    person.position.x=step*4.26;
    person.position.z=.379+1.265*step;
    person.rotation.y=1.36*Math.min(1,step*8,(1-step)*6);
   }
   markShadows();
   if(t<1){draw();requestAnimationFrame(approach);return}
   const {arm,elbow,hand}=actor.limbs.find(l=>l.s===-1);
   arm.rotation.set(-1.43,0,0);elbow.rotation.set(-.82,0,0);
   hand.rotation.set(2.25,0,0);
   const offer=transaction.offer=group(hand,0,-.025,.073);
   offer.scale.setScalar(.56);
   bills.forEach((d,i)=>currency(offer,d,(i-(bills.length-1)/2)*.186,i*.009,i*.018));
   animating=false;markShadows();draw();arrived();
  }
  requestAnimationFrame(approach);
 }
 function endPayment(){
  dispose(tillHand);tillHand=null;handDelivery=0;handPickup=0;prevHeldCount=0;
  dispose(transaction?.offer);transaction=null;fromDesk=true;
 }
 const tour=createTour(T,host,draw,targetAt,activate);
 scene.add(tour.camera);
 // Reuse one character for the reflection and the front-facing portrait.
 let avatar;
 const studio=new T.Scene(),portrait=new T.PerspectiveCamera(29,1,.05,5);
 const fill=new T.DirectionalLight(0xffeddb,2.15);
 fill.position.set(-2,3,3);
 studio.add(fill,new T.HemisphereLight(0xfff4ea,0xe7c0b9,1.85));
 portrait.position.set(0,1.45,1.58);portrait.lookAt(0,1.45,0);
 function characterHead(head,{face,skin,hair,dye,accessory}){
  const male=face==='Erkek';
  head.scale.x=male?1.08:.97;
  const ink=0x251923;
  oval(head,0,.005,0,.146,.191,.149,skin);
  oval(head,0,-.04,.021,male?.137:.126,.143,.133,skin);
  oval(head,0,-.031,.15,.021,.033,.02,skin);
  oval(head,0,-.085,.145,.039,.011,.008,male?0x864847:0xbc4558);
  oval(head,0,.053,-.05,.16,.181,.148,dye);
  oval(head,0,.162,.039,.157,.085,.106,dye).rotation.z=.17;
  if(hair==='Topuz')oval(head,0,.221,-.077,.098,.089,.099,dye);
  if(hair==='Küt')oval(head,0,-.053,-.091,.18,.243,.105,dye);
  const glasses=accessory==='Gözlük'||accessory==='İkisi';
  if(glasses)box(head,0,.014,.175,.038,.008,.007,ink);
  for(const s of [-1,1]){
   const x=s*.058;
   oval(head,x,.013,.14,.033,.021,.012,0xfff9ef);
   oval(head,x,.013,.151,.016,.019,.006,ink);
   oval(head,x-.004,.019,.157,.005,.005,.002,white);
   oval(head,x,.056,.137,.041,male?.01:.006,.006,dye).rotation.z=-s*.14;
   oval(head,s*.145,-.018,0,.024,.044,.024,skin);
   if(hair==='Küt')oval(head,s*.151,-.035,.008,.041,.198,.076,dye);
   else oval(head,s*.131,.085,.039,.028,.078,.051,dye).rotation.z=s*.24;
   if(glasses){
    mesh(head,new T.TorusGeometry(.045,.004,6,24),ink,x,.013,.174);
    box(head,s*.112,.016,.091,.008,.009,.164,ink).rotation.y=-s*.18
   }
   if(accessory==='Küpe'||accessory==='İkisi'){
    mesh(head,new T.TorusGeometry(.029,.005,6,20),metal,s*.154,-.079,.092);
    oval(head,s*.154,-.111,.096,.011,.018,.011,white)
   }
  }
 }
 function makeAvatar(){
  const {face,skin,apron}=save.avatar;
  const male=face==='Erkek',body=group(scene),ink=0x251923;
  body.name='player';body.visible=false;
  characterHead(group(body,0,1.565,0),save.avatar);
  for(const s of [-1,1]){
   rod(body,s*.11,.45,0,.086,.8,ink,.068);
   oval(body,s*.11,.07,.043,.087,.067,.15,dark);
   oval(body,s*.224,1.15,0,.078,.208,.093,ink).rotation.z=s*.14;
   oval(body,s*.268,.93,0,.058,.182,.064,skin);
   oval(body,s*.269,.73,0,.049,.098,.063,skin)
  }
  rod(body,0,1.374,0,.077,.19,skin);
  oval(body,0,1.095,0,male?.245:.218,.288,.132,ink);
  rod(body,0,.86,0,.187,.43,apron,.25);
  box(body,0,1.174,.125,.285,.24,.038,apron);
  for(const s of [-1,1])box(body,s*.112,1.306,.087,.035,.154,.023,apron).rotation.x=-.54;
  box(body,0,1.065,.185,.332,.026,.014,metal);
  label(body,'BELLA',0,1.204,.146,.18,.054,'#31202a','#ffe1ae','Georgia',256);
  body.traverse(o=>o.castShadow=false);
  return body
 }
 let mirrorView=null,mirrorRT=null;
 const MIRROR_Z=-3.525;
 const mirrorClip=new T.Plane(new T.Vector3(0,0,1),-(MIRROR_Z-.005));
 const mirrorCam=new T.PerspectiveCamera(44,1,.04,26);
 const mirrorTargetCam=new T.PerspectiveCamera(44,1,.04,26);
 const mirrorReflCam=new T.PerspectiveCamera(76,2.34/1.52,.2,30);
 const mirrorReflVP=new T.Matrix4();
 const mirrorLight=new T.PointLight(0xfff1dc,0,4.5);
 mirrorLight.position.set(0,1.92,-3.24);
 scene.add(mirrorLight);
 function ensureMirrorRT(){
  if(!mirrorRT){
   mirrorRT=new T.WebGLRenderTarget(1024,1024,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
  }
  return mirrorRT;
 }
 function updateMirrorCamera(){
  if(!mirrorView)return;
  const w=host.clientWidth||1,h=host.clientHeight||1,aspect=w/h;
  mirrorCam.aspect=aspect;mirrorCam.fov=aspect<.82?56:44;
  const e=mirrorView.t*mirrorView.t*(3-2*mirrorView.t);
  const {anchorPos,yaw,pitch}=mirrorView;
  // Over-the-shoulder camera behind the player's right shoulder, strictly inside the salon (clear of walls & chair).
  const camX=clamp(anchorPos.x+.43+Math.sin(yaw)*.42,-1.1,1.1);
  const camY=clamp(anchorPos.y+1.58+pitch*.38,1.38,1.88);
  const camZ=clamp(anchorPos.z+.71*Math.cos(yaw),-2.32,-1.84);
  mirrorTargetCam.position.set(camX,camY,camZ);
  // Look past the foreground shoulder straight at the player's reflected face & upper body inside the mirror.
  const reflFaceZ=2*MIRROR_Z-anchorPos.z;
  mirrorTargetCam.lookAt(anchorPos.x+.01,anchorPos.y+1.47,reflFaceZ);
  mirrorCam.position.copy(mirrorView.fromPos).lerp(mirrorTargetCam.position,e);
  mirrorCam.quaternion.copy(mirrorView.fromQuat).slerp(mirrorTargetCam.quaternion,e);
  // Shift framing slightly left on wide screens so the reflected face sits clear of the right-hand editor panel.
  if(w>900)mirrorCam.setViewOffset(w,h,w*.09*e,0,w,h);
  else mirrorCam.clearViewOffset();
  mirrorCam.updateProjectionMatrix();mirrorCam.updateMatrixWorld();
  // Mirror the camera position across the mirror plane z = MIRROR_Z for physically accurate planar reflection.
  mirrorReflCam.position.set(mirrorCam.position.x,mirrorCam.position.y,2*MIRROR_Z-mirrorCam.position.z);
  mirrorReflCam.up.set(0,1,0);
  mirrorReflCam.lookAt(0,1.72,MIRROR_Z);
  mirrorReflCam.updateProjectionMatrix();mirrorReflCam.updateMatrixWorld();
  mirrorReflVP.multiplyMatrices(mirrorReflCam.projectionMatrix,mirrorReflCam.matrixWorldInverse);
 }
 function renderMirrorView(){
  const rt=ensureMirrorRT();
  const glass=room?.userData.mirrorGlass;
  const baseMirror=room?.userData.mirror;
  updateOcclusion('mirror',mirrorCam);
  updateMirrorCamera();
  if(glass&&avatar){
   glass.material.uniforms.tRefl.value=rt.texture;
   glass.material.uniforms.reflVP.value.copy(mirrorReflVP);
   glass.visible=false;
   if(baseMirror)baseMirror.visible=false;
   avatar.visible=true;
   mirrorLight.intensity=1.85;
   const prevClip=renderer.clippingPlanes;
   renderer.clippingPlanes=[mirrorClip];
   renderer.setRenderTarget(rt);
   renderer.clear();
   renderer.render(scene,mirrorReflCam);
   renderer.setRenderTarget(null);
   renderer.clippingPlanes=prevClip;
   if(baseMirror)baseMirror.visible=true;
   glass.visible=true;
   // Soften foreground lighting contrast so the close-up shoulder/nape recedes behind the crisp reflection.
   mirrorLight.intensity=.35;
  }
  renderer.render(scene,mirrorCam);
 }
 function refreshAvatar(){
  dispose(avatar);avatar=makeAvatar();
  if(mirrorView){
   avatar.position.copy(mirrorView.anchorPos);
   avatar.rotation.y=mirrorView.anchorYaw;
   avatar.visible=true;
  }
  draw();
 }
 function previewAvatar(target){
  if(mirrorView){refreshAvatar();return}
  dispose(avatar);avatar=makeAvatar();
  studio.add(avatar);avatar.visible=true;
  const side=Math.min(canvas.width,canvas.height,target.width);
  renderer.setViewport(0,0,side,side);
  try{
   renderer.render(studio,portrait);
   target.getContext('2d').clearRect(0,0,target.width,target.height);
   target.getContext('2d').drawImage(canvas,0,canvas.height-side,side,side,0,0,target.width,target.height)
  }finally{
   renderer.setViewport(0,0,canvas.width,canvas.height);
   scene.add(avatar);avatar.visible=false;draw()
  }
 }
 function openMirrorMode(){
  if(mirrorView?.anim)cancelAnimationFrame(mirrorView.anim);
  avatar??=makeAvatar();
  // Anchor the player directly in front of the vanity mirror, facing -Z (into the mirror).
  const anchorPos=new T.Vector3(-.14,0,-2.64);
  const anchorYaw=Math.PI;
  avatar.position.copy(anchorPos);
  avatar.rotation.y=anchorYaw;
  avatar.visible=true;
  $('#shop').classList.add('mirroring');
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:360;
  mirrorView={
   t:0,closing:false,anim:0,yaw:0,pitch:0,
   fromPos:tour.camera.position.clone(),
   fromQuat:tour.camera.quaternion.clone(),
   anchorPos,anchorYaw
  };
  const step=now=>{
   if(!mirrorView||mirrorView.closing)return;
   mirrorView.t=clamp((now-start)/duration);
   draw();
   if(mirrorView.t<1)mirrorView.anim=requestAnimationFrame(step);
   else mirrorView.anim=0;
  };
  mirrorView.anim=requestAnimationFrame(step);
  avatarPanel();
 }
 function closeMirrorMode(){
  if(!mirrorView||mirrorView.closing)return;
  if(mirrorView.anim)cancelAnimationFrame(mirrorView.anim);
  mirrorView.closing=true;
  const startT=mirrorView.t,start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:300;
  const step=now=>{
   if(!mirrorView)return;
   const p=clamp((now-start)/duration);
   mirrorView.t=startT*(1-p);
   draw();
   if(p<1)mirrorView.anim=requestAnimationFrame(step);
   else{
    mirrorView=null;
    $('#shop').classList.remove('mirroring');
    mirrorLight.intensity=0;
    if(room?.userData.mirrorGlass)room.userData.mirrorGlass.visible=false;
    if(avatar)avatar.visible=false;
    draw();
   }
  };
  mirrorView.anim=requestAnimationFrame(step);
 }
 let windowView=null;
 const WIN_X=[-4.05,4.05];
 const windowCam=new T.PerspectiveCamera(58,1,.04,48);
 const windowTargetCam=new T.PerspectiveCamera(58,1,.04,48);
 function updateWindowCamera(){
  if(!windowView)return;
  const w=host.clientWidth||1,h=host.clientHeight||1,aspect=w/h;
  windowCam.aspect=aspect;windowCam.fov=aspect<.82?68:58;
  const e=windowView.t*windowView.t*(3-2*windowView.t);
  const wx=WIN_X[windowView.index]??-4.05;
  windowTargetCam.position.set(wx,1.74,-3.56);
  windowTargetCam.rotation.order='YXZ';
  windowTargetCam.rotation.set(windowView.pitch,windowView.yaw,0,'YXZ');
  windowCam.position.copy(windowView.fromPos).lerp(windowTargetCam.position,e);
  windowCam.quaternion.copy(windowView.fromQuat).slerp(windowTargetCam.quaternion,e);
  windowCam.updateProjectionMatrix();windowCam.updateMatrixWorld();
 }
 function openWindowView(index){
  if(!tour.enabled)return;
  if(coffeeSeat)closeCoffeeSeat();
  if(windowView?.anim)cancelAnimationFrame(windowView.anim);
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:320;
  windowView={
   index,t:0,closing:false,anim:0,yaw:0,pitch:.02,
   fromPos:tour.camera.position.clone(),
   fromQuat:tour.camera.quaternion.clone()
  };
  $('#overObject').hidden=true;
  const step=now=>{
   if(!windowView||windowView.closing)return;
   windowView.t=clamp((now-start)/duration);
   draw();
   if(windowView.t<1)windowView.anim=requestAnimationFrame(step);
   else windowView.anim=0;
  };
  windowView.anim=requestAnimationFrame(step);
 }
 function closeWindowView(){
  if(!windowView||windowView.closing)return false;
  if(windowView.anim)cancelAnimationFrame(windowView.anim);
  windowView.closing=true;
  const startT=windowView.t,start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:260;
  const step=now=>{
   if(!windowView)return;
   const p=clamp((now-start)/duration);
   windowView.t=startT*(1-p);
   draw();
   if(p<1)windowView.anim=requestAnimationFrame(step);
   else{windowView=null;draw()}
  };
  windowView.anim=requestAnimationFrame(step);
  return true;
 }
 // 1st-person Coffee brewing, held steaming cup, and seated coffee drinking experience
 const coffeeCam=new T.PerspectiveCamera(58,1,.03,48);
 const coffeeTargetCam=new T.PerspectiveCamera(58,1,.03,48);
 scene.add(coffeeCam);
 let coffeeSeat=null,steamTex=null;
 const coffee={holding:false,brewing:false,sips:0,maxSips:5,sipProgress:0,sipping:false,hand:null,liquid:null,crema:null,steam:[]};
 const COFFEE_SEATS={
  sofa:{pos:new T.Vector3(4.52,1.24,-.45),yaw:1.48,pitch:-.04,yawRange:1.15},
  window:{pos:new T.Vector3(-4.05,1.46,-3.28),yaw:0,pitch:-.07,yawRange:1.18},
  lounge:{pos:new T.Vector3(0,1.24,ANNEX_Z+2.85),yaw:Math.PI,pitch:-.04,yawRange:1.1}
 };
 function getSteamTexture(){
  if(steamTex)return steamTex;
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d');
  const grd=g.createRadialGradient(32,32,4,32,32,30);
  grd.addColorStop(0,'rgba(255,248,238,0.62)');
  grd.addColorStop(.55,'rgba(255,244,230,0.24)');
  grd.addColorStop(1,'rgba(255,244,230,0)');
  g.fillStyle=grd;g.fillRect(0,0,64,64);
  steamTex=new T.CanvasTexture(c);steamTex.colorSpace=T.SRGBColorSpace;
  return steamTex;
 }
 function disposeHeldCoffee(){
  if(coffee.hand){dispose(coffee.hand);coffee.hand=null}
  coffee.liquid=coffee.crema=null;coffee.steam.length=0;
 }
 function buildHeldCoffee(){
  disposeHeldCoffee();
  const root=coffee.hand=new T.Group();
  root.name='heldCoffeeRig';
  const skin=save.avatar?.skin||'#e6b596',cuff=save.avatar?.apron||'#7c3648';
  // Warm porcelain open-top cup & saucer held in right hand
  const cup=group(root,0,0,0);
  rod(cup,0,-.042,0,.066,.007,0xfff7ec,.048,false);
  rod(cup,0,-.038,0,.048,.004,metal,.044,false);
  const cupWallMat=new T.MeshStandardMaterial({color:0xfff6ea,roughness:.28,metalness:.04,side:T.DoubleSide});
  const cupInnerMat=new T.MeshStandardMaterial({color:0xeadccf,roughness:.35,side:T.BackSide});
  mesh(cup,new T.CylinderGeometry(.042,.031,.088,28,1,true),cupWallMat,0,.008,0,false);
  mesh(cup,new T.CylinderGeometry(.039,.029,.084,24,1,true),cupInnerMat,0,.007,0,false);
  rod(cup,0,-.033,0,.031,.006,0xfff6ea,.031,false);
  const rimRing=mesh(cup,new T.TorusGeometry(.0415,.0028,8,28),metal,0,.052,0,false);
  rimRing.rotation.x=Math.PI/2;
  // Cup handle on the right side
  const handle=mesh(cup,new T.TorusGeometry(.023,.0055,8,20,Math.PI*1.15),0xfff6ea,.042,.01,0,false);
  handle.rotation.z=-Math.PI/2-.22;
  // Coffee liquid + crema surface inside open cup (visibly descends with each sip)
  coffee.liquid=rod(cup,0,.006,0,.034,.07,0x361910,.025,false);
  coffee.crema=oval(cup,0,.041,0,.0345,.003,.0345,0xb87a44,false);
  // 1st-person right hand fingers gripping the handle + wrist/apron cuff
  const palm=group(root,.068,-.014,.022);palm.rotation.set(.18,-.22,.28);
  oval(palm,0,0,0,.028,.024,.038,skin,false);
  for(let f=0;f<3;f++)oval(palm,-.018,.014-f*.014,-.014,.014,.009,.011,skin,false);
  const wrist=rod(palm,.02,-.018,.065,.025,.085,skin,.028,false);wrist.rotation.x=Math.PI/2;wrist.rotation.z=-.24;
  const sleeve=rod(palm,.038,-.036,.15,.033,.13,cuff,.038,false);sleeve.rotation.x=Math.PI/2;sleeve.rotation.z=-.24;
  // Soft rising steam wisps
  const stex=getSteamTexture();
  for(let i=0;i<5;i++){
   const sp=new T.Sprite(new T.SpriteMaterial({map:stex,transparent:true,opacity:.35,depthWrite:false}));
   sp.position.set(0,.07+i*.024,0);
   sp.scale.setScalar(.045+i*.012);
   cup.add(sp);
   coffee.steam.push({sprite:sp,phase:i*1.28});
  }
  updateCoffeeLiquid();
  tour.camera.add(root);
 }
 function updateCoffeeLiquid(){
  if(!coffee.liquid||!coffee.crema)return;
  const ratio=clamp(coffee.sips/coffee.maxSips,0,1);
  coffee.liquid.visible=ratio>.01;
  coffee.crema.visible=ratio>.01;
  if(ratio>.01){
   const rTop=.026+.0085*ratio;
   const rScale=rTop/.0345;
   coffee.liquid.scale.set(rScale,Math.max(.1,ratio),rScale);
   coffee.liquid.position.y=-.03+.035*ratio;
   coffee.crema.scale.set(rTop,.003,rTop);
   coffee.crema.position.y=-.03+.07*ratio;
  }
 }
 function updateHeldCoffee(activeCam,time){
  if(!coffee.hand)return;
  const visible=coffee.holding&&(activeCam===tour.camera||activeCam===coffeeCam);
  coffee.hand.visible=visible;
  if(!visible)return;
  if(coffee.hand.parent!==activeCam)activeCam.add(coffee.hand);
  const sip=Math.sin(coffee.sipProgress*Math.PI);
  const seated=activeCam===coffeeCam;
  const idleY=Math.sin(time*2.6)*.004;
  const bx=seated?.115:.155,by=(seated?-.118:-.138)+idleY,bz=seated?-.32:-.36;
  // Smoothly lift and tilt the cup toward the mouth during a sip
  coffee.hand.position.set(
   bx*(1-sip)+.012*sip,
   by*(1-sip)-.018*sip,
   bz*(1-sip)-.175*sip
  );
  coffee.hand.rotation.set(
   .22+.42*sip,
   -.38*(1-sip)-.12*sip,
   .06+.14*sip
  );
  const warmth=clamp(coffee.sips/coffee.maxSips,0,1);
  for(const w of coffee.steam){
   const cycle=(time*.52+w.phase)%1;
   w.sprite.visible=warmth>0;
   w.sprite.position.set(Math.sin(time*2.1+w.phase)*.014,.062+cycle*.115,Math.cos(time*1.7+w.phase)*.012);
   w.sprite.scale.setScalar(.034+cycle*.054);
   w.sprite.material.opacity=Math.sin(cycle*Math.PI)*.52*warmth;
  }
 }
 function brewCoffee(){
  if(!save.shop.espresso)return storePanel('advanced');
  if(!tour.enabled){toast('Kahve yapmak için "Dükkânı gez" moduna geç.');return}
  if(coffee.brewing)return;
  if(coffee.holding){toast('Elinde zaten sıcak bir kahve var! Koltuğa veya cam kenarına geçip içebilirsin.');return}
  coffee.brewing=true;
  coffeeBrewSound();
  toast('Taze espresso hazırlanıyor…');
  const esp=room?.userData.espresso;
  if(esp){esp.lamp.color.setHex(0xffb44c);esp.stream.visible=true}
  const start=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?220:1200;
  const step=now=>{
   const p=clamp((now-start)/dur);
   if(esp?.stream)esp.stream.scale.y=.65+.35*Math.sin(p*Math.PI*6);
   draw();
   if(p<1)requestAnimationFrame(step);
   else{
    coffee.brewing=false;coffee.holding=true;coffee.sips=coffee.maxSips;coffee.sipProgress=0;coffee.sipping=false;
    if(esp){esp.lamp.color.setHex(0x76e08c);esp.stream.visible=false}
    buildHeldCoffee();
    toast('Sıcak kahven hazır! Bekleme koltuğuna veya cam kenarına oturup içebilirsin.');
    draw();
   }
  };
  requestAnimationFrame(step);
 }
 function updateCoffeeSeatCamera(){
  if(!coffeeSeat)return;
  const w=host.clientWidth||1,h=host.clientHeight||1,aspect=w/h;
  coffeeCam.aspect=aspect;coffeeCam.fov=aspect<.82?68:58;
  const e=coffeeSeat.t*coffeeSeat.t*(3-2*coffeeSeat.t);
  coffeeTargetCam.position.copy(coffeeSeat.pos);
  coffeeTargetCam.rotation.order='YXZ';
  coffeeTargetCam.rotation.set(coffeeSeat.pitch,coffeeSeat.yaw,0,'YXZ');
  coffeeCam.position.copy(coffeeSeat.fromPos).lerp(coffeeTargetCam.position,e);
  coffeeCam.quaternion.copy(coffeeSeat.fromQuat).slerp(coffeeTargetCam.quaternion,e);
  coffeeCam.updateProjectionMatrix();coffeeCam.updateMatrixWorld();
 }
 function openCoffeeSeat(seatKey){
  if(!tour.enabled||!coffee.holding)return;
  const spec=COFFEE_SEATS[seatKey]||COFFEE_SEATS.sofa;
  if(windowView)windowView=null;
  if(coffeeSeat?.anim)cancelAnimationFrame(coffeeSeat.anim);
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:340;
  coffeeSeat={
   key:seatKey,pos:spec.pos.clone(),baseYaw:spec.yaw,yawRange:spec.yawRange,
   yaw:spec.yaw,pitch:spec.pitch,t:0,closing:false,anim:0,
   fromPos:tour.camera.position.clone(),fromQuat:tour.camera.quaternion.clone()
  };
  $('#overObject').hidden=true;
  const step=now=>{
   if(!coffeeSeat||coffeeSeat.closing)return;
   coffeeSeat.t=clamp((now-start)/duration);
   draw();
   if(coffeeSeat.t<1)coffeeSeat.anim=requestAnimationFrame(step);
   else coffeeSeat.anim=0;
  };
  coffeeSeat.anim=requestAnimationFrame(step);
 }
 function closeCoffeeSeat(){
  if(!coffeeSeat||coffeeSeat.closing)return false;
  if(coffeeSeat.anim)cancelAnimationFrame(coffeeSeat.anim);
  coffeeSeat.closing=true;
  const startT=coffeeSeat.t,start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:260;
  const step=now=>{
   if(!coffeeSeat)return;
   const p=clamp((now-start)/duration);
   coffeeSeat.t=startT*(1-p);
   draw();
   if(p<1)coffeeSeat.anim=requestAnimationFrame(step);
   else{coffeeSeat=null;draw()}
  };
  coffeeSeat.anim=requestAnimationFrame(step);
  return true;
 }
 function sipCoffee(){
  if(!coffeeSeat||coffeeSeat.closing||!coffee.holding||coffee.sipping||coffee.sips<=0)return;
  coffee.sipping=true;
  coffeeSipSound();
  const start=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?140:640;
  let decremented=false;
  const step=now=>{
   const p=clamp((now-start)/dur);
   coffee.sipProgress=p;
   if(!decremented&&p>=.52){
    decremented=true;
    coffee.sips=Math.max(0,coffee.sips-1);
    updateCoffeeLiquid();
   }
   draw();
   if(p<1)requestAnimationFrame(step);
   else{
    coffee.sipping=false;coffee.sipProgress=0;
    if(coffee.sips<=0){
     coffee.holding=false;
     disposeHeldCoffee();
     toast('Harika kahveydi! ☕');
     closeCoffeeSeat();
    }else draw();
   }
  };
  requestAnimationFrame(step);
 }
 // Frustum + portal direction culling: major furniture & rugs ALWAYS stay visible;
 // only small multi-part decorative/cosmetic prop groups behind the camera are culled.
 const camForward=new T.Vector3();
 const camFrustum=new T.Frustum();
 const projScreenMat=new T.Matrix4();
 const tmpPortalVec=new T.Vector3();
 const mainSalonBox=new T.Box3(new T.Vector3(-SALON_HX-.1,0,-SALON_HZ-.06),new T.Vector3(SALON_HX+.1,3.6,SALON_HZ+.02));
 const mainPortal=new T.Vector3(.85,1.5,SALON_HZ);
 const roomBoxes={
  wash:new T.Box3(new T.Vector3(-SALON_HX,0,ANNEX_Z),new T.Vector3(-1.93,3.6,ANNEX_Z+3.9)),
  lounge:new T.Box3(new T.Vector3(-1.93,0,ANNEX_Z),new T.Vector3(1.93,3.6,ANNEX_Z+3.9)),
  nails:new T.Box3(new T.Vector3(1.93,0,ANNEX_Z),new T.Vector3(SALON_HX,3.6,ANNEX_Z+3.9))
 };
 const roomPortals={
  wash:new T.Vector3(-3.86,1.5,ANNEX_Z),
  lounge:new T.Vector3(0,1.5,ANNEX_Z),
  nails:new T.Vector3(3.86,1.5,ANNEX_Z)
 };
 function isZoneInView(box,portal,camPos,camFwd){
  if(box.distanceToPoint(camPos)<1.25)return true;
  if(!camFrustum.intersectsBox(box))return false;
  tmpPortalVec.subVectors(portal,camPos);
  const dist=tmpPortalVec.length();
  if(dist<1.8)return true;
  return tmpPortalVec.dot(camFwd)/dist>-.25;
 }
 function setMajorZonesVisible(zones,inInterior){
  if(!zones)return;
  if(zones.mainMajor)zones.mainMajor.visible=true;
  if(zones.corridorMajor)zones.corridorMajor.visible=true;
  for(const r of rooms){
   const open=!!save.rooms[r.key];
   if(zones.roomMajor[r.key])zones.roomMajor[r.key].visible=open;
   if(zones.roomTallMajor[r.key])zones.roomTallMajor[r.key].visible=open&&inInterior;
  }
 }
 function setAllPropsVisible(zones,inInterior){
  if(!zones)return;
  if(zones.mainProps)zones.mainProps.visible=true;
  if(zones.innerDetails)zones.innerDetails.visible=inInterior;
  for(const r of rooms){
   const open=!!save.rooms[r.key],props=zones.roomProps[r.key];
   if(props)props.visible=open&&(props.userData.tallOnly?inInterior:true);
  }
 }
 function updateOcclusion(mode,cam){
  const zones=room?.userData.zones;
  if(!zones)return;
  const inInterior=mode!=='overview';
  room.userData.inner.visible=inInterior;
  if(zones.tourShell)zones.tourShell.visible=inInterior;
  if(zones.overviewShell)zones.overviewShell.visible=!inInterior&&!closingIn;
  // Never hide major furniture, rugs, mirror, chair, desk, lounge chairs, wash unit or manicure table.
  setMajorZonesVisible(zones,inInterior);
  if(mode==='overview'){
   setAllPropsVisible(zones,false);
   for(const badge of zones.lockBadges)badge.quaternion.copy(camera.quaternion);
   return;
  }
  if(mode==='window'){
   if(zones.mainProps)zones.mainProps.visible=true;
   if(zones.innerDetails)zones.innerDetails.visible=false;
   for(const r of rooms){
    if(zones.roomProps[r.key])zones.roomProps[r.key].visible=false;
   }
   return;
  }
  if(mode==='service'){
   const px=person?.position.x??0;
   const activeRoom=px<0?'wash':'nails';
   if(zones.mainProps)zones.mainProps.visible=false;
   if(zones.innerDetails)zones.innerDetails.visible=false;
   for(const r of rooms){
    if(zones.roomProps[r.key])zones.roomProps[r.key].visible=r.key===activeRoom&&!!save.rooms[r.key];
   }
   return;
  }
  if(mode!=='tour'||!cam){
   setAllPropsVisible(zones,true);
   if(mode==='mirror'){
    for(const r of rooms){
     if(zones.roomProps[r.key])zones.roomProps[r.key].visible=false;
    }
   }
   return;
  }
  cam.updateMatrixWorld();
  projScreenMat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  camFrustum.setFromProjectionMatrix(projScreenMat);
  cam.getWorldDirection(camForward);
  const camPos=cam.position;
  // Cull ONLY small prop groups that are completely outside the camera frustum / behind portal direction.
  if(zones.mainProps)zones.mainProps.visible=isZoneInView(mainSalonBox,mainPortal,camPos,camForward);
  if(zones.innerDetails){
   const lookingAtBackOrRight=camPos.z>1.2||camForward.z>-.35||camForward.x>.18;
   zones.innerDetails.visible=isZoneInView(mainSalonBox,mainPortal,camPos,camForward)&&lookingAtBackOrRight;
  }
  for(const r of rooms){
   const props=zones.roomProps[r.key];
   if(!props)continue;
   props.visible=!!save.rooms[r.key]&&isZoneInView(roomBoxes[r.key],roomPortals[r.key],camPos,camForward);
  }
 }
 let serviceView=null,route=null;
 const serviceCamera=new T.PerspectiveCamera(40,1,.008,14);
 function serviceSeat(kind){
  const nails=kind==='nails';
  const wx=rooms.find(r=>r.key==='wash').x,nx=rooms.find(r=>r.key==='nails').x;
  actor.move(1,true);
  person.position.set(...(nails?[nx-.74,.568,ANNEX_Z+2]:[wx-.66,.679,ANNEX_Z+2.23]));
  person.rotation.y=nails?Math.PI/2:Math.PI;
  actor.spine.rotation.set(nails?.1:-.18,0,0);
  actor.head.rotation.set(0,0,0);
  actor.cape.visible=!nails;
  person.updateMatrixWorld(true);
  if(nails)for(const l of actor.limbs){
   l.hand.visible=false;
   l.arm.rotation.set(-.47,0,-l.s*.32);
   l.elbow.rotation.set(-1.09,0,0)
  }
  const effects=group(scene);
  const cameraAt=(eye,target,fov)=>{
   const aspect=host.clientWidth/host.clientHeight;
   serviceCamera.aspect=aspect;
   serviceCamera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)/Math.min(1,aspect*1.15))*180/Math.PI;
   serviceCamera.position.set(...eye);serviceCamera.lookAt(...target);
   serviceCamera.updateProjectionMatrix();serviceCamera.updateMatrixWorld()
  };
  serviceView=()=>nails?cameraAt([nx+.95,1.65,ANNEX_Z+1.1],[nx-.5,1,ANNEX_Z+2],48):cameraAt([wx-.1,1.72,ANNEX_Z+.72],[wx-.66,1.22,ANNEX_Z+2.3],50);
  markShadows();resize();
  return {T,effects,group,box,rod,oval,mesh,draw,cameraAt,camera:serviceCamera,actor,hair:sculpture.hair,
   zoom(fn){serviceView=fn;draw()},
   leave(pay){
    dispose(effects);serviceView=null;
    for(const l of actor.limbs)l.hand.visible=true;
    if(pay){
     // Follow the door centres before turning down the main aisle to the till.
     route={seatY:person.position.y,path:[],length:0};
     let a=person.position.clone(),previous=person.rotation.y;
     const x=nails?nx:wx;
     for(const [u,z] of [[x,ANNEX_Z+.86],[x,4.98],[.85,4.98],[.85,1.35],[4.26,1.644]]){
      const b=new T.Vector3(u,.941,z),start=route.length;
      const angle=Math.atan2(u-a.x,z-a.z);
      const yaw=angle+Math.round((previous-angle)/(2*Math.PI))*2*Math.PI;
      route.length+=Math.hypot(u-a.x,z-a.z);
      route.path.push({a,b,start,end:route.length,yaw,previous});
      a=b;previous=yaw
     }
    }else pose(0)
   }
  }
 }
 function syncWaitingGuests(force=false){
  if(!room?.userData.waiting?.length||!save.rooms.lounge)return;
  for(const seat of room.userData.waiting){
   const next=planner().order[slot()+seat.userData.wait];
   seat.visible=next!==undefined;
   if(!seat.visible)continue;
   const who=visitor(next);
   if(force||seat.userData.profile!==who){
    dispose(seat.userData.body);
    seat.userData.profile=who;
    seat.userData.body=waitingGuest(seat,who)
   }
  }
 }
 onHeadsReady(()=>{syncWaitingGuests(true);markShadows();draw()});
 function draw(){
  if(!room?.userData.inner||canvas.parentNode!==host)return;
  const nowSec=performance.now()/1000;
  const isOverviewMode=!tour.enabled&&!walking&&!transaction&&!animating&&!serviceView&&!mirrorView&&!windowView&&!coffeeSeat;
  streetState.overviewPathGroup.visible=isOverviewMode;
  streetState.walkers.visible=isOverviewMode;
  if(tillHand)tillHand.visible=false;
  if(coffee.hand)coffee.hand.visible=false;
  if(coffeeSeat){
   if(!tour.enabled){coffeeSeat=null}
   else{
    updateCoffeeSeatCamera();
    updateOcclusion('tour',coffeeCam);
    updateHeldCoffee(coffeeCam,nowSec);
    renderer.render(scene,coffeeCam);
    const help='Kahveni yudumluyorsun ('+coffee.sips+'/'+coffee.maxSips+') · Yudum: Tıkla / Boşluk / F · Etrafa bak: Sürükle · Kalk: Esc';
    if($('#tourHelp').textContent!==help)$('#tourHelp').textContent=help;
    $('#cross').classList.remove('found');
    return;
   }
  }
  if(windowView){
   if(!tour.enabled){windowView=null}
   else{
    updateOcclusion('window',windowCam);
    updateWindowCamera();
    renderer.render(scene,windowCam);
    const help='Dışarıyı izliyorsun · Sürükleyerek etrafa bak · Dönmek için F veya Esc';
    if($('#tourHelp').textContent!==help)$('#tourHelp').textContent=help;
    $('#cross').classList.remove('found');
    return;
   }
  }
  if(mirrorView){
   renderMirrorView();return
  }
  if(serviceView){
   updateOcclusion('service',serviceCamera);
   serviceView();renderer.render(scene,serviceCamera);return
  }
  if(transaction?.focused){
   updateOcclusion('till',tillCamera);
   tillCamera.aspect=host.clientWidth/host.clientHeight;
   if(transaction.isCard){
    const r=Math.max(.56,.96/tillCamera.aspect);
    tillCamera.position.set(4.25,1.19+r*.86,2.52+r*.51);
    tillCamera.lookAt(4.25,1.19,2.52);
   }else{
    const r=Math.max(.98,1.76/tillCamera.aspect);
    tillCamera.position.set(3.89,1.18+r*.88,2.51+r*.475);
    tillCamera.lookAt(3.89,1.18,2.51);
   }
   tillCamera.updateProjectionMatrix();
   tillCamera.updateMatrixWorld();
   positionTillHand();
   renderer.render(scene,tillCamera);return;
  }
  if(route&&animating&&person.position.z>3.54){
   updateOcclusion('route',serviceCamera);
   const {x,z}=person.position;
   serviceCamera.aspect=host.clientWidth/host.clientHeight;
   serviceCamera.fov=78;serviceCamera.updateProjectionMatrix();
   serviceCamera.position.set(x,2.75,z>5.46?z-1.25:4.21);
   serviceCamera.lookAt(x,1.08,z);renderer.render(scene,serviceCamera);return
  }
  const view=animating&&closingIn?approachCamera:tour.enabled?tour.camera:camera;
  updateOcclusion(tour.enabled?'tour':'overview',view);
  if(view===tour.camera)updateHeldCoffee(tour.camera,nowSec);
  syncWaitingGuests();
  if(!transaction&&!animating&&person?.visible&&save.inChair)actor.glance(view.position);
  renderer.render(scene,view);
  if(tour.enabled){
   const center=targetAt({clientX:host.clientWidth/2,clientY:host.clientHeight/2});
   const help='WASD ile yürü · Sürükleyerek bak'+(center?' · F — '+interactionName(center):coffee.holding?' · Elde kahve ('+coffee.sips+'/'+coffee.maxSips+') · Koltuğa veya cam kenarına otur':'');
   if($('#tourHelp').textContent!==help)$('#tourHelp').textContent=help;
   $('#cross').classList.toggle('found',!!center)
  }
 }
 // Start with a usable object, then swap in the GLB only if its owner still exists.
 function modelSlot(parent,item,fallback,loaded,refresh=draw){
  const slot=group(parent),standIn=group(slot);
  fallback(standIn);
  if(!T.GLTFLoader)return slot;
  new T.GLTFLoader().loadAsync(item.path).then(asset=>{
   const model=asset.scene;
   let owner=slot;
   while(owner.parent)owner=owner.parent;
   if(!owner.isScene){dispose(model);return}
   model.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(model,true);
   const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   if(!(size.y>0&&Number.isFinite(size.y)))throw Error('Geçersiz model boyutu');
   model.position.sub(center);model.position.y+=size.y/2;
   const normalized=new T.Group();
   normalized.scale.setScalar(item.height/size.y);
   normalized.add(model);
   model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
   loaded?.(normalized,asset);
   dispose(standIn);slot.add(normalized);slot.userData.loaded=item.key;
   markShadows();refresh();
  }).catch(err=>console.warn(item.path+' yüklenemedi, salon modeli kullanılıyor.',err));
  return slot;
 }
 function petModel(parent,item,refresh=draw){
  const {cat,height,coat,key}=item;
  const body=group(parent);
  const color=collars[save.pets[key]?.collar]?.color;
  const band=group(body);
  if(color){
   const [y,z,r]=item.neck||[.53,.32,.118];
   band.position.set(0,y*height,z*height);band.rotation.x=.61;
   rod(band,0,0,0,r*height,.047,color);
   oval(band,0,-.026,r*height,.018,.021,.008,metal);
  }
  let gait,rest,back,fold=0;
  const feet=[];
  function fallback(p){
   const shape=group(p);shape.scale.setScalar(height);
   function ball(x,y,z,w,h,d,c){
    const o=mesh(shape,new T.IcosahedronGeometry(1,1),c,x,y,z);
    o.scale.set(w,h,d);return o;
   }
   back=ball(0,.39,0,.216,.23,.38,coat);
   ball(0,.7,.32,.263,.246,.24,coat);
   for(const side of [-1,1]){
    for(const z of [-.21,.21])feet.push(ball(.119*side,.19,z,.078,.19,.075,coat));
    ball(.1*side,.73,.538,.035,.046,.029,0x241524);
    if(cat)mesh(shape,new T.ConeGeometry(.113,.216,4),coat,side*.15,.92,.31);
    else ball(.234*side,.694,.264,.084,.193,.133,0x654139);
   }
   ball(0,.644,.523,.133,.086,.104,white);
   ball(0,.68,.621,.043,.031,.03,0x322228);
   ball(0,.53,-.368,.052,.245,.054,coat).rotation.x=-.62;
   band.position.set(0,.545*height,.254*height);band.scale.setScalar(1.45);
  }
  const standing=modelSlot(body,item,fallback,(model,asset)=>{
   const [y,z]=item.neck||[.53,.32];
   band.position.set(0,y*height,z*height);band.scale.setScalar(1);
   feet.length=0;back=null;
   if(cat&&key==='ginger')model.traverse(o=>{
    if(o.isMesh)o.material.color.setRGB(2.8,1.12,.5);
   });
   gait=petGait(T,asset,band,color);
  },refresh);
  if(cat&&parent.parent===room){
   rest=modelSlot(body,{...item,key:'cat_01',path:'./assets/models/pets/cat_01.glb',height:height*.91},()=>{},model=>{
    model.rotation.y=-Math.PI/2;
    if(key==='blue')model.traverse(o=>{
     if(!o.isMesh)return;
     if(o.material.name==='body')o.material.color.setHex(coat);
     if(o.material.name==='spot')o.material.color.setHex(0x5a6174);
    });
   },refresh);
   rest.visible=false;
  }
  return {body,pose(dt,time,walking,eating){
   const seated=rest?.userData.loaded&&!walking&&!eating;
   if(rest)rest.visible=!!seated;
   standing.visible=!seated;
   if(cat&&standing.userData.loaded){
    band.position.set(0,(seated?.56:.53)*height,(seated?.306:.32)*height);
    band.rotation.x=seated?.21:.61;
   }
   if(!seated)gait?.(dt,time,walking,eating);
   if(back){
    fold+=((walking||eating?0:1)-fold)*Math.min(1,dt*6);
    back.rotation.x=-fold*.44;back.position.y=.39-fold*.085;
   }
   for(const foot of feet){
    if(foot.position.z<0){
     foot.position.y=.19-fold*.088;foot.position.z=-.21+fold*.1;
     foot.scale.y=.19-fold*.088;
    }
    foot.rotation.x=walking?Math.sin(time*12)*Math.sign(foot.position.x*foot.position.z)*.56:0;
   }
  }};
 }
 const companions=new Map();
 let petFrame=0,lastPetFrame=0;
 function foodBowl(parent){
  const bowl=group(parent);
  rod(bowl,0,.04,0,.106,.08,0xbd4057,.135);
  rod(bowl,0,.082,0,.111,.012,metal);
  rod(bowl,0,.089,0,.094,.008,dark);
  for(let i=0;i<34;i++){
   const a=i*2.4,r=.083*Math.sqrt(i/34);
   mesh(bowl,new T.IcosahedronGeometry(.016),i%2?0xa6532a:0xd99349,r*Math.sin(a),.115-r*.23,r*Math.cos(a));
  }
  return bowl;
 }
 function heart(parent,angry=false){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 76px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  if(angry){
   ctx.fillStyle='#ef6146';ctx.beginPath();ctx.arc(48,48,42,0,Math.PI*2);ctx.fill();
   ctx.lineWidth=5;ctx.strokeStyle='#fff2dc';ctx.stroke();
   ctx.strokeStyle='#411728';ctx.lineCap='round';ctx.lineWidth=7;
   ctx.beginPath();ctx.moveTo(22,33);ctx.lineTo(40,42);ctx.moveTo(74,33);ctx.lineTo(56,42);
   ctx.moveTo(34,67);ctx.quadraticCurveTo(48,53,62,67);ctx.stroke()
  }else{
   ctx.lineWidth=5;ctx.strokeStyle='#fff2dc';ctx.strokeText('♥',48,48);
   ctx.fillStyle='#ef4165';ctx.fillText('♥',48,48);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
  sprite.visible=false;parent.add(sprite);return sprite;
 }
 const PET_MIN_DIST=.86;
 const petSpots={
  bed1:[-1.95,3.05],bed2:[-.85,3.05],rugRest:[-2.65,1.3],sunRest:[2.45,-1.65],
  food:[-1.58,2.12],water:[-1.12,2.12]
 };
 const REST_KEYS=['bed1','bed2','rugRest','sunRest'];
 function petCorner(){
  const corner=group(room);
  corner.name='petCorner';
  // Two distinct cushioned pet beds with generous spacing so pets never overlap while resting.
  const bedSpecs=[
   {x:-1.95,z:3.05,rim:0xa34d60,pad:0xf2c39b},
   {x:-.85,z:3.05,rim:0x3e6b6b,pad:0xf0d6b8}
  ];
  for(const {x,z,rim,pad} of bedSpecs){
   const bed=group(corner,x,0,z);
   oval(bed,0,.075,0,.48,.086,.4,rim);
   oval(bed,0,.127,0,.415,.055,.33,pad);
   for(const side of [-1,1])oval(bed,side*.395,.164,0,.084,.099,.32,rim);
   oval(bed,0,.19,.3,.42,.12,.1,rim);
  }
  const food=group(corner,-1.58,0,2.48);
  rod(food,0,.055,0,.138,.11,0x9b3451,.16);
  rod(food,0,.112,0,.142,.018,metal);
  oval(food,0,.12,0,.125,.029,.125,0x98522e);
  for(let i=0;i<7;i++)oval(food,.082*Math.sin(i),.143,.082*Math.cos(i),.027,.016,.027,0xca8541);
  rod(corner,-1.12,.055,2.48,.138,.11,0x397375,.16);
  rod(corner,-1.12,.112,2.48,.142,.018,metal);
  rod(corner,-1.12,.123,2.48,.127,.008,0x82d8ed);
  corner.traverse(o=>o.castShadow=false);
  return corner
 }
 function pickRestSpot(pet){
  const others=[...companions.values()].filter(o=>o!==pet);
  return REST_KEYS.find(k=>{
   if(others.some(o=>o.goal===k))return false;
   const [gx,gz]=petSpots[k];
   if(!allowed(gx,gz,.13))return false;
   return others.every(o=>Math.hypot(o.root.position.x-gx,o.root.position.z-gz)>=PET_MIN_DIST+.1);
  });
 }
 // Plan only when an animal changes its destination. Probe against the same
 // furniture footprints as the normal walk, including purchased decorations.
 function petRoute(pet,goal){
  const [gx,gz]=petSpots[goal],{x,z}=pet.root.position;
  const queue=[{x,z}],seen=new Set();
  for(let i=0;i<queue.length;i++){
   const node=queue[i];
   if(Math.hypot(gx-node.x,gz-node.z)<.22){
    const path=[{x:gx,z:gz}];
    for(let n=node;n.prev;n=n.prev)path.push(n);
    return path
   }
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
    const u=node.x+dx*.18,v=node.z+dz*.18;
    const cell=Math.round(u/.18)*100+Math.round(v/.18);
    if(seen.has(cell))continue;
    seen.add(cell);
    if(allowed(u,v,.13)&&allowed(u-dx*.09,v-dz*.09,.13))queue.push({x:u,z:v,prev:node})
   }
  }
  return []
 }
 function headTo(pet,goal){
  pet.path=petRoute(pet,goal);pet.goal=goal;pet.moving=false;pet.timer=0;
  pet.eating=false;pet.sleeping=false
 }
 function visitCorner(pet,dt){
  const p=pet.root.position;
  while(pet.path.length){
   const next=pet.path.at(-1),dx=next.x-p.x,dz=next.z-p.z;
   const length=Math.hypot(dx,dz);
   if(length<.06){pet.path.pop();continue}
   pet.angle=Math.atan2(dx,dz);
   const stride=Math.min(dt*.86,length);
   const nx=p.x+dx*stride/length,nz=p.z+dz*stride/length;
   if(!clearPath(pet,nx,nz,.72)){
    // Avoid walking through another pet; pick a free rest spot or wait briefly.
    if(REST_KEYS.includes(pet.goal)){
     const alt=pickRestSpot(pet);
     if(alt&&alt!==pet.goal){headTo(pet,alt);return false}
    }
    pet.goal=null;pet.path=[];pet.timer=.8;return false;
   }
   p.x=nx;p.z=nz;
   return true
  }
  if(!pet.sleeping&&!pet.eating){
   const isRest=REST_KEYS.includes(pet.goal);
   pet.sleeping=isRest;pet.eating=!isRest;
   pet.angle=pet.sleeping?0:Math.PI;
   pet.timer=pet.sleeping?9:2;
   if(pet.eating)pet.joy=2
  }
  if(pet.timer<=0){
   if(pet.goal==='food')headTo(pet,'water');
   else{
    pet.goal=null;pet.sleeping=pet.eating=false;
    pet.restAt=18+Math.random()*18;pet.timer=0
   }
  }
  return false
 }
 function syncPets(){
  const corner=room.userData.petCorner??=petCorner();
  corner.visible=Object.keys(save.pets).length>0;
  for(const [key,pet] of companions){
   if(save.pets[key])continue;
   companions.delete(key);dispose(pet.root)
  }
  const starts=[[-2.1,1.35],[1.35,1.85],[-3.15,.65],[.55,1.35],[-1.15,1.85],[2.45,.85]];
  pets.forEach((item,i)=>{
   const state=save.pets[item.key];
   if(!state)return;
   const old=companions.get(item.key);
   if(old&&old.collar===state.collar)return;
   const start=old?[old.root.position.x,old.root.position.z]:starts[i];
   if(old)dispose(old.root);
   const [x,z]=[start,...starts].find(([a,b])=>clearPath(old,a,b))||start;
   const root=group(room,x,.034,z);
   root.userData.use='pet:'+item.key;
   // Keep small or curled animals easy to pick between their animated limbs.
   const hitArea=mesh(root,new T.SphereGeometry(.29,8,6),new T.MeshBasicMaterial({visible:false}),0,item.height*.48,0);
   hitArea.castShadow=hitArea.receiveShadow=false;
   const {body,pose}=petModel(root,item);
   const pet={item,root,body,pose,heart:heart(root),warning:heart(root,true),restAt:4+i*7,collar:state.collar,
    angle:0,moving:false,timer:.5+Math.random()*2,joy:0,eating:false};
   companions.set(item.key,pet);
  });
  if(companions.size&&!petFrame)petFrame=requestAnimationFrame(movePets);
  draw();
 }
 function clearPath(pet,x,z,minDist=PET_MIN_DIST){
  if(!allowed(x,z,.13))return false;
  for(const other of companions.values()){
   if(other===pet)continue;
   const p=other.root.position;
   if(Math.hypot(p.x-x,p.z-z)<minDist)return false;
  }
  return true;
 }
 function separatePets(){
  const list=[...companions.values()];
  for(let i=0;i<list.length;i++){
   for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j];
    const pa=a.root.position,pb=b.root.position;
    let dx=pb.x-pa.x,dz=pb.z-pa.z,dist=Math.hypot(dx,dz);
    if(dist>=PET_MIN_DIST)continue;
    if(dist<1e-4){dx=1;dz=0;dist=1}
    const nx=dx/dist,nz=dz/dist,overlap=PET_MIN_DIST-dist;
    const aFixed=a.sleeping||a.eating,bFixed=b.sleeping||b.eating;
    const wa=aFixed&&!bFixed?.15:!aFixed&&bFixed?.85:.5;
    const wb=1-wa;
    const ax=pa.x-nx*overlap*wa,az=pa.z-nz*overlap*wa;
    const bx=pb.x+nx*overlap*wb,bz=pb.z+nz*overlap*wb;
    if(allowed(ax,az,.13)){pa.x=ax;pa.z=az}
    if(allowed(bx,bz,.13)){pb.x=bx;pb.z=bz}
   }
  }
 }
 function chooseRoute(pet){
  const {position}=pet.root;
  if(pet.moving&&Math.random()<.42){
   pet.moving=false;pet.timer=2+Math.random()*4;return;
  }
  // Probe the complete segment before committing to a heading.
  for(let i=0;i<16;i++){
   const a=Math.random()*Math.PI*2,steps=6+Math.floor(Math.random()*20);
   const dx=.12*Math.sin(a),dz=.12*Math.cos(a);
   let n=1;
   while(n<=steps&&clearPath(pet,position.x+n*dx,position.z+n*dz))n++;
   if(n<6)continue;
   pet.angle=a;pet.moving=true;pet.timer=(n-1)*.12/.51;return;
  }
  pet.timer=1;pet.moving=false;
 }
 function movePets(now){
  petFrame=companions.size?requestAnimationFrame(movePets):0;
  if(now-lastPetFrame<42)return;
  const dt=Math.min(.12,(now-lastPetFrame)/1000);lastPetFrame=now;
  if(document.hidden||$('#shop').hidden||dialog.open||serviceView||animating||transaction||!companions.size)return;
  const time=now/1000;
  for(const pet of companions.values()){
   const {root,body,heart,item}=pet,p=root.position;
   pet.timer-=dt;pet.joy=Math.max(0,pet.joy-dt);
   const angry=petFullness(save.pets[item.key])<petCritical;
   if(angry&&!pet.warning.visible)petWarning(item.cat);
   pet.warning.visible=angry;
   if(angry){
    pet.warning.position.set(0,item.height+.21,0);
    pet.warning.scale.setScalar(.38+.035*Math.sin(time*6))
   }
   pet.restAt-=dt;
   if(!pet.goal){
    const all=[...companions.values()];
    if(pet.hungry&&!all.some(o=>o.goal==='food'||o.goal==='water')){
     pet.hungry=false;headTo(pet,'food')
    }else if(pet.restAt<=0){
     const spot=pickRestSpot(pet);
     if(spot)headTo(pet,spot);
     else pet.restAt=6;
    }else if(pet.timer<=0)chooseRoute(pet)
   }
   const heading=pet.goal&&visitCorner(pet,dt);
   const angle=pet.angle-root.rotation.y;
   const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
   root.rotation.y+=clamp(turn,-dt*5,dt*5);
   const walking=heading||pet.moving&&Math.abs(turn)<.18;
   if(walking&&!heading){
    const x=p.x+Math.sin(pet.angle)*dt*.51,z=p.z+Math.cos(pet.angle)*dt*.51;
    if(clearPath(pet,x,z)){p.x=x;p.z=z}
    else pet.timer=0;
   }else if(pet.moving)pet.timer+=dt;
   const onMat=p.x< -4.24&&p.z>-.04&&p.z<1.54;
   const onRug=save.decor.rugRound&&Math.hypot(p.x+3.75,p.z+.55)<.736;
   const onCarpet=save.shop.floor&&Math.abs(p.x)<2.2&&Math.abs(p.z-.04)<1.6;
   p.y=onMat||onCarpet?.034:onRug?.022:.005;
   const joy=pet.joy/2,eating=pet.eating;
   const bedDistance=Math.min(Math.hypot(p.x+1.95,p.z-3.05),Math.hypot(p.x+.85,p.z-3.05));
   p.y+=.155*clamp((.5-bedDistance)/.24);
   heart.visible=joy>0&&!angry;
   if(heart.visible){
    heart.scale.setScalar(.32+.06*Math.sin(time*12));heart.material.opacity=Math.min(1,joy*3);
    heart.position.set(0,item.height+.15+.35*(1-joy),0);
   }
   body.position.y=walking?.016*Math.abs(Math.sin(time*12)):eating?0:joy*.08*Math.abs(Math.sin(time*9));
   body.rotation.z=joy*.12*Math.sin(time*13);
   body.rotation.x=eating?.12+.07*Math.sin(time*11):0;
   pet.pose(dt,time,walking,eating);
   pet.rest=(pet.rest||0)+((pet.sleeping?1:0)-(pet.rest||0))*Math.min(1,dt*5);
   body.scale.y=1-pet.rest*(.35+.015*Math.sin(time*3));
   body.rotation.x+=pet.rest*.24;
  }
  separatePets();
  // stepStreet already redraws the visible shop.
  markShadows();
 }
 function greetPet(key){
  const pet=companions.get(key);
  if(!pet)return;
  petPanel(pet.item,eat=>{
   pet.moving=false;pet.timer=2.5;pet.joy=2;
   if(eat){
    pet.warning.visible=false;pet.goal=null;pet.hungry=true;
    pet.restAt=20;pet.sleeping=pet.eating=false
   }
  });
 }
 function refreshDrawer(){
  if($('#shop').hidden||transaction)return;
  updatePayment(drawerStock(save.coins),[]);
  refreshLockBadges();
  draw();
 }
 function decorModel(parent,item,refresh){
  const {key}=item;
  const rose=0xa34d60;
  const slot=modelSlot(parent,item,p=>{
   if(key==='rugRound'){
    rod(p,0,.006,0,.74,.012,metal);rod(p,0,.014,0,.705,.006,rose);
   }else if(key==='pottedPlant'){
    rod(p,0,.227,0,.225,.454,0xe8be9e,.14);
    for(let i=0;i<11;i++){
     const leaf=group(p,0,.42,0);leaf.rotation.y=i*2.4;
     oval(leaf,0,.346,.08,.056,.43,.052,i%2?0x476d54:0x648966).rotation.x=.19+i*.028;
    }
   }else if(key==='lampRoundFloor'){
    rod(p,0,.03,0,.18,.06,metal);rod(p,0,.75,0,.022,1.5,metal);
    rod(p,0,1.51,0,.153,.36,glow(),.21);
   }else if(key==='bookcaseOpen'){
    for(const x of [-.32,.32])box(p,x,.74,0,.04,1.48,.39,oak);
    for(let i=0;i<4;i++)box(p,0,.08+i*.45,0,.66,.04,.38,oak);
   }else{
    for(const x of [-.28,.28])for(const z of [-.25,.25])rod(p,x,.13,z,.029,.26,metal);
    box(p,0,.34,0,.7,.22,.73,rose);box(p,0,.64,-.32,.7,.55,.13,rose);
    for(const x of [-.318,.318])box(p,x,.52,0,.094,.23,.65,rose);
   }
  },normalized=>{
   const colors={wood:0xaf7350,woodDark:0x76442c,plant:0x628760,metal,carpet:rose,carpetDarker:0x773546};
   normalized.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    if(colors[m.name])m.color.setHex(colors[m.name]);
    if(m.name==='lamp')m.emissive.setHex(0xffce81);
   });
  },refresh);
  if(key==='lampRoundFloor'){
   const light=new T.PointLight(0xffcf94,1.6,2.8);
   light.position.y=1.49;slot.add(light);
  }
  return slot;
 }
 const glow=()=>new T.MeshBasicMaterial({color:0xfff1c8});
 // Live 3D street strip outside the transparent front windows (cars & birds).
 const streetState={cars:[],birds:[],sky:null,lamps:[],windows:[]};
 let streetFrame=0,lastStreetTime=0;
 function makeSkyTexture(period){
  const c=document.createElement('canvas');c.width=256;c.height=256;
  const g=c.getContext('2d');
  const tops=['#7ea9cc','#5fa6da','#7ab7e2','#c98b94','#2b2648'];
  const mids=['#bad5e8','#a8d5f0','#bde0f2','#eeaa88','#4d3d6a'];
  const bots=['#ffe7c6','#fff0d4','#ffe8c2','#ffbe84','#c97c63'];
  const grd=g.createLinearGradient(0,0,0,256);
  grd.addColorStop(0,tops[period]);
  grd.addColorStop(.55,mids[period]);
  grd.addColorStop(1,bots[period]);
  g.fillStyle=grd;g.fillRect(0,0,256,256);
  // Soft clouds (or twilight stars)
  g.fillStyle=period===4?'rgba(255,244,214,.55)':'rgba(255,250,242,.38)';
  if(period===4){
   for(let i=0;i<32;i++){
    const sx=(i*73+19)%246+5,sy=(i*41+11)%130+8;
    g.fillRect(sx,sy,2,2);
   }
  }else{
   for(let i=0;i<7;i++){
    g.beginPath();
    g.ellipse(28+i*36,64+(i%3)*22,28+(i%2)*12,9+(i%3)*4,0,0,Math.PI*2);
    g.fill();
   }
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  return tex;
 }
 const STREET_DZ=-.86;
 // Batch the stonework and all moving figures separately. No extra render loop.
 function buildSidewalk(out){
  const overviewPathGroup=streetState.overviewPathGroup=group(out);
  overviewPathGroup.name='overviewPathGroup';
  const matrix=new T.Object3D(),color=new T.Color();
  const paving=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),96);
  overviewPathGroup.add(paving);
  let count=0;
  function stone(x,y,z,w,h,d,tint){
   matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.updateMatrix();
   paving.setMatrixAt(count,matrix.matrix);paving.setColorAt(count++,color.setHex(tint))
  }
  // Join the near curb at z = -3.92 to the door on the expanded left wall (x = -5.80).
  stone(-6.74,-.093,-1.16,1.8,.16,5.56,0x70564c);
  const limestone=[0xd9ba99,0xe5ccaf,0xcaa887,0xdbc1a7];
  for(let row=0;row<12;row++){
   const z=-3.686+row*.468;
   for(let col=0;col<3;col++)
    stone(-7.26+col*.52,-.012,z,.505,.038,.453,limestone[(row*3+col+row%3)%4]);
   stone(-7.59,.014,z,.12,.085,.456,0x9f7964);
   if(row<8)stone(-5.89,.014,z,.12,.085,.456,0x9f7964)
  }
  stone(-6.74,.014,1.61,1.81,.085,.11,0x9f7964);
  stone(-6.15,.016,.75,.67,.024,1.36,0xb38553);
  stone(-6.15,.033,.75,.61,.014,1.29,0x873946);
  paving.count=count;
  const coats=[0x427777,0xb33f54,0xe7af4c,0x6d6396,0xaa6941,0x5482a8,0x89586a,0x59865a];
  const walkers=streetState.walkers=new T.InstancedMesh(
   new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true,roughness:.87}),coats.length*18);
  walkers.name='sidewalkPedestrians';walkers.frustumCulled=false;
  walkers.instanceMatrix.setUsage(T.DynamicDrawUsage);
  out.add(walkers);
  const people=coats.map((coat,i)=>({
   coat,x:-16+i*4.4,dir:i%2?1:-1,z:(i%2?-3.36:-3.98)+STREET_DZ,
   size:.91+.045*(i%4),skin:[0xd9a17a,0x955f42,0xf3c3a1][i%3],
   hair:[0x382425,0xb47a44,0x241f29,0x68372a][i%4]
  }));
  let first=true;
  function update(dt,time){
   let slot=0;
   for(const [i,p] of people.entries()){
    const {dir,size,coat,skin,hair}=p;
    p.x+=dt*dir*1.16;
    if(p.x>18)p.x-=36;
    if(p.x< -18)p.x+=36;
    const phase=time*5.8+i*2.4,swing=Math.sin(phase),bob=.028*Math.abs(Math.cos(phase));
    function part(x,y,z,w,h,d,tint,angle=0){
     matrix.position.set(p.x+dir*x*size,y*size,p.z+z*size);
     matrix.rotation.z=dir*angle;matrix.scale.set(w*size,h*size,d*size);matrix.updateMatrix();
     walkers.setMatrixAt(slot,matrix.matrix);
     if(first)walkers.setColorAt(slot,color.setHex(tint));
     slot++
    }
    const trousers=i%3===0?0x4b3546:0x28344b;
    part(0,.91+bob,0,.167,.221,.208,trousers);
    part(.014,1.17+bob,0,.181,.35,.259,coat,-.06);
    part(.028,1.43+bob,0,.105,.132,.104,skin);
    part(.043,1.59+bob,0,.147,.187,.146,skin);
    part(-.005,1.679+bob,0,.17,.123,.163,hair);
    part(-.086,1.55+bob,0,.087,i%3===1?.211:.109,.153,hair);
    for(const side of [-1,1]){
     const step=side*swing,lift=.108*Math.max(0,side*Math.cos(phase));
     const knee=.174*step+.055,foot=.309*step;
     part(knee/2,.662+bob,side*.102,.094,.264,.091,trousers,Math.atan2(knee,.407));
     part((knee+foot)/2,.267+lift/2,side*.102,.074,.232-lift/2,.072,trousers,Math.atan2(foot-knee,.38-lift));
     part(foot+.049,.065+lift,side*.102,.151,.067,.084,0x392b2a);
     part(-step*.059,1.193+bob,side*.226,.079,.196,.078,coat,-step*.38);
     part(.045-step*.164,.91+bob,side*.231,.067,.159,.066,coat,.27-step*.35);
     part(.088-step*.212,.77+bob,side*.231,.055,.077,.057,skin)
    }
   }
   first=false;walkers.instanceMatrix.needsUpdate=true
  }
  streetState.stepWalkers=update;update(0,0)
 }
 function buildStreet(parent){
  streetState.cars.length=0;streetState.birds.length=0;
  streetState.lamps.length=0;streetState.windows.length=0;
  const out=group(parent);
  out.name='street';
  buildSidewalk(out);
  const skyMat=new T.MeshBasicMaterial({map:makeSkyTexture(clamp(displayHour()||0,0,4)),depthWrite:false});
  const sky=mesh(out,new T.PlaneGeometry(46,16),skyMat,0,4.8,-15.8+STREET_DZ,false);
  sky.renderOrder=-2;
  streetState.sky=skyMat;
  // Sidewalks, curbs and two-lane asphalt road
  box(out,0,-.05,-3.92+STREET_DZ,42,.08,1.72,0xcabaa8,false);
  box(out,0,.01,-4.76+STREET_DZ,42,.1,0.14,0x9e9083,false);
  box(out,0,-.09,-7.25+STREET_DZ,42,.08,4.9,0x373941,false);
  for(let x=-18;x<=18;x+=2.2)box(out,x,-.045,-7.25+STREET_DZ,1.05,.008,.11,0xece5d5,false);
  box(out,0,.01,-9.72+STREET_DZ,42,.1,.14,0x9e9083,false);
  box(out,0,-.05,-11.4+STREET_DZ,42,.08,3.3,0xc2b2a1,false);
  // Pastel boutique facades across the street
  const facades=[
   [-12.6,4.2,5.6,0xd8b4a0,0x7d4954],[-8.1,4.4,6.4,0xc9d2c5,0x49665c],
   [-3.4,4.5,5.9,0xe6cbb8,0x944858],[1.4,4.6,6.7,0xd5c4d8,0x5f4873],
   [6.1,4.3,5.8,0xe5d4b7,0x9c6244],[10.7,4.5,6.3,0xc4d3dc,0x47647a]
  ];
  const winLitMat=new T.MeshBasicMaterial({color:0x756c73});
  streetState.windows.push(winLitMat);
  for(const [bx,bw,bh,wallCol,awningCol] of facades){
   const b=group(out,bx,0,-12.5+STREET_DZ);
   box(b,0,bh/2,0,bw,bh,1.8,wallCol,false);
   box(b,0,bh+.12,.06,bw+.18,.24,1.96,0x78635c,false);
   // Awning & shopfront
   box(b,0,1.95,1.08,bw*.86,.16,.54,awningCol,false).rotation.x=.24;
   box(b,0,.95,.92,bw*.82,1.75,.06,winLitMat,false);
   for(let r=0;r<2;r++)for(let c=-1;c<=1;c++){
    box(b,c*bw*.27,2.85+r*1.28,.92,.58,.78,.05,0xf5eadc,false);
    box(b,c*bw*.27,2.85+r*1.28,.95,.46,.64,.03,winLitMat,false);
   }
  }
  // Street trees & vintage lamps positioned beside windows so they frame without blocking
  const lampBulbMat=new T.MeshBasicMaterial({color:0xfff0c4});
  streetState.lamps.push(lampBulbMat);
  for(const tx of [-6.45,-2.05,2.05,6.45]){
   rod(out,tx,.55,-4.35+STREET_DZ,.09,1.1,0x6d4f3d,undefined,false);
   oval(out,tx,1.48,-4.35+STREET_DZ,.52,.58,.52,0x5c8356,false);
   oval(out,tx+.18,1.72,-4.28+STREET_DZ,.36,.4,.36,0x729864,false);
  }
  for(const lx of [-5.55,0,5.55]){
   rod(out,lx,1.18,-4.52+STREET_DZ,.042,2.36,0x2f2b30,undefined,false);
   oval(out,lx,2.44,-4.52+STREET_DZ,.13,.15,.13,lampBulbMat,false);
  }
  // Low-poly 3D passing cars in both lanes
  const carSpecs=[
   {x:-13,z:-6.05+STREET_DZ,dir:1,speed:3.1,color:0xd94b58},
   {x:-1.5,z:-6.05+STREET_DZ,dir:1,speed:3.1,color:0x429e93},
   {x:9.5,z:-6.05+STREET_DZ,dir:1,speed:3.1,color:0xeeb544},
   {x:-7.5,z:-8.35+STREET_DZ,dir:-1,speed:3.55,color:0x4b80c2},
   {x:7.8,z:-8.35+STREET_DZ,dir:-1,speed:3.55,color:0x8b62ab}
  ];
  const wheelGeo=new T.CylinderGeometry(.22,.22,.14,12);
  wheelGeo.rotateX(Math.PI/2);
  const tireMat=new T.MeshStandardMaterial({color:0x222026,roughness:.8}),
   cabGlass=new T.MeshStandardMaterial({color:0x9fc7de,roughness:.18,metalness:.35}),
   headMat=new T.MeshBasicMaterial({color:0xfff4c2}),
   tailMat=new T.MeshBasicMaterial({color:0xff4655});
  for(const spec of carSpecs){
   const car=group(out,spec.x,.22,spec.z);
   if(spec.dir<0)car.rotation.y=Math.PI;
   box(car,0,.22,0,1.92,.38,.92,spec.color,false);
   box(car,-.08,.55,0,1.04,.31,.76,spec.color,false);
   box(car,-.08,.54,0,1.08,.23,.79,cabGlass,false);
   for(const wx of [-.58,.58])for(const wz of [-.44,.44]){
    mesh(car,wheelGeo,tireMat,wx,.02,wz,false);
   }
   for(const wz of [-.3,.3]){
    box(car,.97,.24,wz,.04,.1,.14,headMat,false);
    box(car,-.97,.25,wz,.04,.1,.14,tailMat,false);
   }
   streetState.cars.push({...spec,node:car});
  }
  // Low-poly 3D birds flying across the sky with flapping wings
  const birdMat=new T.MeshBasicMaterial({color:0x393244});
  for(let i=0;i<6;i++){
   const dir=i%2?1:-1;
   const bx=-14+i*5.4,by=3.25+(i%3)*.62,bz=-6.4-(i%4)*1.55;
   const bird=group(out,bx,by,bz);
   if(dir<0)bird.rotation.y=Math.PI;
   box(bird,0,0,0,.22,.045,.055,birdMat,false);
   const lw=group(bird,0,.01,-.025),rw=group(bird,0,.01,.025);
   box(lw,-.02,0,-.11,.13,.018,.21,birdMat,false).rotation.y=.18;
   box(rw,-.02,0,.11,.13,.018,.21,birdMat,false).rotation.y=-.18;
   streetState.birds.push({
    node:bird,lw,rw,x:bx,baseY:by,dir,
    speed:1.85+(i%3)*.42,phase:i*1.35
   });
  }
  noShadow(out);
  if(!streetFrame)streetFrame=requestAnimationFrame(stepStreet);
 }
 function stepStreet(now){
  streetFrame=requestAnimationFrame(stepStreet);
  if(now-lastStreetTime<30)return;
  const dt=Math.min(.08,(now-lastStreetTime)/1000||.016);
  lastStreetTime=now;
  if(document.hidden||$('#shop').hidden||!streetState.cars.length)return;
  const time=now/1000;
  if(streetState.walkers.visible)streetState.stepWalkers(dt,time);
  for(const car of streetState.cars){
   car.x+=car.dir*car.speed*dt;
   if(car.x>19)car.x=-19;
   else if(car.x<-19)car.x=19;
   car.node.position.x=car.x;
  }
  for(const b of streetState.birds){
   b.x+=b.dir*b.speed*dt;
   if(b.x>18)b.x=-18;
   else if(b.x<-18)b.x=18;
   b.node.position.x=b.x;
   b.node.position.y=b.baseY+Math.sin(time*2.3+b.phase)*.16;
   const flap=Math.sin(time*11.5+b.phase)*.56;
   b.lw.rotation.x=-flap;
   b.rw.rotation.x=flap;
  }
  if(!animating&&!serviceView)draw();
 }
 // Draw a crisp padlock + room title + price card for locked rooms in Overview mode.
 function drawLockCard(canvas,item,affordable){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  g.clearRect(0,0,w,h);
  const r=34;
  g.beginPath();
  g.roundRect(10,10,w-20,h-20,r);
  const bg=g.createLinearGradient(0,10,0,h-10);
  bg.addColorStop(0,affordable?'#391f2df5':'#241822f2');
  bg.addColorStop(1,affordable?'#23121cf8':'#181018f5');
  g.fillStyle=bg;g.fill();
  g.lineWidth=6;
  g.strokeStyle=affordable?'#f3c687':'#86707a';
  g.stroke();
  // Vector padlock icon on the left
  const lx=88,ly=138;
  g.strokeStyle=affordable?'#ffd89c':'#b5a1aa';
  g.lineWidth=10;
  g.beginPath();g.arc(lx,ly-26,24,Math.PI,0);g.stroke();
  g.fillStyle=affordable?'#f2c17e':'#9e8b94';
  g.beginPath();g.roundRect(lx-34,ly-6,68,54,12);g.fill();
  g.fillStyle='#26151e';
  g.beginPath();g.arc(lx,ly+16,7,0,Math.PI*2);g.fill();
  g.fillRect(lx-3,ly+18,6,15);
  // Title & price tag on the right
  const shortTitle=item.key==='nails'?'Tırnak & Manikür':item.name.split(' &')[0];
  g.textAlign='left';g.textBaseline='middle';
  g.fillStyle='#ffeede';
  g.font='bold 34px Georgia';
  g.fillText(shortTitle,148,88,w-170);
  g.fillStyle=affordable?'#ffd48a':'#d5bec6';
  g.font='bold 54px Georgia';
  g.fillText(item.cost+' ₺',148,150);
  g.fillStyle=affordable?'#9df0be':'#cbb3bc';
  g.font='bold 24px Arial';
  g.fillText(affordable?'Tıkla • Satın Al ve Aç':'Kilitli Oda • '+item.cost+' ₺',148,210);
 }
 function refreshLockBadges(){
  const badges=room?.userData.zones?.lockBadges;
  if(!badges)return;
  for(const badge of badges){
   const {item,canvas,tex, affordable:prev}=badge.userData;
   const nowAff=save.coins>=item.cost;
   if(nowAff!==prev){
    badge.userData.affordable=nowAff;
    drawLockCard(canvas,item,nowAff);
    tex.needsUpdate=true;
   }
  }
 }
 // Build both Tour full-height annex architecture and Overview cutaway/locked-room silhouettes.
 function annex(zones,wallMat,floorMat,trim,ceilColor){
  const wing=group(room),rose=0x924059,cream=0xf3dac3;
  room.userData.wing=wing;
  const tourShell=zones.tourShell=group(wing);
  const overviewShell=zones.overviewShell=group(wing);
  const corridorMajor=zones.corridorMajor=group(wing);
  function portal(parent,x,z,title,open,unlockKey=''){
   const frame=group(parent,x,0,z);frame.rotation.y=Math.PI;
   frame.userData.use=open?'rooms':(unlockKey?'unlock:'+unlockKey:'rooms');
   for(const s of [-1,1])box(frame,s*.86,1.29,0,.11,2.58,.24,metal,false);
   wallBox(frame,0,3.05,0,1.7,1.06,.17,wallMat);
   box(frame,0,2.69,0,1.8,.34,.25,dark,false);
   label(frame,title,0,2.69,.13,1.72,.24,'#392b2a','#ffe6bd','Georgia',512);
   if(open)return;
   box(frame,0,1.26,0,1.64,2.52,.1,rose,false);
   box(frame,0,1.39,.06,1.39,1.95,.04,metal,false);
   box(frame,0,1.39,.09,1.34,1.9,.04,rose,false);
   const rItem=rooms.find(r=>r.key===unlockKey);
   label(frame,rItem?'Kilitli • '+rItem.cost+' ₺':'Kilitli • Mağaza',0,1.58,.12,1.18,.22,'#392b2a','#ffe6bd','Georgia',256);
   rod(frame,.59,1,.16,.032,.28,metal,undefined,false)
  }
  const expanded=rooms.some(r=>save.rooms[r.key]);
  portal(tourShell,.85,SALON_HZ,'ODALAR',expanded);
  const corrZ=(SALON_HZ+ANNEX_Z)/2,corrW=SALON_HX*2,roomW=3.86,roomHW=roomW/2;
  // Corridor floor & low cutaway walls in Overview (and full walls in Tour when expanded)
  const corrFloorMat=expanded?floorMat:new T.MeshStandardMaterial({color:0x211822,roughness:.85});
  box(wing,0,-.06,corrZ,corrW+.08,.1,2.06,dark,false);
  const corrBoards=mesh(wing,new T.PlaneGeometry(corrW,2.06),corrFloorMat,0,.002,corrZ,false);
  corrBoards.rotation.x=-Math.PI/2;
  if(expanded)box(corridorMajor,0,.005,corrZ,corrW-.56,.01,1.19,rose,false);
  for(const s of [-1,1]){
   wallBox(overviewShell,s*SALON_HX,.34,corrZ,.12,.68,2.06,expanded?wallMat:new T.MeshStandardMaterial({color:0x2e2230,roughness:.85}));
   box(overviewShell,s*SALON_HX,.69,corrZ,.15,.05,2.08,expanded?trim:0x433144,false);
  }
  if(expanded){
   box(tourShell,0,3.63,corrZ,corrW,.16,2.06,ceilColor,false);
   for(const s of [-1,1]){
    wallBox(tourShell,s*SALON_HX,1.78,corrZ,.12,3.56,2.06,wallMat);
    box(tourShell,s*(SALON_HX-.07),.43,corrZ,.05,.86,2.04,trim,false);
    box(tourShell,s*(SALON_HX-.09),.88,corrZ,.07,.06,2.04,metal,false);
   }
   rod(tourShell,0,3.52,corrZ,.42,.06,metal,undefined,false);
   rod(tourShell,0,3.47,corrZ,.37,.05,glow(),undefined,false);
  }
  for(const item of rooms){
   const {key,x,name}=item;
   const open=!!save.rooms[key];
   if(expanded){
    portal(tourShell,x,ANNEX_Z,name.split(' &')[0],open,key);
    for(const s of [-1,1]){
     wallBox(tourShell,x+s*1.39,1.78,ANNEX_Z,1.08,3.56,.17,wallMat);
     box(tourShell,x+s*1.39,.43,ANNEX_Z-.1,1.08,.86,.05,trim,false);
    }
   }
   if(!open){
    // Overview silhouette + direct click-to-unlock badge for locked rooms
    const locked=group(overviewShell,x,0,ANNEX_Z);
    locked.name='locked_'+key;
    locked.userData.use='unlock:'+key;
    box(locked,0,-.05,1.95,roomW-.02,.1,3.9,0x161019,false);
    box(locked,0,.01,1.95,roomW-.1,0.02,3.82,0x1d1421,false);
    const silWall=0x2c2030,silCap=0x46334a,silProp=0x261b2b;
    for(const s of [-1,1]){
     box(locked,s*(roomHW-.04),.34,1.95,.09,.68,3.9,silWall,false);
     box(locked,s*(roomHW-.04),.69,1.95,.12,.045,3.92,silCap,false);
     box(locked,s*1.38,.34,0,1.12,.68,.12,silWall,false);
    }
    box(locked,0,.34,3.88,roomW-.02,.68,.1,silWall,false);
    box(locked,0,.69,3.88,roomW,.045,.13,silCap,false);
    // Faint interior silhouette hinting at room type
    if(key==='wash'){
     box(locked,-.62,.36,2.2,.76,.52,.88,silProp,false);
     rod(locked,-.62,.58,2.95,.32,.36,silProp,undefined,false);
     box(locked,.66,.44,3.45,1.32,.84,.48,silProp,false);
    }else if(key==='lounge'){
     for(const s of [-1,1])box(locked,s*.68,.38,2.85,.74,.68,.76,silProp,false);
     rod(locked,0,.03,1.6,.86,.03,silProp,undefined,false);
    }else{
     box(locked,0,.4,2,.76,.76,1.28,silProp,false);
     for(const s of [-1,1])rod(locked,s*.74,.34,2,.28,.58,silProp,undefined,false);
    }
    const veil=mesh(locked,new T.PlaneGeometry(roomW-.12,3.78),new T.MeshBasicMaterial({color:0x100a14,transparent:true,opacity:.46,depthWrite:false}),0,.66,1.95,false);
    veil.rotation.x=-Math.PI/2;
    // Generous invisible click volume so clicking anywhere in the room silhouette works
    box(locked,0,.62,1.95,roomW-.14,1.24,3.72,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),false);
    // Floating Lock Icon & Price Tag billboard
    const cardCanvas=document.createElement('canvas');cardCanvas.width=540;cardCanvas.height=268;
    const affordable=save.coins>=item.cost;
    drawLockCard(cardCanvas,item,affordable);
    const cardTex=new T.CanvasTexture(cardCanvas);cardTex.colorSpace=T.SRGBColorSpace;
    const badge=group(locked,0,1.42,1.95);
    mesh(badge,new T.PlaneGeometry(2.55,1.26),new T.MeshBasicMaterial({map:cardTex,transparent:true,depthTest:false}),0,0,0,false).renderOrder=6;
    badge.userData={item,canvas:cardCanvas,tex:cardTex,affordable};
    zones.lockBadges.push(badge);
    continue;
   }
   // Unlocked room: unified floor, cutaway walls in Overview, full walls in Tour, culling-aware details
   const shell=group(wing,x,0,ANNEX_Z);
   shell.name=key;
   if(key!=='lounge')shell.userData.use=key;
   box(shell,0,-.06,1.95,roomW,.1,3.9,dark,false);
   const rFloor=mesh(shell,new T.PlaneGeometry(roomW-.06,3.86),floorMat,0,.003,1.95,false);
   rFloor.rotation.x=-Math.PI/2;
   // Low cutaway walls for Overview mode
   const ovRoom=group(overviewShell,x,0,ANNEX_Z);
   for(const s of [-1,1]){
    wallBox(ovRoom,s*(roomHW-.03),.34,1.95,.09,.68,3.9,wallMat);
    box(ovRoom,s*(roomHW-.03),.69,1.95,.12,.045,3.92,trim,false);
    wallBox(ovRoom,s*1.39,.34,0,1.1,.68,.12,wallMat);
    box(ovRoom,s*1.39,.69,0,1.12,.045,.15,trim,false);
   }
   wallBox(ovRoom,0,.34,3.88,roomW-.02,.68,.11,wallMat);
   box(ovRoom,0,.69,3.88,roomW+.02,.045,.14,trim,false);
   // Full-height walls & ceiling for 1st-person Tour / Service mode
   const trRoom=group(tourShell,x,0,ANNEX_Z);
   box(trRoom,0,3.63,1.95,roomW,.16,3.9,ceilColor,false);
   for(const s of [-1,1]){
    wallBox(trRoom,s*(roomHW-.04),1.78,1.95,.11,3.56,3.9,wallMat);
    box(trRoom,s*(roomHW-.1),.43,1.95,.045,.86,3.86,trim,false);
    box(trRoom,s*(roomHW-.12),.88,1.95,.065,.06,3.86,metal,false);
   }
   wallBox(trRoom,0,1.78,3.9,roomW,3.56,.13,wallMat);
   box(trRoom,0,.43,3.82,roomW-.08,.86,.05,trim,false);
   box(trRoom,0,.88,3.8,roomW-.08,.06,.07,metal,false);
   rod(trRoom,0,3.52,1.95,.42,.06,metal,undefined,false);
   rod(trRoom,0,3.47,1.95,.37,.05,glow(),undefined,false);
   // Major furniture & rugs stay permanently visible; only small multi-part props cull behind camera.
   const major=zones.roomMajor[key]=group(shell);
   const tallMajor=zones.roomTallMajor[key]=group(shell);
   const props=zones.roomProps[key]=group(shell);
   if(key!=='lounge')major.userData.use=tallMajor.userData.use=props.userData.use=key;
   const chair=(u,z,yaw,model='chairCushion',seatTag='')=>{
    const seat=decorModel(major,{key:model,path:'./assets/models/furniture/'+model+'.glb',height:.91});
    seat.position.set(u,0,z);seat.rotation.y=yaw;
    if(seatTag)seat.userData.seat=seatTag;
   };
   if(key==='lounge'){
    for(const s of [-1,1]){
     chair(s*.76,3,Math.PI,'loungeChairRelax','lounge');
     const guest=group(major,s*.76,0,2.96);
     guest.rotation.y=Math.PI;
     guest.userData.wait=s<0?1:2;
     room.userData.waiting.push(guest)
    }
    rod(major,0,.012,1.53,.94,.02,metal,undefined,false);
    rod(major,0,.025,1.53,.91,.01,rose,undefined,false);
    label(tallMajor,save.sign||'MAISON  BELLA',0,2.19,3.82,2.12,.35,'#69293c','#ffe6bd').rotation.y=Math.PI
   }else if(key==='wash'){
    const unit=group(major,-.66,0,2.2);
    rod(unit,0,.27,0,.32,.54,dark);
    box(unit,0,.55,0,.77,.17,.8,rose);
    box(unit,0,.88,.47,.76,.79,.15,rose).rotation.x=.29;
    for(const s of [-1,1])box(unit,s*.39,.74,0,.09,.34,.68,dark);
    rod(unit,0,.57,.91,.21,1.14,cream,.32);
    const rim=[[0,0],[.25,0],[.44,.23],[.4,.24],[.32,.14],[.08,.06],[0,.06]];
    mesh(unit,new T.LatheGeometry(rim.map(a=>new T.Vector2(...a)),28),white,0,1.12,.91,false);
    rod(unit,0,1.19,.91,.05,.02,metal,undefined,false);
    rod(unit,0,1.4,1.3,.025,.36,metal,undefined,false);
    rod(unit,0,1.56,1.19,.025,.25,metal,undefined,false).rotation.x=Math.PI/2;
    box(major,.67,.48,3.58,1.37,.96,.5,oak);
    box(major,.67,.99,3.55,1.42,.07,.57,white,false);
    box(tallMajor,.67,1.83,3.77,1.33,1.38,.09,metal,false);
    box(tallMajor,.67,1.83,3.71,1.25,1.3,.04,finishes.glass(true),false);
    rod(props,.93,1.21,3.49,.032,.35,dark,undefined,false);
    rod(props,.93,1.39,3.49,.09,.34,rose,.05,false).rotation.z=Math.PI/2;
    for(let i=0;i<3;i++)rod(props,.2+i*.14,1.16,3.51,.057,.27,[white,rose,metal][i],undefined,false)
   }else{
    box(major,0,.78,2,.74,.09,1.31,0xb1877f);
    for(const s of [-1,1]){
     box(major,0,.38,2+s*.55,.61,.76,.12,metal);
     chair(s*.74,2,-s*Math.PI/2);
     box(major,.213,.91,2+s*.165,.278,.17,.03,white,false)
    }
    box(major,.213,1,2,.278,.05,.36,0xb36e79,false);
    box(major,.213,.835,2,.278,.014,.32,0xad8ad9,false);
    box(major,.213,.965,2,.27,.022,.29,new T.MeshBasicMaterial({color:0xd8afff}),false);
    oval(major,-.29,.845,2,.088,.022,.21,0xe4a293,false);
    props.userData.tallOnly=true;
    for(const y of [1.36,1.89]){
     box(tallMajor,0,y,3.72,2.2,.055,.22,metal,false);
     for(let i=-4;i<=4;i++){
      rod(props,i*.23,y+.1,3.71,.063,.15,[0xf19189,white,0x702448,0xcf344a,0xb099db][(i+4+(y>1.5?2:0))%5],undefined,false);
      rod(props,i*.23,y+.24,3.71,.036,.13,dark,undefined,false)
     }
    }
   }
  }
 }
 function waitingGuest(seat,who){
  const p=group(seat),index=baseIndex(who.request[0]),skin=skinColor(index);
  const headHolder=group(p,0,1.255,0);
  createGuestHead(T,headHolder,who.request[0],who);
  const coat=seat.userData.wait===1?0x517470:0xba7455;
  oval(p,0,.8,0,.21,.33,.14,coat,false);
  for(const side of [-1,1]){
   oval(p,side*.107,.55,.18,.102,.093,.29,dark,false);
   rod(p,side*.107,.29,.39,.077,.46,dark,undefined,false);
   oval(p,side*.107,.08,.45,.09,.08,.16,dark,false);
   oval(p,side*.204,.823,.069,.063,.239,.073,coat,false).rotation.x=-.35;
   oval(p,side*.18,.637,.228,.053,.056,.135,skin,false)
  }
  p.traverse(o=>o.castShadow=false);
  return p
 }
 function build(){
  companions.clear();dispose(room);room=group(scene);
  const fixed=save.shop.floor,refit=save.shop.walls,pro=save.shop.chair,vanity=save.shop.mirror;
  let seed=52;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const wallMat=finishes.wall(refit),floorMat=finishes.boards(fixed);
  const trim=refit?0x633438:0x524941,ceilColor=refit?0xe7d8c0:0xb4a691;
  const zones=room.userData.zones={
   mainMajor:null,mainProps:null,innerDetails:null,
   corridorMajor:null,tourShell:null,overviewShell:null,
   roomMajor:{},roomTallMajor:{},roomProps:{},lockBadges:[]
  };
  buildStreet(room);
  box(room,0,-.22,0,SALON_HX*2+.16,.39,SALON_HZ*2+.16,dark,false);
  const boards=mesh(room,new T.PlaneGeometry(SALON_HX*2+.08,SALON_HZ*2+.08),floorMat,0,.002,0,false);
  boards.rotation.x=-Math.PI/2;
  // Front wall segmented cleanly around two wide transparent windows at x = -4.05 and x = 4.05 (w=1.56, y in [1.08, 2.92])
  wallBox(room,0,.54,-SALON_HZ,SALON_HX*2+.16,1.08,.17,wallMat,true);
  wallBox(room,0,3.24,-SALON_HZ,SALON_HX*2+.16,.64,.17,wallMat,true);
  wallBox(room,-5.355,2,-SALON_HZ,1.05,1.84,.17,wallMat,true);
  wallBox(room,0,2,-SALON_HZ,6.54,1.84,.17,wallMat,true);
  wallBox(room,5.355,2,-SALON_HZ,1.05,1.84,.17,wallMat,true);
  // Left wall unified with exact same wallMat & UV world-height mapping (door opening z in [-.04, 1.54])
  wallBox(room,-SALON_HX,1.78,-2.01,.16,3.56,3.94,wallMat,true);
  wallBox(room,-SALON_HX,1.78,2.76,.16,3.56,2.44,wallMat,true);
  wallBox(room,-SALON_HX,3,.75,.16,1.12,1.58,wallMat,true);
  box(room,0,.43,-SALON_HZ+.1,SALON_HX*2,.86,.06,trim,false);box(room,0,.88,-SALON_HZ+.15,SALON_HX*2,.065,.08,metal,false);
  for(let x=-5.6;x<=5.61;x+=.48)box(room,x,.43,-SALON_HZ+.14,.035,.82,.06,refit?metal:dark,false);
  box(room,0,3.54,-SALON_HZ+.04,SALON_HX*2+.18,.14,.22,trim,false);box(room,-SALON_HX+.01,3.54,0,.21,.14,SALON_HZ*2+.06,trim,false);
  // Real transparent reflective glass windows with hollow frames
  room.userData.panes=[];
  const windowGlassMat=new T.MeshStandardMaterial({
   color:0xdff3ff,transparent:true,opacity:.2,roughness:.08,metalness:.42,depthWrite:false
  });
  WIN_X.forEach((x,idx)=>{
   const win=group(room,x,2,-SALON_HZ+.1);
   win.userData.use='window:'+idx;
   win.userData.winIndex=idx;
   for(const s of [-1,1]){
    box(win,s*.82,0,0,.08,2.0,.22,dark,false);
    box(win,0,s*.96,0,1.72,.08,.22,dark,false);
   }
   const pane=mesh(win,new T.PlaneGeometry(1.56,1.84),windowGlassMat,0,0,.04,false);
   room.userData.panes.push(pane);
   // Upper salon vitrine transom bars so the lower viewing pane is completely unobstructed
   box(win,0,.46,.07,1.58,.042,.045,oak,false);
   box(win,0,.69,.07,.04,.46,.045,oak,false);
   box(win,0,-.98,.15,1.86,.085,.34,white,false);
  });
  label(room,save.sign||'Maison Bella',0,3.14,-SALON_HZ+.13,3.75,.55,refit?'#582937':'#493932','#ffe0ad').userData.use='sign';
  for(let z of [-.04,1.54])box(room,-SALON_HX+.05,1.24,z,.22,2.48,.1,dark,false);
  box(room,-SALON_HX+.05,2.48,.75,.22,.11,1.68,dark,false);
  door=group(room,-SALON_HX+.04,0,0);
  box(door,1.48/2,1.22,0,1.48,2.42,.09,refit?0x7a4148:0x375552);
  box(door,.74,1.55,.06,1.22,1.4,.064,0x9eafb0,false);
  box(door,.74,1.55,-.06,1.22,1.4,.064,0x9eafb0,false);
  oval(door,1.32,1,.135,.058,.058,.058,metal,false);oval(door,1.32,1,-.135,.058,.058,.058,metal,false);
  label(door,'AÇIK',.74,1.54,-.12,.73,.28,'#673442','#ffe9c5').rotation.y=Math.PI;
  door.rotation.y=-Math.PI/2;
  box(room,-SALON_HX-.47,.001,.75,1,.04,1.63,0x564e49,false);
  box(room,-SALON_HX+.87,.018,.75,1.38,.028,1.58,refit?0x803b43:0x524231,false);
  for(let section of [[-2.01,3.84],[2.74,2.34]]){
   box(room,-SALON_HX+.1,.415,section[0],.059,.83,section[1],trim,false);
   box(room,-SALON_HX+.135,.875,section[0],.079,.061,section[1],metal,false);
  }
  const mainMajor=zones.mainMajor=group(room);
  const mainProps=zones.mainProps=group(room);
  for(let k=0;k<2;k++){
   const frame=group(mainMajor,-SALON_HX+.11,2.13,-1.05-1.3*k);frame.rotation.y=Math.PI/2;
   frame.rotation.z=refit?0:(k?-.045:.09);
   box(frame,0,0,0,.957,1.341,.083,refit?metal:dark,false);
   box(frame,0,0,.043,.856,1.242,.022,white,false);
   const artMat=framedArtMaterial(T,pictures[faces[k===0?1:2].key+'2'],.73/1.06);
   mesh(frame,new T.PlaneGeometry(.73,1.06),artMat,0,0,.058,false);
  }
  const clock=group(mainMajor,-SALON_HX+.11,2.291,2.65);clock.rotation.y=Math.PI/2;
  for(let n=0;n<2;n++)rod(clock,0,0,.052*n,.416-.052*n,.069,n?white:metal,undefined,false).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){
   const tick=group(clock);tick.rotation.z=i*Math.PI/6;
   box(tick,0,.319,.093,.016,.046,.012,dark,false);
  }
  const hour=group(clock);hour.rotation.z=Math.PI/2;
  box(hour,0,.098,.097,.025,.218,.017,dark,false);box(clock,0,.14,.099,.016,.289,.018,dark,false);
  oval(clock,0,0,.119,.037,.037,.016,metal,false);
  room.userData.hour=hour;clock.userData.use='plan';
  const seat=pro?0x993c4b:0x4e5e55;
  // Window-side cozy coffee seating nook in front of the left panoramic window
  const windowSeat=group(mainMajor,-4.05,0,-3.08);
  windowSeat.name='windowSeat';windowSeat.userData.seat='window';windowSeat.userData.use='window:0';
  for(const lx of [-.3,.3])for(const lz of [-.27,.27])rod(windowSeat,lx,.14,lz,.026,.28,metal,undefined,false);
  box(windowSeat,0,.34,0,.74,.19,.72,seat);
  box(windowSeat,0,.46,0,.64,.09,.62,pro?0xcf8b7d:0x788478,false);
  box(windowSeat,0,.68,.31,.74,.52,.13,seat);
  for(const sx of [-.34,.34])box(windowSeat,sx,.53,.02,.1,.24,.66,seat,false);
  // Small brass & marble coffee side table next to the window chair
  const sideTable=group(windowSeat,.62,0,-.06);
  rod(sideTable,0,.02,0,.19,.04,metal,undefined,false);
  rod(sideTable,0,.3,0,.024,.56,metal,undefined,false);
  rod(sideTable,0,.59,0,.24,.032,white,undefined,false);
  rod(sideTable,0,.58,0,.252,.012,metal,undefined,false);
  box(mainMajor,0,.47,-3.28,3.52,.93,.76,vanity?0xead1b2:0x674537);
  box(mainMajor,0,.96,-3.25,3.72,.1,.89,vanity?white:oak);
  for(const x of [-1.14,0,1.14])for(let j=0;j<2;j++){
   box(mainMajor,x,.27+j*.42,-2.872,1.08,.36,.04,vanity?0xb97965:0x80533a,false);
   if(vanity||x!==0||!j)box(mainMajor,x,.27+j*.42,-2.823,.33,.035,.08,metal,false)
  }
  box(mainMajor,0,1.935,-3.64,2.61,1.74,.14,vanity?metal:dark,false);
  const mirrorMat=new T.MeshStandardMaterial({
   map:finishes.glass(vanity).map,
   color:vanity?0xffeede:0xe6d8cc,
   metalness:vanity?.72:.45,
   roughness:vanity?.14:.32
  });
  const mirror=box(mainMajor,0,1.935,-3.556,2.34,1.52,.06,mirrorMat,false);mirror.userData.use='room';room.userData.mirror=mirror;
  const mirrorGlassMat=new T.ShaderMaterial({
   uniforms:{tRefl:{value:null},reflVP:{value:new T.Matrix4()},vanity:{value:vanity?1:0}},
   vertexShader:`
    uniform mat4 reflVP;
    varying vec4 vReflCoord;
    varying vec2 vUv;
    void main(){
     vUv=uv;
     vec4 wp=modelMatrix*vec4(position,1.);
     vReflCoord=reflVP*wp;
     gl_Position=projectionMatrix*viewMatrix*wp;
    }
   `,
   fragmentShader:`
    uniform sampler2D tRefl;
    uniform float vanity;
    varying vec4 vReflCoord;
    varying vec2 vUv;
    void main(){
     vec2 ruv=vReflCoord.xy/max(vReflCoord.w,.0001)*.5+.5;
     vec3 refl=texture2D(tRefl,clamp(ruv,.002,.998)).rgb;
     float edge=max(abs(vUv.x-.5),abs(vUv.y-.5))*2.;
     float vignette=smoothstep(.76,1.,edge);
     float sheen=pow(clamp(1.-abs((vUv.x*.65+vUv.y*.35)-.58)*2.6,0.,1.),3.)*.045;
     vec3 col=refl*mix(vec3(.95,.96,.98),vec3(1.,.99,.97),vanity);
     col+=vec3(.92,.94,.98)*sheen;
     col*=1.-vignette*(vanity>.5?.08:.16);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }
   `
  });
  const mirrorGlass=mesh(mainMajor,new T.PlaneGeometry(2.34,1.52),mirrorGlassMat,0,1.935,-3.524,false);
  mirrorGlass.visible=!!mirrorView;
  room.userData.mirrorGlass=mirrorGlass;
  if(vanity){
   const bulbs=group(mainProps);
   for(let i=0;i<6;i++)for(let x of [-1.22,1.22])oval(bulbs,x,1.32+i*.249,-3.49,.067,.067,.067,glow(),false);
   for(let i=-4;i<5;i++)oval(bulbs,i*.248,2.73,-3.49,.06,.06,.06,glow(),false);
  }
  const vanityBottles=group(mainProps);vanityBottles.userData.use='tools';
  for(let j=0;j<(save.shop.tools?14:5);j++){
   const x=(j%2?-1:1)*(.78+rand()*.85),h=.13+rand()*.25,z=-2.96-rand()*.45;
   rod(vanityBottles,x,1.01+h*.5,z,.06,h,[0xffded1,0xb14553,0x495c4a,0xc88c65][j%4],undefined,false);
   rod(vanityBottles,x,1.05+h,z,.045,.08,metal,undefined,false);
  }
  for(let obj of mainMajor.children)if(obj.position.z< -2.76&&obj.position.y>0&&obj.position.y<1.35&&Math.abs(obj.position.x)<1.91&&!obj.userData.use&&obj.geometry?.parameters?.width<4)obj.userData.use='tools';
  const chair=group(mainMajor,0,0,-.47);
  room.userData.chair=chair;
  rod(chair,0,.07,0,.39,.11,pro?metal:dark,.47);rod(chair,0,.29,0,.094,.38,metal);
  box(chair,0,.496,0,.89,.17,.77,seat);box(chair,0,.889,-.336,.9,.79,.154,seat).rotation.x=-.1;
  for(let x of [-.43,.43]){box(chair,x,.654,0,.048,.25,.044,metal,false);box(chair,x,.798,0,.103,.092,.66,seat)}
  if(!pro){
   for(let i=0;i<5;i++)box(chair,-.35+i*.115,1.01+i*.026,-.239,.09,.037,.007,0xbda586,false).rotation.z=.31;
   for(let i=0;i<14;i++){
    const x=.235+rand()*.085,z=.09+rand()*.172;
    oval(chair,x,.58,z,.043,.004,.026,i%2?0x2a2521:0xb78d68,false)
   }
  }
  else{oval(chair,0,1.33,-.383,.357,.162,.119,seat,false);rod(chair,0,.2,0,.165,.09,metal,undefined,false);
   for(let i=-1;i<=1;i++)for(let j=0;j<=2;j++)oval(chair,i*.234,1.156-.178*j,-.28+.019*j,.022,.022,.016,metal,false);
   for(let x of [-.43,.43])box(chair,x,.754,0,.108,.028,.675,metal,false);
  }
  box(chair,0,.117,.566,.53,.07,.293,dark,false);
  for(let i=-4;i<=4;i++)box(chair,i*.054,.153,.566,.015,.004,.247,pro?metal:0x716560,false);
  box(chair,0,.104,.36,.061,.062,.194,metal,false);
  const desk=group(mainMajor,4.15,0,2.4);
  box(desk,0,.53,0,2.13,1.06,.89,refit?0xa45b57:0x77503c);
  box(desk,0,1.09,0,2.22,.11,.99,refit?white:dark);
  label(desk,save.sign||'BELLA',0,.63,.455,1.5,.4,'#513236','#ffe4be');
  counter=group(desk,-.10,1.145,.04);
  counter.scale.setScalar(.50);
  buildCounter();
  // Clickable 3D retro radio on the reception counter.
  const radio=group(desk,.83,1.145,-.26);radio.rotation.y=-.24;radio.userData.use='radio';
  const radioWood=0x6f3829,radioChrome=0xc6cdd2;
  for(const sx of [-.16,.16])for(const sz of [-.07,.07])rod(radio,sx,.012,sz,.022,.024,dark,undefined,false);
  box(radio,0,.145,0,.42,.24,.20,radioWood,false);
  box(radio,0,.145,.098,.386,.206,.014,metal,false);
  box(radio,0,.145,.103,.368,.188,.012,0x2e1c20,false);
  // Left speaker grille with horizontal slats
  box(radio,-.072,.145,.109,.195,.156,.008,0xf2dfc2,false);
  for(let s=-2;s<=2;s++)box(radio,-.072,.145+s*.029,.115,.192,.007,.006,metal,false);
  // Right retro frequency dial
  const dialCanvas=document.createElement('canvas');dialCanvas.width=256;dialCanvas.height=96;
  const dg=dialCanvas.getContext('2d');
  dg.fillStyle='#2a1d19';dg.fillRect(0,0,256,96);
  const dgrad=dg.createLinearGradient(0,0,256,0);
  dgrad.addColorStop(0,'#4e3322');dgrad.addColorStop(.5,'#875832');dgrad.addColorStop(1,'#4e3322');
  dg.fillStyle=dgrad;dg.fillRect(8,10,240,76);
  dg.strokeStyle='#ffe2a8';dg.lineWidth=2;dg.beginPath();dg.moveTo(20,56);dg.lineTo(236,56);dg.stroke();
  dg.fillStyle='#ffefc9';dg.font='bold 18px Manrope, Arial';dg.textAlign='center';
  ['88','94','101','108'].forEach((n,i)=>{const x=34+i*62;dg.fillText(n,x,40);dg.fillRect(x-1,48,2,16)});
  dg.fillStyle='#ff6b4a';dg.fillRect(142,16,4,64);
  const dialTex=new T.CanvasTexture(dialCanvas);dialTex.colorSpace=T.SRGBColorSpace;
  mesh(radio,new T.PlaneGeometry(.125,.058),new T.MeshBasicMaterial({map:dialTex}),.104,.185,.114,false);
  // Two rotary brass knobs and pilot indicator LED
  for(const kx of [.068,.138]){
   const knob=rod(radio,kx,.104,.118,.024,.024,metal,undefined,false);knob.rotation.x=Math.PI/2;
   rod(radio,kx,.104,.131,.015,.006,dark,undefined,false).rotation.x=Math.PI/2;
  }
  const radioLampMat=new T.MeshBasicMaterial({color:getRadioState().playing?0xffcb6b:0x573438});
  oval(radio,.152,.222,.113,.011,.011,.008,radioLampMat,false);
  room.userData.radioLamp=radioLampMat;
  // Carry handle & angled telescopic chrome antenna
  for(const hx of [-.14,.14])box(radio,hx,.275,0,.018,.025,.025,metal,false);
  box(radio,0,.29,0,.30,.014,.022,metal,false);
  const antenna=group(radio,-.15,.265,-.06);antenna.rotation.set(-.18,0,.32);
  rod(antenna,0,.17,0,.005,.34,radioChrome,undefined,false);
  oval(antenna,0,.345,0,.011,.011,.011,radioChrome,false);
  door.userData.use=chair.userData.use='work';desk.userData.use='till';
  const sofa=group(mainMajor,4.85,0,-.45);sofa.rotation.y=-1.48;
  box(sofa,0,.316,0,2.1,.54,.84,seat);box(sofa,0,.797,-.366,2.13,.65,.17,seat);
  for(let x of [-.98,.98])box(sofa,x,.56,0,.2,.47,.84,seat,false);
  for(let x of [-.47,.47])box(sofa,x,.626,0,.858,.105,.663,pro?0xcf8b7d:0x788478,false);
  sofa.userData.use='room';sofa.userData.seat='sofa';
  if(pro)for(let x of [-.71,.71]){
   const pillow=group(sofa,x,.885,-.015);pillow.rotation.set(-.18,0,x*.28);
   oval(pillow,0,0,0,.241,.216,.091,0xe1ab66,false);oval(pillow,0,0,.091,.023,.023,.012,dark,false)
  }
  for(let x of [-5.12,2.65]){
   const z=-3.25;
   rod(mainMajor,x,.27,z,.32,.54,0xc07b55,.21);
   for(let i=0;i<15;i++){
    let t=i*2.4;const a=group(mainProps,x,.5,z);a.rotation.y=t;
    oval(a,.13,.36,0,.1,.32+rand()*.32,.045,[0x54743c,0x435c3a,0x416548][i%3],false).rotation.z=-rand()*.89;
   }
  }
  if(fixed){box(mainMajor,0,.018,.04,4.4,.02,3.2,0xe4b980,false);mesh(mainMajor,new T.PlaneGeometry(4.32,3.12),finishes.carpet(),0,.032,.04,false).rotation.x=-Math.PI/2}
  if(save.shop.tools){
   box(mainMajor,-1.48,.54,-.48,.56,.82,.54,0x303237).userData.use='tools';
   for(let y of [.23,.63,.97])box(mainMajor,-1.48,y,-.48,.612,.067,.593,metal,false);
   for(let i=0;i<5;i++)rod(mainProps,-1.66+i*.086,1.139,-.49,.029,.29,dark,undefined,false)
  }
  if(save.shop.edges){
   const contour=group(mainProps,-.46,1.015,-3.05);
   rod(contour,0,.094,0,.084,.182,metal,undefined,false);
   for(let j=0;j<6;j++){
    const pencil=group(contour,0,.05,0);
    pencil.rotation.z=(j-2.5)*.153;pencil.rotation.x=(j%2?1:-1)*.24;
    rod(pencil,0,.174,0,.016,.306,[0x9b3042,0x3d2b25,0xd3877a][j%3],undefined,false);
    rod(pencil,0,.334,0,.002,.046,dark,.016,false)
   }
  }
  if(save.shop.slant){
   const kit=group(mainProps,.498,1.01,-3.144);
   box(kit,0,.03,0,.36,.053,.2,metal,false);
   for(let j=-1;j<=1;j++){
    const brush=group(kit,j*.103,.045,0);
    rod(brush,0,.114,0,.018,.238,0x4d282a,undefined,false);
    box(brush,0,.269,0,.059,.067,.028,metal,false);
    box(brush,0,.31,0,.068,.046,.026,0x4d282a,false).rotation.z=.32
   }
  }
  if(save.shop.air){
   const pump=group(mainMajor,1.65,0,-.68);
   rod(pump,0,.067,0,.29,.09,dark);
   rod(pump,0,.503,0,.034,.894,metal,undefined,false);
   box(pump,0,.83,0,.512,.34,.41,0xffebcf);
   box(pump,0,.841,.209,.433,.263,.024,0x3d3c44,false);
   for(let i=-1;i<=1;i++)oval(pump,i*.13,.841,.232,.05,.05,.015,i===1?0x8eb688:metal,false);
   rod(pump,0,1.086,0,.052,.172,dark,undefined,false);
   rod(pump,0,1.17,0,.044,.412,metal,.008,false).rotation.z=-Math.PI*.5;
   rod(pump,-.048,1.26,0,.063,.103,0x69293b,.023,false);
   const hose=new T.CatmullRomCurve3([[.2,1.17,0],[.365,.9,.07],[.37,.331,.145],[.06,.27,.36],[-.14,.45,.33],[-.14,.75,.214]].map(a=>new T.Vector3(...a)));
   mesh(pump,new T.TubeGeometry(hose,24,.022,8,false),dark,0,0,0,false)
  }
  // Emissive sconce bulbs + single unified lightweight vanity PointLight (no shadow map overhead)
  room.userData.sconces=[];
  for(let x of [-1.86,1.86]){
   const fixture=group(mainProps,x,2.44,-SALON_HZ+.13);
   box(fixture,0,0,0,.12,.41,.109,refit?metal:dark,false);
   box(fixture,0,-.13,.13,.059,.052,.28,metal,false);
   rod(fixture,0,-.04,.26,.058,.19,metal,undefined,false);
   rod(fixture,0,.093,.26,.117,.235,refit?white:0xdeab77,.207,false);
   rod(fixture,0,-.022,.26,.21,.024,metal,undefined,false);
   oval(fixture,0,-.032,.26,.098,.079,.098,glow(),false);
  }
  const vanityLamp=new T.PointLight(0xffbb73,1,6.4,1.2);
  vanityLamp.position.set(0,2.28,-3.22);
  mainMajor.add(vanityLamp);
  room.userData.sconces.push(vanityLamp);
  room.userData.inner=interior(T,room,{group,box,rod,oval,mesh,wallBox,label,finishes,metal,dark,white,oak,glow,trim},refit);
  zones.innerDetails=room.userData.inner.userData.details;
  room.userData.waiting=[];
  annex(zones,wallMat,floorMat,trim,ceilColor);
  for(const item of furniture)if(save.decor[item.key]){
   const piece=decorModel(mainMajor,item);
   piece.position.set(item.x,.005,item.z);piece.rotation.y=item.yaw||0;
   piece.userData.use='decor';
  }
  const prestigeGroup=group(mainProps);
  furnishPrestige(T,prestigeGroup,{box,rod,group,label,metal,dark,white,oval});
  room.userData.espresso=prestigeGroup.userData.espresso||null;
  noShadow(prestigeGroup);
  syncPets();tour.fix();lightHour();markShadows();resize()
 }
 function lightHour(){
  const t=clamp(displayHour()||0,0,4);
  room.userData.hour.rotation.z=Math.PI/2-t*Math.PI/3;
  hemi.color.setHex([0xfff4dd,0xfff9eb,0xfff8e9,0xffdcc9,0xd1cbe4][t]);
  hemi.groundColor.setHex([0xb7a1ad,0xbda6ae,0xbaa1a8,0xb48386,0x79607b][t]);
  hemi.intensity=[1.85,1.97,2.03,1.91,1.79][t];
  sun.color.setHex([0xffe4c0,0xffebcd,0xffe7c0,0xffbc80,0xffb47a][t]);
  sun.position.set([4,2,-2,-4,-2][t],[9,11,10,7,7][t],[5,4,4,4,5][t]);
  sun.intensity=[2.25,2.31,2.35,2.07,1.18][t];
  for(const s of room.userData.sconces)s.intensity=[.68,.24,.24,1.35,3.8][t];
  if(streetState.sky){
   streetState.sky.map?.dispose();
   streetState.sky.map=makeSkyTexture(t);
   streetState.sky.needsUpdate=true;
  }
  for(const m of streetState.windows)m.color.setHex(t>=4?0xffcf7d:t===3?0xd9a87a:0x6e7884);
  for(const m of streetState.lamps)m.color.setHex(t>=3?0xffe596:0xdde3e6);
  markShadows();
 }
 function createGuest(index,who=visitor()){
  dispose(person);guest=index;
  actorSeed=who.seed;actor=createCustomer(T,scene,index,{group,mesh,rod,oval,metal,profile:who,shared:true});
  person=actor.root;person.userData.use='work';
 }
 // One articulated body walks in, sits, gets the treatment, and walks out.
 function seat(index,who){
  if(index!==guest||actorSeed!==who.seed)createGuest(index,who);
  actor.move(1,true);
  actor.spine.rotation.set(0,0,0);actor.head.rotation.set(0,0,0);
  person.updateMatrixWorld(true);
  room.userData.inner.visible=true;
  if(room.userData.inner.userData.details)room.userData.inner.userData.details.visible=true;
  room.userData.wing.visible=false;
  streetState.overviewPathGroup.visible=streetState.walkers.visible=false;
  renderer.shadowMap.autoUpdate=false;markShadows();
  return actor.head
 }
 const approachCamera=new T.PerspectiveCamera(34,1,.016,100);let closingIn=false;
 function pose(t,entering=true,departing=false){
  if(room?.userData.wing)room.userData.wing.visible=true;
  const ease=x=>x*x*(3-2*x);
  door.rotation.y=-Math.PI/2+1.56*(ease(clamp(t/.11))-ease(clamp((t-.27)/.17)));
  actor.move(t,entering);
  if(departing&&t>.09){
   const remaining=(t-.09)/.59;
   person.position.x+=4.26*remaining;
   person.position.z+=1.265*remaining;
   person.rotation.y=-1.54;
  }
  markShadows();
  if(animating){
   const approach=ease(clamp((t-.02)/.33)),close=ease(clamp((t-.59)/.41));
   const follow=approach*(1-close);
   const restZ=2.35*(1-approach);
   const target=new T.Vector3(person.position.x*follow*.87,1.25+.15*approach-.33*follow-.05*close,restZ+person.position.z*approach);
   const a=angle*(1-approach)+.34*follow+.12*close;
   const tlt=tilt*(1-approach)+.24*follow+.033*close;
   camera.position.set(target.x+18*Math.sin(a),target.y+18*Math.tan(tlt),target.z+18*Math.cos(a));
   camera.lookAt(target);
   const framing=clamp((host.clientWidth/host.clientHeight)/.85,.78,1);
   camera.zoom=1+(1.65*follow+5.6*close)*framing;camera.updateProjectionMatrix();
   // Match the walk-in framing with a dolly into the live working camera.
   closingIn=entering&&t>.61&&!!station;
   if(closingIn){
    const w=host.clientWidth,h=host.clientHeight,p=ease(clamp((t-.61)/.39));
    const end=station.frame(w/h);
    const center=target.lerp(new T.Vector3(end.centre,1.246,-.09),p);
    const extent=(camera.top-camera.bottom)/camera.zoom*(1-p)+end.extent*p;
    const spread=.01*(1-p)+Math.tan(Math.PI*.10)*p;
    const distance=Math.min(68,extent/(2*spread));
    const c=approachCamera;c.near=.016;c.far=115;c.aspect=w/h;
    c.fov=Math.atan(extent/(distance*2))*360/Math.PI;
    c.quaternion.copy(camera.quaternion).slerp(new T.Quaternion(),p);
    c.position.set(0,0,distance).applyQuaternion(c.quaternion).add(center);
    c.updateProjectionMatrix();
    room.userData.inner.visible=false
   }
  }
  draw()
 }
 function walk(index,incoming,done,rejected=false){
  const departing=fromDesk&&!incoming;fromDesk=false;
  const seq=++token;if(index!==guest)createGuest(index);
  if(incoming)actor.hairstyle(visitor().features.hair||0);
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?300:rejected?3400:5590;
  animating=true;closingIn=false;
  let step=-1,rang=false;
  const frame=now=>{
   if(token!==seq)return;
   const f=clamp((now-start)/duration);
   const t=incoming?f:(departing||rejected)?.68*(1-f):1-f;
   if(duration>500){
    if(!rang&&(incoming?t>.04:t<.22)){rang=true;doorChime()}
    if(t>.09&&t<.68){
     const n=Math.floor(10*(t-.09)/.59);if(n!==step){step=n;footfall(n)}
    }
   }
   pose(t,incoming,departing);
   if(f<1)requestAnimationFrame(frame);else{animating=false;done()}
  };requestAnimationFrame(frame)
 }
 const hint=$('#overObject'),pick=new T.Raycaster(),ndc=new T.Vector2();
 function targetAt(e){
  if(animating||windowView||coffeeSeat)return;
  ndc.set(e.clientX/host.clientWidth*2-1,1-e.clientY/host.clientHeight*2);
  if(transaction?.focused){
   pick.setFromCamera(ndc,tillCamera);
   let node=pick.intersectObject(contents,true)[0]?.object;
   while(node){
    if(node.userData.cash)return node.userData.cash;
    node=node.parent;
   }
   return;
  }
  pick.setFromCamera(ndc,tour.enabled?tour.camera:camera);
  const hits=pick.intersectObject(room);if(station?.rack)pick.intersectObject(station.rack,true,hits);
  if(person?.visible)pick.intersectObject(person,true,hits);
  hits.sort((a,b)=>a.distance-b.distance);
  let wallDist=Infinity;
  for(const hit of hits){
   let p=hit.object,vis=true;
   while(p){if(!p.visible){vis=false;break}p=p.parent}
   if(!vis)continue;
   let object=hit.object;
   if(tour.enabled&&(object===room.userData.mirror||object===room.userData.mirrorGlass)&&tour.camera.position.distanceTo(room.userData.mirror.position)<3.9)return 'avatar';
   let found=null;
   while(object){
    if(tour.enabled&&coffee.holding&&object.userData.seat){
     const sp=COFFEE_SEATS[object.userData.seat];
     if(sp&&tour.camera.position.distanceTo(sp.pos)<3.8){found='seat:'+object.userData.seat;break}
    }
    const u=object.userData.use;
    if(u){
     if(u.startsWith('window:')){
      if(tour.enabled){
       const wx=WIN_X[+u.slice(7)]??-4.05;
       if(Math.hypot(tour.camera.position.x-wx,tour.camera.position.z+3.8)<4.1){
        found=coffee.holding&&u==='window:0'?'seat:window':u;
       }
      }
      break;
     }
     found=u;break;
    }
    object=object.parent;
   }
   if(found)return found;
   if(hit.object.userData.occluder){
    wallDist=Math.min(wallDist,hit.distance);
    return;
   }
  }
  // When walking up to a window in 1st-person at default eye pitch, surface "Dışarıya bak" or "Otur ve kahve iç" unless occluded.
  if(tour.enabled&&Math.abs(ndc.x)<.28&&Math.abs(ndc.y)<.38){
   tour.camera.getWorldDirection(camForward);
   if(camForward.z<-.42){
    const px=tour.camera.position.x,pz=tour.camera.position.z;
    for(let i=0;i<WIN_X.length;i++){
     const dx=WIN_X[i]-px,dz=-3.8-pz,dist=Math.hypot(dx,dz);
     if(dist<4.1&&dist<wallDist&&(dx*camForward.x+dz*camForward.z)/(dist||1)>.7){
      return coffee.holding&&i===0?'seat:window':'window:'+i;
     }
    }
   }
  }
 }
 function interactionName(key){
  if(!key)return '';
  if(!transaction&&key.startsWith('pet:'))return companions.get(key.slice(4)).item.name+' · Sev / Mama ver';
  if(!transaction&&key==='coffee')return coffee.brewing?'Kahve hazırlanıyor…':coffee.holding?'Kahve makinesi (Elinde kahve var)':'Kahve yap';
  if(!transaction&&key.startsWith('seat:')){
   const s=key.slice(5);
   return s==='window'?'Otur ve kahve iç (Cam kenarı)':'Otur ve kahve iç';
  }
  if(!transaction&&key.startsWith('window:'))return 'Dışarıya bak';
  if(!transaction&&key.startsWith('unlock:')){
   const r=rooms.find(item=>item.key===key.slice(7));
   if(!r)return '';
   return r.name+' · '+r.cost+' ₺ '+(save.coins>=r.cost?'(Satın al ve aç)':'(Bakiye yetersiz)');
  }
  if(transaction){
   if(typeof key==='string'&&key.startsWith('pos:')){
    const k=key.slice(4);
    return k==='clear'?'POS · Temizle':k==='ok'?'POS · Onayla':'POS · '+k;
   }
   return key==='pos'?'POS cihazı':typeof key==='number'?key+' ₺':'Kasaya yaklaş';
  }
  return ({wash:'Kuaför istasyonu',nails:'Manikür masası',work:$('#work').textContent,till:'Kasa defteri',radio:'Dükkan radyosu',plan:'Ajanda',sign:'Tabelayı değiştir',avatar:'Aynaya Bak / Görünümü Düzenle',rooms:'Dükkan Büyütme / Odalar',room:'Tadilat',decor:'Dekorasyon',station:'Makyaj sehpası',advanced:'Prestij',tools:'Ekipman'})[key]
 }
 function hover(e){
  const target=targetAt(e);
  host.style.cursor=target?'pointer':'grab';hint.hidden=!target;
  if(!target)return;
  hint.textContent=interactionName(target);
  hint.style.left=Math.min(e.clientX+16,innerWidth-hint.offsetWidth-8)+'px';hint.style.top=Math.max(4,e.clientY-42)+'px'
 }
 let drag;
 host.onpointerdown=e=>{
  if(animating||e.button!==0)return;
  try{host.setPointerCapture(e.pointerId)}catch{}
  if(coffeeSeat&&!coffeeSeat.closing){
   hint.hidden=true;
   drag=[e.clientX,e.clientY,coffeeSeat.yaw,coffeeSeat.pitch,false];host.style.cursor='grabbing';return
  }
  if(windowView&&!windowView.closing){
   hint.hidden=true;
   drag=[e.clientX,e.clientY,windowView.yaw,windowView.pitch,false];host.style.cursor='grabbing';return
  }
  if(mirrorView&&!mirrorView.closing){
   hint.hidden=true;
   drag=[e.clientX,e.clientY,mirrorView.yaw,mirrorView.pitch,false];host.style.cursor='grabbing';return
  }
  hint.hidden=true;
  drag=[e.clientX,e.clientY,...(tour.enabled?tour.orientation:[angle,tilt]),false];host.style.cursor='grabbing'
 };
 host.onpointermove=e=>{
  if(coffeeSeat&&!coffeeSeat.closing){
   if(!drag)return;
   if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5&&!drag[4])return;
   drag[4]=true;
   coffeeSeat.yaw=clamp(drag[2]-(e.clientX-drag[0])*.0055,coffeeSeat.baseYaw-coffeeSeat.yawRange,coffeeSeat.baseYaw+coffeeSeat.yawRange);
   coffeeSeat.pitch=clamp(drag[3]-(e.clientY-drag[1])*.0045,-.38,.44);
   draw();return
  }
  if(windowView&&!windowView.closing){
   if(!drag)return;
   drag[4]=true;
   windowView.yaw=clamp(drag[2]-(e.clientX-drag[0])*.0055,-.88,.88);
   windowView.pitch=clamp(drag[3]-(e.clientY-drag[1])*.0045,-.38,.46);
   draw();return
  }
  if(mirrorView&&!mirrorView.closing){
   if(!drag)return;
   drag[4]=true;
   mirrorView.yaw=clamp(drag[2]-(e.clientX-drag[0])*.0045,-.28,.28);
   mirrorView.pitch=clamp(drag[3]+(e.clientY-drag[1])*.003,-.12,.16);
   draw();return
  }
  if(transaction?.focused){host.style.cursor=targetAt(e)?"pointer":"default";return}
  if(!drag){if(e.pointerType==='mouse')hover(e);return}
  if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5&&!drag[4])return;
  drag[4]=true;
  if(tour.enabled)return tour.look(e.clientX-drag[0],e.clientY-drag[1],drag[2],drag[3]);
  angle=clamp(drag[2]-(e.clientX-drag[0])*.005,-.48,1.2);tilt=clamp(drag[3]+(e.clientY-drag[1])*.004,.18,.92);resize()
 };
 host.onpointerup=e=>{
  const was=drag;drag=null;host.style.cursor='grab';
  if(coffeeSeat&&!coffeeSeat.closing){if(was&&!was[4])sipCoffee();return}
  if(!was||was[4]||animating||mirrorView||windowView)return;
  activate(targetAt(e))
 };
 function activate(key){
  if(transaction){
   if(transaction.focused)transaction.select(key);
   else if(key==='till'||key==='work')focusPayment();
   return;
  }
  if(key==='coffee')return brewCoffee();
  if(key?.startsWith('seat:'))return openCoffeeSeat(key.slice(5));
  if(key?.startsWith('window:'))return openWindowView(+key.slice(7));
  if(key?.startsWith('unlock:'))return unlockRoom(key.slice(7));
  if(key?.startsWith('pet:'))return greetPet(key.slice(4));
  if(key==='work'||key==='station')$('#work').click();
  else if(key==='wash'||key==='nails'){
   const kind=planner().services[planner().order[slot()]];
   if(key==='wash'?(kind==='hair'||kind==='combo'):kind==='nails')$('#work').click();
   else schedulePanel()
  }
  else if(key==='avatar')openMirrorMode();
  else if(key==='till')tillPanel();
  else if(key==='radio')radioPanel();
  else if(key==='sign')$('#salonName').click();
  else if(key==='plan')schedulePanel();
  else if(key)storePanel(key)
 };
 host.onlostpointercapture=()=>{drag=null;host.style.cursor='grab'};
 host.onpointerleave=()=>hint.hidden=true;
 host.onwheel=e=>{
  e.preventDefault();
  if(animating||windowView||coffeeSeat)return;
  hint.hidden=true;
  if(e.ctrlKey){
   if(tour.enabled)return;
   zoom=clamp(zoom*Math.exp(-e.deltaY*.006),.8,1.8);resize();return
  }
  if(isTouchpadWheel(e)){
   if(tour.enabled){
    const [a,b]=tour.orientation;
    tour.look(e.deltaX*.6,e.deltaY*.6,a,b);
    return;
   }
   angle=clamp(angle+e.deltaX*.0035,-.48,1.2);
   tilt=clamp(tilt-e.deltaY*.003,.18,.92);
   resize();return
  }
  if(tour.enabled)return;
  zoom=clamp(zoom-e.deltaY*.001,.8,1.8);resize()
 };
 window.addEventListener('resize',resize);
 onRadioChange(state=>{
  if(room?.userData.radioLamp){
   room.userData.radioLamp.color.setHex(state.playing?0xffcb6b:0x573438);
   draw();
  }
 });
 build();
 return {scene,renderer,serviceSeat,previewAvatar,refreshAvatar,openMirrorMode,closeMirrorMode,openWindowView,closeWindowView,isWindowView:()=>!!windowView,brewCoffee,openCoffeeSeat,closeCoffeeSeat,sipCoffee,isCoffeeSeated:()=>!!coffeeSeat,getCoffeeState:()=>({holding:coffee.holding,brewing:coffee.brewing,sips:coffee.sips,maxSips:coffee.maxSips,seat:coffeeSeat?.key||null}),deliverPayment,seat,build,walk,resize,decorModel,foodBowl,petModel,syncPets,refreshDrawer,beginPayment,focusPayment,updatePayment,updatePosDisplay,endPayment,get body(){return actor},get room(){return room},get tour(){return tour},get companions(){return companions},makeover(){},show(index,seated){if(room?.userData.wing)room.userData.wing.visible=true;updatePayment(drawerStock(save.coins),[]);refreshLockBadges();lightHour();if(index!==guest||actorSeed!==visitor().seed){createGuest(index);sculpture?.upgradeHead()}if(seated&&!save.mode){actor.setLook(art);actor.hairstyle(style)}pose(seated?1:0);resize()},skip(){token++;animating=false},reset(){windowView=null;coffeeSeat=null;tour.reset();angle=.47;tilt=.48;zoom=1;resize()}}
}


export function setStation(v){ station = v; }

export {
 station, makeApplicator, gripHand, makeStation, furnishPrestige,
 triangles, guestSurface, salonHair, createCustomer, salonCape,
 salonMaterials, interior, makeRoom
};
