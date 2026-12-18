import {
 $, $$, S, clamp, assets, faces, products, requests, visit,
 upgrades, hours, contracts, salonStock, serviceBrief, serviceNames, lightFilters, themes, costs, icons, icon,
 hardness, order, art, dialog, brief, stage, ring, opts, visitCache, MAX_PETS, petFullness, petCritical, pets, collars, avatarFields, rooms, furniture, supplies, clientThoughts, cashValues, drawerStock, changeReplies, priceReplies, customerBudget
} from './data.js';
import {
 tone, petSound, petWarning, playing, getRadioState, toggleRadio, selectTrack, nextTrack, prevTrack,
 setRadioVolume, onRadioChange
} from './audio.js';
import { station } from './world.js';
import { sculpture, orbitMode, isTurned, actorName, startingStyle } from './scene.js';
import {
 penHover, hideCursor, updateCursor, scale, pan, space, focusArea, toggleCompare
} from './player.js';
import {
 face, style, setStyle, jewel, clip, layers, masks, setMasks, mask,
 preview, eyesClosed, setEyesClosed, setEyes, setBase, render, evaluate,
 applyLook, lookbook, line, tipDensity, mixPanel, sampling, cancelSample,
 snapshotPaintState, restorePaintState
} from './paint.js';
import {
 save, levels, actions, redo, id, settings, job, config, goal, done, accessory,
 sym, lock, erase, blend, setErase, setBlend, persist, resetAllProgress, choose, wear, prepareWand,
 commission, earned, start, commit, photo, shopRoom, flatSalon,
 multiplier, shopRefresh, storePanel, enterRoom, runWalk
} from './main.js';

let delay;

function toast(message){
 clearTimeout(delay);$('#tip').textContent=message;$('#tip').classList.add('show');
 delay=setTimeout(()=>$('#tip').classList.remove('show'),2800);
}

function modal(html){
 cancelSample();hideCursor();
 if(preview)toggleCompare();
 $('article').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}

function active(el,test){
 el.classList.toggle('active',test);el.setAttribute('aria-pressed',!!test);
}

function sprite(k){
 const extra=k>=12;
 return '<b style="'+(extra?'background-image:var(--details);background-size:400% 200%;':'')+'background-position:'+((k%4)*100/3)+'% '+Math.floor((extra?k-12:k)/4)*(extra?100:50)+'%"></b>';
}
function showTray(extra){
 $('#products').classList.toggle('extra',extra);
 active($('#basic'),!extra);active($('#detail'),extra);
}

function productList(){
 $('#products').innerHTML=products.slice(0,20).map((p,k)=>'<button class="product" title="'+p.tip+'">'+sprite(k)+p.label+'</button>').join('');
 $$('.product').forEach((el,k)=>el.onclick=()=>choose(k));
}

let timerGuide;
function hideGuide(){clearTimeout(timerGuide);if($('#guide').classList.contains('visible')){$('#guide').classList.remove('visible');sculpture?.paint(false)}}
function showGuide(){
 if(station?.busy||station?.browsing)return;
 if(preview)toggleCompare();
 if(accessory()||id>=23)return toast(products[id].tip);
 if(eyesClosed&&[14,17].includes(id))setEyes(false);
 const g=$('#guide').getContext('2d'),image=g.createImageData(S,S),data=image.data,m=mask(id,config().mode);
 for(let i=0;i<m.length;i++){
  if(!m[i])continue;
  const j=i*4;
  data[j]=255;data[j+1]=239;data[j+2]=151;data[j+3]=Math.min(210,m[i]*.68+45);
 }
 g.putImageData(image,0,0);g.canvas.classList.add('visible');sculpture?.paint(false);
 clearTimeout(timerGuide);timerGuide=setTimeout(hideGuide,2600);
}

function options(){
 const p=products[id],s=config(),shade=p.colors[s.color];
 let html='<div class="row"><h3>'+p.label+'</h3><small class="shade">'+(accessory()?shade.name:'<button title="Renk atölyesi (C)" id="paletteLab">'+icon('palette')+'<span>'+(s.hex?'Özel ton':shade.name)+'</span></button>')+(!accessory()?'<input type="color" title="Kendi tonunu karıştır" aria-label="Özel ton" value="'+(s.hex||shade.hex)+'">':'')+'</small></div>';
 if(id===10)html+='<div class="styles">'+face.styles.map((t,k)=>'<button class="style '+(style===k?'active':'')+'"><img src="'+assets[face.key+(k?'2':'')]+'" alt="">'+t+'</button>').join('')+'</div>';
 html+='<div class="palette">'+p.colors.map(({name,hex},i)=>'<button class="swatch '+(!s.hex&&i===s.color?'active':'')+'" aria-label="'+name+'" title="'+name+'" style="background-color:'+hex+'"></button>').join('')+'</div>';
 html+='<div class="choices">'+p.modes.map((label,m)=>'<button class="'+(m===s.mode?'active':'')+'">'+label+'</button>').join('')+'</div>';
 if(accessory())html+='<p>'+p.tip+'</p><button id="wear" class="primary">'+(id===19?(clip?'Tokayı çıkar':'Tokayı tak'):(jewel?'Küpeleri çıkar':'Küpeleri tak'))+'</button>';
 if(id>=20)html='<h3>'+p.label+'</h3><p>'+p.tip+'</p>';
 if(!save.mode&&supplies[id].tool)html+='<button id="supplyStatus" title="Sarf Malzeme & Yenileme"></button>';
 opts.innerHTML=html;
 if($('#supplyStatus'))$('#supplyStatus').onclick=()=>showroom('supplies');
 $$('.swatch').forEach((el,k)=>el.onclick=()=>{s.color=k;s.hex=null;setErase(false);setBlend(false);if(accessory())wear();else options();tone(520+20*k)});
 $$('#options .choices button').forEach((el,k)=>el.onclick=()=>{s.mode=k;if(accessory())wear();else options()});
 $$('#options .style').forEach((el,k)=>el.onclick=()=>{
  if(style===k)return;
  const change=()=>{commit({type:'style',value:k});options();dialog.close()};
  if(layers[10]){modal('<h2>Saç modeli değişsin mi?</h2><p>Yeni modelde saç boyası temizlenir. Makyajın korunur.</p><button class="primary" id="change">Modeli değiştir</button>');$('#change').onclick=change}
  else change();
 });
 opts.insertAdjacentHTML('afterbegin','<details '+(id>=20?'open':'')+'><summary style="cursor:pointer">Cilt Bakımı ve Kaş · isteğe bağlı</summary><div class="choices" style="flex-wrap:wrap">'+products.slice(20).map((tool,i)=>'<button data-care="'+(20+i)+'" class="'+(id===20+i?'active':'')+'">'+tool.label+'</button>').join('')+'</div></details>');
 $$('[data-care]').forEach(el=>el.onclick=()=>choose(+el.dataset.care));
 if(id<20&&!accessory())$('#paletteLab').onclick=()=>mixPanel();
 if(id<20&&!accessory())$('#options input[type=color]').onchange=e=>{s.hex=e.target.value;setErase(false);setBlend(false);options()};
 if(accessory())$('#wear').onclick=()=>wear(!!(id===11?jewel:clip));
 $$('.task').forEach((el,i)=>el.classList.toggle('chosen',goal()[i][0]===id));
 $('#brush').hidden=accessory();
 $('#lock').disabled=[10,14,17].includes(id);
 active($('#lock'),lock||$('#lock').disabled);
 $('#radius').min=save.shop.tools||save.mode?1:6;$('#radius').value=s.size;s.size=+$('#radius').value;$('#flow').value=s.flow;sliders();toolsUI();
}

function sliders(){
 for(let el of $$('input[type=range]')){
  el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%');
  el.nextElementSibling.textContent=el.id==='radius'?el.value:el.id==='tipAngle'?el.value+'°':'%'+el.value;
 }
}

function percent(value){
 return value>0?Math.max(1,Math.floor(value)):0;
}
function supplyStatus(){
 const status=$('#supplyStatus');
 if(!status)return;
 const {stock,tool}=levels(id);
 const label=supplies[id].stock?(stock?'Stok %'+percent(stock):'Tükendi')+' · ':'';
 status.textContent=label+(id>=23?'Araç':'Fırça')+' %'+percent(tool)+(tool<25?' · Yıprandı':'')+' ↗';
 status.classList.toggle('low',stock<15||tool<25);
}
function toolsUI(){
 supplyStatus();
 cancelSample();
 $('#tipPick').textContent=['Boyut ▾','Verev ▾','Sprey ▾'][tipParams().point];
 $('#tipPick').disabled=accessory();
 prepareWand();active($('#wandToggle'),save.wand);
 active($('#sym'),sym);active($('#lock'),lock||$('#lock').disabled);active($('#erase'),erase);active($('#blend'),blend);active($('#pan'),pan);
 hideGuide();active($('#eyes'),eyesClosed);$('#eyes').innerHTML=icon(eyesClosed?'lid':'eye');
 $('#eyes').title=(eyesClosed?'Gözleri aç':'Gözleri kapat')+' (G)';$('#eyes').setAttribute('aria-label',$('#eyes').title);
 active($('#compare'),preview);$('#undo').disabled=!actions.length;$('#redo').disabled=!redo.length;
 active($('#turnMode'),orbitMode);stage.style.cursor=preview?'ew-resize':pan||space||orbitMode?'grab':accessory()?'default':'crosshair';
 hideCursor();active($('#lens'),save.lens);
}

