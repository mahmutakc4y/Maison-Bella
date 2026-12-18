import {
 $, $$, S, clamp, assets, faces, products, commissions, baseIndex, loadCast, loadImageResilient, createFallbackPicture,
 key, defaults, petFullness, serviceNames, avatarFields, lightFilters, themes, costs, upgrades, rooms, furniture, hours, art, pictures, dialog, brief, ring, icon, viewAngles
} from './data.js';
import { tone, initAudioControls } from './audio.js';
import { openService } from './services.js';
import { station, makeRoom } from './world.js';
import {
 sculpture, initSculpture, turnFace, setOrbitMode, visiblePhoto,
 actorName, faceProfile
} from './scene.js';
import {
 hideCursor, current, scale, pan, setPan, resetViewport, focusArea, toggleCompare, initPlayerControls
} from './player.js';
import {
 face, setFace, style, jewel, clip, layers, setMasks, preview, setPreview,
 eyesClosed, setEyesClosed, setEyes, applyAction, restore, render, evaluate, surface,
 compareSheet, reopen, report, wireReport, cancelSample, analyzeStrokeReaction
} from './paint.js';
import {
 toast, modal, active, confirmChange, showTray, productList,
 hideGuide, showGuide, options, sliders, toolsUI, progress, wallet, clientUI,
 bookEntry, slot, jobNumber, baseServicePrice, payout, calculateFinalBill, prestigeIncome, settle, rejectAppointment, priceOfferPanel, updateClock, evening,
 practicePanel, visitor, serviceFor, maxPrice, pastGuest, showroom, idealPhoto, initUIControls, reactClientThought, checkoutPanel
} from './ui.js';

let save;
try{save={...defaults,...JSON.parse(localStorage.getItem(key))}}catch{save={...defaults}}
save.shop??={};
save.supplies??={};
save.decor??={};
save.rooms??={};
save.avatar??={};
for(const [field,options] of Object.entries(avatarFields)){
 if(!options.slice(1).includes(save.avatar[field]))save.avatar[field]=options[1];
}
save.pets??={};
for(const state of Object.values(save.pets)){
 state.fullness??=100;
 state.fedAt??=Date.now()
}
save.food??=0;
export function levels(k){
 return save.supplies[k]??={stock:100,tool:100};
}
save.inChair??=!!save.booking.length;
save.tips??={};
save.ledger??=[];
if(save.dynamicFrom===undefined)save.dynamicFrom=save.inChair||save.booking.length||save.round%4?Math.floor(save.round/4)+1:Math.floor(save.round/4);
if(save.castFrom===undefined)save.castFrom=save.inChair||save.booking.length||save.round%4?Math.floor(save.round/4)+1:Math.floor(save.round/4);

let actions,redo=[],id=8,settings=products.map((p,k)=>({color:p.base,mode:[1,3,4,8].includes(k)?1:0,size:p.size,flow:82})),sym=true,lock=true,erase=false,blend=false;
let shopRoom,walking=false,skipWalk,flatSalon=false;
const job=()=>visitor().request,config=()=>settings[id],goal=()=>job()[3],done=v=>v>=.93;

function updateHunger(){
 const now=Date.now();
 let changed=false;
 for(const state of Object.values(save.pets)){
  const full=petFullness(state,now);
  if(full===state.fullness)continue;
  state.fullness=full;
  state.fedAt=now-(now-state.fedAt)%300000;
  changed=true
 }
 return changed
}
setInterval(()=>{if(updateHunger())persist()},60000);
function persist(){
 updateHunger();
 try{localStorage.setItem(key,JSON.stringify(save));$('#saveIssue').hidden=true}
 catch{$('#saveIssue').hidden=false}
}
function resetAllProgress(){
 try{localStorage.removeItem(key)}catch{}
 location.reload();
}

const accessory=()=>id===11||id===19;

