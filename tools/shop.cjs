const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:780}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,300))});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:20000});
 const snap=n=>p.screenshot({path:'tools/'+n+'.jpg',quality:90}),click=s=>p.click(s,{timeout:6500});
 await snap('store');assert.ok(await p.locator('#world canvas').count());
 await p.mouse.click(803,577);await p.waitForSelector('.ledger',{timeout:3000});await click('#close');
 await p.mouse.click(731,290);await p.waitForSelector('[data-purchase="mirror"]',{timeout:3000});await click('#close');
 await p.mouse.click(326,371);await p.waitForTimeout(2050);await snap('entry');await p.waitForTimeout(2470);await snap('sit');await p.waitForSelector('#shop',{state:'hidden',timeout:9500});
 await p.mouse.click(...await p.evaluate(()=>station.project(8)));await p.waitForFunction(()=>station.mode==='face');let [x,y]=await p.evaluate(()=>[originX+unit*620,stage.getBoundingClientRect().top+originY+unit*306]);
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+60,y,{steps:6});await p.mouse.up();assert.ok(await p.evaluate(()=>layers[8].ink[(306*S+620)*4+3]>0));
 await snap('forehead');await click('#undo');await click('#sym');await click('#lock');
 const draw=async(a,y,u,v)=>{const [x0,y0,r]=await p.evaluate(()=>[originX,stage.getBoundingClientRect().top+originY,unit]);await p.mouse.move(x0+a*r,y0+y*r);await p.mouse.down();await p.mouse.move(x0+u*r,y0+v*r,{steps:9});await p.mouse.up()};
 await draw(532,776,740,778);await click('.task:nth-child(2)');await draw(426,589,511,664);await click('.task:nth-child(3)');await draw(400,461,559,471);
 await click('#finish');await click('#next');await p.waitForTimeout(360);await snap('leave');await p.waitForTimeout(1850);await snap('exit');await p.waitForSelector('#work',{timeout:8500});console.log(await p.evaluate(()=>save.coins));
 assert.equal(await p.evaluate(()=>save.coins),77);await click('#store');assert.ok(await p.locator('[data-purchase="tools"]').isDisabled());await click('#close');
 await click('#work');await click('#skip');await p.evaluate(()=>{applyLook(lookSteps());render();progress()});await click('#finish');await click('#next');await click('#skip');
 const second=await p.evaluate(()=>save.ledger[0].amount);
 await click('#store');await click('[data-purchase="tools"]');await click('#close');await p.reload();await p.waitForSelector('body[data-ready]');assert.ok(await p.evaluate(()=>save.shop.tools));await click('#funds');
 assert.deepEqual(await p.evaluate(()=>[save.coins,...save.ledger.map(e=>e.amount)]),[77+second-85,-85,second,77]);
 assert.equal(await p.locator('.bill').count(),3);await snap('account');assert.deepEqual(errors,[]);console.log('OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
