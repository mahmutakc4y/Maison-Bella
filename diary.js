// Appointments are assigned once per day. Only unstarted appointments can change slots.
const hours=['09.00','11.00','13.00','15.00'];
const currentDay=()=>Math.floor(save.round/4),slot=()=>save.round%4;
const contracts=[
 {name:'Memnun müşteriler',detail:'En az 3 randevuda %72 veya daha yüksek puan al.',amount:30,target:3,success:e=>e.rating>=72},
 {name:'Ek istekler',detail:'4 müşteriden en az 3’ünün ek isteğini tamamla.',amount:45,target:3,success:e=>e.bonus>0},
 {name:'Kusursuz gün',detail:'4 randevunun her birinde en az %93 puan al.',amount:70,target:4,success:e=>e.rating>=93}
];
function planner(){
 const day=currentDay();
 if(save.plan?.day!==day){
  save.plan={day,deal:0,order:hours.map((_,i)=>(4*day+i)%requests.length)}
 }
 return save.plan
}
function jobNumber(){return planner().order[slot()]}
function entries(day){return save.ledger.filter(e=>Math.floor(e.round/4)===day)}
function dailyOffer(deal){
 const offer=contracts[deal];
 return save.shop?.trophy?{...offer,amount:offer.amount+40}:offer
}
function dayScore(day=currentDay(),deal=planner().deal){
 const offer=dailyOffer(deal),items=entries(day);
 const services=items.filter(e=>e.type==='service').reverse();
 const total=services.reduce((n,e)=>n+e.amount,0);
 const spent=items.reduce((n,e)=>n+Math.max(0,-e.amount),0);
 const tips=services.reduce((n,e)=>n+e.bonus,0);
 const progress=services.filter(offer.success).length;
 const reward=items.find(e=>e.type==='challenge')?.amount||0;
 return {offer,services,total,spent,tips,progress,reward,net:total-spent+reward}
}
function prestigeIncome(index,rating=100,count=visitor(index).request[3].length){
 const s=save.shop||{};
 return (s.espresso&&rating>=80?8:0)+(s.cabinet&&count>=4&&rating>=72?15:0)+(s.camera&&rating>=95?20:0)
}
function payout(index,rating=100){
 const quality=clamp(rating/100);
 const count=visitor(index).request[3].length;
 const gross=(22+count*10)*quality**1.75;
 return Math.round(gross*(1+save.rank*.15)*multiplier())+prestigeIncome(index,rating,count)
}
function settle(money,rating,bonus,stars){
 const day=currentDay();
 if(save.ledger.some(e=>e.round===save.round&&e.type==='service'))return false;
 bookEntry('service',money,rating,bonus);save.stars+=stars;
 const record=requests[jobNumber()][1];save.records[record]=Math.max(save.records[record]||0,rating);
 if(slot()===3){
  const {offer,progress,reward}=dayScore();
  if(progress>=offer.target&&!reward)bookEntry('challenge',offer.amount);
  save.closing={day,deal:planner().deal}
 }
 save.round++;save.booking=[];save.inChair=false;
 persist();return true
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
 if(save.inChair||save.booking.length||index<=current||index>3)return;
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
  const receipt=score.services.find(e=>e.round===4*currentDay()+i);
  const tag=i<slot()?(receipt?'%'+receipt.rating+' · '+receipt.amount+' ₺':'Tamamlandı'):(active?(ready?'Sırada':'Koltukta'):'En fazla '+(payout(id)+25)+' ₺');
  return '<div class="booking'+(active?' current':'')+'"><time>'+hours[i]+'</time><img alt="" src="'+assets[client.key]+'"><div><b>'+client.name+'</b><small>'+title+'</small></div>'+
   (i>slot()&&ready?'<button class="secondary" data-first="'+i+'" title="'+client.name+' için randevuyu öne al">Öne al</button>':'<em>'+tag+'</em>')+
   ''+'</div>'
 };
 modal('<h2>Ajanda <i>· Gün '+(today.day+1)+'</i></h2>'+showTarget(score)+
 ((!slot()&&ready)?'<button class="secondary" id="changeDeal">Günün hedefini seç</button>':'')+
 '<div id="daySlots">'+today.order.map(row).join('')+'</div>'+
 '<div class="row"><small>'+visitor().name+' için tam puanla '+payout(jobNumber())+' ₺<br>Ek istek +25 ₺</small><button class="primary" id="appointment">'+$('#work').textContent+'</button></div>');
 $$('[data-first]').forEach(el=>el.onclick=()=>makeFirst(+el.dataset.first));
 if($('#changeDeal'))$('#changeDeal').onclick=()=>chooseContract();
 $('#appointment').onclick=()=>{dialog.close();$('#work').click()}
}
function chooseContract(){
 if(slot()||save.inChair||save.booking.length)return;
 modal('<h2>Günün hedefi</h2><p>İlk müşteri koltuğa oturana kadar hedefini değiştirebilirsin. Başarırsan dördüncü randevudan sonra primi alırsın.</p>'+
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
 showTarget(score)+line('Hizmet geliri',total-tips)+line('Ek istekler',tips)+line('Gün sonu primi',reward)+line('Harcamalar',-spent)+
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
