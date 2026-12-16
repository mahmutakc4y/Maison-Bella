// Rebuild with node tools/cast.cjs. Every browser request is served from disk.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),vision=path.join(root,'node_modules/@mediapipe/tasks-vision');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage();
  await page.route('**/*',route=>{
   const p=new URL(route.request().url()).pathname.slice(1);
   if(!p)return route.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
   if(p==='face_landmarker.task'||p==='hair_segmenter.tflite')return route.fulfill({path:path.join(__dirname,p)});
   if(p==='vision_bundle.mjs'||/^wasm\/[\w.]+$/.test(p))return route.fulfill({path:path.join(vision,p),contentType:p.endsWith('.wasm')?'application/wasm':'text/javascript'});
   if(p==='atlas')return route.fulfill({path:path.join(root,'assets','portraits16.png'),contentType:'image/png'});
   return route.abort()
  });
  await page.goto('http://localhost/');
  const results=await page.evaluate(async()=>{
   const {FilesetResolver,FaceLandmarker,ImageSegmenter}=await import('/vision_bundle.mjs');
   const files=await FilesetResolver.forVisionTasks('/wasm');
   const face=await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'/face_landmarker.task',delegate:'CPU'},runningMode:'IMAGE',numFaces:1});
   const hair=await ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:'/hair_segmenter.tflite',delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true});
   const img=new Image();img.src='/atlas';await img.decode();
   const c=document.createElement('canvas');c.width=c.height=512;
   const g=c.getContext('2d',{willReadFrequently:true}),out=[];
   for(let i=0;i<16;i++){
    const w=img.width/4,sx=Math.round(i%4*w),sy=Math.round(Math.floor(i/4)*w);
    const crop=[sx+2,sy+2,Math.floor(w)-4,Math.floor(w)-4];
    g.imageSmoothingQuality='high';g.drawImage(img,...crop,0,0,512,512);
    const p=face.detect(c).faceLandmarks[0];
    if(p?.length!==478)throw Error('No full mesh at tile '+i);
    const mask=hair.segment(c),values=mask.confidenceMasks.at(-1).getAsFloat32Array(),d=g.createImageData(512,512);
    for(let j=0;j<values.length;j++)d.data[j*4+3]=Math.round(values[j]*255);
    g.putImageData(d,0,0);mask.close();
    const size=Math.round(550/(p[454].x-p[234].x));
    const x=Math.round(627-size*(p[454].x+p[234].x)/2),y=Math.round(500-size*(p[468].y+p[473].y)/2);
    const points=p.map(t=>[x+size*t.x,y+size*t.y,-size*t.z].map(n=>Math.round(n*10)/10));
    out.push({crop,x,y,size,points,mask:c.toDataURL()});
   }
   return out
  });
  for(const [i,{x,y,size,points}] of results.entries())console.log(i,x,y,size,[10,152,13,33,1].map(k=>points[k].join('/')).join(' '));
  fs.writeFileSync(path.join(root,'castdata.js'),'const castData='+JSON.stringify(results)+';\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