function choose(k,color){
 if(station?.browsing){station.take(k,color,true);return}
 hideGuide();
 if(preview)toggleCompare();
 id=k;setOrbitMode(false);erase=blend=false;setPan(false);showTray(id>=12);
 if(eyesClosed&&[14,17].includes(id))setEyes(false);
 if(scale>1)focusArea();
 if(color!==undefined){config().color=color;config().hex=null}
 $$('#products .product').forEach((el,i)=>{el.classList.toggle('selected',i===id);el.setAttribute('aria-pressed',i===id)});
 if(id<20&&innerWidth<=900)$$('.product')[id].scrollIntoView({block:'nearest',inline:'center'});
 options();tone(320+k*22);
}

function wear(remove=false){
 commit({type:id===11?'jewel':'clip',value:remove?null:[config().color,config().mode]});options();
}
function prepareWand(){
 const i=blend?1:[0,0,0,1,1,2,3,2,4,5,0,0,5,2,1,2,1,3,2,0,0,0,0,2,2][id];
 const x=[195,480,753,1032,1318,1608][i],w=[358,162,136,134,184,150][i];
 const c=$('#wand').getContext('2d'),image=pictures.wands;
 c.clearRect(0,0,380,887);
 c.drawImage(image,(x-w/2)/1774*image.width,0,w/1774*image.width,image.height,190-w/2,0,w,887);
 if([0,1,4,5].includes(i)){
  c.save();c.globalCompositeOperation='source-atop';
  const color=config().hex||products[id].colors[config().color].hex;
  const g=c.createLinearGradient(0,0,0,[236,155,0,0,192,167][i]);
  g.addColorStop(0,color+'ad');g.addColorStop(.7,color+'65');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(0,0,380,210);c.restore();
 }
 c.canvas.hidden=!!sculpture||erase||!save.wand;
 c.canvas.style.height=[280,268,243,228,251,233][i]+'px';
}

function commission(){
 const [k,finish]=visitor().commission||[10,1],p=products[k];
 const label=k===10?face.styles[finish]:p.label+' · '+p.modes[finish];
 return {k,finish,label};
}
function earned(){
 if(save.mode)return false;
 const {k,finish}=commission();
 if(k===10)return style===finish;
 const task=goal().find(([t])=>t===k);
 if(!task||!done(evaluate(...task)))return false;
 if(k===11)return jewel?.[1]===finish;
 const layer=layers[k];
 if(!layer)return false;
 let sum=0,good=0;
 for(let i=0;i<layer.finish.length;i+=3){
  const a=layer.ink[4*i+3];sum+=a;if(layer.finish[i]===finish)good+=a;
 }
 return sum>0&&good/sum>.68;
}

function start(transient=false){
 station?.leave();
 setEyesClosed(false);setPreview(false);setOrbitMode(false);turnFace(0,0,true);$('#split').style.display='none';brief.classList.remove('open');
 setFace(faces[save.mode?save.model:job()[0]]);actions=save.mode?save.studio:save.booking;
 redo=[];setMasks({});restore(actions);sculpture?.seat();wallet();clientUI();
 if(save.mode)choose(8);else choose(...goal()[0]);
 settings[0].color=[3,8,1,2,3,1][baseIndex(faces.indexOf(face))];settings[12].color=[2,7,0,1,2,1][baseIndex(faces.indexOf(face))];
 resetViewport();if(!transient)persist();
 if(!save.mode&&save.inChair&&$('#shop').hidden)station?.ready();
}

function changed(lastAction=null){
 if(!layers[id])blend=false;
 const before=$$('.task.done').length;progress();toolsUI();persist();
 const newlyDone=$$('.task.done').length>before;
 if(newlyDone){sculpture?.react();tone(784);tone(1046,.1);toast('İstek tamamlandı  ✓')}
 if(lastAction)reactClientThought(analyzeStrokeReaction(lastAction,newlyDone));
}
function commit(a,drawn=false){
 if(preview)toggleCompare();
 if(!drawn){applyAction(a);render()}
 actions.push(a);redo=[];changed(a);
}
function historyStep(forward){
 if(current||!(forward?redo:actions).length)return;
 if(preview)toggleCompare();
 if(forward){const a=redo.pop();applyAction(a);actions.push(a);render()}
 else{redo.push(actions.pop());restore(actions)}
 changed();options();
}

