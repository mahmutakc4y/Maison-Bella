const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await click('#store');
 for(const [tab,keys] of [['tools',['tools','edges','slant','air']],['room',['chair','mirror','walls','floor']],['advanced',['espresso','camera','cabinet','trophy']]]){
  await click('[data-tab="'+tab+'"]');await snap('market-'+tab);
  for(const k of keys){
   await click('[data-preview="'+k+'"]');
   const preview=p.locator('.sr-orbit canvas');
   const before=await preview.screenshot({timeout:5000});
   await click('[data-spin="1"]');const after=await preview.screenshot({timeout:5000});
   assert.ok(!before.equals(after)&&before.length>16000&&after.length>16000,k);
   await click('[data-spin="0"]');await click('#srBack');console.log(k,'OK')
  }
 }
 await click('#close');
 const people=await p.evaluate(async()=>{
  const out=document.createElement('section');out.id='groupPortrait';
  out.style.cssText='position:fixed;inset:0;z-index:9999;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr;gap:18px;background:#291b20;padding:24px';
  const names=[];
  for(const n of [5,9,12,16,21,27,35,47]){
   save.round=n;save.booking=[];save.mode=0;start();
   const el=document.createElement('section');el.style.cssText='background:#fbedde;color:#381f26;border-radius:18px;overflow:hidden;text-align:center';
   const img=new Image();img.src=idealPhoto;await img.decode();img.style.cssText='display:block;width:100%;margin-bottom:8px';
   el.append(img);
   const name=document.createElement('h3');name.style.cssText='font:600 26px Bella;color:#381f26;margin-bottom:2px';name.textContent=actorName();el.append(name);
   const theme=document.createElement('span');theme.style.cssText='font-size:14px;color:#84415a';theme.textContent=job()[1];el.append(theme);
   out.append(el);names.push(actorName())
  }
  document.body.append(out);return names
 });assert.equal(new Set(people).size,8);await snap('eightLooks');assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
