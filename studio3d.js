// The face, ears, coiffure and tools use metres throughout the studio.
function faceProfile(){
 return save.mode?(save.studioPerson||{seed:0,name:face.name,features:{}}):visitor()
}
function startingStyle(){return faceProfile().features?.hair||0}
function actorName(){return faceProfile().name||face.name}
function skinColor(i){return [0xc28c70,0x935735,0xe1b198,0xd9a17c,0xc38665,0xe0ac93][i]}
function hairPigment(index,person){
 const original=[0x4c2a1e,0x23181c,0xbe894c,0x1c171e,0x503731,0x983e1c];
 if(!person?.seed)return original[index];
 return [0x25171a,0x422927,0x783324,0x4b2a23,0xa85835,0xad794c,0x26212c,0x583a2b,0x793b48,0x432233,0xb48c61][person.seed%11]
}
function sculptIdentity(g,f){
 const p=g.attributes.position;
 const bump=(q,w)=>Math.exp(-q*q/(w*w));
 if(f&&f.jaw!==undefined)for(let k=0;k<p.count;k++){
  let x=p.getX(k),y=p.getY(k),z=p.getZ(k);
  const d=Math.abs(x),front=clamp((z-.005)*19);
  const jaw=bump(y+.087,.035),orbit=bump(d-.038,.027)*bump(y,.018)*front;
  const lips=bump(y+.077,.016)*bump(x,.047)*front,bridge=bump(y+.042,.033)*bump(x,.018)*front;
  const brow=bump(d-.039,.034)*bump(y-.021,.015)*front;
  p.setXYZ(k,x*(1+f.jaw*.125*jaw+f.cheeks*.073*bump(y+.031,.03)+f.lips*.145*lips+f.nose*.17*bridge)+f.eyes*orbit*(x-Math.sign(x)*.03)*.20,
   y+f.chin*.009*jaw*clamp((-y-.038)*17)+f.brow*.004*brow+f.eyes*orbit*y*.26+f.lips*(y+.077)*.33*lips-f.nose*.003*bridge,
   z+f.cheeks*.008*bump(y+.032,.03)*bump(d-.05,.026)+f.nose*.01*bridge+f.lips*.005*lips+f.chin*.008*jaw*bump(x,.04))
 }
 // Align winding for smooth lighting, including the seam behind the ears.
 const arr=g.index.array;
 for(let j=0;j<arr.length;j+=3){
  const a=arr[j],b=arr[j+1],c=arr[j+2];
  if((p.getX(b)-p.getX(a))*(p.getY(c)-p.getY(a))<(p.getX(c)-p.getX(a))*(p.getY(b)-p.getY(a))){arr[j+1]=c;arr[j+2]=b}
 }
 g.computeVertexNormals();return g
}
function studioPerson(T,scene,person,material){
 const index=baseIndex(faces.indexOf(face)),features=person.features||{},root=new T.Group();
 scene.add(root);
 const skin=sampleComplexion(T).multiplyScalar(1.06+(features.skin||0)*.16);
 const tint=skin.clone().convertLinearToSRGB();material.uniforms.complexion.value.copy(tint);
 function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat.isMaterial?mat:new T.MeshStandardMaterial({color:mat,roughness:.61}));
  o.position.set(x,y,z);parent.add(o);return o
 }
 function oval(p,x,y,z,a,b,c,m){const o=mesh(p,new T.SphereGeometry(1,32,24),m,x,y,z);o.scale.set(a,b,c);return o}
 const head=group(root);
 const geometry=refinePortrait(T,sculptIdentity(guestSurface(T,face.key),features));
 const model=mesh(head,geometry,material);
 const skinMat=new T.MeshStandardMaterial({color:skin,roughness:.82});
 const neckMat=new T.MeshStandardMaterial({color:skin.clone().multiplyScalar(.93),roughness:.88,vertexColors:true});
 const earGold=new T.MeshStandardMaterial({color:0xd4a764,metalness:.35,roughness:.24});
 const jewels=group(head),clips=group(head);
 for(const s of [-1,1]){
  oval(head,s*.081,-.023,-.002,.012,.029,.014,skinMat);
  const earPath=new T.CatmullRomCurve3([[.079,-.009,.007],[.088,.005,.001],[.094,-.002,-.006],[.094,-.022,-.005],[.088,-.043,.003],[.083,-.042,.01]].map(([x,y,z])=>new T.Vector3(s*x,y,z)));
  mesh(head,new T.TubeGeometry(earPath,38,.0035,9,false),skinMat);
  oval(head,s*.091,-.021,.003,.003,.015,.007,skin.clone().multiplyScalar(.5));
  oval(head,s*.084,-.042,.006,.007,.009,.009,skinMat);
  oval(head,s*.083,-.045,.015,.003,.003,.003,earGold);
 }
 const hair=salonHair(T,head,index,hairPigment(index,person),{mesh,group,oval,profile:person,studio:true});
 const dye=hairCanvas(T,hair.materials,head);
 const throat=new T.CylinderGeometry(.055,.069,.211,80,60,false),p=throat.attributes.position,tones=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=(y+.087)/.18;
  const tendon=Math.exp(-Math.pow((Math.abs(x)-.008-.034*v)/.008,2));
  const a=Math.atan2(x,z);
  const underside=clamp((y+.014)*19);
  const edge=clamp((-y-.05)*25);
  const shine=Math.exp(-((a-.13)**2)*5);
  const shade=(1.13-.61*underside-.14*edge)*(1+.14*tendon+.09*shine-.14*Math.abs(x)/.055)*(.966+.067*sprayDot(i,781));
  tones.push(shade,shade,shade);
  p.setXYZ(i,x*(1-.23*Math.sin(v*Math.PI)+.22*edge*edge),y,z*(1+.045*tendon)+.009*clamp(v)+.012*underside)
 }
 throat.setAttribute('color',new T.Float32BufferAttribute(tones,3));throat.computeVertexNormals();
 const neck=mesh(root,throat,neckMat,0,-.157,-.009);
 neck.rotation.x=-.045;
 // The neckline overlaps the customer's own jacket at the clavicle.
 const seam=mesh(root,new T.TorusGeometry(.074,.0021,10,80),earGold,0,-.164,-.008);
 seam.rotation.x=Math.PI/2;seam.scale.y=.96;
 const rig=faceMuscles(T,model,person,material.uniforms);
 const ornament=(p,r,m)=>mesh(p,new T.OctahedronGeometry(r,1),m);
 let signature='';
 function dress(clean=false,dirty=false,show=false){
  dye.dress(clean?null:layers[10],dirty,show&&id===10);
  hair.style(clean?startingStyle():style);
  clips.visible=jewels.visible=!clean;
  if(clean){hair.tint(null);return}
  const next=JSON.stringify([jewel,clip,style]);
  if(signature!==next){
   signature=next;
   for(const p of [jewels,clips]){
    for(const o of p.children){o.geometry.dispose();if(o.material!==earGold)o.material.dispose()}
    p.clear()
   }
   for(let s of [-1,1]){
    if(jewel){
     const [color,mode]=jewel,gem=new T.MeshStandardMaterial({color:products[11].colors[color].hex,roughness:.14,metalness:.22,flatShading:true});
     const x=s*.091;
     if(!mode)mesh(jewels,new T.TorusGeometry(.016,.00165,10,50),gem,x,-.063,.015).rotation.y=s*.23;
     else{
      const count=mode===1?2:5;
      for(let n=0;n<count;n++)ornament(jewels,n%2?.0035:.0028,n%2?gem:earGold).position.set(x,-.05-n*.006,.016);
      const drop=ornament(jewels,.007,gem);drop.position.set(x,-.056-count*.006,.016);drop.scale.y=1.42
     }
    }
    if(clip&&(clip[1]===2||clip[1]===(s>0?1:0))){
     const gem=new T.MeshStandardMaterial({color:products[19].colors[clip[0]].hex,roughness:.18,metalness:.24});
     for(let j=0;j<9;j++){
      const x=.044+j*.006;
      ornament(clips,j%2?.0045:.006,j%2?earGold:gem).position.set(s*x,.107-.006*j,.092-.004*j)
     }
    }
   }
  }
  hair.tint(null)
 }
 return {root,head,model,dress,rig,dye,dispose(){dye.dispose();root.traverse(o=>{o.geometry?.dispose();if(o.material&&o.material!==material)o.material.dispose()});scene.remove(root)}}
}