function photo(size){
 const c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d');g.imageSmoothingQuality='high';g.filter=lightFilters[save.light];g.drawImage(visiblePhoto(),0,0,size,size);return c.toDataURL('image/jpeg',.9);
}
function download(){
 const a=document.createElement('a');a.download='Maison Bella - '+actorName()+'.png';const c=surface();c.filter=lightFilters[save.light];c.drawImage(visiblePhoto(),0,0);a.href=c.canvas.toDataURL();a.click();c.canvas.width=0;
}
function archive(score,img=photo(512)){
 save.album.unshift({name:actorName(),person:faceProfile(),model:faces.indexOf(face),tag:save.mode?'Serbest stil':job()[1],score,view:{...viewAngles},lighting:save.light,lids:eyesClosed,steps:structuredClone(actions.slice(Math.max(0,actions.findLastIndex(a=>a.type==='clear')))),img});
 save.album=save.album.slice(0,12);persist();
}

function multiplier(){
 const s=save.shop;return 1+(s.tools?.15:0)+(s.chair?.1:0)+(s.floor?.1:0)+(s.walls?.2:0)
}
function shopRefresh(){
 const f=visitor();
 $('#wishPeek img').src=idealPhoto||assets[faces[f.request[0]].key];
 $('#wishPeek').setAttribute('aria-label',f.name+' için referans fotoğrafı');
 $('#funds').textContent=save.coins+' ₺';
 const order=serviceFor();
 $('#shopName').textContent=f.name+' · '+(order?.name||job()[1]);
 updateClock();
 $('#work').textContent=save.inChair?'Koltuğa dön':'Müşteriyi al';
 $('#gear').textContent=order?.detail||(save.shop.tools?'Profesyonel set':'Yıpranmış set');
 const improvements=upgrades.filter(([k])=>save.shop[k]).length
  +furniture.filter(({key})=>save.decor[key]).length
  +rooms.filter(({key})=>save.rooms[key]).length;
 const totalImprovements=upgrades.length+furniture.length+rooms.length;
 $('#condition').innerHTML='<b>'+improvements+' / '+totalImprovements+'</b> yenileme<span>'+Array.from({length:totalImprovements},(_,i)=>'<i class="'+(i<improvements?'full':'')+'"></i>').join('')+'</span>';
}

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
 shopRoom?.show(job()[0],save.inChair&&!save.service);
 if(save.closing)evening()
}
function runWalk(enter,index,cash,name=visitor().name,rejected=false){
 station?.leave();shopRoom?.closeCoffeeSeat?.();shopRoom?.closeWindowView?.();$('#overObject').hidden=true;walking=true;$('#shop').hidden=false;$('#shop').classList.add('moving');$('#walkText').textContent=name+(enter?' içeri giriyor…':rejected?' teklifi reddetti ve ayrılıyor…':' ayrılıyor  ·  +'+cash+' ₺');
 shopRoom?.resize();
 const finish=()=>{
  if(!walking)return;walking=false;$('#shop').classList.remove('moving');
  if(enter){save.mode=0;save.inChair=true;$('#shop').hidden=true;start();station?.open(true)}
  else{start();enterRoom();if(!save.closing)$('#gear').textContent=rejected?'Teklif reddedildi · Sırada':'+'+cash+' ₺  ·  Sırada'}
 };
 skipWalk=()=>{shopRoom?.skip();finish()};
 if(shopRoom)shopRoom.walk(index,enter,finish,rejected);else finish()
}


export function setErase(v){ erase = v; }
export function setBlend(v){ blend = v; }
export function setShopRoom(v){ shopRoom = v; }

export {
 save, actions, redo, id, settings, job, config, goal, done, accessory,
 sym, lock, erase, blend, persist, resetAllProgress, choose, wear, prepareWand,
 commission, earned, start, changed, commit, historyStep,
 photo, download, archive, shopRoom, walking, flatSalon,
 multiplier, shopRefresh, storePanel, enterRoom, runWalk
};

