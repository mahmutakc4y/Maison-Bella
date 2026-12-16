const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:780}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,300))});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:20000});
 const snap=n=>p.screenshot({path:'tools/'+n+'.jpg',quality:90}),click=s=>p.click(s,{timeout:6500});
 await p.evaluate(()=>{
  const T=THREE,scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  const size=256;
  renderer.setSize(size,size);
  const out=document.createElement('canvas');out.width=6*size;out.height=3*size;out.id='guests';
  const g=out.getContext('2d');
  const hemi=new T.HemisphereLight(0xfff4dd,0xb7a1ad,1.85);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffe4c0,2.25);sun.position.set(4,9,5);scene.add(sun);
  const camera=new T.OrthographicCamera(-.184,.184,.184,-.184,.05,16);
  function group(p,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
  function mesh(p,geo,color,x,y,z){
   const a=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.66}));
   a.position.set(x,y,z);p.add(a);return a
  }
  const rod=(p,x,y,z,r,h,c,b=r)=>mesh(p,new T.CylinderGeometry(r,b,h,24),c,x,y,z);
  function oval(p,x,y,z,w,h,d,c){const a=mesh(p,new T.SphereGeometry(1,22,16),c,x,y,z);a.scale.set(w,h,d);return a}
  scene.background=new T.Color(0xcaa78e);
  for(let i=0;i<6;i++){
   const actor=createCustomer(T,scene,i,{group,mesh,rod,oval,metal:0xb48b5b});actor.move(1,true);
   for(let j=0;j<3;j++){
    if(j===2)actor.hairstyle(1);
    const a=[.05,1.2,-.54][j];camera.position.set(3*Math.sin(a),1.53,-.465+3*Math.cos(a));camera.lookAt(0,1.405,-.465);
    renderer.render(scene,camera);g.drawImage(renderer.domElement,i*size,j*size)
   }
   scene.remove(actor.root)
  }
  Object.assign(out.style,{position:'fixed',left:0,top:0,zIndex:9999,width:'100vw',height:'50vw'});document.body.append(out);
  renderer.dispose()
 });
 await p.locator('#guests').screenshot({path:'tools/cast.jpg',quality:96});assert.deepEqual(errors,[]);console.log('cast OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
