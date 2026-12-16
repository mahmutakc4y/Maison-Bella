// Offline asset build step. All browser requests are intercepted and fulfilled from this project.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),vision=path.join(root,'node_modules/@mediapipe/tasks-vision');
const portraits=['defne','maya','lara','mina','selin','ada'].flatMap(n=>[n,n+'2']);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage();
  page.on('pageerror',err=>console.error(err.message));
  await page.route('**/*',route=>{
   const p=new URL(route.request().url()).pathname.slice(1);
   if(!p)return route.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
   if(p==='net')return route.fulfill({path:path.join(__dirname,'hair_segmenter.tflite')});
   if(p==='vision_bundle.mjs'||/^wasm\/[\w.]+$/.test(p))return route.fulfill({path:path.join(vision,p),contentType:p.endsWith('.wasm')?'application/wasm':'text/javascript'});
   if(portraits.includes(p))return route.fulfill({path:path.join(root,'assets',p+'.png'),contentType:'image/png'});
   return route.abort()
  });
  await page.goto('http://localhost/');
  await page.evaluate(async()=>{
    const {FilesetResolver,ImageSegmenter}=await import('/vision_bundle.mjs');
    const files=await FilesetResolver.forVisionTasks('/wasm');
    window.engine=await ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:'/net',delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true});
  });
  for(const name of portraits){
   const encoded=await page.evaluate(async name=>{
    const img=new Image();img.src='/'+name;await img.decode();
    const c=document.createElement('canvas');c.width=c.height=512;
    const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,512,512);
    const result=engine.segment(c);
    const values=result.confidenceMasks.at(-1).getAsFloat32Array();
    const data=g.createImageData(512,512);
    for(let i=0;i<values.length;i++)data.data[4*i+3]=Math.round(values[i]*255);
    g.putImageData(data,0,0);result.close();return c.toDataURL().split(',')[1];
   },name);
   fs.writeFileSync(path.join(root,'assets',name+'Mask.png'),Buffer.from(encoded,'base64'));
   console.log(name,encoded.length);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
