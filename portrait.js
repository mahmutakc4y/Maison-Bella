// Physical customer in the salon chair. A square camera handles UV picking and exports;
// the screen camera sees the same projection through the actual stage viewport.
let sculpture=null,orbitDrag=null,orbitMode=false;
const viewAngles={yaw:0,pitch:0};
function isTurned(){return !!sculpture&&!!face}
function makeSculpture(){
 const T=window.THREE,canvas=$('#sculpt');
 const {renderer,scene}=shopRoom;
 const camera=new T.PerspectiveCamera(22,1,.016,30),screen=camera.clone();
 const ray=new T.Raycaster(),v=new T.Vector2();
 const rim=new T.DirectionalLight(0xffedd6,1.45);
 rim.position.set(1.1,2,-2);scene.add(rim);
 const focus=new T.Vector3();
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
 const uniforms={shut:{value:texture(pictures.defneLid)},blink:{value:0},eyes:{value:[new T.Vector3(),new T.Vector3()]},complexion:{value:new T.Color()},bare:{value:0},tone:{value:1},coating:{value:polish},skin:{value:pigment},target:{value:guide},guiding:{value:0}};
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:`varying vec3 worldNormal;varying vec3 shape;attribute vec3 color;varying float ao;varying vec2 st;varying vec3 n0;varying vec3 n1;
   void main(){worldNormal=mat3(modelMatrix)*normal;shape=position;ao=color.r;st=uv;n0=normal;n1=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D shut;uniform float blink;uniform vec3 eyes[2];uniform vec3 complexion;
   varying vec3 worldNormal;varying vec3 shape;varying float ao;uniform float bare;uniform float tone;uniform sampler2D coating;uniform sampler2D skin;uniform sampler2D target;uniform float guiding;
   varying vec2 st;varying vec3 n0;varying vec3 n1;
   void main(){
    vec3 color=texture2D(skin,st).rgb;
    if(blink>.001){
     vec3 e=st.x<.5?eyes[0]:eyes[1];
     vec2 eye=(vec2(st.x,1.-st.y)*1254.-e.xy)/e.z;
     float area=1.-smoothstep(.77,1.23,length(eye/vec2(3.4,1.88)));
     float veil=1.-smoothstep(blink*3.6-2.,blink*3.6-1.2,eye.y);
     color=mix(color,texture2D(shut,st).rgb,area*veil*smoothstep(0.,.56,blink));
    }
    float noise=fract(52.982*fract(dot(floor(st*1254.),vec2(.06711056,.00583715))))-.5;
    color+=noise*.024;
    vec3 light=normalize(vec3(.37,.56,1.));
    vec3 normalEye=normalize(n1),nw=normalize(worldNormal);
    float angle=dot(light,nw),fill=dot(normalize(vec3(-.65,.2,1.)),nw);
    color=mix(complexion,color,smoothstep(.48,.77,ao));
    float scatter=clamp(.82+.17*angle+.067*fill,.72,1.09);
    float occlude=1.-.13*smoothstep(.068,.092,shape.y)-.10*smoothstep(.066,.089,abs(shape.x));
    float sheen=pow(max(0.,dot(normalEye,normalize(vec3(.24,.32,1.)))),28.);
    color*=tone*scatter*(.46*ao+.54)*occlude;
    color+=vec3(.044,.037,.033)*sheen+vec3(.032,.014,.006)*pow(1.-abs(normalEye.z),3.);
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
 let parked=false,actor=null,model=null,last='',projection=null,viewKey='',tool=null,toolKey='',rendering=false;
 const distance=.96,eye=new T.Vector3(),rotation=new T.Euler();
 const toolPivot=new T.Group();scene.add(toolPivot);toolPivot.visible=false;
 function projected(){
  const next=last+'/'+viewAngles.yaw+'/'+viewAngles.pitch;
  if(next!==viewKey){projection=projectSurface(T,model,camera);viewKey=next}
  return projection
 }
 function select(f){
  const person=faceProfile(),k=f.key+'-'+person.seed;
  if(k===last){if(!actor.root.parent.visible)actor.root.parent.visible=true;return}
  if(actor)actor.dispose();
  const socket=shopRoom.seat(faces.indexOf(f),person);
  actor=studioPerson(T,socket,person,material);model=actor.model;last=k;viewKey='';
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
 function capture(res=S,bare=false){
  if(!actor)return art;
  const out=document.createElement('canvas');out.width=out.height=res;
  const before=toolPivot.visible;toolPivot.visible=false;neutral();
  const hint=uniforms.guiding.value;uniforms.guiding.value=0;
  rendering=true;
  try{if(bare)clean(true);size(res,res);renderer.render(scene,camera);out.getContext('2d').drawImage(canvas,0,0)}
  finally{if(bare)clean(false);rendering=false;toolPivot.visible=before;uniforms.guiding.value=hint;display()}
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
  return h?[Math.round(h.uv.x*S),Math.round((1-h.uv.y)*S)]:null
 }
 function hit(x,y){if(activeFace&&neutral())display();return model?projected().hit(x,y):null}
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
 return {paint,hit,rayHit,hairPoint,project,canvas,select,wand,capture,display,neutral,
  get model(){return model},get rig(){return actor?.rig},get screen(){return screen},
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
  shopRoom=makeRoom($('#world'));
  sculpture=makeSculpture();station=makeStation(window.THREE,shopRoom)
 }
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
