// The skin under the jaw, on the ears and hands is sampled from this customer.
function sampleComplexion(T){
 const sum=[0,0,0];let n=0;
 for(const [cx,cy] of [[face.cheek[0],face.cheek[1]+18],[face.cheek[2],face.cheek[3]+18],[face.axis,face.lip[1]+76]]){
  for(let i=-16;i<17;i+=3)for(let j=-17;j<18;j+=3){
   const k=4*(Math.round(cy+i)*S+Math.round(cx+j));
   for(let c=0;c<3;c++)sum[c]+=raw[k+c];n++
  }
 }
 return new T.Color(asHex(sum.map(x=>x/n)))
}
function faceMuscles(T,mesh,profile,uniforms){
 const geo=mesh.geometry,pos=geo.attributes.position,uv=geo.attributes.uv;
 const rest=pos.array.slice(),act=new Float32Array(pos.count*7);
 const bell=(x,y)=>Math.exp(-x*x-y*y);
 const iris=irises[face.key],lip=face.lip,seed=profile.seed||faces.indexOf(face)*153;
 for(let j=0;j<2;j++){
  const [x,y,r]=iris[j];
  uniforms.eyes.value[j].set(x,y,Math.max(23,r))
 }
 uniforms.shut.value.image=pictures[face.key+'Lid'];uniforms.shut.value.needsUpdate=true;
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i)*S,v=(1-uv.getY(i))*S,h=i*7,side=u>face.axis?1:0;
  const [x,y,r]=iris[side],s=side?1:-1;
  const gate=clamp((pos.getZ(i)-.006)*23);
  const corner=bell((Math.abs(u-lip[0])-105)/56,(v-lip[1])/55)*gate;
  const cheek=bell((u-face.cheek[2*side])/111,(v-face.cheek[2*side+1])/84)*gate;
  act[h]=s*(.0037*corner+.001*cheek);
  act[h+1]=.0065*corner+.0033*cheek;
  act[h+2]=.0024*cheek-.0013*corner;
  act[h+3]=bell((u-x)/91,(v-y+74)/32)*.0036*gate;
  act[h+4]=bell((u-x)/(r*2.3),(v-y+8)/23)*gate;
  act[h+5]=bell((u-x)/(r*2.4),(v-y-22)/17)*gate;
  act[h+6]=side
 }
 let old='',next=performance.now()+1550+(seed%1700),smileAt=-1e5,praise=0;
 function expression(blink,smile,brow){
  const key=[blink,smile,brow].map(x=>x.toFixed(3)).join();
  if(old===key)return false;
  old=key;uniforms.blink.value=blink;
  for(let i=0;i<pos.count;i++){
   const j=i*3,h=i*7;
   pos.array[j]=rest[j]+act[h]*smile;
   pos.array[j+1]=rest[j+1]+act[h+1]*smile+act[h+3]*brow*(act[h+6]?.78:1)+(.0019*act[h+5]-.0045*act[h+4])*blink;
   pos.array[j+2]=rest[j+2]+act[h+2]*smile+.001*blink*act[h+4]
  }
  pos.needsUpdate=true;geo.computeVertexNormals();return true
 }
 function tick(now){
  if(now-next>280)next=now+2350+Math.random()*3460;
  const blink=now<next||eyesClosed?0:Math.sin(Math.PI*clamp((now-next)/238))**1.45;
  const phase=(now+seed%9000)/1000,smile=Math.max(0,Math.sin(phase*1.13))**4*.28;
  const response=praise*Math.sin(Math.PI*clamp((now-smileAt)/2300));
  return expression(blink,smile+response,Math.sin(phase*1.45)*.33+response*.7)
 }
 return {tick,rest:()=>expression(0,0,0),expression,react(value=1){smileAt=performance.now();praise=value}}
}
