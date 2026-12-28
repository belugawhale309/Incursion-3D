'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=name=>fs.readFileSync('docs/'+name+'.js','utf8');
const code=['space','gravity','atlas','dynamics','realms','light','nova','journal','evidence','pulse'].map(js).join('\n');
const {Realms:R,FieldGuide:F,Laboratory:L,len,add,mul,sub,dot,impactTimes,Atlas,createPulse}=new vm.Script(code+'\n;({Realms,FieldGuide,Laboratory,len,add,mul,sub,dot,impactTimes,Atlas,createPulse})').runInNewContext();
const near=(x,y,epsilon=1e-8)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y);
const sum=a=>a.reduce((x,y)=>add(x,y),[0,0,0]);
const contacts=R.impacts;
assert.equal(contacts.length,2);
for(const i of [0,1]){
 const {a,b,next,at,t}=contacts[i];
 assert.equal(t,R.scenarios.planets.events[i]);
 assert.equal(R.history[at].length,2-i);
 assert.ok(len(sub(a.pos,b.pos))<=a.r+b.r);
 near(next.mass,a.mass+b.mass);near(next.r**3,a.r**3+b.r**3);
 for(const key of ['vel','pos'])near(len(sub(mul(next[key],next.mass),add(mul(a[key],a.mass),mul(b[key],b.mass)))),0);
}
for(const frame of R.history){
 near(len(sum(frame.map(b=>b.force))),0);
 near(len(sum(frame.map(b=>mul(b.vel,b.mass)))),0);
 near(len(sum(frame.map(b=>mul(b.pos,b.mass)))),0)
}
near(R.history.at(-1)[0].mass,1.66);
assert.ok(R.planets(.367).list[0].wave>R.planets(.11).list[0].wave);
assert.equal(R.planets(1).list.filter(b=>b.solid).length,2);
assert.equal(R.universes(.44).gals.length,30);
near(len(R.jets(.36).axis),1);
const S=L.samples;
near(S.planets.read(3)[1],8);near(S.planets.read(12)[1],.125);
near(S.jets.read(230)[1],154242,.6);
assert.ok(S.universes.read(37)[1]>0&&S.universes.read(38)[1]<0);
let count=0;
for(const [scale,data] of Object.entries(R.scenarios)){
 assert.equal(F.pages[scale].length,data.phases.length);
 for(let i=1;i<5;i++)assert.ok(data.phases[i][1]>data.phases[i-1][1]);
 for(const id of data.ids){
  const info=F.objects[id];
  assert.ok(info[3]&&R.construct({scale,time:info[2]}).list.some(b=>b.id===id));
 }
 for(const [name,url,info] of F.refs[scale])assert.ok(name&&info&&url.startsWith('https://'));
 for(let i=0;i<=100;i++){
  const time=i/100,frame=R.construct({time,scale}),before=JSON.stringify(frame);
  R.construct({time:1-time,scale});
  assert.equal(before,JSON.stringify(R.construct({time,scale})));
  for(const [w,h] of [[390,844],[844,390],[1363,935],[3840,2160]]){
   for(let shot=0;shot<4;shot++){
    const v=R.camera(frame,{time,scale,shot,yaw:i*.05,pitch:.15,zoom:1,inspect:-1},w,h);
    near(dot(v.look,v.up),0);near(dot(v.right,v.up),0);near(len(v.up),1);
    for(const b of frame.list){
     const p=v.project(b.pos);assert.ok(Number.isFinite(p.x+p.y+p.z));count++;
    }
   }
  }
 }
}
for(const [w,h] of [[390,844],[844,390],[1363,935],[3840,2160]]){
 const options={scale:'planets',time:.365,shot:0,inspect:-1,zoom:1,pitch:0,yaw:0};
 const a=R.construct(options),v=R.camera(a,options,w,h);
 for(const b of a.list){
  const p=v.project(b.pos);assert.ok(p.x>b.r*p.k&&p.x<w-b.r*p.k&&p.y>0&&p.y<h);
  if(w===390)assert.ok(p.x-b.r*p.k>80)
 }
}
assert.ok(!impactTimes({mode:'future',stall:true}).includes(Atlas.when(500)));
assert.ok(impactTimes({mode:'future',stall:false}).includes(Atlas.when(500)));
for(const n of ['insight','perseus','planck','gw150914','whistler']){
 const clip=fs.readFileSync('docs/audio/'+n+'.mp3');
 assert.ok(clip.length>9000&&clip.subarray(0,3).toString()==='ID3');
 assert.ok(fs.readFileSync('AUDIO.md','utf8').includes(n+'.mp3'))
}
for(const name of ['app','worker'])new vm.Script(js(name));
const html=fs.readFileSync('docs/index.html','utf8');
const ids=[...html.matchAll(/ id="(.+?)"/g)].map(v=>v[1]);assert.equal(ids.length,new Set(ids).size);
for(const ref of html.matchAll(/<script defer src="(.+?)"/g))assert.ok(fs.existsSync('docs/'+ref[1].split('?')[0]));
console.log('Verified '+R.history.length+' integration frames, 2 inelastic contacts, '+count+' camera projections, 15 object links, 3 science comparisons and 5 local audio clips.');
// User-gesture gating, one cue per forward crossing and the non-vibrating branch.
for(const supported of [true,false]){
 const elements=new Map(),pulses=[],vibrations=[];
 const get=id=>{if(!elements.has(id))elements.set(id,{checked:false,addEventListener(){},animate(){pulses.push(id)}});return elements.get(id)};
 const nav=supported?{vibrate:pattern=>{vibrations.push(pattern);return true}}:{};
 const env={navigator:nav,window:{addEventListener(){}},document:{hidden:false,addEventListener(){}},MutationObserver:class{observe(){}}};
 const mod=vm.runInNewContext(js('space')+'\n'+js('dynamics')+'\n'+js('pulse')+'\n;createPulse',env);
 const pulse=mod(get,()=>{},false),fire=(s,prev)=>{pulse.queue(s,prev);pulse.display(pulse.take())},s={mode:'encounter',scale:'planets',time:.422};
 pulse.setup(s,()=>true);fire(s,.414);
 assert.equal(pulses.length+vibrations.length,0);
 get('feel').checked=true;get('feel').onchange();
 fire(s,.414);fire(s,.422);s.time=.67;fire(s,.649);
 assert.equal(supported?vibrations.length:pulses.length,3);
 assert.equal(supported?pulses.length:vibrations.length,0)
}
console.log('Impact feedback passed with simulated supported and unsupported vibration APIs.');
