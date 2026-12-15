// The first 5.5 metres belong to the door and its regulars. From there
// continue the steps to the centre of an existing path. Minor roads bend
// around the west perimeter of the pitches and the sides of field buildings.
const fronts={
 finch:[-43,77.1], eden:[44,77], lark:[47,77],
 botany:[-43,-122], geology:[46,-122], astro:[89,-121.2],
 rescue:[32.4,164], tuck:[94,213.5], maple:[16,214.1], market:[90,259.7],
 chippy:[28,289.3], dive:[123,265.5], lifeguard:[162.7,196],
 orchid:[70,-29], aquatic:[158,-24.7], pond:[304,0],
 apiary:[225,-76], chapel:[209,29], field:[424,148],
 laundry:[-67.3,22], common:[-67,-14], gannet:[-68.4,-70],
 nook:[-68,57], wool:[-68,78], covert:[-120,105], owl:[-109,167.5],
 arena:[-191,-23], rec:[-178.5,105],
 dugout:[-313,27.5,-315,26,-317.6,22,-321,20],
 press:[-336,-86,-338,-86.6,-343,-90],
 mill:[-192,232,-191.2,235.4,-189,239,-187.5,243.5,-187.5,247.5],
 apples:[-228,229], coops:[-179,263,-177,259,-172,254.6],
 bush:[-344,250,-345,255,-349,264], reef:[-385.3,342],
 hut:[-291,471.7], corral:[-192,401],
 stars:[-314,-278], summit:[-294,-283,-296,-282,-298,-279,-298.5,-275.2],
 ranger:[-176,-175.3], granite:[-73,-329,-72,-332,-72,-338,-75,-344,-76,-347.7],
 lightkeeper:[44.7,-502], shelter:[227.6,-398.8,225.3,-401.4,222.7,-403.9],
 runes:[319,-224,316,-223,310,-223,305.6,-223],
 ropes:[153.8,-195], pavilion:[286,237], retreat:[303,300], pier:[244,437]
}
const backs={
 archives:[-67,-4], stage:[69.6,-5], finch:[-43,40.2], eden:[44,40],
 harvey:[-39,112], lark:[47,124.3],
 till:[-67,-95], works:[72,-93], botany:[-43,-170], geology:[46,-166],
 astro:[88,-167.5,85,-169,79,-169,71,-167],
 tuck:[94,164,95,161,98,156,99,152,99,143.4],
 market:[90,213], ferry:[47,259.6], boathouse:[88,259.4],
 aquatic:[158,-70,159,-75,164,-82,166,-86,167,-90,167,-96],
 gallery:[166,44,178,45,193,45],
 chapel:[208,69,205,71,200,71,195,69,188,66],
 common:[-115.6,-13,-116,-10,-116,-5,-114.8,3.55],
 gannet:[-118.3,-68,-118.3,-60,-118,-52,-118,-46],
 arena:[-255,-23,-258,-22,-260,-19,-260,21],
 press:[-306,-85,-304,-82,-304,-77,-305,-72,-306,-66],
 reef:[-430,343,-432,346,-432,352,-430,356,-425,360,-419,361,-408,362,-400,360,-386,353],
 stars:[-317,-316,-321,-317,-326,-317,-331,-315,-342,-306,-344,-303],
 pavilion:[282,195,276,194,270,195,266,197,262,202,260,208,260,214,263,225,263,237]
}
const tracks=new Set(['pond','rope','bush','coops','hut','corral','climber','summit',
 'ranger','granite','lightkeeper','shelter','runes','ropes','retreat'])
export function approaches(paths,buildings){
 for(const b of buildings)b.landing=terrace(b)
 for(const entry of paths){
   const id=entry.entry
   if(!id)continue
   const door=entry.id.slice(id.length+1)
   let coords=door==='front'?fronts[id]:door==='back'?backs[id]:null
   if(id==='market'&&door==='left')coords=[61.8,236]
   // Ease the market service walk around the close pub corner.
   if(id==='market'&&door==='right'){
     entry.points[1]=[107.4,236]
     coords=[108.5,235,109,232,109,225,109,216.4]
   }
   if(id==='shelter'&&door==='front')entry.points[1]=[229.4,-398]
   if(id==='bagel')coords=[.65,69]
   if(id==='discs')coords=[.65,69]
   if(id==='butter')coords=[2.6,84]
   if(id==='flock')coords=[9.4,111.3]
   if(id.startsWith('cottage')){
     const i=Number(id.substring(7))
     coords=[[-147.4,-62],[-145.3,-73.6,-149,-74],[-159,-19.8,-152,-17],
       [-139.7,-62.7,-147.4,-62],[-155,-9],[-145,-25],
       [-154.5,0],[-133,21.5,-144,20],[-144.7,38],
       [-145,31],[-148.1,60,-141,59],[-134,72]][i]
   }
   if(!coords)continue
   if(tracks.has(id)||door==='back'&&(id==='reef'||id==='stars'||id==='pavilion')){
     entry.surface='dirt'
     entry.width=2.62
   }
   for(let i=0;i<coords.length;i+=2)entry.points.push([coords[i],coords[i+1]])
 }
}

// Width across the face and reach from the door. Wren's limestone floor
// runs under its six columns. A narrow landing under a porch is enough for
// a pair of boots and the morning bottles. Outside the shops the awnings
// have their own pavement for stalls, cafe tables and a short queue.
const aprons={
 bell:[17.7,4.37], archives:[21.6,4.14], stage:[15.58,4.33], glass:[13,4.18],
 union:[14.6,3.53], fm:[10,3.78], mugs:[12.98,3.37], prints:[15.98,3.85],
 till:[14.6,3.63], works:[12.4,3.3], aquatic:[13.4,3.38], gallery:[10.3,3.65],
 arena:[20.8,4.55], market:[28.8,3.22], ferry:[17.5,3.74], boathouse:[14,3.52],
 chapel:[6.46,2.69], pavilion:[16.2,4.04], orchard:[8,3.01]
}
function terrace(b){
 const [w,d]=aprons[b.id]||(
   b.ceiling>4?[Math.min(10.7,b.w*.56),3.15]:
   b.kind==='house'?[5,2.13]:tracks.has(b.id)?[4.6,2.09]:
   b.kind==='shop'||b.kind==='cafe'||b.kind==='pub'||b.kind==='bakery'||b.kind==='bike'?
   [Math.min(16,b.w-.27),2.74]:[6.44,2.44])
 return {half:w*.5,d}
}
export function landingGap(b,x,z){
 const u=x-b.x,v=z-b.z
 const side=Math.abs(b.cs*u-b.sn*v)-b.landing.half
 const depth=b.sn*u+b.cs*v-b.d*.5
 const nose=depth-b.landing.d
 return Math.max(side,nose,-depth-.89,(side+nose+.44)*.707)
}
export function onLanding(b,x,z){return b.landing&&landingGap(b,x,z)<=0}

