// Physical customer in the salon chair. A square camera handles UV picking and exports;
// the screen camera sees the same projection through the actual stage viewport.
let sculpture=null,orbitDrag=null,orbitMode=false;
const viewAngles={yaw:0,pitch:0};
function isTurned(){return !!sculpture&&!!face}
function makeSculpture(){
 const T=window.THREE,canvas=$('#sculpt');
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true});
 const camera=new T.PerspectiveCamera(22,1,.018,9),screen=camera.clone();
 const scene=new T.Scene(),ray=new T.Raycaster(),v=new T.Vector2();
 const ambient=new T.HemisphereLight(0xfff4eb,0xc6a0a0,1.72);
 const key=new T.DirectionalLight(0xffeadb,2.07),rim=new T.DirectionalLight(0xffd8b2,2.38);
 key.position.set(-2,3,3);rim.position.set(2,1,-3);scene.add(ambient,key,rim);
 const backdrop=document.createElement('canvas');backdrop.width=2048;backdrop.height=1024;
 const g=backdrop.getContext('2d');g.fillStyle='#6c4845';g.fillRect(0,0,2048,1024);
 function backdropImage(){
  g.save();g.filter='blur(17px) brightness(.74)';g.drawImage(pictures.salon,-52,-52,2152,1128);g.restore();
  let seed=175;for(let k=0;k<64;k++){
   const x=(seed=seed*16807%2147483647)%2048,y=(seed=seed*16807%2147483647)%1024;
   const r=8+seed%33;const gradient=g.createRadialGradient(x,y,0,x,y,r);
   gradient.addColorStop(0,'#ffdda531');gradient.addColorStop(.9,'#ffe5ac51');gradient.addColorStop(1,'#ffecb000');
   g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2)
  }
 }
 backdropImage();
 const map=new T.CanvasTexture(backdrop);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=T.MirroredRepeatWrapping;map.repeat.x=4;map.offset.x=-.5;
 const globe=new T.Mesh(new T.SphereGeometry(3.4,64,32),new T.MeshBasicMaterial({map,side:T.BackSide}));
 scene.add(globe);
 const texture=source=>{
  const t=new T.CanvasTexture(source);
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
 const pigment=texture(art),guide=texture($('#guide'));
 const polish=new T.DataTexture(new Uint8Array(coatings.buffer),S,S,renderer.capabilities.isWebGL2?T.RGFormat:T.LuminanceAlphaFormat);
 polish.magFilter=polish.minFilter=T.LinearFilter;
 polish.needsUpdate=true;
 const uniforms={bare:{value:0},tone:{value:1},coating:{value:polish},skin:{value:pigment},target:{value:guide},guiding:{value:0}};
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:`attribute vec3 color;varying float ao;varying vec2 st;varying vec3 n0;varying vec3 n1;
   void main(){ao=color.r;st=uv;n0=normal;n1=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float ao;uniform float bare;uniform float tone;uniform sampler2D coating;uniform sampler2D skin;uniform sampler2D target;uniform float guiding;
   varying vec2 st;varying vec3 n0;varying vec3 n1;
   void main(){
    vec3 color=texture2D(skin,st).rgb;
    vec3 light=normalize(vec3(-.32,.48,1.));
    float delta=dot(light,normalize(n1))-dot(light,normalize(n0));
    color*=clamp(1.+delta*.27,.74,1.14)*tone*(.72*ao+.28);
    vec4 layer=texture2D(coating,vec2(st.x,1.-st.y));
    if(bare<.5&&layer.r>.004){
     vec3 n=normalize(n1),nBase=normalize(n0),halfway=normalize(light+vec3(0.,0.,1.));
     float grain=fract(52.982*fract(dot(floor(st*1254.),vec2(.06711056,.00583715))));
     float tilt=min(1.,length(n-nBase)*5.);
     float hot=pow(max(0.,dot(n,halfway)),35.);
     float cold=pow(max(0.,dot(nBase,halfway)),35.);
     float gleam=(hot-cold*.52)*tilt*(.17+grain*.14)*layer.r;
     float twinkle=pow(max(0.,cos(grain*219.+dot(n,vec3(38.,-29.,15.)))),22.);
     gleam+=tilt*layer.${renderer.capabilities.isWebGL2?"g":"a"}*twinkle*step(.83,grain)*.54;
     color+=vec3(1.,.95,.86)*gleam;
    }
    if(guiding>.5){vec4 h=texture2D(target,st);color=mix(color,h.rgb,h.a);}
    gl_FragColor=vec4(color,1.);
   }`
 });
 let actor=null,model=null,last='',projection=null,viewKey='',tool=null,toolKey='',rendering=false;
 const distance=.96,eye=new T.Vector3(),rotation=new T.Euler();
 const toolPivot=new T.Group();scene.add(toolPivot);toolPivot.visible=false;
 function projected(){
  const next=last+'/'+viewAngles.yaw+'/'+viewAngles.pitch;
  if(next!==viewKey){projection=projectSurface(T,model,camera);viewKey=next}
  return projection
 }
 function select(f){
  const person=faceProfile(),k=f.key+'-'+person.seed;
  if(k===last)return;
  if(actor)actor.dispose();
  actor=studioPerson(T,scene,person,material);model=actor.model;last=k;viewKey='';
  uniforms.tone.value=1+(person.features?.skin||0)*.095;
  pigment.needsUpdate=true
 }
 function orient(){
  const pts=landmarks[face.key],mid=(pts[234][0]+pts[454][0])/2;
  const m=.166/(pts[454][0]-pts[234][0]);
  const dx=(S/2-mid)*m,dy=(irises[face.key][0][1]-S/2)*m;
  const yaw=viewAngles.yaw*Math.PI/180,pitch=viewAngles.pitch*Math.PI/180;
  rotation.set(-pitch,-yaw,0,'YXZ');
  eye.set(dx,dy,distance).applyEuler(rotation);
  camera.position.copy(eye);camera.rotation.copy(rotation);
  camera.fov=Math.atan(m*S*.5/(distance-.08))*360/Math.PI;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();model.updateWorldMatrix(true,false);
  screen.copy(camera);
  const w=stage.clientWidth,h=stage.clientHeight;
  screen.setViewOffset(S,S,-originX/unit,-originY/unit,w/unit,h/unit);
 }
 function size(w,h){if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)}
 function display(){
  if(!actor||rendering)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const d=Math.min(1.6,devicePixelRatio,1980/w,1600/h);
  size(Math.round(w*d),Math.round(h*d));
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
 function capture(res=S,bare=false){
  if(!actor)return art;
  const out=document.createElement('canvas');out.width=out.height=res;
  const before=toolPivot.visible;toolPivot.visible=false;
  const hint=uniforms.guiding.value;uniforms.guiding.value=0;
  rendering=true;
  try{if(bare)clean(true);size(res,res);renderer.render(scene,camera);out.getContext('2d').drawImage(canvas,0,0)}
  finally{if(bare)clean(false);rendering=false;toolPivot.visible=before;uniforms.guiding.value=hint;display()}
  return out
 }
 function intersect(x,y){
  v.set(x*2/S-1,1-y*2/S);ray.setFromCamera(v,camera);
  return ray.intersectObject(model,false)[0]
 }
 function rayHit(x,y){
  const h=intersect(x,y);
  return h?[Math.round(h.uv.x*S),Math.round((1-h.uv.y)*S)]:null
 }
 function hit(x,y){return model?projected().hit(x,y):null}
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
  if(x===undefined||!save.wand||touch||accessory()||preview){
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
   toolPivot.add(tool);toolKey=next
  }
  const contact=id===10?hairPoint(x,y):intersect(x,y);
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
 return {paint,hit,rayHit,hairPoint,project,canvas,select,wand,capture,resize(){if(actor){orient();display()}}}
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
 try{sculpture=makeSculpture()}
 catch(e){console.warn('WebGL yüz görünümü kullanılamıyor',e);$('#orbit').classList.add('no3d');return}
 $('#turnLeft').onclick=()=>turnFace(viewAngles.yaw-8,viewAngles.pitch);
 $('#turnRight').onclick=()=>turnFace(viewAngles.yaw+8,viewAngles.pitch);
 $('#straight').onclick=()=>{orbitMode=false;turnFace(0,0);toolsUI()};
 $('#turnMode').onclick=()=>{
  orbitMode=!orbitMode;pan=false;turnFace(viewAngles.yaw,viewAngles.pitch);toolsUI();
  if(orbitMode)toast('Yüzü sürükle. Boyamak için döndürmeyi kapat.');
 };
 stage.oncontextmenu=e=>e.preventDefault()
}
function visiblePhoto(){
 return isTurned()?sculpture.capture():art;
}