initUIControls();
initPlayerControls();
initAudioControls();
$('#wandToggle').onclick=()=>{save.wand=!save.wand;toolsUI();persist();toast(save.wand?'Fırça görünümü açık':'Hassas imleç açık')};

$('#sym').onclick=()=>{sym=!sym;toolsUI()};
$('#lock').onclick=()=>{lock=!lock;toolsUI();toast(lock?'Fırça hedef bölgeyle sınırlı.':'Serbest fırça açık. Saç boyası saçta kalır.')};
$('#erase').onclick=()=>{blend=false;erase=!erase;toolsUI()};
$('#blend').onclick=()=>{
 if(accessory())return;
 if(!layers[id]&&!blend)return toast('Önce '+products[id].label.toLocaleLowerCase('tr-TR')+' uygula.');
 erase=false;blend=!blend;toolsUI();
 toast(blend?'Geçişleri yumuşatmak için fırçayı sürükle.':'Renk uygulama açık.');
};
$('#pan').onclick=()=>{setOrbitMode(false);setPan(!pan);toolsUI()};

$('#career').onclick=()=>{if(save.mode){enterRoom()}else brief.classList.toggle('open')};
function launchFreeMode(kind,index=save.model){
 if($('#shop').classList.contains('inside'))$('#tour').click();
 const targetIndex=((index%faces.length)+faces.length)%faces.length;
 if(kind==='makeup'){
  if(targetIndex!==save.model){save.studio=[];save.studioPerson=null}
  save.model=targetIndex;save.mode=1;$('#shop').hidden=true;start();return;
 }
 // Borrow the portrait renderer, keeping both the makeup draft and career booking intact.
 const draft={mode:save.mode,studio:save.studio,studioPerson:save.studioPerson};
 save.model=targetIndex;
 Object.assign(save,{mode:1,studio:[],studioPerson:null});
 $('#shop').hidden=false;
 try{start(true)}finally{Object.assign(save,draft)}
 const name=kind==='hair'?'Saç / Kuaför':'Tırnak / Manikür';
 openService(
  {kind,name,practice:true,guestIndex:targetIndex,detail:'Serbest çalışma · Model '+(targetIndex+1)+' / '+faces.length},
  faces[targetIndex].name,
  enterRoom,
  null,
  nextIndex=>launchFreeMode(kind,nextIndex)
 );
}
function practice(){
 practicePanel((kind,index)=>launchFreeMode(kind,index))
}
$('#free').onclick=practice;

$('#undo').onclick=()=>historyStep(false);$('#redo').onclick=()=>historyStep(true);
$('#reset').onclick=()=>{
 if(!actions.length)return toast('Henüz bir uygulama yok.');
 confirmChange('Görünüm sıfırlansın mı?','Tüm ürünler, küpeler ve saç modeli sıfırlanır. Bu işlemi geri alabilirsin.',()=>{commit({type:'clear'});options();dialog.close()});
};

