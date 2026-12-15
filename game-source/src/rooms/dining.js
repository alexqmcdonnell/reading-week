import {depot} from '../cooperative/desk.js'
// Pencil Hill, Tuck Harbour, the chapel hill and the orchard each have
// their own places to eat. Customers stand where the food is on the counter.
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss} from './studio.js'
import {E,N,W} from './objects.js'
import {hands as S,move,object,wall,bookcase,couch,cafe,lounge,loungePair,staff,arcade} from './fixtures.js'
const {PI,cos,sin}=Math
const back=(l,x,z,w,c,r=0)=>object(l,'kitchen',x,z,r,w,.713,1.034,{w,c})
const counter=(l,x,z,r,w,c,food,kind=food)=>object(l,'counterDay',x,z,r,w,.857,1.166,{w,c,food},kind&&{kind,y:1.184,v:.178})
function showcase(l,x,z,r,w,c,food,station=true){
 return object(l,'pastry',x,z,r,w,.875,1.106,{w,c,food},station?{kind:food,v:.271,y:1.194}:null)
}
const fire=(l,x,z,r,w,c,bagels=false)=>{
 object(l,'oven',x,z,r,w,1.316,2.177,{w,c,bagels})
 l.glow(...move(x,z,r,0,.942),1.18,2.98,1.41)
}
const pots=(l,x,z,r,w,c)=>object(l,'steamer',x,z,r,w,1.084,1.211,{w,c})
const casks=(l,x,z,r,n=3,radius=.529)=>object(l,'brewery',x,z,r,2.064*radius*n,radius*2.118,radius*2.259,{n,r:radius})
const produce=(l,x,z,r=0,n=2)=>object(l,'produce',x,z,r,.865*n,.645,.419,{n})
const chalk=(l,x,z,r,k,w=2.29,h=1.024,y=2.711)=>wall(l,x,z,r,k,w,h,y,walnut)

