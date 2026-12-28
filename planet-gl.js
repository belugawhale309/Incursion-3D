'use strict';
// Only animated planets use the GPU. Static frames and all photographs use
// the same deterministic CPU path so exporting does not require a WebGL context.
function planetGPU(textures){
 const layer=newCanvas(1,1);
 const gl=layer.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
 if(!gl)return null;
 const maxSide=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 if(maxSide<2048)return null;
 const program=gl.createProgram();
 function shader(type,src){
  const object=gl.createShader(type);
  gl.shaderSource(object,src);gl.compileShader(object);
  if(!gl.getShaderParameter(object,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(object));
  gl.attachShader(program,object);gl.deleteShader(object)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 void main(){
  vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(xy*2.-1.,0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 precision highp int;
 uniform sampler2D surfaceMap,lavaMap;
 uniform vec3 spinAxis,meridian,east,sun,pull,tint,air;
 uniform vec4 tile,matter;
 uniform float wave,breakup,clock;
 uniform int kind;
 out vec4 rgba;
 const float PI=3.14159265359;
 float sat(float v){return clamp(v,0.,1.);}
 float hash(vec2 p){
   vec3 z=fract(p.xyx*vec3(.1031,.103,.0973));
   z+=dot(z,z.yzx+33.33);return fract((z.x+z.y)*z.z);
 }
 void main(){
  vec2 xy=vec2(gl_FragCoord.x+tile.x,gl_FragCoord.y-tile.y)*tile.z;
  float k=matter.x,zp=dot(xy,pull.xy),delta=1./(k*k)-k,zz=k+delta*pull.z*pull.z;
  float cz=-delta*pull.z*zp/zz;
  float d2=k*dot(xy,xy)+delta*zp*zp-zz*cz*cz;
  bool ocean=kind==0,hot=kind==1,rock=kind==2,gas=kind==3;
  if(d2>=1.){
    if(rock||d2>=1.35){rgba=vec4(0.);return;}
    float q=d2-1.;
    float a=(.52*exp(-q*42.)+.143*exp(-q*13.)+.27*exp(-q*172.))*clamp((dot(xy,sun.xy)+.1)*1.82,.035,1.);
    rgba=vec4((air*302.+vec3(29.,10.,9.))/255.,a*(ocean?1.:.58));return;
  }
  vec3 pos=vec3(xy,cz+sqrt((1.-d2)/zz));
  vec3 n=pos*sqrt(k)+dot(pos,pull)*(1./k-sqrt(k))*pull;
  n.z=max(.001,n.z);
  float d=dot(n,sun);
  vec3 land=vec3(dot(n,meridian),dot(n,spinAxis),dot(n,east));
  vec2 uv=vec2(matter.y+atan(land.x,land.z)/(2.*PI),.5-asin(clamp(land.y,-1.,1.))/PI);
  vec2 unitTexel=1./vec2(textureSize(surfaceMap,0));
  uv+=unitTexel*.5;
  vec3 tex=textureLod(surfaceMap,uv,0.).rgb*255.;
  float light=sqrt(max(0.,d+.025))*(ocean?1.15:1.12);
  float floorLight=(rock||gas)?.082:.062;
  float lim=1.-n.z,l2=lim*lim,l4=l2*l2;
  float haze=((ocean?75.:32.)*l2+139.*l4+68.*l4*l4)*clamp((d+.23)*3.6,.035,1.);
  if(rock)haze*=.17;
  float heat=matter.z,fire=0.,spec=0.;
  if(hot){fire=sat((tex.r-tex.g*1.28-17.)*.009)*.94+heat*.86;haze+=heat*(l4*188.+15.);}
  if(ocean){
   if(tex.b>tex.g*1.17&&tex.r<82.)spec=168.*pow(sat((d+n.z)*inversesqrt(max(.0001,2.+2.*sun.z))),94.);
   haze+=(24.*max(0.,.8-d)+30.*lim)*sat((d+.12)*6.2);
  }
  if(rock||hot||kind==4){
   float bump=255.*textureLod(surfaceMap,uv+vec2(unitTexel.x,0.),0.).r-tex.r;
   light*=clamp(1.+bump*.012*(1.-light*.48),.45,1.52);
  }
  vec3 col=tex*tint*(light*vec3(1.,.983,.98)+floorLight*vec3(1.,1.,1.35)+fire*vec3(1.,.93,.46))+haze*air+spec*vec3(1.,.88,.75)+vec3(3.,4.,8.)+heat*vec3(36.,10.,0.);
  if(ocean&&wave>0.){
   float arc=abs(dot(n,pull)),wrinkle=sin(31.*land.x+2.*sin(53.*land.y)+18.*clock)+.5*sin(130.*land.z);
   float crest=sin(74.*arc-clock*41.+wrinkle*.82);
   float foam=smoothstep(.82,1.,crest)*smoothstep(.05,.48,tex.b/255.)*sat((tex.b-tex.r)/80.)*wave*smoothstep(.1,.88,arc);
   col+=vec3(1.,1.1,1.17)*foam*(96.+146.*hash(floor(uv*4096.)))*clamp(d+.46,.16,1.);
  }
  if(ocean&&breakup>0.){
   vec3 magma=textureLod(lavaMap,uv,0.).rgb;
   float fade=smoothstep(.04,1.,breakup*1.42+(magma.r-.72)*.86);
   col=mix(col,magma*255.*(light+vec3(1.35,1.12,.67))+vec3(38.,10.,0.),fade);
  }
  if(ocean&&matter.w>.5&&d<-.035&&tex.b<tex.g*1.08&&tex.r>25.&&tex.g>27.&&tex.b<110.&&hash(floor(uv/unitTexel))>.944)
   col+=vec3(118.,68.,19.);
  rgba=vec4(col/255.,sat((1.-d2)*.48/tile.z));
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc={};
 for(const n of 'surfaceMap lavaMap spinAxis meridian east sun pull tint air tile matter wave breakup clock kind'.split(' '))loc[n]=gl.getUniformLocation(program,n);
 const images={};
 function bind(key,index){
  gl.activeTexture(gl.TEXTURE0+index);
  let map=images[key];
  if(map){gl.bindTexture(gl.TEXTURE_2D,map);return}
  map=images[key]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,map);
  const tex=textures[key];
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tex.w,tex.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(tex.data.buffer));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 }
 gl.uniform1i(loc.surfaceMap,0);gl.uniform1i(loc.lavaMap,1);
 bind('magma',1);
 const codes={ocean:0,magma:1,basalt:2,gas:3,desert:4,ice:5};
 return function shade(c,b,p,r,cam,fx,clock){
  if(gl.isContextLost())return false;
  const half=r*1.56;
  const x=Math.max(0,Math.floor(p.x-half)),y=Math.max(0,Math.floor(p.y-half));
  const w=Math.min(cam.w,Math.ceil(p.x+half))-x,h=Math.min(cam.h,Math.ceil(p.y+half))-y;
  if(w<=0||h<=0)return true;
  if(w>maxSide||h>maxSide||w*h>8500000)return false;
  // Limit allocation changes as the same objects get nearer or farther away.
  if(w>layer.width||h>layer.height){
   const reset=Math.max(w,layer.width)*Math.max(h,layer.height)>9600000;
   layer.width=Math.min(maxSide,Math.ceil(Math.max(w,reset?1:layer.width)/256)*256);
   layer.height=Math.min(maxSide,Math.ceil(Math.max(h,reset?1:layer.height)/256)*256);
  }
  if(gl.drawingBufferWidth<w||gl.drawingBufferHeight<h)return false;
  gl.viewport(0,0,w,h);
  bind(b.tex,0);
  gl.uniform3fv(loc.spinAxis,fx.axis);gl.uniform3fv(loc.meridian,fx.meridian);gl.uniform3fv(loc.east,fx.east);
  gl.uniform3fv(loc.sun,fx.sun);gl.uniform3fv(loc.pull,fx.pull);
  gl.uniform3fv(loc.tint,b.tint);gl.uniform3fv(loc.air,b.atm);
  gl.uniform4f(loc.tile,x-p.x,y+h-p.y,1/r,0);
  gl.uniform4f(loc.matter,1+(b.stretch||0),b.spin/TAU,b.heat||0,b.axis?0:1);
  gl.uniform1f(loc.wave,b.wave||0);gl.uniform1f(loc.breakup,b.breakage||0);
  gl.uniform1f(loc.clock,(clock-.28)*5);
  gl.uniform1i(loc.kind,codes[b.tex]);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(gl.getError()!==gl.NO_ERROR)throw new Error('Hardware rendering unavailable');
  c.drawImage(layer,0,layer.height-h,w,h,x,y,w,h);
  return true
 }
}