function progress(){
 if(save.mode)return;
 const scores=goal().map(pair=>evaluate(...pair));
 $$('.task').forEach((el,i)=>{
  const complete=done(scores[i]);
  el.classList.toggle('done',complete);
  const m=el.querySelector('.meter');m.style.setProperty('--pct',Math.round(100*scores[i])+'%');m.innerHTML=complete?icon('check'):'';
  el.title=el.getAttribute('aria-label')+' • %'+Math.round(scores[i]*100);
 });
 const match=Math.round(scores.reduce((sum,v)=>sum+(done(v)?1:v),0)*100/scores.length);
 if($('#likeness')){$('#likeness').textContent='%'+match;$('.wishTrack i').style.width=match+'%'}
 const extra=$('#bonus');
 if(extra){
  const won=earned()&&match>=72;extra.classList.toggle('won',won);
  extra.querySelector('b').innerHTML=won?icon('check')+' +25':'+25';
 }
 $('#count').textContent=scores.filter(done).length+' / '+scores.length;
 return scores;
}
function wallet(){
 $('#wallet span').textContent=save.coins.toLocaleString('tr-TR')+' ₺';
 $('#wallet').title='Salonum • Seviye '+(save.rank+1);
 art.style.filter=$('#sculpt').style.filter=lightFilters[save.light];
 $('#salon').style.backgroundImage='url('+assets.salon+')';
 $('#salon').style.filter=['none','saturate(1.28) hue-rotate(-12deg)','brightness(1.18) saturate(.7)','hue-rotate(-32deg) brightness(.84)'][save.light];
}
function ensureStageGuestNav(){
 const mainEl=$('main');
 if(!mainEl)return null;
 let prev=$('#freePrevGuest'),next=$('#freeNextGuest');
 if(!prev){
  prev=document.createElement('button');
  prev.id='freePrevGuest';prev.type='button';prev.className='guestNavBtn prev';
  prev.title='Önceki müşteri';prev.setAttribute('aria-label','Önceki müşteri');
  prev.innerHTML=icon('left');
  mainEl.appendChild(prev);
 }
 if(!next){
  next=document.createElement('button');
  next.id='freeNextGuest';next.type='button';next.className='guestNavBtn next';
  next.title='Sonraki müşteri';next.setAttribute('aria-label','Sonraki müşteri');
  next.innerHTML=icon('right');
  mainEl.appendChild(next);
 }
 return {prev,next};
}
export function practicePanel(begin){
 const services=[
  ['makeup','Makyaj','brush','Tüm ürünler, fırça uçları ve 3B yüz stüdyosu'],
  ['hair','Saç / Kuaför','spark','Yıkama, bakım, boya, kesim ve şekillendirme'],
  ['nails','Tırnak / Manikür','palette','Törpü, oje, bitiş, taş süsleme ve UV kurutma']
 ];
 modal('<section id="practiceMenu">'+
  '<div class="tag">'+icon('spark')+' Serbest çalışma</div>'+
  '<h2>Hizmet Seçimi</h2>'+
  '<p class="pm-lead">Stok ve bütçe sınırı olmadan özgürce çalış. Sahnede oklarla müşteriler arasında tek tek geçiş yapabilirsin.</p>'+
  '<div class="pm-cards">'+services.map(([key,name,symbol,desc])=>
   '<button type="button" class="pm-card" data-practice="'+key+'" '+(key!=='makeup'&&!shopRoom?'disabled':'')+'>'+
    '<span class="pm-ico">'+icon(symbol)+'</span>'+
    '<span class="pm-copy"><b>'+name+'</b><small>'+desc+'</small></span>'+
    '<span class="pm-go">'+icon('right')+'</span>'+
   '</button>'
  ).join('')+'</div>'+
  (!shopRoom?'<p class="pm-note">Saç ve manikür hizmetleri için WebGL gerekiyor.</p>':'')+
 '</section>');
 $$('[data-practice]').forEach(el=>el.onclick=()=>{
  const kind=el.dataset.practice;
  dialog.close();
  begin(kind,save.model);
 });
}
function switchFreeMakeupGuest(step){
 const nextIdx=(save.model+faces.length+step)%faces.length;
 const apply=()=>{
  save.model=nextIdx;save.studioPerson=null;save.studio=[];
  if(dialog.open)dialog.close();
  tone(540);
  start();
 };
 if(actions.length)confirmChange('Müşteri değişsin mi?','Mevcut serbest çalışmanın yerini yeni müşteri alacak. Randevun korunur.',apply);
 else apply();
}
function clientUI(){
 active($('#career'),!save.mode);active($('#free'),!!save.mode);
 const nav=ensureStageGuestNav();
 if(nav){
  const showStageNav=!!(save.mode&&$('#shop').hidden);
  nav.prev.hidden=nav.next.hidden=!showStageNav;
  nav.prev.onclick=()=>switchFreeMakeupGuest(-1);
  nav.next.onclick=()=>switchFreeMakeupGuest(1);
 }
 if(save.mode){
  const idx=save.studioPerson?'Özel yüz':'Model '+(save.model+1)+' / '+faces.length;
  brief.innerHTML='<div id="freeCard">'+
   '<div class="tag">'+icon('spark')+' Serbest · Makyaj</div>'+
   '<h1>'+actorName()+'</h1>'+
   '<div class="subtitle">'+idx+' · Stok sınırsız</div>'+
   '<p class="fc-hint">Müşteri değiştirmek için sahnedeki <b>&lt;</b> ve <b>&gt;</b> oklarını kullan.</p>'+
   '<div class="fc-actions">'+
    '<button type="button" id="freeSwitchService" class="secondary">'+icon('brush')+' Hizmet seç</button>'+
    '<button type="button" id="looks" class="secondary">'+icon('spark')+' Stil kataloğu</button>'+
    '<button type="button" id="randomGuest" class="secondary">'+icon('orbit')+' Rastgele yüz</button>'+
   '</div>'+
  '</div>';
  $('#freeSwitchService').onclick=()=>$('#free').click();
  $('#looks').onclick=lookbook;
  $('#randomGuest').onclick=()=>{
   const roll=()=>{const v=visit(1+Math.floor(Math.random()*1000000),Math.floor(Math.random()*16));save.model=v.request[0];save.studioPerson=v;save.studio=[];if(dialog.open)dialog.close();start()};
   if(actions.length)confirmChange('Yeni yüz oluşturulsun mu?','Serbest çalışmanın yerini yeni yüz alacak. Randevun korunur.',roll);else roll()
  };
 }else{
  photoBrief();
 }
 $('#finish').innerHTML=icon(save.mode?'download':'arrow')+(save.mode?'Görünümü kaydet':'Görünümü bitir');
 greetClientThought();
}

function layerPanel(){
 const visible=order.filter(i=>layers[i]).reverse();
 modal('<h2>Makyaj katmanları</h2><p>Uyguladığın ürünleri ayrı ayrı düzenle. Bir katmanı gizlemek için yoğunluğu sıfıra indir.</p>'+
 (visible.length?visible.map(i=>'<div class="layer" data-layer="'+i+'"><button class="product">'+sprite(i)+'</button><div>'+products[i].label+'<label><input type="range" aria-label="'+products[i].label+' katmanı" min="0" max="100" value="'+Math.round(100*(layers[i].opacity??1))+'"><output></output></label></div><button class="wipe" title="Katmanı sil">'+icon('x')+'</button></div>').join(''):'<p>Fırçayı kullandığında ürünler burada görünür.</p>')+
 '<div class="actions"><button class="secondary" id="resetAll">Tümünü sıfırla</button><button class="primary" id="layerReturn">Stüdyoya dön</button></div>');
 for(let row of $$('.layer')){
  const k=+row.dataset.layer,range=row.querySelector('input');
  row.querySelector('.product').onclick=()=>{dialog.close();choose(k)};
  row.querySelector('.wipe').onclick=()=>{commit({type:'wipe',id:k});layerPanel()};
  range.oninput=()=>{layers[k].opacity=+range.value/100;sliders();render()};
  range.onchange=()=>commit({type:'opacity',id:k,value:+range.value/100},true);
 }
 $('#layerReturn').onclick=()=>dialog.close();
 $('#resetAll').onclick=()=>{dialog.close();$('#reset').click()};sliders();
}

function confirmChange(title,copy,fn){
 modal('<h2>'+title+'</h2><p>'+copy+'</p><div class="actions"><button class="secondary" id="cancel">Vazgeç</button><button class="primary" id="ok">Devam et</button></div>');
 $('#ok').onclick=fn;$('#cancel').onclick=()=>dialog.close();
}

function settingsPanel(){
 modal('<h2>Ayarlar</h2>'+
 '<p>Müzik, dükkân adı ve kayıt ayarlarını buradan yönetebilirsin.</p>'+
 '<div class="actions"><button class="secondary" id="settingsMusic">'+icon(playing?'music':'muted')+' Müzik ve ses: '+(playing?'Açık':'Kapalı')+'</button><button class="secondary" id="settingsSign">Dükkân adını değiştir</button></div>'+
 '<div class="line"></div>'+
 '<p><small>Makyajda fare tekerleği fırça boyutunu değiştirir; sağ tık + tekerlek veya touchpad kıstırma yakınlaştırır; iki parmakla kaydırma kamerayı hareket ettirir.</small></p>'+
 '<div class="line"></div>'+
 '<div class="actions"><button class="secondary" id="resetProgress">Tüm İlerlemeyi Sıfırla</button><button class="primary" id="closeSettings">Kapat</button></div>');
 $('#settingsMusic').onclick=()=>{$('#music').click();settingsPanel()};
 $('#settingsSign').onclick=()=>$('#salonName').click();
 $('#closeSettings').onclick=()=>dialog.close();
 $('#resetProgress').onclick=()=>{
  confirmChange(
   'Tüm ilerleme sıfırlansın mı?',
   'Kazanılan para, salon yenilemeleri, portfolyo ve tüm randevu geçmişi kalıcı olarak silinecek. Bu işlem geri alınamaz.',
   ()=>{dialog.close();resetAllProgress()}
  );
  $('#cancel').onclick=settingsPanel;
 };
}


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

