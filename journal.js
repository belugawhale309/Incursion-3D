'use strict';
// Static field notes. An observation is an analogue, never a claim that a
// particular illustrated object has been identified by a telescope.
const Journal=(()=>{
 const refs={
  systems:['Stellar flyby simulations · 2025','https://www.mdpi.com/2218-1997/11/8/240','A study of 1,980 simulated encounters found that compact planetary systems generally resisted disruption better. Its simulations tested close stellar passages in associations, a smaller scale than this galaxy encounter.'],
  planets:['NASA · The Solar System','https://science.nasa.gov/solar-system/solar-system-facts/','The Solar System contains planets, moons and a belt of rocky bodies. In this illustration we use the same orbital hierarchy in a fictional system far from its original galaxy.'],
  tidalGas:['SINGG · Intergalactic star formation, 2003','https://arxiv.org/abs/astro-ph/0311465','Four isolated regions of ionized hydrogen were confirmed by spectroscopy in two systems with tidal gas. Massive stars can form outside the main disks. The two supergiants in the app are examples, with invented names and life histories.'],
  tails:['Hubble · Tidal tails, 2024','https://science.nasa.gov/missions/hubble/nasas-hubble-traces-string-of-pearls-star-clusters-in-galaxy-collisions/','Hubble found 425 young star clusters in the tails of 12 interacting galaxies. Many are only about ten million years old. Gas in a tail can form stars far outside a galaxy’s main disk.'],
  virgo:['Hubble · Virgo Cluster, 1997','https://science.nasa.gov/missions/hubble/hubble-finds-intergalactic-stars/','Hubble resolved individual red giants more than 300,000 light-years from the nearest large galaxy in Virgo. Their location shows that stars can live between galaxies. It does not identify the original hosts.'],
  return:['Hibbard & Mihos · NGC 7252, 1995','https://arxiv.org/abs/astro-ph/9503030','The velocities of neutral hydrogen along the tails of NGC 7252 reverse direction in projection. A gravitational model matched those data and predicted that much of the material remains bound and will fall back.'],
  disk:['ALMA and partners · 37 remnants, 2014','https://www.eso.org/public/news/eso1429/','A survey of 37 galaxies in the final stages of merging found rotating molecular gas disks were common. A gas disk can provide the material to grow a new stellar disk.'],
  hubble:['Hubble · NGC 7252, 1993','https://science.nasa.gov/missions/hubble/what-happens-when-galaxies-collide-hubble-space-telescope-finds-new-surprises/','In the center of NGC 7252, Hubble revealed a rotating disk about 10,000 light-years across. A disk can coexist with a much rounder outer population of stars.'],
  pair:['ESO Very Large Telescope · NGC 7727, 2021','https://www.eso.org/public/news/eso2117/','Stellar motions revealed two massive black holes separated by about 1,600 light-years in projection. Researchers estimated a future merger within 250 million years for this particular pair.'],
  lens:['NASA Goddard · Binary visualization, 2021','https://science.nasa.gov/svs/nasa-visualization-probes-the-doubly-warped-world-of-binary-black-holes/','NASA’s relativistic visualization shows gravity bending light from a hot disk and orbital motion making one side brighter. Here, rays are calculated for each hole separately. The pair shares a schematic orbit. Mutual lensing and spin are omitted.'],
  waves:['LIGO · GW150914','https://ligo.org/detections/gw150914/','LIGO measured a stellar-mass merger. We use its shifted chirp as a sound cue for this fictional supermassive pair. The expanding contours show a passing disturbance with greatly exaggerated strain. Gravitational waves are invisible.'],
  binary:['Bansal et al. · Radio binary 0402+379, 2017','https://arxiv.org/abs/1705.08556','Radio observations spanning 12 years measured relative motion in a close pair of supermassive black holes. How rapidly the pair loses orbital energy depends on its surroundings.'],
  nova:['Webb · SN 1987A, 2024','https://science.nasa.gov/missions/webb/webb-finds-evidence-for-neutron-star-at-heart-of-young-supernova-remnant/','The progenitor of SN 1987A was a blue supergiant. Webb detected highly ionized argon at the center of the debris. The energy source is consistent with a neutron star.'],
  dark:['Hubble · N6946-BH1, 2017','https://science.nasa.gov/asset/hubble/n6946-bh1/','Hubble images from 2007 and 2015 show a luminous star fading from view. Collapse to a black hole was proposed. A dimming star alone cannot prove that a black hole formed.'],
  cloud:['Webb · Stars forming in dust','https://science.nasa.gov/mission/webb/science-overview/science-explainers/webbs-star-formation-discoveries/','Dust blocks much of the visible light from young stars. Infrared observations reveal embedded sources, jets, and cavities as young stars reshape their clouds.'],
  gas:['Hubble · Antennae galaxies','https://science.nasa.gov/missions/hubble/antennae-galaxies/','The Antennae show bright star clusters and dusty gas in two overlapping galaxies. Gas clouds can shock and compress even though individual stars rarely strike one another.'],
  halo:['Webb and Chandra · Bullet Cluster, 2025','https://science.nasa.gov/missions/webb/nasa-webb-pierces-bullet-cluster-refines-its-mass/','Gravitational lensing maps mass while X-rays trace hot gas. The two distributions are displaced in the Bullet Cluster. This is a much larger cluster collision, an analogy for weakly interacting matter.']
 };
 const primary=[
  ['Caelum A','pair lens binary waves','The two nuclei approach on an enlarged orbit. Gas and passing stars can carry orbital energy away. At close range, gravitational waves can finish the merger. The disk glows only if hot gas is present.'],
  ['Vesper B','pair binary lens waves','The second nucleus can persist long after the disks overlap. In this model the holes either join at the chosen time or stay paired. Neither endpoint is inevitable. Their colors distinguish the two disks.'],
  ['Aster','nova tidalGas tails','A star forms in stripped gas here. Its short nuclear lifetime lets it light up a tidal feature before the gas returns. We expand the flash and ejecta phase in time and exaggerate the size of the compact survivor. The merger does not trigger the explosion directly.'],
  ['Ember','dark tidalGas','This massive star expands and cools, then takes one possible path into a quiet stellar-mass black hole. Other red supergiants explode visibly. In reality, an isolated black hole with no fuel may be almost impossible to see.'],
  ['Rose','gas tidalGas cloud','Radiation from hot young stars ionizes surrounding gas. Wind and exploding stars can then clear it. The change from a pink cloud to a cluster illustrates feedback. We do not solve fluid or radiation equations.'],
  ['Veil','cloud gas','A dark nebula is ordinary gas and light-blocking dust. Gravity may collapse dense pockets into stars. We show one cloud that forms an open cluster. Others can disperse before this happens.'],
  ['Pearls','tails return','These stars formed in gas drawn out by tides. Many lose their loose associations as they orbit. A dense bound cluster can survive and grow redder as its blue stars die. We follow an example survivor.'],
  ['Wayfarer','virgo return','This sample starts in Caelum’s disk. In the model it gains enough speed to travel far from the center. Its distance at the end says where it is at that date. It cannot tell us that every star in a tail escapes.'],
  ['Homeward','return tails','This star starts in the same disk as Wayfarer. Its energy keeps it bound. A plot of distance from the remnant’s center shows repeated outward and inward motion.'],
  ['Halo','halo','Cyan contours are an illustrative map of invisible mass. The two matter distributions overlap and settle around the remnant. We approximate the overall pull with smooth gravity, without independently simulating the dark matter particles.'],
  ['Caelum + Vesper','disk hubble return','Orbits in the changing gravitational field redistribute energy. The old stars can settle into a rounder system. If enough gas cools with a shared direction of rotation, it can rebuild a disk. Compare the two possible light distributions at the same age.'],
  ['Pelagos','systems planets','The tidal pull varies across an entire galaxy. Across a compact planetary system it changes very little. This example shows the star taking its family with it. A close encounter with another star could change that outcome.'],
  ['Flint','planets systems','Gravity binds this moon to Pelagos. Both travel with the wandering star. The orbital phases in this close-up run on a separate, greatly slowed clock.'],
  ['Scree','planets systems','The larger rock marks one member of the belt. Objects farther from their star are less tightly bound. A close stellar passage could change their orbits. We show an undisturbed belt, with sizes increased for visibility.'],
  ['Crown','systems planets','This giant planet and its ring travel with the parent star. The planet is much closer to its own star than to neighboring stars. Its orbit and ring are greatly enlarged here.']
 ];
 const at=(id,time,disk,stall)=>{
  const a=Atlas.age(time),joined=Atlas.joinedAt(time,stall);
  const [label,sources,detail]=primary[id-15];
  let now,jump,action;
  if(id<17){
   now=a<0?'A massive black hole rides inside each approaching nucleus. Hot gas makes the disks visible.':a<500?'Two nuclei remain. Stars and gas can drain energy from their orbit and bring them closer.':joined?'One heavier black hole remains. Its disk fades as less gas falls in.':'These holes still orbit one another. Without enough energy loss, a close pair can persist.';
   jump=a<500?[520,stall?'See the pair':'See merger']:[6.4,'Earlier pair'];if(a>=500)action=stall?'Let them merge':'Keep both';
  }else if(id===17){
   now=a<0?'Gas drawn out by tides can collapse and form a massive star beyond the original disks.':a<4?'A hot young star lights up stripped gas. It will burn through its fuel quickly.':a<8?'This massive star formed in tidal gas. Its core will collapse as it runs out of fuel.':a<8.096?'The envelope blasts outward. A tiny, dense core survives in this example.':'The ejecta have thinned. A neutron star remains where the blue supergiant exploded.';
   jump=a<4?[6.4,'See supergiant']:a<8?[8.046,'See explosion']:a<8.096?[12,'See neutron star']:[6.4,'See progenitor'];
  }else if(id===18){
   now=a<0?'Tides stretch this dusty cloud. A dense knot can collapse under its own gravity.':a<5?'A hot massive star consumes fuel rapidly. Its outer layers will expand and cool.':a<9?'The star has swollen and cooled. One possible fate is collapse with little visible light.':'A stellar-mass black hole is shown here. The faint ring helps locate this otherwise dark object.';
   jump=a<5?[6.4,'See supergiant']:a<9?[12,'See collapse']:[6.4,'See progenitor'];
  }else if(id===19){
   now=a<0?'Gas clouds crowd together. Compression can seed a burst of star formation.':a<34?'New stars make the gas glow. Their winds and radiation will clear much of this nebula.':'The glowing gas has dispersed. Stars have outlived the nursery that made them.';
   jump=a<34?[85,'Clear the gas']:[6.4,'See nebula'];
  }else if(id===20){
   now=a<9?'Dust blocks the light behind this cloud. Dense pockets can collapse and form new stars.':'A cluster shines through the thinning dust. Some of its stars will drift apart.';
   jump=a<9?[25,'Reveal stars']:[1,'See cloud'];
  }else if(id===21){
   now=a<80?'Stars light up a stream of stripped gas. Some groups scatter while tighter clusters can survive.':'The most massive stars are gone. A surviving cluster looks warmer as its population ages.';
   jump=a<80?[2000,'Age the cluster']:[1,'See young stars'];
  }else if(id===22||id===23){
   now=id===22?(a<50?'A tidal encounter gives this star a new orbit. Follow it as it leaves the bright disk.':'The star travels far outside the bright remnant. Its own fuel still sets its lifetime.'):(a<500?'Tides send this star far out into a tail. Gravity slows it at the outer edge of its orbit.':'The star remains bound. It swings in close, then heads back out along an elongated orbit.');
   jump=id===22?(a<2900?[3000,'Follow outward']:[0,'Back to merger']):(a<450?[500,'See outer turn']:a<880?[900,'Follow inward']:a<1450?[1500,'Follow outward']:[0,'Back to merger']);
  }else if(id===24){
   now=a<0?'Cyan marks inferred mass. Dark matter is expected to pass through the opposing halo with little drag.':'The cyan overlay represents the common halo. Its presence would be inferred from gravity.';
   jump=a<0?[2200,'See shared halo']:[-1,'See two halos'];
  }else if(id>=26){
   now=['Pelagos travels with the wandering star. The star can leave its galaxy and still keep its planets.','Flint orbits Pelagos while the pair move with their star. Local gravity keeps this moon close.','These rocks stay in orbit. A close pass by a star could scatter the more weakly bound objects.','Crown follows a wider orbit. Its local gravity holds a thin ring of debris.'][id-26];
   jump=a<2900?[3000,'Follow to +3 Gyr']:[0,'Back to merger'];
  }else{
   now=a<500?'Stars spread onto new orbits. Gas may cool and settle into a new rotating disk.':disk?'Gas with a shared spin settles into a disk. New blue stars light up its arms.':'With little cold gas left, older stars dominate the light of a rounder remnant.';
   jump=a<500?[3000,'See +3 Gyr']:[0,'Back to merger'];if(a>=500)action=disk?'Try smooth':'Try disk';
  }
  return {label:joined&&id<17?'Caelum + Vesper':label,title:Atlas.tag(id,a,joined,disk),now,jump,action,detail,refs:sources.split(' ').map(key=>refs[key])};
 };
 return {at,primary,refs};
})();

