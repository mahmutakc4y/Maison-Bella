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
   color:shade,side:T.DoubleSide,vertexColors:true,roughness:.58,
   map:texture,bumpMap:texture,bumpScale:.00012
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
  // Subsurface under the part. It ends behind the face and never crosses
  // the hairline. Longitudinal UVs let the same pigment flow over the back.
  patch(58,24,(u,t)=>{
   const a=u*tau,b=PI*(.015+.968*t),r=sin(b);
   return [95*r*sin(a),20+128*cos(b),-53+96*r*cos(a)]
  },3.1,1.5,.51,false);
  for(const side of [-1,1]){
   const p=side*split,bulk=fullness+Math.max(0,-p*.21);
   const guide=field([
    [[p,67,79],[p*.74+21,70,78],[p*.45+43,68,74],[66,54,59],[77,30,43],[83,8,28],[84,-10,18],[79,-25,5],[66,-41,-18]],
    [[p,92,90],[p*.7+26,100+bulk,90],[p*.35+56,99+bulk,79],[82,80,60],[94,48,39],[96,11,18],[91,-6,1],[87,-30,-26],[66,-59,-53]],
    [[p*.86,126,57],[p*.7+24,137+bulk,55],[p*.4+49,129+bulk,49],[79,95,29],[95,61,10],[102,24,-13],[96,-10,-38],[82,-44,-54],[52,-81,-64]],
    [[p*.63,148,3],[p*.5+23,151+bulk,0],[p*.34+54,138+bulk,-6],[80,113,-18],[95,77,-36],[101,28,-50],[93,-13,-67],[78,-57,-76],[44,-94,-72]],
    [[p*.45,150,-42],[p*.31+25,149+bulk,-45],[50,136+bulk,-54],[76,109,-66],[93,73,-77],[94,20,-90],[79,-21,-101],[58,-67,-94],[31,-99,-80]],
    [[p*.2,131,-92],[19,126,-95],[38,116,-105],[57,95,-116],[68,66,-125],[70,18,-130],[57,-27,-125],[42,-71,-110],[18,-101,-85]],
    [[1,104,-132],[0,96,-138],[0,84,-147],[0,68,-151],[0,44,-154],[0,17,-155],[0,-29,-149],[0,-72,-125],[0,-101,-91]]
   ],48);
   function scalp(u,t,h){
    const [x,y,z]=guide(u,t);
    const bulk=sin(t*PI),edge=ease(u*8);
    const wave=(1+.75*fullness)*sin(26*u+3*t+phase)*bulk;
    const push=wave+h*(.38+.62*bulk);
    const close=1-ease((u-.94)/.06),seam=(1-ease(12*t));
    return [side*(x+push*bulk*close-1.1*seam),y+push*(1-t*1.57)+.9*edge,z+push*cos(u*PI)]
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
 style(0);tint(null);return {style,tint,down,materials}
}
