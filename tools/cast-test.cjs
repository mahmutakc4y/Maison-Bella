// Local smoke test for the atlas, including mask and lid render paths.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
  const page=await browser.newPage();
  const source=['data','geometry','castdata','cast'].map(file=>fs.readFileSync(path.join(root,file+'.js'),'utf8')).join('\n');
  await page.addScriptTag({content:source});
  const atlas='data:image/png;base64,'+fs.readFileSync(path.join(root,'assets','portraits16.png')).toString('base64');
  await page.addScriptTag({content:'const assets={portraits16:'+JSON.stringify(atlas)+'},pictures={};'});
  console.log(await page.evaluate(async()=>{
   const t=performance.now();await loadCast();
   for(const f of faces.slice(6)){
    for(const suffix of ['','2','Lid','Mask','2Mask']){
     const g=pictures[f.key+suffix].getContext('2d');
     const alpha=g.getImageData(0,0,512,512).data;
     let opaque=0;
     for(let i=3;i<alpha.length;i+=4)opaque+=alpha[i]>100;
     if(opaque<1000||(!suffix.endsWith('Mask')&&opaque!==512*512))throw Error(f.key+suffix+' '+opaque)
    }
   }
   return {faces:faces.length,pictures:Object.keys(pictures).length,ms:Math.round(performance.now()-t)}
  }))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
