'use strict';
// A galaxy cluster's dark matter halo. Lengths are in units of r200, the radius
// enclosing 200 times the critical density. Mass is in units of M200 and G = 1,
// so one time unit is r200 / v200. Everything here is deterministic.
const Halo=(()=>{
 const mu=x=>Math.log(1+x)-x/(1+x);
 // NFW mass inside a projected radius, up to the factor 1 / mu(c).
 const proj=x=>Math.log(x/2)+(x<.9999?Math.acosh(1/x)/sqrt(1-x*x):x>1.0001?Math.acos(1/x)/sqrt(x*x-1):1);
 const outer=1.7,cD={mass:.003,core:.006};
 // Flat cosmology with Planck 2018 values. The lens sits at z = 0.4, sources at z = 2.
 const H0=67.4,matter=.315,lensZ=.4,sourceZ=2;
 const E=z=>sqrt(matter*(1+z)**3+1-matter);
 const chi=z=>{let s=0;for(let i=0;i<400;i++)s+=1/E(z*(i+.5)/400);return s*z/400*299792.458/H0};
 const Dl=chi(lensZ)/(1+lensZ),Ds=chi(sourceZ)/(1+sourceZ),Dls=(chi(sourceZ)-chi(lensZ))/(1+sourceZ);
 const critical=1.6629e18*Ds/(Dl*Dls),density=2.775e11*(H0/100)**2*E(lensZ)**2;
 const gyr=977.8/(10*H0*E(lensZ)),span=4.6;
 const enclosed=(r,c)=>r<=0?0:mu(min(r,outer)*c)/mu(c);
 const bend=(r,c)=>proj(max(r*c,1e-3))/mu(c)+cD.mass*r/(r+cD.core);
 const cache=new Map();
 function physics(logMass=15.2,c=7){
  const key=logMass+'/'+c;if(cache.has(key))return cache.get(key);
  const M=10**logMass,r200=Math.cbrt(3*M/(800*PI*density)),K=M/(PI*critical*r200*r200);
  let lo=1e-5,hi=1;
  for(let i=0;i<48;i++){const x=(lo+hi)/2;if(K*bend(x,c)>x*x)lo=x;else hi=x}
  const out={M,r200,K,ring:lo,arcsec:lo*r200/Dl*206264.806,lightYears:r200*3261563.8};
  if(cache.size>60)cache.clear();cache.set(key,out);return out
 }
 const rand=rng(90210),normal=()=>sqrt(-2*Math.log(1-rand()))*cos(TAU*rand());
 const direction=()=>{const z=2*rand()-1,a=TAU*rand(),s=sqrt(1-z*z);return [s*cos(a),s*sin(a),z]};
 // Volume-preserving triaxial shape, stored as rows.
 const long=unit([.86,.34,.38]),mid=unit(cross([.1,1,-.3],long)),short=cross(long,mid),axes=[1.34,.96,.777];
 const shape=[0,1,2].map(i=>[0,1,2].map(j=>long[i]*axes[0]*long[j]+mid[i]*axes[1]*mid[j]+short[i]*axes[2]*short[j]));
 const stretch=p=>shape.map(row=>dot(row,p));
 const filaments=[[.95,.2,.25],[-.9,-.38,.1],[-.15,.8,-.6],[.25,-.72,.62]].map(d=>{
  d=unit(d);const a=unit(cross(d,direction())),b=cross(d,a);return {d,a,b,p:rand()*6,k:.12+.12*rand()}
 });
 function filament(i,s){
  const f=filaments[i],w=f.k*(s-.7);
  return add(mul(f.d,s*1.25),add(mul(f.a,w*sin(s*2.1+f.p)),mul(f.b,w*cos(s*1.6+f.p))))
 }
 // Subhalos follow closed ellipses. Masses fall roughly as one over rank.
 const subs=Array.from({length:360},(_,i)=>{
  const m=.022/(1+i*.62),r=.5*Math.cbrt(m);
  if(i>10&&i%5===0){
   const c=add(filament((i/5|0)%4,1+2.1*rand()),[.05*normal(),.05*normal(),.05*normal()]);
   return {m,r,a:[0,0,0],b:[0,0,0],c,phase:0,rate:0}
  }
  const a=i<11?.32+.082*i:.13+1.15*rand()**.8,b=a*(.62+.38*rand()),u=direction(),v=unit(cross(u,direction()));
  return {m,r,a:stretch(mul(u,a)),b:stretch(mul(v,b)),c:stretch(mul(u,(a-b)*.6)),phase:TAU*rand(),rate:sqrt(enclosed((a+b)/2,6)/((a+b)/2)**3)}
 });
 function place(s,t){const f=s.phase+s.rate*t;return add(add(mul(s.a,cos(f)),mul(s.b,sin(f))),s.c)}
 // One infalling group, integrated in the smooth halo with a leapfrog step,
 // Chandrasekhar friction and mass loss beyond its tidal radius.
 const group={mass:.06,size:.29,conc:5},steps=920,dt=span/steps;
 const erf=x=>{const t=1/(1+.47047*x);return 1-(t*(.3480242+t*(-.0958798+t*.7478556)))*exp(-x*x)};
 const paths=new Map();
 function orbit(c=7){
  c=Math.round(c*10)/10;if(paths.has(c))return paths.get(c);
  const start=add(mul(filaments[0].d,1.32),[0,.03,0]),side=unit(cross(filaments[0].d,[.2,.3,1]));
  let p=start,v=add(mul(filaments[0].d,-.93),mul(side,.36)),m=group.mass;
  const pull=(p,v,m)=>{
   const r=max(len(p),.004),M=enclosed(r,c),speed=max(len(v),1e-6),X=speed/sqrt(M/r);
   const x=r*c,rho=r>outer?0:c**3/(4*PI*mu(c)*x*(1+x)**2);
   const drag=4*PI*m*rho*2.5*(erf(X)-2*X/sqrt(PI)*exp(-X*X))/speed**3;
   return add(mul(p,-M/r**3),mul(v,-drag))
  };
  const path=[];
  for(let k=0;k<=steps;k++){
   const r=max(len(p),.004),M=enclosed(r,c);
   const tidal=min(group.size,r*Math.cbrt(m/(3*M)));
   path.push({p,v,m,r,tidal});
   const bound=group.mass*mu(group.conc*tidal/group.size)/mu(group.conc);
   if(bound<m)m+=(bound-m)*min(1,dt*2.2*sqrt(M/r**3)/TAU*3);
   const half=add(v,mul(pull(p,v,m),dt/2));p=add(p,mul(half,dt));v=add(half,mul(pull(p,half,m),dt/2))
  }
  if(paths.size>8)paths.delete(paths.keys().next().value);
  paths.set(c,path);return path
 }
 function groupAt(t,c=7){
  const path=orbit(c),k=clamp(t)*steps,i=min(steps-1,floor(k)),a=path[i],b=path[i+1],u=k-i;
  return {pos:lerp(a.p,b.p,u),vel:lerp(a.v,b.v,u),mass:mix(a.m,b.m,u),tidal:mix(a.tidal,b.tidal,u),r:mix(a.r,b.r,u)}
 }
 // Released material moves as test particles in the same halo. Only the renderer
 // asks for the full set, because it stores one sample every other step.
 function stream(c,count=1100){
  const path=orbit(c),rows=(steps>>1)+1,data=new Float32Array(rows*count*3).fill(1e4),born=new Float32Array(count);
  const rand=rng(7714),spread=()=>rand()+rand()+rand()-1.5,total=group.mass-path[steps].m;
  let at=0;
  for(let j=0;j<count;j++){
   const goal=total*(j+.5)/count;while(at<steps&&group.mass-path[at].m<goal)at++;
   const g=path[at],out=unit(g.p),side=j%2?1:-1,R=g.tidal*(.92+.35*rand()),spin=mul(cross(g.p,g.v),1/(g.r*g.r));
   const away=add(mul(out,side*R),mul([spread(),spread(),spread()],g.tidal*.34));
   let p=add(g.p,away),v=add(g.v,mul(cross(spin,away),.55));
   v=add(v,mul([spread(),spread(),spread()],.13*sqrt(g.m/max(g.tidal,.01))));
   born[j]=at/steps;
   for(let k=at;k<=steps;k++){
    if(!(k&1)){const n=((k>>1)*count+j)*3;data[n]=p[0];data[n+1]=p[1];data[n+2]=p[2]}
    const pull=q=>{const r=max(len(q),.012);return mul(q,-enclosed(r,c)/r**3)};
    v=add(v,mul(pull(p),dt/2));p=add(p,mul(v,dt));v=add(v,mul(pull(p),dt/2))
   }
  }
  return {data,born,count,rows}
 }
 const title=m=>{const e=floor(Math.log10(m)+1e-9);return (m/10**e).toFixed(1)+' × 10'+[...String(e)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')+' Suns'};
 const base=65;
 function frame(t,o={}){
  const c=o.haloConc||7,g=groupAt(t,c),clock=t*span,list=[];
  const item=(id,pos,r,name,col,share)=>list.push({id,pos,r,name,col,share});
  item(60,[0,0,0],.13,'Halo core','#ffc79f',1);
  item(61,g.pos,max(.05,g.tidal),t<.62?'Infalling group':'Stripped group','#a9e2ff',g.mass);
  if(g.mass<group.mass*.82){
   const back=groupAt(max(0,t-.045),c);
   item(62,back.pos,.09,'Tidal stream','#8fd6f5',group.mass-g.mass)
  }
  item(63,place(subs[0],clock),subs[0].r*.8,'Largest subhalo','#b3e3ff',subs[0].m);
  item(64,filament(1,1.25),.16,'Dark filament','#7fb4d4');
  for(let i=1;i<=10;i++)item(base+i-1,place(subs[i],clock),subs[i].r*.8,'Subhalo '+(i+1),'#9bd4f2',subs[i].m);
  return {list,center:[0,0,0],focus:[0,0,0],range:3.4,group:g,clock,lens:physics(o.haloMass,c)}
 }
 // A distant telescope with a narrow field. Zoom magnifies the halo and the sky together.
 function camera(f,o,w,h){
  const shot=o.shot||0,portrait=clamp((1.13-w/h)/.62),b=f.list.find(b=>b.id===o.inspect);
  let focus=[0,0,0],field=1.12,yaw=o.yaw+.5,pitch=o.pitch+.28;
  if(shot===1)field=.2;
  if(shot===2){
   const q=interp([[0,-.5,.1,1.5],[.23,.1,-.12,.78],[.42,.75,-.26,.42],[.62,1.45,.05,.62],[.82,2.2,.24,1],[1,2.9,.05,1.25]],o.time);
   yaw+=q[0];pitch+=q[1];field=q[2]
  }
  if(shot===3){focus=mul(f.group.pos,.45);field=.92;yaw+=.35;pitch-=.1}
  if(b){focus=b.pos;field=b.id===60?.34:b.id===64?.75:b.id===62?.5:max(.15,b.r*2.9)}
  pitch=clamp(pitch,-1.52,1.52);field/=o.zoom;
  const d=max(3.4,1.9*field+1.5),dir=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const eye=add(focus,mul(dir,d)),look=mul(dir,-1),right=unit(cross(look,UP)),up=cross(right,look);
  const scale=min(h*.5,w*.72)/field,focal=scale*d,pad=o.inspect>=60&&o.panel!==false;
  const cx=w*(.5+.023*portrait+(pad?.1:.02)*step(.96,1.6,w/h)),cy=h*(.465-(pad?.07:0)*portrait);
  const view=pos=>{const v=sub(pos,eye);return [dot(right,v),dot(up,v),dot(look,v)]};
  const project=pos=>{const [x,y,z]=view(pos);return {x:cx+x*focal/z,y:cy-y*focal/z,z,k:focal/z}};
  return {w,h,cx,cy,eye,right,up,look,f:focal,view,project,yaw,pitch,zoom:o.zoom,mode:'encounter',focus:o.inspect,d,scale,origin:focus}
 }
 return {mu,proj,bend,enclosed,physics,shape,stretch,filament,subs,place,orbit,groupAt,stream,frame,camera,title,rand:rng,outer,group,span,gyr,cD,Dl,Ds,Dls,steps}
})();
