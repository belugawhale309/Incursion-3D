'use strict';
(()=>{
const $=id=>document.getElementById(id);
const icons={
 screen:'<rect x="2.3" y="4.3" width="19.4" height="13.1" rx="2.8"/><path d="M8.5 20.4h7M6 10.4v-2.6h3.3M18 11.3v2.6h-3.3"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="signal" d="M16 8c2.5 2.1 2.5 5.9 0 8m3-11q7 7 0 14"/><path class="muted" d="m16 10 5 5m0-5-5 5"/>',
 jets:'<ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(17 12 12)"/><path d="m12 10 2-8m-2 12-2 8"/>',
 waves:'<path d="M2 8q3-3 6 0t6 0t7 0M2 13q3-3 6 0t6 0t7 0M2 18q3-3 6 0t6 0t7 0"/>',
 halo:'<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="12" r="6" stroke-dasharray="1.2 2.4"/><circle cx="12" cy="12" r="9.8" stroke-dasharray=".8 3.3"/>',
 arcs:'<circle cx="12" cy="12" r="2.2"/><path d="M5.4 7.2a8.2 8.2 0 0 1 7-3.4M18.9 16.4a8.2 8.2 0 0 1-6 3.8M3.8 14.2a8.4 8.4 0 0 0 1.7 3.2M20.2 10a8.4 8.4 0 0 0-1.5-3.3"/>',
 bubbles:'<circle cx="9" cy="10" r="6.8"/><circle cx="15.5" cy="14.5" r="6.5"/><circle cx="17.5" cy="5.5" r="2.5"/>',
 orbit:'<circle cx="12" cy="12" r="6.6"/><path d="M5.3 11.6c-2.5 2.5-3.9 4.8-3.2 6.1 1.1 2.1 6.6 1.1 12.2-2.2 5.5-3.2 8.8-7.4 7.5-9.2-.7-1.1-2.9-1.1-5.1-.4"/>',
 peaks:'<path d="m2 19 7-13 5 9 3-6 5 10z"/><path d="m6 11.5 3 1.6 2.3-2.5"/><circle cx="15.8" cy="5.1" r="1.5"/>',
 fly:'<path d="m21 3-7.8 18-2.8-7.5L3 10.8zM10.4 13.5 21 3"/>',
 spiral:'<path d="M2 14C3 4 20 .3 20 10c0 6-10.8 8-10.8 3.3 0-2.8 4.9-3.8 4.9-1.6M22 10c-1 10-18 13.7-18 4C4 10 9.5 7.8 12.8 8"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 info:'<circle cx="12" cy="12" r="9.4"/><path d="M12 11v5.5M12 7.7v.1" stroke-width="2.1"/>',
 full:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
 shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 center:'<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3m14 0h3"/>',
 x:'<path d="M6 6l12 12M6 18 18 6"/>',
 compass:'<circle cx="12" cy="12" r="9.2"/><path d="m16.4 7.6-2.5 6.3-6.3 2.5 2.5-6.3z"/>',
 drag:'<path d="M8 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6c0 3-1 4.5-2.5 7.5h-8L3 13.2c-.9-1.7 1.1-3.1 2.5-2.1L8 13z"/>',
 field:'<path d="M2 7c6-6 14 16 20 10M2 17C8 23 16 1 22 7M2 12h20"/><circle cx="12" cy="12" r="9" opacity=".6"/>',
 play:'<path fill="currentColor" stroke="none" d="M6.8 4.9q0-2.5 2.3-1.1l11 6.9q2 1.3 0 2.6l-11 6.9q-2.3 1.4-2.3-1.1z"/>',
 pause:'<g fill="currentColor" stroke="none"><rect x="5" y="4" width="5" height="16" rx="1.2"/><rect x="14" y="4" width="5" height="16" rx="1.2"/></g>',
 replay:'<path d="M3.8 5.3V11H9M3.8 11a8.2 8.2 0 1 1 1.5 6"/>',
 down:'<path d="m6 9 6 6 6-6" stroke-width="2"/>',
 eye:'<path d="M2 12S5 5.5 12 5.5 22 12 22 12s-3 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 eyeOff:'<path d="M3 3l18 18M6.3 7.1A15 15 0 0 0 2 12s3 6.5 10 6.5c1.9 0 3.4-.5 4.8-1.1M10 5.7c.6-.1 1.3-.2 2-.2 7 0 10 6.5 10 6.5s-.7 1.6-2.5 3.1M9.8 9.9a3 3 0 0 0 4.3 4.2"/>',
 camera:'<path d="M2 8a2 2 0 0 1 2-2h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[n]+'</svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const canvas=$('sky'),ctx=canvas.getContext('2d',{alpha:false}),stage=$('stage'),viewButtons=Array.from($('views').children);
const state={reveal:.72,haloMass:15.2,haloConc:7,inspect:-1,shot:0,scale:'planets',vectors:false,time:.28,mode:'orbit',pair:true,compare:false,trails:true,turn:0,focus:-1,yaw:0,pitch:0,zoom:1,tides:true,arrows:false,worlds:true,rocks:true,quality:2};
const comparing=()=>state.mode==='wide'&&state.compare;
let guided=false,holdAtTails=false;
let playing=false,rate=1,loaded=false,busy=false,worker=null,direct=null,dirty=true,settle=0,lastFrame=null,feedback=0,shown=null,lastUi='',hideUI=false,previous=0,anim=0,failed=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=matchMedia('(pointer: coarse)').matches;
const phases=[['Approach',0],['First contact',.28],['Impact',.548],['Tidal tails',.76],['Merger',1]];
const phaseAt=t=>t<.20?0:t<.497?1:t<.642?2:t<.904?3:4;
const actions=new Map([['explore','catalog'],['speed','speedPanel'],['layers','settings'],['haloMenu','haloPanel'],['display','viewPanel']]);
function toast(msg,ms=2400){clearTimeout(feedback);$('toast').textContent=msg;$('toast').hidden=false;feedback=setTimeout(()=>$('toast').hidden=true,ms)}
function popup(id){
 let old=shown;shown=id&&old!==id?id:null;
 for(let [button,panel] of actions){
  $(button).setAttribute('aria-expanded',String(button===shown));$(panel).hidden=button!==shown
 }
 if(shown==='display')readDisplay();
 if(tv){lightUp();remoteFocus()}
 if(shown==='explore'){$(special()?'features':future()?'celestial':'list').scrollTop=0;if(future())refreshAtlas()}
}
for(const id of actions.keys())$(id).onclick=()=>popup(id);
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>{let old=shown;popup();if(old)focusItem(old==='display'&&!$('display').getClientRects().length?$('layers'):$(old))});
document.addEventListener('pointerdown',e=>{if(shown&&!$(actions.get(shown)).contains(e.target)&&!$(shown).contains(e.target))popup()});
function change(continuous=false){
 dirty=true;if(continuous)settle=performance.now()+185;request();
}
function request(){if(!anim&&!failed&&!document.hidden&&!job)anim=requestAnimationFrame(frame)}
function viewHint(){
 if(tv){$('hint').style.opacity='1';$('gestures').textContent='Arrows to move';$('zoomHint').textContent='OK to select';return}
 $('hint').style.opacity=state.focus<0?'1':'0';
 $('zoomHint').textContent=coarse?'Pinch to zoom':'Scroll to zoom';
 $('gestures').textContent=state.mode==='surface'||state.mode==='fly'?'Drag to look around':'Drag to orbit';
}
function updateUI(){
 refreshAtlas();refreshRealms();
 let t=state.time,i=special()?chapter():future()?Atlas.stages.filter(x=>t>=x[1]).length-1:phaseAt(t),fraction=(t*100).toFixed(2)+'%';
 $('rail').style.setProperty('--progress',fraction);$('time').value=Math.round(t*10000);
 const flyby=state.mode==='wide'?'Flyby':'Impact';
 $('time').setAttribute('aria-valuetext',(special()?scenario().phases[i][0]:future()?Atlas.epoch(t):i===2?flyby:phases[i][0])+' · '+Math.round(t*100)+'%');
 let key=[i,state.scale,state.shot,state.mode,state.focus,playing,state.tides,t>=.586,t===1,state.arrows,state.pair,state.rocks,state.worlds,rate,state.trails,state.compare].join('|');
 if(key===lastUi)return;lastUi=key;
 const label=playing?'Pause collision':t===1?'Replay collision':'Play collision';
 $('play').innerHTML=icon(playing?'pause':t===1?'replay':'play');
 $('play').title=label;$('play').setAttribute('aria-label',label);
 Array.from($('chapters').children).forEach((btn,k)=>{
  const [name,time]=(special()?scenario().phases:future()?Atlas.stages:phases)[k];
  btn.style.left=$('stops').children[k].style.left=time*100+'%';if(special())$('chapters').style.setProperty('--chapter'+(k+1),time*100+'%');
  btn.innerHTML=special()||future()?name:k===2?flyby:btn.dataset.label;
  btn.setAttribute('aria-label',special()||future()?name:k===2?flyby:name);
  btn.setAttribute('aria-current',k===i?'step':'false');
  $('stops').children[k].classList.toggle('past',k<=i)
 });
 for(let btn of viewButtons)btn.setAttribute('aria-pressed',String(btn.dataset.mode===state.mode));
 $('gravity').setAttribute('aria-pressed',String(state.tides));$('arrows').disabled=!state.tides;
 $('tideStats').hidden=state.mode!=='wide';
 let split=comparing();
 stage.classList.toggle('comparing',split);
 $('split').hidden=!split;
 $('pair').setAttribute('aria-pressed',String(state.pair&&!split));
 $('compare').setAttribute('aria-pressed',String(split));
 $('trio').setAttribute('aria-pressed',String(!state.pair));
 $('forces').hidden=$('trackStars').hidden=!split;
 $('explore').hidden=$('gravity').hidden=split;
 $('forces').setAttribute('aria-pressed',String(state.arrows));
 $('trackStars').setAttribute('aria-pressed',String(state.trails));
 $('trailsRow').hidden=state.mode!=='wide';$('trails').checked=state.trails;
 let clear=state.mode==='wide'||(state.focus>=0&&state.focus<3);
 $('worlds').disabled=$('rocks').disabled=clear;
 $('layerNote').hidden=!clear&&state.tides;
 $('layerNote').textContent=clear?'Switch to Orbit to see planets, moons and asteroids.':!state.tides?'Enable tidal gravity to view force arrows.':'';
 $('arrows').checked=state.tides&&state.arrows;
 $('rocks').checked=state.rocks&&!clear;$('worlds').checked=state.worlds&&!clear;
 $('focusInfo').hidden=state.focus<0;
 let f=state.focus;
 if(f>=0){
  const m=meta[f];$('kind').textContent=m[0];$('objectName').textContent=names[f];
  $('objectText').textContent=f===5&&t>.586?'The collision has left a glowing remnant. Scrub back to Impact to watch it form.':m[2];
 }
 $('list').querySelectorAll('button').forEach(el=>{el.classList.toggle('active',+el.dataset.id===f)});
 $('rate').textContent=rate+'×';$('speed').setAttribute('aria-label','Playback speed, '+rate+' times');
 Array.from($('speedPanel').children).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rate===rate)));
 viewHint();
}
function setTime(x,fast=false){
 pulser.cancel();
 if(future()){stopTrip();novaHold=0;if(x<.24)state.trackPath=false}
 holdAtTails=false;
 state.time=clamp(x);
 if(state.time>=1)playing=false;
 if(state.focus===6&&state.time>=.551)state.focus=5;
 updateUI();change(fast);
}
function play(on){
 lightUp();
 if(!on||state.time>=1)pulser.cancel();
 if(future()){stopTrip();novaHold=0}
 if(on&&state.time>=1)state.time=state.trackPath?.24:0;
 playing=on;previous=performance.now();updateUI();change();
}
function recenter(){
 state.yaw=0;state.pitch=0;state.zoom=1;state.turn=0;
 guided=comparing()&&!reduced;
 if(guided)Object.assign(state,encounterView(state.time));
 else if(state.mode==='wide'&&state.pair&&state.time>=.63){
   state.yaw=-1.74;state.pitch=.05;state.zoom=1.03;state.turn=-1.32
 }
 if(state.focus>=3){
  const b=resolveObject(sceneAt(state.time),state.focus),sun=unit(sub([1,6,5],b.pos));
  const bearing=atan2(sun[0],sun[2]);
  state.yaw=bearing-(bearing>=0?1.03:-1.03);state.pitch=clamp(.56*Math.asin(sun[1]),-.62,.62);
 }
 change();
}
function setMode(mode){
 pulser.cancel();
 if(special()){state.time=.28;playing=false;state.inspect=-1;state.shot=0;pulser.silence()}
 const before=future();
 if(before&&mode!=='future'){state.time=state.time<.24?state.time/.24:.28;playing=false}
 stopTrip();novaHold=0;state.trackPath=false;state.from=state.target=-1;state.blend=travel=1;
 if(mode==='future'){playing=false;rate=1;state.time=before?state.time:state.time>=.99?.24:.388}
 $('hover').hidden=true;
 popup();state.mode=mode;state.focus=-1;
 if(mode!=='wide'){state.compare=false;holdAtTails=false}
 if(mode==='orbit'){state.worlds=true;state.rocks=true}
 if(mode==='fly'&&!reduced){if(state.time>=.91)state.time=0;play(true)}
 recenter();updateUI();drawLabels();
}
function focusOn(i){
 if(special()){lookAt(i);return}
 if(i>=15){if(future())visitObject(i);return}
 if(future())return;
 popup();$('hover').hidden=true;
 if(i===6&&state.time>=.551){state.time=.475;playing=false}
 if(state.focus===i)i=-1;
 state.focus=i;state.mode='orbit';state.compare=false;holdAtTails=false;if(i>=3)state.worlds=true;
 recenter();updateUI();
}
function zoom(mult){manual(true);guided=false;state.zoom=clamp(state.zoom*mult,state.mode==='surface'?.65:.44,future()&&state.target>=15&&state.target!==24&&state.target!==25?2.45:state.focus>=3?3.7:4.4);change(true)}
function splitLayout(){
 const W=stage.clientWidth,H=stage.clientHeight;
 const top=$('tideStats').getBoundingClientRect().bottom+5,end=$('bottom').getBoundingClientRect().top-4;
 const split=$('split'),stacked=W<.994*H||W<600&&W<H*1.16;
 split.style.top=top/scaleUI+'px';split.style.bottom=(H-end)/scaleUI+'px';
 split.classList.toggle('stacked',stacked);
 return {top:top/H,bottom:end/H,stacked,label:split.querySelector('h2').getBoundingClientRect().height/H};
}
function rotate(dx,dy){
 manual(true);
 guided=false;
 const pan=state.mode==='surface'||state.mode==='fly';
 if(state.turn&&state.mode==='wide'){
  let aspect=stage.clientWidth/stage.clientHeight;
  if(comparing()){
   const b=splitLayout();
   aspect*= (b.stacked?2:.5)/max(.01,b.bottom-b.top-b.label*(b.stacked?2:1));
  }
  const a=state.turn*(1-.87*clamp((1.29-aspect)/.73)),x=dx;
  dx=x*cos(a)-dy*sin(a);dy=x*sin(a)+dy*cos(a);
 }
 if(haloOn()&&(state.shot===1||state.inspect>=60)){dx*=.35;dy*=.35}
 state.yaw-=dx*(pan?.93:2.5)/max(.72,state.zoom);
 state.pitch=clamp(state.pitch+dy*(pan?1:2.1)/max(.72,state.zoom),state.mode==='surface'?-.31:-1.48,state.mode==='surface'?.91:1.48);
 change(true);
}
function controls(show){
 if(orbitPad)toggleOrbit(false);
 hideUI=!show;state.panel=show;change();drawLabels();$('show').hidden=show;stage.classList.toggle('clean',!show);$('ui').inert=!show;$('names').inert=!show;popup();
 if(!show){$('hover').hidden=true;canvas.focus({preventScroll:true})}
}
let novaHold=0;
let epochKey='',tripPaused=false;
function jumpToAge(m){
 manual();playing=false;setTime(m<0?0:Atlas.when(m));
 if(!reduced&&state.target===17&&m===8.046){
  state.time=Atlas.when(7.998);novaHold=1.9;previous=performance.now();updateUI();change();
 }else pulser.queue(state,0,true)
}
function historyRow(open){
 const id=state.target,showTrip=touring();
 $('records').hidden=open;
 $('story').hidden=!open||showTrip;
 $('trip').hidden=!showTrip;
 if(showTrip){
  $('tripStatus').textContent=(tour+1)+' / '+cruisePlan.length;
  $('tripPrev').disabled=tour===0;$('tripNext').textContent=tour===cruisePlan.length-1?'End':'Next';
  $('tripWait').textContent=tripPaused?'Resume':'Pause';
 }
 if(!open||showTrip)return;
 const key=[id,state.stall,state.disk].join(':');
 if(key!==epochKey){
  epochKey=key;
  const host=$('story');host.replaceChildren();
  for(const [name,m] of Observatory.epochs(id,state.stall,state.disk)){
   const b=document.createElement('button');b.textContent=name;b.dataset.age=m;
   const cue=m<0?'Approach':Atlas.epoch(Atlas.when(m));
   b.title=name+' · '+cue;
   b.setAttribute('aria-label',name+' at '+cue);b.onclick=()=>jumpToAge(m);
   host.append(b);
  }
 }
 let age=Atlas.age(state.time),items=Array.from($('story').children);
 // Highlight the actual stage, even between the representative dates.
 const cuts=id===17?[0,4,8,8.096]:id===18?[0,5,9]:id===20?[5,9,450]:id===19?[0,34,500]:id===21?[4,80,1300]:id===25?[0,500,1300]:id<17?[0,500,1300]:null;
 const k=cuts?cuts.filter(m=>age+1e-7>=m).length:Math.max(0,items.filter(b=>age+1e-7>=+b.dataset.age).length-1);
 items.forEach((b,i)=>b.setAttribute('aria-current',i===k?'step':'false'));
}
function tourHold(){
 if(!touring())return;
 tripPaused=!tripPaused;previous=performance.now();updateUI();change();
}
function showRecord(index=0){
 popup();
 $('studyTitle').textContent='Telescope data';
 $('fieldNote').hidden=true;$('measurement').hidden=false;
 Observatory.render($('measurement'),index);
 $('science').showModal();$('science').scrollTop=0;
}

