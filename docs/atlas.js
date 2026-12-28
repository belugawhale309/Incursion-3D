'use strict';
// The clock is piecewise linear to keep the short lives of massive stars visible.
// Before the merger t is an encounter phase. Afterward ages are example Myr.
const Atlas=(()=>{
 const stages=[['Approach',0],['Merger',.24],['+10 Myr',.47],['+500 Myr',.73],['+3 Gyr',1]];
 const clock=[[.24,0],[.47,10],[.59,80],[.73,500],[1,3000]];
 function age(t){
  if(t<.24)return -1;
  let k=1;while(k<clock.length-1&&t>clock[k][0])k++;
  let a=clock[k-1],b=clock[k];return mix(a[1],b[1],clamp((t-a[0])/(b[0]-a[0])));
 }
 function when(m){
  let k=1;while(k<clock.length-1&&m>clock[k][1])k++;
  let a=clock[k-1],b=clock[k];return mix(a[0],b[0],clamp((m-a[1])/(b[1]-a[1])));
 }
 function epoch(t){
  let a=age(t);
  if(a<0)return t<.065?'Approach':t<.116?'First contact':t<.146?'Close pass':t<.211?'Tidal tails':'Final approach';
  if(a<.022)return 'Core merger';
  if(a>=8&&a<8.096)return '+'+a.toFixed(3)+' Myr';
  return '+'+(a<10?Number(a.toFixed(1))+' Myr':a<1000?Math.round(a)+' Myr':Number((a/1000).toFixed(2))+' Gyr');
 }
 function phase(t,disk){
  const a=age(t);
  return a<0?'Two spirals':a<10?'Young remnant':a<80?'Stellar winds':a<500?'Returning stars':a<1300?'Settling orbits':disk?'Regrown disk':'Smooth remnant';
 }
 const colors=['#ffd18a','#a8e0ff','#8addff','#ffb47a','#ff99ce','#c1acec','#a9e7fc','#ffdeab','#a4caff','#76d7f4','#ffdbaf','#7eeafa','#dfdecc','#cfb99b','#ffdba7'];
 // Radius sets the display magnification for a habitat, not its physical size.
 const shots=[3.65,3.65,5.35,5.35,3.28,3.9,4.25,6.5,5.5,2.55,3.15,5.9,5.2,6.2,7.1];
 function tag(id,a,joined,disk){
  return [joined?'Merged hole':'Black hole A',joined?'Merged hole':'Black hole B',
    a<0?'Tidal gas':a<4?'Blue star':a<8?'Blue supergiant':a<8.096?'Supernova':'Neutron star',
    a<0?'Dense cloud':a<5?'Massive star':a<9?'Red supergiant':'Dark remnant',
    a>=34?(a>500?'Stellar group':'Young stars'):a>=0?'Rose nebula':'Gas cloud',
    a>=9?'Open cluster':'Dark cloud',a>=80?'Aging cluster':'Tail clusters',
    'Wandering star','Returning star','Dark matter',a<0?'Merging pair':a<500?'Remnant':disk?'Regrown disk':'Spheroid','Ocean planet','Rocky moon','Asteroid belt','Ringed planet'][id-15];
 }
 function joinedAt(t,stall){return !stall&&age(t)>=500}
 const item=(id,pos,r,kind,extra={})=>({id,pos,r,kind,...extra});
 // A deliberately magnified local system around one tracer. The clock
 // here samples orbital phases slowly. It does not count literal revolutions.
 function orbitPoint(star,rad,phase,tilt=.34){
  return add(star,[rad*cos(phase),rad*sin(phase)*sin(tilt),rad*sin(phase)*cos(tilt)]);
 }
 function construct(opts){
  const t=opts.time,a=age(t),past=a<0,age0=max(a,0),u=age0/3000,q=min(1,t/.24),smoothAge=step(12,1500,age0);
  const joined=joinedAt(t,opts.stall);
  // These are only the light field and the tracer positions. The luminous
  // individual landmarks below are magnified examples attached to their hosts.
  let s=sceneAt(q,0,true),origin=Gravity.origin;
  let nets=s.galaxies.map((g,i)=>{
   g.mesh=past?Gravity.mesh(i,q,true):Gravity.remnant(i,u);
   if(!past)g.pos=origin;
   return g.mesh;
  });
  const tr=(i,j)=>add(s.galaxies[i].pos,[nets[i][3*j],nets[i][3*j+1],nets[i][3*j+2]]);
  // The central pair is a schematic magnified orbit, decoupled from the disk force.
  const lane=step(.215,.24,t),p=step(0,.49,t-.24);
  const rad=opts.stall?mix(2.45,1.35,p):2.45*pow(1-p,.43);
  let theta=-.68+1.85*(t-.24)+4.7*pow(max(0,(t-.24)/.49),2.75);
  if(opts.stall&&a>=500)theta=4.9265+2*(t-.73);
  const radial=[rad*cos(theta),rad*sin(theta)*.61,rad*sin(theta)*.79];
  const sep=joined?0:rad*2;
  let x0=lerp(s.galaxies[0].pos,sub(origin,radial),lane);
  let x1=lerp(s.galaxies[1].pos,add(origin,radial),lane);
  const shrink=joined?1:mix(1,.73,step(40,500,age0));
  let list=[item(15,x0,joined?1.95:1.42*shrink,'hole',{cold:false})];
  if(!joined)list.push(item(16,x1,1.14*shrink,'hole',{cold:true}));
  list.push(
   item(17,tr(1,899),a<0?1.48:a<8?.54:.68,a<0?'nursery':a<8?'blue':'nova'),
   item(18,tr(0,1956),a<0?1.2:a<5?.45:a<9?.77:.52,a<0?'dust':a<5?'blue':a<9?'red':'quiet'),
   item(19,tr(0,3872),2.85,a<34?'nursery':'cluster'),
   item(20,tr(1,3198),2.04,a<9?'dust':'cluster'),
   item(21,tr(1,171),1.95,'cluster'),
   item(22,tr(0,2481),.37,'sun'),
   item(23,tr(0,949),.44,'sun'),
   item(24,origin,20,'halo'),
   item(25,origin,15,'remnant'));
  const sun=list.find(x=>x.id===22).pos,clock=(t-.388)*19;
  const sea=orbitPoint(sun,1.05,clock-.52);
  const material=(tex,tilt,spin,atm)=>({sun,tex,tilt,spin,atm,tint:[1,1,1]});
  list.push(
   item(26,sea,.119,'planet',material('ocean',-.42,1.4+clock*2,[.21,.55,1])),
   item(27,orbitPoint(sea,.242,clock*4.6+2.72,.9),.036,'planet',material('basalt',.24,clock*4.6,[.45,.42,.39])),
   item(28,orbitPoint(sun,1.51,clock*(1.05/1.51)**1.5-.84),.036,'rock'),
   item(29,orbitPoint(sun,2.18,clock*(1.05/2.18)**1.5-2.85),.174,'planet',{...material('gas',.36,clock*1.2,[.65,.52,.28]),rings:true}));
  for(const b of list){
   b.name=tag(b.id,a,joined,opts.disk);b.col=colors[b.id-15];
   b.dist=b.r*shots[b.id-15];
  }
  const path=opts.trackPath&&!past&&(opts.target===22||opts.target===23)?Gravity.trajectory(0,opts.target===22?2481:949):null;
  return {s,q,u,a,past,origin,joined,list,smoothAge,nets,sep,path};
 }
 function find(f,id){return f.list.find(b=>b.id===id)||(id===16?f.list[0]:null)}
 function camera(f,opts,w,h){
  let portrait=clamp((1.08-w/h)/.58);
  function pose(id){
   if(f.path&&id===opts.target)return {pos:f.path.center,d:f.path.radius*(4.1-1.1*portrait)};
   let b=find(f,id);
   if((id===15||id===16)&&!f.past){
    const pair=step(0,6,f.a)*(1-step(500,880,f.a));
    const span=6.75+1.8*f.sep;
    return {pos:b.pos,d:mix(b.dist,span,pair)}
   }
   return b?{pos:b.pos,d:b.dist*(1+(id<24||id>25?-.12:.12)*portrait)}:{pos:f.origin,d:43.5+3*portrait+13*(1-step(.005,.127,opts.time))};
  }
  const a=pose(opts.from),b=pose(opts.target),t=opts.blend??1;
  const focus=lerp(a.pos,b.pos,t);
  const range=mix(a.d,b.d,t)+len(sub(a.pos,b.pos))*.42*sin(t*PI);
  const yaw=opts.yaw,pitch=opts.pitch,dir=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const d=range/pow(opts.zoom,.75),eye=add(focus,mul(dir,d)),look=mul(dir,-1);
  let right=unit(cross(look,UP)),up=cross(right,look);
  const wide=f.path||opts.target<0||opts.target===24||opts.target===25;
  const focal=min(h*1.27,w*(wide?.95:.89))*pow(opts.zoom,.25);
  const pad=(opts.target>=0&&opts.panel!==false)?1:0;
  let cx=w*(.5+.114*pad*step(.92,1.48,w/h)),cy=h*(.475-.105*portrait*pad);
  if(!wide&&portrait>.5&&pad)cy=h*(.376-.012*step(1.7,2.2,h/w));
  if(wide&&portrait>.5&&pad)cy=h*.391;
  if(f.path&&portrait>.5)cy=h*.395;
  const view=pos=>{const v=sub(pos,eye);return [dot(right,v),dot(up,v),dot(look,v)]};
  function project(pos){let [x,y,z]=view(pos);return {x:cx+x*focal/z,y:cy-y*focal/z,z,k:focal/z}}
  return {w,h,cx,cy,eye,right,up,look,f:focal,view,project,yaw,pitch,zoom:opts.zoom,mode:'future',focus:opts.target,d};
 }
 return {orbitPoint,stages,epoch,age,when,phase,construct,find,camera,tag,colors,joinedAt};
})();