function bookEntry(type,amount,rating=0,bonus=0,payment=''){
 save.coins+=amount;
 const entry={type,amount,rating,bonus,round:save.round,job:jobNumber()};
 if(type==='service'&&save.service)entry.service=save.service.kind;
 if(payment)entry.payment=payment;
 save.ledger.unshift(entry);
 save.ledger.length=Math.min(96,save.ledger.length)
}
function tillPanel(day=currentDay()){
 const all=save.ledger.filter(e=>dayOf(e.round)===day);
 const earned=all.reduce((n,e)=>n+Math.max(0,e.amount),0);
 const spent=all.reduce((n,e)=>n+Math.max(0,-e.amount),0);
 const bill=e=>{
  const info=pastGuest(e),[index,title]=info.request,client=customerData(info);
  const service=e.type==='service',rejected=e.type==='rejected';
  const caption=service||rejected?client.name+' · '+(serviceNames[e.service]||title):e.type==='challenge'?'Gün sonu primi':e.type==='light'?'Salon ışığı':expenseNames[e.type]||upgrades.find(a=>a[0]===e.type)?.[1]||'Ekipman';
  const payTag=e.payment==='card'?' · Kart':e.payment==='cash'?' · Nakit':'';
  const sub=service?'<small>%'+e.rating+' memnuniyet'+(e.bonus?' · Ek istek +25 ₺':'')+(e.tip?' · Bahşiş '+e.tip+' ₺':'')+payTag+'</small>':rejected?'<small>Fiyat teklifi reddedildi ('+e.offered+' ₺)</small>':'';
  return '<div class="row bill"><span>'+caption+sub+'</span><b class="'+(e.amount<0?'outgoing':rejected?'':'gold')+'">'+(e.amount>0?'+':'')+e.amount+' ₺</b></div>'
 };
 modal('<h2>Kasa defteri</h2><div class="row"><b>Bakiye</b><h3 class="gold">'+save.coins.toLocaleString('tr-TR')+' ₺</h3></div>'+
 '<div class="row daybar"><button id="lastDay" aria-label="Önceki gün" '+(!day||!save.ledger.some(e=>dayOf(e.round)<day)?'disabled':'')+'>'+icon('left')+'</button><b>Gün '+(day+1)+'</b><button id="laterDay" aria-label="Sonraki gün" '+(day>=currentDay()?'disabled':'')+'>'+icon('right')+'</button></div>'+
 '<div class="row ledger"><span>Gelir<b>'+earned+' ₺</b></span><span>Gider<b>'+spent+' ₺</b></span><span>Net<b>'+(earned-spent)+' ₺</b></span></div>'+
 (all.length?all.map(bill).join(''):'<p>Bu gün için henüz kayıt yok.</p>')+
 '<p>Son 96 işlem gösterilir.</p><button class="secondary" id="fromTill">Ekipman & tadilat</button>');
 $('#lastDay').onclick=()=>tillPanel(day-1);$('#laterDay').onclick=()=>tillPanel(day+1);
 $('#fromTill').onclick=()=>storePanel()
}

// The first expanded day starts on the original four-appointment boundary.
function dayOf(round){
 const from=save.expandedFrom;
 return from==null||round<from?Math.floor(round/4):from/4+Math.floor((round-from)/5)
}
const currentDay=()=>dayOf(save.round);
const capacity=()=>save.rooms.lounge?5:4;
const slot=()=>save.rooms.lounge?(save.round-save.expandedFrom)%5:save.round%4;

