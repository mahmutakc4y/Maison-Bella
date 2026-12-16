// Project-only build step. Extraction happens in an isolated browser, with all requests fulfilled locally.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),vision=path.join(root,'node_modules/@mediapipe/tasks-vision');
const portraits=['defne','maya','lara','mina','selin','ada'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage();
  page.on('pageerror',err=>console.error(err.message));
  await page.route('**/*',route=>{
   const p=new URL(route.request().url()).pathname.slice(1);
   if(!p)return route.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
   if(p==='net')return route.fulfill({path:path.join(__dirname,'face_landmarker.task')});
   if(p==='vision_bundle.mjs'||/^wasm\/[\w.]+$/.test(p))return route.fulfill({path:path.join(vision,p),contentType:p.endsWith('.wasm')?'application/wasm':'text/javascript'});
   if(portraits.includes(p))return route.fulfill({path:path.join(root,'assets',p+'.png'),contentType:'image/png'});
   return route.abort()
  });
  await page.goto('http://localhost/');
  await page.evaluate(async()=>{
   const {FilesetResolver,FaceLandmarker}=await import('/vision_bundle.mjs');
   const files=await FilesetResolver.forVisionTasks('/wasm');
   window.engine=await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'/net',delegate:'CPU'},runningMode:'IMAGE',numFaces:1});
  });
  const geometry={};
  for(const name of portraits){
   geometry[name]=await page.evaluate(async name=>{
    const img=new Image();img.src='/'+name;await img.decode();
    const points=engine.detect(img).faceLandmarks[0];
    return points.map(({x,y,z})=>[x,y,-z].map(c=>Math.round(c*12540)/10))
   },name);
   console.log(name,geometry[name].length,[1,10,152,234,454].map(k=>geometry[name][k].join('/')).join(' '));
  }
  fs.writeFileSync(path.join(root,'geometry.js'),'const landmarks='+JSON.stringify(geometry)+';\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
