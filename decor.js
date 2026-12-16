// Painted finishes and street views for the salon. All artwork is drawn locally.
function salonMaterials(T){
 const cache=new Map();
 function finish(key,w,h,draw,light=false){
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  let seed=473;const r=()=>((seed=seed*16807%2147483647)/2147483647);
  function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
  function fade(top,base){const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,top);f.addColorStop(1,base);rect(0,0,w,h,f)}
  function blob(x,y,a,b,col,tilt=0){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,tilt,0,2*Math.PI);g.fill()}
  function path(pts,col,width=1){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=width;g.stroke()}
  draw({g,r,rect,fade,blob,path,w,h});
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const material=light?new T.MeshBasicMaterial({map:texture}):new T.MeshStandardMaterial({map:texture,roughness:.73});
  cache.set(key,material);return material
 }
 function wall(newPaint){
  return finish('wall'+newPaint,1800,720,({r,rect,fade,blob,path})=>{
   fade(newPaint?'#f2c6b1':'#948a78',newPaint?'#ce8d89':'#d5ba99');
   if(newPaint){
    for(let x=0;x<1800;x+=56){
     rect(x,0,1,720,'#f7d0a8');
     for(let y=0;y<720;y+=100)path([[x+28,y],[x+53,y+50],[x+28,y+100],[x+3,y+50],[x+28,y]],'#fadaaf77',2)
    }
   }else{
    for(let i=0;i<18000;i++)blob(r()*1800,r()*720,1+r()*6,1+r()*4,r()>.5?'#ede2d410':'#3f2b2112');
    for(let [x,y] of [[53,185],[481,61],[1433,229],[1753,470],[192,451],[817,172],[1240,450]]){
     for(let j=0;j<90;j++){
      const px=x+(r()-.5)*85,py=y+(r()-.5)*121;
      blob(px,py,3+r()*12,3+r()*17,'#60473046');
      if(j%8===0)rect(px,py,r()*5,10+r()*74,'#322e181f')
     }
     for(let j=0;j<16;j++){
      const nx=x+34*(r()-.5),ny=y+6+r()*12;
      path([[x,y],[nx,ny]],'#493325ec',1+r()*2);
      if(r()>.72)path([[x,y],[x+16,y+5],[x+28,y+3],[x+41,y+13]],'#493325a9',1.4);
      x=nx;y=ny
     }
    }
    for(let i=0;i<90;i++)rect(r()*1800,0,3+r()*14,r()*114,'#38280e09')
   }
   fade('#30201761','#2d130900')
  })
 }
 function boards(fixed){
  return finish('floor'+fixed,1800,1200,({r,g,rect,blob,path})=>{
   rect(0,0,1800,1200,'#443126');
   const palette=fixed?['#c18554','#d59968','#b87a52','#ce8a55']:['#8b745f','#a5876e','#887765','#98795d'];
   for(let j=0;j<20;j++)for(let x=-((j%3)*140);x<1800;x+=420){
    const y=60*j;g.save();g.beginPath();g.rect(x,y,418.5,58.5);g.clip();
    rect(x,y,420,60,palette[Math.floor(r()*4)]);
    const q=x+r()*420;
    for(let k=0;k<53;k++){
     const a=x+r()*460-110,b=y+r()*60;
     const end=a+r()*310;
     const offset=(b-y-30)*.26;
     g.lineWidth=.3+r()*1.24;g.strokeStyle=k%3?'#2b120c20':'#ffe7c126';g.beginPath();g.moveTo(a,b);
     g.bezierCurveTo(q,b+offset,q+60,b-offset,end,b+r()*2);g.stroke()
    }
    for(let n=1;n<=4;n++)blob(q,y+28,n*5,n*1.2,'#33160522');
    if(!fixed){
     for(let n=0;n<3;n++)blob(x+r()*410,y+r()*55,2,2,'#332721ae');
     for(let n=0;n<4;n++){
      const u=x+r()*320,v=y+r()*60;path([[u,v],[u+r()*110,v+r()*22]],n%2?'#412e2572':'#fbe6be67',r()*3)
     }
    }
    rect(x,y,418,1.2,'#fff3dc70');g.restore()
   }
  })
 }
 function street(side,period){
  return finish('street'+side+'-'+period,384,512,({r,rect,fade,blob,path})=>{
   fade(['#8bafc8','#69abd7','#87bde4','#d5a5a0','#534470'][period],['#ffe7c4','#ffe6be','#ffedc9','#ffb279','#f19964'][period]);
   for(let n=0;n<19;n++)blob(r()*384,60+r()*93,r()*87,10+r()*22,'#fff4e556');
   for(let j=0;j<2;j++)for(let i=-1;i<5;i++){
    const x=i*148+(side>0?34:-22)+j*38,y=186+r()*121+90*j;
    rect(x,y,146,400,j?'#b7937c':'#ae9e97');rect(x,y-6,148,12,'#7c615d');
    for(let a=0;a<3;a++)for(let b=0;b<4;b++){
     rect(x+14+a*45,y+20+b*57,29,36,'#e6cdb5');rect(x+18+a*45,y+22+b*57,21,29,r()<.3?'#ffe0a2':'#716565')
    }
    rect(x+110,y-34,17,31,'#99766a')
   }
   for(let q=0;q<3;q++){
    const x=r()*384,y=235+r()*177;path([[x,513],[x,y]],'#79634e',11);
    for(let i=0;i<88;i++){const a=r()*Math.PI*2,b=r()*78;blob(x+Math.cos(a)*b,y+Math.sin(a)*b,12+r()*21,10+r()*21,i%2?'#597257a4':'#9e9b55a4')}
   }
   fade(['#ffeabc4f','#fff8cf2a','#ffe1ac33','#ff975457','#39356591'][period],['#f9c2894f','#f9c28932','#ffa47752','#ee784879','#221532ad'][period]);
   if(period>=3){
    for(let i=0;i<44;i++){
     const x=Math.floor(r()*9)*45+8,y=260+Math.floor(r()*5)*57;
     if(period===4||r()>.8)rect(x,y,19,22,period===4?'#ffd27aaf':'#ffcf6a6a')
    }
   }
   for(let i=0;i<8;i++)rect(i*48,0,48,40+6*Math.abs(i-4),i%2?'#9f5351':'#ffe2bb');
   for(let x of [32,192,231])path([[x+153,0],[x-41,512]],'#fff6e139',x===32?40:20)
  },true)
 }
 function glass(lit){
  return finish('glass'+lit,900,560,({r,fade,path,blob})=>{
   fade('#8e9a9e','#f3ded3');
   for(let x of [130,258,634,790])path([[x,0],[x-235,560]],'#fffff857',x===130?115:34);
   if(!lit){
    for(let i=0;i<1500;i++)blob(900*r(),560*r(),8*r(),6*r(),'#5651401a');
    for(let i=0;i<7;i++){
     const a=i*.89,len=150+r()*235;
     let x=716,y=129;
     for(let j=0;j<8;j++){
      const u=x+Math.cos(a)*len/8+32*r()-16,v=y+Math.sin(a)*len/8+26*r()-13;
      path([[x-2,y],[u-2,v]],'#fffff7cc',3);path([[x,y],[u,v]],'#493a33',2);x=u;y=v
     }
    }
   }
  })
 }
 function carpet(){
  return finish('carpet',740,520,({rect,blob,path})=>{
   rect(0,0,740,520,'#7f313f');
   for(let i of [8,17,50,56])path([[i,i],[740-i,i],[740-i,520-i],[i,520-i],[i,i]],'#f5c28d',i===17?5:2);
   for(let i=0;i<4;i++)for(let t=34;t<(i%2?501:719);t+=24){
    const x=i%2?i===1?35:705:t,y=i%2?t:i===0?35:485;blob(x,y,6,6,'#e6ad80')
   }
   for(let x=83;x<684;x+=41)for(let y=85;y<449;y+=41)path([[x-12,y],[x,y-15],[x+12,y],[x,y+15],[x-12,y]],'#c789654b',2)
  })
 }
 return {wall,boards,street,glass,carpet}
}
