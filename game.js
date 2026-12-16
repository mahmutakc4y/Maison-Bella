const icons={
 palette:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7c-1.7-1.1-.7-3.3.7-3.3H18c2 0 3-1 3-3 0-4-4-8-9-8ZM7 11a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0M11 7a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0M17 8a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0',
 lens:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',orbit:'M16 5c4 1 6 4 6 7 0 4-4 7-10 7S2 16 2 12c0-4 4-7 10-7m-3-3 3 3-3 3m3 1v6m-3-3h6',
 blend:'M4 17Q8 6 13 4Q19 2 21 9Q22 15 10 20Q3 23 4 17ZM8 9l8 8',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v6m0 10v6M1 12h6m10 0h6M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 lid:'M2 9Q12 21 22 9M5 12l-2 3m6-1-1 4m7-4 1 4m3-6 2 3',
 layers:'M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
 book:'M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1M4 9h16M8 2v4m8-4v4m-8 8 3 3 5-5',
 spark:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM18 2v7M15 5.5h6',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 5q0 6 5 7-5 1-5 7 0-6-5-7 5-1 5-7Z',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM4 17l5-6 4 4 3-3 5 6M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 muted:'M10 17V5l10-2v10M10 17q0 4-4 4t-1-4q2-2 5-1m10-3q0 4-4 4t-1-4q2-2 5-1M3 3l18 18',
 music:'M10 17V5l10-2v10M10 17q0 4-4 4t-1-4q2-2 5-1m10-3q0 4-4 4t-1-4q2-2 5-1',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2',
 reset:'M3 11a9 9 0 1 1 3 8M3 4v7h7',brush:'M7 15Q2 14 3 20l-1 2q10-1 7-6L21 5q2-4-2-3L7 15Zm0 0 2 2',
 drop:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM8 15q0 3 3 3',
 mirror:'M12 2v3m0 3v3m0 3v3m0 3v2M8 5 2 17h6ZM16 5l6 12h-6Z',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 erase:'M3 14 14 3q1-1 2 0l6 6-11 12H8ZM8 9l8 7m-6 5h12',
 undo:'M9 5 3 11l6 6M4 11h9q8 0 8 8',redo:'M15 5l6 6-6 6m5-6h-9q-8 0-8 8',
 compare:'M12 2v20M8 5H3v14h5M16 5h5v14h-5M6 12h.5m11 0h.5',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',hand:'M6 12V6a1.5 1.5 0 1 1 3 0v5-7a1.5 1.5 0 1 1 3 0v7-6a1.5 1.5 0 1 1 3 0v6-4a1.5 1.5 0 1 1 3 0v8c0 9-10 8-12 4l-4-6q-1-4 4-1Z',
 arrow:'M3 12h18m-7-7 7 7-7 7',x:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5'
};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
$$('[data-icon]').forEach(el=>{el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));if(el.title)el.setAttribute('aria-label',el.title)});
const dialog=$('dialog'),brief=$('#brief'),stage=$('#stage'),ring=$('#ring'),opts=$('#options');
const key='maison-bella-v1',defaults={round:0,coins:0,stars:0,rank:0,records:{},wand:true,album:[],mode:0,model:0,booking:[],studio:[],light:0};
let save;
try{save={...defaults,...JSON.parse(localStorage.getItem(key))}}catch{save={...defaults}}
let actions,redo=[],id=8,settings=products.map((p,k)=>({color:p.base,mode:[1,3,4,8].includes(k)?1:0,size:p.size,flow:82})),sym=false,lock=false,erase=false,blend=false;
let delay,scale=1,tx=0,ty=0,unit=1,current=null,pan=false,space=false,drag=null,raf,points=new Map(),pinch;
const job=()=>visitor().request,config=()=>settings[id],goal=()=>job()[3],done=v=>v>=.93;
function toast(message){
 clearTimeout(delay);$('#tip').textContent=message;$('#tip').classList.add('show');
 delay=setTimeout(()=>$('#tip').classList.remove('show'),2800);
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(save));$('#saveIssue').hidden=true}
 catch{$('#saveIssue').hidden=false}
}
function modal(html){
 cancelSample();hideCursor();
 if(preview)toggleCompare();
 $('article').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&(!e.offsetX||e.offsetX<0||e.offsetX>dialog.clientWidth||e.offsetY<0||e.offsetY>dialog.clientHeight))dialog.close()};
