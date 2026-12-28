'use strict';
// Run at the repository root with a current Node release. No browser dependencies.
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
const js=name=>fs.readFileSync('docs/'+name+'.js','utf8');
const {plan,governor,candidate,HD,UHD,EIGHT}=Function(js('display')+'\nreturn Clarity')();
const at=(options)=>plan({W:1920,H:1080,...options});
const size=(options,w,h)=>{
 const x=at(options);
 assert.deepEqual([x.w,x.h],[w,h]);
 return x
};
size({},1920,1080);
size({dpr:2},3840,2160);
size({W:3840,H:2160,dpr:2},7680,4320);
size({W:3840,H:2160,mode:'hd'},1920,1080);
size({W:1280,H:720,tv:true,ceiling:UHD},3840,2160);
size({mode:'4k'},3840,2160);
size({mode:'8k'},7680,4320);
size({mode:'8k',W:1080,H:1920},4320,7680);
assert.ok(size({mode:'8k',portable:true},3840,2160).limited);
assert.ok(size({mode:'8k',tv:true,ceiling:UHD},3840,2160).limited);
assert.ok(size({mode:'8k',ceiling:HD},1920,1080).limited);
size({portable:true,W:390,H:844,dpr:3},1170,2532);
size({portable:true,W:852,H:393,dpr:3},2556,1179);
const largePhone=at({portable:true,W:600,H:1000,dpr:4});
assert.ok(largePhone.w*largePhone.h<=4103000);
const active={mode:'8k',moving:true,budget:HD};
assert.deepEqual(size(active,1920,1080).target,{w:7680,h:4320});
size({...active,moving:false},7680,4320);
size({...active,locked:true},7680,4320);
assert.ok(at({...active,locked:true,gesture:true}).w<1920);
assert.equal(EIGHT,7680*4320);
for(const compact of [true,false]){
 const gov=governor(compact),init=gov.pixels;
 for(let i=0;i<6;i++)gov.sample(90,gov.pixels);
 assert.ok(gov.pixels<init);
 for(let i=0;i<6;i++)gov.sample(15,gov.pixels);
 assert.equal(gov.pixels,init);
 for(let i=0;i<72;i++)gov.sample(20,gov.pixels);
 assert.equal(gov.pixels,UHD);
}
const box=(x,y)=>({x,y,w:96,h:42});
const origin=box(180,100),right=box(280,100),up=box(180,42),choices=[box(195,200),box(380,100),right,up];
assert.equal(candidate(origin,choices,1,0),right);
assert.equal(candidate(origin,choices,0,-1),up);
assert.equal(candidate(origin,choices,-1,0),null);

async function png(tier,stream){
 const w=tier==='8k'?7680:3840,h=w*9/16;
 let next=0,progress=0,tile;
 const newCanvas=(width,height)=>{
  assert.equal(width,w);assert.ok(height<=720);
  tile={width,height,getContext:()=>({
   save(){},restore(){},setTransform(a,b,c,d,x,y){assert.deepEqual([a,b,c,d,x,y],[1,0,0,1,0,-next])},
   getImageData(x,y,width,rows){
    const data=new Uint8Array(width*rows*4);
    // A row marker that crosses every strip boundary.
    for(let i=0;i<rows;i++)data[i*4*width]=(next-height+y+i)%251;
    return {data}
   }
  })};
  return tile
 };
 const photo=Function('newCanvas','CompressionStream',js('capture')+'\nreturn Photo')(newCanvas,stream);
 const scene={draw(g,o){
  assert.deepEqual(g.band,{width:w,height:h,y:next});
  assert.equal(o.quality,2);assert.equal(o.photo,true);assert.equal(o.panel,false);
  next+=tile.height
 }};
 const blob=await photo.render(scene,{panel:true},tier,p=>{assert.ok(p>progress);progress=p});
 assert.equal(progress,100);assert.equal(next,h);assert.equal(tile.width,1);
 assert.equal(blob.type,'image/png');
 const buf=Buffer.from(await blob.arrayBuffer());
 assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[w,h]);
 const data=[];let last='';
 for(let i=8;i<buf.length;){
  const length=buf.readUInt32BE(i),end=i+8+length;
  last=buf.toString('ascii',i+4,i+8);
  if(zlib.crc32)assert.equal(zlib.crc32(buf.subarray(i+4,end)),buf.readUInt32BE(end));
  if(last==='IDAT')data.push(buf.subarray(i+8,end));
  i=end+4
 }
 assert.equal(last,'IEND');
 const rows=zlib.inflateSync(Buffer.concat(data)),stride=1+w*3;
 assert.equal(rows.length,h*stride);
 for(let i=0;i<h;i++){
  assert.equal(rows[i*stride],1);
  assert.equal(rows[i*stride+1],i%251);
  assert.equal(rows[i*stride+4],(-i%251)&255)
 }
 next=0;
 await assert.rejects(photo.render(scene,{},tier,()=>{},()=>next>0),/Cancelled/);
 assert.equal(tile.height,1);
}
(async()=>{
 await png('8k',globalThis.CompressionStream);
 await png('4k',undefined);
 console.log('Display checks passed. Verified 4K and 8K sizing, device limits, remote focus, adaptive playback, PNG strips, checksums, fallback encoding and cancellation.')
})().catch(e=>{console.error(e);process.exitCode=1});
