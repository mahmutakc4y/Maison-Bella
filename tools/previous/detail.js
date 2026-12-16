// Detail masks use deterministic pigment placement so an undo or a reload keeps the pattern.
function addDetails(c,id,mode){
 let seed=713;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const f=face;
 if(id===15){
  path(c,f.lips,[3.8,1.2,8][mode],[11,7,28][mode]);
  c.globalCompositeOperation='destination-in';path(c,f.lips,1.8);return;
 }
 if(id===13||id===16){
  const [nx,ny]=f.nose,amount=id===13?[90,207,371][mode]:[3500,280,790][mode];
  for(let k=0;k<amount;k++){
   const side=rand()<.5?-1:1;
   const [ex,ey]=f.eye[+(side>0)];
   const dx=(rand()-.34)*188;
   const x=id===13?nx+(rand()-.5)*458:ex-side*dx;
   const y=id===13?ny-50+(rand()+rand()-1)*82+(Math.abs(x-nx)*.065):ey+(rand()+rand()-1)*68-15;
   const soft=id===13?clamp((233-Math.abs(x-nx))/52):clamp(1.35-Math.hypot((dx-27)/70,(y-ey+14)/49));
   if(soft<.06)continue;
   const r=id===13?1+rand()**2*3.2:mode===0?.44+rand()*.96:1+rand()*2.8;
   c.globalAlpha=(.32+.68*rand())*soft;c.beginPath();
   if(id===16&&mode===1){
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4,l=i%2?r*.36:r*1.6;
     c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);
    }
   }else c.ellipse(x,y,r,r*(.6+rand()*.45),rand()*3,0,Math.PI*2);
   c.fill();
  }
  c.globalAlpha=1;
  if(id===13){const tmp=surface();tmp.drawImage(c.canvas,0,0);c.clearRect(0,0,S,S);c.filter='blur(.86px)';c.drawImage(tmp.canvas,0,0);c.filter='none';tmp.canvas.width=0}
 }
 for(let side=0;side<2;side++){
  const e=f.eye[side],dir=side?1:-1,[x,y]=e,[mx,my]=curve(e,.5);
  const eye='M'+x+' '+y+' C'+e.slice(2,8).join(' ')+' C'+e.slice(8).join(' ')+' '+x+' '+y+'Z';
  if(id===12){
   haze(c,mx,my+70,97,47,dir*-.1);
   haze(c,e[6],e[7]+14,29,22);
  }
  if(id===14){
   const [ix,iy,r,p]=irises[f.key][side];
   c.save();c.clip(new Path2D(eye));
   c.beginPath();c.arc(ix,iy,r-1,0,Math.PI*2);c.arc(ix,iy,p+.5,0,Math.PI*2);c.filter='blur(1px)';c.fill('evenodd');c.restore();
  }
  if(id===17){
   c.filter='blur(.53px)';
   const lower=[x,y,e[10],e[11],e[8],e[9],e[6],e[7]];
   for(let i=0;i<(mode?42:30);i++){
    const t=.08+rand()*.71,[a,b]=curve(lower,t);
    const dy=(6+rand()*10+mode*3)*(1-t*.7),dx=dir*dy*(.8-t*1.4+rand()*.35);
    c.globalAlpha=.45+rand()*.55;
    c.beginPath();c.moveTo(a-1,b+3);c.quadraticCurveTo(a+dx-1,b+5,a+dx,b+5+dy);c.quadraticCurveTo(a+dx+1,b+5,a+1,b+3);c.fill();
   }
   c.filter='none';c.globalAlpha=1;
  }
  if(id===18){
   const pattern=[[[17,6,8],[26,-11,4]],[[35,-13,4],[25,0,6],[12,16,7],[-5,25,5],[-21,32,3]],[[32,4,5],[19,-13,3],[6,12,4],[13,35,5],[-11,44,3],[-28,31,4],[-47,50,3],[-67,39,5],[-36,61,6]]][mode];
   for(const [a,b,r] of pattern){c.beginPath();c.arc(x+dir*a,y+b,r,0,2*Math.PI);c.fill()}
  }
  if([12,13,16].includes(id)){
   c.globalCompositeOperation='destination-out';path(c,eye,1.5);c.globalCompositeOperation='source-over';
  }
 }
}
function drawClip(c,clip){
 const [color,form]=clip,img=pictures.details;
 const w=img.width/4,h=img.height/2;
 const jewel=surface();jewel.drawImage(img,w*3+3,h,w-3,h,0,0,210,210);
 jewel.globalCompositeOperation='source-atop';jewel.globalAlpha=.32;jewel.fillStyle=products[19].colors[color].hex;jewel.fillRect(0,0,210,210);
 for(let side=0;side<2;side++){
  if(form!==2&&side!==form)continue;
  c.save();c.translate(face.axis+(side?1:-1)*(face.key==='maya'?247:238),face.key==='maya'?151:192);
  c.scale(side?-1:1,1);c.rotate(-.27);c.shadowColor='#160711bb';c.shadowOffsetY=7;c.shadowBlur=10;
  c.drawImage(jewel.canvas,0,0,210,210,-105,-105,210,210);c.restore();
 }
 jewel.canvas.width=0;
}
function lens(i,l,mode){
 const x=i%S,y=(i/S)|0,[ix,iy,r,p]=irises[face.key][+(x>face.axis)];
 const a=Math.atan2(y-iy,x-ix),d=Math.hypot(x-ix,y-iy);
 const ray=Math.sin(a*56)*.12+Math.sin(a*129+d*.14)*.16;
 return (.55+l*.0045+ray+Math.sin((d-p)*.23)*.18)*(1-(mode?.64:.36)*clamp((d-r+6)/4));
}

