// Validate the real mesh intersections along beam, diagnostic and pump axes.
import {createRequire} from 'node:module';
import '../machine.js';
import '../data.js';
const T=createRequire(import.meta.url)('../vendor/three.min.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
const make=g=>new T.Mesh(g,mat);
make.instanced=(g,t,mm)=>{
  const mesh=new T.InstancedMesh(g,mat,mm.length);
  mm.forEach((m,j)=>mesh.setMatrixAt(j,m));
  return mesh;
};
const {pieces,root}=MachineGeometry.build(T,make);
root.updateMatrixWorld(true);
const V=(...q)=>new T.Vector3(...q);
function hits(parts,origin,dir,distance){
  const ray=new T.Raycaster(origin,dir.normalize(),0,distance);
  return ray.intersectObjects(pieces.filter(p=>parts.includes(p.userData.part)),true);
}
let n=0;
function check(condition,label){
  console.log((condition?'PASS ':'FAIL ')+label);if(!condition)process.exitCode=1; n++;
}
const docs=MACHINE_DOCS;
check(docs.PARTS.every(p=>pieces.filter(pc=>pc.userData.part===p.id).length===p.count),'all records match physical piece counts');
check(pieces.every(p=>p.children.every(m=>docs.SUBMAP[p.userData.part+'|'+m.userData.sub])),'each mesh has a sheet');
const {magnet:M,plasma:B,port:P}=MachineGeometry.D;
const solids=docs.PARTS.filter(p=>p.id!=='plasma').map(p=>p.id);
const obstacles=hits(solids,V(B.from-.01,0,0),V(-1,0,0),B.from-B.to);
check(obstacles.length&&obstacles[0].object.userData.sub==='Test sample','beam reaches the sample through both skimmers');
for(const x of [-M.plane,M.plane]){
  const open=Array.from({length:8},(_,j)=>{
    const a=j*Math.PI/4;
    const stops=hits(solids,V(x,0,0),V(0,Math.cos(a),Math.sin(a)),P.face+P.t+1);
    return stops[0]?.object.userData.sub==='Window and flange' && stops[0].distance>P.face;
  });
  check(open.every(Boolean),'all optical paths clear to glass at X = '+x+' cm');
}
check(!hits(['teac'],V(-450,0,0),V(1,0,0),250).length,'TEAC transfer path is open');
check(![-159,160].some(x=>hits(['vessel','pumps'],V(x,0,0),V(0,0,1),143).length),'outer exhaust risers open into vessel');
check(!hits(['vessel','pumps'],V(12,0,0),V(0,Math.cos(Math.PI/8),Math.sin(Math.PI/8)),52).length,'middle pumping port is open');
const track=pieces.find(p=>p.userData.label==='Vessel track');
check(track.children.every(m=>{
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<=M.half && Math.hypot(p.getY(i),p.getZ(i))>=M.bore)return false;
  return true;
}),'inner rail vertices clear the warm bore');
const pc=pieces.find(p=>p.userData.part==='ports');
const inst=pc.children.filter(m=>m.isInstancedMesh);
check(inst.length===2&&inst.every(m=>m.count===P.holes),'bolt and nut counts match');
for(let j=0;j<P.holes;j++){
  const m=new T.Matrix4();inst[0].getMatrixAt(j,m);
  const local=new T.Vector3().setFromMatrixPosition(m);
  const ray=new T.Raycaster(pc.localToWorld(local),V(0,-1,0),.01,6);
  check(!ray.intersectObjects(pc.children.filter(m=>m!==inst[0]),false).length,'clear shank path through flanges and nut at position '+(j+1));
}
console.log(n+' checks completed');