function active(el,test){
 el.classList.toggle('active',test);el.setAttribute('aria-pressed',!!test);
}
const accessory=()=>id===11||id===19;
function sprite(k){
 const extra=k>=12;
 return '<b style="'+(extra?'background-image:var(--details);background-size:400% 200%;':'')+'background-position:'+((k%4)*100/3)+'% '+Math.floor((extra?k-12:k)/4)*(extra?100:50)+'%"></b>';
}
function showTray(extra){
 $('#products').classList.toggle('extra',extra);
 active($('#basic'),!extra);active($('#detail'),extra);
}
$('#basic').onclick=()=>showTray(false);$('#detail').onclick=()=>showTray(true);
function productList(){
 $('#products').innerHTML=products.map((p,k)=>'<button class="product" title="'+p.tip+'">'+sprite(k)+p.label+'</button>').join('');
 $$('.product').forEach((el,k)=>el.onclick=()=>choose(k));
}
function choose(k,color){
 if(station?.browsing){station.take(k,color,true);return}
 hideGuide();
 if(preview)toggleCompare();
 id=k;orbitMode=false;erase=blend=false;pan=false;showTray(id>=12);
 if(eyesClosed&&[14,17].includes(id))setEyes(false);
 if(scale>1)focusArea();
 if(color!==undefined){config().color=color;config().hex=null}
 $$('#products .product').forEach((el,i)=>{el.classList.toggle('selected',i===id);el.setAttribute('aria-pressed',i===id)});
 if(innerWidth<=900)$$('.product')[id].scrollIntoView({block:'nearest',inline:'center'});
 options();tone(320+k*22);
}
let timerGuide;
function hideGuide(){clearTimeout(timerGuide);if($('#guide').classList.contains('visible')){$('#guide').classList.remove('visible');sculpture?.paint(false)}}
function showGuide(){
 if(station?.busy||station?.browsing)return;
 if(preview)toggleCompare();
 if(accessory())return toast(products[id].tip);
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
$('#hint').onclick=()=>{showGuide();toast(products[id].tip)};
function options(){
 const p=products[id],s=config(),shade=p.colors[s.color];
 let html='<div class="row"><h3>'+p.label+'</h3><small class="shade">'+(accessory()?shade.name:'<button title="Renk atölyesi (C)" id="paletteLab">'+icon('palette')+'<span>'+(s.hex?'Özel ton':shade.name)+'</span></button>')+(!accessory()?'<input type="color" title="Kendi tonunu karıştır" aria-label="Özel ton" value="'+(s.hex||shade.hex)+'">':'')+'</small></div>';
 if(id===10)html+='<div class="styles">'+face.styles.map((t,k)=>'<button class="style '+(style===k?'active':'')+'"><img src="'+assets[face.key+(k?'2':'')]+'" alt="">'+t+'</button>').join('')+'</div>';
 html+='<div class="palette">'+p.colors.map(({name,hex},i)=>'<button class="swatch '+(!s.hex&&i===s.color?'active':'')+'" aria-label="'+name+'" title="'+name+'" style="background-color:'+hex+'"></button>').join('')+'</div>';
 html+='<div class="choices">'+p.modes.map((label,m)=>'<button class="'+(m===s.mode?'active':'')+'">'+label+'</button>').join('')+'</div>';
 if(accessory())html+='<p>'+p.tip+'</p><button id="wear" class="primary">'+(id===19?(clip?'Tokayı çıkar':'Tokayı tak'):(jewel?'Küpeleri çıkar':'Küpeleri tak'))+'</button>';
 opts.innerHTML=html;
 $$('.swatch').forEach((el,k)=>el.onclick=()=>{s.color=k;s.hex=null;erase=blend=false;if(accessory())wear();else options();tone(520+20*k)});
 $$('#options .choices button').forEach((el,k)=>el.onclick=()=>{s.mode=k;if(accessory())wear();else options()});
 $$('#options .style').forEach((el,k)=>el.onclick=()=>{
  if(style===k)return;
  const change=()=>{commit({type:'style',value:k});options();dialog.close()};
  if(layers[10]){modal('<h2>Saç modeli değişsin mi?</h2><p>Yeni modelde saç boyası temizlenir. Makyajın korunur.</p><button class="primary" id="change">Modeli değiştir</button>');$('#change').onclick=change}
  else change();
 });
 if(!accessory())$('#paletteLab').onclick=()=>mixPanel();
 if(!accessory())$('#options input[type=color]').onchange=e=>{s.hex=e.target.value;erase=blend=false;options()};
 if(accessory())$('#wear').onclick=()=>wear(!!(id===11?jewel:clip));
 $$('.task').forEach((el,i)=>el.classList.toggle('chosen',goal()[i][0]===id));
 $('#brush').hidden=accessory();
 $('#lock').disabled=[10,14,17].includes(id);
 active($('#lock'),lock||$('#lock').disabled);
 $('#radius').min=save.shop.tools||save.mode?1:6;$('#radius').value=s.size;s.size=+$('#radius').value;$('#flow').value=s.flow;sliders();toolsUI();
}
function wear(remove=false){
 commit({type:id===11?'jewel':'clip',value:remove?null:[config().color,config().mode]});options();
}
function prepareWand(){
 const i=blend?1:[0,0,0,1,1,2,3,2,4,5,0,0,5,2,1,2,1,3,2,0][id];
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
$('#wandToggle').onclick=()=>{save.wand=!save.wand;toolsUI();persist();toast(save.wand?'Fırça görünümü açık':'Hassas imleç açık')};
function sliders(){
 for(let el of $$('input[type=range]')){
  el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%');
  el.nextElementSibling.textContent=el.id==='radius'?el.value:el.id==='tipAngle'?el.value+'°':'%'+el.value;
 }
}
$('#radius').oninput=e=>{config().size=+e.target.value;sliders();updateCursor()};
$('#flow').oninput=e=>{config().flow=+e.target.value;sliders()};
function toolsUI(){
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
$('#sampleHint').onclick=()=>{const state=sampling?.[1];cancelSample();if(state)mixPanel(state)};
$('#lens').onclick=()=>{
 save.lens=!save.lens;active($('#lens'),save.lens);persist();
 if(penHover)updateCursor();
 toast(save.lens?'Büyüteç açık · 2,75×':'Büyüteç kapalı.')
};
$('#sym').onclick=()=>{sym=!sym;toolsUI()};
$('#lock').onclick=()=>{lock=!lock;toolsUI();toast(lock?'Fırça hedef bölgeyle sınırlı.':'Serbest fırça açık. Saç boyası saçta kalır.')};
$('#erase').onclick=()=>{blend=false;erase=!erase;toolsUI()};
$('#blend').onclick=()=>{
 if(accessory())return;
 if(!layers[id]&&!blend)return toast('Önce '+products[id].label.toLocaleLowerCase('tr-TR')+' uygula.');
 erase=false;blend=!blend;toolsUI();
 toast(blend?'Geçişleri yumuşatmak için fırçayı sürükle.':'Renk uygulama açık.');
};
$('#pan').onclick=()=>{orbitMode=false;pan=!pan;toolsUI()};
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
function clientUI(){
 active($('#career'),!save.mode);active($('#free'),!!save.mode);
 if(save.mode){
  brief.innerHTML='<div class="tag">'+icon('spark')+'Serbest stil</div><h1>'+actorName()+'</h1><p class="hint">Bir model seç ve kendi görünümünü tasarla.</p><div class="models">'+faces.map((f,k)=>'<button class="'+(save.model===k&&!save.studioPerson?'active':'')+'"><img src="'+assets[f.key]+'" alt="">'+f.name+'</button>').join('')+'</div>';
  brief.insertAdjacentHTML('beforeend','<button id="randomGuest" class="secondary">'+icon('spark')+' Yeni yüz</button><button id="looks" class="secondary">'+icon('spark')+' Stil kataloğu</button>');$('#looks').onclick=lookbook;
  $('#randomGuest').onclick=()=>{
   const roll=()=>{const v=visit(1+Math.floor(Math.random()*1000000),Math.floor(Math.random()*16));save.model=v.request[0];save.studioPerson=v;save.studio=[];dialog.close();start()};
   if(actions.length)confirmChange('Yeni yüz oluşturulsun mu?','Serbest çalışmanın yerini yeni yüz alacak. Randevun korunur.',roll);else roll()
  };
  $$('.models button').forEach((el,i)=>el.onclick=()=>{
   if(i===save.model&&!save.studioPerson)return;
   const change=()=>{save.model=i;save.studioPerson=null;save.studio=[];start();dialog.close()};
   if(actions.length)confirmChange('Model değişsin mi?','Bu serbest çalışmanın yerini yeni model alacak.',change);else change();
  });
 }else{
  photoBrief();
 }
 $('#finish').innerHTML=icon(save.mode?'download':'arrow')+(save.mode?'Görünümü kaydet':'Görünümü bitir');
}
brief.onclick=e=>{if(!e.target.closest('button'))brief.classList.toggle('open')};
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
$('#layers').onclick=layerPanel;
function confirmChange(title,copy,fn){
 modal('<h2>'+title+'</h2><p>'+copy+'</p><div class="actions"><button class="secondary" id="cancel">Vazgeç</button><button class="primary" id="ok">Devam et</button></div>');
 $('#ok').onclick=fn;$('#cancel').onclick=()=>dialog.close();
}
function start(){
 station?.leave();
 eyesClosed=false;preview=false;orbitMode=false;turnFace(0,0,true);$('#split').style.display='none';brief.classList.remove('open');
 face=faces[save.mode?save.model:job()[0]];actions=save.mode?save.studio:save.booking;
 redo=[];masks={};restore(actions);sculpture?.seat();wallet();clientUI();
 if(save.mode)choose(8);else choose(...goal()[0]);
 settings[0].color=[3,8,1,2,3,1][baseIndex(faces.indexOf(face))];settings[12].color=[2,7,0,1,2,1][baseIndex(faces.indexOf(face))];
 scale=1;tx=ty=0;layout();persist();
 if(!save.mode&&save.inChair&&$('#shop').hidden)station?.ready();
}
$('#career').onclick=()=>{if(save.mode){enterRoom()}else brief.classList.toggle('open')};
$('#free').onclick=()=>{if(!save.mode){save.mode=1;start()}if(innerWidth<=900)brief.classList.add('open')};
function changed(){
 if(!layers[id])blend=false;
 const before=$$('.task.done').length;progress();toolsUI();persist();
 if($$('.task.done').length>before){sculpture?.react();tone(784);tone(1046,.1);toast('İstek tamamlandı  ✓')}
}
function commit(a,drawn=false){
 if(preview)toggleCompare();
 if(!drawn){applyAction(a);render()}
 actions.push(a);redo=[];changed();
}
function historyStep(forward){
 if(current||!(forward?redo:actions).length)return;
 if(preview)toggleCompare();
 if(forward){const a=redo.pop();applyAction(a);actions.push(a);render()}
 else{redo.push(actions.pop());restore(actions)}
 changed();options();
}
$('#undo').onclick=()=>historyStep(false);$('#redo').onclick=()=>historyStep(true);
$('#reset').onclick=()=>{
 if(!actions.length)return toast('Henüz bir uygulama yok.');
 confirmChange('Görünüm sıfırlansın mı?','Tüm ürünler, küpeler ve saç modeli sıfırlanır. Bu işlemi geri alabilirsin.',()=>{commit({type:'clear'});options();dialog.close()});
};
let originX=0,originY=0;
function layout(){
 const w=stage.clientWidth,h=stage.clientHeight,small=innerWidth<=900;
 const mid=small?w/2:($('#brief').getBoundingClientRect().right+$('#kit').getBoundingClientRect().left)/2;
 const width=small?w:$('#kit').getBoundingClientRect().left-$('#brief').getBoundingClientRect().right;
 const size=Math.min(h*1.07,width*1.68)*scale;
 unit=size/S;tx=clamp(tx,-(scale-1)*size/scale*.54,(scale-1)*size/scale*.54);
 ty=clamp(ty,-(scale-1)*size/scale*.55,(scale-1)*size/scale*.55);
 originX=mid-size/2+tx;originY=h*.47-size*.465+ty+(document.body.dataset.chair?(innerWidth<=900?29:32):0);
 art.style.width=size+'px';art.style.transform='translate('+originX+'px,'+originY+'px)';
 $('#guide').style.cssText=art.style.cssText;
 const sculpt=$('#sculpt');sculpt.style.filter=art.style.filter;sculpture?.resize();
 $('#zoom').textContent=+scale.toFixed(1)+'×';$('#in').disabled=scale>=(save.shop.mirror?6:4);$('#out').disabled=scale<=1;
 $('#split').style.left=originX+splitAt*size+'px';
 if(penHover)queueCursor(penHover.x,penHover.y,penHover.touch);
}
function coords(x,y){
 const u=(x-originX)/unit,v=(y-originY)/unit;
 if(id===10&&isTurned())return sculpture.hairPoint(u,v)?.paint||null;
 if(isTurned())return u>=0&&v>=0&&u<=S&&v<=S?sculpture.hit(u,v):null;
 return [Math.round(u),Math.round(v)]
}
function zoomBy(factor,x,y){
 const old=scale;scale=clamp(scale*factor,1,save.shop.mirror?6:4);
 if(scale<1.04)scale=1;
 if(x!==undefined){const ratio=scale/old;tx+=(x-originX-unit*S*.5)*(1-ratio);ty+=(y-originY-unit*S*.465)*(1-ratio)}
 else{tx*=scale/old;ty*=scale/old}
 layout();
}
function focusArea(){
 let [x,y]=[8,9,15].includes(id)?face.lip:[4,5,6,7,12,14,16,17,18].includes(id)?[face.axis,face.eye[0][1]-20]:id===10||id===19?[face.axis,265]:[face.axis,619];
 [x,y]=onSurface(x,y);
 tx=(S*.5-x)*unit;ty=(S*.465-y)*unit;layout();
}
$('#zoom').onclick=()=>{scale=1;tx=ty=0;layout()};
$('#in').onclick=()=>{zoomBy(1.4);focusArea()};$('#out').onclick=()=>zoomBy(1/1.4);
window.addEventListener('resize',layout);
stage.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY>0?1/1.14:1.14,e.clientX,e.clientY-stage.getBoundingClientRect().top)};
function toggleCompare(){
 preview=!preview;splitAt=.5;$('#split').style.display=preview?'block':'none';toolsUI();layout();render();
 if(preview)toast('Karşılaştırmak için çizgiyi kaydır.');
}
$('#compare').onclick=toggleCompare;
$('#eyes').onclick=()=>setEyes(!eyesClosed);
function drawTo(p,device){
 const last=current.points.at(-1);
 if(last&&last[0]===p[0]&&last[1]===p[1])return;
 const pressure=device?.pointerType==='pen'&&device.pressure>0?Math.round(device.pressure*100):current.force?.at(-1);
 if(pressure!==undefined){current.force??=Array(current.points.length).fill(100);current.force.push(pressure)}
 current.points.push(p);segment(current,last||p,p,current.points.length-1);
 if(last&&playing)brushNoise(Math.hypot(last[0]-p[0],last[1]-p[1]),current);
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;flush()});
}
function moveSplit(x){splitAt=clamp((x-originX)/(S*unit));layout();if(!sculpture)render()}
function local(e){return [e.clientX,e.clientY-stage.getBoundingClientRect().top]}
function finishStroke(){
 if(!current)return;
 flush();const a=current;current=null;
 if(painted)commit(a,true);else toast(a.erase?'Bu bölgede seçili üründen yok.':products[a.id].tip);
}
let tap=null;
function startMark(x,y,device){
 sculpture?.neutral();
 const point=coords(x,y);if(!point)return;
 const {size,flow,color,mode}=config();
 if(layers[id]?.opacity===0){commit({type:'opacity',id,value:1});toast('Katman görünür hale geldi.')}
 current={...tipParams(),freeDots:!lock&&!erase&&!blend&&[13,16,18].includes(id),id,blend,hex:config().hex,closed:eyesClosed,color,mode,r:size,flow:save.shop.tools||save.mode||lock?flow:flow*.7,sym,lock,erase,points:[]};
 beginStroke(current);drawTo(point,device)
}
function touchSpan(){
 const [[a,b],[c,d]]=[...points.values()];
 return {size:Math.max(1,Math.hypot(a-c,b-d)),x:(a+c)*.5,y:(b+d)*.5}
}
stage.onpointerdown=e=>{
 hideGuide();
 if(e.button>2)return;
 if(sampling){if(e.button===0)readSample(...local(e));else cancelSample();e.preventDefault();return}
 stage.setPointerCapture(e.pointerId);
 const [x,y]=local(e);points.set(e.pointerId,[x,y]);
 if(points.size>1){
  tap=null;finishStroke();drag=orbitDrag=null;pinch=touchSpan();hideCursor();return
 }
 pinch=null;
 if(preview)return moveSplit(x);
 if(sculpture&&(e.button===2||orbitMode&&!space)){orbitDrag=[x,y,viewAngles.yaw,viewAngles.pitch];hideCursor();return}
 if(space||pan||e.button===1){drag=[x-tx,y-ty];hideCursor();return}
 if(accessory())return toast(products[id].tip);
 if(eyesClosed&&[14,17].includes(id))setEyes(false);
 if(e.pointerType==='touch')tap=[x,y];
 else startMark(x,y,e);
 queueCursor(x,y,e.pointerType==='touch')
};
stage.onpointermove=e=>{
 const [x,y]=local(e);
 if(points.has(e.pointerId))points.set(e.pointerId,[x,y]);
 if(points.size>1){
  const pair=touchSpan();
  if(pinch){
   zoomBy(pair.size/pinch.size,pinch.x,pinch.y);
   tx+=pair.x-pinch.x;ty+=pair.y-pinch.y;layout()
  }
  pinch=pair;return
 }
 if(pinch)return;
 if(preview){if(points.has(e.pointerId))moveSplit(x);return}
 if(orbitDrag){turnFace(orbitDrag[2]+(x-orbitDrag[0])*.24,orbitDrag[3]+(y-orbitDrag[1])*.12);return}
 if(orbitMode&&!drag)return;
 if(drag){tx=x-drag[0];ty=y-drag[1];layout();return}
 if(tap&&Math.hypot(x-tap[0],y-tap[1])>3){startMark(...tap);tap=null}
 if(current){
  const p=coords(x,y),last=current.points.at(-1),speed=(save.speed||85)/100;
  if(!p||id===10&&Math.abs(last[0]-p[0])>S/2){finishStroke();hideCursor();return}
  drawTo(p.map((n,k)=>Math.round(last[k]+speed*(n-last[k]))),e)
 }
 if(!sampling&&!pan&&!space&&!accessory())queueCursor(x,y,e.pointerType==='touch')
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
 if(!points.delete(e.pointerId))return;
 if(!points.size)pinch=null;
 if(tap&&e.type==='pointerup')startMark(...tap);
 tap=null;
 if(current&&e.type==='pointerup'){const p=coords(...local(e));if(p)drawTo(p)}
 drag=orbitDrag=null;finishStroke();
 if(e.pointerType==='touch'||e.type!=='pointerup')hideCursor();
 else if(!points.size)queueCursor(...local(e))
};
stage.onpointerleave=hideCursor;
document.onkeydown=e=>{
 if(dialog.open||current)return;
 if(!$('#shop').hidden){
  if(e.code==='Escape'&&walking)$('#skip').click();
  if(e.code==='KeyH'&&!walking&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('#shopHelp').click();
  return
 }
 if(e.ctrlKey||e.metaKey){
  if(['z','y'].includes(e.key.toLowerCase())){e.preventDefault();historyStep(e.key.toLowerCase()==='y'||e.shiftKey)}
 }else if(e.code==='Space'&&(e.target===document.body||e.target.matches('button:focus:not(:focus-visible)'))){space=true;toolsUI();e.preventDefault()}
 else if(e.code==='KeyC')mixPanel();
 else if(e.code==='KeyM')$('#lens').click();
 else if(e.code==='KeyQ')$('#turnLeft').click();
 else if(e.code==='KeyE')$('#turnRight').click();
 else if(e.code==='KeyR')$('#turnMode').click();
 else if(e.code==='Digit0')$('#straight').click();
 else if(e.code==='KeyB')$('#blend').click();
 else if(e.code==='KeyH')$('#hint').click();
 else if(e.code==='KeyF')$('#wandToggle').click();
 else if(e.code==='KeyG')setEyes(!eyesClosed);
 else if(e.key==='Escape'){if(preview)toggleCompare();else{orbitMode=erase=blend=pan=false;toolsUI()}}
 else if(e.key==='['||e.key===']'){$('#radius').value=config().size+(e.key===']'?5:-5);$('#radius').dispatchEvent(new Event('input'))}
};
document.onkeyup=e=>{if(e.code==='Space'){space=false;toolsUI()}};
window.onblur=()=>{space=false;finishStroke();tap=pinch=drag=orbitDrag=null;points.clear();hideCursor()};
function photo(size){
 const c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d');g.imageSmoothingQuality='high';g.filter=lightFilters[save.light];g.drawImage(visiblePhoto(),0,0,size,size);return c.toDataURL('image/jpeg',.9);
}
function download(){
 const a=document.createElement('a');a.download='Maison Bella - '+actorName()+'.png';const c=surface();c.filter=lightFilters[save.light];c.drawImage(visiblePhoto(),0,0);a.href=c.canvas.toDataURL();a.click();c.canvas.width=0;
}
function archive(score){
 save.album.unshift({name:actorName(),person:faceProfile(),model:faces.indexOf(face),tag:save.mode?'Serbest stil':job()[1],score,view:{...viewAngles},lighting:save.light,lids:eyesClosed,steps:structuredClone(actions.slice(Math.max(0,actions.findLastIndex(a=>a.type==='clear')))),img:photo(512)});
 save.album=save.album.slice(0,12);persist();
}
$('#finish').onclick=()=>{
 if(station?.busy)return;
 hideGuide();
 if(preview)toggleCompare();
 const scores=progress()||[],rating=Math.round(100*scores.reduce((a,b)=>a+(done(b)?1:b),0)/(scores.length||1));
 const stars=rating>=93?3:rating>=72?2:rating>=45?1:0;
 const bonus=earned()&&rating>=72?25:0;
 const money=bonus+payout(jobNumber(),rating),ticket=save.round,prestige=prestigeIncome(jobNumber(),rating);
 const copy=save.mode?'Serbest stil':stars===3?'“Tam hayal ettiğim gibi oldu!”':stars===2?'“Çok güzel, birkaç küçük dokunuş daha olabilir.”':'“İsteklerime bir kez daha bakabilir miyiz?”';
 modal('<h2>'+actorName()+' <i>• '+(save.mode?'Serbest':job()[1])+'</i></h2><img class="result" src="'+photo(630)+'" alt="Son görünüm">'+
 (save.mode?'':'<div class="row"><h2 class="gold" style="margin:12px 0 0">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</h2><b>%'+rating+' memnuniyet</b><b>+'+money+' ₺</b></div>')+
 '<p>'+copy+(!save.mode&&prestige?' <b>Prestij geliri olarak '+prestige+' ₺ dahil.</b>':'')+(bonus?' <b>Ek istek için 25 ₺ dahil.</b>':'')+'</p>'+report(scores)+'<button id="sheet" class="secondary">'+icon('compare')+' Önce / Sonra fotoğrafını indir</button><div class="actions"><button id="back" class="secondary">Düzenle</button><button id="export" class="secondary">'+icon('download')+' PNG indir</button><button class="primary" id="next">'+(save.mode?'Portfolyoya ekle':'Randevuyu bitir')+'</button></div>');
 wireReport();$('#export').onclick=download;$('#back').onclick=()=>dialog.close();
 $('#next').onclick=()=>{
  if(ticket!==save.round||!dialog.open)return;
  archive(save.mode?null:rating);dialog.close();tone(523);tone(659,.12);tone(784,.25);
  if(save.mode)return toast('Portfolyona eklendi.');
  const departing=job()[0],departName=actorName();
  if(eyesClosed)setEyes(false);
  if(!settle(money,rating,bonus,stars))return;
  shopRoom?.makeover();runWalk(false,departing,money,departName);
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
const lightFilters=['none','sepia(.17) saturate(1.15) brightness(1.04)','saturate(.86) contrast(.96) brightness(1.09)','hue-rotate(-11deg) brightness(.94) contrast(1.04)'];
const themes=['Klasik','Gün batımı','İnci','Gül bahçesi'],costs=[200,460,850];
$('#wallet').onclick=()=>{
 const k=save.rank,cost=costs[k];
 modal('<h2>Salonum</h2><div class="row"><b>'+icon('coin')+' '+save.coins+' ₺</b><b>Seviye '+(k+1)+'</b><b>★ '+save.stars+'</b></div><p>'+save.round+' randevu tamamladın. Gelir bonusun %'+k*15+'.</p><div class="line"></div><h3>Salon ışığı</h3><p>Işık seçimin fotoğraflara da yansır. Her yükseltme yeni bir ışık açar ve randevu gelirini %15 artırır.</p><div class="styles">'+themes.map((n,i)=>'<button class="style '+(save.light===i?'active':'')+'" '+(i>k?'disabled':'')+'>'+n+(i>k?' '+icon('lock'):'')+'</button>').join('')+'</div>'+(cost?'<div class="actions"><button id="buy" class="primary" '+(save.coins<cost?'disabled':'')+'>Salonu yükselt · '+cost+' ₺</button></div>':'<p>En üst seviyeye ulaştın.</p>'));
 const recent=save.ledger.filter(e=>e.type==='service').slice(0,16);
 if(recent.length)$('article').insertAdjacentHTML('beforeend','<div class="line"></div><h3>Son randevular</h3><div class="records">'+recent.map(e=>{
  const who=pastGuest(e),n=e.rating>=93?3:e.rating>=72?2:e.rating>=45?1:0;
  return '<div class="record"><img alt="" src="'+assets[faces[who.request[0]].key]+'"><span>'+who.name+'<small>'+who.request[1]+'</small></span><b>%'+e.rating+'</b><strong>'+'★'.repeat(n)+'☆'.repeat(3-n)+'</strong></div>'
 }).join('')+'</div>');
 $$('.styles button').filter(b=>dialog.contains(b)).forEach((b,i)=>b.onclick=()=>{save.light=i;wallet();persist();$('#wallet').click()});
 if(cost)$('#buy').onclick=()=>{bookEntry("light",-cost);save.rank++;save.light=save.rank;wallet();persist();tone(880);$('#wallet').click()};
};
$('#help').onclick=()=>modal('<h2>Stüdyo rehberi</h2><p><b>1. Müşteriyi dinle</b><br>Sehpadan ürüne tıklayarak eline al. Tab ile sehpaya dön. Referans fotoğrafını büyütüp incele. Altındaki renklerden birine dokunarak ürünü ve tonu seç. Hedef simgesi veya H tuşu uygulama alanını gösterir. Küçük ekranda istekleri görmek için küçük fotoğrafa dokun.</p><p><b>2. Fırçayı sürükle</b><br>Boyut ve yoğunluğu ayarla. Basınca duyarlı kalemde hafif bastırdığında iz incelir. Boyut düğmesiyle uç seç. M tuşu büyüteci, C tuşu renk atölyesini açar. Çil, sim ve kristalleri istediğin yere sür. Sınırla düğmesiyle hazır desenleri takip edebilirsin. Halka dolunca istek tamamlanır. Üst üste geçişlerle rengi artır. Bitiş seçimi sonraki fırça hareketlerine uygulanır.</p><p><b>3. Ayrıntıya in</b><br>Sağ fare tuşuyla sürükleyerek yüzü çevir. Q ve E tuşlarıyla açıyı değiştir. 0 ile karşıya dön. Göz simgesi veya G tuşuyla gözleri kapatıp aç. Fare tekerleği veya iki parmakla yakınlaş. El aracıyla kaydır. 1× düğmesi görünümü sıfırlar. Önce / Sonra çizgisini sürükleyerek karşılaştır.</p><p>F tuşuyla fırça görünümünü açıp kapat. Katmanlar simgesinden tek bir ürünü hafiflet veya kaldır.</p><p><b>Simetri</b> iki tarafı boyar. <b>Sınırla</b> taşmayı önler. <b>Dağıt</b> seçili ürünün renk geçişlerini yumuşatır. <b>Silgi</b> seçili ürünü temizler. Ctrl+Z geri alır, Ctrl+Y yineler.</p><p><b>4. Randevuyu bitir</b><br>Renk uyumu ve doğru bölgeleri boyaman puan kazandırır. Ek isteği tamamlayıp en az %72 memnuniyete ulaşırsan 25 ₺ kazanırsın. Kazancınla dükkânını geliştir. Yüksek çözünürlüklü PNG için bitirmeden önce indir. Serbest moddaki stil kataloğunda altı örnek makyajı inceleyebilirsin.</p><p>İlerleme bu tarayıcıda saklanır. Özel pencereyi kapatmak kayıtları silebilir.</p>');
let audio,playing=false,timer,beat=0,master;
function tone(freq,when=0,len=.35,gain=.055){
 if(!playing)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+when;
 o.type='sine';o.frequency.value=freq;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g).connect(master);o.start(t);o.stop(t+len+.05);
}
function melody(){
 const chord=[[50,57,60,64,65],[43,55,59,62,69],[48,55,59,62,64],[45,52,55,60,64]][Math.floor(beat/8)%4];
 const hz=n=>440*2**((n-69)/12);
 if(!(beat%8))chord.forEach((n,i)=>tone(hz(n),.12*i,4.5,.039));
 if(beat%3!==1)tone(hz(chord[[3,4,2,3,1,3,2,4][beat%8]]+12),0,2,.021);
 beat++;
}
let noiseBuffer,lastRustle=-1;
function brushNoise(length,action){
 const t=audio.currentTime;
 if(length<1.2||t-lastRustle<.052)return;
 lastRustle=t;
 if(!noiseBuffer){
  noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.32),audio.sampleRate);
  const data=noiseBuffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const pencil=[5,7,15].includes(action.id),spray=action.point===2;
 const level=clamp(length/28,.15,1)*(spray?.078:pencil?.04:.055);
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 source.buffer=noiseBuffer;filter.type='bandpass';filter.Q.value=spray?.58:1.2;
 filter.frequency.value=(spray?5800:pencil?2100:action.id===8?590:1120)*(1+Math.min(length*.009,.45));
 gain.gain.setValueAtTime(.00001,t);gain.gain.linearRampToValueAtTime(level,t+.013);
 gain.gain.exponentialRampToValueAtTime(.00001,t+.127);
 source.connect(filter).connect(gain).connect(master);source.start(t,Math.random()*.1,.14)
}
function footfall(step){
 if(!playing)return;
 const level=save.shop.floor?.039:.066;
 tone(step%2?107:124,0,.094,level);
 tone(280+step%3*22,.025,.074,.013)
}
function doorChime(){
 for(const [i,hz] of [1174,1568,2093].entries())tone(hz,i*.079,.78,.024/(1+i))
}
$('#salonMusic').onclick=()=>$('#music').click();
$('#music').onclick=()=>{
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)}
 playing=!playing;
 if(playing){audio.resume();master.gain.value=.76;melody();timer=setInterval(melody,540)}
 else{master.gain.value=0;clearInterval(timer)}
 for(const button of [$('#music'),$('#salonMusic')]){button.innerHTML=icon(playing?'music':'muted');active(button,playing)}
};
async function boot(){
 let loaded=0;
 // Convert the embedded resources to short in-memory URLs to keep layout updates cheap.
 for(const [name,src] of Object.entries(assets)){
  const raw=atob(src.split(',')[1]), bytes=new Uint8Array(raw.length);
  for(let k=0;k<raw.length;k++)bytes[k]=raw.charCodeAt(k);
  assets[name]=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
 }
 document.documentElement.style.setProperty('--kit','url('+assets.kit+')');
 document.documentElement.style.setProperty('--details','url('+assets.details+')');
 productList();
 await Promise.all(['salon','details','wands',...faces.slice(0,6).flatMap(f=>[f.key,f.key+'2',f.key+'Lid',f.key+'Mask',f.key+'2Mask'])].map(async n=>{
  const image=new Image();image.src=assets[n];await image.decode();pictures[n]=image;
  $('progress').value=++loaded/(faces.length*5+3);
 }));
 if(typeof loadCast==="function")await loadCast();initSculpture();start();enterRoom();document.body.dataset.ready='true';
}
boot().catch(err=>{console.error(err);$('#status').textContent='Portreler açılamadı. Oyunu yeniden açmayı dene.'});