function takePayment(money,rating,ticket,finalize){
 station?.leave();shopRoom?.closeCoffeeSeat?.();shopRoom?.closeWindowView?.();
 walking=true;skipWalk=null;
 $('#shop').hidden=false;$('#shop').classList.add('moving','paying');
 $('#overObject').hidden=true;
 checkoutPanel({money,rating,ticket,onComplete:(method,received)=>{
  $('#shop').classList.remove('paying');
  finalize(method,received);
 }})
}
function serve(order,makeup){
 if($('#shop').classList.contains('inside'))$('#tour').click();
 station?.leave();$('#shop').hidden=false;
 save.inChair=true;
 save.service??={kind:order.kind,step:0,color:0,shape:0,finish:0,makeup};
 persist();
 const guest=visitor(),ticket=save.round;
 openService(order,guest.name,enterRoom,(quality,depart)=>{
  const combo=save.service.makeup;
  const rating=combo?Math.round((combo.rating+quality)/2):quality;
  const extra=combo?.bonus||0;
  const {fee,tip,prestige,money}=calculateFinalBill(rating,{kind:order.kind,combo:!!combo,extra});
  const stars=rating>=93?3:rating>=72?2:rating>=45?1:0;
  modal('<h2>'+order.name+' · %'+rating+'</h2><p>'+guest.name+' · '+order.detail+'</p>'+
   (combo?'<p>Makyaj %'+combo.rating+' · Saç %'+quality+'</p>':'')+
   '<p>Hizmet '+fee+' ₺'+(tip?' · Bahşiş '+tip+' ₺':'')+(prestige?' · Prestij '+prestige+' ₺':'')+(extra?' · Ek istek '+extra+' ₺':'')+'</p><h3>Toplam '+money+' ₺</h3><button class="primary" id="servicePay">Ödemeye geç</button>');
  let paying=false;
  $('#servicePay').onclick=()=>{
   if(paying||ticket!==save.round)return;
   paying=true;dialog.close();depart();
   takePayment(money,rating,ticket,(method,received)=>{
    if(!settle(received,rating,extra,stars,method,tip))return;
    runWalk(false,guest.request[0],received,guest.name)
   })
  }
 })
}

$('#finish').onclick=()=>{
 if(station?.busy)return;
 hideGuide();
 if(preview)toggleCompare();
 const scores=progress()||[],rating=Math.round(100*scores.reduce((a,b)=>a+(done(b)?1:b),0)/(scores.length||1));
 const stars=rating>=93?3:rating>=72?2:rating>=45?1:0;
 const bonus=earned()&&rating>=72?25:0;
 const combo=!save.mode&&shopRoom&&serviceFor()?.kind==='combo';
 const bill=save.mode?{money:0,tip:0,prestige:0,fee:0}:calculateFinalBill(rating,{kind:'makeup',combo:false,extra:bonus});
 const {money,tip,prestige}=bill,ticket=save.round;
 const copy=save.mode?'Serbest stil':stars===3?'“Tam hayal ettiğim gibi oldu!”':stars===2?'“Çok güzel, birkaç küçük dokunuş daha olabilir.”':'“İsteklerime bir kez daha bakabilir miyiz?”';
 modal('<h2>'+actorName()+' <i>• '+(save.mode?'Serbest':job()[1])+'</i></h2><img class="result" src="'+photo(630)+'" alt="Son görünüm">'+
 (save.mode?'':'<div class="row"><h2 class="gold" style="margin:12px 0 0">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</h2><b>%'+rating+' memnuniyet</b><b>+'+money+' ₺</b></div>')+
 '<p>'+copy+(!save.mode&&tip?' <b>Yüksek kalite bahşişi olarak '+tip+' ₺ dahil.</b>':'')+(!save.mode&&prestige?' <b>Prestij geliri olarak '+prestige+' ₺ dahil.</b>':'')+(bonus?' <b>Ek istek için 25 ₺ dahil.</b>':'')+'</p>'+report(scores)+'<button id="sheet" class="secondary">'+icon('compare')+' Önce / Sonra fotoğrafını indir</button><div class="actions"><button id="back" class="secondary">Düzenle</button><button id="export" class="secondary">'+icon('download')+' PNG indir</button><button class="primary" id="next">'+(save.mode?'Portfolyoya ekle':combo?'Kuaföre geç':'Ödemeye geç')+'</button></div>');
 wireReport();$('#export').onclick=download;$('#back').onclick=()=>dialog.close();
 $('#next').onclick=()=>{
  if(ticket!==save.round||!dialog.open)return;
  if(save.mode){
   archive(null);dialog.close();tone(523);tone(659,.12);tone(784,.25);
   return toast('Portfolyona eklendi.');
  }
  if(combo){
   dialog.close();
   archive(rating);
   if(eyesClosed)setEyes(false);
   return serve(serviceFor(),{rating,bonus})
  }
  const departing=job()[0],departName=actorName();
  const result=photo(512);
  const finalize=(payment,received=money)=>{
   archive(rating,result);tone(523);tone(659,.12);tone(784,.25);
   if(eyesClosed)setEyes(false);
   if(!settle(received,rating,bonus,stars,payment,tip))return;
   shopRoom?.makeover();runWalk(false,departing,received,departName);
  };
  if(money<=0){dialog.close();finalize('');return}
  dialog.close();
  takePayment(money,rating,ticket,finalize);
 };
};
$('#gallery').onclick=()=>{
 modal('<h2>Portfolyo</h2><p>Son 12 görünüm burada saklanır. Fotoğraflara dokunarak büyütebilirsin.</p>'+(save.album.length?'<div class="photos">'+save.album.map(a=>'<button><img src="'+a.img+'" alt="">'+a.name+' · '+(a.score==null?'Serbest':'%'+a.score)+'</button>').join('')+'</div>':'<p>İlk görünümün için randevuyu tamamla veya serbest stilini kaydet.</p>'));
 $$('.photos button').forEach((b,i)=>b.onclick=()=>{
  const a=save.album[i];modal('<h2>'+a.name+'</h2><img class="result" alt="" src="'+a.img+'"><p>'+a.tag+'</p><div class="actions"><button id="list" class="secondary">Portfolyo</button><a download="Maison Bella '+a.name+'.jpg" class="primary" href="'+a.img+'">Fotoğrafı indir</a></div>'+(a.steps?'<button id="reopen" class="secondary">Serbest stüdyoda düzenle</button>':'')+'');
  if(a.steps)$('#reopen').onclick=()=>reopen(a);
  $('#list').onclick=()=>$('#gallery').click();
 });
};

