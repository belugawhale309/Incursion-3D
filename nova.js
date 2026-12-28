'use strict';
// Distant observer in Schwarzschild spacetime. Lengths in GM/c².
// Each pixel selects a ray plane. In that plane u=1/r, u''=3u²-u,
// u(0)=0 and u'(0)=1/b for image-plane impact parameter b.
// Integrate once per impact parameter, sample at successive disk crossings.
const DiskRays=(()=>{
 const critical=3*Math.sqrt(3),stride=2049,steps=192;
 let table;
 function build(){
  const rays=new Float32Array(stride*(3*steps+1)),h=PI/steps;
  const acceleration=x=>x*(3*x-1);
  for(let i=1;i<stride;i++){
   // Denser sampling around the unstable circular photon orbit.
   const b=i<=512?i/128:i<=1536?4+(i-512)/512:6+(i-1536)/16;
   let u=0,v=1/b;
   for(let j=1;j<=steps*3;j++){
    const a=acceleration(u),v2=v+h*a/2,a2=acceleration(u+h*v/2);
    const v3=v+h*a2/2,a3=acceleration(u+h*v2/2);
    const v4=v+h*a3,a4=acceleration(u+h*v3);
    u+=h*(v+2*v2+2*v3+v4)/6;
    v+=h*(a+2*a2+2*a3+a4)/6;
    if(u<=0)break;
    if(u>=.5){
     // Continue with horizon sentinel so interpolation never invents a disk.
     for(;j<=steps*3;j++)rays[j*stride+i]=.5;
     break
    }
    rays[j*stride+i]=u
   }
  }
  return rays
 }
 function radius(b,phi){
  if(!(b>=.0625&&b<38&&phi>=0&&phi<3*PI))return 0;
  const A=table||(table=build());
  let x=b<4?b*128:b<6?512+(b-4)*512:1536+(b-6)*16,y=phi*(steps/PI);
  const i=floor(x),j=floor(y),k=j*stride+i;
  x-=i;y-=j;
  const u=mix(mix(A[k],A[k+1],x),mix(A[k+stride],A[k+stride+1],x),y);
  return u>1/36&&u<=1/6?1/u:0
 }
 // Optical disk is truncated at the Schwarzschild ISCO, r=6.
 function hit(b,phi){
  let d=radius(b,phi);
  if(d||b<=critical||b>15)return d;
  d=radius(b,phi+PI);
  return d?-d:b<5.52?radius(b,phi+TAU):0
 }
 function angular(mass,distance){
  // Nominal solar GM in km³/s², Mpc in km. Result in microarcseconds.
  return 2*critical*mass*1e9*1.3271244e11/(299792.458**2*distance*3.08567758149e19)*206264806247.1
 }
 return {critical,radius,hit,angular}
})();
function createNova(sky,volume,field,renderPlanet,rocks){
 const rocksRng=rng(753);
 const belt=Array.from({length:330},(_,i)=>[1.42+.22*rocksRng(),rocksRng()*TAU,.32+.04*rocksRng(),.0015+.014*rocksRng()**3,i%18]);
 const rand=rng(847321),tex=new Float32Array(256*256),sources=new Map();
 for(let i=0;i<tex.length;i++)tex[i]=rand();
 function noise(x,y){
  let i=floor(x),j=floor(y),x1=(i+1)&255,a=(j&255)<<8,b=((j+1)&255)<<8;
  x-=i;y-=j;i&=255;x*=x*(3-2*x);y*=y*(3-2*y);
  return (tex[a+i]*(1-x)+tex[a+x1]*x)*(1-y)+(tex[b+i]*(1-x)+tex[b+x1]*x)*y;
 }
 function fb(x,y){
  return .44*noise(x,y)+.28*noise(1.6*x-1.3*y,1.3*x+1.6*y)+.17*noise(4.8*x,4.8*y)+.08*noise(10*x,-10*y)+.03*noise(24*x,24*y);
 }
 const tile=newCanvas(1,1),tc=tile.getContext('2d');
 const pink=[[0,'#fff1ec'],[.04,'#ffd8d5ef'],[.13,'#f99689af'],[.33,'#d133643f'],[.68,'#811e600f'],[1,'#59158200']];
 const cyan=[[0,'#fff'],[.03,'#d3fbfffa'],[.14,'#7df1f791'],[.34,'#24a8c841'],[.8,'#357acf09'],[1,'#4466cc00']];
 function sprite(c,x,y,r,n,fn){
  if(tile.width!==n||tile.height!==n){tile.width=tile.height=n}
  const image=tc.createImageData(n,n);fn(image.data,n);tc.putImageData(image,0,0);
  c.drawImage(tile,x-r,y-r,r*2,r*2);
 }
 // CPU path shared by workers, the offline fallback and tiled photographs.
 // @param {number} r Display radius in scene pixels. Each hole is independent.
 function blackHole(c,v,b,p,r,opts,active){
  const cold=b.cold,ghost=b.kind==='quiet',lum=ghost?.055:active;
  const ax=unit(cold?[.36,.87,-.39]:[-.23,.95,.205]);
  const viewCos=-dot(ax,v.look),co=clamp(abs(viewCos),.012,1),tilt=sqrt(1-co*co);
  const angle=atan2(dot(ax,v.right),dot(ax,v.up)),C=cos(angle),S=sin(angle);
  const flat=opts.mode==='encounter'&&opts.scale==='jets'&&opts.straight;
  const rg=r/17,outer=rg*38;
  if(!(rg>0&&Number.isFinite(rg)))return;
  // Limit shading to the visible band. Align sample centers for tiled PNGs.
  const yStart=c.band?.y||0,top=max(yStart,floor(p.y-outer)),left=max(0,floor(p.x-outer));
  const W=min(v.w,Math.ceil(p.x+outer))-left,H=min(yStart+c.canvas.height,Math.ceil(p.y+outer))-top;
  if(W<=0||H<=0)return;
  const scale=opts.live?min(1,[368,570,820][opts.quality]/max(W,H)):1;
  const w=Math.ceil(W*scale),h=Math.ceil(H*scale);
  if(tile.width!==w||tile.height!==h){tile.width=w;tile.height=h}
  const im=tc.createImageData(w,h),A=im.data,phase=opts.time*740,px=W/(w*rg);
  const north=unit(cross(ax,[0,0,1])),east=cross(ax,north);
  const roll=atan2(dot(east,v.look),dot(north,v.look));
  for(let j=0,k=0;j<h;j++){
   const dy=(top+(j+.5)*H/h-p.y)/rg;
   for(let i=0;i<w;i++,k+=4){
    const dx=(left+(i+.5)*W/w-p.x)/rg,x=C*dx+S*dy,y=(C*dy-S*dx)*(viewCos<0?-1:1);
    const B=sqrt(x*x+y*y);
    if(B>=38)continue;
    const edge=flat?2:DiskRays.critical;
    const phi=atan2(co*B,tilt*y);
    let D=flat?sqrt(x*x+y*y/(co*co)):DiskRays.hit(B,phi);
    const d=abs(D),inside=B<edge;
    let power=0,temp=0;
    if(d>=6&&d<36&&(!flat||!inside||y>0)){
     const inv=1/sqrt(d),omega=inv*inv*inv;
     const g=sqrt(1-3/d)/(1+x*tilt*omega);
     const a=atan2(y,co*x)*(viewCos<0?-1:1)+(D<0?PI:0)+roll;
     // Advect a textured annulus with the circular geodesic angular velocity.
     const l=Math.log(d/6),t=a+phase*omega;
     const swirl=fb(l*8+sin(t)*3.1,cos(t)*6+sin(t*2));
     const z=l*31+2.6*swirl+.64*sin(2*t+6*l)+.28*sin(5*t-11*l);
     const cloud=fb(z*.21,2.8*cos(t)+1.4*sin(2*t+l));
     const lane=noise(z+3.2*cloud,5*sin(t)+1.4*cos(t*2));
     const grain=noise(z*4.7+2*lane,13*cos(t)+8*sin(3*t));
     const fine=noise(z*9+grain,37*sin(t)+23*cos(5*t));
     const heat=step(6,6.85,d)*(1-step(24,36,d))*pow(7.3/d,2.65);
     const flux=heat*(.24+cloud*cloud*3.8)*(.14+1.05*lane*lane+.46*grain+.54*fine)*(.12+1.96*swirl);
     power=flux*g*g*g*(D<0?.47:1)*2.8;
     temp=clamp(heat*.71*g+.41*cloud+.14*grain);
    }
    // Photographic bloom. No luminosity is assigned to the horizon.
    const delta=abs(B-edge),width=max(.044,px*.5);
    if(!flat){
     power+=.14*exp(-delta*1.57)+.92*exp(-delta/width)*min(1,.12/width);
     power+=.082*exp(-delta*.33);
    }
    power+=.25*exp(-abs(y)*1.74)*exp(-B*.079)*step(1.1,5,B);
    if(B>3){
     const veil=abs(y)/max(.32,co*(B+4));
     power+=.12*exp(-veil*.91)*step(28,5,B)*step(3,6,B);
     const arc=B-(7.5-1.9*tilt*clamp(y/B,-1,1));
     if(!flat)power+=.105*exp(-.25*arc*arc)*(.92-.53*tilt*x/B);
    }
    power*=lum*(1-step(34,38,B));
    if(power<.001&&!inside)continue;
    const hot=power*(1.23+.46*temp);
    const red=1-exp(-hot*2.05),green=1-exp(-hot*(.62+.52*temp)),blue=1-exp(-hot*(.26+.39*temp));
    const opacity=inside?1:max(red,.93*step(36,10,d)*(d>=6&&d<36?step(6,8,d):0));
    const m=255/max(.0001,opacity);
    A[k]=(cold?blue:red)*m;A[k+1]=green*m;A[k+2]=(cold?red:blue)*m;
    A[k+3]=255*opacity
   }
  }
  tc.putImageData(im,0,0);
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;
  c.drawImage(tile,left,top,W,H);c.restore();
 }
 function star(c,v,b,p,r,opts){
  const hot=b.kind==='blue',red=b.kind==='red',glow=hot?blueGlow:red?warmGlow:pale;
  c.save();c.globalCompositeOperation='lighter';
  if(r<5){flare(c,p.x,p.y,max(6,r*5),hot,.97);c.restore();return}
  radial(c,p.x,p.y,r*3.9,glow,.78);
  c.translate(p.x,p.y);
  const theta=opts.time*8+.23*b.id+v.yaw;
  if(r>16){
   for(let i=0;i<120;i++){
    const a=TAU*i/120,u=cos(a),z=sin(a),q=noise(u*4.5+theta,6*z+theta);
    radial(c,u*r,z*r,r*(.12+q*.55),glow,.14+.3*q);
   }
  }
  c.globalCompositeOperation='source-over';
  let n=clamp(Math.ceil(r*2.04),32,[184,384,opts.compact?1120:1700][opts.quality]);
  const S=sin(theta),C=cos(theta),Y=sin(v.pitch),Z=cos(v.pitch),v1=red?2.8:5.1;
  sprite(c,0,0,r*1.12,n,(A,N)=>{
   for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=4){
    const x=((i+.5)/N-.5)*2.24,y=((j+.5)/N-.5)*2.24,h=x*x+y*y;
    if(h>1.115)continue;
    let z=sqrt(max(0,1-h)),a=z*Z+y*Y,b=y*Z-z*Y,U=(x*C-a*S)*v1,V=(x*S+a*C)*v1;
    let s=fb(U+V*.78+54,b*v1+V*.27-7),q=fb(V*1.76+5*s,b*v1*2+U+5*s);
    if(h>1+(s-.5)*(red?.136:.04))continue;
    let f=fb(U*7+V*3+q*4,b*v1*7+V*4+s*7);
    let g=clamp((s*.51+q*.25+f*.24-.48)*2.25+.52);
    let gran=noise(U*42+s*2,b*v1*42+V*11);
    g=clamp((g*.89+.22*gran)*(.56+.64*z),.001,1.2);
    if(hot){A[k]=74+g*190;A[k+1]=166+g*100;A[k+2]=230+g*32}
    else{A[k]=150+200*g;A[k+1]=(red?28:73)+g*180;A[k+2]=(red?8:26)+g*g*129}
    A[k+3]=255;
   }
  });
  c.globalCompositeOperation='lighter';
  c.scale(1,.019);radial(c,-.98*r,0,r*1.7,glow,.72);c.restore();
 }
 // Volume points live in world space. Project them again for every camera.
 function cloud(kind){
  if(sources.has(kind))return sources.get(kind);
  let random=rng(49234+kind*79),n=kind===0?74000:kind===4?30000:22500;
  const gauss=()=>random()+random()+random()+random()-2;
  let a=new Float32Array(n*6);
  for(let j=0;j<a.length;j+=6){
   let x=gauss(),y=gauss(),z=gauss(),l=random(),col=random(),power=random();
   if(kind===0){
    let d=pow(random(),1.75)*.97+.012;
    x*=d;y*=d*.68;z*=d*.76;
    let u=x*.95-y*.312;y=y*.95+x*.312;x=u;
   }else if(kind===1||kind===2){
    let t=random()*TAU,ring=.39+.14*sin(t*3.1)+.05*sin(t*8),D=ring+gauss()*.18;
    x=D*cos(t)+gauss()*.16;y=D*sin(t)+gauss()*.13;z=gauss()*.29+.24*sin(2*t);
    const w=fb(x*4+z,y*4-z*2+8);
    x+=.47*(w-.45);y+=.32*(noise(z*6+x*2,y*3)-.5);
    let f=fb(x*5+4*w,y*6-2*w+z);
    col=clamp(.57+.67*x-.41*y+.68*(f-.5));power=pow(f,3.4)*5;
    if(kind===2){x*=1.1;y=y*.66+.2*sin(6*x);z*=.57}
   }else if(kind===3){
    let d=pow(random(),2.5)*.68+.02;
    x*=d;y*=d;z*=d;
    if(l<.56){let a=floor(random()*7)/6-.5;x=.12*x+a*2.1;y=y*.2+sin(a*5)*.41;z=z*.2+.23*cos(a*5)}
   }else if(kind===4){
    let theta=TAU*random(),s=random()*2-1,d=sqrt(1-s*s),r=.78+gauss()*.1;
    x=cos(theta)*d*r;y=sin(theta)*d*r;z=s*r;
    const w=fb(x*6+z,y*4-z);x*=.73+w*.61;y*=.73+w*.61;
    if(l<.36){x=cos(theta)*(1+gauss()*.029);z=sin(theta);y=.39*z+gauss()*.03}
    col=clamp(.5+.54*x-.32*y+.45*z);power=w*w*3;
   }else{x*=1.16;y*=.71;z*=.96}
   a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=col;a[j+4]=power;a[j+5]=random();
  }
  sources.set(kind,a);return a;
 }
 // Batched splats for stars, ionized filaments, extinction and mass maps.
 const fog=newCanvas(1,1),fc=fog.getContext('2d');
 let energy,buffer;
 function scatter(c,v,pos,R,kind,level,opacity,age=0){
  if(opacity<.008)return;
  const p=v.project(pos),s=R*p.k;
  if(p.z<.2*R||p.x+s*2<0||p.x-s*2>v.w||p.y+s*2<0||p.y-s*2>v.h)return;
  const interstellar=kind===1||kind===2||kind===4;
  const side=clamp(Math.ceil(s*(interstellar?1.72:2.7)),68,[255,414,min(1100,max(672,Math.round(v.h*.38)))][level]);
  if(side>fog.width){fog.width=fog.height=side;energy=new Float32Array(side*side*2);buffer=fc.createImageData(side,side)}
  const stride=fog.width,L=side*stride;
  energy.fill(0,0,L*2);
  const points=cloud(kind),total=points.length,cap=total*[.26,.66,1][level];
  const B=side*.5,H=side/(kind===0?3.38:3.15),eyeZ=R/p.z;
  let A=v.right,D=v.up,F=v.look;
  const wide=interstellar||kind===5;
  const sigma=clamp(side/125,1.1,4.8),reach=Math.ceil(sigma*1.33),sharp=1.9/(sigma*sigma);
  const gain=(side/300)**2*total/cap;
  for(let j=0;j<cap;j+=6){
   const x=points[j],y=points[j+1],z=points[j+2],m=1+eyeZ*(x*F[0]+y*F[1]+z*F[2]);if(m<.068)continue;
   const X=B+H*((x*A[0]+y*A[1]+z*A[2])+(p.x-v.cx)/s*(1-m))/m;
   const Y=B-H*((x*D[0]+y*D[1]+z*D[2])-(p.y-v.cy)/s*(1-m))/m;
   let ix=X|0,iy=Y|0;if(ix<=reach||iy<=reach||ix>=side-reach-1||iy>=side-reach-1)continue;
   let w=points[j+4]*gain,col=points[j+3];
   if(wide){
    let power=w/(sigma*sigma);
    for(let dy=-reach;dy<=reach;dy++){
     let h=1-(iy+dy-Y)**2*sharp;if(h<0)continue;
     let q=((iy+dy)*stride+ix-reach)*2;
     for(let dx=-reach;dx<=reach;dx++,q+=2){
      let r=h-(ix+dx-X)**2*sharp;if(r>0){let v=r*r*power;energy[q]+=v;energy[q+1]+=v*col}
     }
    }
   }else{
    let off=(ix+iy*stride)*2,x1=X-ix,y1=Y-iy,w1=(1-x1)*w,w2=x1*w;
    energy[off]+=w1*(1-y1);energy[off+2]+=w2*(1-y1);
    energy[off+2*stride]+=w1*y1;energy[off+2*stride+2]+=w2*y1;
    energy[off+1]+=w1*(1-y1)*col;energy[off+3]+=w2*(1-y1)*col;
    energy[off+2*stride+1]+=w1*y1*col;energy[off+2*stride+3]+=w2*y1*col;
   }
  }
  const out=buffer.data;
  for(let y=0;y<side;y++)for(let j=y*stride;j<y*stride+side;j++){
   let k=j*4,e=energy[j*2];if(e<.00001){out[k+3]=0;continue}
   let C=energy[j*2+1]/e,alpha=0;
   if(kind===2){alpha=1-exp(-e*3.6);out[k]=5+11*C;out[k+1]=6+6*C;out[k+2]=12+12*C}
   else if(kind===1||kind===4){
    let z=step(.27,.72,C);alpha=1-exp(-e*1.09);
    out[k]=44+207*z+45*alpha;out[k+1]=192-147*z+58*alpha;out[k+2]=235-119*z+36*alpha;
   }else if(kind===5){out[k]=37;out[k+1]=165;out[k+2]=248;alpha=1-exp(-e*2)}
   else{
    let old=kind===0?.79:step(10,420,age);
    alpha=1-exp(-e*(kind===0?.57:1.65));
    out[k]=133+100*old+54*C;out[k+1]=171+11*old+35*C;out[k+2]=255-133*old+27*C;
   }
   out[k+3]=255*alpha;
  }
  fc.putImageData(buffer,0,0,0,0,side,side);
  const w=s*B/H;
  c.save();c.globalAlpha=clamp(opacity);c.globalCompositeOperation=kind===2?'source-over':'lighter';
  c.drawImage(fog,0,0,side,side,p.x-w,p.y-w,w*2,w*2);c.restore();
 }
 function litCloud(c,v,b,p,r,opts,f){
  const age=f.a,sc=b.kind==='nova'?step(8,8.096,age):0;
  const birth=b.id===20?9:34;
  const expanding=b.kind==='nova',cold=b.kind==='dust';
  let cx=p.x,cy=p.y;
  c.save();c.globalCompositeOperation='lighter';
  if(expanding){
   let visible=age<8.096?1-sc*.88:0;
   if(visible){
    let k=.13+1.18*sc;
    scatter(c,v,b.pos,b.r*k,4,opts.quality,visible);
    radial(c,cx,cy,r*k*1.82,pink,visible*.79);
    flare(c,cx,cy,r*1.22,true,1-step(8,8.035,age));
   }
   // A compact remnant can still be selected after the ejecta fade.
   flare(c,cx,cy,max(6,r*.42),true,.86);
   c.fillStyle='#dbf8ff';c.beginPath();c.arc(cx,cy,clamp(r*.047,1,16),0,TAU);c.fill();
  }else{
   const cluster=b.kind==='cluster';
   let neb=cold?1-step(5,9,age)*.68:cluster?(b.id===21?1-step(2,38,age):1-step(birth,birth*1.92,age)):1;
   let stars=cold?.03+.68*step(3,9,age):age<0?.17:1;
   if(neb>.02){
    radial(c,cx-r*.28,cy-r*.24,r*1.91,cold?pale:pink,.43*neb);
    radial(c,cx+r*.26,cy+r*.23,r*1.61,cyan,.51*neb);
    scatter(c,v,b.pos,b.r,1,opts.quality,neb*(cold?.32:.72));
   }
   let core=cluster?b.r*.99:b.r*.63;
   scatter(c,v,b.pos,core,3,opts.quality,.48*stars,age);
   const pc=cloud(3);
   for(let j=0;j<4100;j+=6){
    let point=add(b.pos,mul([pc[j],pc[j+1],pc[j+2]],core)),q=v.project(point);
    if(q.z<.2||q.x<0||q.x>v.w||q.y<0||q.y>v.h)continue;
    const z=pc[j+5],n=clamp(r*.006,.5,2)*(.55+z);
    c.globalAlpha=(.22+z*.7)*stars;
    c.fillStyle=pc[j+3]>.75||age>450?'#ffe2b9':'#d7f1ff';
    c.fillRect(q.x-.5*n,q.y-.5*n,n,n);
    if(z>.974)flare(c,q.x,q.y,n*8,pc[j+3]<.75&&age<450,stars*.89);
   }
   c.globalAlpha=1;
   if(cold)scatter(c,v,b.pos,b.r,2,opts.quality,1-step(5,9,age)*.89);
   if(!cold&&age<35)flare(c,cx,cy,max(6,r*.33),true,.86);
  }
  c.restore();
 }
 function halo(c,v,f,opts){
  let centers=f.past?f.s.galaxies.slice(0,2).map(g=>g.pos):[f.origin];
  for(let p of centers){
   let R=f.past?14:19;
   scatter(c,v,p,R,5,opts.quality,.48);
   let q=v.project(p);if(q.z<0)continue;
   c.save();c.globalCompositeOperation='lighter';
   radial(c,q.x,q.y,R*q.k*1.6,cyan,.23);c.lineWidth=1.1;c.strokeStyle='#7de9ff65';c.setLineDash([4,7]);
   for(let k of [.68,.95,1.16]){
    c.beginPath();
    for(let j=0;j<=100;j++){
     let t=TAU*j/100;let a=v.project(add(p,mul([cos(t),sin(t)*.73,.26*sin(t)],k*R)));
     if(a.z>1)c.lineTo(a.x,a.y);
    }c.stroke();
   }
   c.restore();
  }
 }
 function drawStars(c,f,v,opts){
  let close=!f.path&&opts.target>=15&&(opts.target<24||opts.target>25)?opts.blend:0;
  const m=f.smoothAge,old=step(15,570,f.a),p=v.project(f.origin),h=opts.quality;

  c.save();c.globalCompositeOperation='lighter';
  if(old<1){
   c.globalAlpha=(1-old)*(.78-.58*close);
   for(let b of f.s.galaxies){
    const q=v.project(b.pos);
    if(q.z<1.3||q.k*b.r>min(v.w,v.h)*(h===0?1.95:3.7))continue;
    volume(c,v,b,field(b.id,h),[.75,.97,1.1][h],f.q,true);
   }
   c.globalAlpha=1;
  }
  if(!f.past){
   scatter(c,v,f.origin,14.5,0,h,(.14+.52*m)*(1-.33*close),f.a);
   if(p.z>1.2){
    radial(c,p.x,p.y,p.k*19,pale,(.17+.31*m)*(1-.61*close));
    radial(c,p.x,p.y,p.k*8,warmGlow,.44*(1-.45*close));
   }
   if(opts.disk&&old>0&&p.z>1&&p.k*13<min(v.w,v.h)*4){
    const n=Gravity.N,S=Gravity.S,a=.54,b=.98,angle=f.u*3.15,U=[cos(a),sin(a),0],V=[-sin(a)*cos(b),cos(a)*cos(b),sin(b)];
    let mesh=new Float32Array(3*Gravity.L);
    for(let i=0;i<Gravity.L;i++){
     let X=2*(i%S)/n-1,Y=1-2*floor(i/S)/n;
     let q=angle*.72/(1+1.5*sqrt(X*X+Y*Y)),x=X*cos(q)-Y*sin(q),y=X*sin(q)+Y*cos(q);
     for(let j=0;j<3;j++)mesh[3*i+j]=13*(U[j]*x+V[j]*y);
    }
    let g={id:0,r:14.3,mesh,pos:f.origin,u:U,v:V,n:cross(U,V),stretch:0,merger:.1};
    c.globalAlpha=step(44,1400,f.a)*(.93-.54*close);
    volume(c,v,g,field(0,h),[.76,.92,1.1][h],.28,false);
    c.globalAlpha=1;
   }
  }
  // All original in-disk samples, including returning and distant stars.
  for(const g of f.s.galaxies){
   let p=g.mesh;
   c.fillStyle=g.id===0&&f.a<580?'#c0ddff':g.id===1?'#ffd397':'#f7e9ce';
   for(let j=0,k=0;j<Gravity.L;j++,k+=3){
    const ax=j%65-32,ay=floor(j/65)-32;if(ax*ax+ay*ay>1024)continue;
    let q=v.project([p[k]+g.pos[0],p[k+1]+g.pos[1],p[k+2]+g.pos[2]]);
    if(q.z<.6||q.x<0||q.x>v.w||q.y<0||q.y>v.h)continue;
    let e=tex[j],d=clamp(q.k*.038,.61,1.48)*(.67+e);
    c.globalAlpha=(.115+e*.42)*(.96-.18*close);c.fillRect(q.x,q.y,d,d);
    if(e>.986)radial(c,q.x,q.y,d*5,g.id===0?blueGlow:pale,.57);
   }
  }
  c.globalAlpha=1;c.restore();
  if(opts.mass||opts.target===24)halo(c,v,f,opts);
 }
 function showPath(c,f,v,opts){
  const {points}=f.path,at=Atlas.find(f,opts.target),to=clamp(f.u)*(points.length-1);
  const i=min(points.length-2,floor(to)),scale=clamp(min(v.w,v.h)/640,.87,1.65);
  const split=at.pos;
  c.save();c.globalCompositeOperation='source-over';
  c.lineCap=c.lineJoin='round';c.shadowColor='#020712';c.shadowBlur=3;
  function trace(pts,dash){
   c.lineWidth=scale*(dash?1.3:2);c.setLineDash(dash?[5*scale,5*scale]:[]);
   c.strokeStyle=at.col;c.globalAlpha=dash?.7:.96;c.beginPath();let start=true;
   for(const p of pts){
    const q=v.project(p);
    if(q.z<=.05||!Number.isFinite(q.x+q.y)){start=true;continue}
    if(start)c.moveTo(q.x,q.y);else c.lineTo(q.x,q.y);start=false;
   }
   c.stroke();
  }
  trace([split,...points.slice(i+1)],true);
  trace([...points.slice(0,i+1),split],false);
  c.globalAlpha=1;c.setLineDash([]);
  for(let n=0;n<points.length;n+=16){
   const p=v.project(points[n]);if(p.z<=.05)continue;
   c.fillStyle=n<=to?at.col:'#060c18';c.strokeStyle=at.col;c.lineWidth=1.3*scale;
   c.beginPath();c.arc(p.x,p.y,2.5*scale,0,TAU);c.fill();c.stroke();
  }
  const p=v.project(split);
  if(p.z>.05){
   c.shadowBlur=9;c.shadowColor=at.col;c.fillStyle='white';c.strokeStyle='#fff';c.lineWidth=1.8*scale;
   c.beginPath();c.arc(p.x,p.y,4*scale,0,TAU);c.fill();
   c.beginPath();c.arc(p.x,p.y,10.5*scale,0,TAU);c.stroke();
  }
  c.restore();
 }
 const realms=createRealms({sky,volume,field,renderPlanet,rocks,blackHole,star,scatter});
 return function render(c,opts){
  if(opts.mode==='encounter')return realms(c,opts);
  const {width:w,height:h}=c.band||c.canvas;
  const f=Atlas.construct(opts),v=Atlas.camera(f,opts,w,h),targets=[],queue=[];
  c.globalCompositeOperation='source-over';c.globalAlpha=1;sky(c,v);
  drawStars(c,f,v,opts);
  const nuclear=opts.target===15||opts.target===16;
  if(nuclear){c.save();c.globalAlpha=opts.blend*.66;c.fillStyle='#030513';c.fillRect(0,0,w,h);c.restore()}
  const fade=1-.74*step(32,2200,f.a);
  const system=!f.path&&(opts.target===22||opts.target>=26);
  if(system||v.project(Atlas.find(f,22).pos).k>90){
   let sun=Atlas.find(f,22).pos,t=(opts.time-.388)*19;
   for(let [R,a,tilt,sz,i] of belt){
    let p=v.project(Atlas.orbitPoint(sun,R,a+t*(1.05/R)**1.5,tilt)),r=p.k*sz;
    if(p.z>.01&&r>.4&&r<w*.3&&p.x>-r&&p.x<w+r&&p.y>-r&&p.y<h+r)queue.push({b:{kind:'rock',idx:i},p,r});
   }
  }
  for(const b of f.list){
   if(f.path&&b.id>16&&b.id!==opts.target)continue;
   if(b.id>=26&&!system&&v.project(b.pos).k*b.r<10)continue;
   let p=v.project(b.pos),r=b.r*p.k;
   if(b.id===24){if(!opts.mass&&opts.target!==24)continue;p=v.project(add(f.origin,[-10,-6,0]))}
   if(b.id===25||p.z<=.1||p.x<-2*r||p.x>w+2*r||p.y<-2*r||p.y>h+2*r)continue;
   const k=b.id===24?11:clamp(r*(b.kind==='hole'?.64:.56),9,140);
   targets.push({...p,r:k,id:b.id,name:b.name,col:b.col});
   if(b.id===24)continue;
   if(r>max(w,h)*1.35)continue;
   queue.push({b,p,r});
  }
  // In the magnified view skip nearer illustrative
  // landmarks that would hide the body being tracked. The real objects
  // would subtend much smaller angles than these navigation models.
  const lock=opts.target===16&&f.joined?15:opts.target;
  const subject=queue.find(x=>x.b.id===lock);
  queue.sort((a,b)=>b.p.z-a.p.z);
  for(let {b,p,r} of queue){
   if(subject&&b.id!==lock&&!(nuclear&&b.id<=16)&&p.z<subject.p.z&&opts.blend>.65){
    const d=Math.hypot(p.x-subject.p.x,p.y-subject.p.y);
    if(d<.68*subject.r+1.32*r)continue;
   }
   c.save();
   if(b.kind==='planet')renderPlanet(c,b,v,{t:opts.time},p,[.63,.88,1.12][opts.quality]);
   else if(b.kind==='rock'){
    c.translate(p.x,p.y);c.rotate(opts.time*17+(b.idx||0)+opts.yaw);c.drawImage(rocks[b.idx??6],-r,-r,2*r,2*r);
   }else if(b.kind==='hole'||b.kind==='quiet')blackHole(c,v,b,p,r,opts,fade);
   else if(['red','blue','sun'].includes(b.kind))star(c,v,b,p,r,opts);
   else litCloud(c,v,b,p,r,opts,f);
   c.restore();
  }
  if(f.path)showPath(c,f,v,opts);
  if(!opts.stall&&opts.time>=.73&&opts.time<.787&&(nuclear||opts.target<0)){
   // Schematic plus-polarization contours, stretched in time for viewing.
   const source=v.project(f.origin),elapsed=(opts.time-.73)/.057;
   c.save();c.globalCompositeOperation='lighter';
   for(let n=0;n<5;n++){
    const u=elapsed-n*.097;
    if(u<0)continue;
    const strain=.13*sin(u*24-n)*exp(-3*u);
    const R=(.085+u*.96)*min(w,h);
    c.beginPath();c.ellipse(source.x,source.y,R*(1+strain),R*(1-strain),.27,0,TAU);
    c.strokeStyle='#9edbff';c.lineWidth=max(1,h/717);
    c.globalAlpha=.47*step(0,.04,u)*(1-step(.1,.61,u));c.stroke();
    c.lineWidth*=5;c.globalAlpha*=.16;c.stroke()
   }
   c.restore()
  }
  c.save();c.globalCompositeOperation='source-over';
  let shade=c.createRadialGradient(w/2,h*.44,min(w,h)*.31,w/2,h*.5,max(w,h)*.62);
  shade.addColorStop(0,'#02040d00');shade.addColorStop(1,'#00030db8');
  c.fillStyle=shade;c.fillRect(0,0,w,h);c.restore();
  const visible=targets.filter(t=>!subject||opts.blend<=.65||t.z>=subject.p.z||t.id===lock||
    Math.hypot(t.x-subject.p.x,t.y-subject.p.y)>=.68*subject.r+1.32*(Atlas.find(f,t.id)?.r||0)*t.k);
  return {targets:visible.sort((a,b)=>a.z-b.z),ratios:null,v,s:f};
 };
}
