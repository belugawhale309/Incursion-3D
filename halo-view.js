'use strict';
// Draw the halo in two ways at once. The mass map is a projected density in false
// color. The telescope view shows galaxies and a deep background, displaced by
// the same mass. WebGL 2 is used when present, with a coarser software version.
function createHaloView(){
 const LENSES=24,CELLS=256,copies=8;
 let set=null,gpu,tried=false;
 // One shared table of random numbers keeps the sky the same on every device.
 const table=(()=>{const r=rng(5521),a=new Float32Array(CELLS*CELLS*4);for(let i=0;i<a.length;i++)a[i]=r();return a})();
 function inverse(top){
  const n=4096,out=new Float32Array(n+1),total=Halo.mu(top);
  for(let i=1;i<=n;i++){let lo=0,hi=top;for(let k=0;k<26;k++){const m=(lo+hi)/2;if(Halo.mu(m)<i/n*total)lo=m;else hi=m}out[i]=hi}
  return q=>{const f=q*n,i=min(n-1,floor(f)),u=f-i;return i?mix(out[i],out[i+1],u):out[1]*sqrt(f)}
 }
 // Rows hold position, smoothing length, kind, rate or lag, heat and mass.
 function build(compact){
  const nm=compact?120000:240000,nx=compact?120000:230000,ng=compact?14000:26000,r=rng(3127);
  const normal=()=>sqrt(-2*Math.log(1-r()))*cos(TAU*r()),dir=()=>{const z=2*r()-1,a=TAU*r(),s=sqrt(1-z*z);return [s*cos(a),s*sin(a),z]};
  const seeds=new Float32Array(nm*4);for(let i=0;i<nm;i++){const d=dir();seeds.set(d,i*4);seeds[i*4+3]=r()}
  const order=new Uint32Array(nx);for(let i=0;i<nx;i++)order[i]=i;
  for(let i=nx-1;i>0;i--){const j=floor(r()*(i+1)),v=order[i];order[i]=order[j];order[j]=v}
  const extra=new Float32Array(nx*8),pull=inverse(14);let n=0;
  const put=(p,h,kind,lag,heat,mass)=>{if(n>=nx)return;const j=order[n++]*8;extra[j]=p[0];extra[j+1]=p[1];extra[j+2]=p[2];extra[j+3]=h;extra[j+4]=kind;extra[j+5]=lag;extra[j+6]=heat;extra[j+7]=mass};
  const web=floor(nx*.24),total=Halo.subs.reduce((a,s)=>a+s.m**.62,0);
  for(let i=0;i<web;i++){
   const s=.75+2.6*r()**.9,q=Halo.filament(i%4,s),w=(.05+.05*s)*(r()<.4?.45:1.25);
   put([q[0]+w*normal(),q[1]+w*normal(),q[2]+w*normal()],.018+.022*r(),-2,0,.12+.2*exp(-s),.17/web)
  }
  Halo.subs.forEach((s,k)=>{
   const count=max(60,floor((nx-web)*s.m**.62/total)),heat=.06+1.1*Math.cbrt(s.m);
   for(let i=0;i<count;i++){
    if(s.rate>0&&r()<.3){
     const lag=(r()<.5?-1:1)*(.05+.95*r()**1.6)*.95,w=s.r*(.1+.13*abs(lag));
     put([normal()*w,normal()*w,normal()*w],.007+.009*abs(lag),k,lag,heat+.1,s.m*.55/count)
    }else{const q=pull(r())/14*s.r;put(mul(dir(),q),max(.0028,.006*Math.cbrt(s.m/.003)*(q/s.r+.25)),k,0,heat,s.m/count)}
   }
  });
  while(n<nx)put([0,0,1e4],.01,-2,0,0,0);
  const group=new Float32Array(ng*8),cloud=inverse(Halo.group.conc);
  for(let i=0;i<ng;i++){
   const q=cloud(r())/Halo.group.conc*Halo.group.size,p=mul(dir(),q);
   group.set([p[0],p[1],p[2],.004+.028*q/Halo.group.size,-3,0,.27,Halo.group.mass/ng],i*8)
  }
  const jitter=new Float32Array(1100*copies*3);for(let i=0;i<jitter.length;i++)jitter[i]=normal()*.013;
  return {compact,nm,nx,ng,seeds,main:new Float32Array(nm*8),extra,group,jitter,trail:new Float32Array(1100*copies*8),conc:0,stream:null}
 }
 function shapeHalo(c){
  const {seeds,main,nm}=set,top=Halo.outer*c,find=inverse(top),total=Halo.mu(top)/Halo.mu(c),norm=c**3/(4*PI*Halo.mu(c));
  for(let i=0;i<nm;i++){
   const x=find(seeds[i*4+3]),r=max(x/c,1e-4),j=i*8,m=Halo.mu(x)/Halo.mu(c);
   main[j]=seeds[i*4]*r;main[j+1]=seeds[i*4+1]*r;main[j+2]=seeds[i*4+2]*r;
   main[j+3]=clamp(1.5*Math.cbrt(total/(nm*norm/(max(x,.02)*(1+x)**2))),.0035,.05);
   main[j+4]=-1;main[j+5]=min(9,sqrt(m/r**3));main[j+6]=.38+.62*exp(-r*2.1);main[j+7]=.4*total/nm
  }
  set.conc=c;set.stream=Halo.stream(c);set.lost=Halo.group.mass-Halo.orbit(c)[Halo.steps].m
 }
 function trail(time){
  const {data,born,count,rows}=set.stream,k=clamp(time)*(rows-1),row=min(rows-2,floor(k)),u=k-row,out=set.trail;let n=0;
  for(let j=0;j<count;j++){
   if(born[j]>time)continue;
   const a=(row*count+j)*3,b=a+count*3,early=data[a]>999,f=early?1:u,fade=step(0,.012,time-born[j]);
   if(data[b]>999)continue;
   for(let i=0;i<copies;i++){
    const q=(j*copies+i)*3,o=n++*8,w=.35+min(1,(time-born[j])*5);
    for(let d=0;d<3;d++)out[o+d]=(early?data[b+d]:mix(data[a+d],data[b+d],f))+set.jitter[q+d]*w;
    out[o+3]=.013;out[o+4]=-2;out[o+5]=0;out[o+6]=.24;out[o+7]=fade*set.lost/(count*copies)
   }
  }
  return n
 }
 function galaxies(f,v){
  const out=[],put=(pos,r,seed)=>{const p=v.project(pos),size=clamp(1.47*r*p.k,4.4*v.h/900,.26*v.h);if(p.z>.2&&p.x>-size&&p.x<v.w+size&&p.y>-size&&p.y<v.h+size)out.push(p.x,p.y,size,seed)};
  for(let i=0;i<260;i++)put(Halo.place(Halo.subs[i],f.clock),Halo.subs[i].r,i);
  put(f.group.pos,.11,301);
  for(let i=0;i<8;i++){const a=i*2.4,q=f.group.tidal*(.24+.075*i);put(add(f.group.pos,[q*cos(a),q*sin(a)*.8,q*sin(a*1.7)*.7]),.026+.004*(i%4),302+i)}
  return new Float32Array(out)
 }
 // The Stream view dims the halo and lifts the stripped material so it can be seen.
 const light=o=>o.shot===3?[.3,7]:[1,1];
 // Projected ellipse of the triaxial halo and the positions of the largest lenses.
 function optics(f,v,o){
  const column=[0,1,2].map(i=>Halo.shape.map(r=>r[i])),a=column.map(q=>dot(v.right,q)),b=column.map(q=>dot(v.up,q));
  const xx=dot(a,a),xy=dot(a,b),yy=dot(b,b),det=xx*yy-xy*xy,root=sqrt(det),e=[yy/det,-xy/det,xx/det],k=.42;
  const at=pos=>{const p=v.project(pos);return [(p.x-v.cx)/v.scale,(v.cy-p.y)/v.scale]},centre=at([0,0,0]),lens=new Float32Array(LENSES*4);
  const mass=[{pos:f.group.pos,m:f.group.mass,r:f.group.tidal},...Halo.subs.slice(0,LENSES-1).map(s=>({pos:Halo.place(s,f.clock),m:s.m,r:s.r}))];
  mass.forEach((s,i)=>{const p=at(s.pos);lens.set([p[0]-centre[0],p[1]-centre[1],s.m,s.r],i*4)});
  return {centre,lens,density:e,scale:(o.shot===3?.3:1)/root,form:[1-k+k*e[0]*root,k*e[1]*root,1-k+k*e[2]*root],K:o.straight?0:f.lens.K,c:o.haloConc||7,pan:[v.yaw*.42-.21,v.pitch*.42-.1176]}
 }

 function hardware(){
  const layer=newCanvas(1,1),gl=layer.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false});
  if(!gl||!gl.getExtension('EXT_color_buffer_float')||gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048)return null;
  const head='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  function program(vertex,fragment){
   const p=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(type);gl.shaderSource(s,head+src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);gl.deleteShader(s)
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
   const at={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name.replace('[0]','');at[n]=gl.getUniformLocation(p,n)}
   return {p,at}
  }
  const dots=program(`layout(location=0)in vec4 a;layout(location=1)in vec4 b;
  uniform mat3 view,shape;uniform vec3 origin,group;uniform vec4 lensing;uniform vec2 centre,size;uniform float clock,gain,ratio,cap,tidal;
  uniform sampler2D orbits;out vec2 load;
  void main(){
   vec3 p=a.xyz;float w=b.w*gain;
   if(b.x>=0.){int k=int(b.x+.5);vec4 A=texelFetch(orbits,ivec2(k,0),0),B=texelFetch(orbits,ivec2(k,1),0),C=texelFetch(orbits,ivec2(k,2),0);float f=A.w+B.w*clock+b.y;p+=A.xyz*cos(f)+B.xyz*sin(f)+C.xyz;}
   else if(b.x>-1.5){float r=length(p);vec3 e=p/r,x=normalize(cross(e,fract(e.zxy*vec3(91.7,57.3,73.1))-.5+vec3(.013,.007,.003)));float f=b.y*clock;p=shape*(r*(e*cos(f)+x*sin(f)));}
   else if(b.x<-2.5){if(length(p)>tidal)w=0.;p+=group;}
   vec3 q=view*(p-origin);float depth=lensing.x+q.z;
   if(depth<.05||w<=0.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;load=vec2(0.);return;}
   float k=lensing.y/depth,unit=k*ratio,px=clamp(2.*a.w*unit*(b.x>-1.5&&b.x<0.?1.35:1.),1.6,cap),radius=px/(2.*unit);
   vec2 s=vec2(centre.x+q.x*k,centre.y-q.y*k)/size;
   gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);gl_PointSize=px;load=vec2(1.,b.z)*w*1.4/(radius*radius);
  }`,`in vec2 load;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;o=vec4(load*(exp(-4.*r)-.018),0.,1.);}`);
  const picture=program(`void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}`,`out vec4 o;
  uniform sampler2D map,noise;uniform vec4 tile,frame,lens[${LENSES}];uniform vec3 form,density;uniform vec2 centre,pan;
  uniform vec2 halo;uniform float unit,norm,K,c,mc,photo,dark,pixel,starPixel;
  vec4 T(ivec2 n){return texelFetch(noise,n&255,0);}
  float at(float x){return x<.999?acosh(1./x)/sqrt(1.-x*x):x>1.001?acos(1./x)/sqrt(x*x-1.):1.;}
  vec3 deep(vec2 b,float cell,ivec2 seed,float size,float lum,float fill,float foot){
   vec3 sum=vec3(0.);ivec2 g=ivec2(floor(b/cell));
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec2 n=g+ivec2(i,j);vec4 h=T(n+seed);if(h.w>fill)continue;vec4 k=T(n.yx+seed+77);
    vec2 d=b-(vec2(n)+h.xy)*cell;float a=k.x*6.283,ca=cos(a),sa=sin(a);d=vec2(ca*d.x+sa*d.y,(ca*d.y-sa*d.x)/mix(.28,1.,k.y));
    float s=size*(.45+1.1*h.z*h.z),se=sqrt(s*s+foot*foot),r=length(d)/se;if(r>7.)continue;
    float disc=exp(-1.8*r),core=exp(-7.*r);
    if(k.z>.45&&r>.001){float arm=cos(2.*atan(d.y,d.x)-5.*log(r+.12)+k.w*6.28);disc*=mix(1.,.55+.75*arm*arm,smoothstep(.25,.9,r)*clamp(1.4-foot/s,0.,1.));}
    vec3 tint=k.w<.5?mix(vec3(.45,.68,1.),vec3(.8,.9,1.),k.w*2.):k.w<.8?vec3(1.,.8,.58):vec3(1.,.42,.26);
    sum+=(disc*tint+core*vec3(1.118,.99,.884))*lum*(.35+k.z)*s*s/(se*se);
   }
   return sum;
  }
  vec3 stars(vec2 b){
   vec3 sum=vec3(0.);float cell=.34;ivec2 g=ivec2(floor(b/cell));
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec2 n=g+ivec2(i,j);vec4 h=T(n+191);if(h.w>.2)continue;vec2 d=(b-(vec2(n)+.15+.7*h.xy)*cell)/starPixel;
    float L=h.z*h.z*h.z*1.5+.12,r=length(d);if(r>150.)continue;float s=exp(-r*r*.35)*3.+.5/(1.+r*r);
    for(int k=0;k<3;k++){float a=float(k)*1.0472+.5236;vec2 e=vec2(cos(a),sin(a));float t=abs(dot(d,e)),w=abs(dot(d,vec2(-e.y,e.x)));s+=exp(-w*w*1.1)*exp(-t/(5.+22.*L))*.8;}
    s+=exp(-d.y*d.y*1.1)*exp(-abs(d.x)/(4.+9.*L))*.3;
    sum+=s*L*mix(vec3(1.,.8,.62),vec3(.72,.85,1.),T(n+23).x)*(1.-smoothstep(110.,150.,r));
   }
   return sum;
  }
  vec3 ramp(float t,float hot){
   vec3 a=vec3(.004,.008,.016),b=vec3(.018,.07,.135),k=vec3(.09,.31,.44),d=vec3(.5,.75,.83),e=vec3(.96,.99,1.);
   vec3 A=vec3(.006,.008,.014),B=vec3(.10,.055,.085),C=vec3(.52,.20,.15),D=vec3(.95,.62,.42),F=vec3(1.,.965,.9);
   float s=clamp(t,0.,1.)*4.;
   vec3 x=s<1.?mix(a,b,s):s<2.?mix(b,k,s-1.):s<3.?mix(k,d,s-2.):mix(d,e,s-3.);
   vec3 y=s<1.?mix(A,B,s):s<2.?mix(B,C,s-1.):s<3.?mix(C,D,s-2.):mix(D,F,s-3.);return mix(x,y,hot);
  }
  void main(){
   vec2 px=(vec2(gl_FragCoord.x,tile.w-gl_FragCoord.y)+tile.xy)*tile.z,uv=px/frame.xy;
   vec2 u=vec2(px.x-centre.x,centre.y-px.y)*unit,p=u-halo;vec3 col=vec3(0.);
   if(photo>.002){
    vec2 q=vec2(form.x*p.x+form.y*p.y,form.y*p.x+form.z*p.y);float r=sqrt(max(dot(p,q),1e-9)),x=max(r*c,1e-3);
    vec2 bend=K*((log(x*.5)+at(x))/mc+${Halo.cD.mass}*r/(r+${Halo.cD.core}))/(r*r)*q;
    for(int i=0;i<${LENSES};i++){vec2 d=p-lens[i].xy;float l=length(d)+1e-5;bend+=K*lens[i].z/(l+lens[i].w*.35)*d/l;}
    vec2 b=p-bend+pan;float foot=pixel*.55;
    vec3 g=deep(b,.115,ivec2(11,5),.0085,.62,.55,foot)+deep(b+7.7,.046,ivec2(37,90),.0042,.42,.72,foot)+deep(b+3.1,.019,ivec2(71,140),.002,.26,.75,foot);
    float R=sqrt(max(dot(p,q),0.));
    g+=min(vec3(1.,.83,.62)*(1.5*exp(-3.6*(pow(R/.012,.33)-1.))/(1.+R*R*30.)+.05*exp(-R/.07)),vec3(6.));
    g+=stars(u+pan*.9+2.3)*(1.-.75*dark)+vec3(.0035,.0045,.007);
    col=(1.-exp(-g*1.55))*photo;
   }
   if(dark>.002){
    vec2 at2=vec2(uv.x,1.-uv.y);vec2 M=texture(map,at2).rg*.86+textureLod(map,at2,3.).rg*.1+textureLod(map,at2,5.).rg*.04;
    float re=sqrt(max(dot(p,vec2(density.x*p.x+density.y*p.y,density.y*p.x+density.z*p.y)),1e-8)),x=max(re*c,.03);
    float s=abs(x-1.)<.004?1./3.:(1.-at(x))/(x*x-1.);
    float smoothPart=.62*s*c*c/(6.2832*mc)*norm*(1.-smoothstep(.75,1.75,re));
    M+=vec2(1.,.38+.62*exp(-re*2.1))*smoothPart;
    float t=log(1.+M.r/.05)/log(1501.),hot=smoothstep(.3,.78,M.g/max(M.r,1e-5));
    col=1.-(1.-col*mix(1.,.8,dark))*(1.-ramp(pow(t,1.12),hot)*dark);
   }
   vec2 edge=uv*2.-1.;col*=1.-.08*dot(edge,edge);
   col=pow(max(col,0.),vec3(.88))+(T(ivec2(px)).x-.5)*.014;o=vec4(col,1.);
  }`);
  const lights=program(`layout(location=0)in vec4 g;uniform vec4 tile;uniform vec2 extent;out vec2 at;flat out vec3 look;
  void main(){vec2 s=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;at=s;vec2 px=((g.xy+s*g.z*.5)/tile.z-tile.xy)/extent;gl_Position=vec4(px.x*2.-1.,1.-px.y*2.,0.,1.);look=vec3(fract(g.w*.618)*3.14,.45+.55*fract(g.w*.381+.2),fract(g.w*.731));}`,
  `in vec2 at;flat in vec3 look;uniform float photo;out vec4 o;void main(){float e=1.-dot(at,at);if(e<0.)discard;float c=cos(look.x),s=sin(look.x);vec2 d=vec2(c*at.x+s*at.y,(c*at.y-s*at.x)/look.y);
  float L=1.5*exp(-3.1*(pow(length(d)*7.+.02,.42)-.55))*e*e;vec3 k=look.z>.82?vec3(.72,.85,1.):mix(vec3(1.,.8,.55),vec3(1.,.88,.7),look.z);o=vec4((1.-exp(-L*k*.8))*photo,0.);}`);
  function texture(w,h,data){
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,data);
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);return t
  }
  const n=Halo.subs.length,rows=new Float32Array(n*12);
  Halo.subs.forEach((s,i)=>{rows.set([...s.a,s.phase],i*4);rows.set([...s.b,s.rate],(n+i)*4);rows.set([...s.c,0],(2*n+i)*4)});
  const orbits=texture(n,3,rows),noise=texture(CELLS,CELLS,table),map=gl.createTexture(),frame=gl.createFramebuffer();
  function points(size,usage){
   const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,size,usage);
   for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}return {a,b}
  }
  const main=points(set.main.byteLength,gl.DYNAMIC_DRAW),extra=points(set.extra,gl.STATIC_DRAW),group=points(set.group,gl.STATIC_DRAW),tail=points(set.trail.byteLength,gl.DYNAMIC_DRAW);
  const quads=gl.createVertexArray(),quadData=gl.createBuffer(),empty=gl.createVertexArray();
  gl.bindVertexArray(quads);gl.bindBuffer(gl.ARRAY_BUFFER,quadData);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);
  let mw=0,mh=0,loaded=0,key='',edge=[0,0];
  const bind=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)};
  function density(f,v,o){
   const side=o.live?[640,860,1100][o.quality]:o.compact?1200:1600,ratio=min(1,side/max(v.w,v.h)),w=max(2,Math.round(v.w*ratio)),h=max(2,Math.round(v.h*ratio));
   const tag=[w,h,v.w,v.h,o.time,v.yaw,v.pitch,v.scale,v.origin,v.cx,v.cy,o.haloConc,o.quality,o.live,o.shot===3].join();
   if(tag===key)return;
   bind(0,map);
   if(w!==mw||h!==mh){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);mw=w;mh=h;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   }
   gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Float target unavailable');
   gl.bindBuffer(gl.ARRAY_BUFFER,main.b);if(loaded!==set.conc){gl.bufferSubData(gl.ARRAY_BUFFER,0,set.main);loaded=set.conc}
   const lost=trail(o.time);gl.bindBuffer(gl.ARRAY_BUFFER,tail.b);if(lost)gl.bufferSubData(gl.ARRAY_BUFFER,0,set.trail,0,lost*8);
   gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   gl.useProgram(dots.p);const a=dots.at,L=v.look;
   gl.uniformMatrix3fv(a.view,false,[v.right[0],v.up[0],L[0],v.right[1],v.up[1],L[1],v.right[2],v.up[2],L[2]]);
   gl.uniformMatrix3fv(a.shape,false,Halo.shape.flat());gl.uniform3fv(a.origin,v.origin);gl.uniform3fv(a.group,f.group.pos);
   gl.uniform4f(a.lensing,v.d,v.f,0,0);gl.uniform2f(a.centre,v.cx,v.cy);gl.uniform2f(a.size,v.w,v.h);
   gl.uniform1f(a.clock,f.clock);gl.uniform1f(a.ratio,h/v.h);gl.uniform1f(a.cap,clamp(48*v.scale/v.h*h/900+8,20,72));gl.uniform1f(a.tidal,f.group.tidal);
   gl.uniform1i(a.orbits,1);bind(1,orbits);
   const part=o.live?[.4,.68,1][o.quality]:1,[rest,lit]=light(o);
   for(const [mesh,count,gain] of [[main,set.nm,rest],[extra,set.nx,rest],[group,set.ng,min(lit,2)]]){gl.uniform1f(a.gain,gain/part);gl.bindVertexArray(mesh.a);gl.drawArrays(gl.POINTS,0,floor(count*part))}
   gl.uniform1f(a.gain,lit);gl.bindVertexArray(tail.a);if(lost)gl.drawArrays(gl.POINTS,0,lost);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);bind(0,map);gl.generateMipmap(gl.TEXTURE_2D);key=tag
  }
  return function paint(c,f,v,o,photo,dark){
   if(gl.isContextLost())return false;
   if(dark>.002)density(f,v,o);
   const top=c.band?.y||0,height=c.band?c.canvas.height:v.h,limit=[520000,1050000,2100000][o.quality];
   const s=o.live?min(1,sqrt(limit/(v.w*v.h))):1,W=Math.ceil(v.w*s),H=Math.ceil(height*s),e=optics(f,v,o),stars=photo>.002?galaxies(f,v):[];
   if(stars.length){gl.bindBuffer(gl.ARRAY_BUFFER,quadData);gl.bufferData(gl.ARRAY_BUFFER,stars,gl.DYNAMIC_DRAW)}
   for(let y=0;y<H;y+=2048)for(let x=0;x<W;x+=2048){
    const w=min(2048,W-x),h=min(2048,H-y);
    if(edge[0]<w||edge[1]<h){edge=[max(edge[0],w),max(edge[1],h)];layer.width=edge[0];layer.height=edge[1]}
    if(gl.drawingBufferWidth<w||gl.drawingBufferHeight<h)return false;
    gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.useProgram(picture.p);const a=picture.at;
    bind(0,map);bind(2,noise);gl.uniform1i(a.map,0);gl.uniform1i(a.noise,2);
    gl.uniform4f(a.tile,x,y+top*s,1/s,h);gl.uniform4f(a.frame,v.w,v.h,0,0);gl.uniform2f(a.centre,v.cx,v.cy);gl.uniform1f(a.unit,1/v.scale);
    gl.uniform1f(a.pixel,1/(s*v.scale));gl.uniform1f(a.starPixel,v.h/900/v.scale);gl.uniform2fv(a.halo,e.centre);gl.uniform2fv(a.pan,e.pan);
    gl.uniform3fv(a.form,e.form);gl.uniform3fv(a.density,e.density);gl.uniform1f(a.norm,e.scale);gl.uniform4fv(a.lens,e.lens);
    gl.uniform1f(a.K,e.K);gl.uniform1f(a.c,e.c);gl.uniform1f(a.mc,Halo.mu(e.c));gl.uniform1f(a.photo,photo);gl.uniform1f(a.dark,dark);
    gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);
    if(stars.length){
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(lights.p);gl.uniform4f(lights.at.tile,x,y+top*s,1/s,h);gl.uniform2f(lights.at.extent,w,h);gl.uniform1f(lights.at.photo,photo);
     gl.bindVertexArray(quads);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,stars.length/4)
    }
    // Waiting for one pixel lets adaptive playback measure the real cost.
    if(o.live)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    if(gl.getError()!==gl.NO_ERROR)throw new Error('Halo shading unavailable');
    c.drawImage(layer,0,edge[1]-h,w,h,x/s,y/s+top,w/s,h/s)
   }
   return true
  }
 }

 // Software version. Fewer particles and pixels, with the same formulas.
 let saved='',page=null,pen;
 function software(c,f,v,o,photo,dark){
  const ratio=min(1,(o.live?[200,260,320][o.quality]:o.photo?960:640)/max(v.w,v.h)),w=max(2,Math.round(v.w*ratio)),h=max(2,Math.round(v.h*ratio));
  const tag=[w,h,v.w,v.h,o.time,v.yaw,v.pitch,v.scale,v.origin,v.cx,o.haloConc,o.haloMass,photo,dark,o.straight,o.shot===3].join();
  if(tag!==saved){
   if(!page){page=newCanvas(w,h);pen=page.getContext('2d')}
   if(page.width!==w||page.height!==h){page.width=w;page.height=h}
   const mass=new Float32Array(w*h),heat=new Float32Array(w*h),sx=v.w/w,e=optics(f,v,o),mc=Halo.mu(e.c),image=pen.createImageData(w,h),out=image.data;
   if(dark>.002){
    const splat=(p,size,hot,m)=>{
     const q=v.project(p);if(q.z<.05)return;
     const unit=q.k/sx,r=clamp(size*unit,1.1,9),x=q.x/sx,y=q.y/sx,world=r/unit,k=m*1.4/(world*world);
     for(let j=max(0,Math.ceil(y-r-.5));j<=min(h-1,y+r-.5);j++)for(let i=max(0,Math.ceil(x-r-.5));i<=min(w-1,x+r-.5);i++){
      const d=((i+.5-x)**2+(j+.5-y)**2)/(r*r);if(d>=1)continue;const a=k*(exp(-4*d)-.018);mass[j*w+i]+=a;heat[j*w+i]+=a*hot
     }
    };
    const [rest,lit]=light(o),run=(rows,total,count,move,share=rest)=>{count=min(total,count);const gain=total/count*share;for(let i=0;i<count;i++){const j=i*8,p=move([rows[j],rows[j+1],rows[j+2]],rows,j);if(p)splat(p,rows[j+3],rows[j+6],rows[j+7]*gain)}};
    const n=o.live?.4:1,fr=x=>x-floor(x);
    run(set.main,set.nm,26000*n,(p,a,j)=>{const r=len(p),u=mul(p,1/r),x=unit(cross(u,[fr(u[2]*91.7)-.487,fr(u[0]*57.3)-.493,fr(u[1]*73.1)-.497])),q=a[j+5]*f.clock;return Halo.stretch(mul(add(mul(u,cos(q)),mul(x,sin(q))),r))});
    run(set.extra,set.nx,60000*n,(p,a,j)=>{const k=a[j+4];if(k<0)return p;const s=Halo.subs[k],q=s.phase+s.rate*f.clock+a[j+5];return add(p,add(add(mul(s.a,cos(q)),mul(s.b,sin(q))),s.c))});
    run(set.group,set.ng,7000*n,p=>len(p)>f.group.tidal?null:add(p,f.group.pos),min(lit,2));
    const lost=trail(o.time);if(lost)run(set.trail,lost,lost,p=>p,lit)
   }
   const S=(a,b,x)=>smooth((x-a)/(b-a)),T=(x,y,k)=>table[(((y&255)<<8)+(x&255))*4+k],at=x=>x<.999?Math.acosh(1/x)/sqrt(1-x*x):x>1.001?Math.acos(1/x)/sqrt(x*x-1):1;
   const rgb=[0,0,0],pixel=sx/v.scale,foot=pixel*.55,star=max(v.h/900,sx*.8)/v.scale;
   function deep(x,y,cell,s0,s1,size,lum,fill){
    const gx=floor(x/cell),gy=floor(y/cell);
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const a=gx+i,b=gy+j,X=a+s0,Y=b+s1;if(T(X,Y,3)>fill)continue;
     const z=T(X,Y,2),s=size*(.45+1.1*z*z),se=sqrt(s*s+foot*foot),dx=x-(a+T(X,Y,0))*cell,dy=y-(b+T(X,Y,1))*cell;
     if(dx*dx+dy*dy>49*se*se)continue;
     const P=b+s0+77,Q=a+s1+77,turn=T(P,Q,0)*6.283,u=cos(turn)*dx+sin(turn)*dy,t=(cos(turn)*dy-sin(turn)*dx)/mix(.28,1,T(P,Q,1)),r=Math.hypot(u,t)/se;if(r>7)continue;
     const kz=T(P,Q,2),kw=T(P,Q,3);let disc=exp(-1.8*r);const core=exp(-7*r),L=lum*(.35+kz)*s*s/(se*se);
     if(kz>.45&&r>.001){const arm=cos(2*atan2(t,u)-5*Math.log(r+.12)+kw*6.28);disc*=mix(1,.55+.75*arm*arm,S(.25,.9,r)*clamp(1.4-foot/s))}
     const tint=kw<.5?[mix(.45,.8,kw*2),mix(.68,.9,kw*2),1]:kw<.8?[1,.8,.58]:[1,.42,.26];
     rgb[0]+=(disc*tint[0]+core*1.118)*L;rgb[1]+=(disc*tint[1]+core*.99)*L;rgb[2]+=(disc*tint[2]+core*.884)*L
    }
   }
   function starlight(x,y,gain){
    const cell=.34,gx=floor(x/cell),gy=floor(y/cell);
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const a=gx+i,b=gy+j;if(T(a+191,b+191,3)>.2)continue;
     const dx=(x-(a+.15+.7*T(a+191,b+191,0))*cell)/star,dy=(y-(b+.15+.7*T(a+191,b+191,1))*cell)/star,r=Math.hypot(dx,dy);if(r>150)continue;
     const L=T(a+191,b+191,2)**3*1.5+.12;let s=exp(-r*r*.35)*3+.5/(1+r*r);
     for(let k=0;k<3;k++){const q=k*1.0472+.5236,t=abs(dx*cos(q)+dy*sin(q)),d=dy*cos(q)-dx*sin(q);s+=exp(-d*d*1.1)*exp(-t/(5+22*L))*.8}
     const k=T(a+23,b+23,0),g=s*L*gain*(1-S(110,150,r));rgb[0]+=g*mix(1,.72,k);rgb[1]+=g*mix(.8,.85,k);rgb[2]+=g*mix(.62,1,k)
    }
   }
   const cold=[[.004,.008,.016],[.018,.07,.135],[.09,.31,.44],[.5,.75,.83],[.96,.99,1]],warm=[[.006,.008,.014],[.1,.055,.085],[.52,.2,.15],[.95,.62,.42],[1,.965,.9]];
   const F=e.form,Q=e.density,col=[0,0,0];
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const X=((i+.5)*sx-v.cx)/v.scale,Y=(v.cy-(j+.5)*v.h/h)/v.scale,x=X-e.centre[0],y=Y-e.centre[1],n=j*w+i;col[0]=col[1]=col[2]=0;
    if(photo>.002){
     const qx=F[0]*x+F[1]*y,qy=F[1]*x+F[2]*y,r=sqrt(max(x*qx+y*qy,1e-9)),z=max(r*e.c,1e-3),B=e.K*((Math.log(z*.5)+at(z))/mc+Halo.cD.mass*r/(r+Halo.cD.core))/(r*r);
     let bx=x-B*qx,by=y-B*qy;
     for(let k=0;k<LENSES;k++){const dx=x-e.lens[k*4],dy=y-e.lens[k*4+1],l=Math.hypot(dx,dy)+1e-5,g=e.K*e.lens[k*4+2]/(l+e.lens[k*4+3]*.35)/l;bx-=g*dx;by-=g*dy}
     bx+=e.pan[0];by+=e.pan[1];rgb[0]=.0035;rgb[1]=.0045;rgb[2]=.007;
     deep(bx,by,.115,11,5,.0085,.62,.55);deep(bx+7.7,by+7.7,.046,37,90,.0042,.42,.72);deep(bx+3.1,by+3.1,.019,71,140,.002,.26,.75);
     starlight(X+e.pan[0]*.9+2.3,Y+e.pan[1]*.9+2.3,1-.75*dark);
     const g=1.5*exp(-3.6*((r/.012)**.33-1))/(1+r*r*30)+.05*exp(-r/.07);
     for(let k=0;k<3;k++)col[k]=(1-exp(-(rgb[k]+min(6,g*[1,.83,.62][k]))*1.55))*photo
    }
    if(dark>.002){
     const re=sqrt(max(x*(Q[0]*x+Q[1]*y)+y*(Q[1]*x+Q[2]*y),1e-8)),z=max(re*e.c,.03),s=abs(z-1)<.004?1/3:(1-at(z))/(z*z-1),g=.62*s*e.c*e.c/(TAU*mc)*e.scale*(1-S(.75,1.75,re));
     const m=mass[n]+g,hot=S(.3,.78,(heat[n]+g*(.38+.62*exp(-re*2.1)))/max(m,1e-5)),t=clamp((Math.log(1+m/.05)/Math.log(1501))**1.12)*4,k=min(3,floor(t)),u=t-k;
     for(let q=0;q<3;q++){const tone=mix(mix(cold[k][q],cold[k+1][q],u),mix(warm[k][q],warm[k+1][q],u),hot);col[q]=1-(1-col[q]*mix(1,.8,dark))*(1-tone*dark)}
    }
    const a=(i+.5)/w*2-1,b=(j+.5)/h*2-1,shade=1-.08*(a*a+b*b);
    for(let k=0;k<3;k++)out[n*4+k]=255*max(0,col[k]*shade)**.88;out[n*4+3]=255
   }
   pen.globalCompositeOperation='source-over';pen.putImageData(image,0,0);
   if(photo>.002){
    pen.globalCompositeOperation='lighter';const g=galaxies(f,v);
    for(let i=0;i<g.length;i+=4){
     const x=g[i]/sx,y=g[i+1]/sx,r=max(1.6,g[i+2]/sx*.5),blue=(g[i+3]*.731)%1>.82,tone=blue?'184,217,255':'255,214,160',fill=pen.createRadialGradient(x,y,0,x,y,r);
     fill.addColorStop(0,`rgba(${tone},${.95*photo})`);fill.addColorStop(.05,`rgba(${tone},${.57*photo})`);fill.addColorStop(.14,`rgba(${tone},${.27*photo})`);fill.addColorStop(.42,`rgba(${tone},${.035*photo})`);fill.addColorStop(1,`rgba(${tone},0)`);
     pen.fillStyle=fill;pen.fillRect(x-r,y-r,2*r,2*r)
    }
   }
   saved=tag
  }
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(page,0,0,v.w,v.h)
 }
 return function draw(c,f,v,o){
  if(!set)set=build(!!o.compact);
  const conc=o.haloConc||7;if(set.conc!==conc)shapeHalo(conc);
  const reveal=o.reveal??.72,photo=1-step(.55,1,reveal),dark=step(0,.55,reveal);
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;
  let done=false;
  if(!tried){tried=true;try{gpu=hardware()}catch(e){console.warn('Halo uses software shading',String(e));gpu=null}}
  if(gpu)try{done=gpu(c,f,v,o,photo,dark)}catch(e){console.warn('Halo uses software shading',String(e));gpu=null}
  if(!done)software(c,f,v,o,photo,dark);
  c.restore();return done
 }
}
