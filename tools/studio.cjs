const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await click('#store');await snap('catalog');await click('[data-preview="chair"],[data-preview="tools"]');await snap('showpiece');await click('#close');
 await click('#work');await click('#skip');await snap('new3d');await p.mouse.click(...await p.evaluate(()=>station.project(8)));await p.waitForFunction(()=>station.mode==='face');
 await p.mouse.move(675,557);await p.waitForTimeout(200);await snap('hand3d');
 await p.mouse.move(4,45);for(let a of [38,-73,102,-99]){await p.evaluate(a=>turnFace(a,0),a);await snap('side'+a)}
 await click('#straight');await p.setViewportSize({width:390,height:844});await snap('mobileNew');
 await p.setViewportSize({width:1280,height:720});await click('#free');await click('#randomGuest');await snap('randomNew');assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
