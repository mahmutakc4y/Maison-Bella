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
  const gait=step*10,grounded=clamp(Math.min(step,1-step)*17);
  const direction=entering?1:-1;
  const sway=Math.sin(gait*Math.PI)*grounded;
  const bend=ramp(.72,.9)-ramp(.9,1);
  const rest=.941-.266*sit;
  const rise=-Math.pow(Math.cos(gait*Math.PI),2)*.046*grounded;
  customer.position.set(-5.62*(1-step),rest+rise,.75-.371*ramp(.30,.68)-.799*back);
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
 return {root:customer,spine,head,cape,move,setLook,hairstyle,glance}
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