Object.assign(state,{target:-1,from:-1,blend:1,disk:true,stall:false,mass:false,panel:true,trackPath:false});
const future=()=>state.mode==='future';
const cruisePlan=[
 [25,0],[15,1],[16,2],[20,3],[19,5],[21,6],[18,6.4],[17,7],[17,8.046],
 [17,12],[18,14],[20,25],[19,85],[24,350],[15,520],[23,900],[22,2150],[26,2210],[28,2300],[25,3000]
];
let travel=1,tour=-1,dwell=0,markers=true,notesKey='',routeKey=0,route=null;
const pins=new Map(),objectEntries=new Map(),paths=new Map();
const svgNS='http://www.w3.org/2000/svg';
const leader=document.createElementNS(svgNS,'svg');
leader.id='leaders';leader.setAttribute('aria-hidden','true');$('names').append(leader);
const touring=()=>tour>=0;
const isMoving=()=>future()&&((touring()&&!tripPaused)||state.blend<1);
const titleAt=id=>Atlas.tag(id,Atlas.age(state.time),Atlas.joinedAt(state.time,state.stall),state.disk);
const entry=()=>Journal.at(state.target,state.time,state.disk,state.stall);
function plot(){
 let id=state.target,age=Atlas.age(state.time),on=(id===22||id===23)&&age>=0;
 $('orbitPlot').hidden=!on;
 $('pathSwitch').textContent=state.trackPath?'Back to star':'View 3D path';
 $('pathSwitch').setAttribute('aria-pressed',String(state.trackPath));
 if(on)$('trackClock').value=Math.round(age);
 if(!on)return;
 if(routeKey!==id){
  routeKey=id;route=Gravity.route(0,id===22?2481:949);
  let peak=max(...route);
  $('curve').setAttribute('d',route.map((v,i)=>(i?'L':'M')+(4+262*i/(route.length-1)).toFixed(2)+' '+(29-v/peak*25).toFixed(2)).join(''));
 }
 const u=clamp(age/3000);
 const distance=len(Gravity.position(0,id===22?2481:949,u));
 $('distance').textContent=distance.toFixed(1)+' model units';
 $('here').setAttribute('cx',4+262*u);$('here').setAttribute('cy',29-25*distance/max(...route));
}
function refreshAtlas(){
 const on=future();stage.classList.toggle('future',on);stage.classList.toggle('closeup',on&&state.target>=15);
 const open=on&&state.target>=15;
 $('inspector').hidden=!open;
 if($('exploreName').textContent!==((on||special())?'Objects':'Explore objects'))$('exploreName').textContent=(on||special())?'Objects':'Explore objects';
 if(!on)return;
 const time=state.time,a=Atlas.age(time),was=Atlas.joinedAt(time,state.stall);
 $('epoch').textContent=Atlas.epoch(time);
 $('eraName').textContent=Atlas.phase(time,state.disk);
 $('outcome').textContent=a<1300?'Compare futures':state.disk?'Try smooth remnant':'Try regrown disk';
 $('outcome').hidden=open;historyRow(open);
 $('tourName').textContent=touring()?'Stop tour':'Flyby tour';
 $('cruise').setAttribute('aria-pressed',String(touring()));
 $('annotate').setAttribute('aria-pressed',String(markers));
 $('instructions').textContent=state.trackPath?'Solid line  ·  Past     /     Dashes  ·  Future':touring()?'Flyby '+(tour+1)+' / '+cruisePlan.length:open?'Drag to orbit  ·  Move time to follow':coarse?'Tap a name to follow it':'Choose a name  ·  Drag to orbit  ·  Scroll to zoom';
 $('disk').value=state.disk?'on':'off';$('stall').value=state.stall?'on':'off';
 $('mass').checked=state.mass||state.target===24;
 if(shown==='display')readDisplay();
 if(tv){lightUp();remoteFocus()}
 if(shown==='explore')for(let [id,el] of objectEntries){
  el.hidden=id===16&&was;
  const name=titleAt(id);
  if(el.firstElementChild.nextElementSibling.firstChild.nodeValue!==name)el.firstElementChild.nextElementSibling.firstChild.nodeValue=name;
  el.querySelector('small').textContent=was&&id===15?'Caelum + Vesper':Journal.primary[id-15][0];
  el.classList.toggle('active',id===state.target||id===15&&was&&state.target===16);
 }
 if(open){
  const n=entry(),key=[n.title,n.label,n.now,n.action,n.jump,tour].join('|');
  if(key!==notesKey){
   notesKey=key;
   $('localName').textContent=n.label+(touring()?'  ·  '+(tour+1)+' / '+cruisePlan.length:'');
   $('sight').textContent=n.title;
   $('inspector').style.setProperty('--tone',Atlas.colors[state.target-15]);
   $('now').textContent=n.now;$('jump').textContent=n.jump[1]+'';
   $('branch').hidden=!n.action;$('branch').textContent=n.action||'';
  }
  plot();
 }
}
function stopTrip(){tour=-1;tripPaused=false;dwell=0}
function visitObject(id,auto=false){
 pulser.cancel();
 if(!future())return;
 popup();$('hover').hidden=true;
 if(!auto)stopTrip();
 novaHold=0;
 const old=state.target;state.trackPath=false;
 state.from=old;state.target=id;state.focus=-1;
 travel=state.blend=reduced||old===id?1:0;
 if(travel===0){state.startYaw=state.yaw;state.startPitch=state.pitch;state.startZoom=state.zoom}
 if(old!==id&&travel===1)recenter();
 previous=performance.now();updateUI();change();
}
function stopAt(k){
 if(k>=cruisePlan.length){stopTrip();updateUI();change();return}
 tour=k;tripPaused=false;dwell=0;playing=false;
 let [id,age]=cruisePlan[k];
 state.time=Atlas.when(age);
 visitObject(id,true);
 pulser.queue(state,0,true);
}
function transit(dt){
 if(!isMoving())return;
 if(state.blend<1){
  travel=min(1,travel+dt/1.36);
  state.blend=smooth(travel);
  const rem=1-state.blend;
  state.yaw=(state.startYaw%TAU)*rem;
  state.pitch=state.startPitch*rem;
  state.zoom=mix(1,state.startZoom,rem);
 }else if(touring()&&!tripPaused){
  dwell+=dt;
  if(!reduced)state.yaw+=dt*.136;
  if(dwell>6.2)stopAt(tour+1);
 }
 dirty=true;
}
function manual(hold=false){
 if(!future())return;
 novaHold=0;if(touring()){if(hold)tripPaused=true;else stopTrip();refreshAtlas()}
 if(state.blend<1)travel=state.blend=1;
}
function showEvidence(){
 if(!future()||state.target<15)return;
 const n=entry();$('studyTitle').textContent=n.title;
 $('fieldNote').hidden=false;
 const index=state.target===17?0:state.target<17?1:state.target===25?2:-1;
 $('measurement').hidden=index<0;if(index>=0)Observatory.render($('measurement'),index);
 $('studyModel').textContent=n.detail;
 $('studies').replaceChildren();
 for(const [label,url,note] of n.refs){
  let p=document.createElement('p'),link=document.createElement('a');
  link.textContent=label+'';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  p.append(note,document.createElement('br'),link);$('studies').append(p);
 }
 $('science').showModal();$('science').scrollTop=0;
}
function setupAtlas(){
 for(const [heading,ids] of [['Nuclei & gravity',[15,16,24,25]],['Massive stars',[17,18]],['Gas, dust & clusters',[19,20,21]],['Follow an orbit',[22,23]],['Wayfarer’s system',[26,27,28,29]]]){
  let h=document.createElement('h3');h.textContent=heading;$('celestial').append(h);
  for(const id of ids){
   let b=document.createElement('button'),swatch=document.createElement('span'),desc=document.createElement('span'),name=document.createElement('small');
   swatch.className='swatch swatch'+id;swatch.style.setProperty('--tone',Atlas.colors[id-15]);
   desc.append(document.createTextNode('…'),name);name.textContent=Journal.primary[id-15][0];
   b.append(swatch,desc);b.onclick=()=>visitObject(id);
   $('celestial').append(b);objectEntries.set(id,b);
   const pin=document.createElement('button');pin.className='pin';pin.hidden=true;
   pin.style.setProperty('--tone',Atlas.colors[id-15]);pin.onclick=()=>visitObject(id);pins.set(id,pin);$('names').append(pin);
   const path=document.createElementNS(svgNS,'path');path.setAttribute('stroke',Atlas.colors[id-15]);leader.append(path);paths.set(id,path);
  }
 }
 $('cruise').onclick=()=>{if(touring()){stopTrip();updateUI();change()}else stopAt(0)};
 $('annotate').onclick=()=>{markers=!markers;refreshAtlas();drawLabels()};
 $('back').onclick=()=>visitObject(-1);
 $('evidence').onclick=showEvidence;
 $('tripPrev').onclick=()=>stopAt(max(0,tour-1));$('tripNext').onclick=()=>stopAt(tour+1);$('tripWait').onclick=tourHold;
 $('records').onclick=()=>showRecord(0);
 $('pathSwitch').onclick=()=>{manual();state.trackPath=!state.trackPath;state.zoom=1;state.yaw=0;state.pitch=0;updateUI();change()};
 $('trackClock').oninput=()=>{manual();playing=false;setTime(Atlas.when(+$('trackClock').value),true)};
 $('trackClock').onchange=()=>{settle=0;change()};
 $('studyClose').onclick=()=>$('science').close();
 $('science').onclose=()=>{previous=performance.now();request()};
 $('science').onclick=e=>{const b=$('science').getBoundingClientRect();if(e.target===$('science')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))$('science').close()};
 $('jump').onclick=()=>jumpToAge(entry().jump[0]);
 function switchFate(){
  pulser.cancel();
  if(future()&&!state.stall&&state.time>=Atlas.when(500))pulser.queue(state,Atlas.when(499))
 }
 $('branch').onclick=()=>{manual();if(state.target===25)state.disk=!state.disk;else{state.stall=!state.stall;switchFate()}updateUI();change()};
 $('outcome').onclick=()=>{manual();playing=false;if(Atlas.age(state.time)>=1300)state.disk=!state.disk;state.time=1;visitObject(25)};
 for(const key of ['stall','disk','mass'])$(key).onchange=()=>{
  manual();state[key]=key==='mass'?$(key).checked:$(key).value==='on';
  if(key==='mass'&&!state.mass&&state.target===24)visitObject(-1);
  if(key==='stall')switchFate();
  updateUI();change();
  if(key!=='mass'&&Atlas.age(state.time)<500)toast('Choice saved. Jump to +3 Gyr to see it.');
 };
}
const special=()=>state.mode==='encounter',scenario=()=>Realms.scenarios[state.scale];
const pulser=createPulse($,toast,reduced,()=>{
 if(playing||touring()||novaHold>0)play(false);
});
const worlds=[...document.querySelectorAll('[data-world]')],shots=[],labels=new Map();
let sceneKey='';
const objectsHere=()=>Realms.construct(state).list.filter(b=>b.fade!==0&&!(b.shred>.51)&&!(b.id===43&&state.time>.86));
const chapter=()=>state.time>={universes:.91,planets:.87,jets:.925,darkmatter:.86}[state.scale]?4:scenario().phases.filter(a=>state.time>=a[1]).length-1;
function showNotes(audio=false){
 const k=state.scale,knowledge=FieldGuide,phase=audio?null:knowledge.pages[k][chapter()];
 const rows=audio?knowledge.audio:knowledge.refs[k],note=audio?
 'These are recordings and audible translations of measurements. They stand in for the illustrated events. No microphone captured a collision of entire planets, galaxies or universes. Empty space carries no acoustic waves.':
 phase[1]+' '+knowledge.limits[k];
 $('studyTitle').textContent=audio?'Space audio':phase[0];
 $('fieldNote').hidden=false;$('measurement').hidden=audio;
 if(!audio){
  Laboratory.render($('measurement'),k,k==='darkmatter'?state.haloMass:state.time);
  if(k==='jets')lensLab($('measurement'))
 }
 $('studyModel').textContent=note;$('studies').replaceChildren();
 for(const [title,url,desc] of rows){
  const p=document.createElement('p'),a=document.createElement('a');
  a.textContent=title+'';a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  p.append(desc,document.createElement('br'),a);$('studies').append(p)
 }
 popup();$('science').showModal();$('science').scrollTop=0
}
function mergerView(){
 setMode('future');state.stall=false;$('stall').value='off';
 setTime(.638);visitObject(15);state.blend=travel=1;recenter();updateUI();change()
}
function lensLab(root){
 const panel=document.createElement('section');
 panel.innerHTML=`<h3 class="recordTitle">How large would M87* look?</h3>
 <div class="dataChart"><label for="massM87">Mass in billions of Suns</label>
 <output class="readings" for="massM87"></output>
 <input class="labInput" id="massM87" type="range" min="3" max="10" step=".1" value="6.5">
 <div class="caption">EHT radio ring · 42 ± 3 microarcseconds</div></div>
 <p class="obsNote">Adjust the mass at a fixed distance of 16.8 million parsecs. The calculation gives the diameter of the critical curve for a nonspinning black hole. The measured ring traces hot plasma and can differ in size. The starting mass comes from the same EHT analysis.</p>
 <div class="lensActions"><button>Edge view</button><button>Polar view</button><button>Binary merger</button></div>`;
 const slider=panel.querySelector('input'),read=panel.querySelector('output');
 slider.oninput=()=>{read.textContent=(+slider.value).toFixed(1)+' billion  ·  '+DiskRays.angular(+slider.value,16.8).toFixed(1)+' µas across'};
 slider.oninput();
 panel.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
  $('science').close();play(false);
  if(i===2){mergerView();return}
  state.straight=false;pickShot(1);setTime(.319);
  if(i===1){state.pitch=1.40;state.yaw=-.76;state.zoom=.68;change()}
 });
 root.prepend(panel);
}
function enterRealm(k){
 pulser.silence();playing=false;stopTrip();popup();novaHold=0;rate=1;guided=holdAtTails=false;
 if(k==='galaxies'){state.time=.28;setMode('orbit');return}
 Object.assign(state,{mode:'encounter',scale:k,straight:false,time:Realms.scenarios[k].start,shot:0,focus:-1,inspect:-1,target:-1,from:-1,compare:false,trackPath:false,blend:1,vectors:false,reveal:.72});
 $('hover').hidden=true;lastUi=sceneKey='';recenter();updateUI();drawLabels()
}
function lookAt(id,fromList=false){
 pulser.cancel();
 if(!special()||id>=30&&!scenario().ids.includes(id))return;
 popup();$('hover').hidden=true;
 if(!fromList&&state.inspect===id)id=-1;
 if(id>=30){
  if(!objectsHere().some(b=>b.id===id)){state.time=FieldGuide.objects[id][2]}
  playing=false
 }
 state.inspect=id;state.shot=0;recenter();updateUI();drawLabels();
}
function pickShot(i){
 pulser.cancel();
 popup();state.inspect=-1;state.shot=i;
 if(i===1&&state.scale==='jets'&&state.time>.79){state.time=.319;playing=false}
 if(i===1&&state.scale==='planets'&&(state.time<.2||state.time>.47)){state.time=.363;playing=false}
 if(state.scale==='darkmatter'){
  if(i===1)state.reveal=0;else if(state.reveal<.4)state.reveal=.72;
  if(i===3&&state.time<.3){state.time=.42;playing=false}
 }
 if(i===3){
  if(state.scale==='planets'&&state.time<.7)state.time=.884;
  if(state.scale==='jets'&&state.time<.53)state.time=.719;
 }
 recenter();updateUI();drawLabels();
 if(i===2&&!reduced){if(state.time>.935)setTime(0);play(true)}
}
// Halo readouts follow the sliders and the clock, so they update on every change.
const haloOn=()=>special()&&state.scale==='darkmatter',subhalo=id=>id===63||id>=65&&id<=74;
function refreshHalo(){
 const on=haloOn();stage.classList.toggle('halo',on);if(!on)return;
 const lens=Halo.physics(state.haloMass,state.haloConc),g=Halo.groupAt(state.time,state.haloConc),write=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text};
 const ring=lens.arcsec<1?'Under 1 arcsecond':Math.round(lens.arcsec)+' arcseconds';
 $('revealRange').value=state.reveal;$('haloMass').value=state.haloMass;$('haloConc').value=state.haloConc;
 $('revealRange').setAttribute('aria-valuetext',state.reveal<.2?'Telescope view':state.reveal>.9?'Dark matter map':'Both, '+Math.round(state.reveal*100)+'% toward dark matter');
 write('haloMassText',Halo.title(lens.M));$('haloMass').setAttribute('aria-valuetext',Halo.title(lens.M));
 write('haloConcText',state.haloConc.toFixed(1));write('haloRadius',(lens.lightYears/1e6).toFixed(1)+' million light-years');write('haloRing',ring);
 write('haloClock','+'+(state.time*Halo.span*Halo.gyr).toFixed(1)+' billion years');write('haloGroup',Math.round(g.mass/Halo.group.mass*100)+'%');
 write('basis',state.reveal<.2?(state.straight?'Unbent light · Comparison':'Telescope view · Ring '+ring):state.shot===3?'Stream brightened · Mass model':'False color · Mass model');
 if(state.inspect>=60){
  const b=Realms.construct(state).list.find(b=>b.id===state.inspect);
  write('typeCard',FieldGuide.objects[state.inspect][1]+(b?.share?' · '+Halo.title(b.share*lens.M):''))
 }
}
function haloScale(){
 if(!haloOn())return;
 const W=stage.clientWidth,H=stage.clientHeight,v=Realms.camera(Realms.construct(state),state,W,H),perPixel=Halo.physics(state.haloMass,state.haloConc).lightYears/v.scale;
 let size=1000;for(const n of [1,2,5])for(let e=3;e<8;e++)if(n*10**e<perPixel*92*scaleUI)size=max(size,n*10**e);
 $('haloScale').firstElementChild.style.width=size/perPixel/scaleUI+'px';
 $('haloScale').lastElementChild.textContent=(size>=1e6?size/1e6+' million':size.toLocaleString('en-US'))+' light-years'
}
function wireHalo(){
 $('revealRange').oninput=()=>{state.reveal=+$('revealRange').value;updateUI();change(true)};
 $('haloMass').oninput=()=>{state.haloMass=+$('haloMass').value;updateUI();change(true)};
 $('haloConc').oninput=()=>{state.haloConc=+$('haloConc').value;updateUI();change(true)};
 $('haloReset').onclick=()=>{Object.assign(state,{haloMass:15.2,haloConc:7,reveal:state.shot===1?0:.72,straight:false});updateUI();change()};
 $('haloNotes').onclick=()=>showNotes();
}
function refreshRealms(){
 const is=special(),k=is?state.scale:'galaxies',sel=state.inspect,open=is&&sel>=30;
 stage.classList.toggle('encounter',is);stage.classList.toggle('observing',open);
 stage.classList.toggle('tight',open||future()&&state.target>=15||state.focus>=0||comparing());
 $('objectCard').hidden=!open;$('jetLink').hidden=!(future()&&[15,16,24].includes(state.target));$('jetLink').textContent=state.target===24?'Halo model':'Jets & stars';
 pulser.sync(state,playing||touring()&&!tripPaused);
 const instant=is?chapter():-1;
 if(!is)refreshHalo();
 const nameKey=[k,instant,state.shot,sel,state.straight,state.vectors,markers,is&&state.time>.699,is&&state.time>.86,is&&state.time>.819,state.mode,is&&sel>=30?objectsHere().find(b=>b.id===sel)?.name:''].join('/');
 if(sceneKey===nameKey){refreshHalo();return}
 sceneKey=nameKey;
 for(const el of worlds)el.setAttribute('aria-pressed',String(el.dataset.world===k));
 canvas.setAttribute('aria-label',(is?scenario().title:'Colliding galaxies')+'. Drag or press arrow keys to rotate. Pinch or use plus and minus to zoom. Space plays or pauses.');
 if(!is)return;
 const cfg=scenario();
 $('realmTitle').textContent=cfg.title;
 $('phaseName').textContent=cfg.phases[instant][0];
 $('basis').textContent=k==='universes'?'Speculative · Cluster analogy':k==='jets'?(state.straight?'Straight rays · Comparison':'Schwarzschild lens · Model'):'Gravity model · Illustrative surfaces';
 $('report').setAttribute('aria-label','Research · '+cfg.title+' · '+cfg.phases[instant][0]);
 $('features').replaceChildren();
 for(const i of cfg.ids)$('features').append(labels.get(i));
 $('vectors').hidden=k==='jets'||k==='darkmatter';
 $('lensing').hidden=k!=='jets'&&k!=='darkmatter';$('lensing').setAttribute('aria-pressed',String(!state.straight));
 $('vectors').setAttribute('aria-pressed',String(state.vectors));
 $('newLabels').setAttribute('aria-pressed',String(markers));
 shots.forEach((b,i)=>{
  b.innerHTML=icon([k==='darkmatter'?'halo':'orbit',{planets:'waves',jets:'jets',darkmatter:'arcs'}[k]||'bubbles','fly','field'][i])+cfg.shots[i];
  b.setAttribute('aria-pressed',String(state.shot===i));b.title=cfg.shots[i]
 });
 if(open){
  const [name,type,when,story]=FieldGuide.objects[sel],b=objectsHere().find(q=>q.id===sel);
  $('typeCard').textContent=type;$('objTitle').textContent=b?.name||name;
  $('objInfo').textContent=(!b?'Outside this phase. ': '')+story;
  $('objStage').textContent=b?'Next phase':'Find object';
  if(chapter()===4&&b)$('objStage').textContent='Revisit';
  if(subhalo(sel))$('objStage').textContent='Next subhalo';
  $('objectCard').scrollTop=0
 }
 refreshHalo();
}
function wireRealms(){
 wireHalo();
 pulser.setup(state,()=>playing||touring()&&!tripPaused);
 for(const b of worlds)b.onclick=()=>enterRealm(b.dataset.world);
 for(let i=0;i<4;i++){
  const b=document.createElement('button');b.className='newOnly';b.onclick=()=>pickShot(i);shots.push(b);$('views').append(b)
 }
 for(let [key,[name,kind]] of Object.entries(FieldGuide.objects)){
  const i=Number(key),color=['#96d9ff','#ffd293','#e9b2ff','#ffcc85','#a8efff'][i%5];
  const pin=document.createElement('button');pin.className='pin';pin.hidden=true;
  pin.style.setProperty('--tone',color);pin.onclick=()=>lookAt(i);pins.set(i,pin);$('names').append(pin);
  const path=document.createElementNS(svgNS,'path');path.setAttribute('stroke',color);leader.append(path);paths.set(i,path);
  const button=document.createElement('button'),swatch=document.createElement('span'),label=document.createElement('span'),small=document.createElement('small');
  swatch.className='swatch';swatch.style.setProperty('--tone',color);small.textContent=kind;label.append(name,small);
  button.append(swatch,label);button.onclick=()=>lookAt(i,true);labels.set(i,button)
 }
 $('jetLink').onclick=()=>enterRealm(state.target===24?'darkmatter':'jets');
 $('report').onclick=$('objResearch').onclick=()=>showNotes();
 $('audioSource').onclick=()=>showNotes(true);
 $('exitObject').onclick=()=>lookAt(-1);
 $('objStage').onclick=()=>{
  if(subhalo(state.inspect)){lookAt(state.inspect===63?65:state.inspect===74?63:state.inspect+1);return}
  const id=state.inspect,found=objectsHere().some(b=>b.id===id),next=scenario().phases[chapter()+1];
  if(!found||!next){setTime(id===34&&state.time===1?.84:FieldGuide.objects[id][2]);recenter()}
  else{setTime(next[1]);pulser.queue(state,0,true)}
 };
 $('newLabels').onclick=()=>{markers=!markers;updateUI();drawLabels()};
 $('lensing').onclick=()=>{
  state.straight=!state.straight;updateUI();change();
  if(haloOn()&&state.reveal>.85)toast('Slide toward Telescope to see the change.',2600);
  else toast(haloOn()?(state.straight?'Mass ignored · The same sky without bending':'Light bends around the halo'):state.straight?'Straight rays · Same disk and camera':'Light bends around the black hole',1900)
 };
 $('vectors').onclick=()=>{state.vectors=!state.vectors;updateUI();change();if(state.vectors)toast(state.time>.77?'Center forces fade as the bodies combine.':'Net pull at each center · Lengths compressed.',2600)}
}

