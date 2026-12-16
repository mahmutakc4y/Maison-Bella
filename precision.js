// Cache a screen-space grid for the current angle. Both picking and the brush
// outline use the triangles and perspective correction used by the renderer.
function projectSurface(T,model,camera){
 const geo=model.geometry,{position,uv}=geo.attributes,tri=geo.index.array;
 
 const mat=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(model.matrixWorld);
 const w=new T.Vector4(),count=position.count;
 const x=new Float32Array(count),y=new Float32Array(count),z=new Float32Array(count);
 const step=32,width=Math.ceil(S/step),bins=Array.from({length:width*width},()=>[]);
 for(let i=0;i<count;i++){
  w.set(position.getX(i),position.getY(i),position.getZ(i),1).applyMatrix4(mat);
  x[i]=S*.5*(1+w.x/w.w);y[i]=S*.5*(1-w.y/w.w);z[i]=w.w
 }
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2];
  const l=Math.max(0,Math.floor(Math.min(x[a],x[b],x[c])/step));
  const r=Math.min(width-1,Math.floor(Math.max(x[a],x[b],x[c])/step));
  const t=Math.max(0,Math.floor(Math.min(y[a],y[b],y[c])/step));
  const d=Math.min(width-1,Math.floor(Math.max(y[a],y[b],y[c])/step));
  for(let row=t;row<=d;row++)for(let col=l;col<=r;col++)bins[row*width+col].push(i)
 }
 function hit(u,v){
  const cell=bins[Math.floor(v/step)*width+Math.floor(u/step)];
  let nearest=0,tx=0,ty=0;
  if(cell)for(const i of cell){
   const a=tri[i],b=tri[i+1],c=tri[i+2];
   const x1=x[b]-x[a],x2=x[c]-x[a],y1=y[b]-y[a],y2=y[c]-y[a],det=x1*y2-y1*x2;
   if(Math.abs(det)<1e-7)continue;
   const p=((u-x[a])*y2-(v-y[a])*x2)/det,q=((v-y[a])*x1-(u-x[a])*y1)/det;
   if(p< -1e-6||q< -1e-6||p+q>1.000001)continue;
   const A=(1-p-q)/z[a],B=p/z[b],C=q/z[c],recip=A+B+C;
   if(recip<=nearest)continue;
   nearest=recip;
   tx=(uv.getX(a)*A+uv.getX(b)*B+uv.getX(c)*C)/recip;
   ty=(uv.getY(a)*A+uv.getY(b)*B+uv.getY(c)*C)/recip
  }
  return nearest?[Math.round(tx*S),Math.round((1-ty)*S)]:null
 }
 // A second index locates mesh triangles in makeup texture space. The outer
 // seam folds back into the skull and is excluded from the brush outline.
 const charts=Array.from({length:width*width},()=>[]);
 const endpoints=geo.userData.shellEnd||tri.length;
 const U=[],V=[];
 for(let i=0;i<count;i++){U.push(uv.getX(i)*S);V.push((1-uv.getY(i))*S)}
 for(let i=0;i<endpoints;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2];
  const l=Math.floor(Math.min(U[a],U[b],U[c])/step),r=Math.floor(Math.max(U[a],U[b],U[c])/step);
  const t=Math.floor(Math.min(V[a],V[b],V[c])/step),d=Math.floor(Math.max(V[a],V[b],V[c])/step);
  for(let row=t;row<=d;row++)for(let col=l;col<=r;col++)charts[row*width+col]?.push(i)
 }
 function project(u,v){
  const group=charts[Math.floor(v/step)*width+Math.floor(u/step)];
  if(group)for(const i of group){
   const a=tri[i],b=tri[i+1],c=tri[i+2],p=U[b]-U[a],q=V[b]-V[a],r=U[c]-U[a],s=V[c]-V[a],det=p*s-q*r;
   if(Math.abs(det)<1e-6)continue;
   const h=((u-U[a])*s-(v-V[a])*r)/det,k=((v-V[a])*p-(u-U[a])*q)/det;
   if(h<-.0001||k<-.0001||h+k>1.0001)continue;
   const A=(1-h-k)*z[a],B=h*z[b],C=k*z[c],d=A+B+C;
   return [(x[a]*A+x[b]*B+x[c]*C)/d,(y[a]*A+y[b]*B+y[c]*C)/d]
  }
  return [u,v]
 }
 return {hit,project}
}

