let shopRoom,walking=false,skipWalk,flatSalon=false;
save.shop??={};
save.inChair??=!!save.booking.length;
const upgrades=[
 ['tools','Profesyonel fırça seti',85,'Daha dengeli pigment, daha küçük uçlar ve tekerlekli servis arabası. Hizmet gelirine %15 ekler.'],
 ['chair','Yeni kuaför koltuğu',120,'Yırtık döşemeler değişir. Müşteri konforu gelirini %10 artırır.'],
 ['mirror','Işıklı ayna',155,'Kırık ayna yerine ampullü makyaj aynası. Yakınlaştırma 6 kata çıkar.'],
 ['edges','Hassas kontür seti',95,'Uç menüsünde kenar sertliğini değiştir. Yumuşak allıktan keskin dudak çizgisine geç.'],
 ['slant','Verev fırça',145,'İnce veya kalın çizgiler için yassı bir uç. Eğimi ve enini ayarla.'],
 ['air','Havalı makyaj tabancası',235,'Hafif çiller ve pudralı ten için ayarlanabilir püskürtme. Kompresör ve hortum dahildir.'],
 ['floor','Parke ve halı',190,'Çizilmiş zemini yeniler. Hizmet geliri %10 artar.'],
 ['walls','Duvar ve tezgâh',250,'Çatlakları onarır, dükkânı boyar ve tezgâhı yeniler. Hizmet geliri %20 artar.'],
 ['espresso','Espresso makinesi',320,'En az %80 memnuniyetle biten her randevuya 8 ₺ ekler.','advanced'],
 ['cabinet','Kozmetik vitrini',390,'En az dört ürün istenen randevularda %72 memnuniyete ulaşınca 15 ₺ ekler.','advanced'],
 ['camera','Stüdyo kamerası',475,'En az %95 memnuniyetle biten her randevuya 20 ₺ ekler.','advanced'],
 ['trophy','Altın kupa',560,'Ajandadaki hedefi tutturduğun her gün primine 40 ₺ ekler.','advanced']
];
function multiplier(){
 const s=save.shop;return 1+(s.tools?.15:0)+(s.chair?.1:0)+(s.floor?.1:0)+(s.walls?.2:0)
}
function shopRefresh(){
 const f=visitor();
 $('#wishPeek img').src=idealPhoto||assets[faces[f.request[0]].key];
 $('#wishPeek').setAttribute('aria-label',f.name+' için referans fotoğrafı');
 $('#funds').textContent=save.coins+' ₺';
 $('#shopName').textContent=f.name+' · '+job()[1];
 updateClock();
 $('#work').textContent=save.inChair?'Koltuğa dön':'Müşteriyi al';
 $('#gear').textContent=save.shop.tools?'Profesyonel set':'Yıpranmış set';
 const improvements=Object.keys(save.shop).length;
 $('#condition').innerHTML='<b>'+improvements+' / '+upgrades.length+'</b> yenileme<span>'+upgrades.map((u,i)=>'<i class="'+(i<improvements?'full':'')+'"></i>').join('')+'</span>';
}
$('.marque').prepend($('header .brand svg').cloneNode(true));
$('#wishPeek').onclick=()=>{
 const f=visitor();
 modal('<h2>'+f.name+' <i>· '+f.request[1]+'</i></h2><img class="result referenceFull" alt="Referans fotoğrafı" src="'+idealPhoto+'"><div class="row"><b>'+hours[slot()]+'</b><b>En fazla '+(payout(jobNumber())+25)+' ₺</b></div><button id="acceptGuest" class="primary">'+$('#work').textContent+'</button>');
 $('#acceptGuest').onclick=()=>{dialog.close();$('#work').click()}
};
function storePanel(tab='tools'){return showroom(tab)}
function enterRoom(){
 station?.leave();cancelSample();hideCursor();
 if(save.mode){save.mode=0;start();station?.leave()}
 $('#shop').hidden=false;shopRefresh();
 if(!shopRoom&&!flatSalon)try{shopRoom=makeRoom($('#world'))}catch(err){
  console.warn('WebGL salonu kullanılamıyor',err);flatSalon=true;
  $('#tour').hidden=$('#angle').hidden=true;
  const host=$('#world');host.classList.add('stillSalon');
  host.style.backgroundImage='linear-gradient(#26191d52,#26191d9d),url('+assets.salon+')';
  host.innerHTML='<section class="glass"><h2>Salon açık</h2><p>3B dükkân için tarayıcının donanım hızlandırmasını açıp oyunu yeniden yükle. Şimdi müşteri kabul edebilir ve makyaj yapabilirsin.</p></section>'
 }
 shopRoom?.show(job()[0],save.inChair);
 if(save.closing)evening()
}
function runWalk(enter,index,cash,name=visitor().name){
 station?.leave();$('#overObject').hidden=true;walking=true;$('#shop').hidden=false;$('#shop').classList.add('moving');$('#walkText').textContent=name+(enter?' içeri giriyor…':' ayrılıyor  ·  +'+cash+' ₺');
 shopRoom?.resize();
 const finish=()=>{
  if(!walking)return;walking=false;$('#shop').classList.remove('moving');
  if(enter){save.mode=0;save.inChair=true;$('#shop').hidden=true;start();station?.open(true)}
  else{start();enterRoom();if(!save.closing)$('#gear').textContent='+'+cash+' ₺  ·  Sırada'}
 };
 skipWalk=()=>{shopRoom?.skip();finish()};
 if(shopRoom)shopRoom.walk(index,enter,finish);else finish()
}
$('#skip').onclick=()=>skipWalk?.();
$('#work').onclick=()=>{
 if(save.closing||walking)return;
 if(save.inChair){$('#shop').hidden=true;save.mode=0;start();station?.open(true)}
 else runWalk(true,job()[0])
};
$('#store').onclick=()=>storePanel();
$('#home').onclick=()=>{if(preview)toggleCompare();enterRoom()};
$('#practice').onclick=()=>{$('#shop').hidden=true;save.mode=1;start()};
$('#angle').onclick=()=>shopRoom?.reset();
$('#speed').oninput=e=>{save.speed=+e.target.value;sliders();persist()};
$('#speed').value=save.speed||85;


