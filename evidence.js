'use strict';
// Explanations use the current phase. Reference links point to the observation or model behind the comparison.
const FieldGuide=(()=>{
 const pages={
 planets:[
 ['Differential gravity','The closer side accelerates more strongly. The arrows show net attraction at each center, with lengths compressed for visibility. Masses are 1, 0.39 and 0.27 in relative units.'],
 ['Rising seas','The ice world raises two tidal bulges on Thalassa. Look for moving white crests in Ocean skim. The bulges follow the strongest tidal field, amplified for visibility.'],
 ['Ice meets ocean','The first contact strips surface material and converts orbital energy to heat. Steam can carry away some water. The exact loss depends on speed, geometry and the starting atmosphere.'],
 ['A second shock','The rocky intruder strikes the hot remnant. Bound fragments can orbit or rain back down. Faster debris can escape. Watch the molten surface darken as the clock accelerates.'],
 ['An ember and a moon','One possible ending has a cooling crust and a small moon assembled from orbiting debris. A different impact angle could instead leave multiple survivors.']],
 universes:[
 ['Three expanding domains','These bubbles are a thought experiment. Each carries ten model galaxies. Their colors indicate which region each galaxy came from.'],
 ['Boundaries overlap','The shells expand as their centers approach. The galaxies move in rotating groups. Watch the outer spiral arms stretch along a changing tidal axis.'],
 ['A luminous interface','The glowing front borrows from shocks in colliding galaxy clusters. In real clusters, hot gas slows and heats as galaxies and most dark matter pass through.'],
 ['Mixing the populations','Drag slows the centers. Trails of light connect the mixed galaxy populations as the three boundaries fade. No observation tells us how real bubble boundaries would behave.'],
 ['A shared cosmic web','A common envelope and a regrowing central disk are one imagined ending. No evidence establishes this outcome or even whether separate universes can meet.']],
 jets:[
 ['Close approach','A star and a small rocky body approach a massive black hole. The smaller body illustrates a possible infall. The star supplies the bright stream here.'],
 ['Tidal disruption','A difference in gravitational pull stretches the star into a stream. Some debris escapes. Bound gas can fall back, heat up and feed a disk outside the horizon.'],
 ['Two plasma jets','In some active systems, magnetic fields channel plasma into opposing jets. The power source can include black hole spin. Material inside the horizon cannot escape.'],
 ['A cloud lights up','An outflow can compress an existing gas cloud and help it form stars. It can also heat or disperse gas, shutting star formation down. The bright knots show the first possibility.'],
 ['Within the host','The camera pulls back to reveal the galaxy that already hosted the black hole. A new cluster can contribute stars. Galaxy growth also needs sustained gas supply, gravity and mergers.']]
 };
 const refs={
 planets:[
 ['NOAA · The two tidal bulges','https://oceanservice.noaa.gov/education/tutorial_tides/tides03_gravity.html','The gravitational acceleration across a planet varies with position. Oceans respond to that difference.'],
 ['Kegerreis et al. · Giant impacts','https://arxiv.org/abs/2002.02977','Simulations of terrestrial impacts show that atmospheric loss depends on the impact geometry and speed.'],
 ['Surface conditions and atmosphere loss','https://arxiv.org/abs/2309.16399','A surface ocean can change how a shock removes the atmosphere. Outcomes depend on the initial ocean and atmosphere.'],
 ['NASA · Early Earth and the Moon','https://science.nasa.gov/astrobiology/learning-resources/alp/earth-right-after-it-formed/','A young, hot Earth and a Moon assembled after a giant impact motivate the cooling world and orbiting material.']],
 universes:[
 ['Feeney et al. · Testing eternal inflation','https://arxiv.org/abs/1012.1995','A search for possible collision signatures in WMAP microwave background data did not warrant adding bubble collisions to the standard cosmological model.'],
 ['NASA / Chandra · A clash of clusters','https://science.nasa.gov/missions/chandra/a-clash-of-clusters/','X-rays trace hot gas in real colliding clusters. The gas provides a visual analogy for the glowing interface in this speculative scene.']],
 jets:[
 ['View the actual M87* radio image · ESO / EHT','https://www.eso.org/public/images/eso1907a/','Compare the reconstructed 2017 observations with the illustrated disk. The viewing angle, wavelength and emitting gas all influence what we see.'],
 ['Event Horizon Telescope · M87*','https://arxiv.org/abs/1906.11243','A global array of ground-based radio telescopes measured a bright ring. The golden disk here is a simulated close view.'],
 ['Gralla, Holz & Wald · Lensed disks','https://arxiv.org/abs/1906.00873','Light from the far side can reach us along more than one path. Rotate toward the equator and compare the arcs with Lensing off.'],
 ['James, von Tunzelmann, Franklin & Thorne · Interstellar','https://arxiv.org/abs/1502.03808','The film traced bundles of rays around a spinning Kerr black hole. This model traces individual rays around a nonspinning hole with orbiting gas.'],
 ['NASA · Anatomy of a black hole','https://science.nasa.gov/universe/black-holes/anatomy/','The inflowing disk is outside the horizon. Powerful particle jets occur in only some systems.'],
 ['NASA / Swift · A disrupted star','https://science.nasa.gov/svs/nasas-swift-satellite-spots-black-hole-devouring-a-star/','Swift observed a luminous transient interpreted as the tidal disruption of a star with a jet directed toward us.'],
 ['Hubble · Henize 2-10','https://science.nasa.gov/missions/hubble/hubble-finds-a-black-hole-igniting-star-formation-in-a-dwarf-galaxy/','Hubble linked a black hole outflow in a dwarf galaxy to a nearby star-forming region. Conditions there were favorable for gas compression.']]
 };
 const limits={
  planets:'A leapfrog integrator follows three softened point masses until their spherical contact radii touch. Each inelastic merger conserves mass and linear momentum in that model. The shape, waves, melt, ejecta and moon are visual approximations. The model does not solve fluid dynamics or track debris mass separately. The clock changes scale. This rare alignment is invented.',
  universes:'Speculative view. No known force law connects separate universes. Three softened gravitational centers, damping, expanding shells, rotating galaxies and visual shock fronts illustrate an analogy with cluster encounters. They do not predict a real cosmological event.',
  jets:'A visual sequence across different lengths and eras. The disk uses calculated Schwarzschild light paths. Texture, color, glow, jet launch, debris motion and star birth are illustrative. The rocky body is hypothetical. Disruption, jet formation and star birth are separate processes, with no guaranteed sequence.'
 };
 const objects={
  30:['Thalassa','Ocean planet',.362,'Close to Nival, look along the blue limb for two bulges and bands of foam. After contact the ocean is heated, vaporized and partly lost.'],
  31:['Nival','Ice planet',.343,'Its near side feels the stronger pull. Ice, rock and vapor feed the first plume. The surviving material joins the primary.'],
  32:['Cinder','Rocky planet',.57,'Its path bends toward the other two. After their first encounter, the combined remnant draws it into a second, offset impact.'],
  33:['Ejecta','Debris stream',.876,'The stream spreads into a band. Some fragments can fall back while others remain in orbit. The ring visualizes the bound population.'],
  34:['Moonlet','Accreted satellite',1,'The small companion represents a possible late stage of gravitational assembly in an orbiting debris disk.'],
  40:['Azure domain','Model universe',.26,'The blue family stretches toward the amber center. The force arrows show only the adopted gravitational analogy.'],
  41:['Amber domain','Model universe',.34,'Follow the warmer spirals as they cross the gas front and mingle with the other families.'],
  42:['Violet domain','Model universe',.28,'Orbit to see this third population approaching from behind the other two. The apparent overlap changes with viewing angle.'],
  43:['Gas front','Cluster analogy',.51,'The glow represents slowed, shocked gas. This draws on real cluster collisions, with no observed counterpart between universes.'],
  44:['Shared web','Hypothetical remnant',1,'Colored galaxy groups persist inside a shared boundary. The scene imagines a new distribution of matter.'],
  50:['Accretion disk','Black hole environment',.45,'Hot debris orbits outside the dark silhouette. Select Twin jets to see the outflow along the rotation axis.'],
  51:['Stripped star','Tidal disruption',.154,'A star can be torn apart before it reaches the horizon. Its debris can return to feed a disk.'],
  52:['Rocky planet','Illustrative infall',.115,'A sufficiently close pass can disrupt a planet. A planet alone need not power a bright jet. Its small radius here is still exaggerated.'],
  53:['Plasma jet','Magnetized outflow',.532,'The opposing narrow beams trace escaping plasma near the disk. These flows can carry energy far beyond the central region.'],
  54:['Molecular gas','Star-forming cloud',.746,'Compression can help a cloud collapse. Follow the knots of young stars as the camera reveals the surrounding host.']
 };
 const audio=[
 ['InSight · Mars impact','https://science.nasa.gov/resource/listen-to-a-meteoroid-hitting-the-red-planet/','The planetary impacts use a measured meteoroid entry and strike on Mars. NASA/JPL-Caltech/CNES/IPGP.'],
 ['Van Allen Probes · Whistlers','https://science.nasa.gov/blogs/the-sun-spot/2018/12/11/eavesdropping-in-space-how-nasa-records-eerie-sounds-around-earth/','Lightning excites plasma waves around Earth. The probes measured electromagnetic fluctuations that can be played as audio. Original space audio recordings provided courtesy of NASA and The University of Iowa. CC BY 4.0.'],
 ['Chandra · Perseus','https://chandra.harvard.edu/sound/perseus.html','Pressure waves inferred from X-ray data were raised by 57 and 58 octaves. X-rays by NASA/CXC/Univ. of Cambridge/C. Reynolds et al. Sonification by NASA/CXC/SAO/K. Arcand and SYSTEM Sounds (M. Russo, A. Santaguida).'],
 ['LIGO · GW150914','https://gwosc.org/audio/','A black hole merger in Hanford detector data, filtered and shifted up by 400 Hz. Data from the Gravitational Wave Open Science Center, a service of the LIGO Scientific Collaboration, the Virgo Collaboration and KAGRA. CC BY 4.0.'],
 ['Planck · Early universe','https://science.nasa.gov/photojournal/sounds-of-the-ancient-universe/','Ancient acoustic patterns in the microwave background are mapped to audible frequencies. ESA/NASA/JPL-Caltech. This clip stands in for the speculative universe view.'],
 ['Creative Commons Attribution 4.0','https://creativecommons.org/licenses/by/4.0/','Excerpts use mono MP3 encoding, short fades and level adjustments. No synthesized music is used.']
 ];
 return {pages,refs,limits,objects,audio}
})();
const Laboratory=(()=>{
 // The first two are explanatory estimates. Only the third reads from the illustrative simulation.
 const samples={
  planets:{title:'How fast does the tide grow?',caption:'Center separation in planet radii',low:3,high:18,step:.1,start:6,
   note:'For fixed masses and radius, the leading tidal term scales as 1 / distance³. This estimate assumes well separated bodies. It breaks down near contact.',
   read:d=>[d.toFixed(1)+' radii',(6/d)**3,'× the tide at 6 radii'],digits:3},
  jets:{title:'Across Henize 2-10',caption:'Distance traveled in light-years',low:1,high:230,step:1,start:230,
   note:'Hubble traced an outflow about 230 light-years long moving at roughly one million miles per hour. This estimate assumes a constant speed along the projected length. The outflow was slower than a relativistic jet.',
   read:d=>[d+' light-years',d*670.616629,'years of travel'],digits:0},
  universes:{title:'When do the shells touch?',caption:'Position on the fictional timeline',low:0,high:100,step:1,start:38,
   note:'The signed gap is the center distance minus the two radii. A negative value means the illustrated blue and amber shells overlap. The model units have no measured cosmological equivalent.',
   read:d=>{const [a,b]=Realms.universes(d/100).list;return [d+'%',len(sub(a.pos,b.pos))-a.r-b.r,'model units of gap']},digits:2}
 };
 function render(root,k,phase){
  const cfg=samples[k],el=(tag,cls,msg)=>{const q=document.createElement(tag);q.className=cls||'';q.textContent=msg||'';return q};
  const title=el('h3','recordTitle',cfg.title),box=el('div','dataChart'),output=el('output','readings'),slider=el('input','labInput'),desc=el('p','obsNote',cfg.note);
  Object.assign(slider,{type:'range',min:cfg.low,max:cfg.high,step:cfg.step,value:k==='universes'?Math.round(phase*100):cfg.start});
  slider.setAttribute('aria-label',cfg.caption);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 360 75');svg.setAttribute('aria-hidden','true');
  const shape=(name,attributes)=>{const e=document.createElementNS(svg.namespaceURI,name);for(const a in attributes)e.setAttribute(a,attributes[a]);svg.append(e);return e};
  const vals=Array.from({length:101},(_,i)=>cfg.read(mix(cfg.low,cfg.high,i/100))[1]),hi=max(...vals),lo=min(0,...vals);
  const y=n=>66-58*(n-lo)/(hi-lo);
  shape('path',{d:'M8 '+y(0)+'H352',stroke:'#b8d9ff55'});shape('path',{d:vals.map((v,i)=>(i?'L':'M')+(8+3.44*i)+' '+y(v)).join(' '),stroke:'#80baff','stroke-width':'1.8',fill:'none'});
  const point=shape('circle',{fill:'#ffce90',r:4.4});
  function move(){
   const d=+slider.value,[name,result,unit]=cfg.read(d);
   point.setAttribute('cx',8+(d-cfg.low)/(cfg.high-cfg.low)*344);point.setAttribute('cy',y(result));
   output.textContent=name+'  ·  '+result.toLocaleString('en-US',{maximumFractionDigits:cfg.digits})+' '+unit;
   slider.setAttribute('aria-valuetext',output.textContent)
  }
  slider.oninput=move;move();box.append(output,svg,slider,el('div','caption',cfg.caption));root.replaceChildren(title,box,desc)
 }
 return {samples,render};
})();
