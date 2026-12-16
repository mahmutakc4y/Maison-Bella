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
