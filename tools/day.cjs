const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:780}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,300))});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:20000});
 const snap=n=>p.screenshot({path:'tools/'+n+'.jpg',quality:90}),click=s=>p.click(s,{timeout:6500});
 const reload=async()=>{await p.reload();await p.waitForSelector('body[data-ready]')};
 await click('#salonName');await p.fill('#newName','Zümrüt & Gül');await click('#editSign button');
 await click('#calendar');await click('#changeDeal');await click('[data-deal="2"]');
 await click('[data-first="3"]');await snap('diary');
 await click('#close');await reload();
 const order=await p.evaluate(()=>planner().order);
 assert.deepEqual(order,[3,0,1,2]);assert.equal(await p.locator('#salonName').textContent(),'Zümrüt & Gül');
 assert.equal(await p.evaluate(()=>planner().deal),2);
 let total=0;
 for(let i=0;i<4;i++){
  if(i===3)await snap('afternoon');
  await click('#calendar');await click('#appointment');await click('#skip');
  assert.ok(await p.evaluate(idx=>jobNumber()===idx&&face===faces[job()[0]],order[i]));
  if(i===0){
   await click('#home');await click('#calendar');assert.equal(await p.locator('[data-first]').count(),0);assert.equal(await p.locator('#changeDeal').count(),0);await click('#appointment');
  }
  const scores=await p.evaluate(require('./sample.cjs'));
  assert.ok(scores.every(n=>n>.93));
  await click('#finish');
  const pay=await p.evaluate(()=>payout(jobNumber())+(earned()?25:0));
  total+=pay;
  await p.evaluate(()=>{const button=document.querySelector('#next');button.click();button.click()});
  await click('#skip');assert.equal(await p.evaluate(()=>save.round),i+1);
  console.log('appointment',order[i],pay)
 }
 await p.waitForSelector('#openTomorrow',{timeout:5000});await snap('evening');
 await reload();await p.waitForSelector('#openTomorrow');assert.equal(await p.evaluate(()=>save.coins),total+70);
 assert.deepEqual(await p.evaluate(()=>save.ledger.filter(e=>e.type==='service').reverse().map(e=>e.job)),order);
 await click('#openTomorrow');await p.waitForFunction(()=>!save.closing);
 await snap('dayTwo');assert.equal(await p.evaluate(()=>jobNumber()),4);
 await click('#funds');await click('#lastDay');assert.equal(await p.locator('.bill').count(),5);await click('#close');
 await p.setViewportSize({width:375,height:812});await snap('shopMobile');await click('#calendar');await snap('bookMobile');
 await click('#close');await reload();assert.equal(await p.evaluate(()=>save.coins),total+70);
 assert.equal(await p.locator('#openTomorrow').count(),0);
 assert.deepEqual(errors,[]);console.log('day cycle OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