$('#wallet').onclick=()=>{
 const k=save.rank,cost=costs[k];
 modal('<h2>Salonum</h2><div class="row"><b>'+icon('coin')+' '+save.coins+' ₺</b><b>Seviye '+(k+1)+'</b><b>★ '+save.stars+'</b></div><p>'+save.round+' randevu tamamladın. Gelir bonusun %'+k*15+'.</p><div class="line"></div><h3>Salon ışığı</h3><p>Işık seçimin fotoğraflara da yansır. Her yükseltme yeni bir ışık açar ve randevu gelirini %15 artırır.</p><div class="styles">'+themes.map((n,i)=>'<button class="style '+(save.light===i?'active':'')+'" '+(i>k?'disabled':'')+'>'+n+(i>k?' '+icon('lock'):'')+'</button>').join('')+'</div>'+(cost?'<div class="actions"><button id="buy" class="primary" '+(save.coins<cost?'disabled':'')+'>Salonu yükselt · '+cost+' ₺</button></div>':'<p>En üst seviyeye ulaştın.</p>'));
 const recent=save.ledger.filter(e=>e.type==='service').slice(0,16);
 if(recent.length)$('article').insertAdjacentHTML('beforeend','<div class="line"></div><h3>Son randevular</h3><div class="records">'+recent.map(e=>{
  const who=pastGuest(e),n=e.rating>=93?3:e.rating>=72?2:e.rating>=45?1:0;
  return '<div class="record"><img alt="" src="'+assets[faces[who.request[0]].key]+'"><span>'+who.name+'<small>'+(serviceNames[e.service]||who.request[1])+'</small></span><b>%'+e.rating+'</b><strong>'+'★'.repeat(n)+'☆'.repeat(3-n)+'</strong></div>'
 }).join('')+'</div>');
 $$('.styles button').filter(b=>dialog.contains(b)).forEach((b,i)=>b.onclick=()=>{save.light=i;wallet();persist();$('#wallet').click()});
 if(cost)$('#buy').onclick=()=>{bookEntry("light",-cost);save.rank++;save.light=save.rank;wallet();persist();tone(880);$('#wallet').click()};
};
$('#help').onclick=()=>modal('<h2>Stüdyo rehberi</h2><p><b>1. Müşteriyi dinle</b><br>Sehpadan ürüne tıklayarak eline al. Tab ile sehpaya dön. Referans fotoğrafını büyütüp incele. Altındaki renklerden birine dokunarak ürünü ve tonu seç. Hedef simgesi veya H tuşu uygulama alanını gösterir. Küçük ekranda istekleri görmek için küçük fotoğrafa dokun.</p><p><b>2. Fırçayı sürükle</b><br>Boyut ve yoğunluğu ayarla. Basınca duyarlı kalemde hafif bastırdığında iz incelir. Boyut düğmesiyle uç seç. M tuşu büyüteci, C tuşu renk atölyesini açar. Çil, sim ve kristalleri istediğin yere sür. Sınırla düğmesiyle hazır desenleri takip edebilirsin. Halka dolunca istek tamamlanır. Üst üste geçişlerle rengi artır. Bitiş seçimi sonraki fırça hareketlerine uygulanır.</p><p><b>3. Ayrıntıya in</b><br>Sağ fare tuşuyla sürükleyerek yüzü çevir. Q ve E tuşlarıyla açıyı değiştir. 0 ile karşıya dön. Göz simgesi veya G tuşuyla gözleri kapatıp aç. Fare tekerleği veya iki parmakla yakınlaş. El aracıyla kaydır. 1× düğmesi görünümü sıfırlar. Önce / Sonra çizgisini sürükleyerek karşılaştır.</p><p>F tuşuyla fırça görünümünü açıp kapat. Katmanlar simgesinden tek bir ürünü hafiflet veya kaldır.</p><p><b>Simetri</b> iki tarafı boyar. <b>Sınırla</b> taşmayı önler. <b>Dağıt</b> seçili ürünün renk geçişlerini yumuşatır. <b>Silgi</b> seçili ürünü temizler. Ctrl+Z geri alır, Ctrl+Y yineler.</p><p><b>4. Randevuyu bitir</b><br>Renk uyumu ve doğru bölgeleri boyaman puan kazandırır. Ek isteği tamamlayıp en az %72 memnuniyete ulaşırsan 25 ₺ kazanırsın. Kazancınla dükkânını geliştir. Yüksek çözünürlüklü PNG için bitirmeden önce indir. Serbest moddaki stil kataloğunda altı örnek makyajı inceleyebilirsin.</p><p>İlerleme bu tarayıcıda saklanır. Özel pencereyi kapatmak kayıtları silebilir.</p>');

