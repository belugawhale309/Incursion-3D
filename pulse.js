'use strict';
const soundPath=name=>'audio/'+name+'.mp3';
// Anchors share the simulation clock. Secondary cues describe visible events
// between chapter buttons, including the starts and tails of bursts.
const impactTimes=o=>o.mode==='encounter'?Realms.scenarios[o.scale].events:o.mode==='future'?[.115,.24,Atlas.when(8),...(o.stall?[]:[Atlas.when(500)])]:[.28,.548,1];
const scoreCache=new Map();
function impactScore(s){
 const type=s.mode==='encounter'?s.scale:s.mode==='future'?'future':s.mode==='wide'?'wide':'near';
 const close=type==='near'&&!(s.focus>=0&&s.focus<3);
 const id=type==='future'?type+!!s.stall+'-'+(s.target===17):
  type==='near'?type+close+'-'+(s.worlds!==false)+'-'+(s.rocks!==false):type;
 if(scoreCache.has(id))return scoreCache.get(id);
 const anchors=impactTimes(s),keys={
  planets:['ice','rock'],jets:['tear','jets','stars'],universes:['overlap','shock','merger'],
  future:['pass','merger','nova','chirp'],wide:['tide','pass','merger'],near:['tide',close&&s.worlds!==false?'rock':'pass','merger']
 }[type];
 const points=anchors.map((at,i)=>{
  const key=keys[i],clip=type==='universes'?'planck':key==='chirp'?'gw150914':['ice','rock'].includes(key)?'insight':'perseus';
  return {at,key,clip,primary:true}
 });
 const add=(at,key,clip=null)=>points.push({at,key,clip,primary:false});
 if(type==='planets'){
  add(.31,'tide');
  for(const [i,t] of anchors.entries()){
   add(t-.061,'crust');add(t-.010,'approach');
   add(t+.025,i?'plume':'debris');add(t+.077,i?'debris':'plume');
  }
  add(.819,'ring')
 }else if(type==='jets'){
  add(.139,'crust');add(.278,'crush','insight');add(.314,'swallow');
  add(.33,'launch');add(.504,'gas');add(.602,'cloud');add(.79,'stars')
 }else if(type==='universes'){
  add(.46,'flash');add(.518,'approach');add(.59,'mix');add(.7,'approach');add(.774,'tail')
 }else if(type==='darkmatter'){
  // Collisionless matter passes through without a contact to mark.
 }else if(type==='future'){
  add(.065,'tide');add(.146,'tail');add(.228,'approach');add(Atlas.when(3),'cloud');
  if(s.target===17)add(Atlas.when(8.046),'shell');
  add(Atlas.when(9),'collapse');add(Atlas.when(34),'stars');
 }else{
  add(.538,'approach');
  if(close&&s.worlds!==false)add(.56,'flash');
  if(close&&s.rocks!==false)add(.601,'debris');
  add(.76,'tail');add(.993,'approach')
 }
 points.sort((a,b)=>a.at-b.at);scoreCache.set(id,points);return points
}
function impactCue(s,previous,jump=false){
 const list=impactScore(s);
 if(jump&&s.mode==='future'){
  const near=age=>Math.abs(s.time-Atlas.when(age))<.000001;
  if(near(8.046))return list.find(x=>x.key==='nova');
  if(!s.stall&&near(520)&&[15,16].includes(s.target))return list.find(x=>x.key==='chirp');
  if(s.target===18&&(near(12)||near(14)))return list.find(x=>x.key==='collapse');
  if(s.target===19&&near(85)||s.target===20&&near(25))return list.find(x=>x.key==='stars');
 }
 const crossed=x=>jump?Math.abs(s.time-x.at)<.000001:previous<x.at&&s.time>=x.at;
 return list.find(x=>x.primary&&crossed(x))||list.find(crossed)||null;
}
const cueGroups={
 'Three worlds':{ice:'Ice fracture',rock:'Rock impact',crust:'Crust splits',plume:'Molten plume',debris:'Flying debris',ring:'Moonlet forms'},
 'Galaxies':{tide:'Tidal pull',pass:'Close pass',tail:'Tidal tails',merger:'Core merger',flash:'Impact flash'},
 'Jets and stars':{tear:'Star torn apart',crush:'Planet crushed',swallow:'Accretion',launch:'Jet ignition',jets:'Twin jets',gas:'Jet hits gas',cloud:'Cloud collapse',stars:'Star birth'},
 'Aftermath':{nova:'Supernova',shell:'Expanding shell',collapse:'Silent collapse',chirp:'Black hole merger'},
 'Universes':{overlap:'First overlap',shock:'Shock front',mix:'Domains mix'},
 'Calibration':{approach:'Build-up',test:'Intensity check'}
};
const cueNames=Object.assign({},...Object.values(cueGroups));
const browserPulse={
 test:[46,42,95,48,36],approach:[16,93,23,84,31,73,38],ice:[85,32,33,42,22,48,17,90,40,85,23],
 rock:[159,48,109,38,42,130,71,125,37],tide:[39,113,55,96,81,93,34],pass:[86,72,114,119,43],
 merger:[150,60,130,80,95,120,53],nova:[105,22,159,85,49,110,36,144,21],chirp:[31,104,32,70,36,45,40,22,105],
 tear:[21,60,30,50,43,32,89,42,17],jets:[85,41,81,120,65,48,55],stars:[18,91,24,134,22,119,17],
 overlap:[53,85,72,91,101,113,42],shock:[170,59,145,88,100,101,72,132,39],
 crust:[19,89,19,70,30,49,27,35,22],plume:[91,33,70,61,35,94,21],debris:[32,25,18,58,27,33,18,86,16,105,15],
 ring:[26,148,47,136,31,144,18],crush:[86,22,39,39,25,42,23],swallow:[25,96,40,58,61,44,79],
 launch:[54,31,58,101,41,38,46],gas:[101,36,54,66,38,144,28],cloud:[19,91,24,71,39,49,29],
 shell:[74,59,46,70,36,144,21],collapse:[36,79,44,49,66,48,91],mix:[52,84,77,73,46,99,37],
 flash:[69,28,39,58,33,104,19],tail:[26,151,40,114,32,61,19,73,16]
};
// Start generated contours
const cueTrace={"test":[815,"b53110006bbbbbbb988bjqkpmlkkkkkkkkklmpvqnliea6200016666666654321"],"approach":[869,"2444444444432100677777776532009aaaaabcdf8411bdddddc97420dggfb852"],"ice":[1030,"xzzzzzzvuzzzzvtwwsrruzpg928iltmihhhkqkhgc8511777788ba87777776421"],"rock":[1613,"zzzzzzzzxvvxzzzxzzpb0mqwomllllmpzpmg80bbbbbbbbcfgcb7305568a65446"],"tide":[1137,"588888899acjda75204ffffffffffffgghltg71399999999adda999999998631"],"pass":[1144,"onkjijknxpljiiiiiijmtokje9406bbbbcceijeccbbba7411666666666665421"],"merger":[1840,"vutzzsrrrszztrrrk91jkoulkjjjjjjjc46dfmfdddddddb5067a866666667a41"],"nova":[1531,"kzzywvvvvvlb1ltsljjjjjjjkmsljjib40488bebhb98ag841045555688655531"],"chirp":[988,"bcbaabdjidccfojedfnnggmymlungkuwpmmmpxrnlkkkje950477777777776421"],"tear":[766,"37766557b849cbbbba989cj95aihhhhijmrzwmgfigbcb8977666666666654321"],"jets":[1113,"lrnovzvolkjfa50iosztonoswg719ffffgiomhgfeb7307afb999dc9887777531"],"stars":[846,"742236d94224794211136cb52111256311000000125942100000000000001244"],"overlap":[1354,"7bbbbcgidbbbb9630chhhiksqjihhhd721defjjfeddddd951177777777777631"],"shock":[1928,"wzzyuuuwzzvuuuuyzadmmmmmmpzpmmmi80fffffffiogfe7188888ag988888852"],"crust":[667,"39acfhdba9999abejgca998888bi9537deglslhfffinkijjfdcccbbbb9876687"],"plume":[745,"pvtwzzuqprxyromlllmptvpnllkgd962018eijfdcbbbbbbbbbccehfdb9754344"],"debris":[970,"dbhd989ckgcec98789dgbbe9877667c521000000011495454110000000000134"],"ring":[901,"49999999aacff96325bb9feddddddddb85300000126526666666666666543334"],"crush":[552,"uyyxzzzvtsuyxtrqrrtmgc852119fgimsnjgfeedddddddddddddddeefffc9641"],"swallow":[619,"3abbbbbbccdfjlhedccdehlskea86433iuzzuqonopsvztkecfg9afedcb986431"],"launch":[875,"kmjjkpzslihggghilrsmklpzokhda63006bdhlfegkebaa999999999999986531"],"gas":[1010,"lsrwzsnmlllnrvpnnpwpga506cccehlfdccccdeigdccb8530055555555554321"],"cloud":[861,"388888889adgb998889adkd85311beholgedccdfjkgedehib741000000011367"],"shell":[957,"mollnssmkkkmqqmhd8404cdfklgddcccccccdeglgdb85200567a976555554321"],"collapse":[565,"39bbbbccdfhlifddccddfhmnida864314ejkmpvupmkjigecbbcgne9aa8654321"],"mix":[1118,"6cccceipgdcccdfmrf84105efgirmhffffhnnfa5106899acica99888899ad841"],"flash":[604,"puzzzvsswzsomkkklossolkjjjigffha521499999999abdggdba999998888952"],"tail":[1103,"488888889adfb9888889aeoc6309ddegnohgiqiffhnkfc952126411000000124"]};
// End generated contours
function createPulse($,notify,reduced,pauseForPreview=()=>{}){
 let ctx=null,buffers={},bed='',loop=null,fx=null,enabled=false,buzz=false,ready=false,vibration=typeof navigator.vibrate==='function';
 let status='',auto=false,preview=false,serial=0;
 const labels={planck:'Planck · Early universe',whistler:'Van Allen · Plasma waves',perseus:'Chandra · Perseus',insight:'InSight · Martian impact',gw150914:'LIGO · Black hole merger'};
 function stop(s){if(s){try{s.stop()}catch{}}}
 function silence(){cancel();stop(loop);stop(fx);loop=fx=null;bed='';status=''}
 function start(name,volume,repeat=false,seconds=0){
  if(!ctx||!buffers[name]||!enabled||document.hidden)return;
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffers[name];src.loop=repeat;gain.gain.value=volume;
  src.connect(gain);gain.connect(ctx.destination);src.start();
  if(seconds)src.stop(ctx.currentTime+seconds);
  return src
 }
 function ambient(s){return s.mode==='encounter'?(s.scale==='planets'?'whistler':s.scale==='universes'?'planck':'perseus'):'perseus'}
 function sync(s,moving){
  const name=ambient(s),want=enabled&&ready&&moving&&!document.hidden&&!$('guide').open&&!$('science').open;
  if(want&&name!==bed){stop(loop);stop(fx);fx=null;preview=false;bed=name;loop=start(name,.39,true)}
  if(!want&&bed){stop(loop);loop=null;bed=''}
  if(auto&&!moving&&!preview&&s.time<1){stop(fx);fx=null}
  auto=moving;
  const msg=enabled?(ready?labels[name]:'Loading recordings…'):'Sound off';
  if(status!==msg){$('audioNote').textContent=msg;status=msg}
 }
 async function toggle(s,moving){
  const ticket=++serial;enabled=!enabled;
  $('sound').setAttribute('aria-pressed',String(enabled));$('sound').title=enabled?'Mute space audio':'Enable space audio';
  $('soundFlag').checked=enabled;
  if(!enabled){stop(loop);stop(fx);loop=fx=null;bed='';sync(s,moving());return}
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!ctx)ctx=new Audio();
   await ctx.resume();
   if(!ready)await Promise.all(Object.keys(labels).map(async n=>{
    if(buffers[n])return;
    const r=await fetch(soundPath(n));if(!r.ok)throw Error('Audio file missing');
    buffers[n]=await ctx.decodeAudioData(await r.arrayBuffer());
   }));
   ready=true;if(ticket!==serial||!enabled)return;
   sync(s,moving());if(!moving()){preview=true;fx=start(ambient(s),.47,false,2.4)}
   notify(labels[ambient(s)]+' · Sound on',1800);
  }catch(e){
   if(ticket!==serial)return;
   enabled=false;silence();$('soundFlag').checked=false;$('sound').setAttribute('aria-pressed','false');
   notify('Audio unavailable. Check the media settings for this browser.',3600)
  }
 }
 // A playback cue is queued for the image containing that instant. Seeking cancels
 // pending work, including an old image that is still rendering on the worker.
 const studio=window.location?.protocol==='glass-doc:'||!!window.GlassStudio;
 const glassTactile=studio&&typeof window.GlassStudio?.impactHaptics==='function';
 const native=glassTactile?{postMessage:message=>window.GlassStudio.impactHaptics(message)}:
  window.webkit?.messageHandlers?.incursionHaptics;
 let glassPermission=false;
 let route=vibration?'vibrate':'light',serialH=0,epoch=0,pending=null,active=false,flash=null;
 function post(op,extras={}){
  return native.postMessage({op,...extras})
 }
 // This meter shows the programmed impulses and rumbles, not measured vibration.
 let sweep=null,mixTimer=null,painted='',primedAt=null,held=null;
 const monitor=$('pulseMeter'),hasMeter=!!monitor?.querySelector;
 const sample=$('sample'),reel=['ice','rock','jets','nova','chirp','shock'];
 if(hasMeter){
  for(const [name,group] of Object.entries(cueGroups)){
   const opt=document.createElement('optgroup');opt.label=name;
   for(const [key,label] of Object.entries(group))opt.append(new Option(label,key));
   sample.append(opt)
  }
 }
 function paint(key,playback=false,speed=1){
  if(!hasMeter||!cueTrace[key])return;
  const [ms,bars]=cueTrace[key],duration=ms/speed;
  if(sweep){sweep.cancel();sweep=null}
  if(key!==painted){
   painted=key;
   const waveform=$('pulseWave');waveform.replaceChildren();
   for(const v of bars){
    const bar=document.createElement('i');bar.style.height=(5+95*parseInt(v,36)/35)+'%';waveform.append(bar)
   }
   $('pulseName').textContent=cueNames[key]
  }
  $('pulseSpan').textContent=(duration/1000).toFixed(2)+' s';
  const head=$('pulseHead');
  if(playback&&!reduced&&head.animate)sweep=head.animate([
   {left:'0%',opacity:1},{left:'98%',opacity:1,offset:.98},{left:'100%',opacity:0}
  ],{duration,easing:'linear'});
 }
 function stopReel(cancelTouch=true){
  if(mixTimer==null)return;
  clearTimeout(mixTimer);mixTimer=null;
  if(cancelTouch)stopTouch();
  $('playReel').textContent='Play 6 effects';
  $('playReel').setAttribute('aria-pressed','false');
  paint(sample.value);
 }
 function playReel(){
  if(mixTimer!=null){stopReel();return}
  if(!buzz||document.hidden)return;
  pauseForPreview();
  $('playReel').textContent='Stop preview';
  $('playReel').setAttribute('aria-pressed','true');
  let i=0;
  const tick=()=>{
   if(i>=reel.length||document.hidden||!buzz||$('settings').hidden){stopReel();return}
   const key=reel[i++];feel(key);
   mixTimer=setTimeout(tick,cueTrace[key][0]+385)
  };
  tick()
 }
 function prepare(at){
  if(!buzz||!native||route==='light'||primedAt===at||document.hidden)return;
  primedAt=at;
  try{Promise.resolve(post('prepare')).catch(()=>{})}catch{}
 }
 function audibleOrTactile(point){
  return (point.clip&&enabled)||(buzz&&(point.key!=='approach'||route!=='light'))
 }
 // A large clock step must never jump across two markers. Hold that instant
 // for its bitmap rather than letting the next animation frame overwrite it.
 function bound(s,prior,speed=1){
  if(document.hidden||(!buzz&&!enabled)||s.time<=prior)return s.time;
  const next=impactScore(s).find(point=>point.at>prior&&audibleOrTactile(point));
  if(!next)return s.time;
  if(next.at-s.time<.005*speed)prepare(next.at);
  return Math.min(next.at,s.time)
 }
 function waiting(){return !!(pending||held)}
 function retry(item){
  if(!item||item.epoch!==epoch)return;
  held=null;pending=item
 }
 function hapticText(){
  const available=route!=='light',apple=/iPhone|iPad|iPod/.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const notes={
   core:'Core Haptics · Feel the pull, collision and aftershocks. Cinema is tuned for 1× playback.',
   controller:'Core Haptics · Feedback plays through the connected controller.',
   taps:'System taps · This player can only play short impacts. Full curves require Core Haptics access.',
   vibrate:'Vibration patterns follow the collision. Results depend on the device.',
   light:glassPermission?'For vibration, enable Allow impact haptics in Document settings, then run this document again.':
    studio&&!glassTactile?'This Glass HTML Studio build has no vibration control. Install the haptics build to feel impacts.':
    native?'Haptic output is unavailable on this device. A visual cue marks each impact.':
    apple?'Visual cues in this browser. For vibration, open this file in the updated Glass HTML Studio build.':
    'A light at the screen edge marks each impact on this device.'
  };
  $('feelLabel').textContent=available?(route==='taps'?'Impact taps':'Impact haptics'):reduced?'Impact notice':'Visual impact pulse';
  $('feelNote').textContent=notes[route];
  const guide=$('glassGuide');
  if(guide)guide.hidden=!!native||studio||!(apple||/view=(glass|haptics)\b/.test(window.location?.search||'')||window.location?.hash==='#glass');
  $('strengthRow').hidden=!available;
  $('previewRow').hidden=!buzz;
  if(hasMeter){
   monitor.hidden=!buzz;
   if(!buzz)stopReel();
   if(buzz&&!painted)paint(sample.value);
   $('pulseOutput').textContent=available?route==='controller'?'Controller':route==='core'?'Core Haptics':'Vibration':reduced?'Text cue':'Visual cue';
  }
  $('tryFeel').textContent=available?'Test impact':'Test cue';
  $('tryFeel').disabled=!buzz;
 }
 async function detect(){
  if(!native)return;
  try{
   const result=await post('support');
   glassPermission=glassTactile&&result==='permission';
   route=['core','controller','taps'].includes(result)?result:'light';
  }catch{route='light'}
  hapticText()
 }
 function stopTouch(){
  ++serialH;primedAt=null;
  if(sweep){sweep.cancel();sweep=null}
  if(flash){flash.cancel?.();flash=null}
  if(!active)return;
  active=false;
  if(native){try{Promise.resolve(post('cancel')).catch(()=>{})}catch{}}
  else if(vibration){try{navigator.vibrate(0)}catch{}}
 }
 function light(key){
  if(!reduced&&$('rim').animate){
   flash?.cancel?.();
   const hard=['rock','shock','nova','merger','ice'].includes(key);
   flash=$('rim').animate([{opacity:0},{opacity:hard?.69:.32,offset:.2},{opacity:0}],{duration:hard?560:400})
  }else notify(cueNames[key]||'Impact',900)
 }
 function feel(key='test',speed=1){
  if(!buzz||document.hidden)return;
  const level=Number($('strength').value)||.82;
  const ticket=++serialH;
  const tempo=min(2,max(.625,speed));
  if(hasMeter&&!$('settings').hidden)paint(key,true,tempo);
  if(native&&route!=='light'){
   active=true;
   const fail=()=>{
    if(ticket!==serialH||!buzz||document.hidden)return;
    route='light';hapticText();light(key);notify('Haptics unavailable · Using visual feedback',2300)
   };
   try{
    Promise.resolve(post('play',{key,level,tempo})).then(result=>{
     if(ticket!==serialH)return;
     if(result==='limited'){light(key);return}
     if(!['core','controller','taps'].includes(result)){fail();return}
     if(route!==result){route=result;hapticText()}
    },fail)
   }catch{fail()}
   return
  }
  if(vibration){
   const pattern=browserPulse[key].map((v,i)=>Math.max(10,Math.round(v*(i%2?1:level)/tempo)));
   try{if(navigator.vibrate(pattern)){active=true;return}}catch{}
   vibration=false;route='light';hapticText()
  }
  light(key)
 }
 function cancel(){
  ++epoch;pending=held=null;stopReel(false);stopTouch();stop(fx);fx=null
 }
 function queue(s,prev,jump=false,speed=1){
  if(document.hidden||(!buzz&&!enabled))return;
  const item=impactCue(s,prev,jump);
  if(!item||!audibleOrTactile(item)||pending)return;
  prepare(item.at);
  pending={...item,jump,speed:jump?1:speed,epoch,touch:buzz,audio:enabled};
 }
 function take(){if(!pending)return null;held=pending;pending=null;return held}
 function display(item){
  if(item===held)held=null;
  if(!item||item.epoch!==epoch||document.hidden||$('guide').open||$('science').open)return;
  primedAt=null;
  if(item.touch&&buzz){stopReel();feel(item.key,item.speed)}
  const name=item.clip;if(!name||!enabled||!item.audio||!ready)return;
  stop(fx);preview=item.jump;
  fx=start(name,name===bed?.34:.89,false,name==='perseus'||name==='planck'?3.4:0);
  if(name!==bed)notify(labels[name],1620)
 }
 function setup(s,moving){
  hapticText();detect();
  $('sound').onclick=()=>toggle(s,moving);$('soundFlag').onchange=()=>toggle(s,moving);
  $('feel').onchange=()=>{
   buzz=$('feel').checked;hapticText();
   if(buzz){
    if(native&&route==='light')detect().then(()=>{if(buzz)feel()});else feel();
    if(hasMeter&&native&&route!=='light')paint('test',true)
   }
   else stopTouch()
  };
  $('tryFeel').onclick=()=>{if(buzz){pauseForPreview();stopReel();feel(sample.value||'test')}};
  $('strength').onchange=()=>{if(buzz){stopReel();feel(sample.value||'test')}};
  if(hasMeter){
   $('playReel').onclick=playReel;
   sample.onchange=()=>{stopReel();stopTouch();paint(sample.value)};
   new MutationObserver(()=>{if($('settings').hidden)stopReel()}).observe($('settings'),{attributes:true,attributeFilter:['hidden']});
  }
  $('layers').addEventListener('click',()=>{if(native)detect()});
  for(const event of ['visibilitychange','freeze'])document.addEventListener(event,()=>{
   if(document.hidden||event==='freeze')silence();
   else{detect();sync(s,moving())}
  });
  window.addEventListener('pagehide',silence);
  for(const id of ['guide','science']){
   const target=$(id);
   new MutationObserver(()=>{if(target.open)silence();else sync(s,moving())}).observe(target,{attributes:true,attributeFilter:['open']})
  }
 }
 return {setup,sync,queue,take,display,cancel,silence,bound,waiting,retry}
}
