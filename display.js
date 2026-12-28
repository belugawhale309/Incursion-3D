'use strict';
// All dimensions are physical pixels. Viewport geometry and input stay in CSS pixels.
const Clarity=(()=>{
 const HD=1920*1080,UHD=4*HD,EIGHT=16*HD;
 const bounded=(x,l,h)=>Math.min(h,Math.max(l,x));
 const size=(W,H,ratio,pixels,edge)=>{
  const scale=Math.min(ratio,Math.sqrt(pixels/(W*H)),edge/Math.max(W,H));
  return {w:Math.max(1,Math.round(W*scale)),h:Math.max(1,Math.round(H*scale))};
 };
 function plan(env){
  const {W,H,dpr=1,mode='auto',tv=false,portable=false,moving=false,gesture=false,locked=false,
   budget=HD,detail='auto',ceiling=EIGHT,compact=false}=env;
  const native=Math.max(1,dpr);
  const tier=mode==='8k'?EIGHT:mode==='4k'?UHD:mode==='hd'?HD:tv?Math.max(UHD,Math.min(W*H*native*native,EIGHT)):portable?4100000:EIGHT;
  const limit=Math.min(tier,ceiling,portable?UHD:EIGHT);
  const cap=limit<=HD?1920:limit<=UHD?3840:7680;
  const target=size(W,H,mode==='auto'&&!tv?native:Infinity,limit,cap);
  const adapt=moving&&(gesture||!locked);
  const cost=adapt?Math.min(budget,gesture?1120000:UHD):Infinity;
  const dims=cost<target.w*target.h?size(W,H,Infinity,cost,cap):target;
  const quality=detail!=='auto'?Number(detail):!adapt?2:gesture||cost<640000?0:cost<2300000?1:2;
  return {...dims,quality,target,adapt,compact:compact||portable,limited:tier>limit};
 }
 // Use a moving average and a small number of steps to avoid reallocating every frame.
 function governor(portable){
  const steps=[300000,500000,820000,1280*720,1600*900,HD,2560*1440,UHD];
  let ix=portable?1:4,avg=0,count=0;
  return {
   get pixels(){return steps[ix]},
   sample(ms,pixels){
    if(!Number.isFinite(ms)||ms<.1)return;
    avg=avg?.73*avg+.27*ms:ms;
    if(++count<6)return;
    if(avg>57&&ix>0)ix=Math.max(0,ix-(avg>104?2:1));
    else if(avg<29&&ix<steps.length-1&&pixels>steps[ix]*.94)ix++;
    else{count=0;return}
    count=0;avg=0;
   }
  }
 }
 function candidate(origin,boxes,x,y){
  let best=null,minimum=Infinity;
  for(const b of boxes){
   const dx=b.x-origin.x,dy=b.y-origin.y,forward=x*dx+y*dy,offset=Math.abs(y*dx-x*dy);
   if(forward<1)continue;
   const side=x?'h':'w',drift=Math.max(0,offset-(origin[side]+b[side])*.46);
   const score=forward+drift*2.85+offset*.31;
   if(score<minimum){best=b;minimum=score}
  }
  return best;
 }
 return {plan,governor,candidate,HD,UHD,EIGHT};
})();
