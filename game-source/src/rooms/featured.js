import {depot} from '../cooperative/desk.js'
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss} from './studio.js'
export const sides=[-1,1]
export function mugs(l){
 const {put,mark,block,resident,sit,rug,lamp,plant,bench}=l
 // Standing in the front arcade, see the gilt pressure dials along the
 // left wall and the counter tenders framed by two shelves of house mugs.
 put('coffee',-2.51,-1.88,0,{w:3.82})
 put('pastry',.262,-1.88,0,{w:1.734})
 block(-1.641,-1.88,5.576,.882,0,1.07)
 mark('coffee',-1.99,-1.744,0,1.38,1.42)
 mark('tart',.191,-1.58,0,1.16,1.175)
 mark('barista',-3.88,-2.14,N,.991,1.28)
 put('kitchen',-2.912,-5.168,0,{w:5.218,c:spruce})
 block(-2.912,-5.168,5.218,.715)
 put('shelf',.91,-5.244,0,{w:2.007,h:2.553,ware:'pots'})
 block(.91,-5.244,2.007,.469,0,2.49)
 put('flag',1.878,-5.109,0,{y:3.067,id:'loon'})
 for(const [x,id] of [[-3.618,'menu'],[-1.851,'mugs'],[-.104,'cafe']]){
   put('poster',x,-3.359,0,{w:1.576,h:.731,y:2.71,id,frame:walnut,glow:.19,hanging:true})
 }
 for(const x of [-4.791,-.514])put('fern',x,-4.117,0,{h:1.131,pot:clay})
 for(let i=0;i<3;i++)lamp(-3.89+i*1.868,-1.539,2.287,3.472,'dome',{c:i%2?port:copper})
 for(let i=0;i<2;i++)lamp(-3.984+i*3.417,-4.518,2.734,3.9,'small',{c:cream})
 rug(-1.62,-.734,5.307,1.033,0,'tile',{c:tile,edge:spruce})
 resident('talk',-3.075,-2.903,N,'barista',{name:'Mika Lam',staff:true,dialogue:'Espresso, or do you have plans for a nap?'})
 // Bench seats, leaves catching the side light and half-finished notes.
 for(const x of [-4.37,4.38]){
   const side=Math.sign(x),r=side>0?W:E
   const z=2.346
   put('couch',x+side*.943,z,r,{w:3.593,c:port,pillow:honey})
   block(x+side*.943,z,3.527,.637,r,.974)
   for(const k of sides){
     const q=z+k*.891
     const chairs=[[0,.813,N]]
     put('table',x-side*.144,q,r,{w:1.173,d:.779,cafe:true,note:k===side,chairs,c:pine,seat:spruce})
     block(x-side*.144,q,1.188,.748,r,.803)
     block(x-side*.937,q,.445,.443,0,.699)
     lamp(x,q,2.26,3.32,'dome',{c:spruce})
     if(k<0)bench(x-side*.937,q,r+N)
     else sit(x<0?'read':'sip',x+side*.84,q,r+N,x<0?'book club':'regular')
   }
   rug(x-side*.124,z,2.809,3.847,0,'woven',{c:side>0?sea:port,edge:cream})
   plant(x+side*.919,4.861,0,1.94)
 }
 // Do not close the walkway to the back wall.
 put('couch',4.029,-4.947,0,{w:2.9,c:spruce,pillow:port})
 block(4.029,-4.947,2.818,.755,0,1.039)
 put('table',4.03,-3.677,0,{w:1.88,d:.804,h:.502,cafe:true,note:true,c:oak})
 block(4.03,-3.677,1.837,.792,0,.605)
 lamp(4.03,-3.609,2.389,3.4,'dome',{c:port})
 sit('talk',3.43,-4.851,N,'film society')
 sit('phone',4.655,-4.851,N,'film society')
 put('pinboard',5.724,-2.415,W,{w:2.031,h:1.148})
 put('poster',5.755,-.73,W,{id:'shore',w:1.118,h:.747})
 plant(5.594,-.444,0,1.553)
 put('clock',-5.855,-2.875,E,{r:.424,y:2.411})
 put('poster',-5.884,.199,E,{w:1.646,h:.897,id:'week'})
 put('poster',-5.856,2.371,E,{w:1.981,h:.933,id:'loon'})
 put('poster',5.747,2.377,W,{w:2.061,h:.949,id:'bike'})
 plant(-5.408,-.978,0,1.541)
 rug(0,4.915,2.338,1.007,0,'field',{c:spruce,edge:brass})
}
export function jubilee(l){
 const {put,mark,block,lamp,rug,plant,resident,sit,bench,glow}=l
 put('gears',-3.56,8.15,E)
 block(-3.56,8.15,5.221,1.344,E,3.825)
 mark('gears',-3.16,8.15,E,1.88,1.879)
 put('lift',2.65,8.15,W)
 for(const sign of sides){
   put('indicator',2.65,8.15+sign*1.406,sign<0?N:0,{sign})
   glow(2.65,8.15+sign*1.78,2.036,2.289,.83)
 }
 for(const z of [-9.18,-3.124,3.22,9.27]){
   for(const side of sides){
     const sign=z<1?-1:1
     put('sconces',6.894*side,z+sign*.361,sign>0?0:N)
     glow(side*6.894,z+sign*.902,2.233,3.623,1.24)
   }
 }
 block(3.882,8.15,.204,2.697,0,3.705)
 for(const d of sides){
   block(2.65,8.15+1.303*d,2.639,.194,0,3.71)
   block(1.416,8.15+1.158*d,.238,.468,0,3.71)
 }
 block(1.416,8.15,.244,1.884,0,3.71,'furniture',2.64)
 mark('lift',1.31,8.15,W,.89,1.397,{label:'Tower lift'})
 for(const u of sides)glow(-2.734,8.15+u*1.176,3.253,2.167,1.47)
 glow(-1.728,8.15,2.364,4.39,1.36)
 glow(2.655,8.15,2.764,3.69,1.22)
 put('poster',3.997,8.174,E,{w:2.268,h:1.45,y:1.839,id:'grand',frame:brass})
 put('poster',-4.22,8.14,W,{w:3.392,h:1.798,y:2.09,id:'gear'})
 for(const side of sides){
   const facing=side<0?E:W
   for(const z of [-9.18,-3.124,3.22,9.27]){
     put('column',6.894*side,z,facing,{h:4.668})
     block(6.894*side,z,.782,.782,0,4.595)
     put('flag',side*6.393,z,facing,{id:z<0?'loon':'grand',y:4.08,w:.917,h:2.032,c:z<0?port:spruce})
     lamp(side*12.916,z,3.115,5.289,'tiered')
   }
   for(const [z,id] of [[-8.95,'week'],[-2.93,'grand'],[2.93,'loon'],[8.95,'fall']]){
     put('poster',20.314*side,z,facing,{w:3.395,h:1.966,id,y:2.334,frame:walnut})
   }
   for(const z of [-8.74,8.755]){
     put('couch',side*18.985,z,facing,{w:3.165,c:side===1?port:spruce,pillow:honey})
     block(side*18.985,z,3.1,.811,facing,1.07)
     put('table',side*17.501,z,facing,{w:1.993,d:.931,h:.484,read:true})
     block(side*17.501,z,1.969,.918,facing,.612)
     put('couch',side*16.03,z,facing+N,{w:3.077,c:side===1?spruce:port})
     block(side*16.03,z,3.019,.803,facing,1.013)
     rug(side*17.51,z,5.394,3.842,0,'woven',{c:side===1?navy:port})
     plant(side*19.55,z*.709,0,2.393)
     sit(z<0?'read':'talk',side*18.931,z,facing+N,'alumnus')
   }
   for(const x of [10.744,15.813]){
     put('poster',side*x,-12.357,0,{w:3.461,h:1.906,id:x<13?'gear':'shore',y:2.041})
     put('poster',side*x,12.358,N,{w:3.461,h:1.906,id:x<13?'loon':'week',y:2.108})
   }
   put('cardDesk',side*13.585,.008,facing,{w:4.516})
   put('register',side*13.585,.008,facing,{active:side<0})
   glow(side*13.53,.003,1.695,2.069,1.431)
   rug(side*7.667,.008,2.513,9.641,facing,'field',{c:spruce,edge:brass})
   block(side*13.585,.008,4.591,.796,facing,1.326)
   lamp(side*13.585,.008,2.938,4.899,'tiered')
   plant(side*14.106,2.969,0,2.427)
   plant(side*14.106,-2.935,0,2.777)
   put('globe',side*10.36,-6.227,0,{r:.732,y:1.491})
   block(side*10.36,-6.227,1.382,1.355,0,2.221)
 }
 for(const z of [-10.883,-5.873,4.723,10.173])lamp(0,z,3.273,5.09,'tiered')
 for(const z of [-9.18,-3.124,3.22])put('crossBeam',0,z)
 rug(0,-7.319,4.496,8.926,0,'woven',{c:port,edge:brass})
 rug(0,4.107,4.496,2.445,0,'woven',{c:port,edge:brass})
 put('dial',0,0)
 put('wheel',0,0)
 glow(0,0,3.287,5.65,1.482)
 rug(-.213,8.767,2.375,6.477,0,'field',{c:sea,edge:brass})
 mark('journal',-13.11,.105,E,1.24,1.346,{label:'Founders’ register'})
 resident('talk',-14.61,.157,W,'registrar',{staff:true,name:'Elliot Grant',dialogue:'The clock was bought a minute at a time. Students like to do that.'})
 resident('read',14.685,-.108,E,'archivist')
 resident('talk',-4.341,3.633,N,'alumnus')
}
export function wren(l){
 const {put,mark,block,lamp,rug,plant,resident,sit,bench}=l
 // Two-sided aisles on the west, a succession of light-filled window
 // tables on the east. Every section has an end-cap and a cross aisle.
 for(let i=0;i<3;i++){
   const z=-7.753+5.056*i
   for(let j=0;j<4;j++){
     const x=-14.365+j*2.886
     const settings={w:2.79,h:2.753,n:6}
     for(const side of sides)put('shelf',x,z+side*.218,side>0?0:N,settings)
     block(x,z,2.852,.934,0,2.794)
   }
   put('poster',-4.246,z,E,{id:i===2?'wren':'patch',w:.792,h:.404,y:2.011})
   put('flag',-5.82,z+.54,0,{id:i===2?'loon':'grand',w:.781,y:4.029,h:1.286,c:i===2?port:spruce})
   lamp(-9.61,z+1.936,3.275,6.803,'tiered')
 }
 put('cardDesk',-8.971,7.335,0,{w:6.429})
 block(-8.971,7.335,6.462,.812,0,1.301)
 mark('book',-8.798,7.691,0,1.31,1.369)
 put('poster',-9,5.801,0,{id:'wren',w:3.291,h:1.12,y:3.467,glow:.29,hanging:true})
 put('fern',-12.766,7.447,0,{h:1.577,flowers:true})
 put('fern',-5.184,7.352,0,{h:1.499,flowers:true})
 lamp(-9.03,7.475,2.682,5.843,'dome',{c:spruce})
 resident('talk',-8.884,6.321,N,'librarian',{staff:true,name:'Alma Roy',dialogue:'You can whisper as loudly as you like.'})
 resident('read',-5.31,1.114,N,'law student')
 resident('think',-11.611,-4.368,0,'student')
 for(const z of [-8.635,-2.74,2.581,8.348])lamp(0,z,3.333,6.593,'tiered')
 rug(0,-.041,4.941,19.925,0,'woven',{c:spruce,edge:brass})
 put('globe',4.346,6.458,0,{r:.834,y:1.574})
 block(4.346,6.458,1.636,1.639,0,2.453)
 mark('journal',4.346,6.458,0,1.921,1.523,{label:'Navigator’s globe'})
 for(let i=0;i<3;i++){
   for(let j=0;j<2;j++){
     const x=7.611+j*5.841,z=-6.807+i*5.714
     put('desk',x,z,0,{w:3.317,d:1.35,c:oak,chairs:[[-.887,1.044,N],[.887,1.044,N],[-.887,-1.044,0],[.887,-1.044,0]],seat:sea})
     block(x,z,3.271,1.316,0,.809)
     for(const m of sides)for(const q of sides)block(x+m*.887,z+q*1.044,.425,.476,0,.673)
     if(i===2&&j===0){
       mark('study',x-.857,z+.372,0,1.669,.86)
       bench(x+.887,z+1.044,0)
     }else if((i+j)%2===0)sit('read',x-.887,z+1.044,0,'student')
     lamp(x,z,3.014,4.637,'dome',{c:spruce})
     rug(x,z,4.465,3.927,0,'field',{c:i===1?sea:port})
   }
 }
 for(const x of [-15.872,-3.917,14.008])plant(x,8.621,0,2.275)
 put('poster',10.408,-10.336,0,{id:'read',w:3.417,h:1.693,y:2.301})
 put('pinboard',-13.871,10.298,N,{w:3.878,h:1.582})
 put('clock',11.859,10.311,N,{r:.789,y:2.404})
}
export function union(l){
 const {put,mark,block,lamp,rug,plant,resident,sit,bench}=l
 put('bunting',.168,-1.515,0,{w:13.964,n:34,y:3.171,fall:.262})
 put('rack',-5.566,.856,E,{w:4.891,n:6})
 block(-5.566,.856,4.929,.689,E,1.849)
 mark('outfit',-5.472,.56,E,1.162,1.341)
 put('rack',-5.041,-5.548,0,{w:4.913,n:6,start:1})
 block(-5.041,-5.548,4.912,.696,0,1.832)
 const host=depot(l)
 resident('hands',host.x,host.z,host.r,'volunteer',{staff:true,cargo:'union',dialogue:'First lesson in Commerce. A toque at each end.'})
 resident('phone',7.328,-1.959,E,'student')
 put('poster',-4.731,-6.934,0,{w:3.537,h:1.349,y:2.425,id:'union',glow:.245})
 put('pinboard',-8.471,2.228,E,{w:3.741,h:1.767})
 put('photoBooth',6.505,-4.55)
 block(6.505,-4.55,2.005,1.842,0,2.537)
 mark('portrait',6.505,-4.55,0,2.045,1.153,{
   camera:l.at(6.505,-3.487,0,1.177),
   seat:{...l.at(6.505,-4.55,N),height:.459}})
 l.glow(6.505,-4.419,1.931,2.017,1.56)
 put('pinball',3.778,-4.473)
 block(3.778,-4.473,1.117,1.61,0,1.201)
 mark('pinball',3.778,-4.473,0,1.767,.98)
 put('poster',3.427,-6.833,0,{w:2.991,h:1.231,id:'ice',y:2.409})
 put('cardDesk',-4.758,4.509,0,{w:3.811})
 block(-4.758,4.509,3.91,.811,0,1.281)
 mark('journal',-4.394,4.879,0,.961,1.36,{label:'Club register'})
 resident('talk',-4.156,3.453,N,'student union',{name:'Devi Singh',staff:true})
 put('couch',5.956,2.097,W,{w:3.11,c:port,pillow:cream})
 block(5.956,2.097,3.097,.816,W,1.01)
 put('table',4.62,2.148,W,{w:2.256,d:.706,h:.451,cafe:true,c:pine,note:true})
 block(4.62,2.148,2.238,.718,W,.535)
 put('couch',3.171,2.095,E,{w:3.095,c:spruce,pillow:honey})
 block(3.171,2.095,3.092,.808,E,1.034)
 sit('talk',5.879,1.386,E,'debate club')
 sit('phone',3.219,2.709,W,'book club')
 rug(4.6,2.133,4.739,4.358,0,'woven',{c:navy})
 rug(-.721,.101,3.806,12.725,0,'field',{c:port})
 for(const x of [-4.39,.217,4.59])for(const z of [-3.118,2.073])lamp(x,z,2.406,4.484,'dome',{c:x>1?port:spruce})
 plant(7.531,5.814,0,2.291)
 plant(-7.861,-1.795,0,1.874)
 for(let j=0;j<4;j++)put('flag',8.414,-4.423+2.692*j,W,{y:2.96,h:1.952,w:1.391,c:j%2?port:spruce,id:j%2?'patch':'grand'})
}
