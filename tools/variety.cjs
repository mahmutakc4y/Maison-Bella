// Run with node tools/variety.cjs. No browser, network or save data needed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=['data.js','geometry.js','castdata.js','cast.js','variety.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
const {visit,visitAt,requests,commissions,products,faces,landmarks,lids,irises,baseIndex}=Function(source+'\nreturn {visit,visitAt,requests,commissions,products,faces,landmarks,lids,irises,baseIndex}')();
assert.equal(faces.length,22);
for(const [i,f] of faces.entries()){
 assert.ok(baseIndex(i)>=0&&baseIndex(i)<6);
 assert.equal(landmarks[f.key].length,478);
 assert.equal(lids[f.key].length,2);
 assert.equal(irises[f.key].length,2);
 assert.ok(f.brow.length===2&&f.eye.length===2&&f.lips&&f.face);
 assert.ok(!JSON.stringify(f).match(/NaN|null/));
}
for(let n=0;n<16;n++){
 const legacy=visit(183,n,true);
 assert.deepEqual(legacy.request,requests[n]);
 assert.deepEqual(legacy.commission,commissions[n]);
 assert.equal(legacy.name,faces[requests[n][0]].name)
}
const names=new Set(),seeds=new Set(),recipes=new Set(),seen=new Set(),events=new Set(),portraits=new Set();
let last,lips=0,initial=[];
for(let day=0;day<500;day++){
 const daily=new Set(),themes=new Set();
 for(let t=0;t<4;t++){
  const round=day*4+t,n=round%16;
  const v=visit(day,n),[face,title,note,goals]=v.request,[id,mode]=v.commission;
  assert.deepEqual(v,visitAt(round));
  assert.deepEqual(v,visitAt(day*4+(t+1)%4,n),'slot reorder changed the visit');
  const six=visitAt(round,n,false,true);
  assert.ok(six.request[0]<6);
  if(!day)assert.deepEqual(six,visit(day,n,true));
  if(!round)assert.deepEqual(v,visit(day,n,true));
  else{
   assert.ok(v.seed>0&&!seeds.has(v.seed));seeds.add(v.seed);
   assert.equal(v.legacy,false);
   for(const val of Object.values(v.features))assert.ok(val>=-1&&val<=1);
  }
  assert.ok(title&&note&&v.name&&faces[face]);
  assert.ok(goals.length>=3&&goals.length<=5);
  assert.equal(new Set(goals.map(([k])=>k)).size,goals.length);
  for(const [k,c] of goals){
   assert.ok(products[k]?.colors[c]?.hex,'invalid product or swatch '+JSON.stringify(v));seen.add(k)
  }
  assert.ok(id!==19&&products[id].modes[mode]);
  if(id===10)assert.ok(mode===1&&faces[face].styles[mode]&&!v.features.hair);
  else assert.ok(goals.some(([k])=>k===id));
  if(goals.some(([k])=>k===8))lips++;
  if(last){
   assert.notEqual(last.request[0],face);
   assert.notEqual(last.theme,v.theme);
   assert.notEqual(last.request[1],title);
   assert.notEqual(last.name,v.name)
  }
  if(round<22)initial.push(face);
  last=v;daily.add(face);themes.add(v.theme);events.add(title);names.add(v.name);portraits.add(face);
  recipes.add(JSON.stringify(goals.slice().sort(([x],[y])=>x-y)));
 }
 assert.equal(daily.size,4);
 assert.equal(themes.size,4)
}
assert.deepEqual(initial.slice(0,4),[0,6,7,8]);assert.equal(new Set(initial).size,22);
assert.equal(seen.size,20);assert.ok(lips>1450);
assert.ok(recipes.size>1750);assert.ok(names.size>1850);
console.log('500 days / 2000 visits OK', {names:names.size,seeds:seeds.size,baseFaces:portraits.size,events:events.size,recipes:recipes.size,lipstick:lips,products:seen.size});