// Epochs are representative choices on the fictional clock. The independent
// measurements below never drive the age or gravity of the fictional system.
const Observatory=(()=>{
 const epochs=(id,stall,disk)=>{
  if(id<17)return [['Nuclei',-1],['Pair',6.4],[stall?'Binary':'Merger',520],['Late core',3000]];
  if(id===17)return [['Tidal gas',-1],['Blue star',2],['Supergiant',6.4],['Blast',8.046],['Remnant',12]];
  if(id===18)return [['Cloud',-1],['Hot star',2],['Supergiant',6.4],['Collapse',12]];
  if(id===19)return [['Cloud',-1],['Nebula',4],['Stars',85],['Old stars',3000]];
  if(id===20)return [['Dust',1],['Clearing',7.9],['Cluster',25],['Aging',1600]];
  if(id===21)return [['Young',1],['Gas fades',26],['Aging',350],['Survivor',2000]];
  if(id===22)return [['Disk',-1],['Tail',0],['Leaving',500],['Far out',3000]];
  if(id===23)return [['Tail',0],['Outward',500],['Return',900],['Next turn',1500]];
  if(id===24)return [['Two halos',-1],['Overlap',0],['Shared halo',2500]];
  if(id===25)return [['Spirals',-1],['Merger',0],['Settling',650],[disk?'Disk':'Spheroid',3000]];
  return [['Host disk',-1],['Merger',0],['Drifting',600],['Far out',3000]];
 };
 const records=[
  {title:'The shock around SN 1987A',tab:'Supernova',link:'https://arxiv.org/abs/1809.02364',credit:'Cendes et al. · ATCA, 2018',body:'Radio astronomers fitted a torus to the remnant. Its expansion sped up around day 9,300 ± 210 as the shock left dense gas. Moving the slider integrates the two fitted speeds from day 7,000. The curve estimates the increase in radius, with no assumption about its initial size.'},
  {title:'Two black holes in NGC 7727',tab:'Black holes',link:'https://www.eso.org/public/news/eso2117/',credit:'Voggel et al. · ESO VLT, 2021',body:'Astronomers used the motion of stars to estimate both masses. The two holes appear about 1,600 light-years apart in projection. This comparison holds the distance from each hole constant and ignores surrounding stars. The black holes in the main scene are a different, fictional pair.'},
  {title:'Did a disk survive or grow back?',tab:'Remnants',link:'https://arxiv.org/abs/1407.6873',credit:'Ueda et al. · ALMA and partners, 2014',body:'The study measured carbon monoxide to trace molecular gas in 37 merger remnants. Of 30 with strong detections, 24 showed rotation consistent with a disk or nuclear ring. Seven of the 37 lacked a robust detection. A gas disk can supply future star formation. This sample cannot tell us the odds of rebuilding a spiral galaxy.'}
 ];
 // Reported rates with 1-sigma fit errors in km/s. Two continuous straight
 // segments and a nominal transition illustrate the change in the fitted slope.
 function expansion(day){
  const d=clamp(day,7000,10942),early=min(2300,d-7000),late=max(0,d-9300);
  return {day:d,km:(2300*early+3610*late)*86400,speed:d<9300?2300:3610,error:d<9300?200:240};
 }
 const comparison=r=>[154,6.3].map(m=>sqrt(4.30091e-3*m*1e6/r)); // point mass, pc and km/s
 const number=n=>n.toLocaleString('en-US');
 function render(host,index){
  const item=records[index];host.replaceChildren();
  const make=(tag,cls,str,parent=host)=>{
   const el=document.createElement(tag);if(cls)el.className=cls;if(str)el.textContent=str;parent.append(el);return el;
  };
  const tabs=make('div','dataTabs');
  records.forEach((it,i)=>{
   const btn=make('button','',it.tab,tabs);btn.setAttribute('aria-pressed',String(index===i));
   btn.onclick=()=>{render(host,i);host.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
  });
  make('h3','recordTitle',item.title);
  const chart=make('div','dataChart'),head=make('div','dataHead','',chart);
  const from=make('span','','',head),to=make('strong','','',head);
  if(index===0){
   // Plot change in radius against days since first light.
   const graph=document.createElementNS('http://www.w3.org/2000/svg','svg');
   graph.setAttribute('viewBox','0 0 368 112');graph.setAttribute('role','img');
   graph.setAttribute('aria-label','Modeled increase in radius based on two measured rates of expansion. The slope increases near day 9,300.');
   const x=d=>12+342*(d-7000)/3942,y=d=>85-77*expansion(d).km/1e12;
   const k=x(9300),h=y(9300);
   graph.innerHTML='<g stroke="#b4cbff24" stroke-width="1"><path d="M12 8H354 M12 46H354 M12 85H354"/>'+
    '<path d="M'+k+' 2V86" stroke="#d8e4ff66" stroke-dasharray="3 4"/></g>'+
    '<path d="M12 85L'+k+' '+h+'" stroke="#8ad9ff" stroke-width="2.4"/>'+
    '<path d="M'+k+' '+h+'L354 '+y(10942)+'" stroke="#ffca8d" stroke-width="2.4"/>'+
    '<g font-size="12" fill="#bdcbe4" stroke="none"><text x="12" y="104">7,000</text><text x="'+k+'" y="104" text-anchor="middle">9,300</text><text x="354" y="104" text-anchor="end">10,942 days</text></g>'+
    '<circle r="4" fill="white" stroke="#5d8999" stroke-width="1"/>';
   chart.append(graph);
   const slider=make('input','obsInput','',chart);slider.type='range';slider.min=7000;slider.max=10942;slider.value=10000;
   slider.setAttribute('aria-label','Days after SN 1987A');
   const result=make('div','readData','',chart);
   (slider.oninput=()=>{
    const q=expansion(+slider.value);
    from.textContent='Day '+number(q.day);to.textContent=number(q.speed)+' ± '+q.error+' km/s';
    const pin=graph.querySelector('circle');pin.setAttribute('cx',x(q.day));pin.setAttribute('cy',y(q.day));
    result.textContent='Radius increase since day 7,000 ≈ '+number(Math.round(q.km/1e9*10)/10)+' billion km';
   })();
  }else if(index===1){
   from.textContent='Test orbit radius';
   let bars=[];
   for(let i=0;i<2;i++){
    const row=make('div','speedBar','',chart),data=make('div','dataHead','',row);
    make('span','',i?'6.3 million Suns':'154 million Suns',data);
    bars.push([make('strong','','',data),make('i','','',row)]);
   }
   const slider=make('input','obsInput','',chart);slider.type='range';slider.min=1;slider.max=20;slider.step=.5;slider.value=5;
   slider.setAttribute('aria-label','Radius in parsecs');
   (slider.oninput=()=>{
    const pc=+slider.value;to.textContent=pc+(pc===1?' parsec':' parsecs');
    comparison(pc).forEach((v,i)=>{bars[i][0].textContent=number(Math.round(v))+' km/s';bars[i][1].style.width=(v/820*100)+'%'});
   })();
   make('div','readData','Calculated circular speeds at equal radii',chart);
  }else{
   from.textContent='Gas rotation detected';to.textContent='24 of 30';
   const dots=make('div','sampleDots','',chart);dots.setAttribute('aria-hidden','true');
   for(let i=0;i<37;i++)make('i',i<24?'yes':i<30?'no':'uncertain','',dots);
   make('div','readData','24 rotating   ·   6 other detections   ·   7 uncertain',chart);
   const all=make('button','allSample','Show the full sample',chart);
   all.setAttribute('aria-pressed','false');
   all.onclick=()=>{
    const on=all.getAttribute('aria-pressed')!=='true';all.setAttribute('aria-pressed',String(on));dots.classList.toggle('all',on);
    from.textContent=on?'Strong detections':'Gas rotation detected';to.textContent=on?'30 of 37':'24 of 30';
    all.textContent=on?'Show the detections':'Show the full sample';
   };
  }
  make('p','obsNote',item.body);
  const cite=make('a','obsCite',item.credit+'');cite.href=item.link;cite.rel='noopener noreferrer';cite.target='_blank';
 }
 return {epochs,records,expansion,comparison,render};
})();
