import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss} from './studio.js'
import {hands as S,move,object,wall,bookcase,couch,cafe,lounge,loungePair,staff,arcade,reading} from './fixtures.js'
const {PI}=Math
export const canoes=(l,x,z,r,n=2,k=1)=>object(l,'portage',x,z,r,4.22*k,1.266,.687*n+.236,{n,k})
export const rings=(l,x,z,r,y=1.916)=>l.put('lifesaver',x,z,r,{y})
export const paddles=(l,x,z,r,n=7,k='paddle')=>object(l,'paddleRack',x,z,r,n*.371+.259,.514,1.837,{n},k?{kind:k,y:1.133}:null)
export const coats=(l,x,z,r,n=4,kind)=>object(l,'rescueRail',x,z,r,n*.644+.161,.623,1.765,{n},kind?{kind,y:1.296}:null)
export const boatsign=(l,x,z,r,n=3)=>object(l,'cordage',x,z,r,n*1.127,.566,2.213,{n,w:n*1.127})
const kits=(l,x,z,r,n=6,c=sea)=>object(l,'lockers',x,z,r,n*.554,.524,2.015,{n,c})
const tubs=(l,x,z,r,c,n=2)=>object(l,'bath',x,z,r,n*1.573,1.591,2.516,{c,n})
const radio=(l,x,z,r)=>object(l,'tableSet',x,z,r,3.34,.859,1.116,{},{kind:'radio',v:.228,y:1.267})
export const knot=(l,x,z,r)=>object(l,'knots',x,z,r,2.511,.857,1.143,{},{kind:'knots',v:0,y:1.212,gap:1.384})
const rods=(l,x,z,r,n=6,want=false)=>object(l,'rodRack',x,z,r,n*.42+.208,.509,1.483,{n},want?{kind:'fishgear',y:1.42}:null)
function ferry(l){
 const {put,lamp,glow,rug,block,sit,resident,mark}=l
 // The clock remains visible from either approach. West tickets, broad
 // north-south apron to the boat, galvanized seats beside the windows.
 object(l,'cardDesk',-5.483,-.927,0,5.312,.814,1.276,{w:5.293,c:navy})
 put('departures',-5.507,-1.424)
 mark('timetable',-5.506,-1.368,0,1.951,2.193)
 staff(l,-4.347,-1.977,0,'ticket office','Mara Hill','The last time the lake was this flat the captain called in seasick.')
 put('pinboard',-9.293,-2.833,E,{w:3.097,h:1.216})
 rings(l,-9.327,2.224,E)
 wall(l,-4.881,-5.355,0,'shore',3.917,1.647)
 put('clock',-2.812,5.395,N,{r:.589,y:2.066})
 lamp(-5.696,1.129,2.459,5.044,'dome',{c:spruce})
 lamp(-5.732,-3.789,2.394,4.186,'small',{c:cream})
 glow(-5.343,-.815,2.195,2.882,1.574)
 for(const i of [-1,0,1]){
   const x=4.883,z=2.876*i
   object(l,'pierSeat',x,z,0,3.903,.492,1.031,{n:6})
   if(i<0)sit('read',x-.976,z,N,'commuter')
   if(i===0)sit('phone',x+.325,z,N,'sailing club')
   if(i===1)l.bench(x-.976,z)
   lamp(x,z,2.489,4.364,'dome',{c:navy})
   wall(l,9.286,z,W,i<0?'lake':i>0?'night':'grand',2.154,1.178)
 }
 resident('carry',8.106,.763,E,'commuter')
 rug(-5.338,.422,4.813,1.251,0,'tile',{c:tile,edge:navy})
 rug(.028,.006,3.053,9.348,0,'field',{c:sea,edge:cream})
 l.plant(-8.258,4.209,0,1.556)
}
function boat(l){
 const {put,rug,plant,lamp,resident}=l
 canoes(l,-6.072,-4.518,0,3)
 paddles(l,-5.224,-.743,0,8)
 staff(l,-3.031,-1.652,0,'boat loans','Gabe','Portage the canoe. Do not canoe the portage.')
 coats(l,5.586,-3.891,0,6)
 boatsign(l,9.408,.337,W,4)
 canoes(l,5.677,.289,0,2)
 rings(l,-9.841,.135,E)
 rings(l,4.369,5.348,N)
 wall(l,-5.654,5.384,N,'shore',3.795,1.492)
 wall(l,5.295,-5.299,0,'brand',3.414,1.456,2.348)
 put('pinboard',9.829,-3.873,W,{w:2.201,h:1.326})
 object(l,'table',-5.38,3.225,N,3.645,.854,.821,{w:3.677,d:.878,c:oak,read:true,chairs:[[-.804,.9,N],[.806,.9,N]]})
 l.block(-4.577,2.333,.464,.487,0,.711)
 l.block(-6.179,2.333,.464,.487,0,.711)
 l.sit('read',-6.179,2.333,N,'rowing club')
 rug(-5.227,-.048,3.992,.849,0,'field',{c:navy,edge:brass})
 for(const x of S){
   lamp(5.574*x,-1.742,2.495,5.177,'dome',{c:ink})
   lamp(5.747*x,2.813,2.489,4.437,'dome',{c:copper})
 }
 resident('carry',6.617,3.296,E,'crew')
}
function field(l){
 const {put,plant,lamp,rug,resident}=l
 canoes(l,-8.931,-5.656,E,2)
 canoes(l,-5.823,-5.606,E,3)
 canoes(l,-2.77,-5.549,E,1)
 paddles(l,-5.507,-.776,0,9)
 boatsign(l,-11.888,-.796,E,3)
 coats(l,-10.766,4.185,E,5)
 object(l,'cardDesk',3.935,-3.499,0,4.927,.778,1.316,{w:4.976,c:spruce})
 bookcase(l,3.972,-8.073,0,3.518,2.643,5)
 put('pinboard',8.443,-8.261,0,{w:3.286,h:1.533})
 staff(l,4.964,-4.521,0,'outreach office','Joan','The trick is to choose a paddle that is shorter than the journey.')
 resident('read',-6.847,-2.053,N,'water safety')
 loungePair(l,8.813,3.427,E,3.876,spruce,'talk','sip','field class')
 reading(l,-5.162,5.678,N,3.386,pine,null)
 wall(l,-5.484,8.274,N,'shore',3.987,1.756)
 wall(l,11.893,-3.524,W,'brand',3.293,1.688)
 rings(l,.911,-8.169,0)
 rings(l,-8.281,8.234,N)
 for(const x of [-6.86,4.211])for(const z of [-4.909,-.883,4.821])lamp(x,z,2.562,5.387,'dome',{c:spruce})
 rug(-5.507,.246,4.144,1.362,0,'field',{c:sea})
 rug(3.943,-2.348,5.331,1.336,0,'tile',{c:tile,edge:port})
 plant(11.644,-7.332,0,2.073)
 plant(2.848,6.727,0,1.846)
}
function beach(l){
 const {put,rug,lamp,plant}=l
 tubs(l,-3.623,-4.417,0,port)
 tubs(l,.171,-4.419,0,sea)
 coats(l,-3.157,-.942,0,4,'swim')
 kits(l,5.417,-1.906,W,7,port)
 staff(l,-2.275,-1.968,0,'swim coach','Noah','The toes get used to it first. Eventually the knees follow.')
 object(l,'pierSeat',3.813,2.481,W,2.609,.512,1.044,{n:4})
 l.sit('talk',3.769,2.172,E,'swimmer')
 rings(l,5.768,2.594,W)
 rings(l,-5.826,2.193,E)
 wall(l,3.624,-5.353,0,'brand',2.951,1.32)
 put('pinboard',-3.576,5.256,N,{w:2.731,h:1.054})
 lamp(-2.881,-.827,2.574,4.927,'dome',{c:navy})
 lamp(3.393,-1.026,2.433,4.941,'dome',{c:clay})
 rug(.076,.124,3.867,9.391,0,'tile',{c:tile,edge:sea})
 plant(-4.998,4.509,0,1.827)
}
function unionBath(l){
 const {put,rug,lamp,plant}=l
 for(const k of S){
   tubs(l,k*4.915,-5.846,0,k>0?sea:navy,4)
   kits(l,k*8.589,.783,k>0?W:E,9,k>0?port:sea)
   object(l,'pierSeat',k*5.957,.533,k>0?W:E,3.184,.508,1.065,{n:5})
   lamp(k*5.586,.449,2.431,4.973,'dome',{c:navy})
   lamp(k*4.711,-3.395,2.492,4.997,'small',{c:navy})
   rings(l,k*3.541,6.774,N)
 }
 coats(l,.021,-2.121,0,5,'swim')
 staff(l,.79,-3.278,0,'swim club','Alana','One loan towel each. One is plenty, unless you’re a golden retriever.')
 l.sit('phone',5.917,.544,E,'swimmer')
 l.sit('talk',-5.912,1.187,W,'swimmer')
 wall(l,.002,-6.781,0,'brand',2.664,1.227)
 rug(-.007,1.449,4.198,9.217,0,'tile',{c:tile,edge:navy})
 lamp(-.145,.079,2.473,4.517,'dome',{c:port})
 plant(-7.594,5.921,0,1.938)
 plant(7.481,6.212,0,2.107)
}
function rescue(l){
 const {put,lamp,rug,plant}=l
 radio(l,-2.66,-1.849,0)
 coats(l,4.741,-2.849,W,5)
 boatsign(l,6.588,2.786,W,3)
 object(l,'pierSeat',3.418,3.449,N,2.642,.505,1.067,{n:4})
 l.sit('phone',3.744,3.392,0,'safety team')
 kits(l,-6.551,-1.994,E,6,navy)
 staff(l,-1.967,-2.977,0,'radio operator','Dev','Every boat gets a call sign. Every duck gets a number.')
 put('clock',-5.472,-5.339,0,{r:.427,y:2.57})
 put('pinboard',-2.114,-5.249,0,{w:4.477,h:1.768})
 rings(l,-6.889,2.766,E)
 rings(l,.917,-5.329,0)
 wall(l,-3.863,5.263,N,'brand',3.244,1.44)
 lamp(-2.755,-1.531,2.493,5.115,'dome',{c:navy})
 lamp(3.397,1.449,2.489,4.673,'dome',{c:port})
 rug(-2.684,-.858,3.694,1.287,0,'field',{c:port,edge:cream})
 plant(-5.738,4.447,0,1.617)
}
function keeper(l){
 const {put,lamp,plant,rug}=l
 radio(l,2.517,-2.171,0)
 bookcase(l,3.627,-5.099,0,3.183,2.611,5,oak)
 bookcase(l,-3.591,-5.079,0,3.883,2.413,5,walnut)
 object(l,'globe',-3.823,-1.961,0,1.413,1.415,2.086,{r:.641,y:1.394})
 staff(l,1.607,-3.371,0,'keeper','Maggie','I write a letter to the weather office every time they get it right.')
 rings(l,-6.804,.282,E)
 put('clock',6.812,-1.653,W,{r:.527,y:2.181})
 lounge(l,-4.938,2.807,E,2.948,port,'read','meteorology',{side:sea})
 wall(l,-3.789,5.308,N,'shore',2.714,1.217)
 wall(l,3.648,5.263,N,'brand',3.421,1.341)
 for(const k of S)lamp(k*3.289,-2.093,2.584,4.398,'dome',{c:copper})
 rug(2.517,-1.148,3.689,1.316,0,'woven',{c:navy,edge:honey})
 plant(5.981,3.841,0,2.039)
}
function northLight(l){
 const {put,lamp,rug,plant,glow}=l
 object(l,'fresnel',-.349,-1.708,0,2.418,2.475,2.714,{},{kind:'light',v:.994,y:1.693,gap:2.165})
 glow(-.343,-1.701,1.608,4.469,1.692)
 boatsign(l,-5.108,-2.475,E,3)
 rings(l,-5.342,1.179,E)
 wall(l,.194,-5.347,0,'brand',3.068,1.377,2.14)
 wall(l,5.28,-2.369,W,'shore',2.29,1.389)
 put('clock',5.273,2.362,W,{r:.447,y:2.221})
 object(l,'desk',3.568,2.31,W,2.651,1.044,.816,{w:2.701,d:1.09,c:oak,chairs:[[0,.928,N]]})
 l.block(2.638,2.313,.448,.483,W,.688)
 l.sit('read',2.657,2.308,W,'coast watcher')
 rug(-.122,3.626,2.414,2.809,0,'field',{c:navy,edge:honey})
 lamp(3.474,2.37,2.349,3.728,'dome',{c:port})
 l.resident('think',-3.301,.019,W,'lighthouse volunteer',{staff:true,dialogue:'First lit in 1878. We’ve been taking turns ever since.'})
}
function knotClub(l){
 const {put,lamp,rug,plant}=l
 knot(l,1.619,-2.899,0)
 for(const k of S){
   boatsign(l,k*4.48,-6.602,0,5)
   lamp(k*4.731,-3.679,2.57,4.918,'dome',{c:copper})
 }
 lamp(1.66,-1.074,2.423,4.09,'dome',{c:port})
 staff(l,1.138,-4.093,0,'club instructor','Ryan','A knot you can untie is a very good knot.')
 paddles(l,-8.321,-2.287,E,6,null)
 loungePair(l,-5.966,3.496,0,3.498,sea,'read','talk','knot club')
 wall(l,8.947,3.257,W,'brand',3.879,1.918)
 rings(l,9.311,-2.441,W)
 put('pinboard',-9.263,4.472,E,{w:2.692,h:1.384})
 reading(l,5.144,3.954,N,3.69,pine,null)
 rug(1.619,-1.676,3.92,1.706,0,'woven',{c:port,edge:brass})
 plant(8.121,5.712,0,2.333)
}
function climb(l){
 const {put,plant,lamp,rug}=l
 knot(l,-2.251,-1.317,0)
 boatsign(l,-1.994,-4.559,0,5)
 for(const k of S)kits(l,k*5.543,-1.177,k>0?W:E,5,k>0?pine:sea)
 staff(l,-1.686,-2.487,0,'climbing club','Ari','Take your time. There’s no prize for getting tangled fastest.')
 rings(l,4.249,-4.833,0)
 wall(l,5.802,2.797,W,'brand')
 lounge(l,3.429,2.121,W,2.493,navy,'read','climber',{side:sea})
 lamp(-2.576,-.976,2.361,4.067,'dome',{c:copper})
 rug(-2.267,-.163,3.092,1.233,0,'field',{c:sea,edge:brass})
 plant(-4.634,3.938,0,1.698)
}
function ropes(l){
 const {put,rug,plant,lamp}=l
 knot(l,2.144,-1.502,W)
 boatsign(l,7.549,-1.146,W,6)
 boatsign(l,-6.979,-1.452,E,4)
 staff(l,3.294,-1.99,W,'timber club','Singh','I took a knot class five years ago. Still tied up.')
 for(const x of [-3.644,3.414])lamp(x,-1.284,2.584,4.38,'dome',{c:port})
 put('pinboard',-.675,-5.269,0,{w:3.867,h:1.388})
 lounge(l,-4.398,2.816,N,3.29,spruce,'sip','outdoors club',{note:true})
 wall(l,4.272,5.316,N,'brand',3.574,1.511)
 rug(.937,-1.511,3.048,1.297,W,'woven',{c:navy,edge:brass})
 plant(6.841,4.254,0,1.939)
}
function pier(l){
 const {put,lamp,rug,plant}=l
 rods(l,-3.518,-1.799,0,7,true)
 rods(l,-8.746,-1.668,E)
 rods(l,6.726,-4.714,0)
 boatsign(l,-4.972,-5.572,0)
 paddles(l,9.321,.364,W,7,null)
 object(l,'scale',3.814,-.668,0,3.088,.873,1.144,{})
 staff(l,-2.985,-2.817,0,'angling club','Len','Ask for a quiet rod. The others have stories.')
 l.resident('talk',5.064,-1.848,N,'naturalist')
 rings(l,-9.769,3.619,E)
 wall(l,.352,-5.826,0,'brand',3.441,1.537)
 put('pinboard',4.181,5.658,N,{w:3.219,h:1.413})
 lounge(l,-5.225,3.432,N,3.457,sea,'read','angling club',{note:true})
 for(const k of S)lamp(k*3.912,-.767,2.545,4.978,'dome',{c:copper})
 rug(-3.588,-.598,3.673,1.423,0,'field',{c:sea,edge:navy})
 plant(8.662,4.758,0,1.712)
}
export const marinePlans={ferry,boathouse:boat,field,lifeguard:beach,hut:unionBath,rescue,lightkeeper:keeper,lighthouse:northLight,rope:knotClub,climber:climb,ropes,pier}
