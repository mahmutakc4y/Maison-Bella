const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 const initial=await p.evaluate(()=>({count:faces.length,price:payout(0),half:payout(0,50),ids:upgrades.map(u=>u[0])}));
 assert.equal(initial.count,22);assert.equal(initial.price,52);assert.equal(initial.half,15);assert.equal(initial.ids.length,12);
 await p.evaluate(()=>{save.coins=4000;shopRefresh()});await click('#store');
 for(const tab of ['tools','room','advanced']){
  await click('[data-tab="'+tab+'"]');const ids=await p.locator('[data-purchase]').evaluateAll(els=>els.map(e=>e.dataset.purchase));
  assert.equal(ids.length,4);for(const k of ids)await click('[data-purchase="'+k+'"]')
 }
 await click('#close');await snap('luxuryV3');
 assert.deepEqual(await p.evaluate(()=>[save.coins,prestigeIncome(0,100,4),prestigeIncome(0,71,4),dayScore().offer.amount]),[980,43,0,70]);
 await click('#work');await click('#skip');
 const hits=await p.evaluate(()=>Array.from({length:20},(_,i)=>station.project(i)));
 for(let k=0;k<20;k++){
  await p.mouse.move(...hits[k]);
  assert.ok(await p.evaluate(i=>$('#toolPrompt').textContent.includes(products[i].label),k),'tool '+k)
 }
 await p.mouse.move(1,1);
 const moves=await p.evaluate(async()=>{
   let blink=false,smile=false;const f=sculpture.model.geometry.attributes.position;
   const initial=f.array.slice();const end=performance.now()+8500;
   while(performance.now()<end&&!(blink&&smile)){
    await new Promise(r=>requestAnimationFrame(r));
    if(sculpture.model.material.uniforms.blink.value>.01)blink=true;
    if(f.array.some((v,i)=>Math.abs(initial[i]-v)>.00013))smile=true
   }return [blink,smile,shopRoom.body.head===sculpture.model.parent.parent.parent]
 });
 console.log('Blink, muscle motion, same character',moves);assert.deepEqual(moves,[true,true,true]);
 const summary=await p.evaluate(()=>{
  const list=[];save.inChair=true;const board=document.createElement('canvas');board.width=1440;board.height=900;
  const g=board.getContext('2d');g.fillStyle='#25151d';g.fillRect(0,0,1440,900);
  for(let n=0;n<22;n++){
   save.round=n;save.booking=[];start();const before=face.name;
   if(n<15){const x=n%5*286+10,y=Math.floor(n/5)*298+7;g.drawImage(sculpture.capture(272),x,y,272,272)}
   applyLook(lookSteps());render();const score=progress();list.push([before,Math.min(...score)]);
  }
  board.style.cssText="position:fixed;inset:0;z-index:200";document.body.append(board);return list
 });
 console.log(summary);assert.equal(new Set(summary.map(a=>a[0])).size,22);await snap('customersV3');assert.ok(summary.every(a=>a[1]>=.93));assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
