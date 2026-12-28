'use strict';
const {strict:assert}=require('node:assert'),fs=require('node:fs'),vm=require('node:vm');
const read=path=>fs.readFileSync(path,'utf8');
const load=['space','atlas','dynamics','pulse'].map(key=>read('docs/'+key+'.js')).join('\n');
const notes=JSON.parse(read('apple/Incursion/Cues.json'));
let messages=[],dom=new Map(),observers=new Map(),timers=new Map(),hooks={},seq=0,pauses=0;
function element(){
 return {hidden:false,value:'',open:false,style:{},checked:false,children:[],animate(){return {cancel(){}}},
  setAttribute(k,v){this[k]=v},querySelector(){},addEventListener(){},append(x){this.children.push(x)},
  replaceChildren(){this.children=[]}};
}
function $(key){if(!dom.has(key))dom.set(key,element());return dom.get(key)}
$('sample').value='ice';$('strength').value='.82';
const document={hidden:false,createElement:element,addEventListener(k,v){hooks[k]=v}};
const window={location:{protocol:'glass-doc:'},addEventListener(){}};
const ctx=vm.createContext({window,document,navigator:{userAgent:'iPhone'},Option:class{constructor(name,key){this.value=key}},
 MutationObserver:class{constructor(fn){this.fn=fn}observe(el){observers.set(el,this.fn)}},
 setTimeout(fn,delay){timers.set(++seq,{fn,delay});return seq},clearTimeout(id){timers.delete(id)}});
