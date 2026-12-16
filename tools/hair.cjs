const { chromium } = require('playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1320,height:885}});
  await page.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);
  await page.waitForSelector('body[data-ready]',{timeout:24000});
  await page.evaluate(()=>{
   const result=document.createElement('canvas');result.width=1320;result.height=990;
   const c=result.getContext('2d');c.imageSmoothingQuality='high';
   for(let i=0;i<6;i++){
    face=faces[i];masks={};jewel=clip=jewels=null;
    for(let k=0;k<2;k++){
     layers={};style=k;setBase();
     layers[10]={ink:new Uint8ClampedArray(S*S*4),finish:new Uint8Array(S*S)};
     const m=mask(10,0),a=layers[10].ink;
     for(let j=0;j<m.length;j++){a[j*4]=201;a[j*4+1]=62;a[j*4+2]=165;a[j*4+3]=m[j]}
     render();c.drawImage(sculpture?sculpture.capture(330):art,((i*2+k)%4)*330,Math.floor(i/2)*330,330,330);
    }
   }
   document.body.replaceChildren(result);document.body.style.cssText="height:auto;overflow:auto";
  });
  await page.screenshot({fullPage:true,path:path.join(__dirname,'hair.jpg'),quality:93})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
