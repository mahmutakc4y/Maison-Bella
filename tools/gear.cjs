const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:780}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,300))});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:20000});
 const snap=n=>p.screenshot({path:'tools/'+n+'.jpg',quality:90}),click=s=>p.click(s,{timeout:6500});
 await click('#work');await click('#skip');await p.mouse.click(...await p.evaluate(()=>station.project(8)));await p.waitForFunction(()=>station.mode==='face');await click('#tipPick');
 assert.equal(await p.locator('#tipChoices button:disabled').count(),2);
 await click('#close');await click('#home');
 await p.evaluate(()=>{save.coins=1500;shopRefresh()});
 await click('#store');for(const k of ['edges','slant','air','tools'])await click('[data-purchase="'+k+'"]');
 await click('[data-tab="room"]');for(const k of ['chair','mirror','floor','walls'])await click('[data-purchase="'+k+'"]');
 assert.equal(await p.evaluate(()=>save.coins),225);
 await click('#close');await snap('deluxe');await click('#work');await p.mouse.click(...await p.evaluate(()=>station.project(8)));await p.waitForFunction(()=>station.mode==='face');await click('#tipPick');
 await click('[data-point="1"]');await p.locator('#tipAngle').fill('0');await p.locator('#tipWidth').fill('16');await p.locator('#tipHard').fill('96');await snap('tip');await click('#useTip');
 await p.locator('#radius').fill('60');
 const [x,y]=await p.evaluate(()=>{const [x,y]=onSurface(620,306);return [originX+unit*x,stage.getBoundingClientRect().top+originY+unit*y]});
 await p.mouse.click(x,y);
 const ink=()=>p.evaluate(()=>[0,30*S,30].map(i=>layers[8].ink[(306*S+620+i)*4+3]));
 let [center,below,right]=await ink();assert.ok(center&&right&&!below);
 await click('#tipPick');await click('[data-point="2"]');await p.locator('#tipDust').fill('78');await click('#useTip');
 await p.mouse.click(x,y);
 const hash=()=>p.evaluate(()=>layers[8].ink.reduce((n,v)=>Math.imul(n^v,16777619),0));
 const a=await hash();assert.ok((await ink())[1]);
 await click('#undo');assert.notEqual(await hash(),a);await click('#redo');assert.equal(await hash(),a);
 await p.reload();await p.waitForSelector('body[data-ready]');await click('#work');
 assert.deepEqual(await p.evaluate(()=>[tipParams().point,tipParams().dust,Object.keys(save.shop).length]),[2,78,8]);assert.equal(await hash(),a);
 await p.mouse.click(...await p.evaluate(()=>station.project(8)));await p.waitForFunction(()=>station.mode==='face');await p.setViewportSize({width:375,height:812});await click('#tipPick');await snap('tipMobile');
 assert.deepEqual(errors,[]);console.log('8 purchases, slant, spray, replay and mobile OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
