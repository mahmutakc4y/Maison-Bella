// Execute in the isolated test page to simulate the requested strokes.
module.exports=function doSample(){
  let recipe=[[0,[3,8,1,2,3,1][baseIndex(faces.indexOf(face))],1,43],[2,4,0,55],[1,4,1,65],[3,1,1,65],[4,8,2,83],[7,1,0,55],[5,6,1,92],[6,6,1,92],[8,3,1,93],[9,0,0,54]];
  for(let [i,color] of goal()){
   let p=recipe.find(x=>x[0]===i);
   if(p){p[1]=color;p[3]=92}
   else recipe.push([i,color,0,95]);
  }
  const [nx,ny]=face.nose,[lx,ly]=face.lip,[cx,cy]=face.cheek,[ex,ey]=face.eye[0];
  const paths=[
   [[nx,271],[425,340],[nx,399],[nx,680],[415,600],[472,822],[nx,900]],
   [[cx-60,cy-44],[cx+53,cy+21]],
   [[cx-75,cy+16],[cx+57,cy+80],[nx-224,ny+118],[nx-48,ny-42],[nx,ny-354]],
   [[cx-73,cy-76],[cx+39,cy-29],[nx,ny],[nx,ny-120],[nx,ny+207]],
   [[ex-35,ey-32],[ex+145,ey-30],[ex+28,ey-9]],
   [[ex-55,ey-13],[ex+85,ey-18],[ex+143,ey+17]],
   [[ex-29,ey-3],[ex+79,ey-29],[ex+141,ey]],
   [[ex-45,ey-65],[ex+27,ey-82],[ex+150,ey-53]],
   [[lx-119,ly-16],[lx,ly-17],[lx-24,ly+23],[lx-109,ly-4]],
   [[lx-88,ly],[lx,ly+18]],
   [[nx,70],[396,159],[282,445],[256,816],[318,992]],null,[[ex,ey+48],[ex+137,ey+48]],[[cx,cy-49],[nx,ny-38]],[[ex+70,ey-5]],[[lx-120,ly-23],[lx-47,ly-33],[lx,ly-36],[lx,ly+37],[lx-54,ly+32],[lx-110,ly-9]],[[ex-38,ey-34],[ex+106,ey-30],[ex+56,ey+16]],[[ex,ey],[ex+75,ey+26],[ex+130,ey+26]],[[ex+3,ey+1]]
  ];
  for(let [id,color,mode,flow] of recipe){
   const a=id===19?{type:'clip',value:[color,0]}:id===11?{type:'jewel',value:[color,1]}:{id,color,mode,flow,r:products[id].size,points:paths[id],sym:true,lock:true};
   applyAction(a);actions.push(a);
  }
  render();const scores=progress();const bonus=commission();if(bonus.k!==10&&!goal().find(pair=>pair[0]===bonus.k))throw Error("Invalid bonus");return scores
}
