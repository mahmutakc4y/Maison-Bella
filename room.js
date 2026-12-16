// Three.js shop, one unit = one metre. The chair faces the open side of the room.
function makeRoom(host){
 const T=window.THREE, scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,5,-5,.1,80);
 const renderer=new T.WebGLRenderer({canvas:$('#sculpt'),antialias:true,alpha:true,preserveDrawingBuffer:true});
 const canvas=renderer.domElement;canvas.hidden=false;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 host.append(renderer.domElement);
 const hemi=new T.HemisphereLight(0xfff4dd,0xb7a1ad,1.85);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe4c0,2.25);sun.position.set(4,9,5);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:28});
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;scene.add(sun);
 const finishes=salonMaterials(T);
 let room,door,person,actor,angle=.47,tilt=.48,zoom=1,animating=false,guest=-1,actorSeed=-1,token=0;
 const metal=0xb48b5b,dark=0x392b2a,white=0xf6e3ca,oak=0x925c39;
 function group(p,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
 function mesh(p,geo,color,x,y,z){
  const a=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.66,metalness:color===metal?.55:.035}));
  a.position.set(x,y,z);p.add(a);a.castShadow=a.receiveShadow=true;return a
 }
 const box=(p,x,y,z,w,h,d,c)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const rod=(p,x,y,z,r,h,c,b=r)=>mesh(p,new T.CylinderGeometry(r,b,h,24),c,x,y,z);
 function oval(p,x,y,z,w,h,d,c){const a=mesh(p,new T.SphereGeometry(1,22,16),c,x,y,z);a.scale.set(w,h,d);return a}
 function label(p,str,x,y,z,w,h,bg,fg,font='Georgia'){
  const c=document.createElement('canvas');c.width=1024;c.height=Math.round(h/w*1024);
  const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.min(c.height*.7,1550/str.length)+'px '+font;g.fillText(str,512,c.height*.52);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);m.castShadow=false;return m
 }
 function dispose(g){if(!g)return;g.traverse(a=>{a.geometry?.dispose();a.material?.map?.dispose();a.material?.dispose()});g.removeFromParent()}
 function resize(){
  if(!host.clientWidth)return;
  const w=host.clientWidth,h=host.clientHeight,a=w/h,y=Math.max(5.08,5.9/a)/zoom;
  if(canvas.parentNode!==host)host.append(canvas);
  const ratio=Math.min(1.65,devicePixelRatio,2048/w,1600/h);
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
  canvas.style.filter='';
  tour.resize();camera.zoom=1;Object.assign(camera,{left:-y*a,right:y*a,top:y,bottom:-y});
  camera.position.set(15*Math.sin(angle),1.4+15*Math.tan(tilt),15*Math.cos(angle));camera.lookAt(0,1.4,0);camera.updateProjectionMatrix();draw()
 }
 const tour=createTour(T,host,draw,targetAt,activate);
 const reflect=salonMirror(T,renderer,scene);
 function draw(){
  if(!room?.userData.inner||canvas.parentNode!==host)return;
  renderer.shadowMap.autoUpdate=true;
  const view=animating&&closingIn?approachCamera:tour.enabled?tour.camera:camera;
  room.userData.inner.visible=tour.enabled;
  if(!animating&&person?.visible&&save.inChair)actor.glance(view.position);
  reflect(view,room.userData.mirror,tour.enabled&&save.shop.mirror);
  renderer.render(scene,view);
  if(tour.enabled){
   const center=targetAt({clientX:host.clientWidth/2,clientY:host.clientHeight/2});
   const help='WASD ile yürü · Sürükleyerek bak'+(center?' · F — '+interactionName(center):'');
   if($('#tourHelp').textContent!==help)$('#tourHelp').textContent=help;
   $('#cross').classList.toggle('found',!!center)
  }
 }
 const glow=()=>new T.MeshBasicMaterial({color:0xfff1c8});
 function build(){
  if(room?.userData.mirror)reflect(camera,room.userData.mirror,false);
  dispose(room);room=group(scene);
  const fixed=save.shop.floor,refit=save.shop.walls,pro=save.shop.chair,vanity=save.shop.mirror;
  let seed=52;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const plaster=refit?0xe5b4a5:0xb3a18b,trim=refit?0x633438:0x524941;
  box(room,0,-.22,0,9.2,.39,6.2,dark);
  const boards=mesh(room,new T.PlaneGeometry(9.16,6.16),finishes.boards(fixed),0,.002,0);
  boards.rotation.x=-Math.PI/2;
  box(room,0,1.78,-3.04,9.18,3.56,.17,finishes.wall(refit));
  box(room,-4.53,1.78,-1.55,.16,3.56,3.1,plaster);box(room,-4.53,1.78,2.25,.16,3.56,1.5,plaster);
  box(room,-4.53,3,.75,.16,1.12,1.56,plaster);
  box(room,0,.43,-2.939,9,.86,.06,trim);box(room,0,.88,-2.89,9,.065,.08,metal);
  for(let x=-4.4;x<4.5;x+=.48)box(room,x,.43,-2.9,.035,.82,.06,refit?metal:dark);
  box(room,0,3.54,-3,9.24,.14,.22,trim);box(room,-4.52,3.54,0,.21,.14,6.1,trim);
  room.userData.panes=[];
  for(let x of [-3.18,3.28]){
   box(room,x,2,-2.904,1.48,2,.09,dark);
   room.userData.panes.push(box(room,x,2,-2.845,1.33,1.84,.03,finishes.street(x,displayHour())));
   box(room,x,2,-2.78,.05,1.9,.05,oak);box(room,x,2.23,-2.78,1.42,.05,.05,oak);box(room,x,1,-2.77,1.64,.085,.35,white);
  }
  label(room,save.sign||'Maison Bella',0,3.14,-2.91,3.55,.55,refit?'#582937':'#493932','#ffe0ad').userData.use='sign';
  for(let z of [-.04,1.54])box(room,-4.48,1.24,z,.22,2.48,.1,dark);
  box(room,-4.48,2.48,.75,.22,.11,1.68,dark);
  door=group(room,-4.49,0,0);
  box(door,1.48/2,1.22,0,1.48,2.42,.09,refit?0x7a4148:0x375552);
  box(door,.74,1.55,.06,1.22,1.4,.064,0x9eafb0);
  box(door,.74,1.55,-.06,1.22,1.4,.064,0x9eafb0);
  oval(door,1.32,1,.135,.058,.058,.058,metal);oval(door,1.32,1,-.135,.058,.058,.058,metal);
  label(door,'AÇIK',.74,1.54,-.12,.73,.28,'#673442','#ffe9c5').rotation.y=Math.PI;
  door.rotation.y=-Math.PI/2;
  box(room,-5,.001,.75,1,.04,1.63,0x564e49);
  box(room,-3.66,.018,.75,1.38,.028,1.58,refit?0x803b43:0x524231);
  for(let section of [[-1.51,2.91],[2.234,1.431]]){
   box(room,-4.431,.415,section[0],.059,.83,section[1],trim);
   box(room,-4.397,.875,section[0],.079,.061,section[1],metal);
  }
  for(let k=0;k<2;k++){
   const frame=group(room,-4.423,2.13,-.79-1.201*k);frame.rotation.y=Math.PI/2;
   frame.rotation.z=refit?0:(k?-.045:.09);
   box(frame,0,0,0,.957,1.341,.083,refit?metal:dark);
   box(frame,0,0,.043,.856,1.242,.022,white);
   const print=new T.Texture(pictures[faces[k===0?1:2].key+'2']);print.needsUpdate=true;print.colorSpace=T.SRGBColorSpace;
   mesh(frame,new T.PlaneGeometry(.773,.843),new T.MeshBasicMaterial({map:print}),0,.138,.058);
   label(frame,k?'COIFFURE':'BEAUTÉ',0,-.446,.061,.794,.224,'#ffe3c3','#582937')
  }
  const clock=group(room,-4.423,2.291,2.243);clock.rotation.y=Math.PI/2;
  for(let n=0;n<2;n++)rod(clock,0,0,.052*n,.416-.052*n,.069,n?white:metal).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){
   const tick=group(clock);tick.rotation.z=i*Math.PI/6;
   box(tick,0,.319,.093,.016,.046,.012,dark);
  }
  const hour=group(clock);hour.rotation.z=Math.PI/2;
  box(hour,0,.098,.097,.025,.218,.017,dark);box(clock,0,.14,.099,.016,.289,.018,dark);
  oval(clock,0,0,.119,.037,.037,.016,metal);
  room.userData.hour=hour;clock.userData.use='plan';
  const seat=pro?0x993c4b:0x4e5e55;
  box(room,0,.47,-2.42,3.52,.93,.76,vanity?0xead1b2:0x674537);
  box(room,0,.96,-2.39,3.72,.1,.89,vanity?white:oak);
  for(const x of [-1.14,0,1.14])for(let j=0;j<2;j++){
   box(room,x,.27+j*.42,-2.012,1.08,.36,.04,vanity?0xb97965:0x80533a);
   if(vanity||x!==0||!j)box(room,x,.27+j*.42,-1.963,.33,.035,.08,metal)
  }
  box(room,0,1.935,-2.78,2.61,1.74,.14,vanity?metal:dark);
  const mirror=box(room,0,1.935,-2.696,2.34,1.52,.06,finishes.glass(vanity));mirror.userData.use='room';room.userData.mirror=mirror;
  if(vanity){
   for(let i=0;i<6;i++)for(let x of [-1.22,1.22])oval(room,x,1.32+i*.249,-2.63,.067,.067,.067,glow());
   for(let i=-4;i<5;i++)oval(room,i*.248,2.73,-2.63,.06,.06,.06,glow());
  }
  for(let j=0;j<(save.shop.tools?14:5);j++){
   const x=(j%2?-1:1)*(.78+rand()*.85),h=.13+rand()*.25,z=-2.1-rand()*.45;
   rod(room,x,1.01+h*.5,z,.06,h,[0xffded1,0xb14553,0x495c4a,0xc88c65][j%4]);rod(room,x,1.05+h,z,.045,.08,metal);
  }
  for(let obj of room.children)if(obj.position.z< -1.90&&obj.position.y>0&&obj.position.y<1.35&&Math.abs(obj.position.x)<1.91&&!obj.userData.use&&obj.geometry?.parameters?.width<4)obj.userData.use='tools';
  const chair=group(room,0,0,-.47);
  room.userData.chair=chair;
  rod(chair,0,.07,0,.39,.11,pro?metal:dark,.47);rod(chair,0,.29,0,.094,.38,metal);
  box(chair,0,.496,0,.89,.17,.77,seat);box(chair,0,.889,-.336,.9,.79,.154,seat).rotation.x=-.1;
  for(let x of [-.43,.43]){box(chair,x,.654,0,.048,.25,.044,metal);box(chair,x,.798,0,.103,.092,.66,seat)}
  if(!pro){
   for(let i=0;i<5;i++)box(chair,-.35+i*.115,1.01+i*.026,-.239,.09,.037,.007,0xbda586).rotation.z=.31;
   for(let i=0;i<14;i++){
    const x=.235+rand()*.085,z=.09+rand()*.172;
    oval(chair,x,.58,z,.043,.004,.026,i%2?0x2a2521:0xb78d68)
   }
  }
  else{oval(chair,0,1.33,-.383,.357,.162,.119,seat);rod(chair,0,.2,0,.165,.09,metal);
   for(let i=-1;i<=1;i++)for(let j=0;j<=2;j++)oval(chair,i*.234,1.156-.178*j,-.28+.019*j,.022,.022,.016,metal);
   for(let x of [-.43,.43])box(chair,x,.754,0,.108,.028,.675,metal);
  }
  box(chair,0,.117,.566,.53,.07,.293,dark);
  for(let i=-4;i<=4;i++)box(chair,i*.054,.153,.566,.015,.004,.247,pro?metal:0x716560);
  box(chair,0,.104,.36,.061,.062,.194,metal);
  const desk=group(room,3.02,0,1.75);
  box(desk,0,.53,0,2.13,1.06,.89,refit?0xa45b57:0x77503c);
  box(desk,0,1.09,0,2.22,.11,.99,refit?white:dark);
  label(desk,save.sign||'BELLA',0,.63,.455,1.5,.4,'#513236','#ffe4be');
  box(desk,-.49,1.21,0,.5,.12,.37,dark);box(desk,-.49,1.405,0,.49,.32,.06,0x303338).rotation.x=.28;
  rod(desk,.54,1.2,.06,.106,.12,metal);oval(desk,.54,1.302,.06,.14,.09,.14,metal);
  label(desk,'KASA',-.49,1.405,.037,.365,.147,'#333646','#eac88a').rotation.x=.28;
  for(let k=0;k<4;k++)box(desk,-.631+k*.095,1.279,.119,.068,.034,.08,k===3?metal:0x725952);
  for(let k=0;k<3;k++)box(desk,.04,1.15+.021*k,.161,.361,.022,.251,k%2?white:0xac6151).rotation.y=.08-k*.12;
  door.userData.use=chair.userData.use='work';desk.userData.use='till';
  const sofa=group(room,3.67,0,-.71);sofa.rotation.y=-1.26;
  box(sofa,0,.316,0,2.1,.54,.84,seat);box(sofa,0,.797,-.366,2.13,.65,.17,seat);
  for(let x of [-.98,.98])box(sofa,x,.56,0,.2,.47,.84,seat);
  for(let x of [-.47,.47])box(sofa,x,.626,0,.858,.105,.663,pro?0xcf8b7d:0x788478);
  sofa.userData.use='room';
  if(pro)for(let x of [-.71,.71]){
   const pillow=group(sofa,x,.885,-.015);pillow.rotation.set(-.18,0,x*.28);
   oval(pillow,0,0,0,.241,.216,.091,0xe1ab66);oval(pillow,0,0,.091,.023,.023,.012,dark)
  }
  for(let x of [-3.5,2.23]){
   const z=-2.13;
   rod(room,x,.27,z,.32,.54,0xc07b55,.21);
   for(let i=0;i<15;i++){
    let t=i*2.4;const a=group(room,x,.5,z);a.rotation.y=t;
    oval(a,.13,.36,0,.1,.32+rand()*.32,.045,[0x54743c,0x435c3a,0x416548][i%3]).rotation.z=-rand()*.89;
   }
  }
  if(fixed){box(room,0,.018,.04,3.71,.02,2.76,0xe4b980);mesh(room,new T.PlaneGeometry(3.63,2.68),finishes.carpet(),0,.032,.04).rotation.x=-Math.PI/2}
  if(save.shop.tools){
   box(room,-1.27,.54,-.48,.56,.82,.54,0x303237).userData.use='tools';
   for(let y of [.23,.63,.97])box(room,-1.27,y,-.48,.612,.067,.593,metal);
   for(let i=0;i<5;i++)rod(room,-1.45+i*.086,1.139,-.49,.029,.29,dark)
  }
  if(save.shop.edges){
   const contour=group(room,-.46,1.015,-2.19);
   rod(contour,0,.094,0,.084,.182,metal);
   for(let j=0;j<6;j++){
    const pencil=group(contour,0,.05,0);
    pencil.rotation.z=(j-2.5)*.153;pencil.rotation.x=(j%2?1:-1)*.24;
    rod(pencil,0,.174,0,.016,.306,[0x9b3042,0x3d2b25,0xd3877a][j%3]);
    rod(pencil,0,.334,0,.002,.046,dark,.016)
   }
  }
  if(save.shop.slant){
   const kit=group(room,.498,1.01,-2.284);
   box(kit,0,.03,0,.36,.053,.2,metal);
   for(let j=-1;j<=1;j++){
    const brush=group(kit,j*.103,.045,0);
    rod(brush,0,.114,0,.018,.238,0x4d282a);
    box(brush,0,.269,0,.059,.067,.028,metal);
    box(brush,0,.31,0,.068,.046,.026,0x4d282a).rotation.z=.32
   }
  }
  if(save.shop.air){
   const pump=group(room,1.525,0,-.68);
   rod(pump,0,.067,0,.29,.09,dark);
   rod(pump,0,.503,0,.034,.894,metal);
   box(pump,0,.83,0,.512,.34,.41,0xffebcf);
   box(pump,0,.841,.209,.433,.263,.024,0x3d3c44);
   for(let i=-1;i<=1;i++)oval(pump,i*.13,.841,.232,.05,.05,.015,i===1?0x8eb688:metal);
   rod(pump,0,1.086,0,.052,.172,dark);
   rod(pump,0,1.17,0,.044,.412,metal,.008).rotation.z=-Math.PI*.5;
   rod(pump,-.048,1.26,0,.063,.103,0x69293b,.023);
   const hose=new T.CatmullRomCurve3([[.2,1.17,0],[.365,.9,.07],[.37,.331,.145],[.06,.27,.36],[-.14,.45,.33],[-.14,.75,.214]].map(a=>new T.Vector3(...a)));
   mesh(pump,new T.TubeGeometry(hose,30,.022,8,false),dark,0,0,0)
  }
  room.userData.sconces=[];
  for(let x of [-1.81,1.81]){
   const fixture=group(room,x,2.44,-2.91);
   box(fixture,0,0,0,.12,.41,.109,refit?metal:dark);
   box(fixture,0,-.13,.13,.059,.052,.28,metal);
   rod(fixture,0,-.04,.26,.058,.19,metal);
   rod(fixture,0,.093,.26,.117,.235,refit?white:0xdeab77,.207);
   rod(fixture,0,-.022,.26,.21,.024,metal);
   oval(fixture,0,-.032,.26,.098,.079,.098,glow());
   const lamp=new T.PointLight(0xffbb73,1,3.1,1.3);lamp.position.set(0,-.18,.44);
   fixture.add(lamp);room.userData.sconces.push(lamp)
  }
  room.userData.inner=interior(T,room,{group,box,rod,oval,mesh,label,finishes,metal,dark,white,oak,glow},refit);
  furnishPrestige(T,room,{box,rod,group,label,metal,dark,white,oval});
  tour.fix();lightHour();resize()
 }
 function lightHour(){
  const t=displayHour();
  room.userData.hour.rotation.z=Math.PI/2-t*Math.PI/3;
  hemi.color.setHex([0xfff4dd,0xfff9eb,0xfff8e9,0xffdcc9,0xd1cbe4][t]);
  hemi.groundColor.setHex([0xb7a1ad,0xbda6ae,0xbaa1a8,0xb48386,0x79607b][t]);
  hemi.intensity=[1.85,1.97,2.03,1.91,1.79][t];
  sun.color.setHex([0xffe4c0,0xffebcd,0xffe7c0,0xffbc80,0xffb47a][t]);
  sun.position.set([4,2,-2,-4,-2][t],[9,11,10,7,7][t],[5,4,4,4,5][t]);
  sun.intensity=[2.25,2.31,2.35,2.07,1.18][t];
  for(const s of room.userData.sconces)s.intensity=[.56,.18,.18,1.18,3.9][t];
  for(const pane of room.userData.panes)pane.material=finishes.street(pane.position.x,t)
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
  reflect(camera,room.userData.mirror,false);
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  return actor.head
 }
 const approachCamera=new T.PerspectiveCamera(34,1,.016,100);let closingIn=false;
 function pose(t,entering=true){
  const ease=x=>x*x*(3-2*x);
  door.rotation.y=-Math.PI/2+1.56*(ease(clamp(t/.11))-ease(clamp((t-.27)/.17)));
  actor.move(t,entering);
  if(animating){
   const approach=ease(clamp((t-.02)/.33)),close=ease(clamp((t-.59)/.41));
   const follow=approach*(1-close);
   const target=new T.Vector3(person.position.x*follow*.87,1.4-.33*follow-.05*close,person.position.z*approach);
   const a=angle*(1-approach)+.34*follow+.12*close;
   const tlt=tilt*(1-approach)+.24*follow+.033*close;
   camera.position.set(target.x+15*Math.sin(a),target.y+15*Math.tan(tlt),target.z+15*Math.cos(a));
   camera.lookAt(target);
   const framing=clamp((host.clientWidth/host.clientHeight)/.85,.78,1);
   camera.zoom=1+(1.45*follow+5.1*close)*framing;camera.updateProjectionMatrix();
   // Match the walk-in framing with a dolly into the live working camera.
   closingIn=t>.61&&!!station;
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
 function walk(index,incoming,done){
  const seq=++token;if(index!==guest)createGuest(index);
  if(incoming)actor.hairstyle(visitor().features.hair||0);
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?300:5590;
  animating=true;closingIn=false;
  let step=-1,rang=false;
  const frame=now=>{
   if(token!==seq)return;
   const f=clamp((now-start)/duration);
   const t=incoming?f:1-f;
   if(duration>500){
    if(!rang&&(incoming?t>.04:t<.22)){rang=true;doorChime()}
    if(t>.09&&t<.68){
     const n=Math.floor(10*(t-.09)/.59);if(n!==step){step=n;footfall(n)}
    }
   }
   pose(t,incoming);
   if(f<1)requestAnimationFrame(frame);else{animating=false;done()}
  };requestAnimationFrame(frame)
 }
 const hint=$('#overObject'),pick=new T.Raycaster(),ndc=new T.Vector2();
 function targetAt(e){
  if(animating)return;
  ndc.set(e.clientX/host.clientWidth*2-1,1-e.clientY/host.clientHeight*2);
  pick.setFromCamera(ndc,tour.enabled?tour.camera:camera);
  const hits=pick.intersectObject(room);if(station?.rack)pick.intersectObject(station.rack,true,hits);
  if(person?.visible)pick.intersectObject(person,true,hits);
  let object=hits.find(hit=>{
   let p=hit.object;while(p){if(!p.visible)return false;p=p.parent}return true
  })?.object;
  while(object){if(object.userData.use)return object.userData.use;object=object.parent}
 }
 function interactionName(key){
  return ({work:$('#work').textContent,till:'Kasa defteri',plan:'Ajanda',sign:'Tabelayı değiştir',room:'Tadilat',station:'Makyaj sehpası',advanced:'Prestij',tools:'Ekipman'})[key]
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
  host.setPointerCapture(e.pointerId);hint.hidden=true;
  drag=[e.clientX,e.clientY,...(tour.enabled?tour.orientation:[angle,tilt]),false];host.style.cursor='grabbing'
 };
 host.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse')hover(e);return}
  if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5&&!drag[4])return;
  drag[4]=true;
  if(tour.enabled)return tour.look(e.clientX-drag[0],e.clientY-drag[1],drag[2],drag[3]);
  angle=clamp(drag[2]-(e.clientX-drag[0])*.005,-.48,1.2);tilt=clamp(drag[3]+(e.clientY-drag[1])*.004,.18,.92);resize()
 };
 host.onpointerup=e=>{
  if(!drag||drag[4]||animating)return;
  activate(targetAt(e))
 };
 function activate(key){
  if(key==='work'||key==='station')$('#work').click();
  else if(key==='till')tillPanel();
  else if(key==='sign')$('#salonName').click();
  else if(key==='plan')schedulePanel();
  else if(key)storePanel(key)
 };
 host.onlostpointercapture=()=>{drag=null;host.style.cursor='grab'};
 host.onpointerleave=()=>hint.hidden=true;
 host.onwheel=e=>{e.preventDefault();if(animating||tour.enabled)return;hint.hidden=true;zoom=clamp(zoom-e.deltaY*.001,.8,1.8);resize()};
 window.addEventListener('resize',resize);
 build();
 return {scene,renderer,seat,build,walk,resize,get body(){return actor},get room(){return room},makeover(){},show(index,seated){lightHour();if(index!==guest||actorSeed!==visitor().seed)createGuest(index);if(seated&&!save.mode){actor.setLook(art);actor.hairstyle(style)}pose(seated?1:0);resize()},skip(){token++;animating=false},reset(){tour.reset();angle=.47;tilt=.48;zoom=1;resize()}}
}
