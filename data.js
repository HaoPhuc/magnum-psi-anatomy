// Magnum-PSI • public evidence ledger. Geometry is in cm, tables retain source units.
(function(root){
 const sources=[
  ['Facility','Magnum-PSI','DIFFER','https://www.differ.nl/facilities/magnum-psi','Undated','System overview, target transfer, separate rails and design performance.'],
  ['Magnet','A 2.5 T, 1.25 m free bore superconducting magnet for the Magnum-PSI linear plasma generator','Van Eck et al. · DIFFER','https://www.differ.nl/sites/default/files/attachments/biblio/2018_67679.pdf#page=2','2018','Figures 1 and 3, tables I and III. Rounded winding layout, turns, cryostat envelope and ports.'],
  ['Experiment','High-fluence and high-flux performance characteristics of the superconducting Magnum-PSI linear plasma facility','Van Eck et al. · DIFFER','https://www.differ.nl/sites/default/files/attachments/biblio/2019_69439.pdf#page=3','2019','Figure 1 and experimental description. Pumping, skimmers, hydrogen exposure, diagnostic positions and holders.'],
  ['Layout','Magnum-PSI overview drawing','DIFFER','https://www.differ.nl/sites/default/files/images/research/ffi/MAGNUM18m.jpg','Undated','Facility footprint and relative positions. The outer runs are shortened here.'],
  ['Plasma image','Annual report, figure 2.12','DIFFER','https://www.differ.nl/sites/default/files/documents/about/AP/DIFFER%20annual%20report%202011.pdf#page=39','2011','Earlier hydrogen plasma photograph. Visual reference only, from before the superconducting upgrade.'],
  ['Lawson data','Continuing progress toward fusion energy breakeven and gain as measured against the Lawson criteria','Wurzel and Hsu','https://arxiv.org/abs/2505.03834','2025','Table II. Temperatures and triple products of the comparison machines. Magnum-PSI is not in it.']
 ];
 const SOURCES=sources.map(([short,title,who,url,date,gives],i)=>({id:'S'+(i+1),short,title,who,url,date,gives,accessed:i===5?'2026-12-22':'2026-12-21'}));
 const GROUPS=[{id:'beam',name:'Plasma path'},{id:'field',name:'Magnet system'},{id:'vac',name:'Vacuum and support'}];
 const PARTS=[],SUBMAP={},SUBDOCS={};
 const a='assumed',u='awaiting',f='S1',m='S2',e='S3',l='S4';
 function part(id,name,group,count,color,what,specs,know,basis=a){
  const p={id,name,group,count,color,what,specs,know,basis,connects:[]};PARTS.push(p);return p;
 }
 function sheet(id,sub,rows,note,key=id+'|'+sub){
  SUBMAP[id+'|'+sub]=key;SUBDOCS[key]={title:sub,rows,note};
 }
 part('source','Cascaded arc source','beam',1,'#c87945','An electric arc ionises gas at the right end of the beam. A movable tube sets the distance to the first skimmer.',[
  ['Source type','Cascaded arc',f],['Tube','Water cooled',e],['Reported offset','131 mm before first skimmer',e],['Arc channel and electrode drawing',null,u]
 ],'The tip represents the source exit. Internal electrodes and gas feeds are omitted.');
 sheet('source','Source head',[['Exit shown','12 mm bore',a],['Gas in example','Hydrogen',e]],'The plasma leaves through the axial opening.');
 sheet('source','Source tube',[['Motion','Along the beam',f],['External length','Shortened',a]],'The support carries services to the head.');
 part('plasma','Plasma beam','beam',1,'#dd67fa','The field guides a narrow stream of charged particles from the source on the right to the test material on the left.',[
  ['Beam width','≈10–25 mm FWHM',e],['Emission envelope','56 mm across for visibility',a],['Colour reference','Earlier hydrogen discharge','S5'],['Pulse-specific emission',null,u]
 ],'FWHM is the width at half peak intensity. The violet halo and bright core illustrate a discharge. They do not predict density or temperature.');
 sheet('plasma','Hydrogen column',[['Direction','Source to target',e],['Brightness gradient','Illustrative',a]],'Two apertures pass the magnetised beam while pumps remove neutral gas.');
 const sk=part('skimmers','Skimmers','beam',2,'#439da4','Two partitions restrict neutral gas flow between chambers while the beam travels through their centres.',[
  ['Partitions','2',e],['Clear openings shown','70 and 90 mm',a],['Aperture drawings',null,u]
 ],'The first lip faces the source. The second aperture leads to the target chamber.');
 sk.pieces={'Source side':[['Profile','Tapered',e]],'Target side':[['Profile','Flat in schematic',e]]};
 sheet('skimmers','Aperture plate',[['Location','Between pumping stages',e]],'The opening keeps the beam path clear.');
 part('dump','Beam dump','beam',1,'#627b92','The dump can intercept the plasma before it reaches the sample. Here it is parked above the beam.',[
  ['Cooling','Water',e],['Location','Middle chamber',e],['Parked position','Illustrative',a],['Actuator details',null,u]
 ],'Moving this plate into the beam changes how long the target is exposed.');
 sheet('dump','Interceptor',[['Profile','Angled blade',a]],'The motion mechanism and coolant lines are omitted.');
 part('target','Target and holder','beam',1,'#ba6f48','The exposed face receives particles and heat. A cooled holder supports the sample and retracts towards the analysis chamber.',[
  ['Large target capacity','Up to 0.12 × 0.6 m²',e],['Sample shown','120 × 120 × 10 mm',a],['Material shown','Tungsten example',a],['Cooling','Water',f],['Holder interface',null,u]
 ],'This example faces the beam squarely. The large holder can also tilt. S2 reports 60 kg and S3 reports 20 kg for large targets. No load rating is inferred.');
 sheet('target','Test sample',[['Face','Normal to beam',a]],'A removable material coupon is drawn on the source side of the holder.');
 sheet('target','Cooling block',[['Coolant','Water',f],['Colour','Copper for identification',a]],'Cooling removes heat during exposure. Channels and clamps are omitted.');
 sheet('target','Manipulator',[['Transfer','Under vacuum',f]],'This shaft leads back towards the exchange chamber.');
 const coils=part('coils','Superconducting coils','field',5,'#c77440','Five solenoids share a common former. The outer windings have more layers to extend the region of nearly uniform field.',[
  ['Coils','5 solenoids',m],['Peak central field','2.5 T',m],['Field plateau','1750 mm',m],['Conductor','119 km',m],['Operating current','257 A',m],['Winding build','Rounded profiles with illustrative thickness',a]
 ],'The diagram follows the rounded axial layout in figure 1. Narrow bands suggest winding layers. Select a position to see its turn count.','spec');
 coils.pieces=Object.fromEntries(['Target end','Target trim','Centre','Source trim','Source end'].map((name,i)=>{
  const [layers,turns,total,length]=[[65,122,7930,38.3],[42,62,2604,12.3],[15,264,3960,18.1]][Math.min(i,4-i)];
  return [name,[['Layers',String(layers),m],['Turns per layer',String(turns),m],['Turns',String(total),m],['Wire length',length+' km',m]]];
 }));
 sheet('coils','Winding pack',[['Conductor','Copper-stabilised NbTi',m],['Cooling','Liquid helium',m]],'Niobium–titanium wire carries the current that produces the axial magnetic field.');
 part('former','Coil former','field',1,'#7791a9','A common stainless steel cylinder supports the windings and reacts magnetic forces.',[
  ['Material','Stainless steel',m],['Reported length','2.5 m',m],['Flange thickness','15 mm',m],['Body shown','2.40 m',a]
 ],'The paper rounds the former to 2.5 m and tabulates 2.47 m for the full magnet. The drawn body fits inside the envelope.');
 sheet('former','Support cylinder',[['Nominal winding radius','700 mm',m]],'The pack seats against the outside surface.');
 sheet('former','Winding flanges',[['Thickness','15 mm',m]],'Rims constrain the windings axially.');
 part('cryostat','Magnet cryostat','field',1,'#94a9c1','This insulating vacuum enclosure surrounds the cold magnet. Its warm central bore leaves room for the separate plasma vessel.',[
  ['Outer diameter','2400 mm',m],['Warm bore','1250 mm',m],['Magnet length','2470 mm',m],['Magnet mass','15,000 kg',m],['Skin thickness shown','20 mm',a]
 ],'Hide the outer vessel to reveal the windings. The helium vessel and radiation shield are omitted so the coils remain visible.','spec');
 sheet('cryostat','Outer jacket',[['Boundary','Insulating vacuum',m],['Rim details','Illustrative',a]],'The outer skin and end plates surround the cold assembly.');
 sheet('cryostat','Warm bore',[['Clear diameter','1250 mm',m]],'The experimental chambers sit inside this room-temperature passage.');
 part('cooling','Cryocoolers','field',1,'#508798','The turret houses two cold heads that recondense helium. A third cooler serves the radiation shield.',[
  ['Two-stage units','2 × Sumitomo RDK-415D',m],['Shield unit','Leybold Coolpower 250 MD',m],['External shapes','Schematic',a]
 ],'The drawing groups the cooling system by function. Internal plumbing is omitted.');
 sheet('cooling','Helium turret',[['Contents','Two cryocoolers',m]],'The turret rises from the top of the cryostat.');
 sheet('cooling','Shield cooler',[['Duty','Radiation shield',m]],'The angled cooler has a separate thermal connection.');
 part('ports','Diagnostic ports','field',16,'#4c94ab','Radial passages through the magnet provide sight lines near the source and target. Inspect one to explore an illustrative bolted window.',[
  ['Access ports','16 ports',m],['Clear diameter','174 mm',m],['Axial spacing','1250 mm',m],['Pattern shown','Two rings of eight',a],['Installed window kit',null,u]
 ],'Angles start at the rear (+Y) and increase towards the top (+Z). The access diameter and plane spacing are published. Window carriers, fasteners, angular positions and their separation order illustrate a possible interface. No flange standard is implied.');
 sheet('ports','Access tube',[['Bore','174 mm',m],['Flange shown','Ø260 × 16 mm',a]],'The bore continues through the jacket and former.');
 sheet('ports','Window and flange',[['Flange shown','Ø260 × 16 mm',a],['Bolt circle','Ø224 mm',a],['Holes','12 × Ø11 mm',a]],'The transparent pane stays with its carrier in the exploded view.');
 sheet('ports','Gasket',[['Drawing size','Ø180 / 202 × 2 mm',a],['Seal specification',null,u]],'The illustrative flat seal lies between the two flange faces.','gasket');
 sheet('ports','12 bolts',[['Shank shown','Ø10 × 50 mm',a],['Torque',null,u]],'The shanks pass through both faces and the nuts. Threads are omitted.');
 sheet('ports','12 nuts',[['Across flats','17 mm',a],['Height','8 mm',a],['Clearance beyond nut','50 − 2 × 16 − 2 − 8 = 8 mm','derived']],'The central bores align with the flange holes.');
 part('vessel','Vacuum chambers','vac',3,'#8194ac','The experimental vessel has three water-cooled chambers. Separate pumping stages reduce the neutral gas arriving at the target.',[
  ['Chambers','3 stages',e],['Chamber bores shown','90–100 cm',a],['Wall and transitions',null,u]
 ],'Read from right to left in the front view. The magnet vacuum and the plasma vacuum are separate.');
 sheet('vessel','Chamber wall',[['Cooling','Water',e]],'Each cylindrical wall encloses one stage of the experiment.');
 sheet('vessel','End rings',[['Profile','Schematic',a]],'The rings mark chamber boundaries and the manipulator openings.');
 part('pumps','Pump connections','vac',3,'#417996','Each vacuum section has its own pumping station. The three ducts indicate where gas leaves the experiment.',[
  ['Pump sets','3 stations',f],['Per station','Two Roots pumps and a backing pump',e],['Duct layout','Shortened at the risers',a]
 ],'Only the connections are shown. The middle duct runs behind the chamber wall through the warm bore.');
 sheet('pumps','Exhaust duct',[['Routing','Simplified',a]],'The open end represents the continuation to a remote pump set.');
 part('teac','Target exchange chamber','vac',1,'#6796a8','The target exchange and analysis chamber (TEAC) receives the retracted holder for surface analysis under vacuum.',[
  ['Connection','Ion beam facility',f],['Transfer','Long bellows',f],['Chamber size',null,u],['Transfer stroke shown','Shortened',a]
 ],'Its domed lid and side ports identify the analysis chamber at the left of the model.');
 sheet('teac','Analysis chamber',[['Position','Downstream of target',l]],'The chamber allows exposed samples to stay under vacuum during analysis.');
 sheet('teac','Transfer bellows',[['Motion','Axial',f]],'The folded section represents a longer flexible vacuum connection.');
 part('rails','Support rails','vac',2,'#47667f','The magnet trolley and modular vessel move on separate rails. Their axes line up with the plasma beam.',[
  ['Rail systems','2',f],['Full layout dimension','18 m',l],['Extent shown','Central section and shortened transfer runs',a]
 ],'The model crops both ends of the facility. The stands and cross members are schematic.');
 sheet('rails','Rail bed',[['Construction','Illustrative beams and feet',a]],'The wide outer bed carries the magnet. The narrower bed follows the vessel.');
 const JOINS=[
  ['source','plasma','The beam emerges from the arc source.',f],['source','vessel','The source tube enters the source chamber.',e],
  ['skimmers','vessel','The two apertures divide the three pumping stages.',e],['plasma','skimmers','The magnetised beam passes through both apertures.',e],
  ['plasma','dump','The dump can interrupt the beam upstream of the sample.',e],['dump','vessel','The dump occupies the middle chamber.',e],
  ['plasma','target','The beam deposits heat and particles on the sample.',f],['target','vessel','The holder presents a sample inside the target chamber.',e],
  ['target','teac','The holder retracts into the analysis chamber.',f],['plasma','coils','The axial field guides the beam.',m],
  ['coils','former','All five windings share a stainless steel former.',m],['former','cryostat','The common support sits inside the cryostat.',m],
  ['cooling','cryostat','The turret and shield cooler mount on the jacket.',m],['ports','cryostat','The radial ports cross the insulating enclosure.',m],
  ['ports','coils','The diagnostic planes lie in the two wide gaps between windings.',m],['vessel','cryostat','The experimental vessel passes through the warm bore.',f],
  ['vessel','pumps','Each chamber has its own exhaust connection.',e],['vessel','rails','The modular vessel rides on a separate rail set.',f],
  ['cryostat','rails','A rail-mounted trolley supports the magnet.',m]
 ].map(([x,y,n,t])=>{for(const p of PARTS)if([x,y].includes(p.id))p.connects.push(p.id===x?y:x);return[x,y,n,[t]]});
 const ORDER={
  ports:{tag:a,steps:[{subs:['12 nuts'],say:'Separate the nuts behind the flange'},{subs:['12 bolts'],say:'Withdraw the bolts along the port axis'},{subs:['Window and flange'],say:'Move the window and carrier together'},{subs:['Gasket'],say:'Expose the seal between the faces'}]},
  target:{tag:a,steps:[{subs:['Test sample'],say:'Separate the sample from the holder'},{subs:['Cooling block'],say:'Expose the end of the manipulator'}]}
 };
 const GLOSSARY=[['Skimmer','A partition with an opening for the plasma beam.'],['Solenoid','A coil that produces a magnetic field along its axis.'],['Cryostat','An insulated enclosure for equipment at very low temperature.'],['Flange','A rim with a mating face for a joint.'],['TEAC','Target exchange and analysis chamber.'],['Plasma','Gas containing mobile electrons and ions.'],['NbTi','Niobium–titanium superconductor.'],['Bore','A clear passage through a component.']].map(([term,def])=>({id:term.toLowerCase(),term,def,match:new RegExp('\\b'+term+'s?\\b','i')}));
 const NOT_DRAWN=[['Helium vessel, radiation shield and internal services','Omitted to expose the winding packs.',m],['Remote pumps, plant piping, full rail runs and ion beam line','The view concentrates on the experimental axis.',l],['Diagnostic instruments and alternative holders','Their arrangement depends on the experiment.',e],['Arc internals and target clamps','Detailed drawings are unavailable for this configuration.',a]];
 const LAWSON={
  lead:'A power plant needs hot, dense plasma that keeps its heat. The chart combines the three in one number, the triple product.',
  none:['Magnum-PSI has no point here. It sends a plasma beam onto test materials and does not try to hold heat in a plasma. We found no published triple product for it.',['S1','S6']],
  t:[1,100],n:[1e18,1e23],
  curve:{name:'Ignition line, D-T',label:['D-T ignition',20,2.2e22],what:'Our own calculation. Lowest at 3.0 × 10²¹ near 14 keV',tag:'derived',points:[[4.6,3.64e22],[5,1.64e22],[6,7.55e21],[7,5.26e21],[8,4.24e21],[10,3.35e21],[12,3.04e21],[14,2.95e21],[17,3.04e21],[20,3.28e21],[25,3.9e21],[30,4.74e21],[40,7.03e21],[50,1.02e22],[70,1.94e22],[100,4.22e22]]},
  points:[
   {name:'W7-X',what:'2017, stellarator',t:3.5,n:6.2e19,tag:'S6',kind:'ref'},
   {name:'JET',what:'1991, tokamak',t:18.6,n:6.1e20,tag:'S6',kind:'ref',at:[-9,4,'end']},
   {name:'TFTR',what:'1995, tokamak',t:43,n:7.9e20,tag:'S6',kind:'ref',at:[0,16,'middle']}],
  notes:[['Magnum-PSI helps with another part of a power plant: which wall materials survive the plasma that escapes.',['S1']]]
 };
 root.MACHINE_DOCS={LAWSON,SOURCES,GROUPS,PARTS,JOINS,ORDER,SUBMAP,SUBDOCS,GLOSSARY,NOT_DRAWN,VESSEL_VIEW:{label:'Outer vessel',parts:['cryostat']}};
})(globalThis);
