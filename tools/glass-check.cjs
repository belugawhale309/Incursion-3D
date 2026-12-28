'use strict';
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const read=s=>fs.readFileSync('docs/'+s);
const bytes=read('Incursion-Glass.txt');
assert(bytes.equals(fs.readFileSync('Incursion-Glass-Cinema.html')), 'Download and web transport differ');
assert(bytes.length>1e6&&bytes.length<=12*1024*1024,'File outside the import budget');
const page=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
const web=read('index.html').toString();
const digest=(v,enc='hex')=>crypto.createHash('sha256').update(v).digest(enc);
assert(web.includes('data-sha256="'+digest(bytes)+'"'));
assert(web.includes('download="Incursion-Glass-Cinema.html"'));
assert(!/\.scripting\b|6479691128|Scripting Pro/.test(page+web));
assert(!page.includes('download="Incursion-Glass-Cinema.html"'));
assert(page.includes('id="glassStart"')&&page.includes('Allow JavaScript'));
assert(page.includes("connect-src 'none'"));
const scripts=[...page.matchAll(/<script>([^]*?)<\/script>/g)];
assert.equal(scripts.length,1);
const program=scripts[0][1];
assert(page.includes("'sha256-"+digest(program,'base64')+"'"));
new vm.Script(program);
const worker=JSON.parse(program.match(/packedWorker=(".*?");\n/)[1]);
new vm.Script(worker);
assert(!/\bfetch\(|importScripts\(|XMLHttpRequest/.test(program+worker));
assert(!/<(?:img|script|source|audio|link)\b[^>]+(?:href|src)="(?!data:)/.test(page));
const unpack=vm.runInNewContext(worker.match(/function unpack\(data\)\{[^]*?\n\}/)[0]+'; unpack',{atob});
const media=JSON.parse(program.match(/const recordings=(\{.*?\});\n/)[1]);
const maps=JSON.parse(program.match(/const embeddedArt=(\{.*?\}), packedWorker=/)[1]);
assert.equal(Object.keys(media).length,5);assert.equal(Object.keys(maps).length,10);
for(const [key,v] of Object.entries(media))assert(Buffer.from(unpack(v)).equals(read('audio/'+key+'.mp3')));
for(const [key,v] of Object.entries(maps))assert(Buffer.from(unpack(v)).equals(read('art/'+key+'.webp')));
async function handoff(copy){
 const n={prepareGlass:{dataset:{sha256:digest(bytes)}},glassProgress:{},shareGlass:{hidden:true},downloadGlass:{hidden:true,href:'Incursion-Glass.txt',download:'Incursion-Glass-Cinema.html',focus(){}}};
 let file;
 const state={
  document:{getElementById:id=>n[id]},window:{addEventListener(){}},
  navigator:{},crypto:crypto.webcrypto,File,URL:{createObjectURL:f=>{file=f;return 'blob:download'}},
  fetch:async(url,opts)=>{assert.equal(url,'Incursion-Glass.txt');assert.equal(opts.mode,'same-origin');return new Response(copy)}
 };
 vm.runInNewContext(read('glass.js').toString(),state);
 await n.prepareGlass.onclick();
 if(copy===bytes){
  assert.equal(n.downloadGlass.hidden,false);assert.equal(file.type,'text/html');
  assert.equal(file.name,'Incursion-Glass-Cinema.html');assert(bytes.equals(Buffer.from(await file.arrayBuffer())));
 }else{
  assert.equal(file,undefined);assert.equal(n.downloadGlass.hidden,true);
  assert.match(n.glassProgress.textContent,/differs/);
 }
}
(async()=>{
 await handoff(bytes);await handoff(bytes.subarray(16));
 console.log('Glass file passed import budget, UTF-8, integrity, source and audio parity, worker, offline checks, browser handoff and rejection of changed bytes.');
})().catch(e=>{console.error(e);process.exitCode=1});
for(const name of ['index.html','worker.js','app.js']){
 const urls=read(name).toString().match(/[\w.-]+\.(?:js|css|txt)(?:\?v=[0-9a-f]+)?(?=["'])/g);
 assert.ok(urls.length);
 for(const url of urls)assert.ok(url.endsWith('?v='+digest(bytes).slice(0,12)),url+' has stale cache key')
}