// Tips are remembered per product. The studio can demo all three without purchases.
save.tips??={};
const canUse=k=>save.mode||save.shop[k];
function tipParams(){
 const t=save.tips[id]||{};
 if(t.point===2&&canUse('air'))return {point:2,dust:t.dust??54,seed:(actions?.length||0)*13784639};
 const p=canUse('edges')&&t.hard!==undefined?{hard:t.hard/100}:{};
 if(t.point===1&&canUse('slant'))return {...p,point:1,angle:t.angle??-42,width:t.width??32};
 return {...p,point:0}
}
function tipPreview(){
 const c=$('#sample').getContext('2d'),sample=c.createImageData(400,102),q=tipParams();
 const hard=q.point===2?0:(q.hard??(erase||blend?.48:hardness[id]));
 const r=(q.angle||0)*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r),ratio=100/(q.width||100);
 const color=parseInt((config().hex||products[id].colors[config().color].hex).slice(1),16);
 for(let j=0;j<102;j++)for(let i=0;i<400;i++){
  let dist=1;
  for(let k=0;k<=150;k++){
   const x=i-(k===0?57:121+1.64*k),y=j-(k===0?51:51+17*Math.sin(k*.041)),a=x*cos+y*sin,b=(y*cos-x*sin)*ratio;
   dist=Math.min(dist,(a*a+b*b)/(k===0?1936:625))
  }
  const n=j*400+i,p=n*4;
  sample.data[p]=color>>16;sample.data[p+1]=(color>>8)&255;sample.data[p+2]=color&255;
  sample.data[p+3]=255*tipDensity(q,clamp((1-Math.sqrt(dist))/(1-hard)),n)
 }
 c.putImageData(sample,0,0)
}
function tipPanel(){
 const t=save.tips[id]??={},q=tipParams();
 const slide=(label,key,min,max,value)=>'<label><span>'+label+'</span><input type="range" id="tip'+key+'" data-adjust="'+key.toLowerCase()+'" min="'+min+'" max="'+max+'" value="'+value+'"><output></output></label>';
 const locked=!(canUse('air')&&canUse('slant')&&canUse('edges'));
 modal('<h2>'+products[id].label+' · Fırça ucu</h2><div id="tipChoices" class="choices">'+['Yuvarlak','Verev','Sprey'].map((name,i)=>{
  const enabled=!i||canUse(i===1?'slant':'air');
  return '<button data-point="'+i+'" '+(enabled?'':'disabled')+'>'+name+(enabled?'':icon('lock'))+'</button>'
 }).join('')+'</div><canvas id="sample" width="400" height="102"></canvas><div id="tipSettings">'+
 (q.point===1?slide('Açı','Angle',-90,90,q.angle)+slide('En','Width',8,92,q.width):'')+
 (q.point===2?slide('Tanecik','Dust',0,100,q.dust):canUse('edges')?slide('Sertlik','Hard',0,99,t.hard??Math.round(hardness[id]*100)):'<p>Hassas kontür setiyle kenar sertliğini değiştirebilirsin.</p>')+'</div>'+
 (locked?'<p>Yeni uçları dükkândaki Ekipman bölümünden alabilir veya Serbest modda deneyebilirsin.</p>':'<p>Her ürünün uç ayarı ayrı kaydedilir. Boyutu ve yoğunluğu çantadan değiştirebilirsin.</p>')+
 '<div class="actions"><button class="secondary" id="defaultTip">Sıfırla</button><button class="primary" id="useTip">Tamam</button></div>');
 $$('#tipChoices button').forEach((el,i)=>{active(el,q.point===i);el.onclick=()=>{t.point=i;persist();toolsUI();tipPanel()}});
 $$('#tipSettings input').forEach(el=>el.oninput=()=>{t[el.dataset.adjust]=+el.value;sliders();tipPreview();persist()});
 $('#defaultTip').onclick=()=>{delete save.tips[id];toolsUI();persist();tipPanel()};
 $('#useTip').onclick=()=>dialog.close();
 sliders();tipPreview()
}
$('#tipPick').onclick=tipPanel;