function planner(){
 const day=currentDay();
 if(save.plan?.day!==day){
  save.plan={day,deal:0,order:[]}
 }
 while(save.plan.order.length<capacity())save.plan.order.push((4*day+save.plan.order.length)%requests.length);
 const plan=save.plan;
 plan.services??={};
 const free=()=>plan.order.slice(slot()+Number(!!(save.inChair||save.booking.length))).filter(n=>!plan.services[n]);
 // Assign new services once, leaving accepted and reordered bookings intact.
 const assign=kind=>{
  if(Object.values(plan.services).includes(kind))return;
  const id=free()[0];
  if(id!==undefined)plan.services[id]=kind
 };
 if(save.rooms.wash)assign('hair');
 if(save.rooms.nails)assign('nails');
 if(save.rooms.wash&&free().length>1)assign('combo');
 return plan
}
function jobNumber(){return planner().order[slot()]}
export function serviceFor(id=jobNumber()){
 const kind=planner().services[id];
 return kind?serviceBrief(kind,currentDay(),id):null
}
function entries(day){return save.ledger.filter(e=>dayOf(e.round)===day)}
function dailyOffer(deal){
 let offer=contracts[deal];
 if(deal===1&&(save.rooms.wash||save.rooms.nails)){
  // A stand-alone appointment has no makeup commission to complete.
  offer={...offer,detail:'3 ek isteği tamamla. Tek başına kuaför veya manikürde %93 uyum da sayılır.',
   success:e=>e.bonus>0||(['hair','nails'].includes(e.service)&&e.rating>=93)}
 }
 return save.shop?.trophy?{...offer,amount:offer.amount+40}:offer
}
function dayScore(day=currentDay(),deal=planner().deal){
 const offer=dailyOffer(deal),items=entries(day);
 const services=items.filter(e=>e.type==='service').reverse();
 const total=services.reduce((n,e)=>n+e.amount,0);
 const spent=items.reduce((n,e)=>n+Math.max(0,-e.amount),0);
 const tips=services.reduce((n,e)=>n+e.bonus+(e.tip||0),0);
 const progress=services.filter(offer.success).length;
 const reward=items.find(e=>e.type==='challenge')?.amount||0;
 return {offer,services,total,spent,tips,progress,reward,net:total-spent+reward}
}
function prestigeIncome(index,rating=100,count=visitor(index).request[3].length){
 const s=save.shop||{};
 const decor=rating>=72?furniture.filter(item=>save.decor[item.key]).length+(save.rooms.lounge?5:0):0;
 return decor+(s.espresso&&rating>=80?8:0)+(s.cabinet&&count>=4&&rating>=72?15:0)+(s.camera&&rating>=95?20:0)
}
export function baseServicePrice(index=jobNumber(),makeupOnly=false){
 const kind=makeupOnly?null:serviceFor(index)?.kind;
 if(kind==='hair'||kind==='nails'){
  const base=kind==='hair'?138:108;
  return Math.round(base*(1+save.rank*.15)*multiplier());
 }
 const count=visitor(index).request[3].length;
 const gross=22+count*10+(kind==='combo'?145:0);
 return Math.round(gross*(1+save.rank*.15)*multiplier());
}
export function maxPrice(id){
 return payout(id)+(serviceFor(id)?.kind==='combo'?65:25)
}
function payout(index,rating=100,makeupOnly=false){
 const quality=clamp(rating/100);
 const kind=makeupOnly?null:serviceFor(index)?.kind;
 if(kind==='hair'||kind==='nails'){
  const base=kind==='hair'?138:108;
  return Math.round(base*quality**1.4*(1+save.rank*.15)*multiplier())+prestigeIncome(index,rating,0)
 }
 const count=visitor(index).request[3].length;
 const gross=(22+count*10+(kind==='combo'?145:0))*quality**1.75;
 return Math.round(gross*(1+save.rank*.15)*multiplier())+prestigeIncome(index,rating,count)
}
function calculateFinalBill(rating,{kind='makeup',combo=false,extra=0}={}){
 const idx=jobNumber();
 const isSalonService=kind==='hair'||kind==='nails';
 const count=isSalonService?0:visitor(idx).request[3].length;
 const prestige=prestigeIncome(idx,rating,count);
 const baseFair=baseServicePrice(idx,!isSalonService&&!combo);
 if(typeof save.agreedPrice==='number'&&save.agreedPrice>0){
  const agreed=save.agreedPrice;
  const fee=rating>=72?agreed:Math.round(agreed*clamp(rating/72,.35,1));
  let tip=0;
  if(combo)tip=rating>=93?40:rating>=72?24:0;
  else if(isSalonService)tip=rating>=93?25:rating>=72?12:0;
  else tip=rating>=93?18:rating>=80?10:0;
  if(rating>=85&&agreed<=baseFair)tip+=5;
  return {fee,tip,prestige,extra,money:fee+tip+prestige+extra,agreed};
 }
 if(isSalonService||combo){
  const tip=rating>=93?(combo?40:25):rating>=72?(combo?24:12):0;
  const totalPayout=payout(idx,rating);
  return {fee:totalPayout-prestige,tip,prestige,extra,money:totalPayout+tip+extra,agreed:null};
 }
 const totalPayout=payout(idx,rating,true);
 return {fee:totalPayout-prestige,tip:0,prestige,extra,money:totalPayout+extra,agreed:null};
}
function settle(money,rating,bonus,stars,payment='',tip=0){
 const day=currentDay();
 if(save.ledger.some(e=>e.round===save.round&&e.type==='service'))return false;
 bookEntry('service',money,rating,bonus,payment);
 if(tip)save.ledger[0].tip=tip;
 save.stars+=stars;
 const record=serviceNames[save.service?.kind]||requests[jobNumber()][1];save.records[record]=Math.max(save.records[record]||0,rating);
 if(slot()===capacity()-1){
  const {offer,progress,reward}=dayScore();
  if(progress>=offer.target&&!reward)bookEntry('challenge',offer.amount);
  save.closing={day,deal:planner().deal}
 }
 delete save.service;delete save.agreedPrice;save.round++;save.booking=[];save.inChair=false;
 persist();return true
}
function rejectAppointment(offeredPrice){
 const day=currentDay();
 const entry={type:'rejected',amount:0,rating:0,bonus:0,offered:offeredPrice,round:save.round,job:jobNumber()};
 const kind=serviceFor()?.kind;
 if(kind)entry.service=kind;
 save.ledger.unshift(entry);
 save.ledger.length=Math.min(96,save.ledger.length);
 if(slot()===capacity()-1){
  const {offer,progress,reward}=dayScore();
  if(progress>=offer.target&&!reward)bookEntry('challenge',offer.amount);
  save.closing={day,deal:planner().deal}
 }
 delete save.service;delete save.agreedPrice;save.round++;save.booking=[];save.inChair=false;
 persist();return true
}
let shopSpeechTimer=0;
function showShopSpeech(guest,text,mood='accept'){
 let el=$('#shopSpeech');
 if(!el){
  el=document.createElement('aside');
  el.id='shopSpeech';
  el.className='glass';
  el.setAttribute('role','status');
  el.innerHTML='<img alt=""><div><small></small><p></p></div>';
  el.onclick=()=>el.classList.remove('show');
  $('#shop').appendChild(el);
 }
 const faceIdx=guest?.request?.[0]??0;
 el.dataset.mood=mood;
 el.querySelector('img').src=assets[faces[faceIdx].key];
 el.querySelector('img').alt=guest?.name||'';
 el.querySelector('small').textContent=guest?.name||'Müşteri';
 el.querySelector('p').textContent='“'+text+'”';
 el.classList.remove('show');
 void el.offsetWidth;
 el.classList.add('show');
 clearTimeout(shopSpeechTimer);
 shopSpeechTimer=setTimeout(()=>el.classList.remove('show'),mood==='reject'?4200:3200);
}
function priceOfferPanel(onAccept,onReject){
 const guest=visitor(),order=serviceFor(),kind=order?.kind||'makeup';
 const base=baseServicePrice(jobNumber());
 const budget=customerBudget(guest,base,kind);
 const minPrice=Math.max(10,Math.round(base*.5));
 const maxOffer=Math.max(base+60,Math.round(base*2.2));
 const presets=[
  ['İndirimli',Math.max(minPrice,Math.round(base*.85))],
  ['Normal',base],
  ['Özel',Math.round(base*1.15)],
  ['Premium',Math.round(base*1.35)],
  ['Lüks',Math.round(base*1.65)]
 ];
 let offer=base;
 const title=order?order.name+' · '+order.detail:guest.request[1];
 const pickReply=(list,price)=>list[Math.floor(Math.random()*list.length)].replaceAll('{price}',String(price));
 modal('<section id="priceOffer">'+
  '<div class="tag">Fiyat Teklifi · '+hours[slot()]+'</div>'+
  '<div class="po-guest"><img alt="'+guest.name+'" src="'+assets[faces[guest.request[0]].key]+'"><div><h2>'+guest.name+'</h2><small>'+title+'</small></div></div>'+
  '<p class="po-clue">'+budget.clue+'</p>'+
  '<div class="po-presets">'+presets.map(([label,val])=>'<button type="button" class="secondary" data-preset="'+val+'"><span>'+label+'</span><b>'+val+' ₺</b></button>').join('')+'</div>'+
  '<div class="po-control">'+
   '<label for="offerRange"><span>Teklifin</span><input id="offerRange" type="range" min="'+minPrice+'" max="'+maxOffer+'" step="1" value="'+offer+'"><output>'+offer+' ₺</output></label>'+
   '<div class="po-num"><label for="offerInput">Manuel tutar (₺)</label><input id="offerInput" type="number" min="'+minPrice+'" max="'+Math.max(maxOffer*2,999)+'" step="1" value="'+offer+'"></div>'+
  '</div>'+
  '<p class="po-note">Standart tarife: <b>'+base+' ₺</b>. Fiyat bütçesini çok aşarsa müşteri reddedip salondan ayrılır; yüksek kaliteyle tamamlarsan bahşiş kazanırsın.</p>'+
  '<div class="actions"><button type="button" id="offerCancel" class="secondary">Vazgeç</button><button type="button" id="offerSend" class="primary">Teklif et · '+offer+' ₺</button></div>'+
 '</section>');
 const range=$('#offerRange'),num=$('#offerInput'),send=$('#offerSend');
 function sync(val,fromInput=false){
  offer=Math.max(5,Math.round(Number(val)||base));
  const clampedRange=clamp(offer,minPrice,maxOffer);
  range.value=clampedRange;
  range.style.setProperty('--fill',100*(clampedRange-minPrice)/(maxOffer-minPrice)+'%');
  range.nextElementSibling.textContent=offer+' ₺';
  if(!fromInput)num.value=offer;
  send.textContent='Teklif et · '+offer+' ₺';
  $$('#priceOffer [data-preset]').forEach(b=>b.classList.toggle('active',+b.dataset.preset===offer));
 }
 sync(base);
 range.oninput=()=>sync(+range.value);
 num.oninput=()=>{if(num.value!=='')sync(+num.value,true)};
 num.onchange=()=>sync(num.value);
 $$('#priceOffer [data-preset]').forEach(b=>b.onclick=()=>{sync(+b.dataset.preset);tone(480)});
 $('#offerCancel').onclick=()=>dialog.close();
 $('#offerSend').onclick=()=>{
  const offered=Math.max(5,Math.round(Number(num.value)||offer));
  dialog.close();
  if(offered>budget.maxBudget){
   const msg=pickReply(priceReplies.rejected,offered);
   tone(310);tone(215,.13);
   showShopSpeech(guest,msg,'reject');
   onReject(offered,msg);
  }else{
   const pool=offered<=budget.ideal?priceReplies.accepted:priceReplies.stretched;
   const msg=pickReply(pool,offered);
   tone(660);tone(820,.09);
   showShopSpeech(guest,msg,'accept');
   onAccept(offered,budget.ideal,msg);
  }
 };
}
function displayHour(){return save.closing?4:slot()}
function updateClock(){
 const {offer,progress}=dayScore();
 $('#shift').textContent='Gün '+(currentDay()+1)+'   ·   '+hours[slot()];
 $('#calendar').innerHTML=icon('book')+'<span>Ajanda<small>'+Math.min(progress,offer.target)+' / '+offer.target+'  ·  +'+offer.amount+' ₺</small></span>';
 $('#calendar').title=offer.detail+' Gün sonu primi '+offer.amount+' ₺.';
 $('#shop').dataset.period=displayHour();
 $('#salonName').textContent=save.sign||'Maison Bella'
}
function makeFirst(index){
 const current=slot(),plan=planner();
 if(save.inChair||save.booking.length||index<=current||index>=capacity())return;
 plan.order.splice(current,0,plan.order.splice(index,1)[0]);
 persist();start();enterRoom();schedulePanel()
}
function showTarget({offer,progress}){
 const value=Math.min(offer.target,progress);
 return '<section class="contract"><div class="row"><b>'+offer.name+'</b><b class="gold">+'+offer.amount+' ₺</b></div><p>'+offer.detail+'</p><div class="row"><div class="goalBar">'+Array.from({length:offer.target},(_,i)=>'<i class="'+(i<value?'filled':'')+'"></i>').join('')+'</div><b>'+value+' / '+offer.target+'</b></div></section>'
}
function schedulePanel(){
 const today=planner(),score=dayScore(),ready=!save.inChair&&!save.booking.length;
 const row=(id,i)=>{
  const info=visitor(id),[idx,title]=info.request,client=customerData(info),active=slot()===i;
  const service=serviceFor(id);
  const roundForSlot=save.round-slot()+i;
  const receipt=score.services.find(e=>e.round===roundForSlot);
  const wasRejected=!receipt&&entries(today.day).some(e=>e.round===roundForSlot&&e.type==='rejected');
  const tag=i<slot()?(receipt?'%'+receipt.rating+' · '+receipt.amount+' ₺':wasRejected?'Reddedildi':'Tamamlandı'):(active?(ready?'Sırada':'Koltukta'):'Tarife ~'+baseServicePrice(id)+' ₺');
  return '<div class="booking'+(active?' current':'')+'"><time>'+hours[i]+'</time><img alt="" src="'+assets[client.key]+'"><div><b>'+client.name+'</b><small>'+(service?service.name+' · '+service.detail:title)+'</small></div>'+
   (i>slot()&&ready?'<button class="secondary" data-first="'+i+'" title="'+client.name+' için randevuyu öne al">Öne al</button>':'<em>'+tag+'</em>')+
   ''+'</div>'
 };
 modal('<h2>Ajanda <i>· Gün '+(today.day+1)+'</i></h2>'+showTarget(score)+
 ((!slot()&&ready)?'<button class="secondary" id="changeDeal">Günün hedefini seç</button>':'')+
 '<div id="daySlots">'+today.order.map(row).join('')+'</div>'+
 '<div class="row"><small>'+visitor().name+' · Tarife ~'+baseServicePrice(jobNumber())+' ₺</small><button class="primary" id="appointment">'+$('#work').textContent+'</button></div>');
 $$('[data-first]').forEach(el=>el.onclick=()=>makeFirst(+el.dataset.first));
 if($('#changeDeal'))$('#changeDeal').onclick=()=>chooseContract();
 $('#appointment').onclick=()=>{dialog.close();$('#work').click()}
}
function chooseContract(){
 if(slot()||save.inChair||save.booking.length)return;
 modal('<h2>Günün hedefi</h2><p>İlk müşteri koltuğa oturana kadar hedefini değiştirebilirsin. Başarırsan son randevudan sonra primi alırsın.</p>'+
 contracts.map((_,i)=>'<button class="deal" data-deal="'+i+'">'+showTarget({offer:dailyOffer(i),progress:0})+'<span>'+(planner().deal===i?'Seçildi':'Seç')+'</span></button>').join('')+
 '<button id="backDiary" class="secondary">Ajandaya dön</button>');
 $$('[data-deal]').forEach((el,i)=>{active(el,planner().deal===i);el.onclick=()=>{
  if(save.inChair||slot())return;
  planner().deal=i;persist();updateClock();schedulePanel()
 }});
 $('#backDiary').onclick=schedulePanel
}
function evening(){
 const {day,deal}=save.closing;
 const score=dayScore(day,deal),{total,spent,net,reward,tips,services}=score;
 const line=(label,value)=>'<div class="row statement"><span>'+label+'</span><b>'+value+' ₺</b></div>';
 const people=services.map(e=>{
  const client=customerData(pastGuest(e));
  return '<div><img alt="" src="'+assets[client.key]+'"><small>'+client.name+'</small><b>%'+e.rating+'</b></div>'
 }).join('');
 modal('<h2>Gün '+(day+1)+' <i>· Kapanış</i></h2><div class="dayGuests">'+people+'</div>'+
 showTarget(score)+line('Hizmet geliri',total-tips)+line('Ek istekler ve bahşişler',tips)+line('Gün sonu primi',reward)+line('Harcamalar',-spent)+
 '<div class="row dayNet"><h3>Net kazanç</h3><h2 class="gold">'+net+' ₺</h2></div><button class="primary" id="openTomorrow">Yeni güne başla '+icon('arrow')+'</button>');
 const nextDay=()=>{
  if(dialog.open||!save.closing)return;
  delete save.closing;persist();enterRoom()
 };
 dialog.addEventListener('close',function closed(){
  if(dialog.open)return;
  dialog.removeEventListener('close',closed);nextDay()
 });
 $('#openTomorrow').onclick=()=>dialog.close()
}


