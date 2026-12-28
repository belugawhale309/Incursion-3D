/* Incursion. Camera, keyframed ephemeris and point volume rendering.
   World units are for composition. All coordinates are right handed, +Y up. */
'use strict';
const PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,exp,abs,max,min,floor,pow,atan2}=Math;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>sqrt(dot(a,a)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=a=>mul(a,1/(len(a)||1)),
 mix=(a,b,t)=>a+(b-a)*t, lerp=(a,b,t)=>add(mul(a,1-t),mul(b,t)), clamp=(x,a=0,b=1)=>min(b,max(a,x)), smooth=t=>(t=clamp(t),t*t*(3-2*t)),
 step=(a,b,x)=>smooth((x-a)/(b-a)), gauss=(t,p,w)=>exp(-(((t-p)/w)**2));
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}}
const UP=[0,1,0];
function interp(keys,t){
 let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
 let p=keys[max(i-2,0)],a=keys[i-1],b=keys[i],q=keys[min(keys.length-1,i+1)],u=clamp((t-a[0])/(b[0]-a[0])),v=1-u,dt=b[0]-a[0];
 return a.slice(1).map((x,k)=>{let y=b[++k];return mix(x,y,smooth(u))+dt*u*v*((y-p[k])*v/(b[0]-p[0])-(q[k]-x)*u/(q[0]-a[0]));});
}
const names=['Caelum','Vesper','Lyra','Terra','Aurelia','Cinder','Oris','Nix','Ione','Ferrum','Rhea','Hesper','Kora','Umbra','Tethys'];
const meta=[
 ['Blue spiral','Caelum','Blue clusters trace the spiral arms. The far side stretches into a long stream of stars.'],
 ['Amber spiral','Vesper','Dark dust lanes cross the golden core. Watch the outer arm curve toward Caelum.'],
 ['Dwarf spiral','Lyra','The smallest galaxy approaches from behind the other two.'],
 ['Ocean world','Caelum','White storms spin over a blue ocean. Switch to Surface to watch from a mountain lake.'],
 ['Ringed giant','Vesper','A thin plane of ice and rock casts a moving shadow across the cloud bands.'],
 ['Volcanic world','Vesper','This hot planet collides with Oris during Impact. Follow it to see the ejecta.'],
 ['Rocky world','Caelum','A rocky planet on a collision course with Cinder. The impact leaves a molten remnant.'],
 ['Ice world','Lyra','Veins of ice cross a shell of frozen ocean.'],
 ['Cratered moon','Caelum','A small satellite of Terra, scarred by impacts.'],
 ['Desert world','Vesper','The bright polar cap overlooks rust-colored highlands.'],
 ['Rocky moon','Vesper','A battered inner moon travels beside Aurelia’s rings.'],
 ['Cloud giant','Lyra','Storms twist the upper atmosphere into bands of indigo and silver.'],
 ['Tidal moon','Lyra','A moon baked by tidal heating glows along its fractures.'],
 ['Frozen planet','Caelum','A distant world on an inclined orbit beyond Terra.'],
 ['Water world','Lyra','A little ocean world crosses the outer reaches of Lyra.']
];
const lyraPath=[[0,1,-15,-15],[.28,1.8,-5.5,-10],[.5,1.4,-3.1,-6],[.68,-2,.3,-4],[.83,-1,4,-1.3],[.96,.1,.6,0],[1,0,.5,0]];
const camBase=36;
// Automatically turn from an open view of the inbound disks to a line of
// sight across the two tails. A drag takes over from this camera.
function encounterView(t){
 const k=step(.265,.749,t),curve=sin(k*PI);
 return {yaw:-1.74*k,pitch:.05*k-.225*curve,zoom:1.003+.068*k+.078*curve,turn:-1.32*k};
}
function sceneAt(t,portrait=0,physical=false){
 const impact=gauss(t,.525,.034),merger=step(.76,1,t),stretch=step(.15,.56,t)*(1-.56*merger);
 let bodies=[];
 const galaxies=[0,1,2].map(i=>{
  const pos=Gravity.center(i,t);
  if(!physical){pos[0]*=1-.34*portrait;pos[1]+=portrait*[0,4.5,-3][i]*(1-merger)}
  const tilt=[1.11,.81,1.02][i]+[.27,-.28,.29][i]*(t-.28)+.22*stretch*sin(i*3+5*t);
  let angle=[.32,-.58,.15][i]+[.46,-.52,1.4][i]*(t-.28)+portrait*[.19,-.2,-.35][i];
  let u=[cos(angle),sin(angle),0],v=[-sin(angle)*cos(tilt),cos(angle)*cos(tilt),sin(tilt)*(i===1?-1:1)],n=cross(u,v);
  const gal={id:i,pos,u,v,n,angle,tilt,r:[14.3,12.2,7.9][i]*(physical?1:(1-.17*portrait)*(1-.11*merger)),stretch,merger};
  return gal;
 });
 const target=[0,-.9,19];
 let d=t-.28;
 function body(id,pos,r,tex,tilt,spin,atm,tint=[1,1,1]){
  const o={id,pos,r,tex,tilt,spin,atm,tint};
  bodies.push(o);return o;
 }
 // The near family. Separate orbits provide strong parallax at the observer.
 const terra=body(3,[-6.5+2.6*d-1.6*d*d+2.08*portrait,-5.8+.96*d-3.65*portrait,22.7+2*sin(d*4)],3.59,'ocean',-.21,2.08+2.1*d,[.21,.55,1]);
 const sat=body(4,[8.4-3.9*d-3*portrait,-2.15-.75*sin(6*d)-2.35*portrait,17+2.5*sin(d*4)],1.48,'gas',.22+.22*d,1+4*d,[.8,.54,.29]);
 sat.rings=true;
 const separation=max(0,(.574-t)*19),rad=step(.505,.588,t);
 const taper=portrait*(1-step(.35,.50,t));
 const rockPos=add(target,[-separation*(1-.26*taper),separation*.38+taper*separation*.48,.15*separation]);
 const hotPos=add(target,[separation*(1-.26*taper),-separation*.34-taper*separation*.34,-.15*separation]);
 rockPos[0]-=1.1*(1-step(.18,.49,t));rockPos[1]+=2.9*(1-step(.30,.51,t));
 hotPos[1]-=1.75*(1-step(.29,.50,t));
 if(t>.54){hotPos[0]-=(t-.54)*7.3;hotPos[1]+=2.2*sin((t-.54)*7);hotPos[2]-=4.6*(t-.54)}
 let hot=body(5,hotPos,.79+.21*rad,'magma',.48,d*4,[1,.28,.07]);hot.heat=step(.48,.56,t)*(1-step(.6,.96,t));
 if(t<.586)body(6,rockPos,.595*(1-step(.531,.586,t)),'basalt',-.1,-2*d,[.44,.41,.4]);
 body(7,[-12+7*d,1.1-3.3*sin(4*d),12],.64,'ice',-.22,3*d,[.34,.8,.96]);
 let a=.8+5*d;
 body(8,add(terra.pos,[4.92*cos(a),2.98+1.24*sin(a),-2.26*sin(a)]),.454,'basalt',.3,.32+1.8*d,[.29,.3,.38],[.96,.98,1.1]);
 body(9,[10.95-10*d,5.2+cos(6.2*d),11+3*d],.71,'desert',-.32,2.5+3*d,[1,.42,.18]);
 a=-1.9+6*d;
 body(10,add(sat.pos,[3.8*sin(a),1.4*cos(a)+.47,-2*cos(a)]),.236,'basalt',-.54,2.2+d,[.5,.36,.21]);
 body(11,[-3.7+11*sin(d*3.4),8.8-4*d,6-4*d ],.53,'gas',-.55,1+3.8*d,[.45,.57,1],[.49,.76,1.47]);
 body(12,[3.65-13*d,-6.7+11*d,8-8*d],.41,'magma',-.4,4*d,[1,.32,.1]);
 body(13,[-15+21*d,-6,5-3*d],.72,'ice',.46,1+2*d,[.37,.77,.96]);
 body(14,[6.8-5*d,-9.8+7*d,-2+6*d],.53,'ocean',-.8,-1+7*d,[.25,.7,.8],[.65,1,.82]);
 let event=[0,-.91,19];
 return {t,bodies,galaxies,impact,merger,stretch,event,portrait,all:[...galaxies,...bodies]};
}
function resolveObject(s,id){return s.all.find(b=>b.id===id)||s.all.find(b=>b.id===5)}
const tourPath=[[0,0,1,37,-3,.5,0],[.19,-1,-.6,30,-3,-.15,5],[.34,3.9,-1.2,24,3,-.6,3],[.515,1.9,.2,23.5,0,-.9,19],[.565,2.2,.3,23,0,-.9,19],[.66,6.2,2,17,-1,1,0],[.81,8.5,1,6,0,1,0],[.9,5,6,-9,-.2,0,0],[1,-9,13,-24,0,.5,0]];
function viewAt(s,opts,w,h){
 let {yaw,pitch,zoom,mode,focus}=opts;
 const p=s.portrait,dir=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
 let d=camBase,center=[0,0,0],eye=mul(dir,d),f=min(h*1.26,w*(.79+.20*p)),look;
 if(mode==='surface'){
  eye=[-.3,-3.7,36.3];let ang=yaw,el=.063+pitch;
  look=[sin(ang)*cos(el),sin(el),-cos(ang)*cos(el)];f*=.958*zoom;
 }else if(mode==='fly'){
  const q=interp(tourPath,s.t);eye=q.slice(0,3);center=q.slice(3);
  let off=unit(sub(center,eye)),a=atan2(off[0],-off[2])+yaw,b=clamp(Math.asin(off[1])+pitch,-1.49,1.49);
  look=[sin(a)*cos(b),sin(b),-cos(a)*cos(b)];f*=.79*zoom;
 }else{
  if(focus>=0){
   let b=resolveObject(s,focus);center=b.pos;d=b.r*(focus<3?2.75:b.rings?6.8:4.95);
   f=min(h*1.18,w*.94);
  }
  if(mode==='wide'&&focus<0)d=48;
  d=d/pow(zoom,.79);
  if(focus>=0)d=max(d,resolveObject(s,focus).r*1.12);
  f*=pow(zoom,.21);
  eye=add(center,mul(dir,d));look=mul(dir,-1);
 }
 let right=unit(cross(look,UP)),up=cross(right,look),cx=w/2,cy=h*(mode==='surface'?.493:focus>=0?.466:.48);
 if(opts.pair&&mode==="wide"&&opts.turn){let a=opts.turn*(1-.87*p),R=right;right=add(mul(R,cos(a)),mul(up,-sin(a)));up=add(mul(R,sin(a)),mul(up,cos(a)));cy=h*.477}
 if(opts.pair&&mode==='wide'&&opts.pane)cy=h*(.505+.054*(1-step(.3,.7,s.t)));
 const view=pos=>{const v=sub(pos,eye);return [dot(right,v),dot(up,v),dot(look,v)]};
 function project(pos){let [x,y,z]=view(pos);return {x:cx+x*f/z,y:cy-y*f/z,z,k:f/z}}
 return {w,h,cx,cy,eye,right,up,look,f,view,project,mode,focus,yaw,pitch,zoom};
}
const assets=['ion','ember','ocean','veil','ridge','gas','desert','ice','basalt','magma'];
const rendererAPI={sceneAt,viewAt,names,meta,resolveObject,assets};
if(typeof module!=='undefined')module.exports=rendererAPI;