$('.marque').prepend($('header .brand svg').cloneNode(true));
$('#wishPeek').onclick=()=>{
 const f=visitor(),order=serviceFor();
 modal('<h2>'+f.name+' <i>· '+(order?order.name+' · '+order.detail:f.request[1])+'</i></h2><img class="result referenceFull" alt="Referans fotoğrafı" src="'+idealPhoto+'"><div class="row"><b>'+hours[slot()]+'</b><b>Tarife ~'+baseServicePrice(jobNumber())+' ₺</b></div><button id="acceptGuest" class="primary">'+$('#work').textContent+'</button>');
 $('#acceptGuest').onclick=()=>{dialog.close();$('#work').click()}
};

$('#skip').onclick=()=>skipWalk?.();
$('#work').onclick=()=>{
 if(save.closing||walking||$('#service'))return;
 const order=serviceFor();
 if(save.inChair||save.service){
  if(shopRoom&&order&&(order.kind!=='combo'||save.service))return serve(order);
  $('#shop').hidden=true;save.mode=0;start();station?.open(true);return;
 }
 priceOfferPanel(
  offered=>{
   save.agreedPrice=offered;persist();
   if(shopRoom&&order&&order.kind!=='combo')return serve(order);
   runWalk(true,job()[0]);
  },
  offered=>{
   const departing=job()[0],departName=visitor().name;
   rejectAppointment(offered);
   runWalk(false,departing,0,departName,true);
  }
 );
};
$('#store').onclick=()=>storePanel();
$('#home').onclick=()=>{if(preview)toggleCompare();enterRoom()};
$('#practice').onclick=practice;
$('#angle').onclick=()=>shopRoom?.reset();
$('#speed').oninput=e=>{save.speed=+e.target.value;sliders();persist()};
$('#speed').value=save.speed||85;