function visitor(n=jobNumber(),day=currentDay()){
 const key=day+'/'+n;
 if(!visitCache.has(key)){
  if(visitCache.size>24)visitCache.clear();
  visitCache.set(key,visit(day,n,day<save.dynamicFrom,day<save.castFrom,n===(4*day+4)%requests.length))
 }
 return visitCache.get(key)
}
function customerData(person){return {...faces[person.request[0]],name:person.name,gender:person.gender}}
function pastGuest(e){return visitor(e.job??e.round%requests.length,dayOf(e.round))}
function lookSteps(){
 const {k,finish}=commission();
 const steps=goal().map(([i,t])=>[i,t,i===k?finish:([1,3,8,4].includes(i)?1:0),[1,2,3,12].includes(i)?82:97]);
 return steps
}
let cardKey='',idealPhoto='';
function makeCard(){
 const key=[save.round,jobNumber(),save.light,save.shop.chair,!!sculpture].join('/');
 if(idealPhoto&&cardKey===key)return idealPhoto;
 const original=snapshotPaintState();
 const {k,finish}=commission();
 try{
  setStyle(k===10?finish:startingStyle());setEyesClosed(false);setMasks({});setBase();
  applyLook(lookSteps());render();
  sculpture?.saveReference();
  const canvas=sculpture?sculpture.capture(584):art;
  const c=document.createElement('canvas');c.width=c.height=540;
  const g=c.getContext('2d');g.filter=lightFilters[save.light];g.drawImage(canvas,0,0,540,540);
  idealPhoto=c.toDataURL('image/jpeg',.94);cardKey=key;
 }finally{
  restorePaintState(original);
  render()
 }
 return idealPhoto
}
function referenceView(canvas,state){
 const draw=()=>sculpture.renderReference(canvas,state.yaw,state.zoom);
 let start;
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  start=[e.clientX,state.yaw];
 };
 canvas.onpointermove=e=>{
  if(!start||!canvas.hasPointerCapture(e.pointerId))return;
  state.yaw=Math.max(-1.83,Math.min(1.83,start[1]-(e.clientX-start[0])*4/canvas.clientWidth));
  draw();
 };
 function zoom(factor){
  state.zoom=Math.max(.72,Math.min(2.6,state.zoom*factor));draw();
 }
 canvas.onwheel=e=>{e.preventDefault();e.stopPropagation();zoom(Math.exp(-e.deltaY*.002))};
 canvas.parentElement.querySelector('[data-minus]').onclick=()=>zoom(.85);
 canvas.parentElement.querySelector('[data-plus]').onclick=()=>zoom(1/.85);
 canvas.style.filter=lightFilters[save.light];draw();
 return draw;
}
function photoBrief(){
 const state={yaw:0,zoom:1.1};
 const controls='<span class="refZoom"><button data-minus aria-label="Uzaklaştır">−</button><button data-plus aria-label="Yakınlaştır">+</button></span>';
 makeCard();
 const who=visitor(),tasks=goal(),{label}=commission();
 brief.innerHTML='<div class="tag">'+icon('image')+' Referans</div><h1>'+who.name+'</h1><div class="subtitle">'+job()[1]+'</div>'+
 '<div id="photoWish">'+(sculpture?'<canvas width="384" aria-label="Döndürmek için sürükle"></canvas>'+controls:'<img alt="Hedef" src="'+idealPhoto+'">')+'<button id="expandWish" aria-label="Referansı büyüt">'+icon('lens')+'</button></div>'+
 '<div class="row wishScore"><span>Uyum</span><b id="likeness"></b></div><div class="wishTrack"><i></i></div>'+
 '<div class="tasks">'+tasks.map(([k,c])=>{
  const p=products[k],tone=p.colors[c];
  return '<button class="task" aria-label="'+p.label+' · '+tone.name+'"><span class="dot" style="background:'+tone.hex+'"></span>'+sprite(k)+'<span class="meter"></span></button>'
 }).join('')+'</div>'+
 '<div class="row compact"><small id="count"></small><button id="bonus" aria-label="Ek istek · '+label+'" title="'+label+'">'+icon('spark')+' <b>+25</b></button></div>';
 const refresh=sculpture&&referenceView($('#photoWish canvas'),state);
 $('#photoWish').onclick=e=>{
  e.stopPropagation();
  if(innerWidth<=900&&!brief.classList.contains('open')){
   brief.classList.add('open');
   return;
  }
  if(!e.target.closest('#expandWish')&&sculpture)return;
  const view=sculpture?'<div class="largeRef"><canvas width="768"></canvas>'+controls+'</div>':'<img class="result" src="'+idealPhoto+'" alt="Hedef">';
  modal('<h2>'+who.name+'</h2><p>'+job()[1]+'</p>'+view+'<button class="primary" id="returnLook">Makyaja dön</button>');
  if(sculpture){
   referenceView($('.largeRef canvas'),state);
   dialog.addEventListener('close',refresh,{once:true});
  }
  $('#returnLook').onclick=()=>dialog.close();
 };
 $('#bonus').onclick=()=>{
  const {k,finish}=commission();
  if(k===10)choose(10);else choose(k,tasks.find(a=>a[0]===k)?.[1]);
  brief.classList.remove('open');toast(label+' · %72 uyumla +25 ₺')
 };
 $$('.task').forEach((el,i)=>el.onclick=()=>{
  choose(...tasks[i]);showGuide();brief.classList.remove('open');
  toast(el.getAttribute('aria-label'));if(scale>1)focusArea()
 });
 progress()
}