// Smooth cheek, chin and temple silhouettes without blurring the makeup texture.
function refinePortrait(T,geo){
 for(let pass=0;pass<2;pass++){
  const {position,uv,color}=geo.attributes,idx=geo.index.array;
  const P=Array.from(position.array),C=Array.from(color.array),U=Array.from(uv.array);
  const edges=new Map(),neighbours=Array.from({length:P.length/3},()=>new Set()),out=[];
  function midpoint(a,b,opposite){
   const key=Math.min(a,b)*65536+Math.max(a,b);
   let entry=edges.get(key);
   if(entry){
    for(let j=0;j<3;j++)P[entry.id*3+j]=.75*P[entry.id*3+j]+.125*(P[opposite*3+j]+P[entry.opposite*3+j]);
    return entry.id
   }
   neighbours[a].add(b);neighbours[b].add(a);
   const id=P.length/3;
   for(const arr of [P,C,U]){
    const n=arr===U?2:3;
    for(let j=0;j<n;j++)arr.push((arr[a*n+j]+arr[b*n+j])*.5)
   }
   edges.set(key,{id,opposite});return id
  }
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k],b=idx[k+1],c=idx[k+2];
   const d=midpoint(a,b,c),e=midpoint(b,c,a),f=midpoint(c,a,b);
   out.push(a,d,f,d,b,e,f,e,c,d,e,f)
  }
  neighbours.forEach((set,i)=>{
   if(!set.size)return;
   const factor=Math.abs(P[3*i])>.068||P[3*i+1]<-.108?.53:.23;
   for(let j=0;j<3;j++){
    let value=0;for(const k of set)value+=position.array[3*k+j];
    P[3*i+j]+=(value/set.size-P[3*i+j])*factor
   }
  });
  for(const [attr,data,n] of [['position',P,3],['uv',U,2],['color',C,3]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,n));
  geo.setIndex(out);geo.userData.shellEnd*=4
 }
 geo.deleteAttribute("normal");geo.computeVertexNormals();return geo
}
let strandTexture;
function silk(T){
 if(strandTexture)return strandTexture;
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d');g.fillStyle='#bbb';g.fillRect(0,0,512,512);
 let seed=778;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let k=0;k<1100;k++){
  const x=rnd()*512,a=2+rnd()*6;
  const bright=rnd()>.48;
  g.lineWidth=.5+rnd()*2.5;g.strokeStyle=bright?'rgba(255,237,211,'+rnd()*.66+')':'rgba(15,9,8,'+rnd()*.78+')';
  g.beginPath();
  for(let y=0;y<=512;y+=4)g.lineTo(x+a*Math.sin(y*.01227+x*.017)+Math.sin(y*.0368),y);
  g.stroke()
 }
 strandTexture=new T.CanvasTexture(c);strandTexture.wrapS=strandTexture.wrapT=T.RepeatWrapping;
 strandTexture.anisotropy=4;return strandTexture
}

