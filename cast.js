// A cast portrait has its own 478-point mesh. Only the six-way colour and
// hairstyle presets in older screens need an equivalent original index.
function baseIndex(i){
 return i<6?i:[0,3,1,5,4,1,3,0,5,1,0,3,0,4,2,0][i-6]
}
const loadCast=(()=>{
 const names='Selma Lina Amara Derin Feriha Leya Yuna Mira İdil Dalia Aslı Suzan Nazlı Aylin Beril Ekin'.split(' ');
 const iris=(p,n)=>[p[n][0],p[n][1],Math.abs(p[n+1][0]-p[n+3][0])/2,10].map(Math.round);
 const profiles=castData.map(({points:p},i)=>{
  const key='cast'+String(i+1).padStart(2,'0');
  landmarks[key]=p;
  const pt=n=>p[n].slice(0,2).map(Math.round);
  const outline=(ids,closed=true)=>'M'+ids.flatMap(pt).join(' ')+(closed?'Z':'');
  // Fit cubic curves through the lid landmarks. The endpoints are always
  // ordered from the temple towards the bridge, even on the right eye.
  function arc(a,b,c,d){
   const controls=[0,1].map(k=>{
    const u=27*p[b][k]-8*p[a][k]-p[d][k],v=27*p[c][k]-p[a][k]-8*p[d][k];
    return [Math.round((2*u-v)/18),Math.round((2*v-u)/18)]
   });
   return [...pt(a),controls[0][0],controls[1][0],controls[0][1],controls[1][1],...pt(d)]
  }
  const eye=[
   [...arc(33,160,158,133),...arc(133,153,144,33).slice(2,6)],
   [...arc(263,387,385,362),...arc(362,380,373,263).slice(2,6)]
  ];
  irises[key]=[iris(p,468),iris(p,473)];
  lids[key]=eye.map(([x,y,a,b,c,d,u,v])=>[x,y,Math.round(.7*x+.3*u),y+24,Math.round(.3*x+.7*u),v+18,u,v]);
  const f={
   key,name:names[i],styles:[1,4].includes(baseIndex(i+6))?['Topuz','Açık saç']:['Açık saç','Topuz'],axis:pt(168)[0],lip:pt(13),nose:pt(1),
   cheek:[pt(33)[0]+22,pt(1)[1]-32,pt(263)[0]-22,pt(1)[1]-32],
   ear:[pt(234)[0]-10,pt(132)[1]+8,pt(454)[0]+10,pt(361)[1]+8],
   lips:outline([61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]),
   seam:outline([78,191,80,81,82,13,312,311,310,415,308],false),eye,
   brow:[outline([70,63,105,66,107,55,65,52,53,46]),outline([300,293,334,296,336,285,295,282,283,276])],
   face:outline([10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]),
   hair:['','']
  };
  faces.push(f);return f
 });
 const N=512;
 function surfaceForCast(w=N){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=w;return canvas.getContext('2d',{willReadFrequently:true})
 }
 async function image(url){
  const img=new Image();img.src=url;await img.decode();return img
 }
 // Stretch only the edges of a tile around the central undistorted face.
 // The alternate finish warps the outer hair and its dye mask identically.
 function texture(src,mask,{x,y,size},styled){
  const g=surfaceForCast(),h=surfaceForCast(),img=g.createImageData(N,N),matte=h.createImageData(N,N);
  const coord=(v,origin,limit)=>{
   const t=(v-origin)/size;
   if(t<limit)return v*limit/(origin+size*limit);
   if(t>1-limit)return 1-(S-v)*limit/(S-origin-size*(1-limit));
   return t
  };
  for(let row=0;row<N;row++){
   const py=row*S/N,v=coord(py,y,.065),iy=clamp(v*N,0,N-1.01),fy=iy%1;
   const wave=styled?Math.cos(py*.024)*26:0;
   for(let col=0;col<N;col++){
    const x0=col*S/N,side=clamp((Math.abs(x0-S/2)-273+Math.max(0,270-py))/105);
    const u=coord(x0+side*wave,x,.098),ix=clamp(u*N,0,N-1.01),fx=ix%1;
    const j=(row*N+col)*4,k=(Math.floor(iy)*N+Math.floor(ix))*4;
    const sample=(a,b)=>(1-fy)*((1-fx)*a[b]+fx*a[b+4])+fy*((1-fx)*a[b+4*N]+fx*a[b+4*N+4]);
    const alpha=sample(mask,k+3);
    matte.data[j+3]=alpha;
    const shine=styled?alpha/255*(.45+.55*Math.cos(py*.024+x0*.002))*30:0;
    for(let t=0;t<3;t++)img.data[j+t]=sample(src,k+t)+shine*(1-t*.14);
    img.data[j+3]=255
   }
  }
  g.putImageData(img,0,0);h.putImageData(matte,0,0);
  return [g.canvas,h.canvas]
 }
 function closedEyes(f,source){
  const g=surfaceForCast();g.drawImage(source,0,0);
  const input=g.getImageData(0,0,N,N),out=g.getImageData(0,0,N,N),scale=N/S;
  // Borrow colour and fine grain from the same person's upper lid and
  // under-eye area. Each scanline blends into the source beyond the canthi.
  for(const [a,b,c,d,e,r,u,v] of lids[f.key]){
   for(let col=Math.floor((Math.min(a,u)-20)*scale);col<=(Math.max(a,u)+20)*scale;col++){
    const t=(col/scale-a)/(u-a),m=clamp(t),edge=clamp(1-Math.abs(t-m)*8);
    const cy=(1-m)*b+m*v,bulge=4*m*(1-m);
    const top=Math.round((cy-18-21*bulge)*scale),bottom=Math.round((cy+16+11*bulge)*scale);
    for(let row=top-6;row<=bottom+6;row++){
     const z=clamp((row-top)/(bottom-top)),mix=edge*clamp(Math.min(row-top+6,bottom+6-row)/6);
     const a1=(top-Math.round(5*z))*N+col,a2=(bottom+Math.round(4*(1-z)))*N+col;
     const light=1+.065*Math.sin(z*Math.PI)-.095*Math.exp(-((z-.81)**2)/.012);
     for(let ch=0;ch<3;ch++){
      const idx=4*(row*N+col)+ch;
      const skin=(1-z)*input.data[4*a1+ch]+z*input.data[4*a2+ch];
      out.data[idx]=mix*skin*light+(1-mix)*input.data[idx]
     }
    }
   }
  }
  g.putImageData(out,0,0);g.scale(scale,scale);
  for(const [a,b,c,d,e,r,u,v] of lids[f.key]){
   g.beginPath();g.moveTo(a,b);g.bezierCurveTo(c,d,e,r,u,v);
   g.lineWidth=8;g.strokeStyle='rgba(57,28,15,.25)';g.stroke();
   g.lineWidth=4;g.strokeStyle='#2e1c16';g.stroke();
   for(let n=0;n<22;n++){
    const t=n/23,q=1-t,x=a*q**3+3*c*t*q*q+3*e*t*t*q+u*t**3,y=b*q**3+3*d*t*q*q+3*r*t*t*q+v*t**3;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,y+3,x+Math.sign(a-u)*10*q,y+(8+2*Math.sin(n*7))*q);
    g.lineWidth=1.5;g.strokeStyle='rgba(36,21,14,.75)';g.stroke()
   }
  }
  return g.canvas
 }
 return async function loadCast(){
  const atlas=await image(assets.portraits16),tile=surfaceForCast(),thumb=surfaceForCast(192);
  for(const [i,f] of profiles.entries()){
   const data=castData[i],mask=await image(data.mask);
   tile.drawImage(atlas,...data.crop,0,0,N,N);
   const src=tile.getImageData(0,0,N,N).data;
   tile.clearRect(0,0,N,N);tile.drawImage(mask,0,0);
   const alpha=tile.getImageData(0,0,N,N).data;
   for(const suffix of ['','2']){
    const name=f.key+suffix;
    [pictures[name],pictures[name+'Mask']]=texture(src,alpha,data,!!suffix);
    thumb.drawImage(pictures[name],0,0,192,192);
    assets[name]=thumb.canvas.toDataURL('image/jpeg',.92)
   }
   pictures[f.key+'Lid']=closedEyes(f,pictures[f.key])
  }
 }
})();
