const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,300))});
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href);await page.waitForSelector('body[data-ready]',{timeout:25000});
 const snap=async name=>page.screenshot({path:path.join(dir,'tools',name+'.jpg'),quality:90});
 const click=s=>page.click(s,{timeout:12500});
 const draw=async arr=>{
  let [x,y,u]=await page.evaluate(()=>[originX,originY+stage.getBoundingClientRect().top,unit]);
  for(let k=0;k<arr.length;k++){
   let [a,b]=await page.evaluate(pt=>onSurface(...pt),arr[k]);await page.mouse.move(x+a*u,y+b*u,{steps:k?8:1});
   if(!k)await page.mouse.down()
  }
  await page.mouse.up()
 };
 await click('#work');await click('#skip');await page.mouse.click(...await page.evaluate(()=>station.project(8)));await page.waitForFunction(()=>station.mode==='face');await click('#lock');await click('#sym');
 await snap('start');
 await page.mouse.move(675,568);await snap('wand');
 await click('#hint');await snap('target');
 
 for(let i of [12,13,14,15,16,17,18,19]){
  await click('#chairTools');await page.waitForFunction(()=>station.browsing);await page.mouse.click(...await page.evaluate(i=>station.project(i),i));await page.waitForFunction(i=>station.mode==='face'&&id===i,i);
  if(i===19)await click('#wear');
  else await draw(({
    12:[[470,543],[544,552]],13:[[432,608],[651,609]],14:[[506,487]],15:[[536,753],[642,744],[663,820],[542,775]],16:[[416,480],[536,456]],17:[[438,493],[544,516]],18:[[426,498]]
  })[i]);
 }
 await snap('detail');await click('#layers');await snap('layers');
 await click('.layer .wipe');await click('#layerReturn');
 await click('#reset');await click('#ok');
 await page.evaluate(()=>{save.booking=[];start()});
 await draw([[535,771],[753,775],[568,785]]);
 const digest=()=>page.evaluate(()=>layers[8].ink.reduce((s,v,i)=>s+(i%4===3?v:0),0));
 const original=await digest();await click('#blend');await draw([[559,774],[715,779]]);
 assert.notEqual(await digest(),original);await click('#undo');assert.equal(await digest(),original);
 await click('.task:nth-child(2)');await draw([[427,592],[496,659],[446,602]]);
 await click('.task:nth-child(3)');await draw([[399,454],[563,465],[407,480]]);
 console.log('Defne',await page.evaluate(()=>progress()));assert.equal(await page.evaluate(()=>earned()),true);await page.waitForTimeout(400);await snap('after');
 await click('#eyes');await click('#in');await click('#in');await page.mouse.move(520,445);await snap('focus');await click('#eyes');await click('#zoom');
 await click('#undo');assert.equal(await page.evaluate(()=>actions.length),2);await click('#redo');
 await click('#compare');await draw([[610,576],[800,620]]);await snap('compare');await click('#compare');
 await click('#finish');await snap('result');
 const download=page.waitForEvent('download',{timeout:5000});await click('#export');assert.ok((await download).suggestedFilename().endsWith('.png'));
 const sheet=page.waitForEvent('download',{timeout:7000});await click('#sheet');assert.ok((await sheet).suggestedFilename().includes('Karşılaştırma'));
 await click('#next');assert.equal(await page.evaluate(()=>save.coins),77);
 await click('#skip');await page.reload();await page.waitForSelector('body[data-ready]');assert.equal(await page.evaluate(()=>face.name),'Selma');
 await click('#practice');await click('#looks');await click('.recipes button:nth-child(4)');await page.waitForTimeout(340);await snap('recipe');
 assert.equal(await page.evaluate(()=>actions[0]?.type),'look');
 await click('#undo');assert.equal(await page.evaluate(()=>actions.length),0);await click('#redo');await click('#eyes');await click('#eyes');await click('#undo');
 await click('#products .product:nth-child(10)');await draw([[542,768],[753,783]]);
 await click('.product:nth-child(11)');await click('.style:nth-child(2)');await draw([[402,139],[578,95]]);
 await click('.product:nth-child(12)');await click('.swatch:nth-child(4)');await snap('style');
 await click('#career');await click('#work');await click('#skip');await click('#gallery');await click('.photos button');await click('#reopen');await click('#ok');
 assert.equal(await page.evaluate(()=>actions.length),3);
 await click('#layers');await click('.layer .wipe');await click('#layerReturn');
 await click('#career');await click('#work');assert.equal(await page.evaluate(()=>face.name),'Selma');
 await click('#wallet');assert.equal(await page.locator('.record').count(),1);
 assert.equal(await page.locator('.record:first-child b').textContent(),'%100');await click('#close');
 await page.evaluate(()=>save.coins=250);await click('#wallet');await click('#buy');
 assert.equal(await page.evaluate(()=>save.coins),50);await click('#close');assert.notEqual(await page.evaluate(()=>art.style.filter),'none');
 await click('#wallet');await click('dialog .style:first-child');await click('#close');
 for(let [width,height] of [[1366,768],[1280,720],[1024,768],[390,844],[375,667]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(180);await snap('view'+width);
  console.log(width, await page.evaluate(()=>['#kit','#brief','body'].map(s=>$(s).scrollHeight-$(s).clientHeight)));
 }
 await click('#photoWish');await click('.task:first-child');await page.waitForFunction(()=>station.mode==='face');await draw([[414,496],[531,499]]);
 console.log('Selma',await page.evaluate(()=>progress()));assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
