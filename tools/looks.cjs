// Regression checks for the mask engine and every booking.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1330,height:840}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href);await page.waitForSelector('body[data-ready]',{timeout:15000});
 await page.evaluate(()=>document.querySelector('#shop').hidden=true);
 for(let round=0;round<22;round++){
 await page.evaluate(round=>{
  save.round=round;save.booking=[];start();
  if(round<6 && typeof setEyes==='function')setEyes(true);
 },round);
 const result=await page.evaluate(require("./sample.cjs"));
 console.log(round,result);
 if(round<6)await page.screenshot({path:path.join(dir,'tools','face'+round+'.jpg'),quality:95,clip:{x:370,y:178,width:548,height:585}});
 if(await page.locator('#eyes').count()&&round<6){
   await page.click('#eyes');await page.screenshot({path:path.join(dir,'tools','open'+round+'.jpg'),quality:95,clip:{x:370,y:178,width:548,height:585}});
 }
 assert.ok(result.every(n=>n>.92));
 const goalScores=await page.evaluate(()=>{if(eyesClosed)setEyes(false);applyLook(lookSteps());render();return progress()});
 assert.ok(goalScores.every(n=>n>.92));
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
