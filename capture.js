'use strict';
// Render a 16:9 camera view in bands. The PNG writer emits one continuous zlib
// stream across all bands, so a phone never needs a 33-megapixel canvas.
const Photo=(()=>{
 const word=x=>new Uint8Array([x>>>24,x>>>16,x>>>8,x]);
 const crcTable=new Uint32Array(256);
 for(let i=0;i<256;i++){
  let c=i;
  for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;
  crcTable[i]=c;
 }
 function chunk(key,data=new Uint8Array(0)){
  const tag=Uint8Array.from(key,s=>s.charCodeAt(0));
  let crc=0xffffffff;
  for(const segment of [tag,data])for(let i=0;i<segment.length;i++)crc=crcTable[(crc^segment[i])&255]^(crc>>>8);
  return [word(data.length),tag,data,word(~crc)]
 }
 const rest=()=>new Promise(done=>setTimeout(done,0));
 async function render(renderer,state,tier,report=()=>{},cancel=()=>false){
  const w=tier==='8k'?7680:3840,h=w*9/16,bh=w===7680?720:540;
  const page=newCanvas(w,bh),g=page.getContext('2d',{alpha:false,willReadFrequently:true});
  if(!g)throw new Error('Canvas unavailable');
  const png=[new Uint8Array([137,80,78,71,13,10,26,10]),...chunk('IHDR',new Uint8Array([...word(w),...word(h),8,2,0,0,0]))];
  let writer,read;
  if(typeof CompressionStream==='function'){
   const stream=new CompressionStream('deflate');
   writer=stream.writable.getWriter();
   read=stream.readable.pipeTo(new WritableStream({write(data){png.push(...chunk('IDAT',data))}}));
   read.catch(()=>{});
  }
  if(!writer){
   // Stored DEFLATE blocks for browsers without the streaming compression API.
   let a=1,b=0;
   png.push(...chunk('IDAT',new Uint8Array([120,1])));
   writer={write(data){
    for(let i=0;i<data.length;i+=65535){
     const row=data.subarray(i,i+65535),n=row.length,block=new Uint8Array(n+5);
     block.set([0,n,n>>>8,~n,~n>>>8]);block.set(row,5);
     for(let j=0;j<n;j++){a=(a+row[j])%65521;b=(a+b)%65521}
     png.push(...chunk('IDAT',block));
    }
   },close(){png.push(...chunk('IDAT',new Uint8Array([1,0,0,255,255,...word((b<<16)|a)])))},abort(){}}
  }
  const opts={...state,panel:false,quality:2,photo:true,split:state.split?{stacked:false,top:0,bottom:1,label:0}:null};
  const stride=w*3+1;
  try{
   for(let y=0;y<h;y+=bh){
    if(cancel())throw new Error('Cancelled');
    g.save();g.setTransform(1,0,0,1,0,-y);
    g.band={width:w,height:h,y};
    renderer.draw(g,opts);
    g.restore();
    // PNG Sub filter works independently on each scanline. Omit the opaque alpha channel.
    for(let i=0;i<bh;i+=60){
     if(cancel())throw new Error('Cancelled');
     const rows=Math.min(60,bh-i),src=g.getImageData(0,i,w,rows).data,buf=new Uint8Array(stride*rows);
     for(let r=0,a=0,b=0;r<rows;r++){
      buf[b++]=1;let R=0,G=0,B=0;
      for(let x=0;x<w;x++,a+=4){
       buf[b++]=src[a]-R;buf[b++]=src[a+1]-G;buf[b++]=src[a+2]-B;
       R=src[a];G=src[a+1];B=src[a+2]
      }
     }
     await writer.write(buf);
    }
    report(Math.floor((y+bh)*100/h));
    await rest()
   }
   await writer.close();await read;
   return new Blob([...png,...chunk('IEND')],{type:'image/png'});
  }catch(e){try{await writer.abort(e)}catch{}throw e}
  finally{page.width=page.height=1}
 }
 return {render};
})();
