'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const files=['docs/space.js','docs/gravity.js','docs/atlas.js','docs/light.js','docs/nova.js','docs/journal.js'];
const core=files.map(file=>fs.readFileSync(file,'utf8')).join('\n');
const api=new vm.Script(core+'\n;({Observatory,Atlas,Journal,Gravity,sceneAt,assets,viewAt,names,len,sub,unit,mul,dot});').runInNewContext();
const {Gravity:G,sceneAt,assets,viewAt,names,len,sub,unit,mul,dot}=api;
for(const asset of assets)assert.ok(fs.statSync('docs/art/'+asset+'.webp').size>1024);
let distances=[];
for(let n=0;n<=100;n++){
 const t=n/100,caelum=G.center(0,t),vesper=G.center(1,t);
 const a=G.corePull(0,t),b=G.corePull(1,t),separation=sub(vesper,caelum);
 assert.ok(dot(a,separation)>0&&dot(b,separation)<0,'both cores attract');
 assert.ok(len(sub(a,mul(b,-1)))<1e-10,'equal masses recoil equally and oppositely');
 assert.ok(Math.abs(dot(unit(a),unit(separation))-1)<1e-12,'force lies along separation');
 distances.push(len(sub(caelum,vesper)));
 for(const mode of ['orbit','wide','fly','surface']){
  for(const [w,h] of [[360,780],[768,576],[1440,880]]){
   const s=sceneAt(t,w<h?1:0,mode==='wide');
   const v=viewAt(s,{yaw:0,pitch:0,mode,focus:-1,zoom:1},w,h);
   assert.ok(Math.abs(1-len(v.look))<1e-5);
   for(const b of s.all){assert.ok(b.r>0);assert.ok(Object.values(v.project(b.pos)).every(Number.isFinite))}
  }
 }
}
assert.ok(distances[52]<3&&distances[76]>8&&distances[100]<1.3);
for(let id of [0,1]){
 const t=.28,axis=unit(sub(G.center(1-id,t),G.center(id,t)));
 assert.ok(dot(G.tide(id,mul(axis,4),t),axis)>0);
 assert.ok(dot(G.tide(id,mul(axis,-4),t),axis)<0);
 assert.equal(len(G.tide(id,[0,0,0],t)),0);
 const outside=(t,b)=>G.stretch(id,G.mesh(id,t,b));
 assert.equal(outside(0,true),0);assert.equal(outside(.76,false),0);
 assert.ok(outside(.76,true)>15);
 assert.equal(outside(.76,true),id===0?18:23);
 assert.deepEqual(G.mesh(id,.31,true),G.mesh(id,.31,true));
 assert.equal(new Set(G.tracked[id]).size,9);
 for(const time of [0,.15,.28,.548,.62,.76,.96,1]){
  let sim=G.mesh(id,time,true),control=G.mesh(id,time,false);
  assert.equal(G.stretch(id,control),0,'isolated disk retains all stars');
  let moved=0;
  for(const j of G.tracked[id]){
   let p=G.tracer(id,j,time,true),q=G.tracer(id,j,time,false);
   assert.ok(len(q)<G.radius[id],'track starts in the disk');
   assert.ok(len(sub(p,sim.slice(3*j,3*j+3)))<.00001,'trail tip follows the simulated star');
   assert.ok(len(sub(q,control.slice(3*j,3*j+3)))<.00001,'control trail follows the same star');
   if(time===0)assert.ok(len(sub(p,q))<.00001,'matched initial conditions');
   if(len(p)>G.radius[id]*1.001)moved++;
  }
  if(time===.76)assert.ok(moved>=4,'both tails include multiple tracked stars');
 }
 console.log(names[id],outside(.76,true)+'% beyond radius, tides off '+outside(.76,false)+'%');
}
for(let id=0;id<names.length;id++){
 const s=sceneAt(.28),v=viewAt(s,{mode:'orbit',yaw:0,pitch:.5,zoom:1,focus:id},1432,894);
 const p=v.project(s.all[id].pos);
 assert.ok(Math.abs(p.x-v.cx)<1e-6&&Math.abs(p.y-v.cy)<1e-6);
}
assert.equal(sceneAt(0).bodies.length,12);
assert.equal(sceneAt(.99).bodies.length,11);
console.log('Verified mutual gravity at 101 times, 18 matched trails, approach, first pass, return, near and far tidal fields, deterministic rewind, 15 targets, four cameras, three viewport sizes.');
const {Atlas:A,Journal:J}=api;
for(let i=0;i<3;i++){
 const pre=G.mesh(i,1,true),post=G.remnant(i,0);
 const offset=sub(G.center(i,1),G.origin);
 for(let j=0;j<pre.length;j++)assert.ok(Math.abs(pre[j]+offset[j%3]-post[j])<.00001,'continuous position across merger');
 assert.deepEqual(G.remnant(i,.675),G.remnant(i,.675));
 for(let k=0;k<=20;k++)assert.ok(G.remnant(i,k/20).every(Number.isFinite));
}
const at=(id,m)=>{const a=G.remnant(0,m/3000);return len(a.slice(id*3,id*3+3))};
assert.ok(at(949,500)>24&&at(949,900)<7&&at(949,1500)>24);
assert.ok(at(2481,3000)>200&&at(2481,3000)>at(2481,2000));
for(const years of [0,1,6.4,8.046,10,12,35,80,500,1098,3000]){
 assert.ok(Math.abs(A.age(A.when(years))-years)<.000001);
}
assert.equal(A.tag(17,6,false,true),'Blue supergiant');
assert.equal(A.tag(17,8.046,false,true),'Supernova');
assert.equal(A.tag(17,10,false,true),'Neutron star');
assert.equal(A.tag(18,10,false,true),'Dark remnant');
assert.equal(A.tag(25,3000,true,false),'Spheroid');
assert.equal(A.tag(25,3000,true,true),'Regrown disk');
let cameras=0;
for(let time of [0,.114,.2399,.24,.388,A.when(8.046),.47,.59,.729,.73,.89,1]){
 for(let stall of [true,false]){
  const opt={time,stall,disk:!stall};
  const f=A.construct(opt);
  assert.equal(f.list.length,time>=.73&&!stall?14:15);
  assert.equal(f.joined,time>=.73&&!stall);
  const d=(i,j)=>len(sub(A.find(f,i).pos,A.find(f,j).pos));
  assert.ok(Math.abs(d(22,26)-1.05)<1e-6&&Math.abs(d(26,27)-.242)<1e-6);
  assert.ok(Math.abs(d(22,28)-1.51)<1e-6&&Math.abs(d(22,29)-2.18)<1e-6);
  for(let id=15;id<=29;id++){
   let b=A.find(f,id);
   const n=J.at(id,time,opt.disk,stall);
   assert.equal(b.name,n.title);assert.ok(n.now&&n.label&&n.detail&&n.jump[1]&&n.refs.length);
   for(const ref of n.refs)assert.ok(ref[0]&&new URL(ref[1]).protocol==='https:'&&ref[2].length>40);
   for(let [w,h] of [[390,844],[1440,890],[667,375]]){
    for(let yaw of [-2.91,0,1.6]){
     const v=A.camera(f,{...opt,target:id,from:-1,blend:1,zoom:2.4,yaw,pitch:yaw/2},w,h),p=v.project(b.pos);
     assert.ok(p.z>0&&Math.abs(p.x-v.cx)<.00001&&Math.abs(p.y-v.cy)<.00001);
     cameras++;
    }
   }
  }
 }
}
console.log('Aftermath verified. Checked every tracer at the handover, both remnant and black-hole paths, two tracked orbits, four local bodies, 15 object histories, '+cameras+' camera projections and '+Object.keys(J.refs).length+' reference entries.');
const O=api.Observatory;
assert.equal(O.expansion(7000).km,0);
assert.equal(O.expansion(9299).speed,2300);
assert.equal(O.expansion(9300).speed,3610);
assert.equal(O.expansion(10000).km,(2300*2300+700*3610)*86400);
assert.equal(O.comparison(1)[0]/O.comparison(4)[0],2);
assert.equal(Math.round(O.comparison(5)[1]),74);
for(const id of [22,23]){
 const j=id===22?2481:949,track=G.trajectory(0,j);
 for(let n=0;n<=64;n++){
  const u=n/64,full=G.remnant(0,u),vec=G.position(0,j,u);
  assert.ok(len(sub(vec,full.slice(3*j,3*j+3)))<.00005);
  assert.ok(len(sub(sub(track.points[n*2],G.origin),vec))<.00005);
  const opts={time:A.when(3000*u),target:id,trackPath:true,yaw:2.5*u,pitch:.65,zoom:1,blend:1,from:-1,disk:true};
  const scene=A.construct(opts);
  for(const [w,h] of [[390,844],[1363,935]]){
   const v=A.camera(scene,opts,w,h);
   for(const pt of scene.path.points){
    const q=v.project(pt);
    assert.ok(q.z>0&&q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h,'orbit path inside the default frame');
   }
  }
 }
}
for(let id=15;id<=29;id++)for(const stall of [true,false]){
 let last=-Infinity;
 for(const [name,age] of O.epochs(id,stall,!stall)){
  assert.ok(name&&age>last&&age<=3000);
  const t=age<0?0:A.when(age),entry=J.at(id,t,!stall,stall);
  assert.ok(entry.title&&entry.jump[1]);
  last=age;
 }
}
console.log('Verified selected orbit samples, projected 3D paths, object histories, expansion rates and orbital speed scaling.');