const record=async m=>{messages.push(m);return m.op==='cancel'?'stopped':'core'};
// Run the actual Glass injection when its local source root is supplied.
if(process.argv[2]){
 const src=read(process.argv[2]+'/GlassHTMLStudio/Core/BridgeRequests.swift');
 const injection=src.split('static let source = """')[1].split('"""')[0].replace('\\(handlerName)','glassStudio');
 window.webkit={messageHandlers:{glassStudio:{postMessage:record}}};
 vm.runInContext(injection,ctx);assert(Object.isFrozen(window.GlassStudio));
 const native=read(process.argv[2]+'/GlassHTMLStudio/UI/PreviewWebView.swift');
 const rows=native.match(/let patterns: \[String: \[\[Double\]\]\] = \[\n([^]*?)\n    \]/)[1];
 assert.deepEqual(JSON.parse('{'+rows+'}'),notes);
}else window.GlassStudio={impactHaptics:record};
const {impactScore,impactCue,Atlas,createPulse,cueTrace,cueNames}=vm.runInContext(load+';({impactScore,impactCue,Atlas,createPulse,cueTrace,cueNames})',ctx);
const ordered=x=>Object.keys(x).sort(),played=()=>messages.filter(x=>x.op==='play').map(x=>x.key);
for(const table of [cueNames,cueTrace])assert.deepEqual(ordered(table),ordered(notes));
for(const [key,rows] of Object.entries(notes)){
 assert.equal(cueTrace[key][1].length,64);
 assert.equal(cueTrace[key][0],Math.max(...rows.map(([t,d])=>t+Math.max(d,12))));
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 const live={mode:'encounter',scale:'planets',time:0},p=createPulse($,()=>{},false,()=>pauses++);
 p.setup(live,()=>false);await tick();assert.deepEqual(played(),[]);
 assert.equal($('sample').children.reduce((n,g)=>n+g.children.length,0),28);
 $('feel').checked=true;$('feel').onchange();await tick();
 assert.deepEqual(played(),['test']);assert.equal($('pulseOutput').textContent,'Core Haptics');
 for(const level of [0.45,.82,1]){
  $('strength').value=String(level);
  for(const key of ordered(notes)){
   $('sample').value=key;$('sample').onchange();$('tryFeel').onclick();
   const m=messages.at(-1);assert.equal(m.key,key);assert.equal(m.level,level);
   assert.equal($('pulseName').textContent,cueNames[key]);
   assert.equal($('pulseWave').children.length,64);
  }
 }
 const roll=()=>{let [id,{fn,delay}]=timers.entries().next().value;timers.delete(id);assert(delay>1000&&delay<3000);fn()};
 messages=[];$('playReel').onclick();
 for(let i=0;i<6;i++)roll();
 assert.deepEqual(played(),['ice','rock','jets','nova','chirp','shock']);assert.equal(timers.size,0);
 assert.equal($('playReel')['aria-pressed'],'false');assert.equal(pauses,85);
 for(const stop of ['button','close','hidden','seek']){
  messages=[];$('playReel').onclick();roll();
  assert.equal(timers.size,1);
  if(stop==='button')$('playReel').onclick();
  if(stop==='close'){$('settings').hidden=true;observers.get($('settings'))();$('settings').hidden=false}
  if(stop==='hidden'){document.hidden=true;hooks.visibilitychange();document.hidden=false;hooks.visibilitychange();await tick()}
  if(stop==='seek')p.cancel();
  assert.equal(timers.size,0);assert.equal(messages.filter(x=>x.op==='cancel').length,1);
 }
 const scenes=[
  [{mode:'encounter',scale:'planets'},'tide crust approach ice debris plume crust approach rock plume debris ring'],
  [{mode:'encounter',scale:'jets'},'crust tear crush swallow launch jets gas cloud stars stars'],
  [{mode:'encounter',scale:'universes'},'overlap flash approach shock mix approach merger tail'],
  [{mode:'wide'},'tide approach pass tail approach merger'],
  [{mode:'orbit',focus:1},'tide approach pass tail approach merger'],
  [{mode:'orbit',worlds:false,rocks:false},'tide approach pass tail approach merger'],
  ...['orbit','surface','fly'].map(mode=>[{mode},'tide approach rock flash debris tail approach merger']),
  [{mode:'future',target:17,stall:false},'tide pass tail approach merger cloud nova shell collapse stars chirp'],
  [{mode:'future',target:18,stall:true},'tide pass tail approach merger cloud nova collapse stars']
 ];
 let cases=0,count=0;const covered=new Set(['test']);
 for(const [state,expected] of scenes){
  const keys=expected.split(' ');keys.forEach(k=>covered.add(k));
  assert.deepEqual(Array.from(impactScore(state),q=>q.key),keys);
  for(const speed of [.25,.5,1,2,4])for(const step of [.0002,.004,.2]){
   p.cancel();messages=[];state.time=0;
   let n=0;
   while(state.time<1){
    assert(++n<25000);
    const prior=state.time;
    state.time=Math.min(1,prior+step*speed);
    state.time=p.bound(state,prior,speed);
    p.queue(state,prior,false,speed);
    if(!p.waiting())continue;
    const frame=p.take();assert.equal(frame.at,state.time);assert(p.waiting());
    const at=played().length;
    p.retry(frame);assert(p.waiting());
    const retry=p.take();assert.equal(frame,retry);
    assert.equal(at,played().length);
    p.display(retry);assert(!p.waiting());assert.equal(at+1,played().length);
    assert.equal(messages.at(-1).tempo,Math.max(.625,Math.min(2,speed)));
    if(process.argv[2])assert.equal(messages.at(-1).action,'impactHaptics');
   }
   assert.deepEqual(played(),keys);cases++;count+=keys.length
  }
 }
 assert.deepEqual([...covered].sort(),ordered(notes));
 for(const [target,age,key] of [[15,520,'chirp'],[16,520,'chirp'],[17,8.046,'nova'],[18,12,'collapse'],[20,25,'stars'],[19,85,'stars']]){
  const s={mode:'future',target,time:Atlas.when(age)};
  assert.equal(impactCue(s,0,true).key,key);
  if(target<17)assert.equal(impactCue({...s,stall:true},0,true),null)
 }
 assert.equal(impactCue({mode:'future',target:17,time:Atlas.when(8)},Atlas.when(7.998)).key,'nova');
 assert.equal(impactCue({mode:'future',target:17,time:Atlas.when(8.046)},Atlas.when(8)).key,'shell');
 p.cancel();messages=[];live.time=.42;p.queue(live,.41);const stale=p.take();p.cancel();p.retry(stale);assert(!p.waiting());p.display(stale);assert.deepEqual(played(),[]);
 $('feel').checked=false;$('feel').onchange();live.time=.9;assert.equal(p.bound(live,0,1),.9);
 console.log('Cinema validated '+cases+' synthetic playback runs, '+count+' frame-bound cues, all intensity levels, timed reel, interruption, delayed rendering and recovery.'+(process.argv[2]?' Glass injection and Swift pattern data match.':''))
})().catch(e=>{console.error(e);process.exitCode=1});
