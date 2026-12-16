// Triangulate the measured landmarks in the plane of the source portrait.
// Cache only numeric data, since individual guests dispose their GPU resources.
const faceShells=new Map();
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

// Tapered locks grouped into three draw calls, with variations in hue and sheen.
function salonHair(T,head,index,base,{group,mesh,oval,profile,studio=false}){
 const variant=profile?.seed||0;
 const up=group(head),down=group(head),materials=[],shade=new T.Color(base);
 const core=new T.MeshStandardMaterial({color:base,roughness:.71});
 materials.push(core);
 if(studio){core.map=silk(T);core.bumpMap=core.map;core.bumpScale=.00014}
 const back=oval(head,0,.019,-.053,.095,.131,.097,core);
 const crown=oval(head,0,.104,-.020,.089,.048,.09,core);
 if(studio)for(const o of [back,crown]){
  const uv=o.geometry.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*3,uv.getY(k)*1.5)
 }
 let seed=923+index+(variant%100003);
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function locks(parent,make){
  const vertices=[],normals=[],colors=[],indices=[],tex=[];
  function add(nodes,r,size=1){
   const path=new T.CatmullRomCurve3(nodes.map(a=>new T.Vector3(...a))),steps=nodes.length*(studio?5:3);
   const frames=path.computeFrenetFrames(steps,false),N=studio?17:11,start=vertices.length/3;
   const intensity=.65+rand()*.8;
   for(let i=0;i<=steps;i++){
    const t=i/steps,p=path.getPointAt(t),n=frames.normals[i],b=frames.binormals[i];
    const radius=r*(.12+.88*Math.pow(Math.sin(Math.PI*(.11+t*.89)),.54));
    for(let j=0;j<N;j++){
     const a=2*Math.PI*j/N,s=Math.sin(a),c=Math.cos(a),offset=n.clone().multiplyScalar(c).addScaledVector(b,s*size);
     if(studio)tex.push(j/N*(r>.015?1:.5)+intensity,t*1.6);
     vertices.push(...p.clone().addScaledVector(offset,radius).toArray());
     normals.push(...offset.normalize().toArray());
     const k=intensity*(j%3===1?1.3:1)*(.85+.2*Math.sin(t*Math.PI));
     colors.push(k,k,k);
     if(i){
      const a=start+i*N+j,b=start+i*N+(j+1)%N;
      indices.push(a-N,b-N,a,b-N,b,a)
     }
    }
   }
  }
  make(add);
  const g=new T.BufferGeometry();
  for(const [k,v] of [['position',vertices],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
  g.setIndex(indices);
  if(studio)g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  const mat=new T.MeshStandardMaterial({vertexColors:true,color:base,roughness:.57,side:T.DoubleSide});
  if(studio){
   mat.map=silk(T);mat.roughness=.49;mat.bumpMap=mat.map;mat.bumpScale=.00018
  }
  materials.push(mat);mesh(parent,g,mat,0,0,0)
 }
 locks(head,add=>{
  const split=variant?((variant%91)-45)/1000:[-.034,.003,.043,-.009,.036,-.042][index];
  for(const s of [-1,1])for(let j=0;j<28;j++){
   const a=j/27,d=rand()*.006,w=s*split;
   const y0=.093+.05*a-.19*Math.abs(split),sweep=.005*Math.sin(8*a);
   add([[split-s*.005,y0,.081-.122*a],[split*.87+s*.032,.103+.042*a+d+sweep,.082-.154*a],[s*(.068+w*.33),.092+.039*a+d,.069-.166*a],[s*.087,.063+.049*a,.047-.154*a],[s*(.095+d),.03,.014-.136*a],[s*.082,-.021,-.025-.077*a],[s*.036,-.044,-.116]],.007+rand()*.006)
  }
  // Fine strands break up the hairline and taper into the sideburns.
  if(studio)for(const s of [-1,1])for(let j=0;j<52;j++){
   const t=rand(),dx=(rand()-.5)*.021,dy=rand()*.013,w=split*s;
   const x=s*(.086+t*.009);
   add([[split+dx,.086+dy-.12*Math.abs(split),.079+t*.011],
    [split*.66+s*.037,.096+dy,.087-t*.007],
    [s*(.07+w*.29),.081+dy,.070-t*.007],
    [x,.057+dy,.050-t*.015],[x*(.91+t*.1),.017+dy,.026+t*.017],
    [x*(.94+t*.13),-.032+dy,.017+t*.015]],.00028+rand()**2*.0019)
  }
 });
 locks(down,add=>{
  const L=variant?.155+((variant>>>8)%234)/1000:[.346,.245,.165,.37,.299,.372][index];
  const total=studio?72:48;
  for(let j=0;j<total;j++){
   const a=(j/(total-1)-.5)*Math.PI*1.115,wave=variant?.003+((variant>>>5)%22)/1000:index===3?.003:index===1?.026:.019,phase=rand()*5;
   const nodes=[],length=L*(.85+.26*rand());
   for(let i=0;i<16;i++){
    const t=i/15,u=Math.sin(phase+t*(index===1?24:12))*wave*t;
    const x=Math.sin(a)*(.079+.031*Math.sin(t*Math.PI*.8)+u);
    const z=-Math.cos(a)*.112-.032+.026*Math.sin(phase+t*8)*t;
    nodes.push([x,.101-t*(length+.1),z])
   }
   add(nodes,studio?.009+rand()*.013:.017+rand()*.015,.86)
  }
  if(index!==3||variant%3===1)for(const s of [-1,1])for(let j=0;j<(studio?9:4);j++){
   const x=s*(.087+j*(studio?.002:.004));
   add([[s*.065,.113,.05],[x,.061,.049],[x*.91,.024,.031],[x*1.07,-.051,.05],[x*1.18,-.092,.026],[x*1.1,-.146,.072],[x*.884,-.184,.068]],(studio?.0025:.006)+rand()*.004)
  }
 });
 const high=index===1?.148:.117;
 oval(up,0,high,-.106,.079,.068,.077,core);
 locks(up,add=>{
  for(let j=0;j<(index===1?62:34);j++){
   const a=j*2.4,r=(index===1?.094:.074)*Math.sqrt(rand());
   const x=Math.sin(a)*r,y=high+Math.cos(a)*r*.82;
   const q=index===1?.035:.022;
   const nodes=Array.from({length:10},(_,k)=>[x+q*Math.cos(k*.74),y+q*Math.sin(k*.74),-.079-k*.011+.016*Math.cos(a)]);
   add(nodes,q*.78)
  }
 });
 function style(k){
  up.visible=[1,4].includes(index)?!k:!!k;down.visible=!up.visible
 }
 function tint(dye){
  for(const mat of materials){
   mat.color.copy(shade);if(studio&&mat.map)mat.color.multiplyScalar(1.19);
   if(dye)mat.color.lerp(new T.Color(dye),.72)
  }
 }
 style(0);return {style,tint,down,materials}
}
