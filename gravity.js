'use strict';
// Restricted encounter. Dimensionless G*M, distances and time. Massless tracers
// orbit extended (Plummer) potentials. The two massive cores recoil equally and
// oppositely. Orbital decay is an explicit phenomenological drag term.
const Gravity=(()=>{
 const GM=[21000,21000,5600],soft2=[22.09,22.09,10.24],M=144,substeps=4,steps=M*substeps,dt=1/steps;
 const N=64,S=N+1,L=S*S,ref=.28;
 const radius=[14.3,12.2,7.9];
 const axis=(i)=>{
  let a=[.32,-.58,.15][i],b=[1.15,.78,1.04][i],hand=i===1?-1:1;
  return [[cos(a),sin(a),0],[-sin(a)*cos(b),cos(a)*cos(b),sin(b)*hand]];
 };
 const co=[[],[],[]];
 // Vector from the sample point to the attracting core, in model units.
 function pull(source,r){
  return mul(r,GM[source]/pow(dot(r,r)+soft2[source],1.5));
 }
 function corePull(i,t){
  return pull(1-i,sub(center(1-i,t),center(i,t)));
 }
 function acc(r,v,t){
  const d2=dot(r,r);
  const relative=sub(pull(0,mul(r,-1)),pull(1,r));
  const friction=(2.10+19*step(.83,.994,t))*exp(-d2/65);
  return sub(relative,mul(v,friction));
 }
 function integrate(r,v,t,h){
  let a=acc(r,v,t),half=add(v,mul(a,h*.5)),r1=add(r,mul(half,h));
  let a1=acc(r1,add(v,mul(a,h)),t+h);
  return [r1,add(half,mul(a1,h*.5))];
 }
 function orbit(){
  let r=[15.7,2.4,-2.4],v=[-42,10,4],k=Math.round(ref*steps);
  for(let j=k;j>0;j--)[r,v]=integrate(r,v,j*dt,-dt);
  for(let i=0;i<=steps;i++){
   // A common camera framing offset cancels from every gravitational separation.
   let t=i*dt,mid=[.05,mix(2.8,.45,step(.28,.87,t)),-.8+1.15*step(.28,.68,t)];
   co[0].push(sub(mid,mul(r,.5)));co[1].push(add(mid,mul(r,.5)));
   co[2].push(interp(lyraPath,t));
   [r,v]=integrate(r,v,t,dt);
  }
 }
 orbit();
 function center(i,t){
  let f=clamp(t)*steps,j=min(steps-1,floor(f));
  return lerp(co[i][j],co[i][j+1],f-j);
 }
 const state=[],freq=[],paths=[];
 // The uniform Lagrangian grid is indexed by where stars would be at the
 // reference epoch in an isolated disk. Central stars rotate more rapidly.
 function build(i){
  let [U,V]=axis(i),R=radius[i],buffer=state[i]=new Float64Array(6*L),omega=freq[i]=new Float64Array(L);
  const frames=paths[i]=new Float32Array((M+1)*L*3),turn=[.04,.32,2.2][i];
  for(let j=0;j<L;j++){
   let x=((j%S)/N-.5)*2*R,y=(.5-floor(j/S)/N)*2*R,r2=x*x+y*y;
   let f=omega[j]=sqrt(GM[i]/pow(r2+soft2[i],1.5));
   let q=turn-f*ref,u=cos(q)*x-sin(q)*y,v=sin(q)*x+cos(q)*y;
   for(let d=0;d<3;d++){
    buffer[j*6+d]=U[d]*u+V[d]*v;buffer[j*6+3+d]=f*(V[d]*u-U[d]*v);
   }
  }
  let j=i===0?1:0;
  for(let n=0;n<=steps;n++){
   const delta=sub(co[j][n],co[i][n]),[dx,dy,dz]=delta;
   const den=dot(delta,delta)+soft2[j],fk=GM[j]/(den*sqrt(den));
   let dx2=0,dy2=0,dz2=0,fk2=0;
   if(i===2){
    let b=sub(co[1][n],co[2][n]);[dx2,dy2,dz2]=b;
    let n2=dot(b,b)+soft2[1];fk2=GM[1]/(n2*sqrt(n2));
   }
   const kick=(n===0?.5:1)*dt,save=n%substeps===0;let k=n/substeps*L*3;
   for(let m=0;m<buffer.length;m+=6){
    const x=buffer[m],y=buffer[m+1],z=buffer[m+2],rx=dx-x,ry=dy-y,rz=dz-z;
    if(save){frames[k++]=x;frames[k++]=y;frames[k++]=z}
    // Leapfrog in the translating frame of the host. Subtract its bulk
    // acceleration to retain just the tidal acceleration of the companion.
    let n1=x*x+y*y+z*z+soft2[i],n2=rx*rx+ry*ry+rz*rz+soft2[j];
    let ka=-GM[i]/(n1*sqrt(n1)),kb=GM[j]/(n2*sqrt(n2));
    let ax=x*ka+rx*kb-dx*fk,ay=y*ka+ry*kb-dy*fk,az=z*ka+rz*kb-dz*fk;
    if(i===2){
     const tx=dx2-x,ty=dy2-y,tz=dz2-z,r3=tx*tx+ty*ty+tz*tz+soft2[1],ks=GM[1]/(r3*sqrt(r3));
     ax+=ks*tx-fk2*dx2;ay+=ks*ty-fk2*dy2;az+=ks*tz-fk2*dz2;
    }
    buffer[m]+=dt*(buffer[m+3]+=kick*ax);buffer[m+1]+=dt*(buffer[m+4]+=kick*ay);buffer[m+2]+=dt*(buffer[m+5]+=kick*az);
   }
  }
 }
 function mesh(i,t,tides){
  if(!paths[i])build(i);
  let frame=clamp(t)*M,a=floor(frame),f=frame-a,k=a*L*3,m=min(M,a+1)*L*3;
  const out=new Float32Array(L*3);
  if(tides){
   let p=paths[i];
   for(let j=0;j<out.length;j++)out[j]=p[k+j]+f*(p[m+j]-p[k+j]);
  }else{
   let [u,v]=axis(i),r=radius[i];
   for(let j=0;j<L;j++){
    let x=((j%S)/N-.5)*2*r,y=(.5-floor(j/S)/N)*2*r;
    let q=[.04,.32,2.2][i]+freq[i][j]*(t-ref),X=x*cos(q)-y*sin(q),Y=x*sin(q)+y*cos(q);
    for(let d=0;d<3;d++)out[j*3+d]=u[d]*X+v[d]*Y;
   }
  }
  return out;
 }
 function tide(i,p,t){
  let j=1-i,d=sub(center(j,t),center(i,t)),v=sub(d,p);
  return sub(pull(j,v),pull(j,d));
 }
 // Follow the same subset of outer-disk tracers in both runs. Grid coordinates
 // label the initial conditions, so rewinding never reselects stars by location.
 const tracked=[
  [[173,29],[191,24],[201,29],[218,25],[235,30],[256,27],[318,26],[41,30],[69,29]],
  [[303,29],[323,26],[338,30],[352,23],[8,28],[26,25],[50,29],[120,27],[200,30]]
 ].map(list=>list.map(([theta,r])=>{
  const a=theta*PI/180;
  return N/2+Math.round(r*cos(a))+(N/2+Math.round(r*sin(a)))*S;
 }));
 function tracer(i,j,time,tides){
  if(!paths[i])build(i);
  let t=clamp(time);
  if(tides){
   let f=t*M,a=min(M-1,floor(f)),k=(a*L+j)*3,m=k+L*3,p=paths[i];
   return [0,1,2].map(d=>mix(p[k+d],p[m+d],f-a));
  }
  let [u,v]=axis(i),x=((j%S)/N-.5)*2*radius[i],y=(.5-floor(j/S)/N)*2*radius[i];
  let q=[.04,.32][i]+freq[i][j]*(t-ref);
  return add(mul(u,x*cos(q)-y*sin(q)),mul(v,x*sin(q)+y*cos(q)));
 }
 // Include only tracers inside the original circular disk. A 0.1% buffer
 // prevents floating point noise at the rim from counting as a displacement.
 function stretch(i,mesh){
  let count=0,out=0,limit=(radius[i]*1.001)**2;
  for(let j=0;j<L;j++){
   let x=j%S-N/2,y=floor(j/S)-N/2;
   if(x*x+y*y>N*N/4)continue;
   count++;const k=3*j;
   if(mesh[k]**2+mesh[k+1]**2+mesh[k+2]**2>limit)out++;
  }
  return Math.round(100*out/count);
 }
 // After the last pass replace the very close pair with one spherical well.
 // All positions and half-step velocities come from the encounter, including
 // the last motion of each core. The dwarf stays a test population.
 const future=[],origin=mul(add(center(0,1),center(1,1)),.5),K=128,subticks=6;
 function integrateRemnant(i){
  if(!paths[i])build(i);
  const history=future[i]=new Float32Array((K+1)*L*3);
  const c=sub(center(i,1),origin),v=mul(sub(center(i,1),center(i,1-dt)),1/dt);
  const p=paths[i],start=M*L*3,vel=state[i],h=5.4/(K*subticks);
  for(let j=0;j<L;j++){
   let q=start+j*3,m=j*6+3,b=j*3;
   let x=p[q]+c[0],y=p[q+1]+c[1],z=p[q+2]+c[2];
   let vx=vel[m]+v[0],vy=vel[m+1]+v[1],vz=vel[m+2]+v[2];
   for(let n=0;n<=K*subticks;n++){
    if(n%subticks===0){history[b]=x;history[b+1]=y;history[b+2]=z;b+=L*3}
    const d=x*x+y*y+z*z+soft2[0],k=-(GM[0]+GM[1])*(n===0?h*.5:h)/(d*sqrt(d));
    x+=(vx+=x*k)*h;y+=(vy+=y*k)*h;z+=(vz+=z*k)*h;
   }
  }
 }
 function remnant(i,u){
  if(!future[i])integrateRemnant(i);
  const a=clamp(u)*K,k=min(K-1,floor(a)),f=a-k,m=k*3*L,p=future[i],out=new Float32Array(3*L);
  for(let j=0;j<out.length;j++)out[j]=p[m+j]+f*(p[m+j+3*L]-p[m+j]);
  return out;
 }
 // Read a single star through the same interpolation used for the light field.
 function position(i,j,u){
  if(!future[i])integrateRemnant(i);
  const s=clamp(u)*K,n=min(K-1,floor(s)),p=future[i],base=3*(n*L+j);
  return [0,1,2].map(k=>p[base+k]+(p[base+k+3*L]-p[base+k])*(s-n));
 }
 const storedPaths=new Map();
 function trajectory(i,j){
  const key=i*L+j;
  if(!storedPaths.has(key)){
   const points=Array.from({length:K+1},(_,n)=>add(origin,position(i,j,n/K)));
   const lo=[0,1,2].map(axis=>min(...points.map(p=>p[axis]),origin[axis]));
   const hi=[0,1,2].map(axis=>max(...points.map(p=>p[axis]),origin[axis]));
   const center=mul(add(lo,hi),.5),radius=max(...points.map(p=>len(sub(p,center))),len(sub(origin,center)));
   storedPaths.set(key,{points,center,radius});
  }
  return storedPaths.get(key);
 }
 function route(i,j){
  if(!future[i])integrateRemnant(i);
  const a=future[i];
  return Array.from({length:K+1},(_,k)=>{
   const o=3*(k*L+j);return Math.hypot(a[o],a[o+1],a[o+2]);
  });
 }
 return {trajectory,position,route,center,mesh,tide,corePull,axis,N,S,L,radius,stretch,tracked,tracer,origin,remnant};
})();
