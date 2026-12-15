import {atelier as sleeves} from './atelier.js'
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss} from './studio.js'
import {hands as S,move,object,wall,bookcase,reading,couch,lounge,loungePair,cafe,staff,arcade} from './fixtures.js'
import {paddles,boatsign} from './harbour.js'
const {PI}=Math
const line=(l,x,z,r,w,id,c=walnut)=>wall(l,x,z,r,id,w,1.037,2.697,c)
const desk=(l,x,z,r,w,c,kind)=>object(l,'cardDesk',x,z,r,w,.819,1.278,{w,c},kind?{kind,y:1.38,v:.181}:null)
export const costume=(l,x,z,r,w,n=5,start=0,sell=false)=>object(l,'rack',x,z,r,w,.676,1.816,{w,n,start},sell?{kind:'outfit',v:.107,y:1.346}:null)
const drawing=(l,x,z,r,w=3.204)=>object(l,'posterPress',x,z,r,w,1.197,.833,{w})
export const work=(l,x,z,r,w=3.164,carve=false)=>object(l,'benchTools',x,z,r,w,.981,1.884,{w,spoon:carve},carve?{kind:'carve',v:.108,y:1.02}:null)
export const vinyl=(l,x,z,r,n=3)=>object(l,'vinyl',x,z,r,n*.873,.861,1.183,{n})
export const music=(l,x,z,r,kind)=>object(l,'stereo',x,z,r,2.91,.966,1.124,{},{kind,y:1.264,v:.138})
const drums=(l,x,z,r,n,c,active=false)=>object(l,'drying',x,z,r,n*1.094,.86,1.32,{n,c,active},active?{kind:'laundry',u:(1.5-n/2)*1.094,v:.455,y:.657}:null)
export const rolls=(l,x,z,r,n=6)=>object(l,'bolts',x,z,r,n*.271+.118,.791,1.334,{n})
const iron=(l,x,z,r,c,mark)=>object(l,'letterpress',x,z,r,3.278,1.167,1.789,{c},mark?{kind:'print',y:1.187,v:.417}:null)
const photocopier=(l,x,z,r,mark)=>object(l,'copy',x,z,r,1.623,1.126,1.392,{},mark?{kind:'copy',y:1.13,v:.433}:null)
function caribou(l){
 const {put,lamp,rug,plant,resident}=l
 iron(l,-2.724,-2.629,0,spruce,true)
 desk(l,-6.456,-.361,E,4.811,walnut)
 drawing(l,3.991,-3.612,0,3.892)
 drawing(l,4.217,.59,0,3.481)
 bookcase(l,7.056,-1.442,W,4.036,2.409,5)
 object(l,'bolts',-2.857,-5.984,0,2.943,.759,1.25,{n:10})
 put('pinboard',3.181,-6.354,0,{w:4.443,h:1.643})
 put('bunting',1.079,.754,0,{w:10.86,n:24,y:3.06,fall:.217,c:port})
 for(const k of S){
   lamp(k*3.533,-1.768,2.595,4.832,'dome',{c:spruce})
   lamp(k*3.451,4.456,2.583,4.754,'small',{c:port})
   wall(l,4.414*k,6.338,N,k<0?'brand':'read',3.698,1.624)
 }
 lounge(l,-4.638,4.176,N,3.297,sea,'read','illustrator',{side:port})
 staff(l,-4.722,-2.917,E,'printmaker','Ines','If the ink is uneven, call it a first edition.')
 resident('think',4.206,-2.207,0,'lettering artist')
 rug(-2.767,-1.432,3.389,1.175,0,'tile',{c:tile,edge:navy})
 plant(6.456,5.587,0,1.967)
}
function plantWorks(l){
 const {put,lamp,rug,resident,plant}=l
 iron(l,-6.542,4.676,0,0x255346,true)
 iron(l,-12.587,4.698,0,0x48393a,false)
 iron(l,-15.717,-2.798,E,sea,false)
 for(const j of [-1,0,1]){
   const x=9.73+j*4.744
   drawing(l,x,5.683,0,3.912)
   drawing(l,x,.232,N,3.852)
   lamp(x,3.019,3.021,5.872,'dome',{c:ink})
   lamp(x,-5.962,3.18,5.113,'dome',{c:ink})
 }
 for(const k of S){
   object(l,'boiler',k*10.997,-10.677,0,13.233,2.261,3.088,{n:5})
   for(let j=0;j<3;j++){
     wall(l,(5.708+j*5.364)*k,12.334,N,['read','week','brand'][j],3.864,1.884,2.467)
     lamp(k*(5.744+j*5.225),9.481,3.24,4.984,'dome',{c:ink})
   }
   object(l,'pipes',k*20.063,-5.293,k<0?E:W,5.742,.543,2.172,{w:5.737})
   put('flag',k*4.863,-5.292,0,{y:4.178,h:2.441,w:1.673,c:port,id:'loon'})
 }
 desk(l,-8.797,-2.633,0,6.308,walnut)
 desk(l,11.244,-5.608,0,6.591,walnut)
 put('pinboard',20.262,5.364,W,{w:4.833,h:2.093})
 put('clock',-20.271,4.446,E,{r:.693,y:2.688})
 put('bunting',.277,-.459,0,{y:4.23,fall:.78,w:31.63,n:53,c:port})
 for(const x of [-6.542,-13.491]){
   lamp(x,4.657,2.993,5.39,'dome',{c:copper})
   lamp(x,-4.678,3.239,5.873,'dome',{c:ink})
   plant(x,10.571,0,2.631)
 }
 rug(0,.221,5.117,22.934,0,'field',{c:navy,edge:cream})
 rug(-6.517,6.161,4.272,1.658,0,'tile',{c:tile,edge:navy})
 staff(l,-4.063,4.997,W,'press operator','Owen','Check the type twice. Especially if it says proofreading.')
 resident('carry',10.662,3.426,W,'printmaker')
 resident('think',-11.127,2.132,N,'editor')
 resident('read',15.117,-3.714,0,'press volunteer')
}
function copyThat(l){
 const {put,rug,lamp,plant}=l
 photocopier(l,-2.418,-.678,E,true)
 photocopier(l,-2.441,-3.229,E,false)
 bookcase(l,-4.974,-1.827,E,4.137,2.073,4,walnut)
 drawing(l,2.698,.911,W)
 drawing(l,2.669,-3.037,W)
 for(const k of S){
   lamp(k*2.525,-1.091,2.568,4.517,'dome',{c:ink})
   plant(k*4.591,4.712,0,1.617)
 }
 put('pinboard',5.061,1.107,W,{w:3.419,h:1.412})
 wall(l,-1.271,-5.304,0,'brand',3.071,1.361)
 wall(l,5.147,-3.327,W,'week',2.648,1.208)
 rug(-1.253,-1.967,4.436,1.146,E,'tile',{c:tile,edge:port})
 desk(l,-3.217,3.879,0,2.722,sea)
 staff(l,-3.261,2.928,0,'print assistant','Paul','It knows when you’re late. Try looking unbothered.')
 l.resident('read',3.732,-2.228,E,'student')
}
function cycleShop(l){
 const {put,lamp,rug,plant,resident}=l
 object(l,'bikeStand',-1.738,-1.673,0,1.891,.761,1.656,{},{kind:'bike',v:.103,y:1.246})
 object(l,'tyreRack',-2.714,-5.388,0,3.474,.361,2.144,{n:5})
 object(l,'tyreRack',4.923,2.178,W,2.839,.381,2.124,{n:4})
 work(l,-4.66,1.895,E,3.539)
 work(l,3.775,-2.594,W,3.842)
 desk(l,2.284,3.869,0,2.767,spruce)
 line(l,-1.879,-3.288,0,3.213,'bike')
 wall(l,2.551,-5.361,0,'brand',3.116,1.378)
 wall(l,-3.296,5.282,N,'bike',2.911,1.399)
 lamp(-1.791,-1.031,2.381,4.524,'dome',{c:port})
 lamp(-3.741,2.377,2.43,4.271,'dome',{c:ink})
 lamp(3.049,-2.241,2.381,4.309,'dome',{c:ink})
 rug(-1.638,-1.42,3.087,2.268,0,'field',{c:spruce,edge:honey})
 staff(l,-3.473,-1.442,E,'mechanic','Mel','We lent that red one out in 1973. Due back Wednesday.')
 resident('think',2.53,-2.922,W,'volunteer')
 put('pinboard',-5.172,-2.764,E,{w:2.349,h:1.414})
 plant(-4.292,4.64,0,1.099)
}
function sideB(l){
 const {put,rug,lamp,plant,resident}=l
 music(l,.042,-2.389,0,'record')
 for(const k of S){
   vinyl(l,3.197*k,.457,k>0?W:E,4)
   vinyl(l,2.977*k,-4.895,0,3)
   wall(l,k*5.133,-2.035,k>0?W:E,k>0?'night':'board',2.644,1.167)
   lamp(k*3.128,.311,2.498,4.183,'dome',{c:ink})
 }
 line(l,.041,-3.681,0,3.096,'tunes')
 put('bunting',0,1.682,0,{w:9.487,y:3.126,fall:.212,n:25,c:port})
 lamp(-.041,-1.989,2.366,3.967,'dome',{c:copper})
 rug(.019,-1.066,3.468,2.037,0,'woven',{c:sea,edge:honey})
 staff(l,-.381,-3.527,0,'record clerk','Zee','Side A is a suggestion.')
 resident('think',1.685,.311,W,'DJ')
 couch(l,-3.641,4.371,N,2.492,port,'sip','listener')
 put('pinboard',3.168,5.312,N,{w:3.083,h:1.433})
 plant(-4.791,-2.673,0,1.523)
}
function kites(l){
 const {put,rug,lamp,plant,resident}=l
 object(l,'linebench',-2.332,-1.681,0,3.451,1.027,.928,{},{kind:'kite',y:1.106,v:.084})
 rolls(l,-3.61,-4.789,0,9)
 rolls(l,4.587,2.513,W,9)
 object(l,'sewing',3.543,-2.823,W,2.871,.871,.928,{})
 for(const [x,z,r,c,k] of [[-2.426,-2.169,0,port,.869],[-4.238,2.594,E,sea,1],[4.122,1.431,W,navy,1.141],[.545,-3.89,0,port,1.049],[4.632,-4.27,W,clay,.861]]){
   put('kite',x,z,r,{c,k,h:2.677})
 }
 put('pinboard',-5.141,.042,E,{w:3.239,h:1.361})
 wall(l,.499,-5.297,0,'brand',3.511,1.316)
 lamp(-1.083,-1.272,2.468,4.132,'small',{c:copper})
 lamp(2.696,-2.927,2.474,4.239,'dome',{c:port})
 rug(-2.332,-.451,3.533,1.237,0,'field',{c:spruce,edge:cream})
 staff(l,-1.062,-2.741,0,'kite maker','Luc','They fly better if you don’t name them after rocks.')
 resident('think',2.174,-1.936,W,'kite club')
 plant(-4.377,4.688,0,1.881)
}
function laundry(l){
 const {put,lamp,rug,plant,resident}=l
 drums(l,-3.691,-3.962,0,5,tile,true)
 drums(l,3.162,-4.006,0,5,steel)
 drums(l,6.616,.869,W,4,tile)
 object(l,'table',-3.441,.206,0,4.255,1.094,.788,{w:4.251,d:1.098,c:pine})
 put('sockline',-3.487,.233,0,{w:4.287,n:11,y:2.487})
 put('sockline',3.188,-5.437,0,{w:4.223,n:12,y:2.513})
 wall(l,-3.742,-5.177,0,'brand',3.193,1.182,2.151)
 put('pinboard',-7.301,3.619,E,{w:3.879,h:1.592})
 couch(l,3.683,5.487,N,3.349,sea,'read','student')
 couch(l,-3.751,5.362,N,3.918,port,'phone','student')
 for(const k of S)for(const z of [-3.051,2.358])lamp(k*3.773,z,2.587,4.646,'dome',{c:sea})
 rug(-3.576,-2.847,5.238,1.472,0,'tile',{c:tile,edge:navy})
 resident('think',5.283,.117,W,'student')
 plant(6.813,5.644,0,1.73)
}
function bookshop(l){
 const {put,rug,lamp,plant,resident}=l,n=l.b.id==='nook'
 const x=n?3.473:-2.294,z=n?-1.419:-.734
 desk(l,x,z,0,n?3.91:3.077,n?walnut:oak,'book')
 staff(l,x+.423,z-1.113,0,'bookseller',n?'Helen':'Don',n?'The books in the nook have their own book club.':'This week’s flights of fiction are all on time.')
 for(let i=0;i<3;i++){
   if(n)bookcase(l,-5.072+i*1.973,-1.11,E,4.619,2.346,5,i%2?oak:walnut)
   else bookcase(l,3.083,-4.433+i*2.571,0,3.213,2.32,5,i===1?spruce:walnut)
 }
 bookcase(l,x,n?-4.219:-5.209,0,n?4.649:4.047,2.537,5)
 line(l,x,z-.983,0,3.307,'brand')
 lamp(x,z+.094,2.354,3.906,'dome',{c:spruce})
 lamp(-x,n?-.839:-1.246,2.513,4.67,'dome',{c:port})
 rug(x,z+1.029,n?3.736:3.156,1.57,0,'field',{c:port,edge:brass})
 couch(l,n?-3.894:3.392,n?3.733:4.75,N,n?3.603:3.147,n?sea:port,'read','novelist')
 put('pinboard',n?3.883:-2.893,n?4.401:5.281,N,{w:3.211,h:1.433})
 plant(n?5.687:-4.482,n?3.777:4.537,0,1.797)
 resident('think',n?-2.104:2.467,n?1.416:2.239,0,'student')
}
function supply(l){
 const {put,rug,lamp,plant}=l
 costume(l,-3.384,-1.023,0,4.883,6,1,true)
 costume(l,-3.669,-4.729,0,4.129,5,3)
 rolls(l,-6.722,2.78,E,8)
 boatsign(l,7.128,-2.076,W,4)
 paddles(l,3.617,-4.616,0,7,null)
 desk(l,4.051,.717,0,3.517,walnut)
 staff(l,4.612,-.321,0,'outfitter','Trevor','The plaid dries slowly but never goes out of season.')
 put('pinboard',3.422,5.222,N,{w:3.694,h:1.411})
 line(l,-3.29,-2.573,0,3.627,'brand')
 lamp(-3.331,-.618,2.434,4.378,'dome',{c:port})
 lamp(4.016,.997,2.478,4.894,'dome',{c:spruce})
 rug(-3.401,.227,4.701,1.628,0,'woven',{c:spruce,edge:cream})
 plant(6.341,4.233,0,1.887)
 l.resident('think',-1.972,-2.822,0,'hiker')
}
function changing(l){
 const {put,lamp,rug,plant}=l
 costume(l,-4.872,-1.727,0,4.846,6,0,true)
 object(l,'lockers',-4.703,-5.099,0,6.133,.536,2.043,{n:11,c:navy})
 object(l,'lockers',4.942,-5.099,0,6.701,.539,2.038,{n:12,c:sea})
 object(l,'lockers',8.592,.638,W,6.131,.536,2.033,{n:11,c:port})
 object(l,'pierSeat',4.698,-2.287,0,3.294,.515,1.038,{n:5})
 object(l,'pierSeat',5.367,2.671,N,3.921,.518,1.027,{n:6})
 l.sit('talk',4.041,-2.254,N,'athlete')
 l.sit('phone',5.331,2.683,0,'athlete')
 put('sockline',-4.471,4.025,N,{w:5.723,n:13,y:2.537})
 put('pinboard',-8.832,2.171,E,{w:3.44,h:1.469})
 wall(l,4.928,5.341,N,'ice',4.755,1.613)
 for(const k of S)for(const x of S)lamp(k*4.922,x*2.233,2.637,4.987,'dome',{c:ink})
 rug(-4.854,-.397,4.878,1.837,0,'tile',{c:tile,edge:navy})
}
export const mainstreet={prints:caribou,works:plantWorks,bike:cycleShop,fix:copyThat,sleeves,discs:sideB,kite:kites,laundry,flock:bookshop,nook:bookshop,wool:supply,rec:changing}