let penHover=null,indicatorFrame=0;
function hideCursor(){
 penHover=null;sculpture?.wand();ring.style.display='none';$('#loupe').hidden=true;$('#outlines').style.display='none'
}
function queueCursor(x,y,touch=false){
 penHover={x,y,touch};
 if(!indicatorFrame)indicatorFrame=requestAnimationFrame(()=>{indicatorFrame=0;updateCursor()})
}
function onSurface(x,y){
 if(isTurned()&&id!==10)return sculpture.project(x,y);
 return [x,y]
}
function outline(u,v,r,tip){
 const angle=(tip.angle||0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 const ratio=tip.point===1?tip.width/100:1,out=[];
 for(let i=0;i<64;i++){
  const t=i*Math.PI/32,a=r*Math.cos(t),b=ratio*r*Math.sin(t);
  let [x,y]=onSurface(u+a*c-b*s,v+a*s+b*c);
  const [cx,cy]=onSurface(u,v);if(Math.hypot(x-cx,y-cy)>r*1.65){x=cx+a*c-b*s;y=cy+a*s+b*c}
  out.push([originX+unit*x,originY+unit*y])
 }
 return out
}
function updateCursor(){
 if(!penHover||accessory()||pan||space||drag||orbitMode||orbitDrag||preview||points.size>1||!$('#shop').hidden||dialog.open)return hideCursor();
 const {x,y,touch}=penHover,tip=current||tipParams(),point=current?.points.at(-1)||coords(x,y);
 if(!point)return hideCursor();
 const [u,v]=id===10&&isTurned()?[(x-originX)/unit,(y-originY)/unit]:point;
 const [sx,sy]=onSurface(u,v),cx=originX+unit*sx,cy=originY+unit*sy,r=current?pressureTip(current,current.points.length-1).r:config().size;
 const shape=outline(u,v,r,tip);
 const svg=$('#outlines'),path=pts=>'M'+pts.map(a=>a.map(q=>q.toFixed(2)).join(',')).join('L')+'Z';
 svg.style.display='block';$('#primaryEdge').setAttribute('d',path(shape));
 const mid=[8,9,15].includes(id)?face.lip[0]:face.axis;
 $('#twinEdge').setAttribute('d',sym&&!(id===10&&isTurned())?path(outline(2*mid-u,v,r,tip)):'');
 Object.assign(ring.style,{display:'block',left:cx+'px',top:cy+'px'});
 ring.classList.toggle('touch',touch);
 ring.style.setProperty('--ink',erase?'white':config().hex||products[id].colors[config().color].hex);
 sculpture?.wand(sx,sy,touch);
 const lens=$('#loupe');
 lens.hidden=!save.lens;
 if(!save.lens)return;
 const diam=lens.offsetWidth,half=diam/2;
 const left=innerWidth>900?$('#brief').getBoundingClientRect().right+12:6;
 const right=innerWidth>900?$('#kit').getBoundingClientRect().left-12:innerWidth-6;
 const bottom=(innerWidth<=900?$('#kit').getBoundingClientRect().top-stage.getBoundingClientRect().top:stage.clientHeight)-6;
 let lx=cx+half+40,ly=cy-half-32;
 if(lx+half>right)lx=cx-half-40;
 if(ly<half)ly=cy+half+32;
 lens.style.left=clamp(lx-half,left,Math.max(left,right-diam))+'px';
 lens.style.top=clamp(ly-half,6,Math.max(6,bottom-diam))+'px';
 const g=lens.getContext('2d'),k=2.75,mag=unit*k,side=diam/mag;
 g.save();g.scale(lens.width/diam,lens.height/diam);
 g.fillStyle='#281f21';g.fillRect(0,0,diam,diam);
 g.filter=lightFilters[save.light];if(sculpture){
  const c=sculpture.canvas,d=c.width/stage.clientWidth,z=diam/k;
  g.drawImage(c,(cx-z/2)*d,(cy-z/2)*d,z*d,z*d,0,0,diam,diam)
 }else g.drawImage(art,sx-side/2,sy-side/2,side,side,0,0,diam,diam);g.filter='none';
 g.beginPath();for(const [a,b] of shape)g.lineTo(half+(a-cx)*k,half+(b-cy)*k);
 g.closePath();
 for(let d of [-1,1]){
  g.moveTo(half+d*3,half);g.lineTo(half+d*10,half);
  g.moveTo(half,half+d*3);g.lineTo(half,half+d*10)
 }
 g.strokeStyle='#26192196';g.lineWidth=2.2;g.stroke();g.strokeStyle='#fff9ee';g.lineWidth=1;g.stroke();g.restore()
}
