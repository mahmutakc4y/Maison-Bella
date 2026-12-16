const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}});
 await p.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href);await p.waitForSelector('body[data-ready]',{timeout:30000});
 const snap=n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:93}),click=s=>p.click(s,{timeout:6500});
 await click('#practice');
 const check=await p.evaluate(()=>{
  let rays=0,delta=0,inverse=0,front=0;
  for(const [a,b] of [[24,12],[-24,-12],[11,-5],[0,7],[52,-6],[-70,10]]){
   turnFace(a,b);
   for(let x=355;x<=900;x+=68)for(let y=277;y<=900;y+=77){
    const pair=sculpture.hit(x,y),ray=sculpture.rayHit(x,y);
    if(!pair&&!ray)continue;
    if(!pair||!ray)throw Error('ray mismatch');
    const [u,v]=pair,[px,py]=ray;
    const [xx,yy]=sculpture.project(u,v);
    rays++;delta=Math.max(delta,Math.hypot(px-u,py-v));if(Math.abs(a)<30&&u>440&&u<826&&v>360&&v<850){inverse=Math.max(inverse,Math.hypot(xx-x,yy-y));front++}
   }
  }
  return {rays,delta,inverse,front}
 });
 console.log(check);assert.ok(check.delta<=1.5&&check.inverse<2.1&&check.rays>220&&check.front>65);
 await p.evaluate(()=>turnFace(24,8));
 await click('#lens');await click('#sym');await click('#tipPick');await click('[data-point="1"]');await click('#useTip');
 await p.locator('#radius').fill('29');await click('#in');await click('#in');
 const [px,py]=await p.evaluate(()=>{let [u,v]=onSurface(face.lip[0]-60,face.lip[1]);return [originX+unit*u,stage.getBoundingClientRect().top+originY+unit*v]});
 await p.mouse.move(px,py);await p.waitForSelector('#loupe',{state:'visible',timeout:3000});await snap('lens');
 assert.ok(await p.evaluate(()=>$('#twinEdge').getAttribute('d').length>50));
 await p.mouse.down();await p.mouse.move(px+47,py+13,{steps:5});await p.mouse.up();
 await snap('verev');assert.equal(await p.evaluate(()=>actions.length),1);
 assert.ok(await p.evaluate(()=>coatings.some(v=>v>0)));
 await click('#undo');assert.ok(await p.evaluate(()=>coatings.every(v=>v===0)));await click('#sym');await click('#zoom');
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100);
 const cdp=await p.context().newCDPSession(p);
 const fingers=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
 await fingers('touchStart',[[150,325],[230,325]]);
 await fingers('touchMove',[[100,325],[285,325]]);
 await fingers('touchEnd',[]);
 assert.deepEqual(await p.evaluate(()=>[actions.length,scale>1.6]),[0,true]);
 await fingers('touchStart',[[161,308]]);await fingers('touchMove',[[193,336]]);await p.waitForTimeout(120);
 await snap('lensMobile');await fingers('touchEnd',[]);
 assert.equal(await p.evaluate(()=>actions.length),1);
 await p.touchscreen.tap(210,295);
 assert.equal(await p.evaluate(()=>actions.length),2);
 await p.setViewportSize({width:1440,height:900});await click('#straight');await click('#zoom');await click('#detail');
 for(let k of [13,16,18]){
  await click('#products button:nth-child('+(k+1)+')');
  const [x,y]=await p.evaluate(()=>[originX+unit*626,stage.getBoundingClientRect().top+originY+unit*312]);
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+112,y,{steps:7});await p.mouse.up();
  const hash=()=>p.evaluate(k=>layers[k]?.ink.reduce((a,v)=>Math.imul(a^v,16777619),1),k);
  const before=await hash();assert.ok(before);assert.equal(await p.evaluate(()=>actions.at(-1).freeDots),true);
  await click('#undo');assert.equal(await hash(),undefined);await click('#redo');assert.equal(await hash(),before)
 }
 await snap('freestyle');
 await click('#basic');await click('#products button:nth-child(9)');await click('#music');
 const [xx,yy]=await p.evaluate(()=>[originX+unit*606,stage.getBoundingClientRect().top+originY+unit*341]);
 const stylus=(type,x,force)=>cdp.send('Input.dispatchMouseEvent',{type,pointerType:'pen',button:'left',buttons:type==='mouseReleased'?0:1,x,y:yy,force,clickCount:1});
 await stylus('mousePressed',xx,.2);await stylus('mouseMoved',xx+29,.9);await stylus('mouseReleased',xx+29,0);
 const pen=await p.evaluate(()=>actions.at(-1).force);assert.ok(pen[0]<pen.at(-1));
 const digest=()=>p.evaluate(()=>layers[8].ink.reduce((a,v)=>Math.imul(a^v,16777619),1));
 const beforePen=await digest();await click('#undo');await click('#redo');assert.equal(await digest(),beforePen);await click('#music');
 console.log('stylus pressure',pen);assert.deepEqual(errors,[]);console.log('precision OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
