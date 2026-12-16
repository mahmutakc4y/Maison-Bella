const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:780}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,300))});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:20000});
 const snap=n=>p.screenshot({path:'tools/'+n+'.jpg',quality:90}),click=s=>p.click(s,{timeout:6500});
 const active=()=>p.evaluate(()=>document.querySelector('#shop').classList.contains('inside'));
 await click('#salonMusic');assert.ok(await p.evaluate(()=>playing));
 await click('#tour');assert.ok(await active());await snap('inside');
 const hold=async(code,t)=>{await p.keyboard.down(code);await p.waitForTimeout(t);await p.keyboard.up(code);await p.waitForTimeout(120)};
 await hold('w',900);await snap('closeChair');
 await p.mouse.move(207,416);await p.mouse.down();await p.mouse.move(861,385,{steps:4});await p.mouse.up();await snap('reverse');await click('#angle');
 await p.keyboard.press('Escape');assert.equal(await active(),false);
 await p.evaluate(()=>{save.coins=2200;shopRefresh()});
 await click('#store');await click('[data-tab="room"]');for(let k of ['walls','floor','mirror','chair'])await click('[data-purchase="'+k+'"]');await click('#close');
 await p.keyboard.press('v');await snap('reflection');await p.mouse.click(620,272);await p.waitForSelector('[data-purchase="mirror"]',{timeout:3500});await click('#close');
 assert.ok((await p.locator('#tourHelp').textContent()).includes('Müşteriyi al'));await p.keyboard.press('f');await click('#skip');await click('#home');assert.ok(await active());await snap('seated');await click('#salonMusic');assert.equal(await p.evaluate(()=>playing),false);
 await p.setViewportSize({width:375,height:812});await snap('tourMobile');
 await p.locator('[data-move="KeyA"]').hover();await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await snap('sideMobile');await click('#tour');assert.equal(await active(),false);
 assert.deepEqual(errors,[]);console.log('walk, mirror, furniture, portrait and mobile controls OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
