'use strict';
// Bundle the site into a portable file with no external runtime dependencies.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
if(!process.argv[2])throw Error('Provide a destination HTML file');
const read=s=>fs.readFileSync(path.join(__dirname,'..','docs',s),'utf8');
const uri=(file,type='webp')=>'data:image/'+type+';base64,'+fs.readFileSync(path.join(__dirname,'..','docs',file)).toString('base64');
const art=s=>uri('art/'+s+'.webp');
const packed=Object.fromEntries(['ion','ember','ocean','veil','ridge','gas','desert','ice','basalt','magma'].map(n=>[n,art(n)]));
const css=read('style.css').replaceAll(/url\(art\/(\w+)\.webp\)/g,(_,img)=>'url('+art(img)+')');
const clean=name=>read(name).replace(/\?v=[0-9a-f]{12}(?=["'])/g,'');
const core=['space','gravity','atlas','halo','dynamics','halo-view','realms','planet-gl','light','nova','capture'].map(n=>read(n+'.js')).join('\n');
// Decode bytes directly. No URL requests, even on a custom-scheme origin.
function unpack(data){
 const s=atob(data.slice(data.indexOf(',')+1)),bytes=new Uint8Array(s.length);
 for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
 return bytes.buffer;
}
const worker=core+'\n'+unpack.toString()+'\n'+read('worker.js').replace(/importScripts\(.+?\);/,'')
 .replace(/const res=await fetch[^]*?im\[n\]=await createImageBitmap\(await res.blob\(\)\);/,"im[n]=await createImageBitmap(new Blob([unpack(data.art[n])],{type:'image/webp'}));");
const audio=Object.fromEntries(['insight','perseus','whistler','gw150914','planck'].map(n=>[n,'data:audio/mpeg;base64,'+fs.readFileSync(path.join(__dirname,'..','docs','audio',n+'.mp3')).toString('base64')]));
const pulse=read('pulse.js').replace("name=>'audio/'+name+'.mp3'",'name=>recordings[name]')
 .replace(/const r=await fetch\(soundPath[^]*?await r.arrayBuffer\(\)\);/,"buffers[n]=await ctx.decodeAudioData(unpack(soundPath(n)));");
const app=unpack.toString()+'\nconst recordings='+JSON.stringify(audio)+';\n' +read('display.js')+'\n'+pulse+'\n'+read('evidence.js')+'\n'+read('journal.js')+'\n'+clean('app.js')
 .replace("img.src='art/'+n+'.webp'",'img.src=embeddedArt[n]')
 .replace('"art/'+ "'+textures[i]+'" +'.webp"','"'+ "'+embeddedArt[textures[i]]+'" +'"')
 .replace(/stage\.style\.backgroundImage='url\(art\/(\w+)\.webp\)'/g,(_,n)=>"stage.style.backgroundImage='url("+art(n)+")'")
 .replace("new Worker('worker.js')","new Worker(URL.createObjectURL(new Blob([packedWorker],{type:'text/javascript'})))")
 .replace('worker.postMessage({init:true})','worker.postMessage({init:true,art:embeddedArt})')
;
const js=core+'\nconst embeddedArt='+JSON.stringify(packed)+', packedWorker='+JSON.stringify(worker)+';\n'+app;
if(js.includes('</script')||/art\//.test(js)||/\bfetch\(/.test(js))throw Error('Unbundled script reference');
const hash=createHash('sha256').update(js).digest('base64');
const csp="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'sha256-"+hash+"'; worker-src blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const html=clean('index.html').replace(/content="default-src [^"]+"/,()=> 'content="'+csp+'"')
 .replace(/<section id="glassGuide"[^]*?<\/section>/,'')
 .replace('<title>Incursion · Cosmic encounters</title>','<title>Incursion · Glass HTML Studio</title>')
 .replace('<body>',()=>'<body>'+fs.readFileSync(path.join(__dirname,'start.html'),'utf8'))
 .replace(/<noscript>[^]*?<\/noscript>/,'')
 .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g,'')
 .replaceAll('mark.svg' ,uri('mark.svg','svg+xml'))
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace(/<link rel="preload".*?>/g,'')
 .replace(/<script defer .*<\/script>/g,'')
 .replace('</body>',()=>'<script>'+js+'</script></body>');
if(Buffer.byteLength(html)>12*1024*1024)throw Error('Exceeds the Glass HTML Studio import limit');
if(html.includes('download="Incursion-Glass-Cinema.html"')||html.includes('appleGuide'))throw Error('Recursive player download');
fs.writeFileSync(process.argv[2],html,{flag:'wx'});
console.log('Bundled',html.length,'characters');
