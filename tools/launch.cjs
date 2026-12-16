// Launch directly from disk without WebGL or persistent storage.
const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-webgl']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[],network=[];
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get:()=>{throw Error('storage blocked in test')}})});
  const click=s=>p.click(s,{timeout:5000});
  await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:20000});
  assert.ok(await p.isVisible('#saveIssue'));assert.ok(await p.isVisible('.stillSalon'));
  await p.keyboard.press('h');await p.waitForSelector('#helpWork',{timeout:3000});
  await click('#helpAgenda');await click('#close');
  for(const width of [1920,1024,900,768,450,390,375,360,320]){
   await p.setViewportSize({width,height:810});
   assert.ok(await p.evaluate(()=>['.storetop','.storebottom'].every(s=>document.querySelector(s).scrollWidth<=document.querySelector(s).clientWidth+1)),width+'px')
  }
  await p.setViewportSize({width:375,height:812});await click('#shopHelp');await click('#helpWork');
  await p.waitForSelector('#stage',{timeout:5000});
  assert.ok(await p.evaluate(()=>!sym&&!lock&&save.inChair&&!sculpture));
  const [x,y]=await p.evaluate(()=>[originX+unit*627,stage.getBoundingClientRect().top+originY+unit*355]);
  await p.mouse.click(x,y);
  assert.equal(await p.evaluate(()=>actions.length),1);
  await click('#home');await click('#work');assert.equal(await p.evaluate(()=>actions.length),1);
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);console.log('offline file, no GPU, storage warning, help, widths 320–1920 and paint OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
