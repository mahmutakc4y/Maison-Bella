const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await snap('reception');
 await click('#wishPeek');await snap('clientReference');await click('#acceptGuest');await click('#skip');
 const ref=await p.evaluate(()=>$('#photoWish img').src);assert.ok(ref.length>15000);
 await p.setViewportSize({width:390,height:844});await click('#photoWish');await snap('targetsMobile');await click('.task:nth-child(2)');
 await p.waitForFunction(()=>station.mode==='face');assert.equal(await p.evaluate(()=>id),1);
 await p.setViewportSize({width:1440,height:900});await click('.task:first-child');
 await p.evaluate(()=>{hideGuide();turnFace(-37,11)});
 const at=async(u,v)=>p.evaluate(([u,v])=>{const [x,y]=onSurface(u,v);return [originX+unit*x,stage.getBoundingClientRect().top+originY+unit*y]},[u,v]);
 const pt=await at(652,350);await p.mouse.move(...pt);await p.mouse.down();await p.mouse.move(pt[0]+44,pt[1]+11,{steps:4});await p.mouse.up();
 assert.ok(await p.evaluate(()=>layers[8].ink[(350*S+652)*4+3]>30));await p.mouse.move(20,115);
 await click('#compare');await snap('comparison3d');await click('#compare');await click('#straight');await click('#undo');
 await p.evaluate(()=>{save.round=13;save.booking=[];start();enterRoom()});await snap('futureDay');await click('#work');
 const person=await p.evaluate(()=>faceProfile());assert.ok(person.seed);
 await click('#photoWish');await snap('futureReference');await click('#returnLook');
 await p.mouse.click(...await p.evaluate(()=>station.project(10)));await p.waitForFunction(()=>station.mode==='face'&&id===10);await p.evaluate(()=>{config().hex='#ea377e';config().flow=100;config().size=100});
 const coord=await p.evaluate(()=>{for(let v=94;v<252;v+=12)for(let u=461;u<=763;u+=22){const a=sculpture.hairPoint(u,v);if(a&&originY+v*unit>96)return [originX+u*unit,stage.getBoundingClientRect().top+originY+v*unit]}});
 assert.ok(coord);await p.mouse.move(...coord);await p.mouse.down();await p.mouse.move(coord[0]+96,coord[1]+6,{steps:5});await p.mouse.up();
 await p.mouse.move(10,138);await snap('streaks');
 const area=await p.evaluate(()=>layers[10]?.ink.reduce((a,b,i)=>a+Number(i%4===3&&b>20),0));assert.ok(area>1000&&area<160000);
 await click('#undo');assert.ok(await p.evaluate(()=>!layers[10]));await click('#redo');
 await p.reload();await p.waitForSelector('body[data-ready]');await click('#work');
 assert.deepEqual(await p.evaluate(()=>faceProfile()),person);
 assert.equal(await p.evaluate(()=>layers[10]?.ink.reduce((a,b,i)=>a+Number(i%4===3&&b>20),0)),area);
 const results=await p.evaluate(()=>{applyLook(lookSteps());render();return progress()});assert.ok(results.every(n=>n>.92));
 await snap('matching');await click('#finish');await click('#next');await click('#skip');
 assert.equal(await p.evaluate(()=>save.round),14);assert.deepEqual(errors,[]);
 console.log('Preview, touch swatches, angled lipstick, 3D dye, identity, replay, payment OK',area)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