// Local product catalogue. Render each thumbnail once and share the preview
// renderer between products. No network or GPU requirement for purchases.
const showroomFacts={
 espresso:['Espresso makinesi','%80 ve üzeri · +8 ₺ · Etkileşimli','Kahve servisi yok','Her kahve 8 ₺ + kahve molası','Müşterine koltuğunda espresso ikram et; ayrıca dükkânda kendine sıcak kahve yapıp koltukta veya cam kenarında içebilirsin.'],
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
 // Reuse the showroom renderer and render each product only on load.
 const catalogImages=new Map();
 function preview(canvas,item){
  const ctx=canvas.getContext('2d');
  const cacheKey=item.key+'/'+save.pets[item.key]?.collar;
  if(catalogImages.has(cacheKey)){
   ctx.drawImage(catalogImages.get(cacheKey),0,0);return;
  }
  const r=useRenderer(),T=window.THREE;
  if(!r||!shopRoom){canvas.hidden=true;return}
  const scene=new T.Scene(),holder=new T.Group();
  scene.add(holder,new T.HemisphereLight(0xfff8ec,0xf4ceba,1.8));
  const key=new T.DirectionalLight(0xffffff,2.2);key.position.set(3,5,4);scene.add(key);
  function paint(){
   holder.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(holder,true),center=box.getCenter(new T.Vector3());
   const size=box.getSize(new T.Vector3()),h=Math.max(size.y*.68,size.x*.51,size.z*.55);
   const camera=new T.OrthographicCamera(-h*1.47,h*1.47,h,-h,.01,30);
   camera.position.copy(center).add(new T.Vector3(4,item.key==='rugRound'?9:3,7));
   camera.lookAt(center);r.render(scene,camera);
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(r.domElement,0,0,canvas.width,canvas.height);
   let loaded=false;
   holder.traverse(o=>{if(o.userData.loaded)loaded=true});
   if(loaded||item.key==='food'){
    const snapshot=canvas.cloneNode();
    snapshot.getContext('2d').drawImage(canvas,0,0);
    catalogImages.set(cacheKey,snapshot);
    holder.traverse(o=>{o.skeleton?.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
   }
  }
  if(item.key==='food')shopRoom.foodBowl(holder);
  else if(item.breed)shopRoom.petModel(holder,item,paint);
  else shopRoom.decorModel(holder,item,paint);
  paint();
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
 return {preview,thumb,mount}
})();

const expenseNames={rooms:'Dükkan büyütme',adopt:'Sahiplenme',collar:'Tasma',food:'Mama',decor:'Dekorasyon',stock:'Ürün dolumu',tool:'Araç yenileme'};
const PET_LIMIT_MSG='En fazla 2 evcil hayvanın olabilir. Yeni bir hayvan almak için önce mevcutlardan birini sahiplendirmelisin.';
function petList(){
 const ownedCount=Object.keys(save.pets).length;
 const limitReached=ownedCount>=MAX_PETS;
 const food={name:'Mama',art:modelCard({key:'food'}),info:'Stok · '+save.food+' porsiyon',actions:[
  {type:'food',label:'3 porsiyon',cost:6,buy:()=>save.food+=3}
 ]};
 const rows=pets.map(p=>{
  const owned=save.pets[p.key];
  const actions=owned?collars.map(({name,color},i)=>{
   const has=owned.colors.includes(i);
   return {type:'collar',label:name+(owned.collar===i?' · Takılı':has?' · Tak':''),color,cost:has?0:8,disabled:owned.collar===i,
    buy:()=>{
     if(!has)owned.colors.push(i);
     owned.collar=i;shopRoom?.syncPets();
    }};
  }):[{type:'adopt',label:'Sahiplen',cost:p.cost,blocked:limitReached?PET_LIMIT_MSG:'',buy:()=>{
   if(Object.keys(save.pets).length>=MAX_PETS)return;
   save.pets[p.key]={collar:null,colors:[],fullness:100,fedAt:Date.now()};shopRoom?.syncPets();
  }}];
  return {name:p.name,info:p.breed+(owned?' · Tasma':p.cat?' · Kedi':' · Köpek'),art:modelCard(p),actions};
 });
 rows.splice(3,0,food);
 return rows;
}
export function petPanel(p,react){
 const state=save.pets[p.key];
 if(!state)return;
 const full=petFullness(state),angry=full<petCritical;
 const mood=angry?'Huysuz':full<45?'Acıkmış':'Mutlu';
 modal('<section id="petCard"><div class="tag">'+p.breed+'</div><h2>'+p.name+'</h2>'+
  '<div class="row"><b>Tokluk %'+full+'</b><span>'+mood+'</span></div>'+
  '<progress aria-label="Tokluk" value="'+full+'" max="100"></progress>'+
  '<p role="status">'+(angry?'Çok acıktı. Önce mama ver.':'Başını sana doğru uzatıyor.')+'</p>'+
  '<div class="actions"><button id="petLove" class="primary">♥ Sev</button>'+
  '<button id="petFeed" class="secondary">Mama Ver · '+(save.food||'Satın al')+'</button></div>'+
  '<button id="petRelease">Sahiplendir / Bırak</button></section>');
 $('#petLove').onclick=()=>{
  if(petFullness(state)<petCritical){
   petWarning(p.cat);
   $('#petCard p').textContent=p.cat?'Tıslayıp geri çekildi.':'Hırladı, sevilmek istemiyor.';
   return
  }
  dialog.close();petSound(p.cat);react(false)
 };
 $('#petFeed').onclick=()=>{
  if(!save.food)return showroom('pets');
  save.food--;state.fullness=100;state.fedAt=Date.now();persist();
  dialog.close();petSound(p.cat);react(true)
 };
 $('#petRelease').onclick=()=>{
  confirmChange(p.name+' sahiplendirilsin mi?','Yeni yuvasına gidecek ve tasmasıyla birlikte salondan ayrılacak.',()=>{
   delete save.pets[p.key];persist();dialog.close();shopRoom?.syncPets();
   toast(p.name+' yeni yuvasına uğurlandı.');
  });
  $('#ok').textContent='Sahiplendir';
  $('#cancel').onclick=()=>petPanel(p,react)
 };
}
export function avatarPanel(){
 const names={
  skin:['Buğday','Açık','Bronz','Kestane','Koyu'],
  dye:['Kahve','Siyah','Bakır','Sarı','Vişne'],
  apron:['Bordo','Petrol','Gece','Lila','Tarçın']
 };
 const fields=Object.entries(avatarFields).map(([key,[title,...items]])=>
  '<fieldset><legend>'+title+'</legend>'+items.map((value,i)=>{
   const name=names[key]?.[i]||value;
   const swatch=value.startsWith('#')?' style="background:'+value+'"':'';
   return '<button data-field="'+key+'" value="'+value+'" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(value===save.avatar[key])+'"'+swatch+'>'+(swatch?'':name)+'</button>'
  }).join('')+'</fieldset>'
 ).join('');
 $('article').innerHTML='<section id="avatarEditor"><h2>Avatar Özelleştirme</h2><p class="avatarHint">Aynadaki açıyı hafifçe değiştirmek için sürükle</p><section>'+fields+'</section><button class="primary" id="avatarDone">Salona dön</button></section>';
 if(dialog.open)dialog.close();
 dialog.show();dialog.scrollTop=0;
 const paint=()=>shopRoom.refreshAvatar();
 for(const button of $$('#avatarEditor [data-field]'))button.onclick=()=>{
  save.avatar[button.dataset.field]=button.value;
  for(const choice of button.parentNode.querySelectorAll('button'))choice.setAttribute('aria-pressed',choice===button);
  persist();paint()
 };
 dialog.addEventListener('close',()=>shopRoom.closeMirrorMode(),{once:true});
 $('#avatarDone').onclick=()=>dialog.close();
 paint()
}

function unlockRoom(key){
 const item=rooms.find(r=>r.key===key);
 if(!item||save.rooms[key])return false;
 if(save.coins<item.cost){
  tone(240);
  toast(item.name+' için '+(item.cost-save.coins)+' ₺ daha gerekiyor ('+item.cost+' ₺).');
  return false;
 }
 bookEntry('rooms',-item.cost);
 if(key==='lounge')save.expandedFrom=save.round-slot();
 save.rooms[key]=true;
 planner();
 persist();wallet();shopRefresh();
 shopRoom?.build();shopRoom?.refreshDrawer();
 tone(587);tone(784,.1);
 toast(item.name+' açıldı ✓');
 return true;
}
function roomList(){
 return rooms.map(({key,name,info,cost})=>{
  const owned=save.rooms[key];
  return {name,info:info+' Giriş ajandanın yanında.',actions:[{
   type:'rooms',cost:owned?0:cost,label:owned?'Açık':'Odayı aç',disabled:owned,
   buy(){
    if(key==='lounge')save.expandedFrom=save.round-slot();
    save.rooms[key]=true;
    planner();shopRoom?.build()
   }
  }]};
 })
}
function decorList(){
 return furniture.map(item=>{
  const {name,location,key,cost}=item,owned=save.decor[key];
  return {name,art:modelCard(item),info:location+' · %72 memnuniyette +1 ₺',
   actions:[{type:'decor',cost:owned?0:cost,label:owned?'Salonda':'Satın al',disabled:owned,
    buy:()=>{save.decor[key]=true;shopRoom?.build()}}]};
 });
}
function modelCard(item){
 return '<div class="sr-stage"><canvas width="336" height="229" data-model="'+item.key+'"></canvas></div>';
}
function supplyList(){
 const rows=[];
 for(const [key,[name,cost]] of Object.entries(salonStock)){
  if(!save.rooms[['polish','acetone'].includes(key)?'nails':'wash'])continue;
  const level=levels(key);
  rows.push({name,info:level.stock?'Kalan %'+percent(level.stock):'Tükendi',priority:level.stock,
   actions:[{label:'Doldur',cost,type:'stock',disabled:level.stock>=100,buy(){level.stock=100}}]})
 }
 supplies.forEach((spec,k)=>{
  if(!spec.tool)return;
  const level=levels(k);
  const actions=[];
  for(const type of ['stock','tool']){
   if(!spec[type])continue;
   const fill=type==='stock',amount=level[type];
   actions.push({
    label:(fill?'Doldur':'Yenile')+' · %'+percent(amount),
    cost:fill?spec.refill:spec.replace,type,disabled:amount>=100,
    buy:()=>{level[type]=100;supplyStatus()}
   });
  }
  rows.push({name:products[k].label,info:!level.stock?'Tükendi':!level.tool?'Yenileme gerekiyor':level.tool<25?'Yıprandı · Hassasiyet düşük':spec.stock?'Ürün ve fırça':'Kaş aracı',actions,priority:Math.min(level.tool,level.stock)});
 });
 return rows.sort((a,b)=>a.priority-b.priority);
}
function shopCards(rows){
 return rows.map(({name,info,actions,art=''},i)=>
  '<section class="sr-card">'+art+'<div class="sr-text"><h3>'+name+'</h3><p>'+info+'</p></div>'+
  actions.map(({label,cost,disabled,color,blocked},j)=>'<div class="sr-buy"><button data-offer="'+i+'-'+j+'" '+(disabled||(!blocked&&cost>save.coins)?'disabled':'')+(blocked?' class="sr-limit"':'')+'>'+(color?'<span class="collarDot" style="background:#'+color.toString(16)+'"></span>':'')+label+(cost?' · '+cost+' ₺':'')+'</button></div>').join('')+'</section>'
 ).join('');
}
function showroom(tab='tools',detail='',notice='',warn=false){
 const room=tab==='room';
 const catalog={rooms:roomList,supplies:supplyList,decor:decorList,pets:petList};
 const rows=catalog[tab]?.();
 const list=upgrades.filter(([k,,,,category])=>(category||(['chair','mirror','floor','walls'].includes(k)?'room':'tools'))===tab);
 const item=list.find(([k])=>k===detail);
 const offset=notice&&dialog.open?dialog.scrollTop:0;
 const money=n=>n.toLocaleString('tr-TR')+' ₺';
 const title=(key)=>showroomFacts[key][0];
 const photo=([key,name])=>'<img alt="'+name+'" draggable="false" src="'+showroomArt.thumb(key)+'">';
 const inventory=tab==='rooms'?rooms.filter(r=>save.rooms[r.key]).length:tab==='decor'?furniture.filter(f=>save.decor[f.key]).length:tab==='pets'?Object.keys(save.pets).length:list.reduce((sum,[k])=>sum+(save.shop[k]?1:0),0);
 const countTotal=tab==='rooms'?rooms.length:tab==='decor'?furniture.length:tab==='pets'?MAX_PETS:list.length;
 const showCount=!rows||tab==='rooms'||tab==='decor'||tab==='pets';
 const countLabel=tab==='rooms'?'açıldı':tab==='pets'?'hayvan':'alındı';
 const heading='<div class="sr-head"><h2>Salonu geliştir</h2><div class="sr-wallet">'+icon('coin')+'<span>Kasada <strong>'+money(save.coins)+'</strong></span></div></div>';
 const tabs='<div class="sr-controls"><div id="shopTabs" role="group" aria-label="Ürün türü"><button data-tab="tools">'+icon('brush')+'Ekipman</button><button data-tab="room">'+icon('spark')+'Tadilat</button><button data-tab="rooms">Dükkan Büyütme / Odalar</button><button data-tab="advanced">'+icon('coin')+'Prestij</button><button data-tab="decor">Dekorasyon</button><button data-tab="supplies">Sarf Malzeme &amp; Yenileme</button><button data-tab="pets">Evcil Hayvanlar</button></div><span class="sr-count" '+(showCount?'':'hidden')+'>'+inventory+' / '+countTotal+' '+countLabel+'</span></div>';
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
 const status=notice||(rows?'':!item?'Karşılaştırmak için ürün görseline dokun.':'');
 modal('<section id="showroom" aria-label="Salon mağazası">'+heading+(item?inspect(item):tabs+'<div class="sr-catalog">'+(rows?shopCards(rows):list.map(card).join(''))+'</div>')+
  '<div class="sr-note'+(warn?' warn':'')+'" role="status">'+(notice&&!warn?icon('check'):'')+status+'</div></section>');
 const panel=$('#showroom');
 if(tab==='supplies'&&$('#shop').hidden)panel.querySelector('.sr-controls')?.setAttribute('hidden','');
 panel.querySelectorAll('[data-model]').forEach(canvas=>showroomArt.preview(canvas,(tab==='pets'?pets:furniture).find(item=>item.key===canvas.dataset.model)||{key:'food'}));
 panel.querySelectorAll('[data-offer]').forEach(el=>el.onclick=()=>{
  const [i,j]=el.dataset.offer.split('-'),row=rows[i],action=row.actions[j];
  if(!el.isConnected||action.disabled)return;
  if(action.blocked){
   tone(220,0,.18,.04);toast(action.blocked);
   showroom(tab,'',action.blocked,true);
   return;
  }
  if(save.coins<action.cost)return;
  if(action.cost)bookEntry(action.type,-action.cost);
  action.buy();persist();wallet();shopRefresh();shopRoom?.refreshDrawer();tone(650);
  showroom(tab,'',row.name+' · '+action.label.split(' · ')[0]+' ✓');
 });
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

// --- 1. Dükkan Radyosu Mini Paneli ---
let radioUnsub=null;
function syncRadioPanel(state){
 const panel=$('#radioPanel');
 if(!panel)return;
 panel.classList.toggle('playing',state.playing);
 const titleEl=$('#radioTitle'),genreEl=$('#radioGenre'),playBtn=$('#radioPlay'),volEl=$('#radioVol'),volOut=$('#radioVolOut');
 if(titleEl)titleEl.textContent=state.track.title;
 if(genreEl)genreEl.textContent=state.track.genre;
 if(playBtn){
  playBtn.innerHTML=icon(state.playing?'pause':'play');
  playBtn.title=state.playing?'Duraklat':'Çal';
  playBtn.setAttribute('aria-label',playBtn.title);
 }
 const pct=Math.round(state.volume*100);
 if(volEl&&document.activeElement!==volEl){
  volEl.value=pct;
  volEl.style.setProperty('--fill',pct+'%');
 }
 if(volOut)volOut.textContent='%'+pct;
 $$('#radioList .rd-track').forEach((el,i)=>{
  const activeTrack=i===state.trackIndex;
  el.classList.toggle('active',activeTrack);
  el.setAttribute('aria-current',activeTrack?'true':'false');
 });
}
function radioPanel(){
 const state=getRadioState();
 const pct=Math.round(state.volume*100);
 modal('<section id="radioPanel" class="'+(state.playing?'playing':'')+'" aria-label="Dükkan radyosu">'+
  '<div class="rd-header"><div class="rd-dial"><span>FM 94.8</span><em>Salon Radyosu</em></div><div class="rd-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>'+
  '<div class="rd-now"><small id="radioGenre">'+state.track.genre+'</small><h3 id="radioTitle">'+state.track.title+'</h3></div>'+
  '<div class="rd-controls">'+
   '<button id="radioPrev" class="secondary" title="Önceki parça" aria-label="Önceki parça">'+icon('prev')+'</button>'+
   '<button id="radioPlay" class="primary" title="'+(state.playing?'Duraklat':'Çal')+'" aria-label="'+(state.playing?'Duraklat':'Çal')+'">'+icon(state.playing?'pause':'play')+'</button>'+
   '<button id="radioNext" class="secondary" title="Sonraki parça" aria-label="Sonraki parça">'+icon('next')+'</button>'+
  '</div>'+
  '<label class="rd-vol" for="radioVol">'+icon('volume')+'<input id="radioVol" type="range" min="0" max="100" value="'+pct+'" aria-label="Ses seviyesi" style="--fill:'+pct+'%"><output id="radioVolOut">%'+pct+'</output></label>'+
  '<div class="rd-list-head"><span>Çalma listesi</span><small>'+state.tracks.length+' parça</small></div>'+
  '<div id="radioList" role="list">'+state.tracks.map((t,i)=>
   '<button class="rd-track'+(i===state.trackIndex?' active':'')+'" data-track="'+i+'" role="listitem">'+
    '<span class="rd-num">'+(i+1)+'</span>'+
    '<span class="rd-name">'+t.title+'</span>'+
    '<em class="rd-genre">'+t.genre+'</em>'+
   '</button>'
  ).join('')+'</div>'+
 '</section>');
 $('#radioPlay').onclick=()=>toggleRadio();
 $('#radioPrev').onclick=()=>prevTrack();
 $('#radioNext').onclick=()=>nextTrack();
 $('#radioVol').oninput=e=>{
  const v=+e.target.value;
  e.target.style.setProperty('--fill',v+'%');
  $('#radioVolOut').textContent='%'+v;
  setRadioVolume(v/100);
 };
 $$('#radioList .rd-track').forEach(el=>el.onclick=()=>selectTrack(+el.dataset.track,true));
 if(radioUnsub){radioUnsub();radioUnsub=null}
 radioUnsub=onRadioChange(syncRadioPanel);
 dialog.addEventListener('close',()=>{if(radioUnsub){radioUnsub();radioUnsub=null}},{once:true});
}

// --- 2. Müşteri Düşünce Kutusu (Thought Bubble) ---
let lastThought='',lastThoughtAt=0,thoughtPopTimer=0;
function ensureThoughtBubble(){
 let el=$('#thoughtBubble');
 if(!el){
  const mainEl=$('main');
  if(!mainEl)return null;
  el=document.createElement('aside');
  el.id='thoughtBubble';
  el.setAttribute('aria-live','polite');
  el.innerHTML='<span class="tb-badge" aria-hidden="true"></span><div class="tb-body"><small class="tb-who"></small><p class="tb-text"></p></div>';
  mainEl.appendChild(el);
 }
 return el;
}
function pickThought(list,vars={}){
 if(!list||!list.length)return '';
 const pool=list.length>1?list.filter(s=>s!==lastThought):list;
 let msg=pool[Math.floor(Math.random()*pool.length)]||list[0];
 for(const [k,v] of Object.entries(vars))msg=msg.replaceAll('{'+k+'}',v);
 return msg;
}
function showClientThought(mood,text,{force=false}={}){
 const el=ensureThoughtBubble();
 if(!el||!text)return;
 const now=performance.now();
 const moodChanged=el.dataset.mood&&el.dataset.mood!==(mood||'hint');
 if(!force&&!moodChanged&&now-lastThoughtAt<3200)return;
 lastThoughtAt=now;
 lastThought=text;
 el.dataset.mood=mood||'hint';
 el.querySelector('.tb-who').textContent=actorName();
 el.querySelector('.tb-text').textContent=text;
 el.querySelector('.tb-badge').innerHTML=icon(mood==='happy'?'spark':mood==='warn'?'help':'book');
 el.hidden=false;
 el.classList.remove('pop');
 void el.offsetWidth;
 el.classList.add('pop');
 clearTimeout(thoughtPopTimer);
 thoughtPopTimer=setTimeout(()=>el.classList.remove('pop'),520);
}
function greetClientThought(){
 if(save.mode){
  showClientThought('hint',pickThought(clientThoughts.freestyle),{force:true});
  return;
 }
 if(visitor().thought)return showClientThought('hint',visitor().thought,{force:true});
 const tasks=goal();
 const pending=tasks.filter(([k,c])=>!done(evaluate(k,c)));
 const sample=(pending.length?pending:tasks)[Math.floor(Math.random()*(pending.length||tasks.length))];
 const [k,c]=sample;
 const p=products[k],shade=p.colors[c];
 const text=pickThought(clientThoughts.greeting,{
  title:job()[1].toLocaleLowerCase('tr-TR'),
  product:p.label.toLocaleLowerCase('tr-TR'),
  color:shade.name.toLocaleLowerCase('tr-TR')
 });
 showClientThought('hint',text,{force:true});
}
function reactClientThought(reaction){
 if(!reaction)return;
 if(reaction.type==='greeting'){greetClientThought();return}
 const p=reaction.productId!==undefined?products[reaction.productId]:null;
 const targetShade=p&&reaction.targetColor!==undefined?p.colors[reaction.targetColor]:null;
 const list=clientThoughts[reaction.type];
 if(!list)return;
 const text=pickThought(list,{
  product:p?p.label.toLocaleLowerCase('tr-TR'):'',
  targetColor:targetShade?targetShade.name.toLocaleLowerCase('tr-TR'):'',
  title:save.mode?'serbest stil':job()[1].toLocaleLowerCase('tr-TR')
 });
 const urgent=reaction.care||['warn','taskDone','almostDone'].includes(reaction.mood)||['taskDone','almostDone','wrongProduct','wrongColor','overdone'].includes(reaction.type);
 showClientThought(reaction.mood,text,{force:urgent});
}

// --- 3. Kasa ve Para Üstü Mini Oyunu ---
const CASH_DENOMS=[200,100,50,20,10,5,1];
function chooseCashTender(total){
 const candidates=new Set();
 for(const bill of [10,20,50,100,200]){
  if(bill>total&&bill-total<=180)candidates.add(bill);
 }
 if(total>=50&&total<150)candidates.add(150);
 if(total>=100){
  const up50=Math.ceil((total+1)/50)*50;
  const up100=Math.ceil((total+1)/100)*100;
  const up200=Math.ceil((total+1)/200)*200;
  for(const v of [up50,up100,up200]){
   if(v>total&&v-total<=180)candidates.add(v);
  }
 }
 const list=[...candidates];
 if(!list.length)return total+20;
 return list[Math.floor(Math.random()*list.length)];
}
function decomposeCash(amount){
 const out=[];let rem=amount;
 for(const d of cashValues){
  while(rem>=d){out.push(d);rem-=d}
 }
 return out;
}
function checkoutPanel({money,rating,ticket,onComplete}){
 const card=Math.random()<.45,paid=card?money:chooseCashTender(money);
 const stock=drawerStock(save.coins),tray=[];
 const hud=document.createElement('section');
 hud.id='counterPay';hud.className='glass';
 $('#shop').append(hud);
 const total=()=>tray.reduce((a,b)=>a+b,0);
 let closed=false,handing=false,focused=!shopRoom,posInput='',posWarning='',posStatus='idle',drawerSynced=false;
 const payControls=new AbortController();
 function finish(short=false){
  if(closed||ticket!==save.round)return;
  closed=true;
  payControls.abort();
  const received=paid-total();
  hud.textContent=short?changeReplies[Number(rating>=72)]:'Ödeme alındı · '+received+' ₺';
  tone(880);
  setTimeout(()=>{
   shopRoom?.endPayment();
   hud.remove();
   onComplete(card?'card':'cash',received);
  },short?2400:650);
 }
 function syncPosScreen(){
  if(!card)return;
  const text=posStatus==='ok'?'ONAY ✓':posStatus==='error'?'HATA!':(posInput||'0')+' ₺';
  const bg=posStatus==='ok'?'#1c7a52':posStatus==='error'?'#9c2d3c':'#106554';
  shopRoom?.updatePosDisplay?.(text,bg);
 }
 function handlePosKey(action){
  if(closed||!card||!focused)return;
  if(/^[0-9]$/.test(action)){
   if(posInput.length>=4)return;
   posInput=posInput==='0'?action:posInput+action;
   posStatus='idle';posWarning='';
   tone(520+Number(action)*28,0,.055,.04);
   syncPosScreen();renderHud();return;
  }
  if(action==='back'){
   posInput=posInput.slice(0,-1);
   posStatus='idle';posWarning='';
   tone(380,0,.055,.04);
   syncPosScreen();renderHud();return;
  }
  if(action==='clear'){
   posInput='';
   posStatus='idle';posWarning='';
   tone(340,0,.055,.04);
   syncPosScreen();renderHud();return;
  }
  if(action==='ok'){
   const entered=parseInt(posInput,10);
   if(!posInput||Number.isNaN(entered)||entered<=0){
    posStatus='error';
    posWarning='“Tutarı POS cihazına girip onayla lütfen ('+money+' ₺).”';
    tone(220);syncPosScreen();renderHud();return;
   }
   if(entered<money){
    posStatus='error';
    posWarning='“Eksik tutar girdin! Hesap '+money+' ₺ olmalı, tekrar girer misin?”';
    posInput='';tone(220);syncPosScreen();renderHud();return;
   }
   if(entered>money){
    posStatus='error';
    posWarning='“Fazla tutar girdin! Hesap '+money+' ₺, düzeltip tekrar girer misin?”';
    posInput='';tone(220);syncPosScreen();renderHud();return;
   }
   posStatus='ok';posWarning='';
   syncPosScreen();
   finish();
  }
 }
 if(card){
  window.addEventListener('keydown',e=>{
   if(closed||!focused||dialog.open)return;
   if(e.key>='0'&&e.key<='9'){e.preventDefault();handlePosKey(e.key)}
   else if(e.key==='Backspace'){e.preventDefault();handlePosKey('back')}
   else if(e.key==='Delete'||e.key.toLowerCase()==='c'){e.preventDefault();handlePosKey('clear')}
   else if(e.key==='Enter'){e.preventDefault();handlePosKey('ok')}
  },{signal:payControls.signal});
 }
 function select(key){
  if(closed||handing)return;
  if(card){
   if(typeof key==='string'&&key.startsWith('pos:'))handlePosKey(key.slice(4));
   else if(key==='pos'&&focused){
    posWarning='Tutarı POS tuşlarına veya klavyeden girip Onayla’ya bas ('+money+' ₺).';
    renderHud();
   }
   return;
  }
  if(key==='undo'&&tray.length)stock[tray.pop()]++;
  if(key==='give'&&total()===paid-money){
   if(shopRoom?.deliverPayment){
    handing=true;
    hud.querySelectorAll('button').forEach(b=>b.disabled=true);
    shopRoom.deliverPayment(()=>finish());
    return;
   }
   return finish();
  }
  if(key==='forgive'&&total()<paid-money)return finish(true);
  if(cashValues.includes(key)&&stock[key]&&total()+key<=paid-money){
   stock[key]--;tray.push(key);
  }
  update();
 }
 function renderHud(){
  if(card){
   hud.classList.add('posMode');
   const keys=['1','2','3','4','5','6','7','8','9','clear','0','back'];
   const labels={'clear':'C','back':'⌫'};
   hud.innerHTML='<div class="posHead"><strong>Hesap '+money+' ₺</strong><span>Kart · Tutarı POS’a gir</span></div>'+
    '<div class="posDisplay'+(posStatus==='error'?' err':'')+'">'+(posInput?posInput+' ₺':'0 ₺')+'</div>'+
    (posWarning?'<p class="posWarn" role="alert">'+posWarning+'</p>':'')+
    '<div class="posKeypad">'+keys.map(k=>'<button type="button" data-key="pos:'+k+'" class="'+(k==='clear'?'posClear':k==='back'?'posBack':'')+'">'+(labels[k]||k)+'</button>').join('')+'</div>'+
    '<button type="button" class="posSubmit" data-key="pos:ok">Onayla · Enter</button>';
   return;
  }
  hud.classList.remove('posMode');
  const due=paid-money-total();
  hud.innerHTML='<strong>Hesap '+money+' ₺</strong> · '+
   'Nakit '+paid+' ₺ · Para üstü '+(paid-money)+' ₺ · Elimde '+total()+' ₺'+
   '<div><button data-key="undo" '+(tray.length?'':'disabled')+'>Geri al</button>'+
   (due?'<button data-key="forgive">Bozuk yok, hakkını helal et bacım</button>':'<button data-key="give">Teslim et</button>')+'</div>';
  if(!shopRoom)hud.innerHTML+='<div>'+cashValues.map(d=>'<button data-key="'+d+'">'+d+' ₺ ×'+stock[d]+'</button>').join('')+'</div>';
 }
 function update(){
  focused=true;
  renderHud();
  if(shopRoom){
   if(!card||!drawerSynced){
    drawerSynced=true;
    shopRoom.updatePayment(stock,tray);
   }
   if(card)syncPosScreen();
  }
 }
 hud.onclick=e=>{
  const btn=e.target.closest('[data-key]');
  const key=btn?.dataset.key;
  if(key==='focus')shopRoom.focusPayment();
  else if(key)select(/^\d+$/.test(key)?Number(key):key);
 };
 if(!shopRoom)return update();
 hud.textContent='Müşteri kasaya geliyor…';
 shopRoom.beginPayment(card?['Kart']:decomposeCash(paid),money,select,()=>{
  hud.innerHTML='<button data-key="focus">Kasaya yaklaş</button>';
 },update);
}

export function initUIControls(){
ensureThoughtBubble();
$$('[data-icon]').forEach(el=>{el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));if(el.title)el.setAttribute('aria-label',el.title)});

$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&(!e.offsetX||e.offsetX<0||e.offsetX>dialog.clientWidth||e.offsetY<0||e.offsetY>dialog.clientHeight))dialog.close()};

