// Preserve the active booking and all historical receipts when upgrading an old save.
if(save.dynamicFrom===undefined)save.dynamicFrom=save.inChair||save.booking.length||save.round%4?Math.floor(save.round/4)+1:Math.floor(save.round/4);
if(save.castFrom===undefined)save.castFrom=save.inChair||save.booking.length||save.round%4?Math.floor(save.round/4)+1:Math.floor(save.round/4);
const visitCache=new Map();
function visitor(n=jobNumber(),day=currentDay()){
 const key=day+'/'+n;
 if(!visitCache.has(key)){
  if(visitCache.size>24)visitCache.clear();
  visitCache.set(key,visit(day,n,day<save.dynamicFrom,day<save.castFrom))
 }
 return visitCache.get(key)
}
function customerData(person){return {...faces[person.request[0]],name:person.name}}
function pastGuest(e){return visitor(e.job??e.round%requests.length,Math.floor(e.round/4))}
function lookSteps(){
 const {k,finish}=commission();
 const steps=goal().map(([i,t])=>[i,t,i===k?finish:([1,3,8,4].includes(i)?1:0),[1,2,3,12].includes(i)?82:97]);
 return steps
}
let cardKey='',idealPhoto='';
function makeCard(){
 const key=[save.round,jobNumber(),save.light,save.shop.chair,!!sculpture].join('/');
 if(idealPhoto&&cardKey===key)return idealPhoto;
 const original={layers,style,jewel,clip,jewels,native,raw,base,frame,lights,eyesClosed,masks};
 const {k,finish}=commission();
 try{
  style=k===10?finish:startingStyle();eyesClosed=false;masks={};setBase();
  applyLook(lookSteps());render();
  const canvas=sculpture?sculpture.capture(584):art;
  const c=document.createElement('canvas');c.width=c.height=540;
  const g=c.getContext('2d');g.filter=lightFilters[save.light];g.drawImage(canvas,0,0,540,540);
  idealPhoto=c.toDataURL('image/jpeg',.94);cardKey=key;
 }finally{
  ({layers,style,jewel,clip,jewels,native,raw,base,frame,lights,eyesClosed,masks}=original);
  render()
 }
 return idealPhoto
}
function photoBrief(){
 const who=visitor(),tasks=goal(),{label}=commission();
 brief.innerHTML='<div class="tag">'+icon('image')+' Referans fotoğrafı</div><h1>'+who.name+'</h1><div class="subtitle">'+job()[1]+'</div>'+
 '<button id="photoWish" aria-label="İstenen makyajı büyüt"><img alt="Müşterinin istediği makyaj" src="'+makeCard()+'"><b>'+icon('lens')+'</b></button>'+
 '<div class="row wishScore"><span>Uyum</span><b id="likeness"></b></div><div class="wishTrack"><i></i></div>'+
 '<div class="tasks">'+tasks.map(([k,c])=>{
  const p=products[k],tone=p.colors[c];
  return '<button class="task" aria-label="'+p.label+' · '+tone.name+'"><span class="dot" style="background:'+tone.hex+'"></span>'+sprite(k)+'<span class="meter"></span></button>'
 }).join('')+'</div>'+
 '<div class="row compact"><small id="count"></small><button id="bonus" aria-label="Ek istek · '+label+'" title="'+label+'">'+icon('spark')+' <b>+25</b></button></div>';
 $('#photoWish').onclick=()=>{
  if(innerWidth<=900&&!brief.classList.contains('open')){brief.classList.add('open');return}
  modal('<h2>'+who.name+'</h2><p>'+job()[1]+'</p><img class="result referenceFull" src="'+idealPhoto+'" alt="Hedef görünüm"><button class="primary" id="returnLook">Makyaja dön</button>');$('#returnLook').onclick=()=>dialog.close()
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
