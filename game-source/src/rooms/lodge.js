// Residence houses. Every front desk is wired into its own club or
// study space. Kitchen clutter, patched bedding and reference shelves
// sit in smaller rooms off a generous straight-through common hall.
import {decorate,finchArt} from './finch.js'
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,book,openBook,banker,cup,table} from './home.js'
import {hands as S,move,object,wall,bookcase,reading,couch,lounge,loungePair,cafe,staff,arcade} from './fixtures.js'
import {canoes,rings,boatsign,paddles} from './harbour.js'
import {vinyl} from './mainstreet.js'
const {PI}=Math
function cot(s,o){
 const w=o.w||2.107,c=o.c||port
 s.spot(0,.038,w*.716,.866,.658)
 legs(s,0,.028,0,w,.441,.965,.079,walnut)
 s.box(0,.342,0,w,.201,.927,oak,WOOD)
 s.box(-w*.47,.564,0,.11,.781,1.029,walnut,WOOD)
 s.cushion(0,.489,0,w-.165,.167,.934,cream,LINEN,.056)
 s.cushion(.227,.568,0,w-.64,.174,.985,c,LINEN,.059)
 s.cushion(-w*.321,.632,-.023,.389,.157,.761,paper,LINEN,.079)
 for(let j=0;j<11;j++)s.box(-w*.232+j*.132,.658,0,.016,.012,.912,j%2?honey:cream)
 for(const j of S){
   s.box(.222,.661,.261*j,w-.734,.009,.067,j>0?navy:sea)
   s.box(.222,.666,.276*j,w-.739,.005,.018,honey)
 }
 s.box(.217,.469,.47,w-.637,.231,.042,c,LINEN)
 for(let j=0;j<10;j++)s.box(-w*.226+j*.144,.462,.495,.022,.211,.018,j%2?honey:cream)
}
function partition(s,o){
 const w=o.w||3.7,h=o.h||2.459
 s.spot(0,0,w*.703,.622,.517)
 s.box(0,h*.482,0,w,h*.96,.084,o.c||spruce,WOOD)
 s.box(0,h-.037,0,w+.091,.074,.129,oak,WOOD)
 for(const k of S)s.box(k*(w*.5-.053),h*.52,0,.094,h,.123,walnut,WOOD)
 for(const j of [0,1])s.box(0,.144+j*.606,0,w,.079,.12,pine,WOOD)
}
function radiator(s,o){
 const n=o.n||14
 s.spot(0,.01,n*.087,.383)
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.112
   s.cushion(x,.436,0,.093,.676,.231,steel,FLATINK,.026)
   s.box(x,.446,.122,.046,.534,.018,tile)
 }
 for(const k of S){
   s.pole([-n*.06,.45+k*.236,0],[n*.06,.45+k*.236,0],.031,ink)
   s.turn(n*.058*k,.021,0,.037,.036,.683,7,steel)
 }
 s.turn(n*.058,.695,0,.064,.062,.042,8,copper)
}
function signIn(s,o){
 const w=o.w||3.863,h=1.003
 s.spot(0,0,w*.697,.783,.557)
 s.box(0,.506,0,w-.102,.958,.846,o.c||spruce,WOOD)
 s.box(0,.097,0,w-.064,.097,.913,walnut,WOOD)
 s.box(0,.974,0,w+.094,.069,.984,oak,WOOD)
 s.picture(0,.546,.436,w*.532,.551,'brand',brass)
 openBook(s,-.169,h,.141,1.459)
 banker(s,w*.281,h,.052)
 for(let j=0;j<3;j++)book(s,-w*.297,h+.053*j,.127-.061*j,.318,.24,choice(s))
 s.turn(.381,h,.107,.068,.074,.136,9,navy)
 for(let j=0;j<4;j++)s.pole([.376,h+.065,.104],[.317+.031*j,h+.231,.091],.009,j%2?port:honey)
}
export function divider(l,x,z,r,w,h=2.38,c=spruce){
 object(l,'partition',x,z,r,w,.107,h,{w,h,c})
}
export function sleeping(l,x,z,r,c){
 object(l,'cot',x,z,r,2.183,.945,.679,{w:2.221,c})
 l.lamp(...move(x,z,r,-.693,.32),2.327,3.765,'small',{c})
}
export function signbook(l,x,z,r,c,kind='journal'){
 object(l,'signIn',x,z,r,3.865,.912,1.087,{c},{kind,y:1.098,v:.177})
}
function cubby(l,x,z,r,n=5,c=sea){
 object(l,'lockers',x,z,r,n*.551,.529,2.027,{n,c})
}
function hearth(l,x,z,r=0,c=spruce){
 object(l,'kitchen',x,z,r,4.221,.727,1.147,{w:4.224,c})
 const [a,b]=move(x,z,r,0,.106)
 l.glow(a,b,1.854,4.628,.841)
}
function pennants(l,k,c=port){
 const {put,b,short:X,deep:Z}=l
 for(let j=0;j<3;j++)put('flag',k*(X-.634),-Z*.577+j*Z*.557,k>0?W:E,{w:1.267,h:2.028,y:b.ceiling-.426,c:j===1?navy:c,id:j===1?'grand':'loon'})
}
function apron(l,c,paint,w=3.267){
 const {put,rug,lamp,short:X,deep:Z,b}=l
 rug(0,.075,w,2*Z-1.625,0,'field',{c,edge:cream})
 for(const k of S){
   lamp(0,Z*.594*k,b.ceiling-.917,5.889,'tiered')
   wall(l,X*.612*k,Z-.637,N,k<0?'brand':paint,3.542,1.785,2.312)
 }
 put('pinboard',b.id==='finch'?4.429:X*.689,-Z+.688,0,{w:3.739,h:1.477})
 put('clock',-X*.699,-Z+.609,0,{r:.637,y:2.646})
}
function finch(l){
 const {put,rug,plant,lamp,resident}=l
 apron(l,port,'flower')
 // A conservatory common room built for an ornithology club.
 arcade(l,-5.678,-1.699,0,port)
 divider(l,-5.681,-2.896,0,3.959,2.477,sea)
 put('poster',-5.665,-2.799,0,{id:'bird',w:2.673,h:.623,y:2.054,fixed:true})
 lamp(-5.81,-.976,2.681,4.798,'dome',{c:spruce})
 object(l,'orchids',-8.241,-6.419,0,4.168,.839,.848,{w:4.162,n:5})
 object(l,'planting',-13.846,-1.106,E,5.011,.957,1.032,{w:5.012,n:6})
 decorate(l)
 loungePair(l,-10.64,4.699,0,3.821,sea,'talk','read','birding club')
 couch(l,-5.021,5.942,N,3.09,port,'player')
 reading(l,4.879,3.632,0,3.611,oak,null)
 loungePair(l,9.666,4.671,E,3.926,port,'read',null,'residence')
 hearth(l,13.918,3.916,W,sea)
 cubby(l,5.131,.291,0,5,navy)
 resident('think',-11.838,-2.274,E,'naturalist')
 wall(l,-14.812,4.878,E,'glass',2.664,1.428)
 plant(-3.48,-2.692,0,2.363)
 plant(13.817,7.046,0,2.014)
}
function eden(l){
 const {put,plant,lamp,rug,resident}=l
 apron(l,spruce,'trees')
 reading(l,5.562,3.944,0,3.995,pine,'read','study')
 reading(l,10.992,3.963,0,3.697,oak,null)
 rug(8.092,4.32,10.412,4.216,0,'woven',{c:sea,edge:brass})
 for(const z of [-5.619,-1.673]){
   bookcase(l,7.982,z,0,8.432,2.276,4,walnut)
   lamp(8.11,z+.929,3.136,5.672,'dome',{c:ink})
 }
 pennants(l,1,spruce)
 loungePair(l,-9.521,3.968,E,4.017,navy,'talk','think','study group')
 object(l,'globe',-4.616,1.183,0,1.321,1.337,2.118,{r:.651,y:1.321})
 couch(l,-5.112,-6.489,0,3.539,sea,'player')
 hearth(l,-13.941,-3.268,E,spruce)
 cafe(l,-9.874,-3.753,0,port,'sip')
 for(const k of S)plant(k*13.374,6.819,0,2.061)
 put('vane',-7.381,0,0,{h:3.499})
}
function harvey(l){
 const {put,rug,lamp,plant,resident}=l
 apron(l,navy,'grand')
 signbook(l,-6.003,3.326,0,navy)
 staff(l,-7.016,2.149,0,'house captain','Cyril','Guest book on the counter. Leave something someone can build.')
 lamp(-6.226,3.391,2.819,4.742,'dome',{c:copper})
 cubby(l,-11.588,1.845,E,8,steel)
 object(l,'pipes',-13.861,-4.553,E,4.431,.449,2.153,{w:4.449})
 reading(l,-7.873,-4.627,0,5.276,oak,'read')
 object(l,'globe',4.341,-5.753,0,1.748,1.717,2.39,{r:.818,y:1.464})
 object(l,'solar',8.317,-4.317,0,{h:3.789,k:.937})
 object(l,'stars',8.314,-4.317,0,{r:2.944})
 loungePair(l,9.684,3.482,0,4.498,sea,'sip','talk','engineering')
 couch(l,-10.675,7.693,N,3.619,port,'player')
 hearth(l,13.838,-3.044,W,navy)
 for(const k of S)plant(13.29,k*7.511,0,2.266)
 plant(-3.383,3.277,0,2.017)
}
function lark(l){
 const {put,lamp,plant,rug,resident}=l
 apron(l,port,'night')
 reading(l,-5.853,-.708,0,4.071,oak,'read','study')
 vinyl(l,-9.751,-5.416,0,5)
 vinyl(l,-10.944,.063,E,4)
 object(l,'organ',5.645,-6.011,0,2.496,.956,1.337,{c:walnut})
 object(l,'pew',5.661,-4.82,N,2.136,.459,1.013,{w:2.109})
 bookcase(l,10.969,-4.419,W,4.761,2.364,4,walnut)
 wall(l,5.675,-8.334,0,'tunes',3.579,1.911,2.244)
 lamp(5.637,-5.678,2.897,4.551,'dome',{c:port})
 loungePair(l,8.432,3.661,E,4.194,port,'talk','sip','music club')
 resident('play',4.219,2.011,W,'guitar club')
 couch(l,-6.131,5.944,N,3.379,sea,'player')
 plant(-3.467,6.183,0,2.154)
 hearth(l,-12.055,4.67,E,sea)
 put('bunting',0,-2.373,0,{w:19.481,n:41,fall:.641,y:4.18,c:port})
}
function tuck(l){
 const {put,lamp,rug,plant,resident}=l
 apron(l,sea,'shore')
 arcade(l,6.714,1.761,W,navy)
 divider(l,7.889,1.863,W,3.982,2.643,navy)
 put('poster',7.792,1.863,W,{id:'camp',w:3.018,h:.728,y:2.111,fixed:true})
 lamp(5.21,1.706,2.963,4.374,'dome',{c:port})
 canoes(l,-10.423,-7.858,0,2)
 canoes(l,-14.454,-3.508,E,3)
 boatsign(l,-5.602,-8.761,0)
 loungePair(l,-8.267,-1.09,E,3.853,port,'read','talk','rowing club')
 loungePair(l,-11.882,5.684,0,4.153,sea,'sip',null,'rowing club')
 reading(l,7.904,-5.261,0,4.191,oak,'read')
 couch(l,5.631,8.581,N,4.694,navy,'player')
 hearth(l,15.553,4.945,W,spruce)
 kits(l)
 function kits(l){
   cubby(l,13.662,-4.787,W,9,sea)
   cubby(l,11.029,-4.765,E,9,navy)
 }
 rings(l,16.294,.311,W)
 rings(l,-16.287,5.742,E)
 plant(-5.741,7.691,0,2.149)
 plant(14.737,8.873,0,2.103)
 for(const k of S)lamp(k*11.941,k*6.011,3.187,5.986,'dome',{c:copper})
}
function pineCommon(l){
 const {put,plant,lamp,rug,resident}=l
 apron(l,spruce,'trees')
 reading(l,5.742,5.821,0,4.018,pine,'read','study')
 reading(l,11.768,5.813,0,4.053,pine,null)
 reading(l,5.753,-1.815,0,4.039,oak,'think')
 reading(l,11.662,-1.969,0,4.018,oak,null)
 for(let j=0;j<3;j++){
   const x=5.34+4.139*j
   bookcase(l,x,-7.883,0,3.941,2.613,5,oak)
 }
 hearth(l,-8.683,-9.892,0,spruce)
 cafe(l,-6.442,-6.544,0,sea,'sip')
 cafe(l,-11.592,-6.622,0,port)
 loungePair(l,-9.196,3.359,0,4.521,sea,'read',null,'forestry club')
 object(l,'planting',-14.167,.249,E,5.403,1.017,1.161,{w:5.394,n:6})
 couch(l,-4.711,7.543,N,3.401,port,'player')
 wall(l,-16.296,6.348,E,'flower',3.993,2.276)
 plant(-15.544,-9.637,0,2.362)
 plant(15.53,9.373,0,2.476)
 put('vane',-8.628,-1.483,0,{h:3.263})
}
function gannet(l){
 const {put,lamp,rug,plant,resident}=l
 apron(l,sea,'bird')
 signbook(l,7.311,5.731,0,spruce)
 lamp(7.566,6.063,2.994,5.273,'dome',{c:copper})
 staff(l,7.826,4.513,0,'field coordinator','Kit','Nobody writes up the birds that got away.')
 object(l,'tripodMap',5.839,-1.028,0,3.297,.418,2.142,{})
 object(l,'tripodMap',10.72,-1.212,0,3.296,.416,2.126,{})
 cubby(l,14.393,2.846,W,13,navy)
 object(l,'hide',9.212,-7.018,0,4.527,1.001,1.335,{w:4.526})
 reading(l,-6.742,-5.428,0,4.456,oak,'think')
 reading(l,-12.411,-5.487,0,4.375,walnut,null)
 loungePair(l,-9.642,4.523,0,4.921,navy,'read','talk','biology club')
 hearth(l,-16.612,4.679,E,spruce)
 couch(l,11.832,9.232,N,3.967,sea,'player')
 plant(16.134,-8.532,0,2.279)
 plant(-14.464,9.933,0,2.054)
 lamp(9.386,-5.211,3.291,6.27,'tiered')
 lamp(13.613,3.952,3.199,4.874,'dome',{c:spruce})
}
function covert(l){
 const {put,rug,lamp,plant,resident}=l
 arcade(l,-4.638,-3.786,0,0x345674)
 wall(l,-4.563,-7.773,0,'night',4.781,2.108,1.899)
 divider(l,-4.686,-5.619,0,3.496,2.376,navy)
 put('poster',-4.694,-5.549,0,{id:'ice',w:2.277,h:1.071,y:1.566,fixed:true})
 loungePair(l,-7.116,3.837,E,3.718,port,'talk','phone','games club')
 loungePair(l,6.419,-3.702,0,4.477,sea,'talk',null,'games club')
 object(l,'kitchen',10.773,2.886,W,4.066,.733,1.034,{w:4.082,c:navy})
 cafe(l,5.241,4.611,E,spruce)
 put('pinboard',-11.218,-3.323,E,{w:3.891,h:1.528})
 wall(l,6.311,7.819,N,'brand',3.79,1.411)
 put('bunting',0,.411,0,{w:18.679,n:39,fall:.312,y:3.169,c:port})
 for(const k of S)lamp(-4.551+k*1.991,-2.437,2.376,4.169,'dome',{c:port})
 rug(-4.551,-2.932,4.698,4.581,0,'woven',{c:navy,edge:brass})
 plant(-10.716,6.835,0,1.898)
 resident('talk',-2.998,-3.499,E,'games club',{staff:true,dialogue:'The house record is suspiciously round. Give it a go.'})
}
function reef(l){
 const {put,lamp,plant,rug}=l
 apron(l,navy,'lake')
 reading(l,-6.227,3.77,0,4.019,oak,'read','study')
 object(l,'aquarium',6.228,-3.915,0,4.691,1.187,2.373,{w:4.692})
 loungePair(l,7.821,2.647,0,4.747,sea,'talk','read','freshwater ecology')
 bookcase(l,-11.948,.746,E,4.781,2.344,5,oak)
 couch(l,-6.797,-4.848,0,4.246,spruce,'player')
 cubby(l,11.719,-3.039,W,9,sea)
 rings(l,-12.861,-4.84,E)
 plant(3.009,-4.312,0,1.782)
 plant(-11.944,5.839,0,1.921)
 lamp(-6.642,-3.723,2.991,5.792,'tiered')
}
export const residences={finch,eden,harvey,lark,tuck,common:pineCommon,gannet,covert,reef}
export const lodgeArt={...finchArt,cot,partition,radiator,signIn}