async function boot(){
 const statusEl=$('#status'),progressEl=$('progress');
 // Convert any remaining embedded data URLs to short in-memory URLs; external paths are used directly.
 for(const [name,src] of Object.entries(assets)){
  if(!src.startsWith('data:'))continue;
  const raw=atob(src.split(',')[1]), bytes=new Uint8Array(raw.length);
  for(let k=0;k<raw.length;k++)bytes[k]=raw.charCodeAt(k);
  assets[name]=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
 }
 const resolveAsset=p=>{try{return new URL(p,document.baseURI).href}catch{return p}};
 document.documentElement.style.setProperty('--kit','url("'+resolveAsset(assets.kit)+'")');
 document.documentElement.style.setProperty('--details','url("'+resolveAsset(assets.details)+'")');
 productList();
 const baseFaces=faces.slice(0,6);
 const queue=['salon','details','wands',...baseFaces.flatMap(f=>[f.key,f.key+'2',f.key+'Lid',f.key+'Mask',f.key+'2Mask'])];
 const totalSteps=queue.length+16;
 let loaded=0,fallbackCount=0;
 const bumpProgress=()=>{if(progressEl)progressEl.value=clamp(++loaded/totalSteps)};
 // Limit concurrent image requests to avoid CDN/GitHub Pages throttling on slow connections.
 const CONCURRENCY=6;
 let cursor=0;
 async function worker(){
  while(cursor<queue.length){
   const n=queue[cursor++];
   const img=await loadImageResilient(assets[n],{timeoutMs:25000,retries:2});
   if(img){
    pictures[n]=img;
   }else{
    fallbackCount++;
    console.warn('Görsel yüklenemedi, yedek kullanılıyor:',n,assets[n]);
    const faceMeta=baseFaces.find(f=>n===f.key||n===f.key+'2'||n===f.key+'Lid');
    const fb=createFallbackPicture(n,faceMeta?.name||'');
    pictures[n]=fb;
    if(!n.endsWith('Mask')&&!n.endsWith('Lid')){
     try{assets[n]=fb.toDataURL('image/jpeg',.85)}catch{}
    }
   }
   bumpProgress();
  }
 }
 if(statusEl)statusEl.textContent='Portreler ve stüdyo yükleniyor…';
 await Promise.all(Array.from({length:Math.min(CONCURRENCY,queue.length)},worker));
 // If a secondary variant (hair2 or closed lids) fell back while the base portrait succeeded, borrow the base portrait.
 for(const f of baseFaces){
  if(pictures[f.key] instanceof HTMLImageElement){
   if(!(pictures[f.key+'2'] instanceof HTMLImageElement)){pictures[f.key+'2']=pictures[f.key];assets[f.key+'2']=assets[f.key]}
   if(!(pictures[f.key+'Lid'] instanceof HTMLImageElement)){pictures[f.key+'Lid']=pictures[f.key]}
  }
 }
 if(typeof loadCast==='function'){
  if(statusEl)statusEl.textContent='Müşteri kataloğu hazırlanıyor…';
  try{
   await loadCast(()=>bumpProgress());
  }catch(err){
   console.warn('Müşteri kataloğu kısmen yedekle yüklendi:',err);
  }
 }
 if(progressEl)progressEl.value=1;
 try{initSculpture()}catch(err){console.warn('3B yüz başlatılamadı, 2B modda devam ediliyor:',err)}
 start();
 enterRoom();
 document.body.dataset.ready='true';
 if(fallbackCount>0)console.warn(fallbackCount+' görsel yedek (fallback) ile yüklendi.');
}
boot().catch(err=>{
 console.error('Başlatma sırasında kurtarılabilir hata:',err);
 try{start();enterRoom()}catch(e){console.error(e)}
 document.body.dataset.ready='true';
});