function drawAtlasLabels(){
 for(let [id,el] of pins){if(!el.hidden){el.hidden=true;paths.get(id).setAttribute('d','')}}
 if(!(future()||special())||!markers||!lastFrame||hideUI||state.blend<.72)return;
 const W=stage.clientWidth,H=stage.clientHeight,short=W>H&&H<590,mobile=W<=760&&!short;
 const top=$('views').getBoundingClientRect().bottom+6,bot=$('bottom').getBoundingClientRect().top-6;
 const occupied=[$('era'),$('lens'),$('inspector'),$('scales'),$('objectCard'),$('phaseInfo')].filter(n=>!n.hidden).map(n=>n.getBoundingClientRect());
 const disks=special()&&state.scale==='planets'?lastFrame.targets.filter(b=>b.id>=30&&b.id<=32).map(toCss):[];
 const ordered=lastFrame.targets.filter(b=>special()?scenario().ids.includes(b.id)&&b.id<65&&b.id!==state.inspect&&!(state.shot===1&&b.id===50):b.id<30&&(!state.trackPath||b.id===15)&&b.id>=15&&b.id!==state.target&&!(b.id===15&&state.target===16&&Atlas.joinedAt(state.time,state.stall)));
 ordered.sort((a,b)=>a.id-b.id);
 let count=0;
 for(let b of ordered){
  let p=toCss(b);
  if(p.x<4||p.x>W-4||p.y<top||p.y>bot||count>=(state.target>=0?3:mobile?6:9))continue;
  if(state.target>=0&&state.target!==24&&state.target!==25){
   const sel=lastFrame.targets.find(x=>x.id===state.target);
   if(sel){const q=toCss(sel);if(Math.hypot(p.x-q.x,p.y-q.y)<q.r*1.52)continue}
  }
  const r=clamp(p.r,4,(special()&&!mobile&&!short?101:58)*scaleUI),w=(p.name.length*(mobile?6.1:7.25)+35)*scaleUI,l=p.x<W*.5?-1:1;
  let elem=pins.get(b.id);
  const places=[[l,-1],[l,1],[-l,-1],[-l,1],[0,-1],[0,1],[l,-2],[l,2],[-l,-2],[-l,2],[l,0],[-l,0]];
  // Prefer blank sky when a close approach puts a label over a neighbouring planet.
  for(let trial=0;trial<places.length*(disks.length?2:1);trial++){
   const [dx,dy]=places[trial%places.length];
   let x=p.x+dx*(w*.5+r+12*scaleUI),y=p.y+dy*(r+23*scaleUI);
   let box={left:x-w/2-3,right:x+w/2+3,top:y-16*scaleUI,bottom:y+16*scaleUI};
   if(box.left<3||box.right>W-3||box.top<top||box.bottom>bot||occupied.some(t=>box.left<t.right&&box.right>t.left&&box.top<t.bottom&&box.bottom>t.top))continue;
   if(trial<places.length&&disks.some(o=>Math.hypot(o.x-clamp(o.x,box.left,box.right),o.y-clamp(o.y,box.top,box.bottom))<o.r*1.22))continue;
   elem.hidden=false;elem.textContent=p.name;elem.style.left=x+'px';elem.style.top=y+'px';
   const mid=x-dx*(w*.5-10*scaleUI);
   const ax=p.x,ay=p.y;
   paths.get(b.id).setAttribute('d','M'+ax+' '+ay+' L'+mid+' '+y+' H'+x+' M'+(ax-1.6)+' '+ay+'a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0');
   occupied.push(box);count++;break;
  }
 }
}