save.ledger??=[];
function bookEntry(type,amount,rating=0,bonus=0){
 save.coins+=amount;
 save.ledger.unshift({type,amount,rating,bonus,round:save.round,job:jobNumber()});
 save.ledger.length=Math.min(96,save.ledger.length)
}
function tillPanel(day=Math.floor(save.round/4)){
 const all=save.ledger.filter(e=>Math.floor(e.round/4)===day);
 const earned=all.reduce((n,e)=>n+Math.max(0,e.amount),0);
 const spent=all.reduce((n,e)=>n+Math.max(0,-e.amount),0);
 const bill=e=>{
  const info=pastGuest(e),[index,title]=info.request,client=customerData(info);
  const service=e.type==='service';
  const caption=service?client.name+' · '+title:e.type==='challenge'?'Gün sonu primi':e.type==='light'?'Salon ışığı':upgrades.find(a=>a[0]===e.type)?.[1]||'Ekipman';
  return '<div class="row bill"><span>'+caption+(service?'<small>%'+e.rating+' memnuniyet'+(e.bonus?' · Ek istek +25 ₺':'')+'</small>':'')+'</span><b class="'+(e.amount<0?'outgoing':'gold')+'">'+(e.amount>0?'+':'')+e.amount+' ₺</b></div>'
 };
 modal('<h2>Kasa defteri</h2><div class="row"><b>Bakiye</b><h3 class="gold">'+save.coins.toLocaleString('tr-TR')+' ₺</h3></div>'+
 '<div class="row daybar"><button id="lastDay" aria-label="Önceki gün" '+(!day||!save.ledger.some(e=>Math.floor(e.round/4)<day)?'disabled':'')+'>'+icon('left')+'</button><b>Gün '+(day+1)+'</b><button id="laterDay" aria-label="Sonraki gün" '+(day>=Math.floor(save.round/4)?'disabled':'')+'>'+icon('right')+'</button></div>'+
 '<div class="row ledger"><span>Gelir<b>'+earned+' ₺</b></span><span>Gider<b>'+spent+' ₺</b></span><span>Net<b>'+(earned-spent)+' ₺</b></span></div>'+
 (all.length?all.map(bill).join(''):'<p>Bu gün için henüz kayıt yok.</p>')+
 '<p>Son 96 işlem gösterilir. Her dört randevuda yeni bir güne geçersin.</p><button class="secondary" id="fromTill">Ekipman & tadilat</button>');
 $('#lastDay').onclick=()=>tillPanel(day-1);$('#laterDay').onclick=()=>tillPanel(day+1);
 $('#fromTill').onclick=()=>storePanel()
}
$('#funds').onclick=()=>tillPanel();

// Keep the opening view playable. Help is always available without a forced tutorial.
$('#shopHelp').onclick=()=>{
 modal('<h2>Dükkân rehberi</h2>'+
 '<section class="how"><h3>İlk müşterin</h3><p>Müşteriyi al düğmesine tıkla. Koltuğun yanındaki sehpadan bir ürüne dokun. Tab ile sehpaya dön. Referans fotoğrafının altındaki ürün simgeleri doğru tonu seçer. Yüzün üzerinde basılı tutup sürükle. H tuşu hedefi gösterir.</p></section>'+
 '<section class="how"><h3>İnce işçilik</h3><p>Sağ tuşla sürükleyerek yüzü çevir, tekerlekle yaklaş. Telefonda 3B döndürme simgesini ve iki parmağını kullan. M büyüteci, C renk atölyesini açar. Serbestçe boyayabilirsin. Simetri ve Sınırla isteğe bağlıdır.</p></section>'+
 '<section class="how"><h3>Kazancın</h3><p>Görünümü bitir ile sonucu incele. Randevuyu bitir ile ücreti al. İlk profesyonel fırça seti 85 ₺. Ek istek primi için en az %72 uyum gerekir. Satın aldığın uçları Boyut menüsünden seçebilirsin. Prestij sekmesindeki ürünlerle aynı randevuda birden fazla prim kazanabilirsin.</p></section>'+
 '<section class="how"><h3>Salonun</h3><p>Tabelaya basarak adını değiştir. Ajanda ile dört randevuyu sırala ve ilk müşteriden önce prim hedefini seç. Kasada gelirini ve harcamalarını izle.'+
 (flatSalon?'':' Dükkânı gez ile içeri gir. WASD veya sol alttaki oklarla yürü, sürükleyerek etrafına bak.')+'</p></section>'+
 '<div class="actions"><button class="secondary" id="helpAgenda">Ajanda</button><button class="primary" id="helpWork">'+$('#work').textContent+'</button></div>');
 $('#helpAgenda').onclick=schedulePanel;
 $('#helpWork').onclick=()=>{dialog.close();$('#work').click()}
};
