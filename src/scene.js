import {
 $, S, clamp, faces, irises, landmarks, products, art, pictures,
 coatings, viewAngles, stage, dialog, baseIndex
} from './data.js';
import { tone } from './audio.js';
import {
 makeApplicator, gripHand, makeStation, station, setStation,
 makeRoom, triangles, guestSurface, salonHair
} from './world.js';
import {
 hideCursor, penHover, pan, setPan, originX, originY, unit, scale, current, toggleCompare
} from './player.js';
import {
 face, style, jewel, clip, jewels, layers, masks, native, frame, raw,
 eyesClosed, preview, splitAt, asHex, sampling, sprayDot, portraitMask, makeupUV, surface, path
} from './paint.js';
import { active, toast, toolsUI, tipParams, visitor } from './ui.js';
import {
 save, id, config, accessory, erase, blend, shopRoom, setShopRoom
} from './main.js';

// The skin under the jaw, on the ears and hands is sampled from this customer.
function sampleComplexion(T){
 const sum=[0,0,0];let n=0;
 for(const [cx,cy] of [[face.cheek[0],face.cheek[1]+18],[face.cheek[2],face.cheek[3]+18],[face.axis,face.lip[1]+76]]){
  for(let i=-16;i<17;i+=3)for(let j=-17;j<18;j+=3){
   const k=4*(Math.round(cy+i)*S+Math.round(cx+j));
   for(let c=0;c<3;c++)sum[c]+=raw[k+c];n++
  }
 }
 return new T.Color(asHex(sum.map(x=>x/n)))
}
function faceMuscles(T,mesh,profile,uniforms){
 const geo=mesh.geometry,pos=geo.attributes.position,uv=geo.attributes.uv1;
 const rest=pos.array.slice(),act=new Float32Array(pos.count*7);
 const bell=(x,y)=>Math.exp(-x*x-y*y);
 const iris=irises[face.key],lip=face.lip,seed=profile.seed||faces.indexOf(face)*153;
 for(let j=0;j<2;j++){
  const [x,y,r]=iris[j];
  uniforms.eyes.value[j].set(x,y,Math.max(23,r))
 }
 // Cast portraits and the original models use different eyelid resolutions.
 const lid=uniforms.shut.value,nextLid=pictures[face.key+'Lid'];
 if(lid.image.width!==nextLid.width||lid.image.height!==nextLid.height)lid.dispose();
 lid.image=nextLid;lid.needsUpdate=true;
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i)*S,v=(1-uv.getY(i))*S,h=i*7,side=u>face.axis?1:0;
  const [x,y,r]=iris[side],s=side?1:-1;
  const gate=clamp((pos.getZ(i)-.006)*23);
  const corner=bell((Math.abs(u-lip[0])-105)/56,(v-lip[1])/55)*gate;
  const cheek=bell((u-face.cheek[2*side])/111,(v-face.cheek[2*side+1])/84)*gate;
  act[h]=s*(.0037*corner+.001*cheek);
  act[h+1]=.0065*corner+.0033*cheek;
  act[h+2]=.0024*cheek-.0013*corner;
  act[h+3]=bell((u-x)/91,(v-y+74)/32)*.0036*gate;
  act[h+4]=bell((u-x)/(r*2.3),(v-y+8)/23)*gate;
  act[h+5]=bell((u-x)/(r*2.4),(v-y-22)/17)*gate;
  act[h+6]=side
 }
 let old='',next=performance.now()+1550+(seed%1700),smileAt=-1e5,praise=0;
 function expression(blink,smile,brow){
  const key=[blink,smile,brow].map(x=>x.toFixed(3)).join();
  if(old===key)return false;
  old=key;uniforms.blink.value=blink;
  for(let i=0;i<pos.count;i++){
   const j=i*3,h=i*7;
   pos.array[j]=rest[j]+act[h]*smile;
   pos.array[j+1]=rest[j+1]+act[h+1]*smile+act[h+3]*brow*(act[h+6]?.78:1)+(.0019*act[h+5]-.0045*act[h+4])*blink;
   pos.array[j+2]=rest[j+2]+act[h+2]*smile+.001*blink*act[h+4]
  }
  pos.needsUpdate=true;geo.computeVertexNormals();return true
 }
 function tick(now){
  if(now-next>280)next=now+2350+Math.random()*3460;
  const blink=now<next||eyesClosed?0:Math.sin(Math.PI*clamp((now-next)/238))**1.45;
  const phase=(now+seed%9000)/1000,smile=Math.max(0,Math.sin(phase*1.13))**4*.28;
  const response=praise*Math.sin(Math.PI*clamp((now-smileAt)/2300));
  return expression(blink,smile+response,Math.sin(phase*1.45)*.33+response*.7)
 }
 return {tick,rest:()=>expression(0,0,0),expression,react(value=1){smileAt=performance.now();praise=value}}
}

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
const complexionCache=new Map();
function samplePortraitComplexion(T,f){
 if(complexionCache.has(f.key))return complexionCache.get(f.key).clone();
 const img=pictures[f.key];
 if(!img)return new T.Color(skinColor(baseIndex(faces.indexOf(f))));
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,256,256);
 const d=g.getImageData(0,0,256,256).data,sum=[0,0,0],sc=256/S;let n=0;
 for(const [cx,cy] of [[f.cheek[0],f.cheek[1]+18],[f.cheek[2],f.cheek[3]+18],[f.axis,f.lip[1]+76]]){
  const ox=Math.round(cx*sc),oy=Math.round(cy*sc);
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const px=clamp(ox+j,0,255),py=clamp(oy+i,0,255),k=4*(py*256+px);
   for(let ch=0;ch<3;ch++)sum[ch]+=d[k+ch];n++;
  }
 }
 c.width=0;
 const col=new T.Color(asHex(sum.map(x=>x/n)));
 complexionCache.set(f.key,col);
 return col.clone();
}
function applySkinShading(mat,cacheKey){
 mat.customProgramCacheKey=()=>cacheKey;
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   vec3 sssNorm=normalize(normal);
   vec3 sssView=normalize(vViewPosition);
   float sssFresnel=pow(1.-clamp(dot(sssNorm,sssView),0.,1.),2.6);
   vec3 sssTint=vec3(.96,.62,.52)*diffuseColor.rgb;
   reflectedLight.directDiffuse+=sssTint*(.065+.085*sssFresnel);
   reflectedLight.directSpecular+=vec3(1.,.93,.88)*sssFresnel*.045*(1.-roughnessFactor);
  `);
 };
}
const headSources=new Map();
let headsReadyCb=null;
export function onHeadsReady(cb){headsReadyCb=cb}
function loadHeads(T){
 if(!T.GLTFLoader)return;
 const loader=new T.GLTFLoader();
 for(const gender of ['female','male']){
  loader.loadAsync('./assets/models/heads/head_'+gender+'.glb').then(({scene})=>{
   let source;
   scene.traverse(o=>{
    if(o.isMesh&&o.geometry.index&&o.geometry.attributes.uv&&!source)source=o;
   });
   if(!source)throw Error('UV haritalı kafa bulunamadı');
   headSources.set(gender,source.geometry);
   source.material.map?.dispose();source.material.dispose();
   if(face&&sculpture&&!current){
    if($('#shop').hidden)sculpture.paint();
    else sculpture.upgradeHead();
   }
   headsReadyCb?.(gender);
  }).catch(err=>console.warn('Portre yüzü kullanılacak',gender,err));
 }
}

// The two bundled scans use different units. Keep their original UVs and add
// an independent makeup channel, shared by the shader, raycaster and cursor.
function fittedHead(T,source,gender,f=face){
 const male=gender==='male',g=source.clone(),src=g.attributes.position;
 const pos=new T.BufferAttribute(new Float32Array(src.count*3),3);
 const coverage=portraitMask(f);
 const uv=[],colors=[],tri=[],scale=male?.052:.99;
 for(let i=0;i<src.count;i++){
  const x=(src.getX(i)+(male?.073:.003))*scale;
  const y=(src.getY(i)-(male?1.665:.035))*scale;
  const neck=clamp((-y-.070)/.064);
  const z=Math.max(src.getZ(i)*scale+(male?-.022:.006),-.175+.112*neck);
  // Smoothly blend the nape & lower jaw into the exact throat cylinder radius (0.050m centred at z=-0.011).
  const rear=clamp((.036-z)/.085);
  const taper=clamp((-y-.098+.048*rear)/(.038+.02*rear));
  const smoothTaper=taper*taper*(3-2*taper);
  const targetR=.0495+.0035*clamp((-y-.112)/.028);
  const distNeck=Math.max(.001,Math.hypot(x,z+.011));
  const fit=1-smoothTaper*(1-targetR/distNeck);
  pos.setXYZ(i,x*fit,y,(z+.011)*fit-.011);
  const [u,v]=makeupUV(x,y,male,f);
  uv.push(u,v);
  const shade=coverage(u,v);
  colors.push(shade,shade,shade);
 }
 // Remove the bust below the collar. The salon provides the neck and outfit.
 const indices=g.index.array;
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];
  if(Math.min(pos.getY(a),pos.getY(b),pos.getY(c))>-.14)tri.push(a,b,c);
 }
 if(!tri.length)throw Error('Geçersiz kafa ölçeği');
 g.setIndex(tri);g.setAttribute('position',pos);
 g.setAttribute('uv1',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 g.computeBoundingBox();g.computeBoundingSphere();g.userData.head=gender;
 return g;
}

const SKIN_ROUGHNESS=.56;

// Realistic 3D head for salon waiting guests using the same GLB scan and PBR skin shading.
function createGuestHead(T,parent,modelIndex,person){
 const f=faces[modelIndex]||faces[0],baseId=baseIndex(modelIndex);
 const features=person?.features||{},gender=person?.gender||'female';
 const toneScale=1+(features.skin||0)*.095;
 const skinBase=samplePortraitComplexion(T,f);
 const skin=skinBase.clone().multiplyScalar(toneScale);
 const root=new T.Group();parent.add(root);
 const head=new T.Group();root.add(head);
 const img=pictures[f.key+(features.hair?'2':'')]||pictures[f.key];
 const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 const source=headSources.get(gender);
 let geometry;
 if(source)try{geometry=fittedHead(T,source,gender,f)}catch{}
 if(!geometry){
  geometry=refinePortrait(T,sculptIdentity(guestSurface(T,f.key),features));
  geometry.setAttribute('uv1',geometry.attributes.uv);
 }
 const isScan=+!!geometry.userData.head;
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:SKIN_ROUGHNESS,metalness:0,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>'maison-guest-head-pbr';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.gScan={value:isScan};
  shader.uniforms.gComplexion={value:skinBase};
  shader.uniforms.gTone={value:toneScale};
  shader.uniforms.gSkin={value:tex};
  shader.vertexShader=`
   #ifndef USE_UV1
   attribute vec2 uv1;
   #endif
   #ifndef USE_COLOR
   attribute vec3 color;
   #endif
   varying vec3 vHeadPos;varying float vFaceAo;varying vec2 vFaceUv;
  `+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vHeadPos=position;vFaceAo=color.r;vFaceUv=uv1;
  `);
  shader.fragmentShader=`
   uniform float gScan;uniform vec3 gComplexion;uniform float gTone;uniform sampler2D gSkin;
   varying vec3 vHeadPos;varying float vFaceAo;varying vec2 vFaceUv;
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 faceTex=texture2D(gSkin,vFaceUv).rgb;
   float faceRad=length((vHeadPos.xy+vec2(0.,.012))/vec2(.092,.122));
   float jawFade=smoothstep(-.116,-.072,vHeadPos.y);
   float scanMask=(1.-smoothstep(.74,1.03,faceRad))*smoothstep(-.018,.042,vHeadPos.z)*jawFade*smoothstep(0.,.88,vFaceAo);
   float fallbackMask=smoothstep(.45,.76,vFaceAo)*smoothstep(-.128,-.086,vHeadPos.y);
   float faceCoverage=mix(fallbackMask,scanMask,gScan);
   diffuseColor.rgb=mix(gComplexion,faceTex,faceCoverage)*gTone*mix(.58*vFaceAo+.42,1.,gScan);
  `).replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   vec3 sssNorm=normalize(normal);
   vec3 sssView=normalize(vViewPosition);
   float sssFresnel=pow(1.-clamp(dot(sssNorm,sssView),0.,1.),2.6);
   reflectedLight.directDiffuse+=vec3(.96,.62,.52)*diffuseColor.rgb*(.065+.085*sssFresnel);
   reflectedLight.directSpecular+=vec3(1.,.93,.88)*sssFresnel*.045*(1.-roughnessFactor);
  `);
 };
 const modelMesh=new T.Mesh(geometry,mat);head.add(modelMesh);
 const skinMat=new T.MeshStandardMaterial({color:skin,roughness:SKIN_ROUGHNESS,metalness:0});
 applySkinShading(skinMat,'maison-skin-pbr');
 const helperGroup=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
 const helperMesh=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m.isMaterial?m:new T.MeshStandardMaterial({color:m,roughness:.58}));o.position.set(x,y,z);p.add(o);return o};
 const helperOval=(p,x,y,z,a,b,c,m)=>{const o=helperMesh(p,new T.SphereGeometry(1,18,14),m,x,y,z);o.scale.set(a,b,c);return o};
 const hair=salonHair(T,head,baseId,hairPigment(baseId,person),{mesh:helperMesh,group:helperGroup,oval:helperOval,profile:person,studio:false});
 hair.style(features.hair||0);
 const throat=new T.CylinderGeometry(.0485,.067,.22,36,20,false);
 const neckMesh=new T.Mesh(throat,skinMat);neckMesh.position.set(0,-.142,-.011);neckMesh.rotation.x=-.026;root.add(neckMesh);
 return {root,head,model:modelMesh,hair,tex};
}

function studioPerson(T,scene,person,material){
 const index=baseIndex(faces.indexOf(face)),features=person.features||{},root=new T.Group();
 scene.add(root);
 const toneScale=1+(features.skin||0)*.095;
 const skinBase=sampleComplexion(T);
 const skin=skinBase.clone().multiplyScalar(toneScale);
 material.uniforms.complexion.value.copy(skinBase);
 function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat.isMaterial?mat:new T.MeshStandardMaterial({color:mat,roughness:.61}));
  o.position.set(x,y,z);parent.add(o);return o
 }
 function oval(p,x,y,z,a,b,c,m){const o=mesh(p,new T.SphereGeometry(1,32,24),m,x,y,z);o.scale.set(a,b,c);return o}
 const head=group(root);
 const gender=person.gender||'female',source=headSources.get(gender);
 let geometry;
 if(source)try{geometry=fittedHead(T,source,gender)}
 catch(err){headSources.delete(gender);console.warn('Kafa uyarlanamadı',err)}
 if(!geometry){
  geometry=refinePortrait(T,sculptIdentity(guestSurface(T,face.key),features));
  geometry.setAttribute('uv1',geometry.attributes.uv);
 }
 const model=mesh(head,geometry,material);
 model.castShadow=model.receiveShadow=true;
 const skinMat=new T.MeshStandardMaterial({color:skin,roughness:SKIN_ROUGHNESS,metalness:0});
 applySkinShading(skinMat,'maison-skin-pbr');
 const neckMat=new T.MeshStandardMaterial({color:skin,roughness:SKIN_ROUGHNESS,metalness:0,vertexColors:true});
 applySkinShading(neckMat,'maison-neck-pbr');
 const earGold=new T.MeshStandardMaterial({color:0xd4a764,metalness:.35,roughness:.24});
 const jewels=group(head),clips=group(head);
 if(!geometry.userData.head)for(const s of [-1,1]){
  oval(head,s*.081,-.023,-.002,.012,.029,.014,skinMat);
  const earPath=new T.CatmullRomCurve3([[.079,-.009,.007],[.088,.005,.001],[.094,-.002,-.006],[.094,-.022,-.005],[.088,-.043,.003],[.083,-.042,.01]].map(([x,y,z])=>new T.Vector3(s*x,y,z)));
  mesh(head,new T.TubeGeometry(earPath,38,.0035,9,false),skinMat);
  oval(head,s*.091,-.021,.003,.003,.015,.007,skin.clone().multiplyScalar(.5));
  oval(head,s*.084,-.042,.006,.007,.009,.009,skinMat);
  oval(head,s*.083,-.045,.015,.003,.003,.003,earGold);
 }
 const hair=salonHair(T,head,index,hairPigment(index,person),{mesh,group,oval,profile:person,studio:true});
 const dye=hairCanvas(T,hair.materials,head);
 // Extend the neck smoothly up inside the jaw/head matching the fittedHead collar radius (0.0495-0.053m).
 const throat=new T.CylinderGeometry(.049,.069,.234,80,64,false),p=throat.attributes.position,tones=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=clamp((y+.117)/.234);
  const topInset=clamp((y-.032)/.085);
  const edge=clamp((-y-.055)/.062);
  const tendon=Math.exp(-Math.pow((Math.abs(x)-.012-.028*v)/.01,2))*(1-topInset);
  const taperTop=1-.06*topInset*topInset;
  const xScale=(1-.07*Math.sin(v*Math.PI)+.2*edge*edge)*taperTop;
  const zScale=(1-.05*Math.sin(v*Math.PI)+.018*tendon)*taperTop;
  const zOff=.002*(1-topInset);
  // Keep upper neck albedo identical to head complexion; apply only subtle shading lower down.
  const shade=(1-.05*edge)*(1+.018*tendon)*(.992+.016*sprayDot(i,781));
  tones.push(shade,shade,shade);
  p.setXYZ(i,x*xScale,y,z*zScale+zOff)
 }
 throat.setAttribute('color',new T.Float32BufferAttribute(tones,3));throat.computeVertexNormals();
 const neck=mesh(root,throat,neckMat,0,-.143,-.011);
 neck.rotation.x=-.024;
 neck.castShadow=neck.receiveShadow=true;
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
 return {root,head,model,hair,dress,rig,dye,dispose(){dye.dispose();root.traverse(o=>{o.geometry?.dispose();if(o.material&&o.material!==material)o.material.dispose()});scene.remove(root)}}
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
 strandTexture.anisotropy=8;return strandTexture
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

// Cache a screen-space grid for the current angle. Both picking and the brush
// outline use the triangles and perspective correction used by the renderer.
function projectSurface(T,model,camera){
 const geo=model.geometry,{position,uv1:uv}=geo.attributes,tri=geo.index.array;
 
 const mat=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(model.matrixWorld);
 const w=new T.Vector4(),count=position.count;
 const x=new Float32Array(count),y=new Float32Array(count),z=new Float32Array(count);
 const step=32,width=Math.ceil(S/step),bins=Array.from({length:width*width},()=>[]);
 for(let i=0;i<count;i++){
  w.set(position.getX(i),position.getY(i),position.getZ(i),1).applyMatrix4(mat);
  x[i]=S*.5*(1+w.x/w.w);y[i]=S*.5*(1-w.y/w.w);z[i]=w.w
 }
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2];
  const l=Math.max(0,Math.floor(Math.min(x[a],x[b],x[c])/step));
  const r=Math.min(width-1,Math.floor(Math.max(x[a],x[b],x[c])/step));
  const t=Math.max(0,Math.floor(Math.min(y[a],y[b],y[c])/step));
  const d=Math.min(width-1,Math.floor(Math.max(y[a],y[b],y[c])/step));
  for(let row=t;row<=d;row++)for(let col=l;col<=r;col++)bins[row*width+col].push(i)
 }
 function hit(u,v){
  const cell=bins[Math.floor(v/step)*width+Math.floor(u/step)];
  let nearest=0,tx=0,ty=0;
  if(cell)for(const i of cell){
   const a=tri[i],b=tri[i+1],c=tri[i+2];
   const x1=x[b]-x[a],x2=x[c]-x[a],y1=y[b]-y[a],y2=y[c]-y[a],det=x1*y2-y1*x2;
   if(Math.abs(det)<1e-7)continue;
   const p=((u-x[a])*y2-(v-y[a])*x2)/det,q=((v-y[a])*x1-(u-x[a])*y1)/det;
   if(p< -1e-6||q< -1e-6||p+q>1.000001)continue;
   const A=(1-p-q)/z[a],B=p/z[b],C=q/z[c],recip=A+B+C;
   if(recip<=nearest)continue;
   nearest=recip;
   tx=(uv.getX(a)*A+uv.getX(b)*B+uv.getX(c)*C)/recip;
   ty=(uv.getY(a)*A+uv.getY(b)*B+uv.getY(c)*C)/recip
  }
  return nearest?[Math.round(tx*S),Math.round((1-ty)*S)]:null
 }
 // A second index locates mesh triangles in makeup texture space. The outer
 // seam folds back into the skull and is excluded from the brush outline.
 const charts=Array.from({length:width*width},()=>[]);
 const endpoints=geo.userData.shellEnd||tri.length;
 const U=[],V=[];
 for(let i=0;i<count;i++){U.push(uv.getX(i)*S);V.push((1-uv.getY(i))*S)}
 for(let i=0;i<endpoints;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2];
  if(geo.userData.head&&(position.getZ(a)<-.024||geo.attributes.color.getX(a)<.12))continue;
  const l=Math.floor(Math.min(U[a],U[b],U[c])/step),r=Math.floor(Math.max(U[a],U[b],U[c])/step);
  const t=Math.floor(Math.min(V[a],V[b],V[c])/step),d=Math.floor(Math.max(V[a],V[b],V[c])/step);
  for(let row=t;row<=d;row++)for(let col=l;col<=r;col++)charts[row*width+col]?.push(i)
 }
 function project(u,v){
  const group=charts[Math.floor(v/step)*width+Math.floor(u/step)];
  if(group)for(const i of group){
   const a=tri[i],b=tri[i+1],c=tri[i+2],p=U[b]-U[a],q=V[b]-V[a],r=U[c]-U[a],s=V[c]-V[a],det=p*s-q*r;
   if(Math.abs(det)<1e-6)continue;
   const h=((u-U[a])*s-(v-V[a])*r)/det,k=((v-V[a])*p-(u-U[a])*q)/det;
   if(h<-.0001||k<-.0001||h+k>1.0001)continue;
   const A=(1-h-k)*z[a],B=h*z[b],C=k*z[c],d=A+B+C;
   return [(x[a]*A+x[b]*B+x[c]*C)/d,(y[a]*A+y[b]*B+y[c]*C)/d]
  }
  return [u,v]
 }
 return {hit,project}
}

let sculpture=null,orbitDrag=null,orbitMode=false;
function isTurned(){return !!sculpture&&!!face}
function makeSculpture(){
 const T=window.THREE,canvas=$('#sculpt');
 const {renderer,scene}=shopRoom;
 const camera=new T.PerspectiveCamera(22,1,.016,30),screen=camera.clone();
 const ray=new T.Raycaster(),v=new T.Vector2();
 const rim=new T.DirectionalLight(0xffedd6,1.35);
 rim.position.set(1.1,2,-2);scene.add(rim);
 const fill=new T.DirectionalLight(0xfff5ec,.52);
 fill.position.set(-1.3,.65,2.2);scene.add(fill);
 const focus=new T.Vector3();
 const texture=(source,srgb=true)=>{
  const t=new T.CanvasTexture(source);
  if(srgb)t.colorSpace=T.SRGBColorSpace;
  t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;return t;
 };
 const original=texture(document.createElement('canvas'));
 let baseImage;
 function clean(on){
  if(on&&baseImage!==native){
   baseImage=native;original.image.width=original.image.height=S;
   original.image.getContext('2d').putImageData(native,0,0);original.needsUpdate=true
  }
  actor.dress(on);uniforms.skin.value=on?original:pigment;uniforms.bare.value=+on;
 }
 const pigment=texture(art),guide=texture($('#guide'),false);
 const polish=new T.DataTexture(new Uint8Array(coatings.buffer),S,S,renderer.capabilities.isWebGL2?T.RGFormat:T.LuminanceAlphaFormat);
 polish.magFilter=polish.minFilter=T.LinearFilter;
 polish.needsUpdate=true;
 const uniforms={scan:{value:0},shut:{value:texture(pictures.defneLid)},blink:{value:0},eyes:{value:[new T.Vector3(),new T.Vector3()]},complexion:{value:new T.Color()},bare:{value:0},tone:{value:1},coating:{value:polish},skin:{value:pigment},target:{value:guide},guiding:{value:0}};
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:SKIN_ROUGHNESS,metalness:0,side:T.DoubleSide});
 material.uniforms=uniforms;
 material.customProgramCacheKey=()=>'maison-head-pbr';
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=`
   #ifndef USE_UV1
   attribute vec2 uv1;
   #endif
   #ifndef USE_COLOR
   attribute vec3 color;
   #endif
   varying vec3 vHeadPos;
   varying vec3 vHeadNorm;
   varying float vFaceAo;
   varying vec2 vFaceUv;
  `+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vHeadPos=position;
   vHeadNorm=normal;
   vFaceAo=color.r;
   vFaceUv=uv1;
  `);
  shader.fragmentShader=`
   uniform float scan;uniform sampler2D shut;uniform float blink;uniform vec3 eyes[2];uniform vec3 complexion;
   uniform float bare;uniform float tone;uniform sampler2D coating;uniform sampler2D skin;uniform sampler2D target;uniform float guiding;
   varying vec3 vHeadPos;varying vec3 vHeadNorm;varying float vFaceAo;varying vec2 vFaceUv;
  `+shader.fragmentShader
  .replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 faceTex=texture2D(skin,vFaceUv).rgb;
   if(blink>.001){
    vec3 e=vFaceUv.x<.5?eyes[0]:eyes[1];
    vec2 eye=(vec2(vFaceUv.x,1.-vFaceUv.y)*1254.-e.xy)/e.z;
    float area=1.-smoothstep(.77,1.23,length(eye/vec2(3.4,1.88)));
    float veil=1.-smoothstep(blink*3.6-2.,blink*3.6-1.2,eye.y);
    faceTex=mix(faceTex,texture2D(shut,vFaceUv).rgb,area*veil*smoothstep(0.,.56,blink));
   }
   float faceNoise=fract(52.982*fract(dot(floor(vFaceUv*1254.),vec2(.06711056,.00583715))))-.5;
   faceTex=max(vec3(0.),faceTex+faceNoise*.011);
   // Evaluate in head space so rotating the camera never moves the blend; cover cheeks, temples, forehead & chin smoothly.
   float faceRad=length((vHeadPos.xy+vec2(0.,.012))/vec2(.092,.122));
   float jawFade=smoothstep(-.116,-.072,vHeadPos.y);
   float scanMask=(1.-smoothstep(.74,1.03,faceRad))*smoothstep(-.018,.042,vHeadPos.z)
                  *jawFade*smoothstep(0.,.88,vFaceAo);
   float fallbackMask=smoothstep(.45,.76,vFaceAo)*smoothstep(-.128,-.086,vHeadPos.y);
   float faceCoverage=mix(fallbackMask,scanMask,scan);
   vec3 skinCol=mix(complexion,faceTex,faceCoverage)*tone;
   diffuseColor.rgb=skinCol*mix(.58*vFaceAo+.42,1.,scan);
   vec4 coatLayer=texture2D(coating,vec2(vFaceUv.x,1.-vFaceUv.y));
  `)
  .replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   if(bare<.5&&coatLayer.r>.004){
    roughnessFactor=mix(roughnessFactor,.19,clamp(coatLayer.r*faceCoverage,0.,1.));
   }
  `)
  .replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   vec3 sssNorm=normalize(normal);
   vec3 sssView=normalize(vViewPosition);
   float sssFresnel=pow(1.-clamp(dot(sssNorm,sssView),0.,1.),2.6);
   reflectedLight.directDiffuse+=vec3(.96,.62,.52)*diffuseColor.rgb*(.065+.085*sssFresnel);
   reflectedLight.directSpecular+=vec3(1.,.93,.88)*sssFresnel*.045*(1.-roughnessFactor);
   if(bare<.5&&coatLayer.r>.004){
    vec3 nEye=sssNorm,nBase=normalize(vHeadNorm);
    vec3 keyDir=normalize(vec3(.48,.54,1.)),halfway=normalize(keyDir+vec3(0.,0.,1.));
    float grain=fract(52.982*fract(dot(floor(vFaceUv*1254.),vec2(.06711056,.00583715))));
    float tilt=min(1.,length(nEye-nBase)*5.);
    float hot=pow(max(0.,dot(nEye,halfway)),35.);
    float cold=pow(max(0.,dot(nBase,halfway)),35.);
    float gleam=(hot-cold*.52)*tilt*(.15+grain*.12)*coatLayer.r;
    float twinkle=pow(max(0.,cos(grain*219.+dot(nEye,vec3(38.,-29.,15.)))),22.);
    gleam+=tilt*coatLayer.${renderer.capabilities.isWebGL2?"g":"a"}*twinkle*step(.83,grain)*.48;
    reflectedLight.directSpecular+=vec3(1.,.94,.84)*gleam*faceCoverage;
   }
  `)
  .replace('#include <dithering_fragment>',`
   if(guiding>.5){vec4 h=texture2D(target,vFaceUv);gl_FragColor.rgb=mix(gl_FragColor.rgb,h.rgb,h.a*faceCoverage);}
   #include <dithering_fragment>
  `);
 };
 let parked=false,actor=null,model=null,last='',projection=null,viewKey='',tool=null,toolKey='',rendering=false;
 const distance=.91,eye=new T.Vector3(),rotation=new T.Euler();
 const toolPivot=new T.Group();scene.add(toolPivot);toolPivot.visible=false;
 function projected(){
  const next=last+'/'+viewAngles.yaw+'/'+viewAngles.pitch;
  if(next!==viewKey){projection=projectSurface(T,model,camera);viewKey=next}
  return projection
 }
 function select(f){
  const person=faceProfile(),k=[f.key,person.seed,person.gender,headSources.has(person.gender||'female')].join('-');
  let inScene=false;for(let p=actor?.root;p;p=p.parent)if(p===scene){inScene=true;break}
  if(k===last&&inScene){if(!actor.root.parent.visible)actor.root.parent.visible=true;return}
  if(actor)actor.dispose();
  const socket=shopRoom.seat(faces.indexOf(f),person);
  actor=studioPerson(T,socket,person,material);model=actor.model;last=k;viewKey='';
  uniforms.scan.value=+!!model.geometry.userData.head;
  uniforms.tone.value=1+(person.features?.skin||0)*.095;
  renderer.shadowMap.needsUpdate=true;
  pigment.needsUpdate=true
 }
 function upgradeHead(){
  if(!face)return;
  const person=faceProfile(),k=[face.key,person.seed,person.gender,headSources.has(person.gender||'female')].join('-');
  let socket=actor?.root?.parent;
  let inScene=false;for(let p=socket;p;p=p.parent)if(p===scene){inScene=true;break}
  if(!inScene)socket=shopRoom?.body?.head;
  if(!socket||(k===last&&inScene))return;
  if(actor)actor.dispose();
  actor=studioPerson(T,socket,person,material);model=actor.model;last=k;viewKey='';
  uniforms.scan.value=+!!model.geometry.userData.head;
  uniforms.tone.value=1+(person.features?.skin||0)*.095;
  actor.dress(false,true,false);
  renderer.shadowMap.needsUpdate=true;
  pigment.needsUpdate=true;
 }
 function orient(){
  const pts=landmarks[face.key],mid=(pts[234][0]+pts[454][0])/2;
  const m=.166/(pts[454][0]-pts[234][0]);
  const dx=(S/2-mid)*m,dy=(irises[face.key][0][1]-S/2)*m;
  const yaw=viewAngles.yaw*Math.PI/180,pitch=viewAngles.pitch*Math.PI/180;
  rotation.set(-pitch,-yaw,0,'YXZ');
  eye.set(dx,dy,distance+(model.geometry.userData.head?.024*Math.abs(Math.sin(yaw)):0)).applyEuler(rotation);
  actor.root.getWorldPosition(focus);camera.position.copy(eye).add(focus);camera.rotation.copy(rotation);
  camera.fov=Math.atan(m*S*.5/(distance-.08))*360/Math.PI;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();model.updateWorldMatrix(true,false);
  if(parked){
   toolPivot.position.copy(camera.position).add(new T.Vector3(.079,-.083,-.69).applyQuaternion(camera.quaternion));
   toolPivot.quaternion.copy(camera.quaternion);toolPivot.visible=scale<=1.55
  }
  screen.copy(camera);
  const w=stage.clientWidth,h=stage.clientHeight;
  screen.setViewOffset(S,S,-originX/unit,-originY/unit,w/unit,h/unit);
 }
 function size(w,h){if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)}
 function display(){
  if(!$('#shop').hidden)return;
  if(canvas.parentNode!==stage)stage.insertBefore(canvas,$('#guide'));
  if(!actor||rendering)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const d=Math.min(1.6,devicePixelRatio,1980/w,1600/h);
  size(Math.round(w*d),Math.round(h*d));
  if(station?.render(screen,w,h))return;
  renderer.render(scene,screen);
  if(preview){
   const px=clamp(Math.round((originX+unit*S*splitAt)*canvas.width/w),0,canvas.width);
   if(!px)return;
   renderer.setScissor(0,0,px,canvas.height);renderer.setScissorTest(true);
   try{clean(true);renderer.render(scene,screen)}finally{renderer.setScissorTest(false);clean(false)}
  }
 }
 function paint(dirty=true){
  if(!face||!actor&&!frame)return;
  art.style.visibility='hidden';canvas.hidden=false;$('#guide').style.visibility='hidden';
  if(dirty){pigment.needsUpdate=true;polish.needsUpdate=true}
  select(face);orient();
  const active=$('#guide').classList.contains('visible');
  actor.dress(false,dirty,active);
  if(active)guide.needsUpdate=true;
  uniforms.guiding.value=active&&id!==10?1:0;
  display()
 }
 const reference=document.createElement('canvas'),targetSkin=texture(reference);
 const targetPolish=new T.DataTexture(polish.image.data.slice(),S,S,polish.format);
 targetPolish.magFilter=targetPolish.minFilter=T.LinearFilter;
 function saveReference(){
  reference.width=reference.height=S;
  reference.getContext('2d').drawImage(art,0,0);
  targetSkin.needsUpdate=true;
  targetPolish.image.data.set(polish.image.data);
  targetPolish.needsUpdate=true;
 }
 function renderReference(out,yaw,zoom){
  const view=camera.clone();
  actor.root.getWorldPosition(focus);
  view.position.set(0,0,distance).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(focus);
  view.lookAt(focus);view.zoom=zoom;view.updateProjectionMatrix();
  const skin=uniforms.skin.value,coat=uniforms.coating.value;
  uniforms.skin.value=targetSkin;uniforms.coating.value=targetPolish;
  try{capture(out.width,false,view,out)}
  finally{uniforms.skin.value=skin;uniforms.coating.value=coat;display()}
 }
 function capture(res=S,bare=false,view=camera,out=document.createElement('canvas')){
  if(!actor)return art;
  out.width=out.height=res;
  const before=toolPivot.visible;toolPivot.visible=false;neutral();
  const hint=uniforms.guiding.value;uniforms.guiding.value=0;
  rendering=true;
  try{if(bare)clean(true);size(res,res);renderer.render(scene,view);out.getContext('2d').drawImage(canvas,0,0)}
  finally{if(bare)clean(false);rendering=false;toolPivot.visible=before;uniforms.guiding.value=hint;if(view===camera)display()}
  return out
 }
 let lastTick=0,activeFace=false;
 function neutral(){
  if(actor?.rig.rest()){viewKey='';activeFace=false;return true}
  return false
 }
 function animate(t){
  requestAnimationFrame(animate);
  if(t-lastTick<56||!actor||rendering||document.hidden||!$('#shop').hidden||dialog.open||station?.busy)return;
  lastTick=t;
  if(current||preview||eyesClosed||orbitDrag||sampling||penHover&&!station?.browsing){
   if(activeFace&&neutral())display();
   return
  }
  if(actor.rig.tick(t)){viewKey='';activeFace=true;display()}
 }
 requestAnimationFrame(animate);
 function intersect(x,y){
  v.set(x*2/S-1,1-y*2/S);ray.setFromCamera(v,camera);
  return ray.intersectObject(model,false)[0]
 }
 function rayHit(x,y){
  const h=intersect(x,y);
  if(!h)return null;
  if(model.geometry.userData.head){
   const loc=model.worldToLocal(h.point.clone());
   if(loc.z<-.026||loc.y<-.12||loc.y>.125)return null;
  }
  return [Math.round(h.uv1.x*S),Math.round((1-h.uv1.y)*S)]
 }
 function hit(x,y){if(activeFace&&neutral())display();return model?(model.geometry.userData.head?rayHit(x,y):projected().hit(x,y)):null}
 function project(u,v){return model?projected().project(u,v):[u,v]}
 let prevHair='',lastHair;
 function hairPoint(x,y){
  const cache=[last,viewAngles.yaw,viewAngles.pitch,style,x,y].join('/');
  if(cache!==prevHair){
   const faceContact=intersect(x,y);
   lastHair=actor.dye.pick(ray,faceContact?.distance??Infinity);
   prevHair=cache
  }
  return lastHair
 }
 function wand(x,y,touch){
  if(!actor)return;
  const waiting=(x===undefined||touch)&&station?.mode==='face'&&$('#shop').hidden&&!preview&&!dialog.open&&!pan&&!orbitMode&&!sampling&&!touch;
  parked=false;
  if((!waiting&&x===undefined)||!save.wand||touch||accessory()||preview){
   if(toolPivot.visible){toolPivot.visible=false;display()}
   return
  }
  const tip=tipParams(),hex=config().hex||products[id].colors[config().color].hex;
  const next=[id,hex,tip.point,tip.width,tip.angle,erase,blend,config().mode].join('/');
  if(toolKey!==next){
   if(tool){
    toolPivot.remove(tool);tool.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
   }
   tool=makeApplicator(T,id,{...tip,hex,mode:config().mode,erase,blend});
   if(!save.mode)gripHand(T,tool,id);toolPivot.add(tool);toolKey=next
  }
  const contact=waiting?null:id===10?hairPoint(x,y):intersect(x,y);
  if(waiting){
   parked=true;const offset=new T.Vector3(.075,-.086,-.69).applyQuaternion(camera.quaternion);
   toolPivot.position.copy(camera.position).add(offset);toolPivot.quaternion.copy(camera.quaternion);
   tool.rotation.set(-.62,0,.51,'ZXY');tool.scale.setScalar(.93);toolPivot.visible=scale<=1.55;
   display();return
  }
  if(!contact){if(toolPivot.visible){toolPivot.visible=false;display()}return}
  toolPivot.visible=true;
  const loc=contact.point;
  toolPivot.position.copy(loc).addScaledVector(ray.ray.direction,current?-.0016:-.006);
  toolPivot.quaternion.copy(camera.quaternion);
  const recent=current?.points;
  const dx=recent?.length>1?recent.at(-1)[0]-recent.at(-2)[0]:0;
  const bend=clamp(dx*.007,-.17,.17);
  const load=current?(current.force?.at(-1)??82)*.01:0;
  tool.rotation.set(-.72-.13*load,0,(x>S*.76?-.67:.67)+bend,'ZXY');
  const radius=clamp(config().size/products[id].size,.48,1.35);
  const flex=[1,2,3,4,10,12,16].includes(id)||blend;
  const width=radius*(1+load*(flex?.14:.02));
  tool.scale.set(width,1-load*(flex?.08:.025),width);
  display()
 }
 return {paint,hit,rayHit,hairPoint,project,canvas,select,upgradeHead,wand,capture,saveReference,renderReference,display,neutral,
  get hair(){return actor?.hair},get model(){return model},get rig(){return actor?.rig},get screen(){return screen},
  react(){actor?.rig.react()},seat(){
   shopRoom.seat(faces.indexOf(face),faceProfile());orient();viewKey='';
   if(!$('#shop').hidden)return;
   if(canvas.parentNode!==stage)stage.insertBefore(canvas,$('#guide'));
   display()
  },resize(){if(actor&&$('#shop').hidden){orient();display()}}}
}
function turnFace(yaw,pitch,defer=false){
 if(!sculpture||current)return;
 hideCursor();
 if(preview)toggleCompare();
 viewAngles.yaw=Math.round(clamp(yaw,-105,105));
 viewAngles.pitch=Math.round(clamp(pitch,-35,35));
 $('#straight').textContent='3B · '+viewAngles.yaw+'°'+(viewAngles.pitch?' / '+viewAngles.pitch+'°':'');
 $('#turnLeft').disabled=viewAngles.yaw<=-105;$('#turnRight').disabled=viewAngles.yaw>=105;
 active($('#turnMode'),orbitMode);
 if(!defer)sculpture.paint(false);
}
function initSculpture(){
 try{
  $('#shop').hidden=false;
  setShopRoom(makeRoom($('#world')));
  sculpture=makeSculpture();setStation(makeStation(window.THREE,shopRoom));loadHeads(window.THREE)
 }
 catch(e){console.warn('WebGL yüz görünümü kullanılamıyor',e);$('#orbit').classList.add('no3d');return}
 $('#turnLeft').onclick=()=>turnFace(viewAngles.yaw-8,viewAngles.pitch);
 $('#turnRight').onclick=()=>turnFace(viewAngles.yaw+8,viewAngles.pitch);
 $('#straight').onclick=()=>{orbitMode=false;turnFace(0,0);toolsUI()};
 $('#turnMode').onclick=()=>{
  orbitMode=!orbitMode;setPan(false);turnFace(viewAngles.yaw,viewAngles.pitch);toolsUI();
  if(orbitMode)toast('Yüzü sürükle. Boyamak için döndürmeyi kapat.');
 };
 stage.oncontextmenu=e=>e.preventDefault()
}
function visiblePhoto(){
 return isTurned()?sculpture.capture():art;
}

export function setOrbitDrag(v){ orbitDrag = v; }
export function setOrbitMode(v){ orbitMode = v; }

export {
 sculpture, orbitDrag, orbitMode, isTurned,
 sampleComplexion, faceMuscles, faceProfile, startingStyle, actorName,
 skinColor, hairPigment, sculptIdentity, studioPerson, createGuestHead, refinePortrait,
 silk, hairCanvas, projectSurface, makeSculpture, turnFace, initSculpture, visiblePhoto
};