$('#basic').onclick=()=>showTray(false);$('#detail').onclick=()=>showTray(true);

$('#hint').onclick=()=>{showGuide();toast(products[id].tip)};

$('#radius').oninput=e=>{config().size=+e.target.value;sliders();updateCursor()};
$('#flow').oninput=e=>{config().flow=+e.target.value;sliders()};

$('#sampleHint').onclick=()=>{const state=sampling?.[1];cancelSample();if(state)mixPanel(state)};
$('#lens').onclick=()=>{
 save.lens=!save.lens;active($('#lens'),save.lens);persist();
 if(penHover)updateCursor();
 toast(save.lens?'Büyüteç açık · 2,75×':'Büyüteç kapalı.')
};

brief.onclick=e=>{if(!e.target.closest('button'))brief.classList.toggle('open')};

$('#layers').onclick=layerPanel;

$('#tipPick').onclick=tipPanel;

$('#funds').onclick=()=>tillPanel();

// Keep the opening view playable. Help is always available without a forced tutorial.
$('#shopHelp').onclick=()=>{
 modal('<h2>Dükkân rehberi</h2>'+
 '<section class="how"><h3>İlk müşterin</h3><p>Müşteriyi al düğmesine tıkla. Koltuğun yanındaki sehpadan bir ürüne dokun. Tab ile sehpaya dön. Referans fotoğrafının altındaki ürün simgeleri doğru tonu seçer. Yüzün üzerinde basılı tutup sürükle. H tuşu hedefi gösterir.</p></section>'+
 '<section class="how"><h3>İnce işçilik</h3><p>Sağ tuşla sürükleyerek yüzü çevir, tekerlekle yaklaş. Telefonda 3B döndürme simgesini ve iki parmağını kullan. M büyüteci, C renk atölyesini açar. Serbestçe boyayabilirsin. Simetri ve Sınırla isteğe bağlıdır.</p></section>'+
 '<section class="how"><h3>Kazancın</h3><p>Görünümü bitir ile sonucu incele. Randevuyu bitir ile ücreti al. İlk profesyonel fırça seti 85 ₺. Ek istek primi için en az %72 uyum gerekir. Satın aldığın uçları Boyut menüsünden seçebilirsin. Prestij sekmesindeki ürünlerle aynı randevuda birden fazla prim kazanabilirsin.</p></section>'+
 '<section class="how"><h3>Salonun</h3><p>Tabelaya basarak adını değiştir. Ajanda ile randevuları sırala ve ilk müşteriden önce prim hedefini seç. Kasada gelirini ve harcamalarını izle. Dükkânı gezerken büyük aynaya yaklaş ve F ile görünümünü düzenle. Yeni odalar ajandanın yanında.'+
 (flatSalon?'':' Dükkânı gez ile içeri gir. WASD veya sol alttaki oklarla yürü, sürükleyerek etrafına bak.')+'</p></section>'+
 '<div class="actions"><button class="secondary" id="helpAgenda">Ajanda</button><button class="primary" id="helpWork">'+$('#work').textContent+'</button></div>');
 $('#helpAgenda').onclick=schedulePanel;
 $('#helpWork').onclick=()=>{dialog.close();$('#work').click()}
};

