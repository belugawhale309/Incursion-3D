// Internal units. Center trajectories are solved once, so the same instant can be revisited in either direction.
'use strict';
const Realms=(()=>{
 const origin=[0,0,0],copy=a=>a.map(b=>({...b,pos:b.pos.slice(),vel:b.vel.slice()}));
 const scenarios={
  planets:{title:'Three worlds',start:.365,phases:[['Approach',0],['Tidal rise',.31],['First impact',.42],['Second impact',.66],['Aftermath',1]],shots:['Orbit','Ocean skim','Flyby','Debris'],events:[.42,.66],length:42,ids:[30,31,32,33,34]},
  universes:{title:'Bubble universes',start:.385,phases:[['Approach',0],['Overlap',.376],['Shock front',.528],['Mixing',.71],['Aftermath',1]],shots:['Orbit','Boundary','Flyby','Deep field'],events:[.376,.528,.71],length:52,ids:[40,41,42,43,44]},
  jets:{title:'Black holes',start:.49,phases:[['Infall',0],['Disruption',.19],['Twin jets',.43],['Star birth',.73],['Host galaxy',1]],shots:['Orbit','Accretion','Flyby','Nursery'],events:[.19,.43,.73],length:46,ids:[50,51,52,53,54]},
  // Dark matter passes through itself, so this scene has no impact and no haptic event.
  darkmatter:{title:'Dark matter halo',start:.42,phases:[['Infall',0],['Close pass',.21],['Tidal stream',.42],['Splashback',.62],['Falling back',1]],shots:['Whole halo','Lensing arcs','Flyby','Stream'],events:[],length:58,ids:[60,61,62,63,64,65,66,67,68,69,70,71,72,73,74]}
 };
 function accelerate(a,g=1,soft=.02){
  a.forEach(b=>b.force=[0,0,0]);
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
   const A=a[i],B=a[j],delta=sub(B.pos,A.pos),F=mul(delta,g*A.mass*B.mass/(dot(delta,delta)+soft**2)**1.5);
   A.force=add(A.force,F);B.force=sub(B.force,F)
  }
 }
 const weighted=(a,key)=>mul(a.reduce((sum,b)=>add(sum,mul(b[key],b.mass)),origin),1/a.reduce((s,b)=>s+b.mass,0));
 function integrate(){
  let a=[
   {id:30,mass:1,r:2.18,pos:[0,0,0],vel:[0,0,0]},
   {id:31,mass:.39,r:1.52,pos:[-11,3.92,.7],vel:[.84,-.18,.105]},
   {id:32,mass:.27,r:1.38,pos:[13.8,-3.5,-.33],vel:[-.91,.04,.118]}
  ];
  const center=weighted(a,'pos'),drift=weighted(a,'vel');
  a.forEach(b=>{b.pos=sub(b.pos,center);b.vel=sub(b.vel,drift)});
  const dt=.01,history=[],impacts=[];
  accelerate(a);
  for(let k=0;k<=3200;k++){
   history.push(copy(a));
   if(a.length===1)break;
   for(const body of a){
    body.vel=add(body.vel,mul(body.force,.5*dt/body.mass));
    body.pos=add(body.pos,mul(body.vel,dt));
   }
   accelerate(a);
   for(const body of a)body.vel=add(body.vel,mul(body.force,.5*dt/body.mass));
   let A=a[0];
   for(let j=1;j<a.length;j++){
    const B=a[j],dir=unit(sub(B.pos,A.pos));
    if(len(sub(A.pos,B.pos))>A.r+B.r)continue;
    const next={id:30,mass:A.mass+B.mass,r:Math.cbrt(A.r**3+B.r**3),pos:weighted([A,B],'pos'),vel:weighted([A,B],'vel')};
    impacts.push({at:k+1,t:impacts.length?.66:.42,a:A,b:B,dir,next:{...next},point:add(A.pos,mul(dir,A.r))});
    a[0]=next;a.splice(j,1);accelerate(a);break
   }
  }
  return {history,impacts}
 }
 const {history,impacts}=integrate();
 const item=(id,pos,r,name,col='#b6dbff',more={})=>({id,pos,r,name,col,...more});
 function planets(t){
  const [first,last]=impacts,k=t<.42?first.at*t/.42:t<.66?mix(first.at,last.at,(t-.42)/.24):last.at;
  const index=min(history.length-1,floor(k)),bodies=copy(history[index]),next=history[index+1];
  if(next&&next.length===bodies.length)for(let i=0;i<bodies.length;i++)bodies[i].pos=lerp(bodies[i].pos,next[i].pos,k-index);
  const primary=bodies[0],stage1=step(.421,.51,t),stage2=step(.66,.76,t);
  for(const imp of impacts){
   if(t<imp.t||t>=imp.t+.112)continue;
   const w=step(imp.t,imp.t+.112,t),shift=sub(primary.pos,imp.next.pos);
   primary.pos=lerp(add(imp.a.pos,shift),primary.pos,w);primary.r=mix(imp.a.r,primary.r,w);
   bodies.push({...imp.b,pos:lerp(add(imp.b.pos,shift),primary.pos,w),r:imp.b.r*(1-w)**.58,shred:w});
  }
  const list=[];
  for(const b of bodies){
   const ocean=b.id===30,ice=b.id===31;
   let pull=origin,tidal=0,axis=UP;
   for(const other of bodies){
    if(other===b)continue;
    const d=sub(other.pos,b.pos),R=max(len(d),b.r+other.r),n=unit(d),s=other.mass/b.mass*pow(b.r/R,3)*(1-(other.shred||0));
    if(s>tidal){axis=n;tidal=s}
    pull=add(pull,mul(n,other.mass/R**2))
   }
   const heat=ocean?clamp(.96*stage1+.37*stage2-step(.767,1,t)*1.12):b.shred||0;
   const tex=ice?'ice':ocean?(t<.505?'ocean':'magma'):'desert';
   list.push({...b,axis,tidal,force:pull,tex,heat,tilt:ice?-.39:ocean?.23:.57,spin:(ocean?1.04:2.5)+t*(ocean?3.4:4.5),
     stretch:clamp((ocean?1.65:1.08)*tidal,0,.23)+.17*(b.shred||0),wave:ocean?clamp(tidal*15)*(1-stage1):0,
     breakage:ocean?stage1:0,tint:[1,1,1],sun:[-14,21,14],atm:ice?[.36,.8,1]:tex==='ocean'?[.19,.57,1]:[1,.46,.13],
     name:ice?'Nival':ocean?(t<.42?'Thalassa':t<.66?'Hot remnant':'Ember'):'Cinder',col:ice?'#d1f6ff':ocean&&t<.42?'#87d5ff':'#ffbe87',solid:true})
  }
  const center=primary.pos;
  if(t>.43)list.push(item(33,add(center,[-3.92,1.17,-1]),.45,'Ejecta','#ffd594'));
  if(t>.819){
   const angle=(t-.9)*6-.12,R=5.1;
   list.push(item(34,add(center,[R*cos(angle),-1.27*cos(angle)+.73*sin(angle),R*sin(angle)]),.12+.38*step(.82,1,t),'Moonlet','#ede3d9',
     {tex:'basalt',solid:true,spin:t*6,tilt:.8,sun:[-14,21,14],tint:[1.5,1.5,1.5],atm:[.7,.6,.56]}))
  }
  const left=list.find(b=>b.id===31),right=list.find(b=>b.id===32);
  const focus=lerp(center,mul(add((left||primary).pos,(right||primary).pos),.5),.53*(1-stage2));
  return {list,focus,center,range:mix(38,15.8,step(0,.459,t))+2.2*stage2,primary,impacts}
 }
 // No empirical dynamics for colliding universes exist. Use soft, damped cluster analogues and an independently expanding shell.
 const domains=(()=>{
  const a=[
   {pos:[-10,2,.6],vel:[11,-1.1,-3],mass:1},
   {pos:[10,-1.4,-1],vel:[-10,.3,2],mass:1},
   {pos:[1,3,-12],vel:[-1,-4,10],mass:.63}
  ],paths=[],dt=.002;
  for(let k=0;k<=500;k++){
   accelerate(a,720,4.1);
   paths.push(copy(a));
   const drag=1-dt*(.08+6*step(.40,.73,k/500));
   for(const b of a){
    b.vel=mul(add(b.vel,mul(b.force,dt/b.mass)),drag);
    b.pos=add(b.pos,mul(b.vel,dt));
   }
  }
  return paths
 })();
 function universes(t){
  const n=t*500|0,list=[],gals=[],rand=rng(45213),merge=step(.59,.984,t),center=weighted(domains[n],'pos');
  for(let j=0;j<3;j++){
   let b=domains[n][j],pos=lerp(lerp(b.pos,domains[min(n+1,500)][j].pos,t*500-n),center,merge);
   const r=[6.56,6.12,4.64][j]*(.82+.35*t),col=['#83dfff','#ffbc7b','#d9acff'][j];
   const shell=item(40+j,pos,r,['Azure domain','Amber domain','Violet domain'][j],col,{force:b.force,fade:1-merge});
   list.push(shell);
   const pull=unit(sub(center,pos));
   for(let i=0;i<10;i++){
    const a=i*2.39996+j*1.4+t*(1.6+rand()),l=r*(i===0?.13:.33+.064*i),s=.5+rand()*.39;
    const offset=[l*cos(a),l*sin(a)*s,l*sin(a)*(1-s)*(j===1?-1:1)];
    const tide=gauss(t,.55,.21)*.61;
    const x=add(pos,add(mul(offset,1-.145*merge),mul(pull,tide*dot(offset,pull))));
    gals.push({pos:x,r:(i===0?r*.49:r*(.094+rand()*.185))*(1-.26*merge),angle:rand()*3+t*(j===1?-1:1),tilt:rand()*1.22+.28,kind:j,twist:tide*(.6+.4*sin(a)),i});
   }
  }
  if(t>=.376)list.push(item(43,add(center,[0,.47,1]),1.8,'Gas front','#fff4d7'));
  if(t>.745)list.push(item(44,center,4.2,'Shared web','#ecdcfc'));
  return {center,focus:center,list,gals,merge,range:mix(42,30,step(.05,.489,t))+merge*4}
 }
 const axis=unit([-.23,.95,.205]);
 function jets(t){
  const galaxy=step(.794,1,t),w=step(.083,.318,t),a=w*3.96-.15;
  const feed=[-5.86*(1-w)-1.9*cos(a),1.92*(1-w)-.29*cos(a),2.24*sin(a)];
  const list=[item(50,origin,2.5,'Accretion disk','#ffd2a1')];
  if(t<.314)list.push(item(51,feed,.66*(1-step(.14,.32,t))+.035,'Stripped star','#ffe1a5'));
  if(t<.278)list.push(item(52,[4.77*(1-t/.29)+1.1,-1.24+3.2*t,1.3],.34*(1-.88*step(.19,.278,t)),'Rocky planet','#b6dbff'));
  if(t>.38&&t<.88)list.push(item(53,mul(axis,3.44),.74,'Plasma jet','#8de8ff'));
  list.push(item(54,mul(axis,-5.24),1.42,t<.699?'Molecular gas':'Young cluster','#ffb6da'));
  return {center:origin,focus:origin,list,range:22+40*galaxy,axis,feed,galaxy}
 }
 function construct(o){return o.scale==='darkmatter'?Halo.frame(o.time,o):({universes,jets,planets})[o.scale](o.time)}
 function camera(f,o,w,h){
  if(o.scale==='darkmatter')return Halo.camera(f,o,w,h);
  const t=o.time,shot=o.shot||0,ship=shot===2,planet=o.scale==='planets',jet=o.scale==='jets';
  let focus=f.focus,range=f.range,yaw=o.yaw,pitch=o.pitch;
  let aspect=w/h,portrait=clamp((1.13-aspect)/.62);
  if(ship){
   const pos=interp([[0,-.63,.28,1],[.32,-.19,-.17,.74],[.46,.07,.05,.69],[.67,.83,.38,.72],[.83,1.87,.17,.58],[1,2.77,-.23,1.1]],t);
   yaw+=pos[0];pitch+=pos[1];range*=pos[2];
   if(planet)focus=lerp(f.center,f.focus,.13)
  }
  if(shot===1){
   focus=planet?add(f.center,[-.91,1.53,.49]):f.center;
   range=planet?6.65:jet?7.4+1.4*portrait:16.5;
   yaw+=planet?.23:jet?-.08:.64;pitch+=planet?.08:jet?-.147:.22;
  }
  if(shot===3){
   focus=planet?add(f.center,[-2.17,.72,0]):jet?mul(axis,-5.24):f.gals[10].pos;
   range=planet?10.5:jet?7.5:11.2;
   yaw+=planet?-.72:.22;pitch+=planet?-.075:.14
  }
  const b=f.list.find(b=>b.id===o.inspect);
  if(b&&b.fade!==0){
   focus=b.pos;
   range=max(planet?3.3:jet?4.85:6.5,b.r*(planet?4.15:jet?4.35:3.7));
   if(b.id===33)range=9.4
  }
  pitch=clamp(pitch,-1.52,1.52);
  const dir=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],d=max(planet?2.97:2,range/pow(o.zoom,.66)),eye=add(focus,mul(dir,d)),look=mul(dir,-1);
  // Roll the wide scene into the long axis of a phone, keeping the left controls clear.
  const roll=jet&&shot===1?.245:portrait*(o.inspect>=30||shot!==0||jet?0:planet?.59:.68);
  const side=unit(cross(look,UP)),right=add(mul(side,cos(roll)),mul(cross(side,look),sin(roll))),up=cross(right,look);
  const focal=min(h*1.20,w*(jet?1.26:1+.19*roll))*pow(o.zoom,.34);
  const pad=o.inspect>=30&&o.panel!==false;
  const cx=w*(.5+.023*portrait+(pad?.115:.031)*step(.96,1.6,aspect)),cy=h*(.465-(pad?.073:0)*portrait);
  const view=pos=>{const v=sub(pos,eye);return [dot(right,v),dot(up,v),dot(look,v)]};
  function project(pos){const [x,y,z]=view(pos);return {x:cx+x*focal/z,y:cy-y*focal/z,z,k:focal/z}}
  return {w,h,cx,cy,eye,right,up,look,f:focal,view,project,yaw,pitch,zoom:o.zoom,mode:'encounter',focus:o.inspect,d};
 }
 return {scenarios,origin,accelerate,history,impacts,construct,camera,planets,universes,jets};
})();