// A kettle-boiled queue: bagels are passed through from the loop in
// the middle, chairs along the street, two customers above their books.
function bagels(l){
 const {put,rug,plant,bench,lamp}=l
 fire(l,-3.376,-4.731,0,2.889,clay,true)
 pots(l,.014,-4.736,0,2.938,spruce)
 back(l,3.426,-4.853,3.209,sea)
 counter(l,-2.81,-1.637,0,3.357,port,'bagel',null)
 showcase(l,.008,-1.637,0,2.269,port,'bagel')
 showcase(l,1.966,-1.637,0,1.635,port,'bagel',false)
 staff(l,-2.351,-2.687,0,'baker','Ruth Bell','Have the sesame one. Those seeds were here before I was.')
 chalk(l,-1.229,-2.099,0,'brand',3.136,.949)
 for(const x of [-3.638,.571,2.019])lamp(x,-1.324,2.283,3.736,'small',{c:spruce})
 for(const x of S)cafe(l,3.922*x,2.516,x>0?W:E,port,x<0?'read':null,x<0?null:'sip')
 rug(0,-.561,5.493,1.08,0,'tile',{c:cream,edge:navy})
 rug(0,4.859,2.854,1.183,0,'field',{c:navy,edge:cream})
 plant(-4.789,4.693,0,1.721)
 put('clock',4.929,-1.667,W,{r:.428,y:2.104})
 wall(l,5.134,2.013,W,'fall')
 wall(l,-5.126,1.144,E,'board')
 put('pinboard',3.687,5.358,N,{w:2.611,h:1.406})
}
function butter(l){
 const {put,rug,lamp,plant}=l
 back(l,-4.832,.326,4.563,tile,E)
 fire(l,-4.612,-3.538,E,2.537,port)
 counter(l,-1.626,-2.992,E,3.489,sea,'tart',null)
 showcase(l,-1.626,.061,E,2.597,sea,'tart')
 showcase(l,-1.626,2.014,E,1.296,sea,'tart',false)
 staff(l,-2.827,-2.138,E,'pastry cook','Steph Liu','Runny centres. I stand by that.')
 rug(-.669,-.739,5.713,.97,E,'tile',{c:tile,edge:sea})
 for(const z of [-3.669,-1.103,1.864])lamp(-1.432,z,2.447,3.417,'dome',{c:copper})
 chalk(l,-2.794,-1.32,E,'brand',3.16,.967)
 lounge(l,3.197,-3.885,0,2.893,0xb5553b,'read','neighbour',{side:spruce,note:true})
 cafe(l,3.762,1.941,0,sea,'sip')
 plant(4.948,4.763,0,1.67,clay)
 plant(-4.771,4.44,0,1.974)
 wall(l,2.481,-5.321,0,'flower',2.591,1.317,1.806)
 wall(l,5.037,1.388,W,'good')
 put('clock',-3.364,5.238,N,{r:.498})
}
function soup(l){
 const {put,rug,lamp,plant}=l
 pots(l,4.436,-2.691,W,3.71,port)
 back(l,4.633,1.717,3.446,copper,W)
 object(l,'bar',1.336,-1.145,W,5.483,.926,1.156,{w:5.48,c:navy,food:'soup'},{kind:'soup',v:.172,y:1.316})
 staff(l,2.554,-2.578,W,'canteen cook','Sofia Berg','One pot for soup. One pot for optimism. Both hot.')
 for(const z of [-3.274,-1.112,1.055])lamp(1.04,z,2.422,3.939,'dome',{c:port})
 chalk(l,2.144,-1.017,W,'brand',3.615,.962)
 rug(.173,-1.09,5.187,.969,W,'tile',{c:cream,edge:port})
 for(const z of [-2.958,.173,3.181])cafe(l,-3.54,z,E,port,z<0?'talk':null,z>1?'sip':'')
 put('pinboard',-5.161,.149,E,{w:2.531,h:1.398})
 wall(l,-3.067,-5.311,0,'loon')
 wall(l,3.218,5.362,N,'week')
 plant(4.679,4.435,0,1.98)
}
function owl(l){
 const {put,rug,lamp,plant}=l
 back(l,-4.003,-5.976,5.394,spruce)
 bookcase(l,-8.429,-3.791,E,3.771,2.345,4,oak,'pots')
 object(l,'coffee',-4.714,-2.441,0,4.426,.876,1.164,{w:4.431,c:navy,noBrand:true,machine:spruce},{kind:'coffee',u:.575,y:1.501,v:.159})
 counter(l,-1.052,-2.44,0,2.891,navy,'tea',null)
 for(let i=0;i<4;i++)lamp(-6.146+i*1.617,-2.164,2.419,3.979,'small',{c:cream})
 staff(l,-5.412,-3.567,0,'barista','Hadley','The owl is ceramic. Please stop trying to feed her.')
 chalk(l,-4.234,-3.989,0,'brand',3.8,1.061)
 chalk(l,-1.165,-4.249,0,'lake',1.916,.979)
 rug(-3.204,-1.139,6.681,1.547,0,'tile',{c:tile,edge:navy})
 for(const x of [-6.902,-3.613])cafe(l,x,3.637,0,spruce,x< -5?'sip':null)
 for(const z of [-3.69,2.856]){
   loungePair(l,5.822,z,0,3.424,port,z>0?'read':'think',z<0?'talk':null,'study group')
   wall(l,8.849,z,W,z>0?'read':'night',2.434,1.497,1.948)
 }
 bookcase(l,2.871,-4.217,W,2.216,2.207,4,walnut)
 put('clock',8.885,.001,W,{r:.596,y:2.074})
 plant(1.817,4.997,0,2.073)
 plant(-8.494,.366,0,1.689)
 plant(8.254,-.463,0,1.966)
}
function tea(l){
 const {put,rug,plant,lamp}=l
 object(l,'counterDay',.612,-1.693,0,4.456,.892,1.117,{w:4.456,c:spruce,food:'tea'},{kind:'tea',y:1.357,v:.023})
 back(l,.121,-4.393,4.466,pine)
 bookcase(l,3.393,-4.621,0,1.776,2.566,4,oak,'pots')
 staff(l,1.522,-2.703,0,'tea steward','Jay Payne','Tastes like a sunset if you give it five minutes.')
 lamp(.372,-1.219,2.413,4.514,'dome',{c:copper})
 chalk(l,.612,-2.556,0,'brand',3.568,1.064)
 rug(.626,-.568,4.497,1.299,0,'field',{c:port,edge:brass})
 for(const z of [-2.356,1.794]){
   cafe(l,-4.498,z,E,port,'read')
   wall(l,-6.841,z,E,z<0?'trees':'lake')
 }
 lounge(l,5.19,1.496,W,3.482,navy,'sip','hiker',{side:sea,note:true})
 plant(-6.277,3.619,0,2.264,clay)
 plant(5.723,-2.683,0,1.931)
 put('pinboard',-3.915,4.876,N,{w:3.284,h:1.231})
}
function refresh(l){
 const {put,rug,plant,lamp}=l
 back(l,-3.103,-4.928,4.712,navy)
 fire(l,.903,-4.766,0,2.696,steel,true)
 counter(l,-3.327,-1.957,0,3.473,port,'bagel',null)
 showcase(l,-.39,-1.957,0,2.349,port,'bagel')
 staff(l,-2.662,-2.955,0,'concessions','Cal','I can toast it during the seventh-inning stretch.')
 lamp(-.412,-1.579,2.482,4.617,'dome',{c:port})
 lamp(-4.089,-1.728,2.389,4.147,'dome',{c:ink})
 chalk(l,-2.789,-2.966,0,'brand',3.642,1.048)
 put('bunting',0,1.578,0,{w:11.333,n:28,y:3.145,fall:.182,c:navy})
 put('flag',5.984,-2.419,W,{y:2.981,h:1.935,w:1.739,id:'ice',c:port})
 put('flag',5.968,2.377,W,{y:2.956,h:1.938,w:1.739,id:'loon',c:navy})
 cafe(l,4.536,-2.862,0,port)
 cafe(l,4.418,2.192,0,navy,'talk','sip')
 lounge(l,-4.131,3.004,N,3.121,port,null,null,{note:true})
 rug(-2.025,-1.002,5.211,.896,0,'tile',{c:cream,edge:navy})
 plant(-5.953,-.133,0,1.62)
}
function crokinole(l,x,z){
 l.mark('crokinole',x,z,0,1.23,.84,{label:'Crokinole',icon:'game',skill:'sport'})
 object(l,'table',x,z,0,1.251,1.152,.759,{w:1.261,d:1.161,h:.76,c:oak,
   chairs:[[-1.011,0,E],[1.011,0,W]],seat:spruce})
 for(const k of S)l.block(x+k*1.011,z,.453,.471,0,.681)
 l.lamp(x,z,2.493,4.027,'dome',{c:copper})
 l.rug(x,z,3.175,2.873,0,'field',{c:spruce,edge:brass})
}
function pub(l){
 const {put,rug,plant,lamp}=l
 arcade(l,3.152,-3.761,0,port)
 wall(l,3.239,-5.316,0,'night',2.108,1.144,2.241)
 object(l,'bar',-1.855,-1.527,0,4.951,.892,1.149,{w:4.979,c:walnut},{kind:'cider',v:.135,y:1.318})
 bookcase(l,-3.442,-5.129,0,2.327,2.497,5,oak,'bottles')
 casks(l,-.857,-4.804,0,2)
 staff(l,-2.872,-2.743,0,'server','Cam Reid','The late fee is a good excuse to come back.')
 chalk(l,-1.86,-3.372,0,'brand',3.724,1.004)
 for(const x of [-3.543,-1.856,-.221])lamp(x,-1.363,2.34,4.026,'dome',{c:spruce})
 rug(-1.838,-.483,4.816,.913,0,'field',{c:port,edge:honey})
 loungePair(l,-3.472,2.89,E,2.701,port,'talk','sip','night class')
 crokinole(l,3.37,2.883)
 put('pinboard',5.069,.161,W,{w:2.416,h:1.471})
 put('clock',-5.184,2.174,E,{r:.531,y:2.079})
 plant(4.614,-1.022,0,1.966)
}
function dive(l){
 const {put,rug,plant,lamp,resident}=l
 arcade(l,-7.441,-5.261,0,navy)
 wall(l,-7.288,-7.366,0,'shore',3.611,1.544,2.377)
 put('flag',-10.026,-6.76,0,{h:1.915,w:1.266,y:2.964,id:'loon',c:port})
 object(l,'bar',1.193,-3.614,0,6.809,.891,1.165,{w:6.832,c:spruce},{kind:'cider',v:.154,y:1.31})
 bookcase(l,3.036,-7.145,0,3.327,2.407,4,walnut,'bottles')
 casks(l,-.432,-6.731,0,3)
 for(const x of [-1.204,1.183,3.537])lamp(x,-3.39,2.411,4.726,'dome',{c:copper})
 staff(l,.487,-4.812,0,'server','Carmen','Only the cider is allowed to be dry.')
 chalk(l,1.098,-5.409,0,'brand',4.402,1.035)
 rug(1.173,-2.499,6.269,1.397,0,'field',{c:navy,edge:cream})
 for(const v of [-4.153,.237,4.172]){
   cafe(l,9.429,v,W,port,v<0?'talk':null,v<0?'sip':null)
   wall(l,11.809,v,W,v<0?'night':v>2?'lake':'camp',2.681,1.51,1.936)
 }
 loungePair(l,-8.788,3.168,0,3.723,port,'talk','sip','canoe club')
 crokinole(l,-4.064,3.968)
 cafe(l,4.16,4.191,0,spruce)
 put('bunting',1.192,.068,0,{w:16.467,n:38,y:3.111,fall:.244})
 put('pinboard',-11.735,-1.122,E,{w:4.689,h:1.473})
 plant(-11.092,6.483,0,2.167)
 plant(6.393,-5.843,0,2.112)
 resident('talk',-8.939,-3.347,0,'canoe club')
}
function harbour(l){
 const {put,lamp,rug,plant}=l
 back(l,-2.827,-4.459,3.15,sea)
 pots(l,.396,-4.461,0,2.876,spruce)
 object(l,'scale',-2.906,-1.429,0,3.08,.879,1.089,{})
 showcase(l,-.416,-1.429,0,1.918,navy,'fish')
 counter(l,2.046,-1.429,0,2.967,navy,'fish',null)
 staff(l,-1.131,-2.609,0,'fishmonger','Jo Waters','Trout’s been smoked. The chips have barely seen daylight.')
 chalk(l,-.646,-2.561,0,'brand',3.381,1.018)
 for(const x of [-3.819,-.321,2.606])lamp(x,-1.227,2.431,3.915,'dome',{c:navy})
 rug(-.489,-.492,6.854,.957,0,'tile',{c:tile,edge:navy})
 casks(l,3.661,-3.639,0,2,.407)
 for(const k of S){
   cafe(l,k*3.587,2.396,0,sea,k===1?'sip':'')
   wall(l,4.93*k,1.986,k===1?W:E,k===1?'shore':'bird',2.114,1.269,1.931)
 }
 put('clock',-3.385,4.941,N,{r:.42})
}
function market(l){
 const {put,lamp,rug,plant,block,resident}=l
 const stalls=[
   [-7.804,-4.716,0,'cider',port,'brand','Ada','orchard stall'],
   [8.237,-4.893,0,'tart',spruce,'week','Dominic','baker'],
   [-7.88,4.783,N,'fish',navy,'lake','Beth','fishmonger'],
   [8.034,4.793,N,'coffee',clay,'mugs','Dom','barista']]
 for(const [x,z,r,food,col,id,name,role] of stalls){
   put('booth',x,z,r,{w:5.849,c:col,id})
   const [a,b]=move(x,z,r,0,-1.209)
   block(a,b,5.706,.079,r,1.523)
   for(const k of S)block(...move(x,z,r,k*2.858,-.336),.122,1.197,r,2.386)
   if(food==='cider')counter(l,x,z,r,4.081,col,'cider')
   else if(food==='coffee')object(l,'coffee',x,z,r,3.76,.873,1.155,{w:3.76,c:col},{kind:'coffee',u:.548,y:1.504,v:.16})
   else {
     showcase(l,...move(x,z,r,-.234,0),r,2.791,col,food)
     object(l,'counter',...move(x,z,r,1.78,0),r,1.197,.861,1.037,{w:1.204,c:col})
   }
   const [u,v]=move(x,z,r,.954,-.851)
   staff(l,u,v,r,role,name)
   const [m,n]=move(x,z,r,0,.842)
   rug(m,n,5.348,.969,r,'tile',{c:tile,edge:col})
   lamp(...move(x,z,r,.568,.857),2.742,4.801,'small',{c:col})
   produce(l,x+(x<0?-4.023:4.023),z,r+E,3)
 }
 for(const k of S){
   put('bunting',0,k*2.883,0,{w:22.046,n:47,y:3.118,fall:.297,c:k>0?port:sea})
   plant(k*12.92,7.978,0,1.806)
   plant(k*12.841,-7.678,0,1.763)
   lamp(k*3.016,0,2.471,4.303,'dome',{c:honey})
   if(k>0){
     const host=depot(l)
     resident('hands',host.x,host.z,host.r,'vendor',{staff:true,cargo:'market',dialogue:'Our parcels have to balance. Otherwise it’s raining pie.'})
   }else resident('carry',k*4.176,k*2.445,E,'vendor')
 }
}
export const foodStreet={bagel:bagels,butter,spoon:soup,owl,summit:tea,dugout:refresh,pub,dive,chippy:harbour,market}
function applePie(l){
 const {put,rug,lamp,plant}=l
 // Pies rest on the pastry table between the oven and its old screen.
 fire(l,-6.878,-5.727,0,3.091,0xb95128)
 back(l,-2.314,-5.997,4.821,moss)
 counter(l,-6.394,-2.677,0,3.867,port,'pie',null)
 showcase(l,-2.953,-2.676,0,2.99,port,'pie')
 staff(l,-4.004,-3.912,0,'pastry cook','Ren','The pie is ninety per cent apple. The rest is childhood.')
 chalk(l,-4.642,-4.228,0,'brand',3.992,.984)
 for(const x of [-7.018,-4.602,-2.413])lamp(x,-2.417,2.394,4.156,'dome',{c:copper})
 rug(-4.951,-1.419,6.266,1.394,0,'tile',{c:tile,edge:port})
 for(const x of [-7.71,-4.04])cafe(l,x,2.954,0,spruce,x< -6?'talk':null,x< -6?'sip':null)
 lounge(l,6.574,-4.341,0,3.879,sea,'read','orchard hand',{side:navy,note:true})
 cafe(l,5.169,2.984,W,port,'sip')
 produce(l,2.158,-4.883,E,3)
 produce(l,8.791,.552,W,4)
 put('pinboard',-9.79,.825,E,{w:3.429,h:1.386})
 wall(l,6.629,-6.338,0,'fall',2.893,1.487)
 plant(8.933,5.618,0,2.029)
 plant(-9.087,5.566,0,1.738)
}
function ciderMill(l){
 const {put,rug,lamp,plant,resident}=l
 object(l,'press',-8.061,-3.998,0,2.484,2.294,1.919,{})
 produce(l,-10.968,-4.29,E,4)
 produce(l,-5.079,-4.841,0,3)
 produce(l,-5.668,-3.567,0,2)
 for(const x of [-9.442,-6.413])lamp(x,-3.319,2.968,5.407,'dome',{c:ink})
 object(l,'still',3.541,-6.939,0,5.169,1.531,2.13,{n:3})
 object(l,'still',9.638,-6.939,0,3.382,1.531,2.13,{n:2})
 casks(l,11.785,-1.805,W,4)
 casks(l,-9.431,6.962,N,5)
 casks(l,-2.529,-6.905,0,3,.65)
 counter(l,3.901,-1.515,0,5.298,spruce,'cider')
 object(l,'bar',8.513,-1.515,0,3.837,.892,1.142,{w:3.833,c:spruce})
 staff(l,5.801,-2.711,0,'press operator','Viv','A different crop every year, same crank since 1924.')
 resident('carry',-5.837,-1.692,W,'harvest crew')
 for(const x of [2.685,5.341,8.678])lamp(x,-1.099,2.526,4.479,'dome',{c:copper})
 chalk(l,4.71,-3.566,0,'brand',4.644,.981)
 rug(5.783,-.409,8.494,1.242,0,'field',{c:port,edge:brass})
 for(const x of [3.793,8.654])cafe(l,x,4.899,E,spruce,x>7?'talk':'sip',x>7?'sip':null)
 lounge(l,-5.497,3.469,N,3.799,navy,'read','engineering',{note:true})
 wall(l,6.194,8.366,N,'fall',3.684,1.891)
 wall(l,-7.581,-8.286,0,'trees',3.158,1.799)
 put('bunting',0,1.611,0,{w:21.113,n:41,y:3.123,fall:.217,c:port})
 plant(11.949,7.336,0,1.966)
}
function coop(l){
 const {put,rug,lamp,plant,resident}=l
 for(let i=0;i<2;i++){
   const x=-4.912+4.197*i
   object(l,'nesting',x,-5.183,0,3.823,.949,1.779,{w:3.733,n:4})
   lamp(x,-3.978,2.514,4.716,'dome',{c:ink})
 }
 object(l,'eggs',-1.927,-1.548,0,2.887,.846,1.044,{},{kind:'egg',v:.112,y:1.114})
 staff(l,-3.013,-2.627,0,'hen keeper','Sam','Please don’t mention the chicken crossing the road. They’re workshopping it.')
 chalk(l,-2.521,-2.29,0,'brand',3.44,.987)
 produce(l,-5.49,-1.553,0,2)
 put('pinboard',-7.396,2.613,E,{w:3.244,h:1.467})
 lounge(l,-4.641,3.416,E,2.48,sea,'read','gardener',{note:true})
 casks(l,5.11,-4.739,0,3,.477)
 object(l,'pails',6.893,-.512,W,3.337,.478,2.299,{n:6})
 wall(l,4.318,5.793,N,'flower',2.51,1.331)
 rug(-1.936,-.552,3.22,1.09,0,'field',{c:navy,edge:cream})
 plant(6.023,4.43,0,1.906)
 plant(4.292,3.983,0,1.403)
 resident('carry',4.502,.312,E,'farm volunteer')
}
function bees(l){
 const {put,plant,rug,lamp,resident}=l
 object(l,'hives',-4.331,-4.701,0,4.831,.863,1.364,{n:4})
 object(l,'hives',5.288,-2.092,W,3.562,.873,1.366,{n:3})
 counter(l,-3.508,-1.364,0,4.333,honey,'honey')
 staff(l,-4.362,-2.463,0,'beekeeper','Izzy','Anybody else here for the buzz?')
 chalk(l,-3.212,-2.146,0,'brand',3.427,.927)
 rug(-3.503,-.154,4.273,1.261,0,'tile',{c:tile,edge:port})
 lamp(-3.374,-.964,2.35,4.672,'dome',{c:copper})
 lamp(4.936,-2.036,2.417,4.148,'dome',{c:copper})
 bookcase(l,-7.146,1.995,E,2.799,2.282,4,oak,'bottles')
 for(let j=0;j<7;j++){
   const x=j<4?2.056+j*1.411:6.648,z=j<4?-4.476:(j-3)*1.32
   put('fern',x,z,0,{h:1.587+.137*(j%3),flowers:true,pot:j%2?clay:cream})
   l.block(x,z,.539,.527,0,.45)
 }
 lounge(l,4.068,3.279,N,2.819,spruce,'read','garden club',{note:true,side:sea})
 plant(-5.011,4.179,0,1.53)
 wall(l,3.546,5.295,N,'flower',2.167,1.26)
 resident('garden',2.892,-3.074,0,'botanist')
}
function sugar(l){
 const {put,plant,rug,lamp,resident}=l,big=l.b.id==='bush'
 const x=big?-4.726:-2.512,z=big?-5.986:-3.61,u=big?-4.056:-2.133,v=big?-1.695:-.422
 object(l,'evaporator',x,z,0,3.889,1.448,1.241,{})
 l.glow(x,z+1.317,1.327,3.397,1.795)
 counter(l,u,v,0,big?5.003:4.362,port,'syrup')
 staff(l,u-.919,v-1.163,0,'sugar maker',big?'Jules':'Cy','How sticky? We’ve had to retire two spoons already.')
 chalk(l,u,v-.832,0,'brand',3.691,.979)
 rug(u,v+1.112,4.15,1.139,0,'tile',{c:tile,edge:port})
 for(const k of S)lamp(u+k*1.154,v+.267,2.434,3.849,'dome',{c:copper})
 const k=big?8.478:5.68
 object(l,'pails',k,-1.836,W,big?4.968:3.887,.71,2.281,{n:big?9:7})
 casks(l,k*.571,z,0,big?5:3)
 wall(l,-l.short+.669,1.751,E,'fall',2.584,1.296)
 plant(-l.short+1.372,l.deep-1.064,0,1.648)
 cafe(l,big?7.424:4.139,big?3.979:2.705,E,sea,'talk','sip')
 if(big){
   casks(l,-8.897,-2.719,E,4)
   object(l,'still',.891,-5.416,0,1.712,1.566,2.435,{n:1})
   lounge(l,-5.081,4.236,N,4.173,navy,'read','student',{note:true})
   wall(l,-5.073,6.809,N,'trees',3.467,1.445)
   lamp(3.994,-3.644,2.723,4.968,'dome',{c:port})
   resident('carry',2.51,-2.923,N,'sugar maker')
 }
}
export const foodFields={apples:applePie,mill:ciderMill,coops:coop,apiary:bees,bush:sugar,maple:sugar}
