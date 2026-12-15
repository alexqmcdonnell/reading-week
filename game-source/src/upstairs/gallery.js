// Three old buildings used to be one room deep. Keep the original activity
// ids, number of entrances, and hour of day. New names only refer to people,
// objects and arrangements which did not exist before the upper floor.
import {planRoom,E,N,W} from '../rooms/objects.js'
import {object,reading,lounge,couch,bookcase} from '../rooms/fixtures.js'
import {oak,pine,ink,port,spruce,sea,cream,paper,brass,navy} from '../rooms/studio.js'
const sides=[-1,1]
const names={
 bell:'The Carillon Rooms',
 archives:'The Map Room',
 stage:'The Fly Gallery'
}
export function adaptAtrium(plan){
 const {b}=plan
 if(!b.loft)return
 // Rehang the centre chandelier to the upper truss. Former lamps which
 // lit this portion of the ceiling are taken down along with their beam.
 const inside=(x,z)=>b.loft.wells.some(([l,r,t,u])=>x>l-.287&&x<r+.287&&z>t-.287&&z<u+.287)
 for(let j=plan.prop.length-1;j>=0;j--){
   const {kind,x,z}=plan.prop[j]
   if((kind==='lamp'||kind==='crossBeam')&&inside(x,z))plan.prop.splice(j,1)
 }
 for(let j=plan.lights.length-1;j>=0;j--){
   const o=plan.lights[j]
   if(o.h>=2.95&&inside(o.x,o.z))plan.lights.splice(j,1)
 }
 if(b.id==='stage'){
   // The two students in row three used to share the same narrow elbow
   // space. An empty seat makes room for the reel cases between them.
   for(const n of plan.slots)if(n.pose==='think'&&n.seat){
     const [x,z]=plan.g.world.local(b,n.x,n.z)
     Object.assign(n,plan.at(x+Math.sign(x)*.787,z))
   }
 }
 if(b.id==='bell'){
   const guest=plan.slots.find(n=>n.role==='alumnus'&&!n.seat)
   if(guest)Object.assign(guest,plan.at(-2.674,4.36,N-.65))
   plan.glow(0,3,3.4,6,1.23)
   plan.glow(0,-3.38,3.4,5.8,1.12)
 }
 for(const stair of b.loft.stairs){
   for(const k of sides)plan.glow(stair.x+k*stair.w*.5,stair.v,1.36,2.32,1.22)
   plan.put('flightDecoration',stair.x,stair.z,0,{stair})
 }
}
function host(l,x,z,r,name,role,pose,dialogue,banter,seat=false){
 return l.resident(pose,x,z,r,role,{name,staff:true,dialogue,banter,seat})
}
function collar(l,x,z,n,spacing,c,poster){
 const h=l.b.ceiling
 for(let i=0;i<=n;i++){
   const Z=z+i*spacing
   l.put('trussPost',x,Z,0,{h,c})
   l.block(x,Z,.46,.46,0,h)
   if(i<n){
     const mid=Z+spacing/2
     l.put('pierArch',x,mid,E,{h,c,w:spacing})
     if(poster&&i%2===1)l.put('flag',x,mid,x>0?W:E,{y:h-.884,h:h-4.19,w:1.46,c,id:poster})
   }
 }
}
function landing(l,poster){
 const {b,put,lamp,glow}=l
 const hall=b.id==='bell',library=b.id==='archives'
 for(const stair of b.loft.stairs){
   const {x,w,z}=stair
   lamp(x,z-1.407,hall?3.31:2.72,4.1,'dome',{c:hall?port:library?spruce:brass})
   glow(x,z+1.42,1.26,4.8,1.25)
 }
 for(const k of sides){
   const x=k*(b.w*.5-.842)
   const r=k<0?E:W
   for(const v of [-1,0,1])put('clerestory',x,v*(b.d*.5-2.368),r,{c:hall?port:library?spruce:ink})
 }
 if(hall||library)put('flag',.01,-b.d*.5+.763,0,{id:poster,w:2.95,y:b.ceiling-.591,h:3.02,c:hall?port:spruce})
}
// Carillon tuning, the half-built drum and a clockmaker's reading group.
// A tall brass scale in one studio faces the outdoor chickadee bells.
function carillon(l){
 const {put,block,mark,plant,rug,glow,lamp}=l
 landing(l,'gear')
 for(const k of sides){
   collar(l,8.173*k,-10.318,4,5.128,k>0?spruce:port,k>0?'tunes':'grand')
   rug(k*11.204,.01,3.142,21.82,0,'field',{c:k>0?sea:port,edge:brass})
   for(const z of [-7.35,1.26,8.716])lamp(k*11.152,z,3.482,5.788,'dome',{c:brass})
   for(const z of [-5.946,5.962])plant(k*18.69,z,0,2.847)
   for(const z of [-10.81,10.81])plant(k*6.95,z,0,1.922)
 }
 // The countershaft of the tower faces the landing. Walk around the casing.
 put('clockWall',0,5.081,N)
 glow(0,4.163,3.731,5.278,1.382)
 put('greatBell',0,0)
 glow(0,0,2.973,7.188,1.75)
 rug(0,-9.18,13.68,3.92,0,'field',{c:port,edge:brass})
 for(const k of sides)put('treads',k*4.682,-7.772,0,{n:4})
 plant(-3.224,4.481,0,1.26)
 plant(3.224,4.481,0,1.283)
 // Open workshop. The bench faces the windows above the quad.
 object(l,'benchChimes',14.272,8.664,N,4.682,1.23,1.312,{},
  {kind:'carillon',label:'Tune the bells',icon:'bell',skill:'music',gap:1.661,y:1.152})
 rug(14.272,7.793,6.142,4.823,0,'woven',{c:port,edge:brass})
 put('hangingChimes',14.272,10.847,N)
 glow(14.272,8.546,1.793,4.042,1.67)
 glow(14.272,9.76,3.46,4.962,1.06)
 host(l,16.417,9.843,N-.7,'Nora Snow','acoustics engineer','think',
  'Ring back to those brass birds.',
  ['Hear that?','Echo’s got two midterms.'])
 host(l,17.702,8.597,1.93,'Dylan McKay','carillonneur','point',
  'Two weights make a note.')
 object(l,'tuning',18.943,1.680,W,4.328,1.423,.939,{})
 lamp(17.952,1.741,2.754,4.32,'dome',{c:spruce})
 // Musical manuscripts and tools occupy separate aisles.
 reading(l,14.836,-2.366,N,3.337,oak,null)
 host(l,15.799,-3.344,N,'Ira Seth','score copyist','read',
  'Tiny cabins for the quiet.',null,true)
 object(l,'chimeDrum',15.328,-8.775,0,4.234,2.572,2.912,{})
 glow(15.267,-7.188,2.71,5.17,1.72)
 lamp(14.932,-8.787,4.387,5.992,'tiered')
 host(l,13.331,-6.502,.4,'Thomas Bird','mechanical design','think',
  'One missing peg. Nice lie-in.')
 put('dryingLine',17.668,-11.464,0,{h:3.06,w:4.89,n:5})
 // A clock restoration club meets in the other wing. Brass inlay on
 // the shared work table matches the dial in the lobby below.
 object(l,'clockWorks',-15.153,-4.129,E,4.086,1.774,.971,{})
 lamp(-15.17,-4.19,2.823,5.785,'tiered')
 rug(-15.155,-4.189,4.882,6.823,0,'woven',{c:sea,edge:cream})
 host(l,-16.677,-4.612,W,'Audrey Wabie','clock restorer','think',
  'The harbour runs a minute slow.',
  ['Late again?','Right twice a day, bud.'])
 host(l,-13.692,-6.509,E-.6,'Farah Karim','clock restorer','talk',
  'Forty-seven clocks. Missed lunch.')
 for(const x of [-17.38,-13.492]){
   object(l,'wallClock',x,-10.626,0,2.717,.846,3.445,{c:x<-15?spruce:port})
   glow(x,-9.478,2.316,3.86,1.316)
 }
 object(l,'lastFerry',-15.432,-9.291,0,6.018,1.007,1.578,{},
  {kind:'lastFerry',label:'Hold the boat',skill:'social',icon:'bell',u:.61,y:1.67,gap:1.446})
 glow(-15.51,-8.832,1.509,4.416,1.153)
 object(l,'tuning',-19.134,.221,E,4.671,1.394,.918,{})
 put('bunting',-15.23,1.981,0,{w:10.64,n:19,y:3.813,fall:.838})
 lounge(l,-16.447,4.297,0,4.364,port,null,'clock club',{side:navy,note:true})
 host(l,-17.103,3.653,N,'Jacques Tremblay','clock club','sip',
  'Double-double, double time.',null,true)
 couch(l,-16.447,7.037,N,4.364,spruce,'player')
 bookcase(l,-10.322,9.367,W,3.278,2.281,3)
 reading(l,-14.382,10.648,N,3.517,pine,null)
 plant(-19.352,10.214,0,2.848)
}
// Wren's globe downstairs leads to a model of the entire island upstairs.
// The globe, map table and weather vanes are made by three different clubs.
function mapRoom(l){
 const {put,block,plant,glow,rug,lamp}=l
 landing(l,'atlas')
 put('compass',-.28,-1.43)
 glow(-.296,-1.568,3.414,5.79,1.467)
 for(const k of sides){
   collar(l,k*6.821,-8.611,3,5.651,spruce)
   for(const z of [-7.815,7.811])plant(k*15.972,z,0,2.674)
   lamp(k*11.715,1.778,4.163,6.774,'tiered')
 }
 rug(.01,6.446,10.719,3.492,0,'field',{c:sea,edge:brass})
 lounge(l,-2.873,8.945,N,3.288,port,null,null,{side:navy,note:true})
 host(l,-3.977,9.594,0,'Philip Roy','survey crew','sip',
  'See that pond? Coffee spill.',null,true)
 lounge(l,2.84,8.93,N,3.144,spruce,'player',null,{side:port})
 put('paperBouquet',.032,10.608,N)
 put('dryingLine',-.236,9.442,N,{h:3.249,w:6.224,n:7})
 object(l,'islandModel',-10.874,-1.793,E,5.032,5.032,.935,{},
  {kind:'atlas',label:'Fly the mail',skill:'hike',icon:'map',y:1.091,gap:3.438})
 rug(-10.936,-1.75,7.776,7.883,0,'woven',{c:navy,edge:brass})
 glow(-10.894,-1.812,2.137,5.321,1.66)
 put('routes',-10.874,-1.793,E)
 put('blocks',-10.874,-1.793,E)
 put('paperFlight',-10.874,-1.793,E)
 host(l,-13.998,-2.356,W,'Avery Pine','cartography society','point',
  'We borrowed a bigger table.',
  ['Which way’s north?','Kettle end.'])
 host(l,-12.734,-5.361,N,'Mira Pelletier','cartography society','read',
  'One plane. Seven letters.')
 put('flag',-15.82,2.603,E,{id:'shore',y:4.844,w:1.936,h:2.305,c:navy})
 for(const z of [-6.884,-1.979,3.447])bookcase(l,-16.141,z,E,3.072,2.482,4)
 const work=object(l,'draught',-11.581,6.618,N,3.642,1.738,.956,{},
  {kind:'draught',label:'Draw a map',icon:'map',skill:'art',gap:1.971,y:.959})
 work.paper={width:2.6,depth:1.34,pitch:-Math.PI/2,yaw:-work.yaw}
 lamp(-13.409,6.762,3.216,4.219,'dome',{c:port})
 host(l,-9.117,6.039,1.261,'Félix Noël','survey crew','think',
  'Forgot the squirrels. They wrote in.')
 // A series of curved trajectories runs through the drafting room.
 object(l,'globe',11.586,-2.078,0,3.018,3.018,3.111,{y:1.828,r:1.256})
 put('rose',11.632,-9.816,0,{r:1.754})
 block(11.632,-9.816,3.52,.208,0,4.216)
 glow(11.51,-8.644,2.148,4.117,1.482)
 for(const x of [9.379,14.319]){
   reading(l,x,6.376,0,3.376,oak,null)
   object(l,'drawBoard',x,-6.312,0,3.316,1.341,1.526,{})
   lamp(x,-6.317,3.465,4.885,'dome',{c:spruce})
 }
 rug(11.754,6.014,9.542,4.097,0,'field',{c:port,edge:cream})
 put('dryingLine',12.303,9.651,N,{h:3.374,w:8.394,n:9})
 host(l,8.401,7.354,0,'Sae Kim','paper engineering','read',
  'Pick a place. The map flies.',null,true)
 host(l,14.141,-4.856,0,'Jacob Snow','cartography society','point',
  'Surveyed by canoe. Bit wobbly.')
 plant(9.217,-8.744,0,2.074)
}
// A balcony audience, hand-painted flats and a working shadow lantern.
function flyGallery(l){
 const {put,block,plant,glow,rug,lamp}=l
 landing(l,'play')
 rug(1.041,4.077,17.117,3.921,0,'field',{c:port,edge:brass})
 for(const k of sides){
   put('seats',k*3.936,3.616,N,{n:7,c:k>0?port:navy})
   block(k*3.936,3.616,5.558,.614,N,1.143)
   const x=k*1.575
   l.mark('seat',x,3.616,N,1.112,.667,{seat:{...l.at(x,3.616,0),height:.462},viewPitch:-.459})
   put('flag',k*6.182,1.097,0,{y:3.028,h:1.312,w:1.128,c:port,id:'ticket'})
   lamp(x,3.467,2.533,3.707,'dome',{c:brass})
   plant(k*14.976,8.882,0,1.817)
 }
 host(l,-5.508,3.616,0,'Jules Martin','usher','think',
  'Stars arrive early up here.',null,true)
 host(l,5.507,3.616,0,'Paloma Li','lighting crew','talk',
  'Shh. I’m on moon duty.',null,true)
 put('bunting',0,7.215,0,{w:17.365,n:29,y:3.052,fall:.558})
 put('dryingLine',-3.853,9.481,N,{w:6.45,n:7,h:2.547})
 object(l,'rack',-10.944,8.97,N,4.14,.629,1.78,{n:5,w:4.169})
 lounge(l,-13.61,6.284,0,2.622,navy,null,null,{side:port})
 host(l,-14.071,5.637,N,'Beth Ellis','costume crew','sip',
  'The gull wants top billing. Again.',null,true)
 object(l,'footLights',0,9.546,N,3.427,.49,.813,{})
 for(const k of sides)put('poster',k*3.975,9.853,N,{id:k>0?'night':'play',w:3.811,h:1.845,y:1.873})
 object(l,'shadowSet',12.269,-5.625,0,5.411,1.132,2.835,{},
  {kind:'shadowPlay',label:'Work the lantern',skill:'art',icon:'stars',gap:1.81,y:1.373})
 glow(12.29,-4.813,2.086,5.227,1.743)
 rug(12.278,-4.924,6.181,5.317,0,'woven',{c:navy,edge:brass})
 host(l,15.461,-4.013,E-.234,'Jean Beaumont','shadow puppeteer','talk',
  'A shadow needs two hands.',
  ['Is that a loon?','It’s a moose if you turn it sideways.'])
 host(l,14.347,-2.473,0,'Bethany Reed','stagehand','think',
  'Seven encores. One missing chip.')
 put('birds',12.576,1.17,0,{h:3.026,k:.642})
 object(l,'paintbench',12.451,3.863,0,4.375,.942,.897,{w:4.369})
 lamp(12.438,3.827,2.614,4.176,'dome',{c:port})
 put('dryingLine',12.515,5.937,0,{w:6.028,n:8,h:2.813})
 for(const x of [9.483,12.327,15.136])object(l,'easel',x,8.781,N,1.903,.537,2.073,{w:1.68,id:x<11?'night':x<14?'loon':'shore'})
 object(l,'rack',-14.688,-.547,E,3.696,.661,1.762,{n:4,w:3.721,start:3})
 couch(l,-13.782,-8.713,0,2.972,spruce,'player')
 put('pinboard',-10.488,-9.835,0,{w:3.145,h:1.74})
 put('dryingLine',0,-9.864,0,{w:10.483,n:11,h:2.774})
 for(const k of sides)lamp(k*7.904,-8.795,2.604,3.048,'small',{c:brass})
}
const galleries={bell:carillon,archives:mapRoom,stage:flyGallery}
export function furnished(g,b){
 const room={...b,name:names[b.id],y:b.loft.y,ceiling:b.loft.height,upstairs:true}
 const plan=planRoom(g,room)
 galleries[b.id](plan)
 for(const m of plan.slots){m.id='upstairs-'+m.id;m.upstairs=true}
 for(const s of plan.spots){s.id='upstairs-'+s.id;s.upstairs=true}
 plan.finish()
 b.stations.push(...plan.spots)
 return plan
}
