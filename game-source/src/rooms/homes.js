// The small boarding houses on Cedar Lane. Each household has a different
// front room and something their occupants want to share with a visitor.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,cup,book,openBook,table} from './home.js'
import {kettle} from './cookhouse.js'
import {steam,bagel,tart} from './pantry.js'
import {hands as S,move,object,wall,bookcase,reading,couch,cafe,lounge,loungePair,staff} from './fixtures.js'
import {divider,signbook,sleeping} from './lodge.js'
import {vinyl,music,rolls} from './mainstreet.js'
import {knot,boatsign,rings} from './harbour.js'
import {easel,brushes,upright,camera} from './arts.js'
const {PI,cos,sin}=Math
function hearth(s,o){
 const w=o.w||1.871,c=o.c||0x8d4032
 s.spot(0,.171,w*.734,.911,.49)
 s.box(0,.825,0,w,1.631,.844,c,STONE)
 for(let j=0;j<6;j++){
   const a=.731
   for(const k of S)s.box(k*a,.193+j*.234,.441,.329,.217,.076,j%2?c:clay,STONE)
 }
 s.box(0,.843,.417,1.109,.918,.177,ink)
 s.box(0,.127,.302,w+.226,.147,1.186,0x504142,STONE)
 s.box(0,.264,.607,1.133,.114,.573,ink)
 s.box(0,1.518,.057,w+.228,.124,1.064,walnut,WOOD)
 s.turn(0,1.589,-.126,.271,.269,s.b.ceiling-1.579,12,ink)
 for(const k of S){
   s.turn(.611*k,1.583,.318,.072,.051,.202,8,brass)
   s.oval(.611*k,1.779,.318,.046,.073,.042,cream,6,.96)
 }
 for(let j=0;j<4;j++){
   const u=.493-j*.039
   s.pole([-u,.377,.554+.076*j],[u,.331+.039*j,.644+.039*j],.09,walnut,8)
 }
 for(const k of S)s.moving(.186*k,.41,.531,(m,t)=>{
   m.scale.y=.786+.111*sin(t*8.373+k)+.131*sin(t*11.28-k)
 },q=>{
   for(let j=0;j<7;j++){
     const x=.063*(j-3),h=.241+.428*q.rnd()
     q.q([x-.106,0,0],[x+.089,0,0],[x-.071,h,0],null,clay,FLATINK,null,.968)
     q.q([x-.067,0,.009],[x+.072,0,.009],[x+.067,h*.681,.009],null,honey,FLATINK,null,1)
   }
 })
 for(let i=-4;i<=4;i++)s.box(.119*i,.579,.763,.027,.494,.026,ink)
 s.box(0,.776,.751,1.11,.047,.058,ink)
 s.spot(.038,.984,1.337,1.324,.322,.053,true)
}
function cards(s,o){
 table(s,{w:1.861,d:1.347,h:.787,c:oak,chairs:[[0,-1.091,0]]})
 s.box(0,.791,0,1.591,.03,1.137,spruce,LINEN)
 for(const j of [-1,1])for(let i=0;i<5;i++){
   const x=(i-2)*.141
   s.box(x,.813,.393*j,.103,.013,.151,cream)
   s.box(x,.825,.393*j,.073,.015,.112,j===1?navy:port)
 }
 for(let i=-1;i<=1;i++){
   s.box(i*.152,.82,0,.119,.027,.18,paper)
   for(const k of S)s.box(i*.152,.837,k*.047,.023,.014,.036,i%2?port:ink)
 }
 cup(s,.649,.812,.208,port)
 cup(s,-.647,.812,-.229,sea)
}
function sampler(s,o){
 table(s,{w:2.77,d:1.19,h:.798,c:pine})
 s.box(0,.832,.064,1.367,.073,.887,walnut,WOOD)
 for(let j=-2;j<=2;j++){
   const x=j*.246
   bagel(s,x,.873,-.097,.101)
   tart(s,x,.872,.216,.101)
 }
 kettle(s,.954,.798,-.087,sea)
 steam(s,1.182,1.043,-.069,.663)
 cup(s,-.994,.804,-.03,port,true)
}
function hearthAt(l,x,z,r,c){
 object(l,'hearth',x,z,r,1.876,1.096,1.646,{c})
 l.glow(...move(x,z,r,0,.833),.87,3.729,1.471)
}
function kitchen(l,x,z,r,c,w=3.511){
 object(l,'kitchen',x,z,r,w,.713,1.061,{w,c})
 l.lamp(...move(x,z,r,-.223,.78),2.473,3.783,'small',{c})
}
const welcome=(l,x,z,r,w,c)=>l.rug(x,z,w,1.356,r,'field',{c,edge:cream})
function room(l,x,z,r,c){
 const [a,b]=move(x,z,r,0,-.723)
 sleeping(l,a,b,r,c)
 const [u,v]=move(x,z,r,0,.973)
 l.rug(u,v,2.888,1.647,r,'field',{c,edge:cream})
 const [p,q]=move(x,z,r,1.882,-.394)
 object(l,'chair',p,q,r,.441,.488,.72,{c})
}
// A photographer with a large drying rail.
function gull(l){
 const {put,plant,lamp}=l
 camera(l,-2.521,-1.182,0,'photo')
 lamp(-2.896,-.881,2.622,3.96,'dome',{c:port})
 object(l,'shades',-2.964,-4.779,0,3.963,1.163,.862,{w:3.946})
 put('dryingLine',-2.857,-4.979,0,{w:4.23,h:2.487,n:7})
 room(l,3.569,-4.278,0,navy)
 divider(l,1.174,-4.293,E,3.056,2.387,sea)
 kitchen(l,5.948,1.666,W,sea)
 lounge(l,-4.119,3.378,E,3.174,port,'photo','photographer')
 wall(l,2.994,5.807,N,'shore',2.819,1.313)
 plant(-5.559,-2.091,0,1.71)
}
function stone(l){
 const {put,lamp,plant}=l
 upright(l,3.456,-3.782,0,walnut)
 lamp(3.448,-3.439,2.43,4.541,'dome',{c:spruce})
 wall(l,3.671,-5.871,0,'tunes',3.274,1.527)
 vinyl(l,5.871,.173,W,4)
 put('birds',0,.196,0,{h:2.986,k:.671})
 room(l,-4.331,-3.814,0,port)
 bookcase(l,-1.918,-3.88,W,3.665,2.269,4)
 kitchen(l,-6.37,1.748,E,cream)
 lounge(l,3.819,3.851,N,3.073,sea,'play','music student',{side:navy})
 plant(-3.859,5.146,0,2.086)
}
function poplar(l){
 const {lamp,rug,plant,put}=l
 object(l,'glasshouse',1.381,-2.359,0,3.116,1.072,1.88,{},{kind:'plant',y:1.406})
 object(l,'orchids',5.961,-2.187,W,3.319,.866,.864,{w:3.326,n:5})
 wall(l,1.239,-5.83,0,'glass',3.17,1.393)
 room(l,-4.136,3.538,N,sea)
 kitchen(l,-4.711,-5.452,0,spruce)
 hearthAt(l,-6.836,-1.502,E,port)
 lounge(l,4.464,3.478,N,3.467,spruce,'read','gardener',{side:sea})
 lamp(1.569,-2.113,2.481,4.166,'dome',{c:copper})
 put('vane',-1.672,.661,0,{h:2.853})
 plant(6.641,5.084,0,2.129)
}
function cedar(l){
 const {lamp,plant,rug,put}=l
 reading(l,-1.761,-1.712,0,4.481,walnut,'read','study')
 bookcase(l,-2.864,-5.451,0,5.176,2.443,5)
 bookcase(l,-6.105,-1.966,E,3.223,2.243,4)
 room(l,3.571,-4.03,0,port)
 hearthAt(l,-5.921,2.77,E)
 couch(l,-3.613,4.986,N,3.073,navy,'player')
 kitchen(l,5.918,2.009,W,port)
 put('clock',-1.482,-4.837,0,{r:.476,y:2.276})
 rug(-1.624,-.964,5.267,3.48,0,'woven',{c:sea,edge:cream})
 wall(l,2.944,5.803,N,'trees',2.607,1.247)
 plant(5.393,5.392,0,1.691)
}
function tern(l){
 const {lamp,plant,rug,put}=l
 object(l,'cardDesk',-3.344,-1.782,0,3.431,.754,1.277,{w:3.442},{kind:'book',v:.209,y:1.315})
 bookcase(l,-3.967,-5.56,0,4.321,2.639,5)
 bookcase(l,-6.731,-2.066,E,4.217,2.388,5)
 bookcase(l,-6.669,2.829,E,3.629,2.393,5)
 lamp(-3.217,-1.386,2.409,4.566,'dome',{c:navy})
 room(l,4.056,3.693,N,sea)
 divider(l,4.361,1.403,N,3.992,2.241,navy)
 wall(l,4.222,1.274,N,'good',2.472,1.156,1.339)
 kitchen(l,4.118,-5.45,0,sea)
 lounge(l,-3.272,3.571,N,2.829,port,'read','bookseller')
 rug(-3.287,-.832,3.512,1.121,0,'field',{c:navy,edge:honey})
 plant(6.127,-2.631,0,2.039)
}
function stag(l){
 const {put,rug,plant,lamp}=l
 brushes(l,3.476,-.863,W,3.891,'art')
 easel(l,.136,-4.871,0,'fall',1.856)
 easel(l,3.193,-4.747,0,'shore',1.631)
 room(l,-4.729,-3.877,0,navy)
 kitchen(l,6.991,2.979,W,oak)
 lounge(l,-4.821,2.577,E,3.143,spruce,'think','artist')
 lamp(2.973,-1.121,2.42,4.423,'dome',{c:port})
 put('dryingLine',2.406,-3.343,0,{w:5.121,h:2.591,n:8})
 rug(2.412,-.852,4.214,1.462,W,'field',{c:port,edge:brass})
 plant(-1.901,-5.137,0,1.724)
}
function pineHouse(l){
 // The frame on the front wall is reserved for Custard's latest portrait.
 const {put,lamp,plant,rug}=l
 object(l,'sampler',.197,-1.553,0,2.774,1.166,.84,{},{kind:'food',v:.199,y:1.017})
 lamp(.263,-1.32,2.451,4.482,'dome',{c:copper})
 kitchen(l,-1.873,-5.47,0,spruce,4.866)
 hearthAt(l,-5.889,-2.717,E)
 room(l,3.491,-4.382,0,port)
 lounge(l,4.024,3.614,N,3.372,sea,null,null,{note:true})
 staff(l,-.517,-2.882,0,'campus baker','Audrey','If you see a very orange cat, would you take a picture? He owes me a butter tart.')
 put('clock',-2.833,-4.868,0,{r:.346,y:2.646})
 rug(.146,-.434,3.667,1.197,0,'tile',{c:tile,edge:sea})
 plant(-5.671,4.981,0,1.887)
}
function juniper(l){
 const {put,plant,rug,lamp}=l
 knot(l,-2.171,-2.107,0)
 boatsign(l,-3.326,-5.527,0)
 rings(l,-6.829,-2.321,E)
 room(l,4.372,3.626,N,navy)
 kitchen(l,4.163,-5.412,0,sea)
 lounge(l,-4.371,2.631,E,3.591,navy,'talk','rope instructor')
 lamp(-2.218,-1.678,2.508,4.497,'dome',{c:copper})
 put('tripodMap',5.792,-.886,W,{w:2.731})
 l.block(5.792,-.886,2.718,.409,W,2.23)
 rug(-2.271,-.912,3.097,1.456,0,'woven',{c:sea,edge:cream})
 plant(-5.988,-4.908,0,1.443)
}
function pike(l){
 const {put,lamp,plant,rug}=l
 object(l,'geologyBench',2.673,-2.332,0,4.361,1.244,.928,{w:4.36},{kind:'rock',v:.177,y:1.134})
 object(l,'mineral',6.391,.318,W,1.421,1.409,1.623,{r:.861,c:0xacf09d})
 lamp(2.621,-1.989,2.518,4.623,'dome',{c:spruce})
 wall(l,3.217,-5.802,0,'atlas',3.718,1.957)
 room(l,-4.767,-4.33,0,sea)
 kitchen(l,-6.951,.273,E,pine)
 lounge(l,4.119,3.639,N,3.541,navy,'read','geologist')
 put('globe',-3.993,3.916,0,{r:.572,y:1.213})
 l.block(-3.993,3.916,1.199,1.181,0,1.889)
 rug(2.735,-1.327,4.188,2.268,0,'field',{c:port})
 plant(-6.372,4.922,0,1.932)
}
function wye(l){
 const {put,rug,lamp,plant}=l
 object(l,'hide',-2.486,-3.894,0,2.719,.954,1.117,{},{kind:'bird',v:.154,y:1.443})
 lamp(-2.663,-3.231,2.403,4.325,'dome',{c:port})
 bookcase(l,-6.111,-.813,E,4.447,2.226,5)
 room(l,3.717,-3.837,0,port)
 put('birds',0,.016,0,{h:3.141,k:.732})
 kitchen(l,5.976,2.273,W,spruce)
 lounge(l,-3.718,3.693,N,3.563,spruce,'read','naturalist')
 rug(-2.384,-2.792,3.123,1.721,0,'field',{c:navy,edge:cream})
 wall(l,3.439,5.782,N,'bird',3.016,1.238)
 plant(-5.927,-4.761,0,2.038)
}
function swift(l){
 const {lamp,rug,plant}=l
 object(l,'cards',-1.817,-1.343,0,1.862,1.351,.831,{},{kind:'game',v:.181,y:.867,gap:1.561})
 l.block(-1.817,-2.432,.454,.481,0,.683)
 l.sit('talk',-1.817,-2.432,N,'games club')
 lamp(-1.862,-.984,2.391,4.029,'dome',{c:port})
 kitchen(l,-4.057,-5.432,0,spruce)
 hearthAt(l,-6.19,-1.743,E)
 room(l,4.272,-3.987,0,sea)
 costumeCorner(l)
 function costumeCorner(l){
   object(l,'rack',6.456,1.762,W,2.428,.682,1.73,{w:2.438,n:3,start:2})
 }
 lounge(l,-4.183,3.271,N,3.189,sea,null)
 rug(-1.841,-1.228,3.492,3.636,0,'woven',{c:navy,edge:brass})
 wall(l,3.946,5.803,N,'ice',3.252,1.518)
 plant(5.921,4.946,0,2.073)
}
function loon(l){
 const {put,lamp,plant,rug}=l
 signbook(l,2.551,-1.751,0,sea)
 bookcase(l,4.348,-5.587,0,5.488,2.597,5,walnut)
 lamp(2.429,-1.358,2.424,4.371,'dome',{c:spruce})
 room(l,-4.477,-4.271,0,navy)
 divider(l,-2.196,-4.263,E,3.406,2.313,navy)
 hearthAt(l,-6.756,.419,E)
 kitchen(l,6.982,2.984,W,port)
 lounge(l,-4.773,3.657,N,3.631,port,'read','writer')
 put('clock',.006,-5.763,0,{r:.473,y:2.381})
 wall(l,3.913,5.851,N,'loon',3.431,1.489)
 plant(6.071,-1.924,0,2.122)
 rug(2.627,-.771,3.874,1.448,0,'woven',{c:navy,edge:cream})
}
function thirteen(l){
 const {put,rug,plant,lamp,resident}=l
 signbook(l,-1.654,-1.292,0,walnut)
 hearthAt(l,3.527,-3.878,0)
 bookcase(l,-3.319,-4.176,0,2.587,2.127,4)
 put('clock',-.546,-4.325,0,{r:.557,y:2.178})
 put('pinboard',-4.867,1.788,E,{w:2.389,h:1.239})
 put('tripodMap',3.867,.128,W,{w:2.487,h:1.564})
 l.block(3.867,.128,2.482,.447,W,2.449)
 lamp(-1.697,-1.132,2.429,4.443,'dome',{c:copper})
 couch(l,2.984,3.772,N,2.983,sea,'read','keeper')
 rug(-1.553,-.411,3.442,1.848,0,'woven',{c:navy,edge:honey})
 plant(-4.089,3.954,0,1.692)
}
export const homes={runes:thirteen}
for(const [i,design] of [gull,stone,poplar,cedar,tern,stag,pineHouse,juniper,pike,wye,swift,loon].entries())homes['cottage'+i]=design
export const homeArt={hearth,cards,sampler}