// A continuous cylindrical colour map follows locks around both temples.
// The seam runs down the back where the camera cannot see it.
function hairCanvas(T,materials,head){
 const data=new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat);
 data.magFilter=data.minFilter=T.LinearFilter;data.needsUpdate=true;
 const local={value:new T.Matrix4()};
 head.onBeforeRender=()=>{};
 const strength={value:0},highlight={value:0},targets=[];
 head.traverse(o=>{if(o.isMesh&&materials.includes(o.material))targets.push(o)});
 for(const m of materials){
  m.onBeforeCompile=shader=>{
   shader.uniforms.headInverse=local;shader.uniforms.dye={value:data};shader.uniforms.amount=strength;shader.uniforms.glow=highlight;
   shader.vertexShader='uniform mat4 headInverse;varying vec3 location3D;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n location3D=(headInverse*modelMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader='varying vec3 location3D;uniform sampler2D dye;uniform float amount;uniform float glow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    float sx=0.5+atan(location3D.x,location3D.z+.028)*.159154943;
    float sy=clamp((.18-location3D.y)*2.55,0.,1.);
    vec4 tint=texture2D(dye,vec2(sx,sy));
    vec3 baseHair=diffuseColor.rgb;
    vec3 painted=pow(max(tint.rgb,vec3(.001)),vec3(2.2))*baseHair/max(diffuse,vec3(.001));
    diffuseColor.rgb=mix(baseHair,painted,tint.a*amount);
    float lateral=abs(location3D.x);
    float ribbon=pow(max(0.,cos(40.*location3D.y+7.*location3D.z+sin(lateral*44.)*.43-3.4)),8.);
    float sheen=ribbon*(.12+.25*smoothstep(.06,.14,lateral));
    diffuseColor.rgb*=1.+sheen;
    diffuseColor.rgb+=vec3(.20,.135,.07)*glow;
    #include <color_fragment>
   `)
  }
 }
 for(const target of targets){
  const original=target.onBeforeRender;
  target.onBeforeRender=function(...args){local.value.copy(head.matrixWorld).invert();original.apply(this,args)}
 }
 let ink;
 function dress(layer,dirty,show){
  strength.value=layer?.ink?(layer.opacity??1)*.92:0;
  highlight.value=show?1:0;
  if(!layer?.ink||(!dirty&&ink===layer.ink))return;
  if(ink!==layer.ink){
   ink=layer.ink;
   if(data.image.width!==S)data.dispose();
   data.image={data:new Uint8Array(ink.buffer),width:S,height:S}
  }
  data.needsUpdate=true
 }
 function pick(ray,distance){
  const visible=targets.filter(o=>o.visible&&o.parent.visible);
  const hit=ray.intersectObjects(visible,false)[0];
  if(!hit||hit.distance>distance+.0001)return null;
  const {x,y,z}=head.worldToLocal(hit.point.clone());
  hit.paint=[Math.round(S*(.5+Math.atan2(x,z+.028)/(2*Math.PI))),Math.round((S-1)*clamp((.18-y)*2.55))];
  return hit
 }
 return {pick,dress,dispose(){data.dispose()}}
}
