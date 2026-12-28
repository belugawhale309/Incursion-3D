'use strict';
/** Canvas-backed software renderer. The same 3D scene runs without WebGL. */
function newCanvas(w,h){if(typeof document==='undefined')return new OffscreenCanvas(w,h);let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function pixels(im,w=im.width,h=im.height){
 const c=newCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);
 const data=x.getImageData(0,0,w,h).data;c.width=c.height=1;return {w,h,data};
}
function radial(c,x,y,r,col,intensity=1){
 if(r<.05||!isFinite(x+y+r)||x+r<0||y+r<0||x-r>c.canvas.width||y-r>(c.band?.height||c.canvas.height))return;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 for(const v of col)g.addColorStop(v[0],v[1]);let a=c.globalAlpha;c.globalAlpha=a*clamp(intensity);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=a;
}
const pale=[[0,'#fffefa'],[.055,'#fff6da'],[.15,'#ffda9bc8'],[.35,'#eb88524b'],[.64,'#d264271c'],[1,'#b24e1800']],
 blueGlow=[[0,'#f4ffff'],[.09,'#bbdfffcc'],[.24,'#7daefb5a'],[.55,'#477ded1e'],[1,'#2c74e600']],
 warmGlow=[[0,'#fffce3'],[.08,'#ffe1a9c2'],[.18,'#ff914967'],[.55,'#eb522119'],[1,'#c5350a00']],
 violet=[[0,'#f6efff'],[.13,'#dec5ffa4'],[.32,'#7a82f850'],[.64,'#8c61c91e'],[1,'#8a3baf00']];
