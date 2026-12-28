'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=path=>fs.readFileSync(path,'utf8');
const code=['space','atlas','dynamics','pulse'].map(k=>read('docs/'+k+'.js')).join('\n');
const api=env=>vm.runInNewContext(code+'\n;({Realms,Atlas,impactCue,impactTimes,createPulse,browserPulse})',env);
const {Realms,Atlas,impactCue,impactTimes,browserPulse}=api({});
const book=JSON.parse(read('apple/Incursion/Cues.json'));
assert.deepEqual(Object.keys(book).sort(),Object.keys(browserPulse).sort());
let ev=0;
for(const [key,rows] of Object.entries(book)){
 assert.ok(rows.length>=4&&rows.length<=24);
 let prev=-1;
 for(const [at,spread,level,sharp] of rows){
  assert.ok(at>=prev&&at>=0&&(at+spread)/.625<=3150&&spread>=0&&spread<=700);
  assert.ok(level>0&&level<=1&&sharp>=0&&sharp<=1);
  prev=at;ev++;
 }
 assert.equal(browserPulse[key].length%2,1);
}
let transitions=0;
const scenarios=[
 [{mode:'encounter',scale:'planets'},['ice','rock']],
 [{mode:'encounter',scale:'jets'},['tear','jets','stars']],
 [{mode:'encounter',scale:'universes'},['overlap','shock','merger']],
 [{mode:'wide'},['tide','pass','merger']],
 [{mode:'orbit'},['tide','rock','merger']],
 [{mode:'future',stall:false},['pass','merger','nova','chirp']],
 [{mode:'future',stall:true},['pass','merger','nova']]
];
for(const [s,keys] of scenarios){
 for(const [i,t] of impactTimes(s).entries()){
  s.time=t;
  assert.equal(impactCue(s,t-.003).key,keys[i]);
  assert.equal(impactCue(s,t),null);
  assert.equal(impactCue(s,t+.003),null);
  assert.equal(impactCue(s,0,true).key,keys[i]);
  assert.ok(book[keys[i]]);
  transitions++;
 }
}
assert.equal(impactCue({mode:'future',time:Atlas.when(500),stall:true},Atlas.when(499)),null);
assert.equal(impactCue({mode:'encounter',scale:'planets',time:.412},.406).key,'approach');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 const records=[],effects=[],els=new Map(),listeners={};
 const $=id=>{
  if(!els.has(id))els.set(id,{hidden:false,checked:false,value:'',open:false,setAttribute(){},addEventListener(){},animate(){effects.push(true)}});
  return els.get(id)
 };
 const native={postMessage(body){records.push(body);return body.op==='cancel'?'stopped':'core'}};
 const doc={hidden:false,querySelector(){return {content:'local'}},addEventListener(name,listener){listeners[name]=listener}};
 const win={webkit:{messageHandlers:{incursionHaptics:native}},addEventListener(){}};
 const {createPulse}=api({navigator:{userAgent:'iPhone'},window:win,document:doc,MutationObserver:class{observe(){}}});
 const s={mode:'encounter',scale:'planets',time:.42};
 const p=createPulse($,()=>{},false);
 p.setup(s,()=>true);await flush();
 assert.equal($('feelLabel').textContent,'Impact haptics');
 p.queue(s,.418);p.display(p.take());assert.equal(records.length,1);
 $('strength').value='.82';$('feel').checked=true;$('feel').onchange();await flush();
 assert.equal(records.at(-1).key,'test');
 p.queue(s,.418,false,4);assert.equal(records.at(-1).op,'prepare');assert.deepEqual(records.filter(r=>r.op==='play').map(r=>r.key),['test']);
 const frame=p.take();
 assert.equal(frame.key,'ice');assert.equal(p.take(),null);
 p.display(frame);await flush();
 assert.equal(records.at(-1).key,'ice');assert.equal(records.at(-1).level,.82);assert.equal(records.at(-1).tempo,2);
 s.time=.66;p.queue(s,.659);const stale=p.take();p.cancel();p.display(stale);
 assert.equal(records.at(-1).op,'cancel');
 p.queue(s,0,true);p.display(p.take());assert.equal(records.at(-1).key,'rock');
 doc.hidden=true;listeners.visibilitychange();assert.equal(records.at(-1).op,'cancel');
 doc.hidden=false;listeners.visibilitychange();await flush();
 $('sample').value='chirp';$('tryFeel').onclick();assert.equal(records.at(-1).key,'chirp');
 $('feel').checked=false;$('feel').onchange();assert.equal(records.at(-1).op,'cancel');
 native.postMessage=()=>Promise.reject(new Error('no hardware'));
 $('feel').checked=true;$('feel').onchange();await flush();
 assert.equal(effects.length,1);assert.equal($('strengthRow').hidden,true);
 delete win.webkit;
 const web=createPulse($,()=>{},false);web.setup(s,()=>false);
 assert.equal($('glassGuide').hidden,false);assert.match($('feelNote').textContent,/Glass HTML Studio/);
 // A current Glass document has neither a native vibration API nor a download prompt.
 win.location={protocol:'glass-doc:',search:''};
 const glassEvents=[];
 win.GlassStudio=Object.freeze({version:1,localFetch(){throw Error('Unexpected network access')}});
 const installed=createPulse($,()=>{},false);installed.setup(s,()=>false);
 assert.equal($('glassGuide').hidden,true);
 assert.equal($('feelLabel').textContent,'Visual impact pulse');
 $('feel').checked=true;$('feel').onchange();assert.equal(effects.length,2);
 assert.match($('feelNote').textContent,/no vibration control/);
 s.time=.42;installed.queue(s,.418);installed.display(installed.take());assert.equal(effects.length,3);
 $('feel').checked=false;$('feel').onchange();
 // Future opt-in API. Absent permission must leave only visual cues.
 let access='permission';
 win.GlassStudio={impactHaptics:async body=>{
  glassEvents.push(body);return body.op==='cancel'?'stopped':access
 }};
 const patched=createPulse($,()=>{},false);patched.setup(s,()=>false);await flush();
 assert.equal($('feelLabel').textContent,'Visual impact pulse');
 assert.match($('feelNote').textContent,/Allow impact haptics/);
 assert.deepEqual(glassEvents.map(x=>x.op),['support']);
 access='core';const opted=createPulse($,()=>{},false);opted.setup(s,()=>false);await flush();
 assert.equal($('feelLabel').textContent,'Impact haptics');
 assert.equal($('glassGuide').hidden,true);
 $('feel').checked=true;$('feel').onchange();await flush();
 assert.equal(glassEvents.at(-1).key,'test');
 opted.queue(s,.418);opted.display(opted.take());await flush();
 assert.equal(glassEvents.at(-1).key,'ice');
 doc.hidden=true;listeners.visibilitychange();assert.equal(glassEvents.at(-1).op,'cancel');
 console.log('Glass HTML Studio checks passed for current visual feedback and opt-in native playback with a simulated bridge.');
 console.log('Checked '+Object.keys(book).length+' patterns, '+ev+' haptic events and '+transitions+' collision markers. Verified opt-in, preview, delayed frame, cancel, speed, hidden page and unavailable bridge.');
})().catch(err=>{console.error(err);process.exitCode=1});
