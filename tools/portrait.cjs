const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await click('#practice');await click('#turnLeft');await click('#turnLeft');await click('#turnLeft');
 assert.equal(await p.evaluate(()=>viewAngles.yaw),-24);await snap('portraitLeft');
 const [x,y,px,py]=await p.evaluate(()=>[originX+unit*617,stage.getBoundingClientRect().top+originY+unit*306,...coords(originX+unit*617,originY+unit*306)]);
 console.log({px,py});assert.ok(Math.abs(px-617)>10);
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+55,y,{steps:5});await p.mouse.up();await p.mouse.move(5,70);
 assert.ok(await p.evaluate(([px,py])=>layers[8].ink[(py*S+px)*4+3]>0,[px,py]));
 await snap('portraitPaint');await click('#straight');await snap('portraitFlat');await click('#undo');
 await p.mouse.move(640,550);await p.mouse.down({button:'right'});await p.mouse.move(850,645,{steps:4});await p.mouse.up({button:'right'});
 assert.equal(await p.evaluate(()=>actions.length),0);assert.equal(await p.evaluate(()=>viewAngles.yaw),50);
 await click('#looks');await click('.recipes button:nth-child(2)');await p.waitForTimeout(370);await snap('portraitRight');
 await click('#eyes');await snap('portraitLid');await click('#compare');assert.equal(await p.isVisible('#sculpt'),true);
 await click('#compare');assert.ok(await p.isVisible('#sculpt'));
 await click('#finish');await snap('portraitResult');await click('#next');
 await click('#gallery');await click('.photos button');await click('#reopen');await click('#ok');
 assert.ok(await p.isVisible('#sculpt'));assert.equal(await p.evaluate(()=>viewAngles.yaw),50);
 for(let i=1;i<6;i++){
  await click('.models button:nth-child('+(i+1)+')');if(i===1)await click('#ok');
  await p.evaluate(i=>turnFace(i%2?24:-24,i%2?-9:9),i);
  await p.screenshot({path:path.join(__dirname,'turn'+i+'.jpg'),quality:95,clip:{x:344,y:97,width:691,height:698}});
 }
 assert.deepEqual(errors,[]);console.log('3D makeup OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