// Free ornament strokes use evenly spaced impressions so touch, mouse and
// replay deposit the same marks. Keep the original masks for assisted strokes.
let stampTravel=0,stampIndex=0;
function placeDetails(a,p,q){
 const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
 const spacing=Math.max(3,a.r*(a.id===18?1.22:.63));
 const dab=(cx,cy)=>{
  const crystal=a.id===18,freckle=a.id===13;
  let seed=(Math.round(cx)*131+Math.round(cy)*53+stampIndex++*371+3709)>>>0;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function dot(x,y,r,flow,hard,angle=0,width=100){
   const d={...a,point:width===100?0:1,r:Math.max(1.12,r),flow:a.flow*flow,hard,angle,width};
   line(d,x,y,x,y);
   if(a.sym)line({...d,angle:-angle},2*face.axis-x,y,2*face.axis-x,y)
  }
  if(crystal){
   const shapes=[[[0,0,8],[10,-17,4]],[[0,0,7],[12,-17,5],[18,-32,4],[-17,12,5],[-35,19,3]],[[0,0,7],[18,-18,4],[33,13,6],[9,34,5],[-16,21,4],[-43,30,3],[-38,-9,6],[-55,-20,3]]];
   const scale=a.r/67,dir=cx>face.axis?1:-1;
   for(const [x,y,r] of shapes[a.mode])dot(cx+x*dir*scale,cy+y*scale,r*scale,1,.82);
   return
  }
  const density=(freckle?[12,25,44]:[192,18,57])[a.mode],amount=Math.max(1,Math.round(density*(a.r/(freckle?100:46))**2));
  for(let k=0;k<amount;k++){
   const t=rand()*Math.PI*2,d=k?Math.sqrt(rand()):0,x=cx+Math.cos(t)*d*a.r,y=cy+Math.sin(t)*d*a.r;
   const fade=(.58+.42*rand())*(1-d**4),r=freckle?1.7+rand()**2*3:a.mode===0?.7+rand():1.5+rand()*2;
   if(!freckle&&a.mode===1){dot(x,y,2*r,fade,.4,0,23);dot(x,y,2*r,fade,.4,90,23)}
   else dot(x,y,r,fade,freckle?.19:.53)
  }
 };
 if(!stampIndex){dab(...p);stampTravel=spacing}
 while(stampTravel<=len&&len){
  dab(p[0]+dx*stampTravel/len,p[1]+dy*stampTravel/len);stampTravel+=spacing
 }
 stampTravel-=len
}
