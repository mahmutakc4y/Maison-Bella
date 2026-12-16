const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await snap('shopV3');
 await click('#work');await click('#skip');await snap('cartV3');
 const at=k=>p.evaluate(k=>station.project(k),k);
 const select=async k=>{const [x,y]=await at(k);console.log('target',k,x,y);await p.mouse.move(x,y);await p.mouse.click(x,y);await p.waitForFunction(k=>station.mode==='face'&&id===k,k,{timeout:7000})};
 await select(8);await snap('readyV3');
 const pt=await p.evaluate(()=>{const [x,y]=onSurface(face.lip[0],face.lip[1]);return [x*unit+originX,stage.getBoundingClientRect().top+originY+y*unit]});
 await p.mouse.move(...pt);await p.waitForTimeout(200);await snap('brushV3');await p.mouse.down();await p.mouse.move(pt[0]-45,pt[1]+7,{steps:3});await p.mouse.up();
 assert.equal(await p.evaluate(()=>actions[0].id),8);
 await click('#undo');
 await p.evaluate(()=>{turnFace(35,0);sculpture.rig.expression(1,.8,.5);sculpture.display()});await snap('sideV3');
 await click('#chairTools');await p.waitForFunction(()=>station.browsing);await select(1);
 await p.setViewportSize({width:390,height:844});await snap('phoneFaceV3');
 await click('#chairTools');await p.waitForFunction(()=>station.browsing);await snap('phoneCartV3');await select(5);await snap('phonePickV3');
 await click('#home');await p.setViewportSize({width:1440,height:900});await click('#work');await select(8);
 await click('#finish');await click('#next');await click('#skip');await snap('nextV3');
 await click('#work');await click('#skip');await snap('castTray');await select(8);await snap('castClose');
 assert.deepEqual(errors,[]);console.log('chair OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
