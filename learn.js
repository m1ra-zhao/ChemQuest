// Topic scaffolds are available across all competitions. JCCO also has per-question hints.
const labURL='https://m1ra-zhao.github.io/Chemelements/';
const labs={
 table:['Data Tables','dataTables'], electronegativity:['Electronegativity','dataTables','electronegativity'],
 radii:['Atomic & Ionic Radii','dataTables','radii'],energy:['IE, EA & EN','dataTables','ionizationAffinityEN'],
 melting:['Melting & Boiling','dataTables','meltingBoiling'],
 constants:['Formulas & Constants','formulasConstants'],gas:['Ideal Gas','calculators',null,0],
 acid:['pH & pOH','calculators',null,3],cell:['Galvanic Cell','calculators',null,4],
 molecule:['Molecule Builder','moleculeBuilder'],shape:['VSEPR Model','moleculeBuilder'],
 reactions:['Reactions','reactions'],spectrum:['Spectrum','spectrum']
};
const basics=[
 ['molecule','Which bonds or functional groups change?','Mark every carbon vertex, then complete the usual valences of C, N and O.','How many hydrogens are implied on a neutral carbon with three single bonds?','One','Two',0,'Carbon normally forms four bonds. Three single bonds leave space for one H.'],
 ['table','What are the atomic number and the signed charge?','Write the neutral configuration first. For a cation, remove electrons from the outermost occupied shell.','How many electrons does Mg²⁺ have if Z = 12?','14','10',1,'The positive charge means two electrons have been removed.'],
 ['shape','Where are the bonding regions and lone pairs?','Draw a Lewis structure. Count each multiple bond as one region, then describe the positions of nuclei only.','Does a double bond count as one or two VSEPR regions?','One','Two',0,'Both bonding pairs point toward the same neighbouring atom.'],
 ['table','Which units should cancel to give the requested quantity?','Write the formula masses. Convert masses or solution volumes to moles before applying a mole ratio.','How much solute is in 250 mL of a 0.20 M solution?','0.80 mol','0.050 mol',1,'Convert to 0.250 L and multiply by 0.20 mol L⁻¹.'],
 ['constants','Which species belong in the equilibrium expression?','Use coefficients as exponents. Omit pure solids and liquids, and distinguish initial from equilibrium values.','Does adding more pure solid change K at fixed temperature?','Yes','No',1,'The solid has constant activity. K depends on temperature.'],
 ['acid','Which acid, base or conjugate pair remains after mixing?','Do any neutralisation in moles first. For a weak acid or base use Ka or Kb with the remaining concentration.','At 25 °C, if pOH is 5 what is pH?','9','5',0,'At 25 °C, pH + pOH = 14.'],
 ['constants','Which material gains heat and which loses it?','For heating use q = mcΔT. For a phase change use nΔH. For a reaction subtract total reactant formation enthalpies from products.','What happens to ΔH if you reverse an equation?','No change','Sign reverses',1,'The initial and final states swap, so the energy change has the opposite sign.'],
 ['reactions','Which atoms change oxidation number?','Balance atoms and total charge. Check that the electrons gained equal the electrons lost.','An atom changes from +2 to +3. What happened?','Oxidation','Reduction',0,'The oxidation number increased by one. The atom lost an electron.'],
 ['constants','What is being measured as time passes?','For initial rates compare trials while holding other variables fixed. For first-order decay use the same fraction remaining per half-life.','What fraction remains after two first-order half-lives?','½','¼',1,'Multiply the remaining fraction by ½ twice.'],
 ['spectrum','What does each axis measure?','Read the units first. Use E = hc/λ for photons and A = εlc for absorption by a solution.','Which photon has greater energy?','400 nm','700 nm',0,'Energy is inversely proportional to wavelength.'],
 ['gas','Which quantities stay fixed between the two states?','Convert temperature to kelvin. Match the pressure and volume units to R before using PV = nRT.','At fixed n and T, doubling pressure gives what volume?','2V','V/2',1,'PV is constant for a fixed amount of ideal gas at constant temperature.'],
 ['melting','What particles are present in the solid?','Distinguish molecular, ionic, metallic and network structures before comparing the forces that hold them together.','Which solid consists of a giant ionic lattice?','NaCl','CO₂',0,'NaCl contains alternating ions. Solid carbon dioxide consists of discrete molecules.'],
 ['table','What is actually measured, and with what units?','Sketch the apparatus or make a table of readings. Distinguish the final reading from the change in reading.','A cylinder goes from 25 to 32 mL. What is displaced?','32 mL','7 mL',1,'Subtract the initial measurement from the final one.']
];
const specific={
 bond:['molecule','Which orbitals gain or lose electrons as the charge changes?','For a molecular orbital diagram, use ½ × (bonding − antibonding electrons). For a Lewis structure, count shared pairs.','Removing one electron from an antibonding orbital changes the bond order by…','+½','−½',0,'The number subtracted drops by one. Dividing by two gives a rise of ½.'],
 forces:['melting','Can the molecules donate and accept hydrogen bonds?','Compare size and shape too. At the same temperature stronger attractions generally mean fewer molecules escape.','At one temperature, which liquid usually has higher vapour pressure?','Weaker attractions','Stronger attractions',0,'Easier escape into the gas phase gives a higher equilibrium vapour pressure.'],
 shield:['table','Which shell contains the electron being considered?','For the second-period approximation, separate the 1s electrons from other electrons in shell 2. Use Zeff = Z − S.','Does the electron being studied shield itself?','Yes','No',1,'Only the other electrons contribute to S.'],
 heat:['constants','Can you split the path into warming and phase changes?','Draw a heating curve. Use heat capacity on slopes and the molar enthalpy of transition on plateaus.','Which expression gives heat during melting at fixed pressure?','nΔHfus','mcΔT',0,'Temperature stays constant during melting of a pure substance. Energy changes the phase.'],
 half:['constants','What fraction of the starting amount remains?','For first-order decay write N/N₀ = (½)^(t/t½). A plot of ln N against t has slope −k.','If 12.5% remains, how many halvings have occurred?','Two','Three',1,'One half, one quarter, one eighth.']
};
function getGuide(q){
 const key=q.p+'-'+q.num, j=juniorHelp[key], title=(j?archive[q.p].qs[+q.num-1][2]:q.question).toLowerCase();
 const base=/bond order/.test(title)?specific.bond:/vapour pressure|vapor pressure|intermolecular|hydrogen bond/.test(title)?specific.forces:/slater|shielding|effective nuclear/.test(title)?specific.shield:/heating ice|melting ice|fusion|phase change/.test(title)?specific.heat:/half-life|half-lives|decay/.test(title)?specific.half:basics[topics.indexOf(q.topic)];
 const [tool,first,second]=base;
 const [ask,a,b,correct,reason]=checks[key]||base.slice(3);
 let lab=tool;
 if(/electronegativity/.test(title))lab='electronegativity';
 if(/ionisation|ionization/.test(title))lab='energy';
 if(/radii|radius|isoelectronic/.test(title))lab='radii';
 if(/galvanic|cell potential/.test(title))lab='cell';
 if(/beer.lambert|absorbance/.test(title))lab='constants';
 if(/bond order/.test(title))lab='molecule';
 let molecule=({'J2021-12':'NH3','J2020-21':q.original?'CH4':'PCl5','J2022-10':'PCl5','J2023-12':'O2','J2022-9':'NH3','J2022-21':'diethyl ether','J2020-22':'butane','J2021-15':q.original?'HF':'methanol'})[key]||'';
 if(!['shape','molecule'].includes(lab))molecule='';
 const tip=key==='J2020-21'&&!q.original?'Compare the five sites of PCl₅ in Elementable. Replace one equatorial bond with a lone pair.':second;
 return {lab,first:j&&q.original?j.hint:first,second:tip,ask,a,b,correct,reason,molecule}
}
function guide(q){
 const g=getGuide(q);
 return `<details class="coach" ${trailIndex!==null?'open':''}><summary>${icon('bank')} Guide me ${icon('down')}</summary>
 <div class="steps"><strong>1 · Start here</strong><p>${g.first}</p>
 <strong>2 · Check a concept</strong><p>${g.ask}</p>
 <div class="mini">${[g.a,g.b].map((t,i)=>`<button type="button" data-do="concept" data-k="${i}">${t}</button>`).join('')}</div>
 <div class="micro" role="status"></div>
 <details><summary>3 · Show a hint</summary><p>${g.second}</p></details>
 </div></details>
 <button class="lablink" data-do="lab" data-k="${g.lab}">${icon('layers')}<span>Elementable · ${labs[g.lab][0]}${g.molecule?' · '+g.molecule:''}</span></button>`;
}
function concept(el,k){
 const g=getGuide(session[idx]),ok=Number(k)===g.correct;
 for(const btn of el.parentElement.children)btn.className=btn===el?ok?'good':'bad':'';
 const feedback=el.parentElement.nextElementSibling;
 feedback.textContent=(ok?'Correct. ':'Try again. ')+g.reason;
 feedback.className='micro '+(ok?'good':'bad')
}
const paths=[
 ['Shapes & bond order','Count electron domains, then compare bonding and antibonding electrons.',['J2021-12','J2022-10','J2020-21','J2023-16','J2023-12']],
 ['Forces & vapour pressure','Connect hydrogen bonding to boiling points and evaporation.',['J2021-15','J2022-9','J2021-22','J2022-21','J2023-19']],
 ['Heat & enthalpy','Move between heating curves, enthalpies of formation and calorimetry.',['J2021-21','J2022-14','J2022-19','J2023-14']],
 ['Acids, bases & buffers','Go from acid strength to weak acids, weak bases and half-equivalence.',['J2023-8','J2021-17','J2022-25','J2023-21','J2019-25']],
 ['Moles & measurements','Build confidence with units, mass fractions and solution concentrations.',['J2023-1','J2023-2','J2022-4','J2022-6','J2022-23']],
 ['Organic structures','Read line structures and identify functional groups and products.',['J2022-18','J2023-18','J2022-20','J2023-25']]
];
let trailIndex=null;
function pathMenu(){
 trailIndex=null;
 $('dialog').className='';
 show(`<div class="box"><h2>Guided practice</h2>${closeBtn}</div><p class="pathintro">Choose a short JCCO lesson. Check a concept, explore Elementable and try the question. Only full answers count towards progress.</p>`+paths.map(([title,info,ids],i)=>{
  const n=ids.filter(id=>historyMap[id]?.correct).length;
  return `<button class="path" data-do="path" data-k="${i}"><span><b>${title}</b><small>${info}</small></span><span>${n} / ${ids.length} correct</span></button>`
 }).join(''))
}
function startPath(i){
 trailIndex=+i;
 const ids=paths[trailIndex][2];
 session=ids.map(id=>bank.find(q=>q.id===id));
 idx=Math.max(0,session.findIndex(q=>!historyMap[q.id]?.correct));
 chosen=-1;keyOpen=false;mode='try';questionDialog()
}
function trailHeader(){
 if(trailIndex===null)return '';
 return `<div class="trailhead"><button data-do="paths">‹ Lessons</button><b>${paths[trailIndex][0]}</b><span>${idx+1} / ${session.length}</span></div>`
}
function finishPath(){
 const [title]=paths[trailIndex],correct=session.filter(q=>historyMap[q.id]?.correct).length;
 show(`<div class="box"><h2>${title}</h2>${closeBtn}</div><p>${correct} of ${session.length} correct. ${correct===session.length?'Lesson complete.':'Resume at the first question that still needs work.'}</p><div class="bottom"><button class="light" data-do="paths">All lessons</button><button class="primary" data-do="path" data-k="${trailIndex}">${correct===session.length?'Repeat lesson':'Resume lesson'}</button></div>`)
}
// Elementable runs under the same GitHub Pages origin. Use its visible controls.
// The static local copy also offers an external link when cross-origin navigation is unavailable.
function openLab(k){
 const panel=$('#lab'),[title,section,tab,calc]=labs[k];
 const context=$('dialog').open?session[idx]:null;
 const g=context?getGuide(context):null;
 const target=[...new Set([labs[section]?.[0]||({dataTables:'Data Tables',formulasConstants:'Formulas & Constants',calculators:'Calculators',moleculeBuilder:'Molecule Builder',reactions:'Reactions',spectrum:'Spectrum'})[section],title,g?.molecule].filter(Boolean))].join(' → ');
 panel.innerHTML=`<div class="labtop"><button class="light" data-do="backlab">‹ ${context?'Back to question':'Back to bank'}</button><span>Elementable</span>${out(labURL,'Open in new tab')}</div>
 <p class="instruction">${target}${g?' · '+(context.id==='J2020-21'?g.second:g.first):''}</p><iframe title="Elementable chemistry tools" allow="fullscreen"></iframe>`;
 panel.showModal();
 const frame=$('#lab iframe');
 frame.onload=()=>{
  if(location.origin!=='https://m1ra-zhao.github.io')return;
  try{
   const d=frame.contentDocument;
   d?.querySelector('#mainNav [data-section="'+section+'"]')?.click();
   if(tab)d?.querySelector('#ptModeBar [data-mode="'+tab+'"]')?.click();
   if(calc!==undefined)d?.querySelectorAll('.fc-calc-card')[calc]?.scrollIntoView({block:'center'});
   if(section==='moleculeBuilder'){
    const input=d?.getElementById('mbSearch');
    if(input&&g?.molecule){input.value=g.molecule;d.getElementById('mbLoadBtn')?.click()}
    if(k==='shape')d?.querySelector('#mbModeBar [data-mbmode="vsepr"]')?.click();
   }
  }catch{/* The navigation instructions and external URL remain available. */}
 };
 frame.src=labURL;
 panel.onclose=()=>{panel.innerHTML=''}
}


