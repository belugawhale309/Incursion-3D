'use strict';
// The hosted viewer hands over the exact offline document. Keep this page
// open so the user can retry a download or use the iOS share sheet.
(()=>{
 const prepare=document.getElementById('prepareGlass'),link=document.getElementById('downloadGlass');
 const share=document.getElementById('shareGlass'),note=document.getElementById('glassProgress');
 if(!prepare||!link)return;
 const url=link.href;
 let handle='',file=null;
 prepare.onclick=async()=>{
  if(prepare.disabled)return;
  prepare.disabled=true;
  prepare.textContent='Preparing…';
  note.textContent='Checking the offline file';
  try{
   const response=await fetch(url,{mode:'same-origin',credentials:'same-origin',cache:'no-store'});
   if(!response.ok)throw Error('Unavailable');
   const bytes=await response.arrayBuffer();
   if(!bytes.byteLength||bytes.byteLength>12*1024*1024)throw Error('Size');
   if(crypto.subtle){
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
    if(hex!==prepare.dataset.sha256)throw Error('Changed');
   }else if(!new TextDecoder().decode(bytes.slice(0,950)).includes('Incursion · Glass HTML Studio'))throw Error('Wrong page');
   file=new File([bytes],link.download,{type:'text/html'});
   handle=URL.createObjectURL(file);link.href=handle;
   prepare.hidden=true;link.hidden=false;
   note.textContent=file.name+' · '+(file.size/1000000).toFixed(1)+' MB';
   try{share.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{share.hidden=true}
   link.focus({preventScroll:true})
  }catch(error){
   prepare.disabled=false;prepare.textContent='Try again';
   note.textContent=error.message==='Changed'?'The copy differs from this version. Refresh the page.':'Could not prepare the file. Check your connection and try again.'
  }
 };
 share.onclick=async()=>{
  try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')note.textContent='Use Download for Glass and save to Files.'}
 };
 window.addEventListener('pagehide',e=>{if(!e.persisted&&handle)URL.revokeObjectURL(handle)})
})();
