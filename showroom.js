// Local product catalogue. Render each thumbnail once and share the preview
// renderer between products. No network or GPU requirement for purchases.
const showroomFacts={
 espresso:['Espresso makinesi','%80 ve üzeri · +8 ₺','Kahve servisi yok','Her kahve 8 ₺','Müşterine koltuğunda espresso ikram et. Memnuniyeti en az %80 olursa hesabına 8 ₺ eklenir.'],
 cabinet:['Kozmetik vitrini','4+ ürün · +15 ₺','Sadece makyaj ücreti','Ürün satışı +15 ₺','En az dört ürün isteyen müşterin %72 veya daha yüksek puan verirse vitrinden alışveriş yapar.'],
 camera:['Stüdyo kamerası','%95 ve üzeri · +20 ₺','Sadece makyaj ücreti','Çekim ücreti +20 ₺','Memnuniyeti en az %95 olan müşteriler makyajdan sonra bir portre çekimi satın alır.'],
 trophy:['Altın kupa','Günlük prime +40 ₺','30 / 45 / 70 ₺','70 / 85 / 110 ₺','Ajandadan seçtiğin hedefi tutturduğunda gün sonu primine 40 ₺ eklenir.'],
 tools:['Fırça seti','+%15 hizmet geliri','Yıpranmış uç · En az 6 px','İnce uç · 1 px’e kadar','Pigmenti daha dengeli sür. Yeni fırçaların tekerlekli bir servis arabasıyla gelir.'],
 edges:['Kontür seti','Ayarlanabilir sertlik','Sabit kenar sertliği','%0 – %99 sertlik','Allıkta yumuşak bir geçiş, dudak çizgisinde keskin bir kenar için uç sertliğini ayarla.'],
 slant:['Verev fırça','Ayarlanabilir açı','Yuvarlak fırça izi','−90° ile +90° arası','Kaş ve eyeliner için dar bir uç seç. Daha geniş bir iz için fırçanın enini artır.'],
 air:['Havalı makyaj','Sprey ucu','Fırçayla uygulama','Ayarlanabilir tanecikler','Kompresörlü sprey ile pudralı bir görünüm ver. Çil için tanecik miktarını artır.'],
 chair:['Kuaför koltuğu','+%10 hizmet geliri','Yırtık döşeme','Bordo koltuk ve başlık','Eskimiş koltuğu değiştir. Bekleme koltuğunun döşemesi de yenilenir.'],
 mirror:['Işıklı ayna','6× yakınlaştırma','Kırık ayna · 4×','Işıklı ayna · 6×','Yüzü daha yakından incele. Dükkânı gezerken yeni aynada salonun yansımasını gör.'],
 floor:['Parke ve halı','+%10 hizmet geliri','Çizik döşeme','Yeni parke ve halı','Yıpranmış zemini yenile. Koltuğun altına altın işlemeli bordo bir halı ser.'],
 walls:['Duvar ve tezgâh','+%20 hizmet geliri','Çatlak duvarlar','Desenli duvar ve tezgâh','Çatlakları onar, duvarları pudra tonlarına boya ve kasadaki tezgâhı değiştir.']
};
const showroomArt=(()=>{
 const images=new Map(),models=new Map();
 let renderer,failed=false;
 function make(T,key){
  const root=new T.Group(),scene=new T.Scene();
  scene.add(root);
  const materials=new Map();
  function material(color){
   if(color.isMaterial)return color;
   if(!materials.has(color)){
    const polished=[gold,bronze,chrome].includes(color);
    materials.set(color,new T.MeshStandardMaterial({color,roughness:polished?.26:.57,metalness:polished?.39:.02,side:T.DoubleSide}))
   }
   return materials.get(color)
  }
  const gold=0xf3bd78,bronze=0xb27340,chrome=0xa9b6c1,coal=0x35262d,cream=0xffead7,oak=0x994f32,rose=0xc87b69,berry=0x8a2440;
  function attach(p,o,x,y,z){o.position.set(x,y,z);p.add(o);return o}
  const group=(p,x,y,z)=>attach(p,new T.Group(),x,y,z);
  const mesh=(p,c,geo,x,y,z)=>attach(p,new T.Mesh(geo,material(c)),x,y,z);
  const box=(p,c,x,y,z,w,h,d)=>mesh(p,c,new T.BoxGeometry(w,h,d),x,y,z);
  const tube=(p,c,x,y,z,r,h,b=r)=>mesh(p,c,new T.CylinderGeometry(r,b,h,36),x,y,z);
  function oval(p,c,x,y,z,w,h,d){
   const m=mesh(p,c,new T.SphereGeometry(1,32,18),x,y,z);m.scale.set(w,h,d);return m
  }
  function turn(p,c,x,y,z,profile){
   return mesh(p,c,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48),x,y,z)
  }
  function wire(p,c,r,points){
   const path=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)));
   return mesh(p,c,new T.TubeGeometry(path,32,r,10),0,0,0)
  }
  function cushion(p,c,x,y,z,w,h,d,r){
   const geo=new T.BoxGeometry(w,h,d,12,12,10),a=geo.attributes.position;
   const center=new T.Vector3(),v=new T.Vector3();
   const bounds=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=bounds.clone().negate();
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i);center.copy(v).clamp(lo,bounds);
    v.sub(center).normalize().multiplyScalar(r).add(center);a.setXYZ(i,v.x,v.y,v.z)
   }
   geo.computeVertexNormals();
   return mesh(p,c,geo,x,y,z)
  }
  function brush(p,x,y,z,angle,size,slanted=false){
   const a=group(p,x,y,z);a.rotation.z=angle;a.scale.setScalar(size);
   turn(a,coal,0,0,0,[[0,0],[.033,.01],[.04,.07],[.05,.77],[.066,.91],[.062,.98],[0,.98]]);
   tube(a,gold,0,.898,0,.066,.014);
   if(slanted){
    cushion(a,gold,0,1.093,0,.158,.31,.067,.018);
    const head=box(a,0x773827,0,1.334,0,.157,.179,.062);
    const attr=head.geometry.attributes.position;
    for(let i=0;i<attr.count;i++)if(attr.getY(i)>0)attr.setY(i,attr.getY(i)+attr.getX(i)*.71);
    head.geometry.computeVertexNormals();
    for(let n=-6;n<=6;n++){
     const px=n*.012,h=.155+px*.71;
     box(a,n%3?0xa75d3e:0xd58b64,px,1.245+h*.5,.032,.006,h,.003)
    }
   }else{
    turn(a,gold,0,.945,0,[[.061,0],[.072,.008],[.072,.036],[.064,.045],[.068,.117],[.114,.245],[.113,.261],[0,.262]]);
    turn(a,0x744231,0,1.196,0,[[.109,0],[.137,.052],[.145,.13],[.132,.177],[.08,.23],[0,.248]]);
    turn(a,0xdfac8d,0,1.196,0,[[.144,.137],[.139,.164],[.125,.193],[.084,.224],[.043,.242],[0,.247]]);
   }
  }
  let yaw=.46,tilt=.31;
  if(key==='tools'){
   const stand=group(root,-.35,0,-.12);
   for(let x of [-.385,.385])for(let z of [-.254,.254]){
    tube(stand,gold,x,.735,z,.026,1.21);
    tube(stand,coal,x,.087,z,.083,.062).rotation.z=Math.PI/2;
    tube(stand,bronze,x,.087,z,.029,.071).rotation.z=Math.PI/2
   }
   for(let y of [.245,.727,1.2]){
    cushion(stand,coal,0,y,0,.918,.153,.638,.05);
    cushion(stand,gold,0,y+.068,0,.932,.029,.645,.012);
    box(stand,bronze,0,y-.017,.325,.21,.038,.01)
   }
   for(let j=0;j<3;j++)for(let s of [0,1]){
    const x=-.239+j*.243,z=.074,h=.182+.061*((j+s)%2),y=.323+s*.481;
    tube(stand,[cream,rose,berry][j],x,y+h/2,z,.084,h);tube(stand,gold,x,y+h+.029,z,.068,.058)
   }
   for(let i=-2;i<=2;i++)brush(stand,i*.126,1.23,0,-i*.11,.42+.061*(1-Math.abs(i)),i===2);
   const fan=group(root,.527,.02,.267);
   for(let i=-1;i<=1;i++)brush(fan,i*.09,.015,0,-.2-i*.216,.84+.15*(i+1),i===-1);
   tube(fan,coal,0,.226,0,.204,.445,.176);tube(fan,gold,0,.451,0,.211,.023);
   tube(fan,bronze,0,.035,0,.182,.036);yaw=-.22;tilt=.185
  }else if(key==='edges'){
   for(let i=-3;i<=3;i++){
    const p=group(root,i*.057,.01,Math.abs(i)*-.03);p.rotation.z=-i*.167;
    const c=[0x462823,berry,0xc3705c,0x794239,0x6b2b39,0x9f5843,0xc85f57][i+3],h=1.56+.075*Math.cos(i*2);
    tube(p,c,0,h*.5,0,.054,h);
    tube(p,gold,0,.753,0,.055,.024);tube(p,gold,0,h-.063,0,.055,.035);
    tube(p,0xf9ce9f,0,h+.074,0,.02,.148,.054);tube(p,c,0,h+.181,0,.004,.066,.02)
   }
   turn(root,gold,0,0,0,[[0,0],[.325,.01],[.349,.054],[.415,.55],[.408,.593],[.375,.593],[.302,.04],[0,.04]]);
   for(let i=0;i<30;i++){
    const a=i*Math.PI/15;
    tube(root,bronze,.387*Math.sin(a),.31,.387*Math.cos(a),.011,.49).rotation.set(.113*Math.cos(a),0,-.113*Math.sin(a))
   }
   yaw=.16;tilt=.16
  }else if(key==='slant'){
   cushion(root,oak,0,.078,0,1.296,.156,.556,.064);box(root,gold,0,.159,0,1.226,.02,.512);
   for(let i=-1;i<=1;i++){
    tube(root,bronze,i*.35,.18,0,.088,.05);
    brush(root,i*.35,.19,0,-i*.133,1.18-.235*Math.abs(i),true)
   }
   yaw=.25;tilt=.22
  }else if(key==='air'){
   tube(root,coal,0,.059,0,.41,.115,.46);tube(root,gold,0,.128,0,.344,.038);
   tube(root,chrome,0,.338,0,.052,.408);
   cushion(root,cream,0,.739,0,.961,.565,.574,.084);
   cushion(root,coal,0,.742,.293,.819,.409,.046,.021);
   for(let i=-1;i<=1;i++){
    const x=i*.253;
    tube(root,gold,x,.739,.344,.103,.078).rotation.x=Math.PI/2;
    tube(root,i===0?cream:0x302128,x,.739,.391,.082,.027).rotation.x=Math.PI/2;
    box(root,i===0?berry:cream,x+.012,.766,.41,.012,.067,.01).rotation.z=-.48
   }
   tube(root,bronze,0,1.129,0,.051,.26);tube(root,gold,0,1.263,0,.113,.113);
   const tool=group(root,0,1.36,0);tool.rotation.z=.17;
   tube(tool,chrome,0,0,0,.073,.866).rotation.z=Math.PI/2;
   tube(tool,bronze,-.556,0,0,.012,.26,.073).rotation.z=Math.PI/2;
   tube(tool,coal,.535,0,0,.058,.311,.079).rotation.z=-Math.PI/2;
   tube(tool,gold,-.255,.15,0,.125,.204,.049);tube(tool,berry,-.255,.26,0,.122,.04);
   tube(tool,bronze,.097,.097,0,.024,.115);tube(tool,chrome,.097,.164,0,.061,.023);
   wire(root,coal,.022,[[.289,1.401,0],[.521,1.236,.02],[.679,.928,0],[.597,.236,.18],[.154,.133,.466],[-.482,.258,.379],[-.487,.588,.047]]);
   yaw=-.39;tilt=.26
  }
  if(key==='chair'){
   tube(root,bronze,0,.052,0,.444,.104,.501);tube(root,gold,0,.115,0,.404,.042);
   tube(root,chrome,0,.281,0,.097,.368);tube(root,bronze,0,.441,0,.235,.062);
   cushion(root,berry,0,.557,0,1.06,.213,.902,.095);
   cushion(root,gold,0,.467,0,1.029,.042,.881,.019);
   const back=group(root,0,.581,-.391);back.rotation.x=-.129;
   cushion(back,berry,0,.417,0,1.05,.879,.228,.106);
   cushion(back,gold,0,.413,-.068,1.083,.891,.103,.05);
   cushion(back,berry,0,.416,-.102,1.027,.836,.095,.047);
   for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    oval(back,0x691728,i*.288,.231+.204*j,.11,.037,.037,.01);
    oval(back,gold,i*.288,.231+.204*j,.117,.02,.02,.013)
   }
   for(let s of [-1,1]){
    tube(back,gold,s*.123,.921,0,.018,.204);
    tube(root,gold,s*.528,.732,-.013,.035,.368);
    cushion(root,gold,s*.526,.859,0,.163,.051,.767,.024);
    cushion(root,berry,s*.526,.917,0,.157,.118,.752,.054);
    wire(root,chrome,.018,[[s*.197,.49,.319],[s*.197,.231,.396],[s*.197,.182,.611]])
   }
   cushion(back,berry,0,1.034,0,.71,.264,.208,.092);
   cushion(root,coal,0,.171,.669,.73,.049,.309,.022);
   for(let j=-4;j<=4;j++)box(root,gold,j*.079,.2,.669,.018,.007,.258);
   yaw=.61;tilt=.34
  }else if(key==='mirror'){
   cushion(root,bronze,0,.078,0,1.924,.156,.597,.07);
   cushion(root,gold,0,.908,0,1.876,1.608,.14,.061);
   const sheet=document.createElement('canvas');sheet.width=512;sheet.height=512;
   const c=sheet.getContext('2d'),gradient=c.createLinearGradient(0,0,350,512);
   for(const [p,v] of [[0,'#9da5ac'],[.46,'#eaf5f9'],[.72,'#afb8be'],[1,'#768891']])gradient.addColorStop(p,v);
   c.fillStyle=gradient;c.fillRect(0,0,512,512);
   c.fillStyle='#fff8';c.transform(1,0,-.5,1,0,0);
   for(let x of [243,352,628])c.fillRect(x,0,x===243?77:26,512);
   const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;
   mesh(root,new T.MeshBasicMaterial({map:texture}),new T.PlaneGeometry(1.478,1.31),0,.866,.073);
   const light=new T.MeshBasicMaterial({color:0xfffae7});
   const bulb=(x,y)=>{
    tube(root,bronze,x,y,.085,.078,.041).rotation.x=Math.PI/2;
    oval(root,light,x,y,.138,.066,.066,.068)
   };
   for(let i=0;i<6;i++)for(let s of [-1,1])bulb(s*.838,.29+.26*i);
   for(let j=-2;j<=2;j++)bulb(j*.268,1.61);
   yaw=.366;tilt=.207
  }else if(key==='floor'){
   box(root,oak,0,0,0,2.528,.127,1.965);
   for(let i=0;i<10;i++){
    const l=i%3*.302+.517;
    for(let j=0;j<3;j++){
     const width=[l,.98,2.528-.98-l][j],x=[0,l,l+.98][j]-1.264+width/2;
     box(root,[0xc88351,0xab663b,0xe5a262,0xc07a44][(i*7+j*3)%4],x,.08,-.88+.196*i,width-.012,.049,.19)
    }
   }
   const rug=group(root,.035,.109,.012);
   box(rug,berry,0,.016,0,1.878,.032,1.37);
   for(let t of [.046,.101,.131])for(let s of [-1,1]){
    box(rug,gold,0,.035,s*(.685-t),1.875-t*2,.006,t===.101?.012:.022);
    box(rug,gold,s*(.939-t),.035,0,t===.101?.012:.022,.006,1.37-2*t)
   }
   for(let s of [-1,1]){
    for(let i=-13;i<=13;i++)box(rug,cream,s*.977,.009,i*.049,.083,.008,.026);
    for(let i=-4;i<=4;i++)if(Math.abs(i)>1)box(rug,0xbb5364,i*.158,.039,s*.33,.097,.003,.097).rotation.y=.785
   }
   for(let j=0;j<8;j++){const a=j*Math.PI/4;oval(rug,gold,.212*Math.sin(a),.04,.212*Math.cos(a),.053,.008,.158).rotation.y=a}
   tube(rug,gold,0,.046,0,.065,.01);
   yaw=-.58;tilt=.839
  }else if(key==='walls'){
   box(root,0xdea29a,0,1,-.357,2.19,2,.095);
   for(let i=-5;i<=5;i++)for(let j=0;j<2;j++)for(let s of [-1,1]){
    box(root,0xffd4a5,i*.186,1.122+j*.533,-.306,.01,.585,.009).rotation.z=s*.336
   }
   box(root,berry,0,.365,-.267,2.183,.73,.072);
   for(let i=-5;i<=5;i++)box(root,rose,.198*i,.371,-.211,.024,.725,.061);
   for(let j of [.743,1.982])box(root,gold,0,j,-.267,2.22,.062,.169);
   const desk=group(root,-.172,0,.265);
   box(desk,0xb46158,0,.379,0,1.746,.758,.638);
   box(desk,cream,0,.79,0,1.814,.094,.716);
   box(desk,gold,0,.071,0,1.77,.067,.65);
   box(desk,berry,0,.424,.326,1.093,.322,.024);
   for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    oval(desk,gold,.062*Math.sin(a),.424+.062*Math.cos(a),.344,.021,.06,.011).rotation.z=-a
   }
   const sign=group(root,0,1.48,-.255);
   box(sign,berry,0,0,0,1.295,.456,.059);
   for(let s of [-1,1]){
    box(sign,gold,0,s*.191,.033,1.218,.013,.014);box(sign,gold,s*.61,0,.033,.013,.391,.014)
   }
   const word=document.createElement('canvas');word.width=512;word.height=128;
   const c=word.getContext('2d');c.font='bold 94px Georgia';c.fillStyle='#fce5bb';c.textAlign='center';c.fillText('BELLA',256,99);
   const map=new T.CanvasTexture(word);map.colorSpace=T.SRGBColorSpace;
   mesh(sign,new T.MeshBasicMaterial({map,transparent:true}),new T.PlaneGeometry(1.072,.268),0,0,.045);
   box(desk,coal,-.445,.888,0,.392,.085,.32);box(desk,coal,-.445,1.039,0,.398,.275,.054).rotation.x=.22;
   tube(desk,bronze,.396,.861,0,.131,.056);oval(desk,gold,.396,.921,0,.133,.107,.133);
   tube(desk,bronze,.396,1.034,0,.037,.04);
   yaw=-.504;tilt=.329
  }
  if(key==='espresso'){
   cushion(root,berry,0,.58,-.22,1.02,1.14,.51,.11);
   cushion(root,coal,0,.1,.069,1.04,.19,1.06,.074);
   for(let j=-7;j<=7;j++)box(root,chrome,.062*j,.194,.314,.04,.025,.49);
   cushion(root,berry,0,.986,.027,1.08,.419,.962,.102);
   cushion(root,bronze,0,.794,.023,1.066,.054,.896,.026);
   for(let i of [-1,0,1]){
    const dial=group(root,i*.311,.992,.512);dial.rotation.x=Math.PI/2;
    tube(dial,gold,0,0,0,.105,.07);
    tube(dial,i?coal:cream,0,.039,0,.084,.014);
    box(dial,i?gold:berry,0,.049,-.03,.013,.008,.067).rotation.y=-.4
   }
   tube(root,chrome,0,.69,.273,.157,.17);
   tube(root,coal,0,.664,.273,.168,.06);
   tube(root,bronze,0,.585,.273,.037,.071);
   tube(root,coal,.31,.661,.366,.043,.441).rotation.set(0,-.302,Math.PI/2,'YXZ');
   tube(root,cream,0,.217,.272,.216,.027);
   turn(root,cream,0,.225,.272,[[0,0],[.089,0],[.121,.048],[.146,.186],[.136,.187],[.11,.033],[0,.03]]);
   tube(root,oak,0,.388,.272,.132,.006);
   wire(root,cream,.018,[[-.122,.37,.272],[-.213,.362,.272],[-.213,.304,.272],[-.103,.26,.272]]);
   wire(root,chrome,.021,[[-.35,.78,.32],[-.35,.638,.32],[-.414,.493,.393],[-.414,.351,.393]]);
   yaw=-.56
  }else if(key==='camera'){
   cushion(root,coal,0,.52,0,1.71,.974,.563,.104);
   for(const y of [.071,.922])cushion(root,chrome,0,y,0,1.742,.141,.575,.041);
   cushion(root,coal,.654,.485,.235,.343,.772,.307,.109);
   cushion(root,chrome,0,1.055,0,.564,.257,.446,.086);
   box(root,coal,0,1.186,0,.303,.048,.273);
   for(let s of [-1,1]){
    tube(root,coal,s*.555,1.029,0,.148,.093);
    tube(root,s>0?berry:chrome,s*.555,1.091,0,.094,.039)
   }
   const lens=group(root,-.073,.5,.277);lens.rotation.x=Math.PI/2;
   for(const [y,r,h,c] of [[.043,.423,.09,chrome],[.189,.397,.21,coal],[.297,.396,.018,gold],[.369,.405,.126,coal],[.436,.368,.02,chrome],[.444,.342,.022,coal],[.454,.295,.021,0x1d2536]]){
    tube(lens,c,0,y,0,r,h)
   }
   for(let j=0;j<48;j++){
    const a=j*Math.PI/24;
    box(lens,coal,.398*Math.sin(a),.188,.398*Math.cos(a),.035,.197,.017).rotation.y=a
   }
   oval(lens,0x365174,0,.477,0,.215,.068,.215);
   oval(lens,cream,-.079,.538,-.065,.056,.007,.026);
   oval(lens,0x84a4bb,.097,.525,.067,.033,.01,.022);
   yaw=.54
  }else if(key==='cabinet'){
   box(root,oak,0,.938,-.201,1.416,1.776,.089);
   box(root,0x743042,0,.938,-.153,1.351,1.691,.02);
   for(const s of [-1,1]){
    box(root,oak,s*.672,.94,.019,.076,1.779,.443);
    box(root,gold,s*.676,.942,.25,.065,1.754,.031)
   }
   for(let j=0;j<=3;j++){
    const y=.089+j*.564;
    box(root,oak,0,y,0,1.483,.097,.518);
    box(root,gold,0,y,.256,1.488,.036,.022);
    if(j===3)break;
    box(root,cream,0,y+.497,0,1.242,.026,.126);
    for(let i=-2;i<=2;i++){
     const h=(j===0?.188:.268)+.047*Math.cos(2*i+j);
     const vial=group(root,.243*i,y+.05,.063);
     tube(vial,[rose,cream,berry,0xac6169,0xf7bd98][(i+2+j)%5],0,h/2,0,.096,h);
     tube(vial,gold,0,h+.032,0,.091,.064);
     if(j)tube(vial,coal,0,h+.097,0,.052,.081);
     box(vial,gold,0,h/2,.097,.088,.079,.007)
    }
   }
   yaw=-.414;tilt=.212
  }else if(key==='trophy'){
   cushion(root,coal,0,.173,0,.832,.346,.733,.056);
   cushion(root,gold,0,.183,.373,.578,.181,.021,.009);
   turn(root,gold,0,.341,0,[[.001,0],[.37,0],[.37,.057],[.287,.08],[.283,.136],[.146,.183],[.109,.261],[.109,.423],[.225,.464],[.339,.561],[.447,.774],[.524,1.177],[.567,1.231],[.566,1.271],[.512,1.271],[.429,.834],[.34,.643],[.204,.527],[.001,.527]]);
   tube(root,bronze,0,1.536,0,.533,.032);
   for(let s of [-1,1]){
    wire(root,gold,.046,[[s*.49,1.386,0],[s*.714,1.471,0],[s*.797,1.323,0],[s*.67,1.072,0],[s*.324,.913,0]]);
    tube(root,gold,0,.684+s*.062,0,.147,.043)
   }
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    oval(root,bronze,.103*Math.sin(a),1.266+.103*Math.cos(a),.484+.022*Math.cos(a),.045,.102,.027).rotation.set(.21,0,-a)
   }
   yaw=.355
  }
  const fill=new T.HemisphereLight(0xfff4ea,0xd6afbd,1.82);
  const sun=new T.DirectionalLight(0xffe4c6,2.4);
  const edge=new T.DirectionalLight(0xffecd2,2.04);
  sun.position.set(-3,5,3);edge.position.set(3,4,-4);
  scene.add(fill,sun,edge);
  const bounds=new T.Box3().setFromObject(root),center=bounds.getCenter(new T.Vector3());
  root.position.sub(center);root.updateMatrixWorld();
  return {scene,root,yaw,tilt}
 }
 function useRenderer(){
  if(failed)return null;
  if(renderer)return renderer;
  if(!window.THREE||flatSalon)return null;
  try{
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
   renderer.setSize(672,458,false);
   renderer.domElement.addEventListener('webglcontextlost',()=>{failed=true});
   return renderer
  }catch{failed=true;return null}
 }
 function draw(key,offset=0){
  const r=useRenderer();
  if(!r||!showroomFacts[key])return null;
  const T=window.THREE;
  if(!models.has(key))models.set(key,make(T,key));
  const {root,scene,yaw,tilt}=models.get(key),angle=yaw+offset;
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,60);
  camera.position.set(Math.sin(angle)*12,Math.tan(tilt)*12,Math.cos(angle)*12);
  camera.lookAt(0,0,0);camera.updateMatrixWorld();
  // Fit the real object outline, independent of the object's units and angle.
  const ext=new T.Box3(),v=new T.Vector3(),m=new T.Matrix4();
  root.traverse(o=>{
   if(!o.isMesh)return;
   const p=o.geometry.attributes.position;
   m.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
   for(let i=0;i<p.count;i++)ext.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m))
  });
  const aspect=672/458,ctr=ext.getCenter(new T.Vector3()),size=ext.getSize(new T.Vector3());
  const h=.543*Math.max(size.y,size.x/aspect);
  Object.assign(camera,{left:ctr.x-h*aspect,right:ctr.x+h*aspect,top:ctr.y+h,bottom:ctr.y-h});
  camera.updateProjectionMatrix();r.render(scene,camera);
  return r.domElement
 }
 // Lightweight silhouettes remain available on hardware without WebGL.
 function fallback(k){
  const box=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const gold='url(#g)',red='url(#r)',dark='#39272e',white='#fff6e2';
  function repeat(n,f){return Array.from({length:n},(_,i)=>f(i)).join('')}
  let shape='';
  if(k==='chair'){
   shape=box(80,157,122,14,gold,7)+box(127,128,26,35,dark)+box(70,33,140,105,red,20)+
   box(92,14,96,28,red,14)+box(62,110,156,30,'#af4158',13)+box(54,91,25,36,gold,7)+box(201,91,25,36,gold,7)+
   repeat(6,i=>circle(105+35*(i%3),62+26*Math.floor(i/3),3,gold))
  }else if(k==='mirror'){
   shape=box(43,13,194,145,gold,11)+box(63,32,154,112,'#a2b9c0')+
   '<path d="M119 32h24L95 144H71zm38 0h8l-48 112h-8z" fill="#fff7"/>'+
   repeat(5,i=>circle(53,24+i*30,6,white)+circle(227,24+i*30,6,white)+circle(83+i*29,23,6,white))+box(33,151,214,16,dark,7)
  }else if(k==='walls'){
   shape=box(29,14,222,152,'#dea68c')+repeat(16,i=>box(33+14*i,14,1,112,'#ffdbab'))+
   box(70,31,140,32,red)+'<text x="140" y="55" fill="#fff6e2" font-size="22" text-anchor="middle">BELLA</text>'+
   box(47,100,186,72,'#ab584e')+box(39,88,202,14,white)+box(46,158,188,8,gold)+box(69,67,41,21,dark)+circle(194,81,10,gold)
  }else if(k==='floor'){
   shape='<g transform="translate(140 94) scale(1 .76) rotate(27)">'+repeat(8,i=>box(-99,-81+i*21,198,21,i%2?'#c2895d':'#a4653d'))+
    box(-79,-58,158,116,gold)+box(-73,-52,146,104,red)+repeat(8,i=>'<ellipse fill="#efc080" ry="20" rx="5" cy="16" transform="rotate('+45*i+')"/>')+'</g>'
  }else if(k==='espresso'){
   shape=box(71,15,138,146,dark,14)+box(61,11,158,57,red,13)+box(68,62,144,6,gold)+
    repeat(3,i=>circle(97+43*i,39,15,gold)+circle(97+43*i,39,11,i===1?white:dark))+
    box(117,67,46,20,gold)+box(163,76,76,9,dark)+circle(164,121,15,white)+circle(164,121,9,dark)+
    box(115,104,50,40,white,13)+box(57,144,166,15,gold)
  }else if(k==='camera'){
   shape=box(114,14,52,42,dark)+box(63,24,27,21,dark)+box(184,24,26,21,red)+box(39,37,202,121,'#b0abb0',10)+
    box(39,57,202,87,dark)+circle(138,98,54,gold)+circle(138,98,49,dark)+circle(138,98,37,'#365174')+circle(127,84,8,white)
  }else if(k==='cabinet'){
   shape=box(77,10,126,160,dark)+repeat(4,j=>box(71,11+j*50,138,8,gold))+
    repeat(15,i=>box(84+i%5*23,37+Math.floor(i/5)*50,17,24,i%2?white:red)+box(87+i%5*23,31+Math.floor(i/5)*50,11,7,gold))
  }else if(k==='trophy'){
   shape=circle(87,54,35,gold)+circle(193,54,35,gold)+circle(87,54,27,'#ebd8c8')+circle(193,54,27,'#ebd8c8')+
    '<path d="M85 14H195Q191 93 150 97V114L170 129H110L130 114V97Q89 93 85 14Z" fill="url(#g)"/>'+
    box(96,126,88,40,dark)+box(111,135,58,21,gold)
  }else if(k==='air'){
   shape='<path d="M146 47Q250 59 218 140T87 118" stroke="#3b2931" stroke-width="6" fill="none"/>'+
    box(89,148,95,14,gold)+box(128,46,15,114,gold)+box(70,84,130,62,white,9)+box(77,92,115,46,dark)+
    repeat(3,i=>circle(99+i*35,115,14,gold)+circle(99+i*35,115,9,i===1?white:dark))+
    '<g transform="rotate(-9 130 45)">'+box(47,38,162,13,gold)+box(38,43,20,4,dark)+box(164,36,44,17,dark)+box(78,11,28,30,red,7)+'</g>'
  }else{
   const tools=k==='tools',pencil=k==='edges',n=pencil?7:tools?5:3;
   shape=repeat(n,i=>{
    const a=i-(n-1)*.5;
    return '<g transform="rotate('+a*(pencil?11:tools?16:25)+' 140 153)">'+
     box(134,41,12,117,pencil?['#b84d46',dark,'#7d263d'][i%3]:dark)+box(133,54,14,5,gold)+
     (pencil?'<path d="M134 42L140 16L146 42" fill="#ac633d"/>':box(129,38,22,30,gold)+
     (tools?'<ellipse cx="140" cy="31" rx="15" ry="20" fill="#75402c"/>':'<path d="M129 40V26L151 13V40Z" fill="#8d4f30"/>'))+'</g>'
   })+box(101,k==='slant'?147:108,78,k==='slant'?17:57,gold,7)+box(100,153,80,6,red)
  }
  const data='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180"><defs><linearGradient id="g"><stop stop-color="#99522a"/><stop offset=".45" stop-color="#ffe2a2"/><stop offset=".7" stop-color="#db9550"/><stop offset="1" stop-color="#824726"/></linearGradient><linearGradient id="r" x2=".4" y2="1"><stop stop-color="#b44b66"/><stop offset="1" stop-color="#6f1e33"/></linearGradient></defs>'+shape+'</svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data)
 }
 function thumb(key){
  if(!images.has(key)){
   let src;
   try{src=draw(key)?.toDataURL()}catch(err){console.warn('Ürün çizimi kullanılıyor.',err);failed=true}
   images.set(key,src||fallback(key))
  }
  return images.get(key)
 }
 function mount(element,key){
  const available=!!renderer&&!failed&&models.has(key);
  if(!available)return false;
  const holder=element.querySelector('.sr-orbit');
  const canvas=renderer.domElement;
  let drag=null,angle=0,frame=0;
  function paint(){
   frame=0;
   if(holder.isConnected&&canvas.parentElement===holder)draw(key,angle)
  }
  function turn(t){
   angle=t;if(!frame)frame=requestAnimationFrame(paint)
  }
  holder.replaceChildren(canvas);paint();
  holder.onpointerdown=e=>{
   if(e.button!==0)return;
   holder.setPointerCapture(e.pointerId);drag=[e.clientX,angle]
  };
  holder.onpointermove=e=>{if(drag)turn(drag[1]-(e.clientX-drag[0])*.012)};
  holder.onlostpointercapture=()=>drag=null;
  element.querySelectorAll('[data-spin]').forEach(b=>b.onclick=()=>turn(+b.dataset.spin?angle+Number(b.dataset.spin)*Math.PI/6:0));
  return true
 }
 return {thumb,mount}
})();

