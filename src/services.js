import { $,dialog,salonStock,shades } from './data.js';
import { save,persist,levels,shopRoom,storePanel } from './main.js';
import { tone } from './audio.js';
import { nailService } from './nails.js';
import { hairService } from './hair.js';

// Only accepted strokes consume stock. A saved appointment owns its progress.
export function openService(order,name,onLeave,onPay){
 const free=order.practice;
 const state=free?{step:0,color:0,shape:0,finish:0}:save.service;
 const view=shopRoom.serviceSeat(order.kind);
 if(free){
  // A self-contained work surface is available even before the room is owned.
  shopRoom.room.visible=false;
  const {effects,box}=view;
  if(order.kind==='nails'){
   box(effects,3,.78,7.1,.74,.09,1.31,0xb1877f);
   for(const side of [-1,1])box(effects,3.213,.91,7.1+side*.165,.278,.17,.03,0xffecd0);
   box(effects,3.213,1,7.1,.278,.05,.36,0xb36e79);
   box(effects,3.213,.835,7.1,.278,.014,.32,0xad8ad9)
  }else box(effects,-3.66,1.6,6.3,6,6,.08,0xab867c)
 }
 const panel=document.createElement('section');
 panel.id='service';
 panel.innerHTML=`<div id="serviceSurface"></div>
  <div class="glass serviceTop"><button id="serviceExit">Salona dön</button>
   <div><b></b><small></small></div><button id="serviceStore">Sarf ↗</button></div>
  <div class="glass serviceDock"><p role="status"></p><strong></strong>
   <progress max="100"></progress><div id="serviceOptions"></div></div>`;
 $('#shop').append(panel);
 const get=s=>panel.querySelector(s),surface=get('#serviceSurface'),options=get('#serviceOptions');
 get('#serviceStore').hidden=!!free;
 get('b').textContent=name+' · '+order.name;
 get('small').textContent=order.detail;
 const controls=new AbortController();
 let active=false,busy=false,held=false,step;
 function say(text){get('p').textContent='“'+text+'”'}
 function stage(text,progress,stock){
  get('strong').textContent=text;
  get('progress').value=progress;
  if(!free)get('#serviceStore').textContent=stock?salonStock[stock][0]+' %'+Math.ceil(levels(stock).stock)+' ↗':'Sarf ↗'
 }
 function spend(key,amount){
  if(free)return true;
  const level=levels(key);
  if(level.stock+1e-6<amount){
   say(salonStock[key][0]+' yetmiyor. Sağ üstten doldurabilirsin.');
   return false
  }
  level.stock=Math.max(0,level.stock-amount);return true
 }
 function button(text,act,selected=false,color=''){
  const el=document.createElement('button');
  el.textContent=text;el.type='button';el.onclick=act;
  if(selected)el.className='primary';
  if(color){el.style.setProperty('--swatch',color);el.classList.add('serviceColor');el.title=text;el.setAttribute('aria-label',text)}
  options.append(el);return el
 }
 function choices(field,values){
  values.forEach((value,i)=>button(Array.isArray(value)?value[0]:value,()=>{
   state[field]=i;refresh()
  },state[field]===i,values===shades?value[1]:''))
 }
 function refresh(){
  if(!free)persist();
  options.replaceChildren();game.render();view.draw()
 }
 function close(pay){
  if(free)shopRoom.room.visible=true;
  controls.abort();game.stop(pay);view.leave(pay);panel.remove();
  if(!pay)onLeave()
 }
 function lock(value){
  busy=value;panel.classList.toggle('busy',busy);
  get('#serviceExit').disabled=get('#serviceStore').disabled=busy
 }
 function finish(){
  if(free){
   stage('Serbest çalışma tamamlandı',100);
   button('Hizmet seç',()=>{close(false);$('#practice').click()},true);return
  }
  stage('İşlem tamamlandı · Uyum %'+game.score(),100);
  button('Sonucu gör',()=>onPay(game.score(),()=>close(true)),true)
 }
 const ui={state,order,view,say,stage,spend,button,choices,refresh,finish,lock};
 const game=order.kind==='nails'?nailService(ui):hairService(ui);
 function begin(){
  if(active)return;
  active=true;game.begin();refresh()
 }
 panel.querySelector('#serviceExit').onclick=()=>close(false);
 get('#serviceStore').onclick=()=>{
  held=false;
  dialog.addEventListener('close',()=>{if(active&&panel.isConnected)refresh()},{once:true});
  storePanel('supplies')
 };
 window.addEventListener('keydown',e=>{
  if(dialog.open)return;
  e.stopImmediatePropagation();
  if(e.repeat||busy)return;
  if(e.key==='Escape'){e.preventDefault();close(false)}
  if(e.code==='KeyF')begin()
 },{capture:true,signal:controls.signal});
 function apply(e){
  if(!held||busy||step!==state.step)return;
  const r=surface.getBoundingClientRect();
  game.stroke(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
 }
 surface.onpointerdown=e=>{
  if(busy||e.button!==0)return;
  if(!active)return begin();
  held=true;step=state.step;surface.setPointerCapture(e.pointerId);apply(e)
 };
 surface.onpointermove=e=>{if(held)apply(e)};
 surface.onlostpointercapture=()=>{held=false;game.release?.()};
 if(free){begin();return}
 say('Bugün '+order.detail.toLocaleLowerCase('tr')+' istiyorum.');
 stage('İstasyona tıkla veya F tuşuna bas',0);
 button('Başla · F',begin,true);tone(523)
}