// A checkpoint tests a prerequisite and never contributes to the grade.
const checks={
 'J2021-12':['How many valence electrons does neutral N contribute?','Three','Five',1,'Nitrogen is in group 15 and contributes five valence electrons.'],
 'J2022-10':['How many lone pairs remain on P after forming five single bonds in PCl₅?','Zero','One',0,'Each of its five valence electrons participates in a bond.'],
 'J2020-21':['In a trigonal bipyramid, which site has fewer neighbours at 90°?','Axial','Equatorial',1,'An equatorial site has two such neighbours. An axial site has three.'],
 'J2023-16':['What does the −1 charge contribute to the Lewis count?','One extra electron','One fewer electron',0,'The anion has one more electron than the sum for neutral atoms.'],
 'J2021-15':['Does the H in a C–H bond usually act as a strong hydrogen-bond donor?','Yes','No',1,'Look for H attached directly to O, N or F.'],
 'J2022-9':['Which part of a molecule can accept a hydrogen bond?','Available lone pair','C–C bond',0,'An available lone pair on an electronegative atom can attract a donor H.'],
 'J2021-22':['At equilibrium, does evaporation stop?','Yes','No',1,'Evaporation continues at the same rate as condensation.'],
 'J2022-21':['At its normal boiling point, what is a liquid’s vapour pressure?','1 atm','Zero',0,'The vapour pressure equals the external pressure, 1 atm at the normal boiling point.'],
 'J2023-19':['If both ions double in charge, how does the absolute charge product change?','Doubles','Quadruples',1,'Two factors of two give a factor of four.'],
 'J2021-21':['Does temperature change during melting of pure ice at constant pressure?','No','Yes',0,'Energy is used to change the phase while both phases coexist.'],
 'J2022-14':['Does freezing absorb or release energy?','Absorb','Release',1,'Freezing is the reverse of melting and has a negative enthalpy change.'],
 'J2022-19':['Should heat needed to melt ice be added to or subtracted from the total heat available for warming?','Added','Subtracted',1,'Only the heat left after melting can increase the temperature.'],
 'J2023-14':['If the water cools, what is the sign of q for the water?','Negative','Positive',0,'The water loses energy. The dissolving process receives it.'],
 'J2023-8':['If Ka increases by ten, what happens to pKa?','Rises by one','Falls by one',1,'pKa is the negative base-10 logarithm of Ka.'],
 'J2021-17':['Which constant do you obtain by taking 10 to the power −pKa?','Ka','Kb',0,'Ka describes acid dissociation. Use it to estimate the hydrogen ion concentration.'],
 'J2022-25':['If you double solution volume with water, what happens to the formal concentration?','It halves','It doubles',0,'Solute amount stays fixed while volume doubles.'],
 'J2023-21':['For a weak base, what does √(Kb × c) approximate?','[H⁺]','[OH⁻]',1,'The base accepts a proton from water. Convert the resulting hydroxide concentration to pOH first.'],
 'J2019-25':['At half-equivalence, what is the ratio of conjugate base to acid?','1 : 1','2 : 1',0,'Half of the acid is converted into its conjugate base.'],
 'J2023-1':['How can you isolate volume from ρ = m/V?','m × ρ','m / ρ',1,'Dividing grams by grams per cubic centimetre leaves cubic centimetres.'],
 'J2023-2':['What is 80% expressed as a decimal?','0.80','0.08',0,'Divide the percentage by 100.'],
 'J2022-4':['Which operation converts grams into moles?','Divide by M','Multiply by M',0,'M has units of grams per mole.'],
 'J2022-6':['Should the water of crystallisation contribute to the weighed formula mass?','No','Yes',1,'A hydrate contains water in the solid that is weighed.'],
 'J2022-23':['When one Ag⁺ forms AgCl, how many chloride ions are removed?','One','Two',0,'The +1 and −1 charges cancel in a 1 to 1 ratio.'],
 'J2022-18':['What atom is implied at an unlabelled corner in a skeletal formula?','Hydrogen','Carbon',1,'Carbon symbols and most H atoms on carbon are omitted.'],
 'J2023-18':['How many degrees of unsaturation does one ring add?','One','Two',0,'Closing a ring removes two hydrogens relative to the corresponding acyclic alkane.'],
 'J2022-20':['How many pairs of electrons are shared in a triple bond?','Two','Three',1,'A triple bond consists of one σ bond and two π bonds.'],
 'J2023-25':['Which reactant normally supplies the alkyl group attached to the ester oxygen?','Alcohol','Carboxylic acid',0,'In a standard Fischer esterification the alcohol contributes the alkoxy group.']
};
