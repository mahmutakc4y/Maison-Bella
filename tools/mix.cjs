const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await click('#practice');await click('#turnRight');await click('#turnRight');
 await click('#paletteLab');await click('#sampleFace');
 assert.ok(await p.isVisible('#sampleHint'));
 const [x,y]=await p.evaluate(()=>[originX+unit*655,stage.getBoundingClientRect().top+originY+unit*285]);
 await p.mouse.click(x,y);
 assert.equal(await p.evaluate(()=>actions.length),0);
 await p.locator('#mixture').fill('24');await snap('mixer');
 const result=(await p.locator('#pigmentCode').textContent()).toLowerCase();
 await click('#saveTone');await click('#takeTone');
 assert.equal(await p.evaluate(()=>config().hex),result);
 await p.mouse.click(x,y);
 assert.equal(await p.evaluate(()=>actions[0].hex),result);
 await p.reload();await p.waitForSelector('body[data-ready]');await click('#practice');
 await p.setViewportSize({width:375,height:812});await click('#paletteLab');await snap('mixerMobile');
 await click('#favorites button:first-child');await click('#takeTone');assert.equal(await p.evaluate(()=>config().hex),result);
 await click('#paletteLab');await click('#sampleFace');await p.keyboard.press('Escape');assert.ok(!await p.isVisible('#sampleHint'));
 assert.deepEqual(errors,[]);console.log('color mix OK',result)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
