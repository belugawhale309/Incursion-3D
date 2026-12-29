'use strict';
function createRealms({sky,volume,field,renderPlanet,rocks,blackHole,star,scatter}){
 const rand=rng(9845),specks=Array.from({length:3800},(_,i)=>[rand(),rand(),rand(),rand(),rand(),rand(),i%18]);
 const glow=[blueGlow,warmGlow,violet],zero=Realms.origin;
 function particles(c,p,size,color,alpha){
  if(p.z<=0||p.x<0||p.y<0||p.x>c.canvas.width||p.y>(c.band?.height||c.canvas.height)||size<=.03)return;
  c.globalAlpha=clamp(alpha);c.fillStyle=color;c.fillRect(p.x,p.y,size,size)
 }
 function rock(c,p,r,spin,idx,alpha){
  if(p.z<.1||r<=.55||r>c.canvas.width*.27)return;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=clamp(alpha);c.translate(p.x,p.y);c.rotate(spin);c.drawImage(rocks[idx],-r,-r,2*r,2*r);c.restore()
 }
 function disk(c,v,o,b,scale=1){
  const p=v.project(b.pos);if(p.z<.3||p.k*b.r<2||p.k*b.r>v.w*2.7)return;
  const radius=p.k*b.r,kind=b.kind,detail=radius>394?o.quality:radius>220?min(1,o.quality):radius>102?0:radius>54?-2:-1;
  const n=Gravity.N,S=Gravity.S,a=b.angle,beta=b.tilt,U=[cos(a),sin(a),0],V=[-sin(a)*cos(beta),cos(a)*cos(beta),sin(beta)];
  const mesh=new Float32Array(3*Gravity.L);
  for(let i=0;i<Gravity.L;i++){
   const X=2*(i%S)/n-1,Y=1-2*floor(i/S)/n,r2=X*X+Y*Y;
   const q=o.time*2/(.8+sqrt(r2))+b.twist*r2*1.6,x=(X*cos(q)-Y*sin(q))*(1+b.twist*r2),y=X*sin(q)+Y*cos(q);
   for(let j=0;j<3;j++)mesh[3*i+j]=Gravity.radius[kind]*(U[j]*x+V[j]*y);
  }
  const g={id:kind,r:b.r,mesh,pos:b.pos,u:U,v:V,n:cross(U,V),stretch:b.twist,merger:0};
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(scale);
  volume(c,v,g,field(kind,detail),.94,.26,false);
  c.restore()
 }
 function island(c,v,o,f){
  const t=o.time,notice=step(.372,.515,t)*(1-step(.59,.93,t)),A=f.list.slice(0,3),h=o.quality;
  c.save();c.globalCompositeOperation='lighter';
  function shell(b,j,opacity){
   const p=v.project(b.pos);if(p.z<b.r*.62||opacity<=.01)return;
   const r=b.r*p.k/sqrt(max(.53,1-(b.r/p.z)**2));
   if(r>v.w*3)return;
   const tint=b.col;
   radial(c,p.x,p.y,r*1.091,[[0,tint+'08'],[.66,tint+'0f'],[.82,tint+'1a'],[.88,tint+'32'],[.909,tint+'57'],[.916,tint+'bd'],[.918,tint+'2c'],[.94,tint+'12'],[1,tint+'00']],opacity);
   for(let i=0;i<10;i++){
    c.beginPath();c.strokeStyle=tint;c.lineWidth=max(.32,r*.001);c.globalAlpha=(.065+.018*cos(i*1.9))*opacity;
    const steps=r>650?512:128;for(let q=0;q<=steps;q++){
     const a=TAU*q/steps,d=r*(.988+.012*cos(i*5.6+5*a)+.016*sin(7*a-i*1.7+t*6)*cos(13*a+5*i));
     c.lineTo(p.x+d*cos(a),p.y+d*sin(a))
    }c.stroke()
   }
   c.globalAlpha=1;
  }
  for(const j of [2,1,0]){
   let b=A[j];shell(b,j,b.fade);
   scatter(c,v,b.pos,b.r,.0,0,.23*b.fade,t*2000);
  }
  if(f.merge>.01)shell({pos:f.center,r:10.23,col:'#a49afb'},2,.74*f.merge);
  // Irregular filaments are seeded between individual moving galaxies, with small subhalos.
  for(let i=0;i<[1550,2600,3800][h];i++){
   const [a,b,r,w,s,y]=specks[i],j=i%30,G=f.gals[j],H=f.gals[(j%10===0?(j+10)%30:j-j%10+((j*7+3)%10))];
   let bridge=lerp(G.pos,H.pos,a);
   const gap=len(sub(H.pos,G.pos)),dist=(.027*w+.11*y**4)*gap;
   const p=v.project(add(bridge,[dist*(r-.5),dist*(b-.5)+.44*gap*sin(PI*a)*cos(j*23)*.34,dist*(y-.5)]));
   if(j%10===0&&t<.28)continue;
   particles(c,p,.54+2.5*s**9,A[j/10|0].col,.15+.58*w*w);
   if(i<97&&p.z>0)radial(c,p.x,p.y,p.k*.65,glow[j/10|0],.22);
  }
  c.globalAlpha=1;
  for(const g of f.gals){
   if(h===0&&g.i>6){const p=v.project(g.pos);if(p.z>.1)flare(c,p.x,p.y,p.k*g.r*.38,g.kind!==1,.8);continue}
   disk(c,v,o,g,(1-.54*notice)*(.92-.81*f.merge*(g.i===0?1:.68)));
  }
  if(notice>.001){
   const mid=lerp(A[0].pos,A[1].pos,.5),p=v.project(mid);
   scatter(c,v,mid,5.6,1,h,notice*.46);
   if(p.z>.4){radial(c,p.x,p.y,p.k*6.73,pale,.37*notice);flare(c,p.x,p.y,p.k*2.15,true,notice)}
   for(let i=0;i<1300;i++){
    const [a,w,r,z]=specks[i],d=(t-.277)*14,l=d*(.75+w*.17+.08*sin(34*a)),angle=a*TAU;
    const q=v.project(add(mid,[.42*l*cos(angle)+.25*sin(a*TAU*7)+.14*r,l*sin(angle),z-.5]));
    particles(c,q,1+r,'#ffdeb4',notice*.62*z)
   }
  }
  if(f.merge>.01){
   scatter(c,v,f.center,8,0,h,.32*f.merge,1800);
   disk(c,v,o,{pos:f.center,r:6.54,angle:.45,tilt:.86,twist:.22,kind:0},.78*f.merge)
  }
  c.restore()
 }
 function collision(c,v,o,f){
  const t=o.time,h=o.quality,center=f.center,cl=v.project(center),orb=step(.465,.746,t);
  const bodies=f.list.filter(b=>b.solid).map(b=>[b,v.project(b.pos)]).sort((a,b)=>b[1].z-a[1].z);
  const sun=v.project([-7.1,10,-28]);
  if(sun.z>0)flare(c,sun.x,sun.y,v.h*.195,false,.76);
  function rubble(front){
   if(orb<.001)return;
   c.save();c.globalCompositeOperation='lighter';
   for(let i=0;i<[920,1770,3040][h];i++){
    const [u,b,k,s,y,z,idx]=specks[i],R=3.25+.88*u+1.61*b*b+1.1*z**11;
    const a=k*TAU+(t-.56)*14*(3/R)**1.5,cs=cos(a),sn=sin(a);
    const d=(s-.5)*(.25+1.32*(1-t))*(1+3*y**6);
    const q=v.project(add(center,[R*cs,R*(-.265*cs+.153*sn)+d,R*sn]));
    if((q.z<cl.z)!==front||q.z<=.1)continue;
    const r=q.k*(.007+.099*y**16);
    if(r>2.35)rock(c,q,r*1.63,a+z*13+t*9,idx,orb);
    else particles(c,q,max(.55,r),u>.6?'#ffd7ae':'#e7efff',orb*(.43+.9*s));
   }c.restore()
  }
  rubble(false);
  for(const [b,p] of bodies){
   if(b.r<.04||p.z<.16)continue;
   if(o.inspect>=30&&b.id!==o.inspect&&bodies.some(([target])=>target.id===o.inspect)&&Math.hypot(p.x-v.cx,p.y-v.cy)<p.k*b.r*.96)continue;
   renderPlanet(c,b,v,{t},p,[.72,.98,1.17][h]);
  }
  rubble(true);
  for(const event of f.impacts){
   const age=t-event.t,second=event.t>.5;
   if(age<-.083||age>.29)continue;
   const source=f.list.find(b=>b.id===event.b.id);
   const crossPoint=add(center,mul(event.dir,second?2.4:2.18));
   const spot=lerp(crossPoint,add(center,mul(event.dir,1.89)),step(0,.079,age));
   const p=v.project(spot),bright=step(-.009,.001,age)*(1-step(.019,.172,age)),heat=step(-.061,.002,age)*(1-step(.034,.145,age));
   const facing=clamp((dot(event.dir,unit(sub(v.eye,center)))+.33)*3.3);
   c.save();c.globalCompositeOperation='lighter';
   if(source&&age<.084){
    const opacity=step(-.083,-.003,age)*(1-step(.035,.087,age));
    const target=add(source.pos,mul(event.dir,-source.r*.77));
    for(let i=0;i<800;i++){
     const [u,b,r,w,z]=specks[i],drift=.09+.44*w**3;
     const point=lerp(target,spot,u),q=v.project(add(point,[(r-.5)*drift,(b-.5)*drift+sin(u*PI)*.27,(z-.5)*drift]));
     particles(c,q,clamp(q.k*(.004+.012*w),.55,3.5),second?'#ffa95a':'#a7e6ff',opacity*(.3+.56*b)*facing)
    }
   }
   c.globalAlpha=1;
   if(p.z>.1&&heat>0){
    radial(c,p.x,p.y,p.k*(second?5.62:4.32),warmGlow,heat*facing);
    radial(c,p.x,p.y,p.k*2.9,pale,bright*facing);
    flare(c,p.x,p.y,p.k*1.89,false,bright*facing)
   }
   if(age>=0){
    const fade=1-step(.047,.284,age),sw=unit(cross(event.dir,UP)),sw2=cross(sw,event.dir);
    const start=add(center,mul(event.dir,2.12));
    for(let i=0;i<[780,1660,2800][h];i++){
     const [r,y,w,g,b,s,idx]=specks[i],a=r*TAU,arc=add(mul(sw,cos(a)),mul(sw2,sin(a)));
     const speed=(1.1+38*g*g),rise=age*speed*(1.88-.18*y),R=rise*(.64+.56*b);
     const loc=add(start,add(mul(arc,R),mul(event.dir,rise*(.64+.89*y)-age*age*64)));
     const q=v.project(loc);
     if(q.z<.24||(q.z>cl.z&&Math.hypot(q.x-cl.x,q.y-cl.y)<cl.k*2.28))continue;
     const size=(.005+.047*w**12)*q.k,alpha=clamp(fade*(1.23-.73*s));
     if(w>.968&&size>2&&age>.021)rock(c,q,size*1.48,s*6+t*46,idx,alpha*step(.021,.056,age));
     else{
      particles(c,q,clamp(size,.75,5),b>.66?'#fff3c4':second||age>.062?'#ff802d':'#ffe4d8',alpha);
      if(i<115&&age<.147)radial(c,q.x,q.y,clamp(q.k*.21,2,42),warmGlow,alpha*.76)
     }
    }
    c.globalAlpha=1;
    if(age>.006){
     const r=age*31;
     for(let i=0;i<630;i++){
      const [u,b,w,y]=specks[i],a=u*TAU,R=r*(1+.13*b**4);
      const q=v.project(add(start,add(mul(sw,R*sin(a)),mul(sw2,R*cos(a)))));
      if(q.z>cl.z&&Math.hypot(q.x-cl.x,q.y-cl.y)<cl.k*2.5)continue;
      particles(c,q,.7+1.73*y,'#ffd69e',fade*.69*w);
     }
    }
   }c.restore()
  }
 }
 function jets(c,v,o,f){
  const axis=f.axis,t=o.time,h=o.quality,base=v.project(zero),s=base.k;
  if(o.shot===1){c.save();c.fillStyle='#03061077';c.fillRect(0,0,v.w,v.h);c.restore()}
  const right=unit(cross(axis,[0,0,1])),deep=cross(axis,right);
  const a=step(.327,.432,t)*(1-step(.645,.905,t)),L=1.1+4.42*step(.329,.514,t),age=step(.602,.79,t);
  const toJet=(d,u,w)=>add(mul(axis,d),add(mul(right,u),mul(deep,w)));
  if(f.galaxy>0){
   disk(c,v,o,{pos:zero,angle:.28,tilt:.94,twist:.23,r:21,kind:0},f.galaxy);
   scatter(c,v,zero,15,0,h,f.galaxy*.53,122)
  }
  for(const side of [-1,1]){
   const gas=mul(axis,5.24*side);
   scatter(c,v,gas,(side===-1?2.17:1.59)*(1-.28*age),side===1?2:1,h,(side===1?.61:.89)*(1-.78*f.galaxy)*(o.shot===1?step(.345,.466,t):1));
   if(a>.001){
    c.save();c.globalCompositeOperation='lighter';
    const p=v.project(mul(axis,L*side));
    if(p.z>.12)radial(c,p.x,p.y,p.k*1.36,blueGlow,.75*a);
    for(let i=0;i<14;i++){
     const amp=(.08+.13*i/14),spread=i*2.4;c.beginPath();
     for(let j=0;j<48;j++){
      const u=j/47,d=.62+(L-.62)*u,angle=(d*.72-t*5)*TAU+spread;
      const q=v.project(toJet(d*side,amp*d*.36*sin(angle),amp*d*.36*cos(angle)));
      if(q.z>.21)c.lineTo(q.x,q.y)
     }
     c.strokeStyle=i<4?'#c9f8ff':'#84adff';c.globalAlpha=.22*a;c.lineWidth=clamp(s*(i<4?.013:.032),.5,9);c.stroke();
    }
    for(let i=0;i<[550,940,1500][h];i++){
     const [u,w,y,z,r]=specks[i],m=(u+2*t)%1,d=.65+(L-.65)*m,angle=y*TAU;
     const width=(.046+.11*m+.26*m*m)*(w*w+.54*z**6)*(1+.24*sin(d*9-71*t));
     const q=v.project(toJet(d*side,width*cos(angle),width*sin(angle)));
     particles(c,q,clamp(q.k*(.003+.018*r*r),.63,4),w>.64?'#74aaff':'#a9efff',a*(.21+.76*z));
     if(i<36&&q.z>.24)radial(c,q.x,q.y,q.k*(.32+.68*m),blueGlow,a*.41)
    }c.restore()
   }
   if(age>.002){
    const lum=age*(side===1?.35:1);
    if(side===-1)scatter(c,v,gas,1.54,3,h,lum,11);
    for(let j=0;j<42;j++){
     const [x,y,z,r,g]=specks[50+j];
     const loc=add(gas,[(x-.5)*2.32,(y-.5)*1.6,(z-.5)*1.5]),q=v.project(loc);
     if(q.z<.2)continue;
     flare(c,q.x,q.y,q.k*(.135+.24*r),g<.7,lum*step(.59+.13*g,.75+.09*g,t))
    }
   }
  }
  const feed=step(.048,.241,t)*(1-step(.283,.317,t));
  c.save();c.globalCompositeOperation='lighter';
  if(feed>.005){
   for(let j=0;j<1470;j++){
    const [r,z,w,y,m]=specks[j],frac=(r+t*2.5)%1,angle=(frac-.13)*6.51+1.5*t;
    const orbit=toJet(.22*(w-.5),-cos(angle)*1.86,sin(angle)*1.86);
    if(j<480&&t<.295){
     const u=step(.06,.2,t)*r,trail=lerp(f.feed,[-1.7,.29,1.2],u);
     const jet=v.project(add(trail,[(m-.5)*.22,.77*sin(PI*u)+.14*(w-.5),.24*(z-.5)]));
     particles(c,jet,clamp(jet.k*(.006+.011*y),.45,4),'#ffe6ac',feed*(1-step(.21,.295,t))*.51)
    }
    const q=v.project(add(lerp(f.feed,orbit,smooth(frac)),[(w-.5)*.17,(z-.5)*.27+.45*sin(frac*PI),(m-.5)*.2]));
    particles(c,q,clamp(q.k*(.008+.014*y),.5,3.2),z>.35?'#ffd18f':'#ff8636',feed*(.2+.69*y))
   }
  }c.restore();
  if(base.z>.16)blackHole(c,v,{kind:'hole'},base,s*2.47,o,(.56+.63*step(.119,.305,t))*(1-.85*step(.728,1,t)));
  for(const b of f.list){
   const q=v.project(b.pos);if(q.z<.1)continue;
   if(b.id===51){
    c.save();c.translate(q.x,q.y);const angle=atan2(base.y-q.y,base.x-q.x);c.rotate(angle);c.scale(1+feed*1.47,1-feed*.24);
    star(c,v,{id:51,kind:'sun'},{x:0,y:0},q.k*b.r,o);c.restore()
   }
   if(b.id===52&&t>.139){
    // A hypothetical rocky encounter. Fragments shear along the stream rather
    // than forming an expanding explosion on the surface.
    for(let i=0;i<178;i++){
     const [r,z,w,l,g,idx]=specks[i+326];
     const f=step(.139+.064*r,.275,t),d=f*(.22+.74*l);
     const center=lerp(b.pos,[.71,.02,.84],d);
     const chip=v.project(add(center,[(w-.5)*.5*(1-d),.21*sin(PI*d)+.42*(z-.5)*(1-d),(g-.5)*.37]));
     if(chip.z>.18&&f>0)rock(c,chip,chip.k*(.007+.034*r*r)*f,21*w+25*t,idx,step(.14,.2,t)*(1-step(.25,.278,t)))
    }
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<313;i++){
     const [r,z,w,l,g]=specks[i],d=(r+t*3)%1;
     const q=v.project(add(lerp(b.pos,[1.03,.27,.32],d),[.091*(w-.5),.113*(z-.5)+.18*sin(PI*d),.22*(l-.5)]));
     particles(c,q,clamp(q.k*(.004+.011*g),.41,3),'#ffc184',step(.139,.26,t)*(.31+.65*w))
    }c.restore()
   }
   if(b.id===52)renderPlanet(c,{...b,axis:unit(mul(b.pos,-1)),stretch:step(.117,.275,t)*.57,tex:'desert',tilt:.33,spin:t*7,sun:zero,tint:[1,1,1],atm:[.92,.53,.29]},v,{t},q,h===2?1.1:.96);
  }
 }
 function arrows(c,v,f){
  c.save();
  for(const b of f.list){
   if(!b.force||b.fade===0||len(b.force)<.00001)continue;
   const p=v.project(b.pos),q=v.project(add(b.pos,unit(b.force)));
   if(p.z<.3||q.z<.3)continue;
   const a=atan2(q.y-p.y,q.x-p.x),L=clamp(v.h*(.046+.055*Math.log1p(len(b.force)*12)),23,125);
   c.save();c.translate(p.x,p.y);c.rotate(a);c.strokeStyle=b.col;c.fillStyle=b.col;c.lineWidth=2.4;c.shadowColor='#081423';c.shadowBlur=6;
   c.beginPath();c.moveTo(0,0);c.lineTo(L,0);c.stroke();c.beginPath();c.moveTo(L+8,0);c.lineTo(L-5,-6);c.lineTo(L-5,6);c.fill();c.restore();
  }c.restore()
 }
 // Largest marker last, so small subhalos in front of the core stay selectable.
 let haloView;
 function halo(c,v,o,f){
  if(!haloView)haloView=createHaloView();
  renderPlanet.gpu=haloView(c,f,v,o);
  const targets=[];
  for(const b of f.list){
   const p=v.project(b.pos);if(p.z<.3||p.x<0||p.y<0||p.x>v.w||p.y>v.h)continue;
   targets.push({...p,id:b.id,r:clamp(b.r*p.k*.45,10*v.h/900,v.w*.07),name:b.name,col:b.col})
  }
  return {targets:targets.sort((a,b)=>a.r-b.r),ratios:null}
 }
 return function draw(c,o){
  const {width:w,height:h}=c.band||c.canvas,f=Realms.construct(o),v=Realms.camera(f,o,w,h),targets=[];
  if(o.scale==='darkmatter')return halo(c,v,o,f);
  c.globalCompositeOperation='source-over';c.globalAlpha=1;sky(c,v);
  if(o.scale==='planets')collision(c,v,o,f);else if(o.scale==='universes')island(c,v,o,f);else jets(c,v,o,f);
  if(o.vectors&&o.scale!=='jets')arrows(c,v,f);
  for(const b of f.list){
   if(b.fade<.41||b.shred>.49||b.id===43&&o.time>.86)continue;
   const p=v.project(b.pos);if(p.z<.3||p.x<0||p.y<0||p.x>w||p.y>h)continue;
   const other=o.scale==='universes'?.29:.79;
   targets.push({...p,id:b.id,r:clamp(b.r*p.k*other,10,w*.206),name:b.name,col:b.col});
  }
  return {targets,ratios:null}
 }
}