// Appointments are assigned once per day. Only unstarted appointments can change slots.

$('#calendar').onclick=schedulePanel;
$('#salonName').onclick=()=>{
 modal('<h2>Dükkânının adı</h2><p>Seçtiğin isim tabelada ve dükkân ekranında görünecek.</p><form id="editSign"><input id="newName" aria-label="Dükkân adı" maxlength="23" placeholder="Maison Bella" autocomplete="off"><button type="submit" class="primary">Tabelayı değiştir</button></form>');
 $('#newName').value=save.sign||'';$('#newName').focus();
 $('#editSign').onsubmit=e=>{
  e.preventDefault();
  save.sign=$('#newName').value.trim().replace(/\s+/g,' ').slice(0,23);
  persist();dialog.close();updateClock();shopRoom?.build()
 }
};

// Preserve the active booking and all historical receipts when upgrading an old save.
}

export {
 toast, modal, active, confirmChange, settingsPanel, radioPanel,
 showClientThought, greetClientThought, reactClientThought, checkoutPanel,
 sprite, showTray, productList,
 hideGuide, showGuide, options, sliders, toolsUI, progress, wallet, clientUI, layerPanel,
 canUse, tipParams, tipPreview, tipPanel, bookEntry, tillPanel,
 currentDay, slot, planner, jobNumber, entries, dailyOffer, dayScore,
 prestigeIncome, payout, calculateFinalBill, settle, rejectAppointment, showShopSpeech, priceOfferPanel, displayHour, updateClock, makeFirst,
 showTarget, schedulePanel, chooseContract, evening,
 visitor, customerData, pastGuest, lookSteps, makeCard, photoBrief,
 showroomFacts, showroomArt, showroom, idealPhoto, unlockRoom
};
