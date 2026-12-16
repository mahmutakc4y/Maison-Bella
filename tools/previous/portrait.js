// Projected colour texture on a customer-specific 3D surface. Mesh positions
// and brush history use the original camera as their common reference.
let sculpture=null,orbitDrag=null,orbitMode=false;
const viewAngles={yaw:0,pitch:0};
function isTurned(){return !!sculpture&&!!(viewAngles.yaw||viewAngles.pitch)&&!preview}
function faceGeometry(points,T,distance){
 // Estimate a continuous depth field from the measured landmarks. The fitting
 // radius shrinks around lips and lids. Outside the landmarks it falls back to
 // the rounded skull and a recessed plane for the hair and shoulder area.
 const n=150,g=new T.PlaneGeometry(S,S,n,n),p=g.attributes.position,uv=g.attributes.uv;
 const middle=points[168][0],top=points[10][1],jaw=points[152][1],half=(points[454][0]-points[234][0])*.5;
 const depths=new Float32Array(p.count),smoothing=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){
  const x=S*uv.getX(i),y=S*(1-uv.getY(i));
  const dx=(x-middle)/half,dy=(y-(top+jaw)*.5)/((jaw-top)*.61);
  const r2=dx*dx+.7*dy*dy;
  const edge=-214+288*Math.sqrt(Math.max(0,1-r2*.81));
  let z=edge;
  if(r2<2.12){
   let closest=1e8;
   const local=[];
   for(let j=0;j<468;j++){
    const q=points[j],rr=(x-q[0])**2+(y-q[1])**2;
    if(rr>35000)continue;
    closest=Math.min(closest,rr);local.push(rr,q[2])
   }
   if(local.length){
    const range=Math.min(3900,230+closest*.74);
    let sum=0,a=0;
    for(let j=0;j<local.length;j+=2){
     const w=Math.exp((closest-local[j])/(2*range));
     sum+=w;a+=local[j+1]*w
    }
    const f=Math.exp(-closest/8900);
    z=edge*(1-f)+a*f/sum;
   }
  }
  // Ease from the jaw and neck into the salon backdrop.
  z=-145+(z+145)*clamp((2.5-r2)/.94);
  depths[i]=z*.81+43;
  smoothing[i]=clamp((r2-.18)/.56);
 }
 const stride=n+1;
 for(let pass=0;pass<48;pass++){
  const tmp=depths.slice();
  for(let y=1;y<n;y++)for(let x=1;x<n;x++){
   const j=y*stride+x;
   const f=pass<3?1:smoothing[j];
   depths[j]=tmp[j]*(1-f*.56)+(tmp[j+1]+tmp[j-1]+tmp[j-stride]+tmp[j+stride])*.14*f;
  }
 }
 for(let i=0;i<p.count;i++){
  const z=depths[i],k=1-z/distance;
  let x=p.getX(i),y=p.getY(i);
  // The outermost ring is outside the brushable image and covers the camera
  // overscan at an angle. Mirror the texture only at this extreme boundary.
  if(Math.abs(x)>S*.499){x*=1.58;uv.setX(i,x<0?.19:.81)}
  if(Math.abs(y)>S*.499){y*=1.4;uv.setY(i,y<0?.13:.87)}
  p.setXYZ(i,x*k,y*k,z)
 }
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function makeSculpture(){
 const T=window.THREE,canvas=$('#sculpt'),distance=2980;
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,preserveDrawingBuffer:true});
 renderer.setSize(S,S,false);
 const camera=new T.PerspectiveCamera(2*Math.atan(S/(2*distance))*180/Math.PI,1,100,6000);
 camera.position.z=distance;camera.updateMatrixWorld();
 const scene=new T.Scene(),ray=new T.Raycaster(),v=new T.Vector2(),cache=new Map();
 const texture=source=>{
  const t=new T.CanvasTexture(source);
  t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;return t;
 };
 const pigment=texture(art),guide=texture($('#guide'));
 const polish=new T.DataTexture(new Uint8Array(coatings.buffer),S,S,renderer.capabilities.isWebGL2?T.RGFormat:T.LuminanceAlphaFormat);
 polish.magFilter=polish.minFilter=T.LinearFilter;
 polish.needsUpdate=true;
 const uniforms={coating:{value:polish},skin:{value:pigment},target:{value:guide},guiding:{value:0}};
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:`varying vec2 st;varying vec3 n0;varying vec3 n1;
   void main(){st=uv;n0=normal;n1=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D coating;uniform sampler2D skin;uniform sampler2D target;uniform float guiding;
   varying vec2 st;varying vec3 n0;varying vec3 n1;
   void main(){
    vec3 color=texture2D(skin,st).rgb;
    vec3 light=normalize(vec3(-.32,.48,1.));
    float delta=dot(light,normalize(n1))-dot(light,normalize(n0));
    color*=clamp(1.+delta*.34,.82,1.16);
    vec4 layer=texture2D(coating,vec2(st.x,1.-st.y));
    if(layer.r>.004){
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
 let model=null,last=null,projection=null,viewKey='';
 function projected(){
  const next=last+'/'+viewAngles.yaw+'/'+viewAngles.pitch;
  if(next!==viewKey){projection=projectSurface(T,model,camera);viewKey=next}
  return projection
 }
 function select(f){
  if(last===f.key)return;
  if(model)scene.remove(model);
  if(!cache.has(f.key))cache.set(f.key,faceGeometry(landmarks[f.key],T,distance));
  model=new T.Mesh(cache.get(f.key),material);scene.add(model);last=f.key;
  pigment.needsUpdate=true;
 }
 function paint(dirty=true){
  const enabled=isTurned();
  art.style.visibility=enabled?'hidden':'visible';
  canvas.hidden=!enabled;$('#guide').style.visibility=enabled?'hidden':'visible';
  if(dirty){pigment.needsUpdate=true;polish.needsUpdate=true}
  if(!enabled)return;
  select(face);
  model.rotation.set(viewAngles.pitch*Math.PI/180,viewAngles.yaw*Math.PI/180,0,'YXZ');
  const active=$('#guide').classList.contains('visible');
  if(active)guide.needsUpdate=true;
  uniforms.guiding.value=active?1:0;
  camera.zoom=1+Math.abs(viewAngles.pitch)*.0052+Math.abs(viewAngles.yaw)*.0012;
  camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function rayHit(x,y){
  v.set(x*2/S-1,1-y*2/S);
  ray.setFromCamera(v,camera);
  const h=ray.intersectObject(model,false)[0];
  if(!h)return [Math.round(x),Math.round(y)];
  return [Math.round(h.uv.x*S),Math.round((1-h.uv.y)*S)]
 }
 function hit(x,y){return projected().hit(x,y)||rayHit(x,y)}
 return {paint,hit,rayHit,project:(u,v)=>projected().project(u,v),canvas,select};
}
function turnFace(yaw,pitch){
 if(!sculpture||current)return;
 hideCursor();
 if(preview)toggleCompare();
 viewAngles.yaw=Math.round(clamp(yaw,-24,24));
 viewAngles.pitch=Math.round(clamp(pitch,-12,12));
 $('#straight').textContent='3B · '+viewAngles.yaw+'°'+(viewAngles.pitch?' / '+viewAngles.pitch+'°':'');
 $('#turnLeft').disabled=viewAngles.yaw<=-24;$('#turnRight').disabled=viewAngles.yaw>=24;
 active($('#turnMode'),orbitMode);
 sculpture.paint(false);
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
 return isTurned()?sculpture.canvas:art;
}