function flare(c,x,y,size,cold,power=1){
 if(size<.3||power<=0)return;
 c.save();c.globalCompositeOperation='lighter';
 radial(c,x,y,size,cold?blueGlow:pale,power);
 c.translate(x,y);c.scale(1,.011);
 radial(c,0,0,size*2.9,cold?blueGlow:warmGlow,power*.66);
 c.restore();
}
function skyDome(images){
 // Spherical projection of distant light. Rows are evaluated in small blocks to
 // amortize the angle calculations while preserving the pinpoints in the sky.
 const tex=pixels(images.veil),stars=[],random=rng(34765);
 for(let i=0;i<2680;i++){
  const a=random()*TAU,y=random()*2-1,q=sqrt(1-y*y);stars.push([q*sin(a),y,q*cos(a),random(),random()]);
 }
 let last='',cache=newCanvas(1,1);
 // The distant, diffuse sky changes slowly. Draw its pinpoints separately
 // in screen space, at the physical resolution of each view.
 const pinpoints=new Float32Array(64000*5);
 for(let i=0;i<pinpoints.length;i+=5){
  const a=random()*TAU,y=random()*2-1,q=sqrt(1-y*y);
  pinpoints.set([q*sin(a),y,q*cos(a),random(),random()],i)
 }
 return (c,v)=>{
  const {look:L,right:R,up:U}=v;
  const ratio=min(1,sqrt(3100000/(v.w*v.h)));
  const w=Math.round(v.w*ratio),h=Math.round(v.h*ratio),f=v.f*ratio,cx=v.cx*ratio,cy=v.cy*ratio;
  const key=[w,h,f,cx,cy,...L,...U].join();
  if(last!==key){
   last=key;
   if(cache.width!==w||cache.height!==h){cache.width=w;cache.height=h}
   let x=cache.getContext('2d'),out=x.createImageData(w,h),dst=new Uint32Array(out.data.buffer),src=new Uint32Array(tex.data.buffer);
   const A=tex.w/TAU,bw=tex.w-1,s=16;
   for(let j=0;j<h;j++){
    const fx=L[0]*f+U[0]*(cy-j)-R[0]*cx,fy=L[1]*f+U[1]*(cy-j)-R[1]*cx,fz=L[2]*f+U[2]*(cy-j)-R[2]*cx;
    let a=A*atan2(fx,-fz)+tex.w*.5,b=tex.h*.5-A*atan2(fy,sqrt(fx*fx+fz*fz));
    for(let i=0;i<w;i+=s){
     let px=fx+R[0]*(i+s),pz=fz+R[2]*(i+s),u=A*atan2(px,-pz)+tex.w*.5,uv=tex.h*.5-A*atan2(fy+R[1]*(i+s),sqrt(px*px+pz*pz)),du=(u-a),dv=(uv-b)/s;
     if(du>tex.w*.5)du-=tex.w;if(du<-tex.w*.5)du+=tex.w;du/=s;
     let len=min(w-i,s);
     for(let k=0;k<len;k++){
      let x=a+du*k,y=b+dv*k,b0=((x|0)&bw)+min(tex.h-2,(y|0))*tex.w;
      let m=src[b0],n=src[b0+1],p=src[b0+tex.w],q=src[b0+tex.w+1];
      let xx=x-floor(x),yy=y-floor(y),f00=(1-xx)*(1-yy),f01=xx*(1-yy),f10=(1-xx)*yy,f11=xx*yy;
      let r=(m&255)*f00+(n&255)*f01+(p&255)*f10+(q&255)*f11;
      let g=((m>>8)&255)*f00+((n>>8)&255)*f01+((p>>8)&255)*f10+((q>>8)&255)*f11;
      let b1=((m>>16)&255)*f00+((n>>16)&255)*f01+((p>>16)&255)*f10+((q>>16)&255)*f11;
      dst[j*w+i+k]=0xff000000|r|(g<<8)|(b1<<16);
     }
     a=u;b=uv;
    }
   }
   x.putImageData(out,0,0);x.globalCompositeOperation='lighter';
   for(const star of stars){
    const z=dot(star,L);if(z<.2)continue;
    let px=cx+dot(star,R)*f/z,py=cy-dot(star,U)*f/z;
    if(px<0||px>w||py<0||py>h)continue;
    let l=star[3],r=star[4],size=pow(l,7);
    x.fillStyle=r>.73?'#ffcea6':r>.27?'#bcdcff':'#86b6fc';x.globalAlpha=.55+.4*l;
    x.fillRect(px,py,.76+size*.69,.76+size*.69);
    if(l>.78)radial(x,px+.5,py+.5,2+size*13,r<.7?blueGlow:pale,.39+size*.4);
    if(l>.974){
     x.globalAlpha=.35;x.fillRect(px-4*size+.5,py,8*size,.65);x.fillRect(px+.38,py-6*size+.5,.65,12*size);
    }
   }
   x.globalAlpha=1;x.globalCompositeOperation='source-over';
  }
  c.fillStyle='#02040a';c.fillRect(0,0,v.w,v.h);c.globalAlpha=.76;c.drawImage(cache,0,0,v.w,v.h);c.globalAlpha=1;
  const power=clamp(sqrt(v.w*v.h/2100000),.58,3.2),limit=min(pinpoints.length,5*floor(13500*power*power));
  const top=(c.band?.y||0)-15,bottom=top+c.canvas.height+30;
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<limit;i+=5){
   const a=pinpoints[i],b=pinpoints[i+1],d=pinpoints[i+2],z=a*L[0]+b*L[1]+d*L[2];
   if(z<.26)continue;
   const y=v.cy-(a*U[0]+b*U[1]+d*U[2])*v.f/z;if(y<top||y>bottom)continue;
   const x=v.cx+(a*R[0]+b*R[1]+d*R[2])*v.f/z;if(x<-12||x>v.w+12)continue;
   const l=pinpoints[i+3],r=pinpoints[i+4],sz=(.7+1.2*l**8)*sqrt(power);
   c.fillStyle=r>.86?'#ffd3ae':r>.32?'#c7ddff':'#769fdd';c.globalAlpha=.11+.61*l*l;
   c.fillRect(x-sz*.5,y-sz*.5,sz,sz);
   if(l>.972)radial(c,x,y,sz*3.5,r>.86?pale:blueGlow,.34);
  }c.restore();
 };
}
// Sample stellar emissivity into a three-dimensional point cloud. Each particle
// has an orbital plane position, height, tidal offset and three light channels.
function stellarField(im,n,kind){
 const {data}=pixels(im,n,n),a=new Float32Array(n*n*7),rand=rng(1208+kind);let k=0;
 const x0=kind===1?.487:.496,y0=kind===1?.485:.488;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let off=(j*n+i)*4,r=data[off],g=data[off+1],b=data[off+2],lum=(r+g+b)/3;
  if(lum<4)continue;
  let x=((i+.5)/n-x0)*2,y=(y0-(j+.5)/n)*2,rad=sqrt(x*x+y*y);
  let edge=1-step(.92,1.04,rad);if(edge<.01)continue;
  let bulge=exp(-rad*7),random=rand()+rand()+rand()-1.5;
  let turn=.06*sin(rad*13)+rad*rad*(kind===2?1.4:.05);
  let X=x*cos(turn)+y*sin(turn),Y=y*cos(turn)-x*sin(turn);
  let z=.019*sin(X*8+sin(Y*13))*sin(Y*5)+.022*rad*sin(Y*9+X*3)+random*(.003+.018*bulge+.004*rad);
  if(rand()<.065)z+=(rand()+rand()-1)*(.12+.15*bulge);
  let brightness=edge*(.89+.23*rand())*(.38+.62*step(.005,.34,rad))*(.56+.53*step(8,130,lum));
  a[k++]=X;a[k++]=Y;a[k++]=z;
  a[k++]=rand()-.5;
  if(kind===0){
   let d=1-step(.05,.46,rad);
   a[k++]=(r*(.66+.56*d)+.045*b)*brightness;a[k++]=(g*.96+b*.10)*brightness;
   a[k++]=(b*1.24+.065*r)*brightness;
  }else if(kind===1){
   a[k++]=r*1.13*brightness;a[k++]=(g*1.15+.16*r)*brightness;
   a[k++]=(b*1.22+.27*g+.064*r)*brightness;
  }else{
   a[k++]=(.61*r+.44*b)*brightness;a[k++]=(.67*g+.20*b)*brightness;a[k++]=(1.25*b+.39*r)*brightness;
  }
 }
 return {a:a.subarray(0,k),n};
}
function lightVolume(){
 let pix=new Float32Array(0),sparks=new Float32Array(75000),plane=newCanvas(1,1),ctx=plane.getContext('2d'),out;
 return function draw(c,cam,g,field,detail,t,tides){
  let {cx,cy,w,h,f,right,up,look}=cam,base=cam.view(g.pos);
  if(base[2]<-1.75*g.r)return;
  let {a,n}=field;
  let R=g.r,W=mul(g.n,R),net=g.mesh.slice();
  const cr=R/Gravity.radius[g.id],S=Gravity.S,N=Gravity.N;
  const U=g.u,V=g.v;
  for(let idx=0;idx<net.length;idx+=3){
   let x=net[idx]*cr,y=net[idx+1]*cr,z=net[idx+2]*cr;
   net[idx]=right[0]*x+right[1]*y+right[2]*z;
   net[idx+1]=up[0]*x+up[1]*y+up[2]*z;
   net[idx+2]=look[0]*x+look[1]*y+look[2]*z;
  }
  const scale=min(1,detail*(n*.81)/max(2,R*2*f/max(base[2],1)),.93*detail);

  // The screen footprint is clipped to the actual frustum.
  const radius=(R*1.55+R*g.stretch*1.7),z0=max(.1,base[2]);
  let extentX=radius*f/z0*(1+abs(base[0]/z0)),extentY=radius*f/z0*(1+abs(base[1]/z0));
  let ox=cx+base[0]*f/z0,oy=cy-base[1]*f/z0;
  const l=base[2]<radius?0:floor(max(0,ox-extentX)),top=base[2]<radius?0:floor(max(0,oy-extentY));
  const width=Math.ceil((base[2]<radius?w:min(w,ox+extentX))-l),height=Math.ceil((base[2]<radius?h:min(h,oy+extentY))-top);
  if(width<=2||height<=2)return;
  const d=min(max(scale,min(1,295/w)),sqrt(2250000/(width*height)));
  let sw=Math.ceil(width*d)+2,sh=Math.ceil(height*d)+2;
  if(plane.width<sw||plane.height<sh){
   const reset=max(plane.width,sw+32)*max(plane.height,sh+32)>2700000;
   plane.width=reset?sw+32:max(plane.width,sw+32);plane.height=reset?sh+32:max(plane.height,sh+32);
   out=ctx.createImageData(plane.width,plane.height);pix=new Float32Array(plane.width*plane.height*4);
  }
  let stride=plane.width;
  
  pix.fill(0,0,stride*sh*4);
  const xz=dot(W,right),yz=dot(W,up),zz=dot(W,look);
  const disperse=(tides?step(.34,.85,t):0)*.012*R;
  const x0=base[0],y0=base[1],z=base[2],foc=f*d,centerX=(cx-l)*d,centerY=(cy-top)*d;

  let count=0;
  const stars=n>480&&detail>.96&&R*f/z0>300;
  for(let i=0,m=a.length;i<m;i+=7){
   let x=(a[i]+1)*.5*N,y=(1-a[i+1])*.5*N,Z=a[i+2];
   if(x<0||y<0||x>=N||y>=N)continue;
   let ix0=x|0,iy0=y|0,nd=(ix0+iy0*S)*3,nd1=nd+3*S;
   let jx=x-ix0,jy=y-iy0,k0=(1-jx)*(1-jy),k1=jx*(1-jy),k2=(1-jx)*jy,k3=jx*jy;
   let dz=z+net[nd+2]*k0+net[nd+5]*k1+net[nd1+2]*k2+net[nd1+5]*k3+zz*Z;
   if(dz<=.2)continue;
   let k=foc/dz,px=centerX+k*(x0+disperse*a[i+3]+net[nd]*k0+net[nd+3]*k1+net[nd1]*k2+net[nd1+3]*k3+xz*Z);
   let py=centerY-k*(y0+disperse*(a[i+2]*55%1)+net[nd+1]*k0+net[nd+4]*k1+net[nd1+1]*k2+net[nd1+4]*k3+yz*Z);
   if(px<0||py<0||px>=sw-1||py>=sh-1)continue;
   let ix=px|0,iy=py|0,fx=px-ix,fy=py-iy,index=(ix+iy*stride)*4,r=a[i+4],b=a[i+6],green=a[i+5];
   // Luminous samples retain the subpixel position of their own tidal mesh.
   if(stars&&count<sparks.length&&a[i+3]>.455&&r+b+green>123){
    sparks[count++]=l+px/d;sparks[count++]=top+py/d;sparks[count++]=(r+b+green)*.0015
   }
   let weight=(1-fx)*(1-fy);
   pix[index]+=r*weight;pix[index+1]+=green*weight;pix[index+2]+=b*weight;pix[index+3]+=weight;
   index+=4;weight=fx*(1-fy);
   pix[index]+=r*weight;pix[index+1]+=green*weight;pix[index+2]+=b*weight;pix[index+3]+=weight;
   index+=(stride-1)*4;weight=(1-fx)*fy;
   pix[index]+=r*weight;pix[index+1]+=green*weight;pix[index+2]+=b*weight;pix[index+3]+=weight;
   index+=4;weight=fx*fy;
   pix[index]+=r*weight;pix[index+1]+=green*weight;pix[index+2]+=b*weight;pix[index+3]+=weight;
  }
  const dst=out.data,theta=abs(dot(g.n,look)),gain=(g.id===2?.84:1.005)*(1-.49*g.merger)*(.99+.16*(1-theta))*(1-.29*gauss(t,.547,.062));
  const k2=clamp(n*z0/(R*2*foc),.52,5)**2;
  for(let y=0;y<sh;y++){
   let from=y*stride*4,end=from+sw*4;
   for(let i=from;i<end;i+=4){
    let weight=pix[i+3];
    let fac=gain/(weight*.94+.07*k2+.052);
    dst[i]=pix[i]*fac;dst[i+1]=pix[i+1]*fac;dst[i+2]=pix[i+2]*fac;dst[i+3]=255;
   }
  }
  ctx.putImageData(out,0,0,0,0,sw,sh);
  // Clear the resampling gutter after the footprint shrinks as the camera moves.
  ctx.clearRect(sw,0,1,sh+1);ctx.clearRect(0,sh,sw+1,1);
  c.drawImage(plane,0,0,sw,sh,l,top,sw/d,sh/d);
  if(count){
   c.save();c.fillStyle=['#c5deff','#ffdda2','#ebc8ff'][g.id];
   const sc=clamp(sqrt(min(w,h)/1600),.65,1.75);
   for(let i=0;i<count;i+=3){
    const lux=sparks[i+2],size=sc*(.54+lux);
    c.globalAlpha=clamp(lux*.48,.085,.68);
    c.fillRect(sparks[i],sparks[i+1],size,size)
   }c.restore()
  }
  if(z>.6){
   let r=R*f/z;
   radial(c,ox,oy,r*.77,[blueGlow,warmGlow,violet][g.id],.30*(1-.54*g.merger));
   flare(c,ox,oy,r*.173,g.id===0,.82*(1-.48*g.merger));
  }
 };
}
// Analytic local ray/sphere intersections, planet-fixed lat/long, phase lighting,
// limb scattering and planet/ring mutual shadows. Quantized tile cache for small moons.
const ATAN=new Float32Array(4097), ASIN=new Float32Array(4097);
for(let i=0;i<=4096;i++){ATAN[i]=atan2(i/4096,1);ASIN[i]=Math.asin(i/2048-1)}
function fastAtan(y,x){
 let a=abs(y),b=abs(x);
 let t=a>b?PI*.5-ATAN[(b/a*4096)|0]:ATAN[(a/b*4096)|0];
 if(x<0)t=PI-t;return y<0?-t:t;
}
function planetRaster(textures){
 let cache=new Map();
 const rings=new Float32Array(4096);
 const seed=rng(8244),relief=new Float32Array(256*256);
 for(let i=0;i<relief.length;i++)relief[i]=seed()-.5;
 function grain(x,y){
  const a=floor(x),b=floor(y),i=a&255,j=(a+1)&255,v=(b&255)<<8,q=((b+1)&255)<<8;
  const dx=smooth(x-a),dy=smooth(y-b);
  return mix(mix(relief[v+i],relief[v+j],dx),mix(relief[q+i],relief[q+j],dx),dy)
 }
 function sample(data,j,a,b,d,x,y,ch=0){
  return mix(mix(data[j+ch],data[a+ch],x),mix(data[b+ch],data[d+ch],x),y)
 }
 let tile,accelerator;
 for(let i=0;i<4096;i++){
  let x=i/4096,r=1.27+1.17*x;
  rings[i]=(.7+.08*sin(r*28)+.12*cos(r*45)+.065*cos(r*163)+.062*cos(r*381)+.09*sin(r*641)+.07*sin(r*4096))*
    (1-.92*step(1.933,1.955,r)*(1-step(2.02,2.03,r)))*(1-.77*step(2.218,2.229,r)*(1-step(2.24,2.26,r)))*
    (.2+.77*step(1.45,1.52,r))*(1-.42*step(2.04,2.065,r))*step(1.27,1.32,r)*(1-step(2.36,2.43,r));
 }
 function render(c,b,cam,s,pr,detail){
  if(pr.z<=0)return;
  let D=len(sub(cam.eye,b.pos));if(D<=b.r)return;
  const r=b.r*pr.k*min(1.45,1/sqrt(1-(b.r/D)**2));
  let fR=b.rings?2.52:b.stretch?1.56:1.17;
  let left=pr.x-r*fR,top=pr.y-r*fR,side=r*fR*2;
  if(left>cam.w||top>cam.h||left+side<0||top+side<0||r<.2)return;
  // For near planets evaluate only the portion inside the camera frustum.
  // Large views are ray traced in strips without a full-diameter backing store.
  const exact=detail>=1&&side>420,band=c.band?.y||0;
  let n=exact?Math.max(16,Math.ceil(side)):max(16,min(detail<.8?320:detail<1?640:1024,Math.ceil(side*detail/32)*32));
  const px=exact?1:side/n;
  let ix0=exact?max(0,floor(-left/px)-1):0,ix1=exact?min(n,Math.ceil((cam.w-left)/px)+1):n;
  let iy0=exact?max(0,floor((band-top)/px)-1):0,iy1=exact?min(n,Math.ceil((band+c.canvas.height-top)/px)+1):n;
  if(ix0>=ix1||iy0>=iy1)return;
  const N=unit(sub(cam.eye,b.pos)),T=unit(cross(cam.up,N)),B=cross(N,T);
  const sun=unit(sub(b.sun||[1,6,5],b.pos)),vSun=unit(add(sun,[0,.13,.04]));
  const Lx=dot(T,vSun),Ly=dot(B,vSun),Lz=dot(N,vSun);
  const axis=[-sin(b.tilt)*.965,cos(b.tilt)*.965,b.rings?-.57:.26],na=unit(axis);
  const equator=unit(cross(na,[0,0,1])),other=cross(equator,na);
  const ax=dot(na,T),ay=dot(na,B),az=dot(na,N),ux=dot(equator,T),uy=dot(equator,B),uz=dot(equator,N),vx=dot(other,T),vy=dot(other,B),vz=dot(other,N);
  if(render.live&&!b.rings&&r>=34&&!c.band&&typeof planetGPU==='function'){
   try{
    if(accelerator===undefined)accelerator=planetGPU(textures);
    if(accelerator){
     const dir=b.axis||UP;
     if(accelerator(c,b,pr,r,cam,{
      axis:[ax,ay,az],meridian:[ux,uy,uz],east:[vx,vy,vz],sun:[Lx,Ly,Lz],
      pull:[dot(dir,T),dot(dir,B),dot(dir,N)]
     },s.t)){render.gpu=true;return}
    }
   }catch(e){accelerator=null;console.warn('Using software planet shading',String(e))}
  }
  let tex=textures[b.tex],data=tex.data,tw=tex.w,th=tex.h,atm=b.atm;
  const sw=ix1-ix0,sh=exact?min(384,iy1-iy0):n;
  let res=exact?tile:cache.get(b.id);
  if(!res||res.w<sw||res.h<sh||!exact&&res.n!==n){
   const w=exact?Math.ceil(sw/256)*256:sw,h=exact?384:sh;
   if(res)res.canvas.width=1;
   let canvas=newCanvas(w,h),g=canvas.getContext('2d');res={n,w,h,g,canvas,p:g.createImageData(w,h)};
   if(exact)tile=res;else cache.set(b.id,res)
  }
  let quant=r<90?30:80;
  // The tidal ellipsoid expands along the dominant perturber axis, with two
  // transverse scales chosen to preserve volume. Intersect each view ray analytically.
  const stretch=b.stretch||0,dir=b.axis||UP,bx=dot(dir,T),by=dot(dir,B),bz=dot(dir,N);
  const minor=1+stretch,delta=1/(minor*minor)-minor,zz=minor+delta*bz*bz,root=sqrt(minor),offset=1/minor-root;
  const key=[b.spin,b.heat||0,Lx,Ly,Lz,ax,az,uz,vx,stretch,bx,by,bz,b.wave||0].map(x=>Math.round(x*quant)).join();
  for(let first=iy0;first<iy1;first+=sh){
   const rows=min(sh,iy1-first);
   if(exact||res.key!==key){
   res.key=key;
   const out=res.p.data,st=fR*2/n;
   let warm=b.tex==='magma',water=b.tex==='ocean',gas=b.tex==='gas',rock=b.tex==='basalt',heat=b.heat||0;
   const Xx=tw/TAU,rotation=((b.spin%TAU)+TAU*2)/TAU*tw,ndotl=dot(na,vSun);
   let normHalf=1/sqrt(max(.0001,2+2*Lz)),shift=(s.t-.28)*5;
   for(let iy=first;iy<first+rows;iy++){
    let Y=fR-(iy+.5)*st,y2=Y*Y;
    for(let ix=ix0;ix<ix1;ix++){
     let x=(ix+.5)*st-fR,y=Y,d2=x*x+y2,off=((iy-first)*res.w+ix-ix0)*4,cr=0,cg=0,cb=0,alpha=0;
     let cz=0;
     if(stretch){
      const v=x*bx+y*by;cz=-delta*bz*v/zz;
      d2=minor*d2+delta*v*v-zz*cz*cz;
     }
     let z=0,inside=d2<1;
     if(inside){
      z=sqrt(1-d2);
      if(stretch){
       let depth=cz+z/sqrt(zz),a=(x*bx+y*by+depth*bz)*offset;
       x=root*x+a*bx;y=root*y+a*by;z=max(.001,root*depth+a*bz)
      }
      const d=x*Lx+y*Ly+z*Lz;
      let landx=ux*x+uy*y+uz*z,landy=ax*x+ay*y+az*z,landz=vx*x+vy*y+vz*z;
      const U=((rotation+(exact?atan2(landx,landz):fastAtan(landx,landz))*Xx)%tw);
      const V=clamp((.5-(exact?Math.asin(clamp(landy,-1,1)):ASIN[clamp((landy*2048+2048)|0,0,4096)])/PI)*th,0,th-1);
      const u=U|0,vv=V|0,du=U-u,dv=V-vv;
      let j=4*(vv*tw+u),a=data[j],e=data[j+1],k=data[j+2],micro=0;
      if(exact){
       const right=u===tw-1?j-4*u:j+4,down=vv===th-1?0:4*tw;
       a=sample(data,j,right,j+down,right+down,du,dv);e=sample(data,j,right,j+down,right+down,du,dv,1);k=sample(data,j,right,j+down,right+down,du,dv,2);
       // Band-limited mineral and cloud structure stays fixed in body coordinates.
       const fine=clamp((r-164)/900),m=U*4096/tw,h=V*2048/th;
       if(fine>0)micro=fine*(grain(m,h)+.66*grain(2*m,2*h)+.43*grain(4*m,4*h));
      }
      let light=sqrt(max(0,d+.025))*(water?1.15:1.12),amb=gas?.082:rock?.082:.062;
      if(b.rings&&abs(ndotl)>.002){
       let dist=-landy/ndotl,r2=1+dist*dist+2*dist*d;
       if(dist>0&&r2>1.6129&&r2<5.9536)light*=1-.82*rings[((sqrt(r2)-1.27)*3500)|0];
      }
      let lim=1-z,lim2=lim*lim,lim4=lim2*lim2;
      let haze=((water?75:32)*lim2+139*lim4+68*lim4*lim4)*clamp((d+.23)*3.6,.035,1);
      if(rock)haze*=.17;
      let fire=0,spec=0;
      if(warm){fire=clamp((a-e*1.28-17)*.009,0,1)*.94+heat*.86;haze+=heat*(lim4*188+15)}
      if(water){
       if(k>e*1.17&&a<82)spec=168*pow(clamp((d+z)*normHalf),94);
       // Add the blue, illuminated atmospheric path near the terminator.
       haze+=(24*max(0,.8-d)+30*lim)*clamp((d+.12)*6.2);
      }
      if(rock||warm||b.tex==='desert'){
       let jj=u+1===tw?j-4*u:j+4;
       const bump=exact?mix(data[jj]-data[j],data[u+2>=tw?j-4*u:jj+4]-data[jj],du):data[jj]-a;
       light*=clamp(1+(bump*.012+.26*micro)*(1-light*.48),.45,1.52);
      }
      if(exact)light*=1+micro*(water?.122:gas?.042:.18);
      cr=a*b.tint[0]*(light+amb+fire)+haze*atm[0]+spec+3+heat*36;
      cg=e*b.tint[1]*(light*.983+amb+fire*.93)+haze*atm[1]+spec*.88+4+heat*10;
      cb=k*b.tint[2]*(light*.98+amb*1.35+fire*.46)+haze*atm[2]+spec*.75+8;
      if(water&&b.wave>0){
       // The moving crests use angular distance from both sub-perturber points.
       const arc=abs(x*bx+y*by+z*bz),surf=step(.1,.88,arc),wrinkle=sin(31*landx+2*sin(53*landy)+18*shift)+.5*sin(130*landz);
       const wave=sin(74*arc-shift*41+wrinkle*.82),foam=step(.82,1,wave)*step(.05,.48,k/255)*clamp((k-a)/80)*b.wave*surf;
       const flecks=exact?clamp(.47+.96*micro):(((u*1193+vv*7537)^(vv*17+u*331))&127)/127;
       const h=foam*(96+146*flecks)*clamp(d+.46,.16,1);
       cr+=h;cg+=h*1.1;cb+=h*1.17;
      }
      if(water&&b.breakage>0){
       const magma=textures.magma,hot=magma.data,u2=U*magma.w/tw,v2=V*magma.h/th;
       let J=4*((v2|0)*magma.w+(u2|0)),hotR=hot[J],hotG=hot[J+1],hotB=hot[J+2];
       if(exact){
        const right=(u2|0)===magma.w-1?J-4*(u2|0):J+4,down=(v2|0)===magma.h-1?0:4*magma.w;
        hotR=sample(hot,J,right,J+down,right+down,u2%1,v2%1)+16*micro;
        hotG=sample(hot,J,right,J+down,right+down,u2%1,v2%1,1);hotB=sample(hot,J,right,J+down,right+down,u2%1,v2%1,2);
       }
       const w=step(.04,1,b.breakage*1.42+(hotR/255-.72)*.86);
       cr=mix(cr,hotR*(light+1.35)+38,w);cg=mix(cg,hotG*(light+1.12)+10,w);cb=mix(cb,hotB*(light+.67),w);
      }
      if(water&&!b.axis&&d<-.035&&k<e*1.08&&a>25&&e>27&&k<110){
       let city=(((u*5101+vv*15391)^(vv*29+u*137))&511);
       if(city>482){cr+=118;cg+=68;cb+=19}
      }
      alpha=clamp((1-d2)*.48/st);
     }else if(d2<1.35&&!rock){
      let q=d2-1,halo=(.52*exp(-q*42)+.143*exp(-q*13)+.27*exp(-q*172))*clamp((x*Lx+y*Ly+.1)*1.82,.035,1);
      cr=atm[0]*302+29;cg=atm[1]*302+10;cb=atm[2]*302+9;alpha=halo*(water?1:.58);
     }
     if(b.rings&&abs(az)>.002){
      let zR=-(ax*x+ay*y)/az,r2=d2+zR*zR;
      if((!inside||zR>z)&&r2>=1.6129&&r2<5.9536){
       let rr=sqrt(r2),op=rings[((rr-1.27)*3500)|0];
       let ls=x*Lx+y*Ly+zR*Lz;
       let shade=(ls<0?mix(.09,1,step(.88,1.10,r2-ls*ls)):1)*(.67+.32*abs(ndotl));
       let val=shade*(.68+.46*op);
       let combined=max(.0001,op+alpha*(1-op)),k=op/combined;
       cr=mix(cr,248*val,k);cg=mix(cg,212*val,k);cb=mix(cb,170*val,k);alpha=combined;
      }
     }
     out[off]=cr;out[off+1]=cg;out[off+2]=cb;out[off+3]=alpha*255;
    }
   }
   res.g.putImageData(res.p,0,0,0,0,sw,rows);
   }
   if(exact){
    // Pixel-aligned strips avoid filter seams across a planet's terminator.
    c.drawImage(res.canvas,0,0,sw,rows,Math.round(left)+ix0,Math.round(top)+first,sw,rows)
   }else c.drawImage(res.canvas,left,top,side,side);
  }
 }
 return render;
}
// Seeded low-poly geodesic rock meshes. A local height field, cratered surface
// normals, changing two-source lighting and a depth buffer produce the atlas.
function stoneAtlas(tex){
 const maps=[],rand=rng(77);
 const n=118;
 for(let i=0;i<18;i++){
  let canvas=newCanvas(n,n),g=canvas.getContext('2d'),p=g.createImageData(n,n),depth=new Float32Array(n*n).fill(-30),data=p.data;
  let shape=.62+rand()*.31,th=rand()*TAU;
  const point=(u,v)=>{
   let a=TAU*u,b=PI*(v-.5),x=cos(a)*cos(b),z=sin(a)*cos(b),y=sin(b);
   let value=tex.data[4*(((u*530+137*i)|0)%tex.w+(((v*350+i*317)|0)%tex.h)*tex.w)]/255;
   let r=.78+.098*sin(3.9*x+3*y+th)*cos(6*z+th)+.085*cos(9*y+th+4*z)*sin(x*7+th)+.046*sin(17*x+9*y+4*z)+.154*(value-.5);
   return [(1+r*x)*n/2,(1+y*r*shape)*n/2,z*r,value];
  };
  function tri(a,b,d){
   let ab=sub(b,a),ac=sub(d,a);ab[2]*=n/2;ac[2]*=n/2;
   let N=unit(cross(ab,ac));if(N[2]<0)N=mul(N,-1);
   let light=clamp(-N[0]*.57-N[1]*.78+N[2]*.18),back=clamp(.55*N[0]+.6*N[1]-.24*N[2]);
   let slope=ab[0]*ac[1]-ac[0]*ab[1];if(abs(slope)<.000001)return;
   let x1=max(0,floor(min(a[0],b[0],d[0]))),x2=min(n,max(a[0],b[0],d[0])),y1=max(0,floor(min(a[1],b[1],d[1]))),y2=min(n,max(a[1],b[1],d[1]));
   for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){
    let h=((x-a[0])*ac[1]-(y-a[1])*ac[0])/slope,k=(-(x-a[0])*ab[1]+(y-a[1])*ab[0])/slope;
    if(h<0||k<0||h+k>1)continue;
    let z=a[2]+(h*ab[2]+k*ac[2])*2/n,j=y*n+x;if(depth[j]>z)continue;depth[j]=z;
    let q=(.28+a[3]+.38*rand())*(1.08-.21*z),bri=(.056+.83*light)*q;
    data[j*4]=bri*167+19*back;data[j*4+1]=bri*139+29*back;data[j*4+2]=bri*117+51*back+3;data[j*4+3]=255;
   }
  }
  let last;
  for(let y=0;y<=38;y++){
   const cur=[];for(let x=0;x<=72;x++){
    cur.push(point(x===72?0:x/72,y/38));if(x&&y){tri(last[x-1],last[x],cur[x]);tri(last[x-1],cur[x],cur[x-1])}
   }last=cur;
  }
  g.putImageData(p,0,0);maps.push(canvas);
 }
 return maps;
}
function buildTrails(){
 const R=rng(54789);
 let filaments=[],debris=[],ejecta=[];
 const gaussian=()=>R()+R()+R()+R()-2;
 for(let i=0;i<3200;i++){
  let t=R(),stream=i%3,uv=gaussian(),bend=gaussian(),k=R();
  filaments.push([t,stream,uv,bend,k,R()]);
 }
 for(let i=0;i<1690;i++){
  let a=R()*TAU,b=R()*2-1,h=sqrt(1-b*b),f=.4+R()*R()*1.7;
  ejecta.push([sin(a)*h*f,b*f*.65,cos(a)*h*f,R(),R(),R()]);
 }
 for(let i=0;i<5000;i++)R(); // Keep the seeded rock distribution independent of the impact.
 for(let i=0;i<542;i++){
  let lane=i%3,u=R(),z=8+R()*16,sc=(36-z)/36;
  let x=(u-.5)*46,y=lane===0?(-10+4.5*sin(u*4-.8)+3.05*u):lane===1?(10.4-15*u+3.3*sin(u*4.2)):(-10+6*u+3*sin(u*6+3));
  let sz=.018+.12*pow(R(),5)+.18*pow(R(),22);
  if(lane===1)sz*=.46;
  debris.push([(x+gaussian()*2)*sc,(y+gaussian()*2.1)*sc,z,sz,i%18,R()*TAU,gaussian()*11,lane]);
 }
 for(let k of [[-5.13,1.85,27,.36,4],[3.92,-2.46,28,.47,11],[4.17,2.09,28,.215,8],[-1,-1.18,28,.115,12],[2.5,-2.78,25,.23,7],[-5.59,1.99,27,.174,2],[7.09,.47,23,.124,1],[-6.74,-1.49,25,.31,2]])debris.push([...k,R()*TAU,gaussian()*9,3]);
 return {filaments,debris,ejecta};
}
// The bright individual stars sit on the same integrated sheet as the fainter disk.
function streams(c,v,s,stars,density){
 const cols=['#c0ddff','#ffce96','#e5d7ff'];
 for(const g of s.galaxies){
  let mesh=g.mesh,n=Gravity.N,L=Gravity.S;
  c.fillStyle=cols[g.id];
  for(let i=0;i<stars.length*density;i++){
   const [theta,j,uz,bz,k,r]=stars[i];if(j!==g.id)continue;
   let x=.5*n*(1+cos(theta*TAU)*k),y=.5*n*(1+sin(theta*TAU)*k);
   let a=3*((x|0)+L*(y|0)),b=a+L*3,fx=x-(x|0),fy=y-(y|0);
   let u=(1-fx)*(1-fy),vv=fx*(1-fy),w=(1-fx)*fy,l=fx*fy;
   let p=[...g.pos];
   for(let d=0;d<3;d++)p[d]+=(mesh[a+d]*u+mesh[a+d+3]*vv+mesh[b+d]*w+mesh[b+d+3]*l)*g.r/Gravity.radius[g.id]+g.n[d]*uz*.46;
   let pr=v.project(p);
   if(pr.z<.2||pr.x<0||pr.x>v.w||pr.y<0||pr.y>v.h)continue;
   let size=clamp(pr.k*.036,.72,2.4)*(.73+1.05*pow(r,8));c.globalAlpha=(.14+r*.58)*(.36+.64*k);
   c.fillRect(pr.x,pr.y,size,size);
   if(r>.987)radial(c,pr.x,pr.y,5*size,g.id===1?warmGlow:blueGlow,.7);
  }
 }
 c.globalAlpha=1;
}
function drawStarTracks(c,v,s,tides){
 // Work in each core's translating frame. This keeps an isolated circular
 // orbit circular even while that entire galaxy moves on the sky.
 const scale=clamp(min(v.w/780,v.h/500),.63,2.1),n=20;
 c.save();c.lineCap='round';
 for(let i=0;i<2;i++){
  const g=s.galaxies[i],col=i===0?'#78d5ff':'#ffb861',glow=i===0?blueGlow:warmGlow;
  for(let j of Gravity.tracked[i]){
   let prev;
   for(let k=0;k<=n;k++){
    const u=k/n,t=s.t-min(.18,s.t)*(1-u);
    const pos=v.project(add(g.pos,Gravity.tracer(i,j,t,tides)));
    if(prev&&prev.z>.5&&pos.z>.5){
     c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(pos.x,pos.y);
     c.globalAlpha=u*.36;c.strokeStyle='#00061a';c.lineWidth=scale*(1.9+u*2);c.stroke();
     c.globalAlpha=u*.92;c.strokeStyle=col;c.lineWidth=scale*(.6+1.12*u);c.stroke();
    }
    prev=pos;
   }
   if(prev.z<.5)continue;
   c.globalAlpha=1;
   radial(c,prev.x,prev.y,16*scale,glow);
   c.fillStyle='#fff';c.strokeStyle=col;c.lineWidth=scale*1.25;
   c.beginPath();c.arc(prev.x,prev.y,2.22*scale,0,TAU);c.fill();c.stroke();
  }
 }
 c.restore();
}
function drawTides(c,v,s){
 c.save();
 const sz=clamp(v.w/1120,.74,1.45);
 for(let i=0;i<2;i++){
  let g=s.galaxies[i],mesh=g.mesh,sc=g.r/Gravity.radius[i];
  // The two prominent vectors at the nuclei are their mutual pull. The
  // smaller vectors below are differential accelerations in the disk.
  if(v.mode==='wide'){
   let pos=v.project(g.pos),other=v.project(s.galaxies[1-i].pos),a=Gravity.corePull(i,s.t);
   let dx=other.x-pos.x,dy=other.y-pos.y,gap=Math.hypot(dx,dy);
   let r=6*sz,dist=min(gap*.453,(16+Math.log1p(len(a)*.019)*16)*sz);
   if(pos.z>.5&&other.z>.5&&dist>r*2.3){
    c.save();c.translate(pos.x,pos.y);c.rotate(atan2(dy,dx));
    c.beginPath();c.arc(0,0,r,0,TAU);c.moveTo(r,0);c.lineTo(dist,0);
    c.lineTo(dist-7*sz,-5*sz);c.moveTo(dist,0);c.lineTo(dist-7*sz,5*sz);
    c.lineJoin='round';c.lineCap='round';c.lineWidth=6*sz;c.strokeStyle='#020915ef';c.stroke();
    c.lineWidth=3.1*sz;c.strokeStyle=i===0?'#89dcff':'#ffbd66';c.stroke();c.restore();
   }
  }
  for(let idx=0;idx<10;idx++){
   let theta=TAU*idx/10,nd=(Math.round(32+cos(theta)*23)+Gravity.S*Math.round(32+sin(theta)*23))*3;
   let p=[mesh[nd],mesh[nd+1],mesh[nd+2]],force=Gravity.tide(i,p,s.t),pos=add(g.pos,mul(p,sc));
   let start=v.project(pos),end=v.project(add(pos,mul(unit(force),.3)));
   if(start.z<=.5||end.z<=.5)continue;
   let dx=end.x-start.x,dy=end.y-start.y,k=sqrt(dx*dx+dy*dy);
   if(k<.1)continue;
   let dist=clamp(Math.log(1+len(force)*.028)*12+8,9,52)*sz*clamp(k/(start.k*.24),.44,1);
   let a=atan2(dy,dx),size=min(dist*.4,5*sz);
   c.save();c.translate(start.x,start.y);c.rotate(a);
   c.beginPath();c.moveTo(0,0);c.lineTo(dist,0);c.lineTo(dist-size,-size*.64);c.moveTo(dist,0);c.lineTo(dist-size,size*.64);
   c.lineJoin='round';c.lineCap='round';c.lineWidth=3.75*sz;c.strokeStyle='#070d1df0';c.stroke();
   c.lineWidth=1.72*sz;c.strokeStyle=i===0?'#a4e1ff':'#ffd397';c.stroke();c.restore();
  }
 }
 c.restore();
}
function rockQueue(v,s,debris,queue){
 let t=s.t-.28;
 for(let obj of debris){
  let [x,y,z,r,id,a,spin,lane]=obj;if(v.mode==="surface"&&lane===3)continue;
  let u=t*(lane===1?-1:1),d=1+s.stretch*.24;
  let pos=[x+u*(3.2+spin*.39),y+sin(u*7+x*.57)*u*(2+lane),z+u*(spin*.9)];
  let p=v.project(pos);
  let rr=p.k*r*d;if(p.z<.38||rr<.41||rr>v.h*.7||p.x+rr<0||p.x-rr>v.w||p.y+rr<0||p.y-rr>v.h)continue;
  queue.push({z:p.z,rock:id,pr:p,r:rr,a:a+t*spin});
 }
}
function explosion(c,v,s,fx,rocks,layer){
 let dt=s.t-.538;
 if(dt<0)return;
 let p=v.project(s.event);if(p.z<.1)return;
 const dur=sqrt(dt)*10.7,brightness=step(.0,.012,dt)*(1-step(.12,.37,dt)),flash=gauss(dt,.017,.016)*step(0,.007,dt);
 if(layer===0&&brightness>.005){
  flare(c,p.x,p.y,p.k*(4+13*dur/8),false,brightness*.52);
  c.save();c.translate(p.x,p.y);c.rotate(-.30);c.scale(1,.22);
  c.lineWidth=max(.5,p.k*.032);c.strokeStyle='#ffbc70';c.globalAlpha=flash*.68;c.beginPath();c.arc(0,0,dur*p.k*1.61,0,TAU);c.stroke();c.restore();
 }
 for(let [x,y,z,k,u,r] of fx){
  if((z>0)!==(layer===1))continue;
  let a=v.project([s.event[0]+x*dur,s.event[1]+y*dur-.9*dt,s.event[2]+z*dur]);
  if(a.z<.5||a.x<0||a.x>v.w||a.y<0||a.y>v.h)continue;
  let rad=clamp(a.k*(.011+pow(k,12)*.053),.6,18);
  if(k>.88){c.globalAlpha=step(.0,.012,dt);c.drawImage(rocks[floor(u*18)],a.x-rad,a.y-rad,rad*2,rad*2)}
  if(brightness<.01)continue;
  c.globalAlpha=clamp((.12+.89*r)*brightness*1.5);c.fillStyle=r>.67?'#ffedbb':r>.35?'#ffab41':'#ff5317';
  c.beginPath();c.arc(a.x,a.y,rad*.48,0,TAU);c.fill();
  if(r>.9||k>.93)radial(c,a.x,a.y,rad*6,warmGlow,.77);
 }
 c.globalAlpha=1;if(layer===1&&flash>.003)flare(c,p.x,p.y,p.k*4.45,false,flash);
}
function groundPlane(im){
 // Project the panorama onto the inside of a cylinder. Only the valley below the
 // ridge occludes the live sky. Material alpha is calculated at the skyline.
 const {w,h,data}=pixels(im),c=newCanvas(w,h),g=c.getContext('2d'),p=g.createImageData(w,h);
 p.data.set(data);
 for(let i=0;i<w;i++){
  let found=false;
  for(let j=0;j<h;j++){
   let k=4*(j*w+i),e=max(data[k],data[k+1],data[k+2]);
   if(j>h*.17&&(data[k+2]>32&&data[k+2]>data[k]*.7||e>151||j>h*.67))found=true;
   if(!found)p.data[k+3]=clamp((e-3)*2.2,0,199);
  }
 }
 g.putImageData(p,0,0);
 let mirror;return (ctx,v,s,repeat)=>{
  let ang=2*Math.asin(Math.sin(v.yaw*.5)),dir=v.look;
  const horizon=v.cy+v.f*dir[1]/max(.25,sqrt(1-dir[1]*dir[1])),size=v.f*1.98;
  const height=size*h/w;
  ctx.save();
  const span=1.78;
  let y=horizon+v.f*.184,base=y-.77*height;
  // The lake reflects the pixels currently above the ridge.
  if(y<v.h&&y>0){
   const at=ctx.band?.y||0,lo=max(at,Math.floor(y)),hi=min(ctx.canvas.height+at,Math.ceil(2*y));
   if(hi>lo){
    const a=max(0,floor(2*y-hi)-1),b=min(v.h,Math.ceil(2*y-lo)+1);
    const height=b-a;
    if(!mirror)mirror=newCanvas(1,1);
    if(mirror.width!==v.w||mirror.height!==height){mirror.width=v.w;mirror.height=height}
    const g=mirror.getContext('2d');
    if(ctx.band){g.save();g.translate(0,-a);g.band={width:v.w,height:v.h,y:a};repeat(g);g.restore()}
    else g.drawImage(ctx.canvas,0,a,v.w,height,0,0,v.w,height);
    ctx.fillStyle='#040711';ctx.fillRect(0,y,v.w,v.h-y);
    ctx.save();ctx.beginPath();ctx.rect(0,y,v.w,v.h-y);ctx.clip();
    ctx.translate(0,2*y);ctx.scale(1,-1);ctx.globalAlpha=.59;ctx.drawImage(mirror,0,a);ctx.restore();
   }
  }
  for(let k=-4;k<=4;k++){
   let x0=v.cx+size*(k-.5-ang/span);
   if(x0>v.w||x0+size<0)continue;
   ctx.save();ctx.translate(x0,0);
   if(k%2!==0){ctx.translate(size,0);ctx.scale(-1,1)}
   let split=Math.ceil(h*.766);ctx.drawImage(c,0,0,w,split,0,base,size,height*split/h+.5);
   ctx.globalAlpha=.65;ctx.drawImage(c,0,split,w,h-split,0,base+height*split/h,size,height*(1-split/h));ctx.restore();
  }
  let grd=ctx.createLinearGradient(0,y-8,0,y+height*.36);
  grd.addColorStop(0,'#03060900');grd.addColorStop(.61,'#020407b9');grd.addColorStop(.72,'#020407');grd.addColorStop(1,'#020407');
  ctx.fillStyle=grd;ctx.fillRect(0,y-8,v.w,max(0,v.h-y+8));ctx.restore();
 };
}
function makeScene(images){
 let sky=skyDome(images),ground=groundPlane(images.ridge),volume=lightVolume(),clouds=new Map(),textures={},particles=buildTrails();
 for(const s of ['ocean','gas','desert','magma','basalt','ice'])textures[s]=pixels(images[s]);
 let renderPlanet=planetRaster(textures),rocks=stoneAtlas(textures.basalt);
 // Release source bitmaps once their pixels have been copied. The spiral maps
 // stay available for the density levels that are generated on demand.
 for(const key of ['veil','ridge','ocean','gas','desert','magma','basalt','ice'])images[key].close?.();
 let large=false;
 function field(kind,budget){
  let n=budget===-1?112:budget===-2?186:[[336,304,208],[610,536,338],large?[1254,1220,702]:[974,872,536]][budget][kind],k=kind+'-'+n;
  if(!clouds.has(k)){
   if(n>=872)for(let [id,item] of clouds)if(id.startsWith(kind+'-')&&item.n>=872)clouds.delete(id);
   clouds.set(k,stellarField(kind===1?images.ember:images.ion,n,kind))
  }
  return clouds.get(k)
 }
 let pane,pc;
 function compare(c,opts){
  // Draw into one reusable surface. Both halves share time, camera, texture
  // samples, tracer identities and core motion. Only differential gravity differs.
  const {width:w,height:h}=c.band||c.canvas,{stacked,top,bottom,label}=opts.split;
  const first=Math.round(top*h),space=Math.max(2,Math.round((bottom-top)*h));
  const pw=stacked?w:Math.max(1,floor(w/2)),ph=stacked?floor(space/2):space;
  const head=Math.min(floor(ph*.24),Math.round(h*label)),vh=ph-head;
  const offset=c.band?.y||0,phigh=c.band?c.canvas.height:vh;
  if(!pane)pane=newCanvas(pw,phigh);
  if(pane.width!==pw||pane.height!==phigh){pane.width=pw;pane.height=phigh}
  if(!pc)pc=pane.getContext('2d',{alpha:false});
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.fillStyle='#040710';c.fillRect(0,0,w,h);
  let targets=[],ratios=[];
  for(let n=0;n<2;n++){
   const left=stacked?0:pw*n,y=first+head+(stacked?n*ph:0);
   pc.save();
   pc.band=c.band?{width:pw,height:vh,y:offset}:null;
   pc.translate(0,-offset);
   const shot=draw(pc,{...opts,split:null,pane:true,tides:n===0});
   pc.restore();
   ratios.push(...shot.ratios);
   for(const item of shot.targets)targets.push({...item,x:item.x+left,y:item.y+y,control:n===1});
   c.drawImage(pane,left,y+offset);
   let shade=c.createLinearGradient(0,y,0,y+vh);
   shade.addColorStop(0,'#040710');shade.addColorStop(.109,'#04071000');shade.addColorStop(.876,'#04071000');shade.addColorStop(1,'#040710');
   c.fillStyle=shade;c.fillRect(left,y,pw,vh);
  }
  c.fillStyle='#b1cdef3b';
  if(stacked)c.fillRect(.047*w,first+ph,.906*w,Math.max(1,w*.0013));
  else c.fillRect(pw,first,Math.max(1,w*.0006),ph);
  return {targets,ratios};
 }
 let nova;
 function draw(c,opts){
  renderPlanet.live=!!opts.live&&!opts.photo;renderPlanet.gpu=false;
  large=!opts.compact&&Math.max(c.canvas.width,c.band?.height||c.canvas.height)>=2660;
  if(opts.mode==="future"||opts.mode==="encounter"){if(!nova)nova=createNova(sky,volume,field,renderPlanet,rocks);return nova(c,opts)}
  if(opts.split&&opts.mode==='wide')return compare(c,opts);
  const {width:w,height:h}=c.band||c.canvas;
  let t=opts.time,p=clamp((1.29-w/h)/.73),s=sceneAt(t,p,opts.mode==="wide"),v=viewAt(s,opts,w,h);
  if(opts.pair&&opts.mode==="wide")s.galaxies=s.galaxies.slice(0,2);
  const level=opts.quality,detail=[.72,.96,1.16][level];
  const pure=opts.mode==='wide'||(opts.focus>=0&&opts.focus<3),surface=opts.mode==='surface';
  c.globalAlpha=1;c.globalCompositeOperation='source-over';sky(c,v);
  c.globalCompositeOperation='lighter';
  const targets=[];
  for(const gal of s.galaxies){
   gal.mesh=Gravity.mesh(gal.id,t,opts.tides!==false);let q=v.project(gal.pos);
   let size=q.k*gal.r;
   volume(c,v,gal,field(gal.id,level),detail,t,opts.tides!==false);
   if(q.z>0)targets.push({...q,id:gal.id,r:clamp(size*.18,18,104),galaxy:true});
  }
  streams(c,v,s,particles.filaments,[.34,.66,1][level]);
  let center=v.project([0,.5,0]);
  if(center.z>0){
   let glow=.33*gauss(t,.548,.088)+.45*s.merger;
   if(glow>.01){
    radial(c,center.x,center.y,center.k*10.8,warmGlow,.61*glow);
    flare(c,center.x,center.y,center.k*2.3,true,.66*glow);
   }
  }
  c.globalCompositeOperation='source-over';
  let queue=[];
  if(!pure&&opts.worlds){
   for(let b of s.bodies){
    if(surface&&[3,8,13].includes(b.id))continue;
    const pr=v.project(b.pos),r=pr.k*b.r;
    if(pr.z<.08||r<.15||pr.x+r*2.55<0||pr.x-r*2.55>w||pr.y+r*2.55<0||pr.y-r*2.55>h)continue;
    queue.push({b,z:pr.z,pr});targets.push({...pr,r,id:b.id});
   }
   if(t>.538){let z=v.project(s.event).z;if(z>0)queue.push({z:z+1.36,layer:0},{z:z-1.36,layer:1})}
  }
  if(!pure&&opts.rocks)rockQueue(v,s,particles.debris,queue);
  queue.sort((a,b)=>b.z-a.z);
  for(const item of queue){
   let {pr,r,b,rock,a,layer}=item;
   if(b){
    renderPlanet(c,b,v,s,pr,detail);
   }else if(rock!==undefined){
    if(r<1.6){c.fillStyle='#928377';c.globalAlpha=.72;c.fillRect(pr.x,pr.y,r,r);c.globalAlpha=1;continue}
    if(r<6){c.drawImage(rocks[rock],pr.x-r,pr.y-r,r*2,r*2);continue}
    c.save();c.translate(pr.x,pr.y);c.rotate(a);c.drawImage(rocks[rock],-r,-r,r*2,r*2);c.restore();
   }else explosion(c,v,s,particles.ejecta,rocks,layer);
  }
  if(opts.trails&&opts.mode==='wide')drawStarTracks(c,v,s,opts.tides!==false);
  if(opts.arrows&&opts.tides!==false)drawTides(c,v,s);
  if(opts.reflect)return {targets};
  if(surface)ground(c,v,s,g=>draw(g,{...opts,reflect:true}));
  let shade=c.createRadialGradient(w*.5,h*.44,.27*min(w,h),w*.5,h*.46,.62*max(w,h));shade.addColorStop(0,'#00010600');shade.addColorStop(.65,'#0001060b');shade.addColorStop(1,'#00010688');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  let ratios=opts.mode==="wide"?s.galaxies.slice(0,2).map(g=>Gravity.stretch(g.id,g.mesh)):null;
  return {targets:targets.sort((a,b)=>a.z-b.z),v,s,ratios};
 }
 return {draw,get gpu(){return !!renderPlanet.gpu}};
}
