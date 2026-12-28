'use strict';
importScripts('space.js?v=0d3fecd41ebf','gravity.js?v=0d3fecd41ebf','atlas.js?v=0d3fecd41ebf','dynamics.js?v=0d3fecd41ebf','realms.js?v=0d3fecd41ebf','planet-gl.js?v=0d3fecd41ebf','light.js?v=0d3fecd41ebf','nova.js?v=0d3fecd41ebf','capture.js?v=0d3fecd41ebf');
let screen,renderer,context,activeJob=0;
onmessage=async ({data})=>{
 try{
  if(data.abort){activeJob=0;return}
  if(data.photo){
   const id=activeJob=data.photo;
   try{
    const blob=await Photo.render(renderer,data.state,data.tier,
     progress=>self.postMessage({photo:id,progress}),()=>activeJob!==id);
    self.postMessage({photo:id,blob});
   }catch(e){self.postMessage({photo:id,problem:String(e)})}
   finally{activeJob=0}
   return
  }
  if(data.init){
   let im={};
   await Promise.all(assets.map(async n=>{
    const res=await fetch('art/'+n+'.webp');if(!res.ok)throw Error('Material unavailable');
    im[n]=await createImageBitmap(await res.blob());
   }));
   renderer=makeScene(im);screen=new OffscreenCanvas(1,1);context=screen.getContext('2d',{alpha:false});
   self.postMessage({ready:true});return
  }
  const {w,h,state}=data;
  if(screen.width!==w||screen.height!==h){screen.width=1;screen.height=h;screen.width=w}
  if(!context||context.isContextLost?.())throw new Error('Frame size unavailable');
  const start=performance.now(),{targets,ratios}=renderer.draw(context,state);
  const bitmap=screen.transferToImageBitmap();
  if(bitmap.width!==w||bitmap.height!==h)throw new Error("Frame unavailable");
  self.postMessage({bitmap,targets,ratios,w,h,gpu:renderer.gpu,cost:performance.now()-start},[bitmap]);
 }catch(e){self.postMessage({error:String(e)})}
};