function showroom(tab='tools',detail='',notice=''){
 const room=tab==='room';
 const list=upgrades.filter(([k,,,,category])=>(category||(['chair','mirror','floor','walls'].includes(k)?'room':'tools'))===tab);
 const item=list.find(([k])=>k===detail);
 const offset=notice&&dialog.open?dialog.scrollTop:0;
 const money=n=>n.toLocaleString('tr-TR')+' ₺';
 const title=(key)=>showroomFacts[key][0];
 const photo=([key,name])=>'<img alt="'+name+'" draggable="false" src="'+showroomArt.thumb(key)+'">';
 const inventory=list.reduce((sum,[k])=>sum+(save.shop[k]?1:0),0);
 const heading='<div class="sr-head"><h2>Salonu geliştir</h2><div class="sr-wallet">'+icon('coin')+'<span>Kasada <strong>'+money(save.coins)+'</strong></span></div></div>';
 const tabs='<div class="sr-controls"><div id="shopTabs" role="group" aria-label="Ürün türü"><button data-tab="tools">'+icon('brush')+'Ekipman</button><button data-tab="room">'+icon('spark')+'Tadilat</button><button data-tab="advanced">'+icon('coin')+'Prestij</button></div><span class="sr-count">'+inventory+' / '+list.length+' alındı</span></div>';
 function purchase([key,name,cost]){
  const owned=save.shop[key],missing=cost-save.coins;
  const label=owned?'Alındı':money(cost)+(missing>0?'':' · Satın al');
  return '<div class="sr-buy"><button data-purchase="'+key+'" aria-label="'+name+' · '+label+'" '+(owned||missing>0?'disabled':'')+' class="'+(owned?'sr-owned':'')+'">'+
   (owned?icon('check'):'')+label+'</button><small>'+(owned?'Salonda kullanılıyor':missing>0?money(missing)+' eksik':'Kalan bakiye '+money(save.coins-cost))+'</small></div>'
 }
 function card(entry){
  const [key,name]=entry;
  return '<section class="sr-card"><button class="sr-cover sr-stage" data-preview="'+key+'" aria-label="'+name+' ürününü incele">'+photo(entry)+'<span>'+icon('lens')+'</span></button>'+
   '<div class="sr-text"><h3>'+title(key)+'</h3><p>'+showroomFacts[key][1]+'</p></div>'+purchase(entry)+'</section>'
 }
 function inspect(entry){
  const [key,name]=entry,[,effect,before,after,desc]=showroomFacts[key];
  const balance=save.shop[key]?'Salonda kullanılıyor':'Satın aldıktan sonra';
  return '<button type="button" id="srBack">'+icon('left')+(room?'Tadilata dön':tab==='advanced'?'Prestije dön':'Ekipmana dön')+'</button>'+
   '<section class="sr-inspect"><div class="sr-detailArt sr-stage"><div class="sr-orbit">'+photo(entry)+'</div>'+
   '<div class="sr-arrows" hidden><button data-spin="-1" aria-label="Ürünü sola döndür">'+icon('left')+'</button><button data-spin="0" title="İlk açıya dön">'+icon('orbit')+' Sıfırla</button><button data-spin="1" aria-label="Ürünü sağa döndür">'+icon('right')+'</button></div></div>'+
   '<div class="sr-spec"><h3>'+name+'</h3><strong>'+effect+'</strong><p>'+desc+'</p>'+
   '<dl><div><dt>Başlangıçta</dt><dd>'+before+'</dd></div><div><dt>'+balance+'</dt><dd>'+after+'</dd></div></dl>'+purchase(entry)+'</div></section>'
 }
 const status=notice||(!item?'Karşılaştırmak için ürün görseline dokun.':'');
 modal('<section id="showroom" aria-label="Salon mağazası">'+heading+(item?inspect(item):tabs+'<div class="sr-catalog">'+list.map(card).join('')+'</div>')+
  '<div class="sr-note" role="status">'+(notice?icon('check'):'')+status+'</div></section>');
 const panel=$('#showroom');
 if(item){
  if(showroomArt.mount(panel,detail)){
   panel.querySelector('.sr-arrows').hidden=false;
   if(!notice)panel.querySelector('.sr-note').textContent='Görseli sürükleyerek ürünü döndür.'
  }
  $('#srBack').onclick=()=>{
   showroom(tab);
   $('#showroom [data-preview="'+detail+'"]').focus()
  };
  if(!notice)$('#srBack').focus({preventScroll:true})
 }
 $$('#shopTabs [data-tab]').forEach(el=>{
  active(el,el.dataset.tab===tab);
  el.onclick=()=>{
   showroom(el.dataset.tab);
   $('#shopTabs .active').focus({preventScroll:true})
  }
 });
 $$('#showroom [data-preview]').forEach(el=>el.onclick=()=>showroom(tab,el.dataset.preview));
 $$('#showroom [data-purchase]').forEach(el=>el.onclick=()=>{
  const [k,,cost]=list.find(([key])=>key===el.dataset.purchase);
  if(save.shop[k]||save.coins<cost)return;
  bookEntry(k,-cost);save.shop[k]=true;persist();wallet();shopRefresh();shopRoom?.build();
  showroom(tab,detail,title(k)+' satın alındı. Kasada '+money(save.coins)+' kaldı.');
  tone(650);
  const next=item?$('#srBack'):$('#showroom [data-preview="'+k+'"]');
  next.focus({preventScroll:true})
 });
 dialog.scrollTop=offset
}
