// The full-size download is rendered locally. Only compact previews and brush paths are saved.
function compareSheet(){
 const sheet=document.createElement('canvas'),before=surface();
 sheet.width=S*2+6;sheet.height=S+152;
 const c=sheet.getContext('2d');
 before.putImageData(native,0,0);
 c.fillStyle='#2c1e21';c.fillRect(0,0,sheet.width,sheet.height);
 c.filter=lightFilters[save.light];c.drawImage(isTurned()?sculpture.capture(S,true):before.canvas,0,0);c.drawImage(visiblePhoto(),S+6,0);c.filter='none';
 c.fillStyle='#efc599';c.fillRect(S,0,6,S);
 c.textAlign='center';c.font='600 60px Bella, Georgia';c.fillText('Önce',S*.5,S+94);c.fillText('Sonra',S*1.5+6,S+94);
 c.fillStyle='#fff3e3';c.font='italic 60px Bella, Georgia';c.fillText(save.sign||'Maison Bella',S+3,S+94,S-120);
 const a=document.createElement('a');a.download='Maison Bella - '+actorName()+' - Karşılaştırma.png';a.href=sheet.toDataURL();a.click();
}
function reopen(a){
 const change=()=>{
  save.mode=1;save.model=a.model??faces.findIndex(f=>f.name===a.name);save.studioPerson=a.person||null;
  if(a.lighting!==undefined)save.light=a.lighting;save.studio=structuredClone(a.steps);dialog.close();start();
  if(a.lids)setEyes(true);if(a.view)turnFace(a.view.yaw,a.view.pitch);
  toast('Görünümün kopyası serbest stüdyoda açıldı.');
 };
 if(save.studio.length)confirmChange('Stüdyoda açılsın mı?','Serbest moddaki mevcut çalışmanın yerini bu görünümün bir kopyası alacak. Randevun korunur.',change);
 else change();
}
function report(scores){
 const pending=scores.map((v,i)=>[v,i]).filter(([v])=>!done(v));
 if(!pending.length)return '';
 return '<div class="corrections">'+pending.map(([v,i])=>{
  const [k,c]=goal()[i],p=products[k];
  return '<button data-task="'+i+'"><i style="background:'+p.colors[c].hex+'"></i>'+p.label+' · '+p.colors[c].name+'<span>%'+Math.round(v*100)+'</span>'+icon('arrow')+'</button>';
 }).join('')+'</div>';
}
function wireReport(){
 $('#sheet').onclick=compareSheet;
 $$('.corrections button').forEach(b=>b.onclick=()=>{
  dialog.close();$$('.task')[+b.dataset.task].click();
 });
}