// The scene and UI use independent pixel densities. TV browsers often expose
// a 1080p viewport, so explicit 4K remains available irrespective of their DPR.
const inGlass=location.protocol==='glass-doc:'||!!window.GlassStudio;
const params=new URLSearchParams(location.search);
const television=/SMART-TV|SmartTV|HbbTV|NetCast|Web0S|Tizen|GoogleTV|Android TV|AFT[A-Z]|BRAVIA|CrKey/i.test(navigator.userAgent);
const portable=!television&&(/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||coarse&&Math.min(screen.width,screen.height)<960);
const compact=portable||television||Number(navigator.deviceMemory)<=2;
const governor=Clarity.governor(compact),titles={auto:'Auto',hd:'HD','4k':'4K','8k':'8K'};
let tv=params.has('tv')?params.get('tv')==='1':television;
let preset=Object.hasOwnProperty.call(titles,params.get('display'))?params.get('display'):'auto';
let ceiling=compact?Clarity.UHD:Clarity.EIGHT,inFlight,orbitPad=false,sleepTimer,asleep=false,scaleUI=1,initialPreview=false;
let job=null,sequence=0,photoURL='',photoFile=null;
function outputPlan(moving=false,gesture=false){
 return Clarity.plan({W:Math.max(1,stage.clientWidth),H:Math.max(1,stage.clientHeight),dpr:devicePixelRatio||1,mode:preset,tv,portable,compact,
  ceiling,budget:governor.pixels,moving,gesture,locked:!$('adapt').checked,detail:$('detail').value})
}
function readDisplay(){
 const dims=outputPlan(),w=dims.target.w,h=dims.target.h;
 $('resolutionName').textContent=titles[preset];
 for(const btn of $('presets').children)btn.setAttribute('aria-pressed',String(btn.dataset.size===preset));
 const smaller=lastFrame&&(lastFrame.w!==w||lastFrame.h!==h);
 $('renderSize').textContent=lastFrame?lastFrame.w+' × '+lastFrame.h:'Preparing…';
 $('renderState').textContent=!lastFrame?'Rendering':smaller&&(playing||isMoving()||settle)?(lastFrame.gpu?'In motion · GPU':'In motion'):smaller?'Refining':lastFrame.gpu?'Scene pixels · GPU':'Scene pixels';
 const tip=dims.limited?'Live view is limited to '+w+' × '+h+' on this device. You can still save an 8K image.':
  (preset==='auto'&&!tv?'Matches this screen up to ':'Target ')+w+' × '+h+'. '+($('adapt').checked?'Moving scenes adapt to performance and sharpen on pause.':'Full detail during playback may slow this device.');
 if($('displayNote').textContent!==tip)$('displayNote').textContent=tip;
}
function layoutTV(){
 const W=stage.clientWidth,H=stage.clientHeight;
 // Zoom the controls, never the simulation. Screen-space markers use their own scale.
 const roomy=W>=1080&&H>=640;
 const z=roomy?Math.max(1,Math.min(W/(tv?1420:1740),H/(tv?795:978),5.4)):1;
 scaleUI=CSS.supports('zoom','1.1')?z:1;
 document.documentElement.style.setProperty('--displayScale',String(scaleUI));
 document.documentElement.classList.toggle('cinema',tv);
 document.documentElement.classList.toggle('largeGlass',roomy);
 $('tv').checked=tv;$('aim').hidden=!tv;$('aim').setAttribute('aria-pressed',String(orbitPad));$('tvHint').hidden=!tv;
 $('gestures').textContent=tv?'Arrows to move':state.mode==='surface'||state.mode==='fly'?'Drag to look around':'Drag to orbit';
 $('zoomHint').textContent=tv?'OK to select':coarse?'Pinch to zoom':'Scroll to zoom';
 readDisplay();drawLabels()
}
function lightUp(){
 clearTimeout(sleepTimer);
 if(asleep){asleep=false;stage.classList.remove('sleep')}
 if(!tv||hideUI)return;
 sleepTimer=setTimeout(()=>{
  if(!tv||hideUI||shown||orbitPad||$('guide').open||$('science').open||!playing&&!isMoving())return;
  asleep=true;stage.classList.add('sleep')
 },6600);
}
function focusItem(el){
 if(!el)return;
 el.focus({preventScroll:true});
 if(el.closest('.floating,dialog'))el.scrollIntoView({block:'nearest',inline:'nearest'})
}
function remoteFocus(){
 if(!tv)return;
 if(shown==='display')focusItem($('presets').querySelector('[aria-pressed=true]'));
 else if(shown==='speed')focusItem($('speedPanel').querySelector('[aria-pressed=true]'));
 else if(shown)focusItem($(actions.get(shown)).querySelector('[data-close]'));
}
function toggleOrbit(on){
 orbitPad=on;$('aim').setAttribute('aria-pressed',String(on));
 if(on){focusItem(canvas);toast('Use the arrows to orbit. Press OK to finish.',3800)}
 else if(tv)focusItem($('aim'));
 lightUp()
}
function remote(e){
 const k=e.key,ok=k==='Enter'||k==='Select'||e.keyCode===23,back=['Escape','Backspace','GoBack','BrowserBack'].includes(k)||[461,10009].includes(e.keyCode);
 const dirs={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
 if(!tv||e.ctrlKey||e.altKey||e.metaKey)return false;
 const sleeping=asleep;lightUp();
 if(sleeping&&(ok||back||dirs[k])){focusItem($('play'));return true}
 if(hideUI&&(ok||back||dirs[k])){controls(true);focusItem($('play'));return true}
 const dialog=document.querySelector('dialog[open]');
 if(orbitPad&&!dialog){
  if(ok||back){toggleOrbit(false);return true}
  if(dirs[k]){const [x,y]=dirs[k];rotate(-x*.04,-y*.04);return true}
 }
 const root=dialog||(shown&&$(actions.get(shown)))||$('ui');
 const el=document.activeElement;
 if(back){
  if(dialog){dialog.close();return true}
  if(shown){const owner=$(shown);popup();focusItem(owner);return true}
  if(state.inspect>=0||state.target>=0||state.focus>=0){
   if(special())lookAt(-1);else if(future())visitObject(-1);else focusOn(-1);
   focusItem($('play'));return true
  }
  return false
 }
 if(!dialog&&['MediaPlay','MediaPlayPause','MediaPause','MediaStop'].includes(k)){
  play(k==='MediaPlay'||k==='MediaPlayPause'&&!playing);return true
 }
 if(ok){
  if(el?.matches('select'))return false;
  if(!root.contains(el)){if(shown)remoteFocus();else focusItem(dialog?.querySelector('button')||$('play'));return true}
  if(el.matches('button,a,input[type=checkbox],summary')){
   el.click();
   if(!shown&&!document.querySelector('dialog[open]')&&!hideUI&&!orbitPad&&!el.getClientRects().length)focusItem($('play'));
   return true
  }
  if(el===$('time')){play(!playing);return true}
 }
 if(!dirs[k])return false;
 const [x,y]=dirs[k];
 if(el?.matches('input[type=range]')&&x){
  const step=el===$('time')?100:Number(el.step)||1;
  el.value=+el.value+x*step;el.dispatchEvent(new Event('input',{bubbles:true}));return true
 }
 if(el?.matches('select')&&x){el.selectedIndex=clamp(el.selectedIndex+x,0,el.options.length-1);el.dispatchEvent(new Event('change'));return true}
 const box=n=>{
  const b=n.getBoundingClientRect();
  return {el:n,x:b.left+b.width/2,y:b.top+b.height/2,w:b.width,h:b.height}
 };
 const choices=Array.from(root.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],summary'))
  .filter(n=>!n.closest('[hidden],[inert]')&&getComputedStyle(n).visibility!=='hidden').map(box).filter(b=>b.w&&b.h);
 if(!root.contains(el)||!el.getClientRects().length){focusItem(root===$('ui')?$('play'):choices[0]?.el);return true}
 const adjacent=Clarity.candidate(box(el),choices.filter(b=>b.el!==el),x,y);
 if(adjacent)focusItem(adjacent.el);
 else if(root!==$('ui')&&y)root.scrollTop+=root.clientHeight*y*.57;
 return true
}
function reviewInGlass(url,title,release=false){
 const sheet=document.createElement('dialog'),caption=document.createElement('div'),img=new Image(),done=document.createElement('button'),hint=document.createElement('p');
 sheet.className='reviewStill';
 sheet.setAttribute('aria-label',title);
 caption.textContent=title;done.textContent='Done';done.onclick=()=>sheet.close();
 caption.append(done);img.alt=title;img.src=url;
 hint.textContent='Touch and hold the image for any save or share options offered by this device.';
 sheet.append(caption,img,hint);stage.append(sheet);
 sheet.onclose=()=>{img.removeAttribute('src');if(release)URL.revokeObjectURL(url);sheet.remove()};
 sheet.showModal()
}
function photoMessage(d){
 if(!job||job.id!==d.photo)return;
 if(d.progress!=null){$('jobState').textContent=job.stop?'Cancelling…':job.tier.toUpperCase()+' · '+d.progress+'%';return}
 const queued=job;job=null;
 $('stillJob').hidden=true;$('stillActions').hidden=false;
 if(queued.stop)toast('Capture cancelled');
 else if(!d.blob)toast('The picture could not be saved. Try a smaller size.',3500);
 else{
  if(photoURL)URL.revokeObjectURL(photoURL);
  photoURL=URL.createObjectURL(d.blob);
  $('savePhoto').href=photoURL;$('savePhoto').download=queued.name;
  $('savePhoto').textContent=(inGlass?'View ':'Download ')+queued.tier.toUpperCase()+' PNG';
  if(inGlass)$('savePhoto').onclick=e=>{e.preventDefault();reviewInGlass(photoURL,queued.tier.toUpperCase()+' picture')};
  $('resultLinks').hidden=false;
  if(typeof File==='function'){
   photoFile=new File([d.blob],queued.name,{type:'image/png'});
   try{$('sharePhoto').hidden=!navigator.canShare?.({files:[photoFile]})}catch{$('sharePhoto').hidden=true}
  }
  if(shown!=='display')toast('Your picture is ready in Display.',4400);
  else if(tv)focusItem($('savePhoto'));
 }
 previous=performance.now();change()
}
function saveStill(tier){
 if(job||!loaded||!lastFrame){toast('Wait for the current frame to finish.');return}
 manual();play(false);pulser.silence();
 const options={...state,compact,split:comparing()?splitLayout():null};
 const id=++sequence;
 job={id,stop:false,tier,name:'Incursion-'+(special()?state.scale:state.mode)+'-'+tier.toUpperCase()+'.png'};
 $('resultLinks').hidden=true;$('stillActions').hidden=true;
 $('stillJob').hidden=false;$('jobState').textContent='Preparing '+tier.toUpperCase()+'…';
 if(tv)focusItem($('abortPhoto'));
 if(worker)worker.postMessage({photo:id,tier,state:options});
 else Photo.render(direct,options,tier,progress=>photoMessage({photo:id,progress}),()=>job?.id!==id||job.stop)
  .then(blob=>photoMessage({photo:id,blob}),e=>photoMessage({photo:id,problem:String(e)}))
}
function setupDisplay(){
 for(const btn of $('presets').children)btn.onclick=()=>{
  preset=btn.dataset.size;readDisplay();change()
 };
 $('openDisplay').onclick=()=>{popup('display');if(!tv)focusItem($('presets').querySelector('[aria-pressed=true]'))};
 $('adapt').onchange=()=>{readDisplay();change()};
 $('tv').onchange=()=>{tv=$('tv').checked;orbitPad=false;layoutTV();lightUp();change()};
 $('aim').onclick=()=>toggleOrbit(!orbitPad);
 $('photo4').onclick=()=>saveStill('4k');
 $('photo8').onclick=()=>saveStill('8k');
 $('abortPhoto').onclick=()=>{if(job){job.stop=true;$('jobState').textContent='Cancelling…';worker?.postMessage({abort:true})}};
 $('sharePhoto').onclick=async()=>{try{await navigator.share({files:[photoFile]})}catch(e){if(e.name!=='AbortError')toast('Try the download link instead.')}};
 document.addEventListener('pointerdown',e=>{if(orbitPad&&!$('aim').contains(e.target))toggleOrbit(false);lightUp()},{passive:true});
 document.addEventListener('pointermove',()=>{if(tv)lightUp()},{passive:true});
 window.addEventListener('resize',layoutTV);
 document.addEventListener('fullscreenchange',layoutTV);
 window.addEventListener('pagehide',e=>{if(!e.persisted&&photoURL)URL.revokeObjectURL(photoURL)});
 layoutTV();lightUp();
}
function resizeBitmap(w,h){
 if(canvas.width!==w||canvas.height!==h){canvas.width=1;canvas.height=h;canvas.width=w}
 if(ctx.isContextLost?.())throw new Error('Canvas size unavailable')
}
function retrySmaller(){
 if(!inFlight||Math.max(inFlight.w,inFlight.h)<=1920||ceiling<=Clarity.HD)return false;
 ceiling=inFlight.w*inFlight.h>Clarity.UHD?Clarity.UHD:Clarity.HD;
 pulser.retry(inFlightCue);inFlight=null;busy=false;inFlightCue=null;
 $('adapt').checked=true;readDisplay();toast('Reduced resolution to fit this browser.',3600);change();return true
}

function listen(){
 setupAtlas();wireRealms();
 phases.forEach(([name,t],i)=>{
  let btn=document.createElement('button'),marker=document.createElement('i');
  btn.style.left=marker.style.left=t*100+'%';
  btn.setAttribute('aria-label',name);
  if(i===1)btn.innerHTML='<span><span class="extra">First </span><span class="short">contact</span></span>';
  else if(i===3)btn.innerHTML='<span>Tidal tails</span>';
  else btn.textContent=name;
  btn.dataset.label=btn.innerHTML;
  btn.onclick=()=>{playing=false;setTime(special()?scenario().phases[i][1]:future()?Atlas.stages[i][1]:t);pulser.queue(state,0,true);if(state.mode==="wide"&&state.pair)recenter()};
  $('chapters').append(btn);$('stops').append(marker);
 });
 for(let k of [.25,.5,1,2,4]){
  let b=document.createElement('button');b.dataset.rate=k;b.textContent=k+'×';b.onclick=()=>{rate=k;updateUI();popup();$('speed').focus()};$('speedPanel').append(b)
 }
 const textures=['ion','ember','ion','ocean','gas','magma','basalt','ice','basalt','desert','basalt','gas','magma','ice','ocean'];
 for(let [heading,ids] of [['Three galaxies',[0,1,2]],['Caelum',[3,6,8,13]],['Vesper',[4,5,9,10]],['Lyra',[7,11,12,14]]]){
  let h=document.createElement('h3');h.textContent=heading;$('list').append(h);
  for(let i of ids){
   let b=document.createElement('button');b.dataset.id=i;
   let a=document.createElement('span'),z=document.createElement('span'),sm=document.createElement('small');
   a.className='thumb'+(i<3?' gal':'');a.style.backgroundImage='url("art/'+textures[i]+'.webp")';
   if(i===2||i===11)a.style.filter='hue-rotate('+(i===2?42:202)+'deg)';
   z.textContent=names[i];sm.textContent=meta[i][0];z.append(sm);b.append(a,z);b.onclick=()=>focusOn(i);$('list').append(b)
  }
 }
 viewButtons.forEach(el=>el.onclick=()=>setMode(el.dataset.mode));
 $('play').onclick=()=>{if(state.time>=1&&state.mode==='wide'){setTime(0);recenter()}play(!playing)};
 $('rewind').onclick=()=>{setTime(0);if(state.mode==='wide')recenter();play(true)};
 $('pair').onclick=()=>{state.pair=true;state.compare=false;holdAtTails=false;recenter();updateUI()};
 $('trio').onclick=()=>{state.pair=false;state.compare=false;holdAtTails=false;recenter();updateUI()};
 $('compare').onclick=()=>{state.pair=state.compare=state.tides=true;recenter();updateUI()};
 $('trackStars').onclick=()=>{state.trails=!state.trails;updateUI();change()};
 $('forces').onclick=()=>{state.arrows=!state.arrows;updateUI();change()};
 $('time').oninput=()=>{playing=false;setTime(+$('time').value/10000,true)};
 $('time').onchange=()=>{settle=0;change()};
 $('plus').onclick=()=>zoom(1.22);$('minus').onclick=()=>zoom(1/1.22);
 $('pairReset').onclick=$('reset').onclick=()=>{manual();recenter();if(!comparing())toast('View centered',1250)};
 $('leave').onclick=()=>focusOn(-1);
 $('hide').onclick=()=>controls(false);$('show').onclick=()=>controls(true);
 $('about').onclick=()=>{popup();$('guide').showModal();$('guide').scrollTop=0};
 $('guideClose').onclick=()=>$('guide').close();
 $('guide').addEventListener('close',()=>{previous=performance.now();request()});
 $('guide').onclick=e=>{const b=$('guide').getBoundingClientRect();if(e.target===$('guide')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))$('guide').close()};
 for(const id of ['worlds','rocks','arrows','trails']){
  $(id).onchange=()=>{
   state[id]=$(id).checked;
   if(id==='worlds'&&!state.worlds&&state.focus>=3)focusOn(-1);
   if(id==='arrows'&&state.arrows)toast(state.mode==='wide'?'Large arrows show core attraction. Small arrows show tidal pull.':'Arrows show each star’s extra pull relative to its core.',3100);
   updateUI();change()
  }
 }
 if(inGlass)$('snap').lastChild.textContent='Preview this picture';
 $('labels').onchange=drawLabels;
 $('gravity').onclick=()=>{
  state.tides=!state.tides;updateUI();change();
  toast(state.tides?'Tidal pull on · Both disks can stretch and shed stars.':'Tidal pull off · The same core paths with isolated disks.',2700)
 };
 $('detail').onchange=()=>change();
 $('snap').onclick=()=>{popup();if(!lastFrame){toast('Waiting for the first frame');return}canvas.toBlob(blob=>{
   if(!blob){toast('This browser could not save the view.');return}
   const url=URL.createObjectURL(blob);if(inGlass){reviewInGlass(url,'Current view',true);return}const a=document.createElement('a');a.href=url;a.download='Incursion-'+(special()?state.scale:state.mode)+'-'+Math.round(state.time*100)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
  },'image/png')};
 $('full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(stage.requestFullscreen&&document.fullscreenEnabled)await stage.requestFullscreen();
   else if(stage.webkitRequestFullscreen)stage.webkitRequestFullscreen();
   else controls(false)
  }catch{controls(false)}
 };
 document.addEventListener('fullscreenchange',()=>{let on=!!document.fullscreenElement;$('full').innerHTML=icon(on?'shrink':'full');$('full').title=on?'Exit full screen':'Full screen';$('full').setAttribute('aria-label',$('full').title);change()});
 if(inGlass||!document.fullscreenEnabled&&!stage.webkitRequestFullscreen)$('full').hidden=true;
 document.addEventListener('keydown',e=>{
  if(remote(e)){e.preventDefault();return}
  if(e.ctrlKey||e.altKey||e.metaKey||$('guide').open||$('science').open)return;
  if(e.key==='Escape'){
   if(shown)popup();else if(hideUI)controls(true);else if(special()&&state.inspect>=0)lookAt(-1);else if(future()&&state.target>=0)visitObject(-1);else if(state.focus>=0)focusOn(-1);return
  }
  if(e.target.matches('input,select')||e.key===' '&&e.target.matches('button'))return;
  switch(e.key.toLowerCase()){
   case ' ':play(!playing);break;
   case 'r':manual();recenter();break;case 'h':controls(hideUI);break;
   case 'arrowleft':rotate(.047,0);break;case 'arrowright':rotate(-.047,0);break;
   case 'arrowup':rotate(0,.046);break;case 'arrowdown':rotate(0,-.046);break;
   case '+':case '=':zoom(1.17);break;case '-':zoom(1/1.17);break;
   default:return
  }e.preventDefault();
 });
 document.addEventListener('visibilitychange',()=>{previous=performance.now();if(!document.hidden)change()});
 window.addEventListener('resize',()=>change(true));
}
function toCss(t){return {...t,x:t.x*stage.clientWidth/lastFrame.w,y:t.y*stage.clientHeight/lastFrame.h,r:t.r*stage.clientWidth/lastFrame.w}}
function hit(x,y){
 if(!lastFrame)return null;
 if(state.mode==='surface'&&y>stage.clientHeight*.695)return null;
 let near=null,score=Infinity;
 for(let b of lastFrame.targets){
  if(special()?!scenario().ids.includes(b.id):b.id>=30||(b.id>=15)!==future()||future()&&b.id===state.target||state.trackPath&&b.id!==15)continue;
  let p=toCss(b),dist=Math.hypot(x-p.x,y-p.y);
  if(dist<=p.r)return p;
  if(dist<max(p.r,coarse?21:12)&&dist<score){near=p;score=dist}
 }
 return near;
}
const tags=names.map((name,id)=>{
 const b=document.createElement('button');b.hidden=true;b.textContent=name;b.onclick=()=>focusOn(id);$('names').append(b);return b
});
function drawLabels(){
 tags.forEach(el=>el.hidden=true);haloScale();drawAtlasLabels();if(future()||special())return;
 if(!lastFrame||!$('labels').checked||hideUI)return;
 let busyBoxes=[],targets=[...lastFrame.targets].sort((a,b)=>a.id-b.id);
 const W=stage.clientWidth,H=stage.clientHeight;
 for(let b of targets){
  if(b.control||b.id>=15)continue;
  let p=toCss(b),x=clamp(p.x,54*scaleUI,W-54*scaleUI),y=p.y-(p.galaxy?24*scaleUI:min(p.r,104*scaleUI))-21*scaleUI;
  if(p.x<0||p.x>W||y<(W<761?125:86)*scaleUI||y>H-(W<761?200:160)*scaleUI||busyBoxes.some(b=>abs(x-b.x)<112*scaleUI&&abs(y-b.y)<34*scaleUI))continue;
  if(state.mode==='surface'&&p.y>.69*H)continue;
  let el=tags[p.id];el.style.left=x+'px';el.style.top=y+'px';el.hidden=false;busyBoxes.push({x,y});
 }
}
function input(){
 const fingers=new Map();let start=null,dragged=false,span=0;
 function separation(){let [a,b]=Array.from(fingers.values());return b?Math.hypot(a.x-b.x,a.y-b.y):0}
 canvas.onpointerdown=e=>{
  if(e.button>0)return;
  canvas.setPointerCapture(e.pointerId);let pt={x:e.clientX,y:e.clientY};
  fingers.set(e.pointerId,pt);if(fingers.size===1){start=pt;dragged=false}else{dragged=true;span=separation()}
  $('hover').hidden=true;canvas.classList.add('grabbing')
 };
 canvas.onpointermove=e=>{
  const x=e.clientX,y=e.clientY;
  if(!fingers.size){
   if(e.pointerType!=='mouse'||hideUI||shown)return;
   const target=hit(x,y);canvas.classList.toggle('target',!!target);$('hover').hidden=!target;
   if(target){$('hover').textContent=target.name||names[target.id];$('hover').style.left=min(stage.clientWidth-102,x+16)+'px';$('hover').style.top=max(5,y-41)+'px'}
   return
  }
  const prev=fingers.get(e.pointerId);if(!prev)return;
  fingers.set(e.pointerId,{x,y});
  if(fingers.size>=2){
   const dist=separation();if(span>0&&dist>0)zoom(dist/span);span=dist;return
  }
  if(Math.hypot(x-start.x,y-start.y)>4)dragged=true;
  if(dragged){let edge=min(stage.clientWidth,stage.clientHeight);rotate((x-prev.x)/edge,(y-prev.y)/edge)}
 };
 canvas.onpointerleave=()=>$('hover').hidden=true;
 canvas.onpointerup=e=>{
  if(!dragged&&fingers.size===1){
   if(hideUI)controls(true);
   else{let pick=hit(e.clientX,e.clientY);if(pick)focusOn(pick.id)}
  }
  fingers.delete(e.pointerId);if(fingers.size===0){canvas.classList.remove('grabbing','target');settle=performance.now()+95;request()}
 };
 canvas.onpointercancel=e=>{dragged=true;fingers.delete(e.pointerId);canvas.classList.remove('grabbing','target');change()};
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(exp(-clamp(e.deltaY*(e.deltaMode===1?14:1),-185,185)*.0017))},{passive:false});
}
let initial=true;
let inFlightCue=null;
function displayed(data){
 const {w,h,bitmap,targets,cost,ratios}=data;
 if(ratios){$('blueStat').textContent=ratios[0]+'%';$('goldStat').textContent=ratios[1]+'%'}
 if(ratios&&ratios.length===4)for(const [i,name] of ['blueOn','goldOn','blueOff','goldOff'].entries())$(name).textContent=ratios[i]+'%';
 if(bitmap){
  try{resizeBitmap(w,h);ctx.drawImage(bitmap,0,0)}
  catch(e){if(!retrySmaller())fail(e);return}
  finally{bitmap.close()}
 }
 pulser.display(inFlightCue);inFlightCue=null;
 lastFrame={w,h,targets,gpu:data.gpu};busy=false;canvas.classList.add("ready");
 if(inFlight?.adapt&&!inFlight.gesture)governor.sample(cost,w*h);
 inFlight=null;
 if(shown==='display')readDisplay();
 if(asleep&&!playing&&!isMoving())lightUp();
 $('loading').hidden=true;drawLabels();
 if(initial){initial=false;previous=performance.now();if(initialPreview){initialPreview=false;settle=previous+180}}
 if(dirty||playing||settle||isMoving()||novaHold>0)request();
}
function frame(now){
 anim=0;if(job||!loaded||document.hidden||failed||$('guide').open||$('science').open)return;
 const dt=initial?0:clamp((now-previous)*.001,0,future()?.73:.3);
 transit(dt);
 if(novaHold>0&&future()&&!playing&&!pulser.waiting()){
  const prior=state.time;
  novaHold=max(0,novaHold-dt);
  state.time=Atlas.when(mix(7.998,8.061,1-novaHold/1.9));
  state.time=pulser.bound(state,prior);
  pulser.queue(state,prior);dirty=true;updateUI();
 }
 if(playing&&!initial&&!pulser.waiting()){
  const prior=state.time,slow=1-.58*gauss(state.time,.55,.034);
  if(special()){
   const ease=1-.59*max(...scenario().events.map(u=>gauss(state.time,u,.028)),0);
   state.time=min(1,state.time+rate*dt*ease/scenario().length);
  }else if(future()){
   const leap=state.time+rate*dt/70;
   state.time=state.target===17&&state.time<Atlas.when(8.096)&&leap>=Atlas.when(8)?min(Atlas.when(8.096),max(state.time,Atlas.when(8))+rate*dt*.00074):min(1,leap);
  }else state.time=min(1,state.time+rate*dt*slow/82);
  state.time=pulser.bound(state,prior,rate);
  pulser.queue(state,prior,false,rate);
  if(holdAtTails&&state.time>=.76){state.time=.76;holdAtTails=false;playing=false}
  if(state.focus===6&&state.time>=.551)state.focus=5;
  if(state.time===1)playing=false;
  updateUI();dirty=true
 }
 previous=now;
 if(settle&&now>=settle){settle=0;dirty=true}
 if(!busy&&dirty){
  busy=true;dirty=false;
  const moving=playing||settle>now||isMoving()||novaHold>0;
  let gesture=settle>now,plan=outputPlan(moving,gesture);
  if(initial&&!moving&&plan.w*plan.h>1800000){
   gesture=true;initialPreview=true;plan=outputPlan(true,true)
  }
  const {w,h,quality:q}=plan;inFlight={...plan,gesture};
  if(!stage.clientWidth||!stage.clientHeight){busy=false;return}
  if(guided)Object.assign(state,encounterView(state.time));
  const opts={...state,quality:q,compact,live:moving,split:comparing()?splitLayout():null};
  inFlightCue=pulser.take();
  if(worker)worker.postMessage({state:opts,w,h});
  else{
   try{
    resizeBitmap(w,h);
    const start=performance.now(),{targets,ratios}=direct.draw(ctx,opts);
    displayed({w,h,targets,ratios,gpu:direct.gpu,cost:performance.now()-start})
   }catch(e){if(!retrySmaller())fail(e)}
  }
 }
 if((playing||settle||isMoving()||novaHold>0)&&(!busy||worker))request()
}
function fail(error){
 pulser.silence();
 console.warn('Renderer unavailable',String(error));failed=true;busy=false;playing=false;
 $('loading').hidden=true;$('failure').hidden=false;$('ui').hidden=true;
 canvas.hidden=true;$('retry').onclick=()=>location.reload()
}
async function local(){
 if(job)photoMessage({photo:job.id,problem:'Renderer reset'});
 if(worker){worker.onmessage=worker.onerror=null;worker.terminate();worker=null}
 pulser.retry(inFlightCue);inFlightCue=null;inFlight=null;busy=false;loaded=false;
 try{
  const maps={};
  await Promise.all(assets.map(async n=>{
   let img=new Image();img.src='art/'+n+'.webp';await img.decode();maps[n]=img;
  }));
  direct=makeScene(maps);loaded=true;change()
 }catch(e){fail(e)}
}
function setup(){
 $('glassStart')?.remove();
 listen();input();updateUI();
 for(const id of ['guide','science'])stage.append($(id));
 function visit(){
  const loc=location.hash.slice(1)||new URLSearchParams(location.search).get('view')||
   (typeof window.GlassStudio?.impactHaptics==='function'?'haptics':'planets');
  if(loc==='haptics'||loc==='glass'){
   enterRealm('planets');
   if(loc==='haptics'){
    const anchor=$('openDisplay');
    for(const id of ['feelLabel','feelNote','strengthRow','previewRow','pulseMeter']){
     const el=id==='feelLabel'?$(id).parentElement:$(id);
     $('settings').insertBefore(el,$('glassGuide')||anchor)
    }
   }
   if(shown!=='layers')popup('layers');$('settings').scrollTop=0;return
  }
  if(loc==='blackhole'){enterRealm('jets');pickShot(1);setTime(.319);return}
  if(loc==='binary'){mergerView();return}
  if(loc==='lensing'){enterRealm('darkmatter');pickShot(1);return}
  if(['planets','jets','universes','galaxies','darkmatter'].includes(loc)){enterRealm(loc);return}
  if(['future','voyage','remnant','holes','supernova','observations','homeward','wayfarer','nebula','halo'].includes(loc)){
   state.time=.388;setMode('future');setTime(.388);
   if(loc==='observations'&&!$('science').open)showRecord();
   if(loc==='homeward'||loc==='wayfarer'){
    setTime(Atlas.when(loc==='homeward'?900:1600));visitObject(loc==='homeward'?23:22);
    state.trackPath=true;state.blend=travel=1;updateUI();change();
   }
   if(loc==='nebula'||loc==='halo')visitObject(loc==='nebula'?19:24);
   if(loc==='voyage')stopAt(0);
   if(loc==='remnant'){setTime(1);visitObject(25)}
   if(loc==='holes')visitObject(15);
   if(loc==='supernova'){setTime(Atlas.when(8.046));visitObject(17)}
   return
  }
  if(!['tides','tearing','compare','surface','impact','orbit',''].includes(loc))return;
  if(future()||special())setMode('orbit');
  state.tides=true;state.pair=true;state.arrows=loc==='tearing';state.trails=true;
  state.compare=loc==='compare'||loc==='tearing';
  const study=state.compare||loc==='tides';
  if(!lastFrame&&study)stage.style.backgroundImage='url(art/tails.webp)';
  if(!lastFrame&&loc==='surface')stage.style.backgroundImage='url(art/summit.webp)';
  holdAtTails=loc==='tearing'&&!reduced;
  playing=false;state.time=holdAtTails?.015:study?.76:loc==='impact'?.548:.28;
  rate=state.compare?4:1;
  setMode(study?'wide':loc==='surface'?'surface':loc==='impact'?'fly':'orbit');
  play(holdAtTails);
 }
 visit();
 setupDisplay();
 if(tv&&!shown&&!document.querySelector('dialog[open]'))focusItem($('play'));
 if(window.webkit?.messageHandlers?.incursionHaptics&&shown!=='layers')popup('layers');
 window.addEventListener('hashchange',visit);
 if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
  try{
   worker=new Worker('worker.js?v=8b1d32bcf9ff');
   const session=worker;
   // Some embedded browsers expose Worker but never start a local blob worker.
   const startup=setTimeout(()=>{if(!loaded&&worker===session)local()},9500);
   worker.onmessage=({data})=>{
    if(worker!==session)return;
    if(data.ready||data.error)clearTimeout(startup);
    if(data.photo){photoMessage(data);return}
    if(data.error){if(retrySmaller())return;console.warn('Using main-thread renderer',data.error);local();return}
    if(data.ready){loaded=true;change();return}
    displayed(data)
   };
   worker.onerror=()=>{clearTimeout(startup);if(worker===session)local()};worker.postMessage({init:true})
  }catch{local()}
 }else local();
}
window.addEventListener('pagehide',e=>{if(!e.persisted&&worker)worker.terminate()});
setup();
})();
