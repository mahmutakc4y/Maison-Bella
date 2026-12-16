// Appointments are a pure function of the calendar day and original booking
// number. Reordering today's slots, reloading or replaying a receipt must
// never consume a random number belonging to another customer.
const visit=(()=>{
 const names=(
  'Aylin Nihan Eylül Sevda Melis Beren Zeynep İpek Şirin Gözde Nil Derya Ceren Gülce Hande Sedef '+
  'Melek Zerrin Damla Ahu Ece Başak Birce Gizem Deniz Meryem Nisa Simay Elif İnci Burcu Yasemin '+
  'Eda Ceyda Hazal İrem Sibel Buse Azra Esra Oya Filiz Umay Tuğçe Bade Miray Funda Sema '+
  'Yaren Gamze Ekin Özge Fulya Nergis Nazlı Nesli Rabia Aslı Ayşe Feray Duru Narin Şevval Serra '+
  'Şebnem Ebru Aysu Meltem İdil Afra Elvan Gizemnur Zeliha Alara Ezgi Cansu Banu Hilal Yelda Merve '+
  'Nehir Feyza Rana Pınar Doğa Berrin Yıldız Dilan Hira Gökçe Beste Ayla Beyza Neşe Serap Bestehan '+
  'Elçin Alev Özlem Güneş Sıla Bengi Tuana Beliz Dilara Beril Naz Çiğdem Dicle Burçin Pera Sare '+
  'Açelya Seçil Pelin Esin Yağmur Selen Gül Ecrin Peri Selma Nurgül Yonca Rüya Bahar Nalan Mine'
 ).split(' ');
 const initials='ABCÇDEFGHİJKLMNÖPRSŞTUYZ';
 // Keep the hash and table order stable so an unfinished visit is portable.
 function hash(x){
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return (x^(x>>>16))>>>0
 }
 function draw(seed){
  let x=seed;
  return n=>Math.floor(hash(x=(x+0x9e3779b9)>>>0)/4294967296*n)
 }
 function guestName(i){
  const index=(i*53+21)%names.length;
  const initial=(hash(index)%initials.length+Math.floor(i/names.length)*7)%initials.length;
  return names[index]+' '+initials[initial]+'.'
 }
 function base(day,slot){
  if(day<3)return [0,1,2,3,4,5,1,2,3,4,5,0][day*4+slot];
  // Two independent permutations of the six bases per twelve bookings.
  // The middle four guests share a day, so its halves must be disjoint.
  const batch=Math.floor(day/3),position=day%3*4+slot;
  const rand=draw(hash(batch^0xc12ec0de));
  const take=a=>a.splice(rand(a.length),1)[0];
  const pool=[0,1,2,3,4,5],a=[],b=[];
  const previous=(batch+5)%6;
  const first=take(pool.filter(f=>f!==previous));
  a.push(...pool.splice(pool.indexOf(first),1));
  while(pool.length)a.push(take(pool));
  if(position<6)return a[position];
  // Reserve the last portrait to prevent matching the following day's first.
  // The tutorial week ends on 0 and begins with the four original guests.
  const final=batch%6;
  const available=a.slice(0,4).filter(f=>f!==final);
  b.push(take(available),take(available));
  const rest=a.filter(f=>f!==final&&!b.includes(f));
  while(rest.length)b.push(take(rest));
  b.push(final);
  return b[position-6]
 }

 // Each occasion has a visual direction. Pick a curated palette within it,
 // then a composition with one lip product, one eye product and an accent.
 // Palette columns: lip, blush, highlighter, shadow, liner, gloss, gem,
 // contact lens, earring, hair dye. Values are color indices in data.js.
 const groups=[
  {
   events:['Pazar kahvaltısı','Sahil yürüyüşü','İlk buluşma','Mezuniyet fotoğrafı','Bahar pikniği','Gündüz çekimi','Kahve molası','Bahçe partisi'],
   notes:['Kahvaltıya yetişeceğim, yüzüm dinlenmiş görünsün.','Sahil ışığında doğal bir görünüm istiyorum.','Kendim gibi ama biraz daha özenli görünmek istiyorum.','Yıllığa baktığımda bu fotoğrafı sevmek istiyorum.','Bahar havası yüzüme de yansısın.','Gün ışığında yumuşak geçişleri seviyorum.','Kahveye uğrayacağım, sade bir şey olsun.','Bahçede güneş batana kadar fotoğraf çekeceğiz.'],
   palettes:[
    ['Kayısı çiçeği',[0,6],[0,1],[1,2],[0,6],[1,2],[1,2],[0,1],[0,2],2,[4,5]],
    ['Bal köpüğü',[6,7],[1,2],[1,3],[0,1],[0,1],[1,10],[0,1],[0,3],0,[3,4]],
    ['Yaban gülü',[0,1],[6,7],[0,7],[6,7],[1,5],[6,8],[2,11],[2,4],1,[1,2]],
    ['Tarçın sütü',[7,8],[0,3],[2,5],[2,3],[0,2],[2,10],[0,1],[1,2],0,[2,3]],
    ['Mercan kıyısı',[2,3],[2,4],[4,8],[0,2],[0,5],[3,4],[1,3],[3,5],1,[2,4]]
   ],
   extras:[1,3,13,1,3],details:[0,1,3,7,11,12,13,14,19]
  },
  {
   events:['Nişan töreni','Gelin provası','Yaz düğünü','Düğün çekimi','Kına gecesi','Boğazda davet','Kır nikâhı','Yıldönümü yemeği'],
   notes:['Yüzükler takılırken bol bol fotoğraf çekilecek.','Duvakla birlikte nasıl duracağını görmek istiyorum.','Yaz akşamına yakışan romantik bir görünüm olsun.','Yakın plan düğün karelerinde yumuşak tonları seviyorum.','Kınada geleneksel kıyafetimle uyumlu olsun.','Boğazda gün batımına yetişeceğiz.','Kır çiçekleri gibi taze bir görünüm istiyorum.','İlk buluşmamızdaki gibi heyecanlıyım.'],
   palettes:[
    ['İnci tülü',[0,1],[6,7],[0,6],[0,6],[1,5],[0,6],[0,11],[2,9],2,[1,4]],
    ['Gül altın',[1,2],[7,8],[1,7],[1,7],[0,1],[6,8],[1,2],[0,2],1,[3,4]],
    ['Şampanya',[1,6],[0,1],[0,1],[0,1],[5,6],[0,1],[0,1],[0,3],0,[2,5]],
    ['Leylak buketi',[1,9],[6,8],[6,9],[7,9],[6,8],[8,9],[5,11],[9,10],2,[1,6]],
    ['Kadife şakayık',[2,4],[4,5],[1,7],[0,4],[0,6],[4,5],[1,3],[0,1],3,[0,2]]
   ],
   extras:[1,3,11,19,3],details:[0,1,3,5,6,9,11,12,14,15,16,19]
  },
  {
   events:['Tiyatro galası','Caz konseri','Ödül töreni','Balo gecesi','İlk gösterim','Açılış kokteyli','Akşam yemeği','Dans gecesi'],
   notes:['Galada kadife elbisemle uyumlu bir görünüm istiyorum.','Loş caz kulübünde hatlarım belirgin olsun.','Sahneye çıktığımda flaşlar patlayacak.','Baloda klasik bir görünüm istiyorum.','Film ekibiyle kırmızı halıda yürüyeceğim.','Kokteylde şık bir görünüm istiyorum.','Mum ışığında renkler öne çıksın.','Bu gece dans pistinden ayrılmayacağım.'],
   palettes:[
    ['Kadife vişne',[5,11],[9,11],[0,7],[4,5],[0,6],[5,11],[3,4],[1,9],3,[0,6]],
    ['Klasik kırmızı',[3,4],[2,5],[1,3],[0,4],[0,6],[3,5],[1,3],[1,11],0,[0,1]],
    ['Zümrüt gece',[6,7],[1,3],[2,3],[4,11],[6,9],[1,10],[1,8],[4,5],4,[1,2]],
    ['Kızıl bakır',[3,8],[3,10],[4,5],[2,3],[0,5],[3,10],[1,3],[0,3],0,[2,3]],
    ['Orkide',[9,10],[8,9],[7,9],[7,8],[6,11],[8,9],[4,5],[1,10],1,[6,7]]
   ],
   extras:[5,6,11,15,1],details:[1,2,3,5,6,7,9,10,11,12,15,17]
  },
  {
   events:['Klip çekimi','Festival sahnesi','Yeni yıl partisi','Podyum provası','Stüdyo portresi','Moda haftası','Kostüm balosu','Kapak çekimi'],
   notes:['Klibin ilk karesinde kamera yüzüme yaklaşacak.','Festival ışıkları altında renkler öne çıksın.','Yeni yılı biraz cesur karşılayalım.','Podyumun arka sıralarından da fark edilmek istiyorum.','Portremde renklerle oynamak istiyorum.','Bu hafta biraz sıra dışı bir şey denemek istiyorum.','Maskemi çıkardığımda herkes bana baksın.','Dergi kapağında dikkat çeken bir görünüm istiyorum.'],
   palettes:[
    ['Kutup ışıkları',[1,10],[6,8],[10,11],[10,11],[7,9],[0,9],[6,7],[6,7],5,[10,11]],
    ['Mor ötesi',[9,10],[7,8],[7,9],[8,9],[6,8],[8,9],[4,5],[9,10],5,[7,9]],
    ['Pembe neon',[2,9],[4,7],[7,8],[7,8],[6,8],[7,8],[2,5],[8,10],1,[7,8]],
    ['Safir tozu',[0,5],[6,9],[0,10],[5,10],[6,7],[0,6],[6,10],[7,9],5,[0,10]],
    ['Altın güneş',[3,8],[2,3],[3,4],[1,2],[0,6],[3,5],[0,1],[0,3],0,[3,5]]
   ],
   extras:[14,16,18,10,16],details:[1,3,5,6,9,10,11,14,15,16,17,18,19]
  }
 ];
 // Alternate two disjoint decks so a returning portrait is always at
 // least eleven guests away. Only the first cycle has a fixed order.
 const rotation=[0,6,7,8,9,1,10,11,2,12,13,14,3,15,16,17,4,18,19,20,5,21];
 function portraitAt(i){
  if(i<rotation.length)return rotation[i];
  const block=Math.floor(i/11),offset=block%2*11,deck=rotation.slice(offset,offset+11);
  const rand=draw(hash(block^0xc12ec0de));
  for(let end=10;end>0;end--){
   const j=rand(end+1);
   [deck[end],deck[j]]=[deck[j],deck[end]]
  }
  return deck[i%11]
 }
 function make(day,number,legacy=false,legacySix=false){
  number=number??(day*4%requests.length);
  if(legacy||(day===0&&(legacySix||number===0))){
   const request=requests[number];
   return {name:faces[request[0]].name,request,commission:commissions[number],theme:request[1],seed:0,features:{},legacy:true}
  }
  const slot=number%4,i=4*day+slot;
  const seed=hash(i)||1,rand=draw(seed),pick=list=>list[rand(list.length)];
  const guest=legacySix?base(day,slot):portraitAt(i);
  const preset=legacySix?guest:baseIndex(guest);
  // The rotating start gives each day a different first mood without
  // repeating yesterday's closing mood. No two guests on a day share one.
  const group=groups[(day*2+slot)%4],p=pick(group.palettes);
  const [theme,lip,blush,highlight,shadow,liner,gloss,gem,contacts,earring,dye]=p;
  const lipShade=pick(lip),lineShade=pick(liner),glitter=pick(gem);
  const baseTone=[3,8,1,2,3,1][preset],browTone=[1,0,4,5,1,2][preset];
  const colors=[
   baseTone,pick(blush),[3,9,1,6,7,2][preset],pick(highlight),pick(shadow),lineShade,
   pick([0,6,lineShade]),browTone,lipShade,pick(gloss),pick(dye),earring,Math.max(0,baseTone-1),
   [3,1,4,3,3,4][preset],pick(contacts),[6,2,5,4,5,11,7,8,11,10,11,11][lipShade],glitter,
   pick([0,6,lineShade]),pick(gem),[0,1,2,3,4,5,0,0,1,1,0,0][glitter]
  ];
  const ids=[rand(6)?8:9,rand(5)?4:5];
  const add=list=>{
   const available=list.filter(k=>!ids.includes(k)&&(k!==15||ids.includes(8)));
   ids.push(pick(available))
  };
  add(group.extras);
  const count=pick([3,4,4,4,5,5]);
  while(ids.length<count)add(group.details);
  // Hair requests mean switching to style 1; the bonus must not be
  // satisfied before the player has done anything. Clips have no finish layer.
  const k=rand(6)?pick(ids.filter(t=>t!==19&&t!==10)):10;
  const commission=[k,k===10?1:rand(products[k].modes.length)];
  const features={},faceRoll=draw(seed^0x6a09e667);
  for(const key of ['jaw','cheeks','eyes','nose','lips','chin','skin','brow'])features[key]=faceRoll(2001)/1000-1;
  features.hair=k===10?0:faceRoll(2);
  if(day===0){
   const request=[guest,...requests[number].slice(1)];
   features.hair=0;
   return {request,commission:commissions[number],name:faces[guest].name,seed,theme:request[1],features,legacy:false}
  }
  const event=rand(group.events.length);
  return {request:[guest,group.events[event],'“'+group.notes[event]+'”',ids.map(id=>[id,colors[id]])],commission,name:guestName(i),seed,theme,features,legacy:false}
 }
 return make
})();
function visitAt(round,number=round%requests.length,legacy=false,legacySix=false){
 return visit(Math.floor(round/4),number,legacy,legacySix)
}
