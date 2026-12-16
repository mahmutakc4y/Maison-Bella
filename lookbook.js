// Ready-to-edit studio looks. Each row is one layer with its own finish,
// opacity and optional second shade for a feathered gradient.
const looks=[
 ['Şeftali bahçesi','Gün ışığında hafif renkler. Dudakların ortasına şeffaf parlatıcı uygula.',
 [[1,1,1,65],[3,1,0,45],[4,6,1,68,2],[6,1,0,70],[8,0,1,68,6],[9,0,0,49],[13,3,0,41]]],
 ['Kırmızı kadife','Mat kırmızıyı koyu bir kalemle çerçevele. Üst kirpik hattını dışarıya uzat.',
 [[2,3,0,47],[1,2,0,44],[3,1,1,54],[4,0,0,63,4],[5,6,1,90],[6,6,1,87],[8,4,0,97],[15,5,0,85],[11,0,1]]],
 ['Gül suyu','Göz ve yanaklarda aynı pembe aileden tonları birleştir. İç köşeye sedef ekle.',
 [[1,7,1,72],[3,6,1,66],[4,6,2,80,8],[6,0,0,84],[8,1,1,78,2],[9,6,1,61],[19,2,1]]],
 ['Gece mavisi','Dış köşeleri koyu bırak. Gece mavisi farı gümüş simle vurgula.',
 [[2,3,0,62],[1,9,1,54],[4,10,1,96,5],[5,7,2,97],[6,6,2,93],[17,6,0,83],[16,10,0,60],[8,7,1,77],[14,9,1,65],[11,5,2]]],
 ['Bronz ışık','Altın ve bakırı yumuşak geçişle karıştır. Elmacık kemiklerinin üstüne ışık ver.',
 [[2,4,0,55],[1,3,1,53],[3,3,1,75],[4,1,2,98,3],[5,0,1,91],[6,6,1,83],[8,8,1,78,7],[9,1,0,55],[11,0,0]]],
 ['Lavanta rüyası','İki tonlu farı dış köşede uzat. Kristal yay ve parlak dudaklarla tamamla.',
 [[1,8,1,58],[3,9,1,70],[4,7,2,94,9],[5,8,1,100],[6,6,1,98],[14,10,0,79],[18,11,1,100],[8,9,1,91,10],[9,9,0,54],[19,5,0]]]
];
function applyLook(steps){
 layers={};jewel=clip=null;
 for(const [id,color,mode,flow,second] of steps){
  if(id===11){jewel=[color,mode];continue}
  if(id===19){clip=[color,mode];continue}
  const ink=new Uint8ClampedArray(S*S*4),finish=new Uint8Array(S*S),m=mask(id,mode);
  const a=rgb(products[id].colors[color].hex),b=second===undefined?a:rgb(products[id].colors[second].hex);
  for(let i=0;i<m.length;i++){
   if(!m[i])continue;
   const x=i%S,y=(i/S)|0;
   let t=0;
   if(id===4)t=clamp((Math.abs(x-face.axis)-71)/139);
   if(id===8)t=clamp(Math.hypot((x-face.lip[0])/126,(y-face.lip[1])/63));
   t=t*t*(3-2*t);
   for(let k=0;k<3;k++)ink[i*4+k]=a[k]+(b[k]-a[k])*t;
   ink[i*4+3]=m[i]*flow/100;finish[i]=mode;
  }
  layers[id]={ink,finish,variant:mode};
 }
 jewels=accessories();
}
function lookbook(){
 modal('<h2>Stil kataloğu</h2><p>Bir görünüm seç. Saç modelin korunur ve ürünler düzenleyebileceğin katmanlar halinde uygulanır. Geri alarak önceki çalışmana dönebilirsin.</p><div class="recipes">'+looks.map(([name,note,steps])=>{
  const shades=steps.filter(s=>[1,3,4,8,9,14].includes(s[0])).map(([i,k])=>'<i style="background:'+products[i].colors[k].hex+'"></i>').join('');
  return '<button><span class="row"><h3>'+name+'</h3><span>'+shades+'</span></span><small>'+note+'</small></button>';
 }).join('')+'</div>');
 $$('.recipes button').forEach((el,i)=>el.onclick=()=>{
  const [name,,steps]=looks[i];
  dialog.close();brief.classList.remove('open');commit({type:'look',steps});
  choose(8,steps.find(x=>x[0]===8)[1]);toast(name+' uygulandı. Katmanlardan düzenleyebilirsin.');
 });
}
