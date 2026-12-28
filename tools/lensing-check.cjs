'use strict';
// Compare the interpolated rays with an independent, fine midpoint solver.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {R,Realms,Atlas,impactCue}=Function(['space','gravity','atlas','dynamics','nova','pulse']
 .map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+
 '\nreturn {R:DiskRays,Realms,Atlas,impactCue}')();
function reference(b,phi){
 let u=0,v=1/b;
 const steps=30000,h=phi/steps;
 for(let i=0;i<steps;i++){
  const um=u+.5*h*v,vm=v+.5*h*(3*u*u-u);
  u+=h*vm;v+=h*(3*um*um-um);
  if(u>=.5||u<0)return 0;
 }
 return u>1/36&&u<=1/6?1/u:0
}
for(const [b,a] of [[5.1,.5],[7,1.57],[9,2],[10,3.05],[20,1.57],[5.6,Math.PI+1.57],[7,Math.PI+.1],[5.2,2.8]]){
 const r=reference(b,a);assert.ok(Math.abs(r-R.radius(b,a))<.005,[b,a,r,R.radius(b,a)].join('/'));
}
assert.ok(R.hit(7,.1)<0);assert.ok(R.hit(7,2.8)>0);
assert.equal(R.hit(5,Math.PI/2),0);
assert.equal(R.angular(6.5,16.8).toFixed(1),'39.7');
assert.equal(R.angular(6.5,16.8),2*R.angular(3.25,16.8));
for(let b of [0,.001,1,5.196,R.critical,6,15,36,38,Infinity,NaN]){
 for(let a=0;a<=Math.PI;a+=.001){
  const r=Math.abs(R.hit(b,a));assert.ok(r===0||(r>=6&&r<=36))
 }
}
for(const [w,h] of [[390,844],[844,390],[1440,900],[7680,4320]]){
 const frame=Realms.jets(.319);
 const camera=Realms.camera(frame,{scale:'jets',time:.319,shot:1,inspect:-1,zoom:1,yaw:0,pitch:0},w,h);
 const p=camera.project(frame.center);assert.ok(p.x>0&&p.x<w&&p.y>0&&p.y<h);
 const state={mode:'future',target:15,from:-1,stall:false,blend:1,time:.638,yaw:0,pitch:0,zoom:1};
 const f=Atlas.construct(state),v=Atlas.camera(f,state,w,h);
 for(const hole of f.list.slice(0,2)){
  const q=v.project(hole.pos);assert.ok(q.x>0&&q.x<w&&q.y>0&&q.y<h);
 }
}
const pair={mode:'future',target:15,time:Atlas.when(500)};
assert.equal(impactCue(pair,.729).clip,'gw150914');
assert.equal(impactCue(pair,.729).key,'chirp');
assert.ok(!impactCue({...pair,stall:true},.729));
console.log('Schwarzschild rays, capture, disk crossings, angular scale, four camera sizes and merger cues passed.');
