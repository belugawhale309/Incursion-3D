'use strict';
// Read the score, then sample its programmed note levels for an offline preview.
// These are relative design levels, not measurements of a device actuator.
const fs=require('node:fs');
const notes=JSON.parse(fs.readFileSync('apple/Incursion/Cues.json','utf8')),trace={};
for(const [key,rows] of Object.entries(notes)){
 const end=Math.max(...rows.map(([t,d])=>t+Math.max(d,12)));
 const bars=Array.from({length:64},(_,i)=>{
  const t=(i+.5)/64*end;let a=0;
  for(const [start,duration,level] of rows){
   const age=t-start;
   if(!duration)a+=level*Math.exp(-Math.abs(age)/17);
   else if(age>=0&&age<=duration)a+=level*Math.min(1,age/16,(duration-age)/68);
  }
  return Math.round(35*Math.min(1,a)).toString(36)
 }).join('');
 trace[key]=[end,bars];
}
const path='docs/pulse.js',src=fs.readFileSync(path,'utf8');
if(!src.includes('// Start generated contours'))throw Error('Missing trace boundary');
fs.writeFileSync(path,src.replace(/\/\/ Start generated contours[^]*?\/\/ End generated contours/,
 '// Start generated contours\nconst cueTrace='+JSON.stringify(trace)+';\n// End generated contours'));
