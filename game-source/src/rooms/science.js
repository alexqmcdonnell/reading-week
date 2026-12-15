import {E,N,W} from './objects.js'
import {starChamber} from '../orrery/chamber.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss} from './studio.js'
import {hands as S,move,object,wall,bookcase,couch,cafe,lounge,loungePair,staff,arcade,reading} from './fixtures.js'
function observatory(l){
 const {put,lamp,plant,rug,glow,resident,b}=l
 const big=b.id==='stars'
 const x=-b.w*.23,z=-b.d*.28,X=l.short,Z=l.deep
 object(l,'telescope',x,z,0,1.899,1.715,1.604,{big},{kind:'telescope',v:.98,gap:2.01,y:1.496})
 if(big)put('blackout',x,-Z+.659)
 else wall(l,x,-Z+.651,0,'stars',4.166,1.994,2.394)
 rug(x,z,5.628,5.257,0,'woven',{c:navy,edge:brass})
 glow(x,z,2.437,4.338,1.372)
 resident('point',x+2.041,z+.821,E,'astronomy club',{staff:true,name:big?'Malcolm':'Nell',dialogue:big?'Saturn had ears. Then we found the rings.':'Old stars here. Make new ones over there.'})
 put('stars',0,.813,0,{r:3.448})
 if(!big)put('solar',0,.813,0,{h:3.883,k:1})
 for(const k of S){
   const r=k>0?W:E
   if(k<0)wall(l,(X-.638)*k,-4.381,r,'atlas',3.167,1.638,2.33)
   bookcase(l,(X-.849)*k,.278,r,3.536,2.663,5,walnut)
   wall(l,5.052*k,Z-.656,N,k<0?'brand':big?'shore':'patch',3.267,1.647,2.183)
   for(const z of [-5.413,.889,6.498])if(z>0)lamp(5.7*k,z,3.118,5.563,'dome',{c:navy})
   plant((X-1.333)*k,-Z+1.273,0,1.877)
   plant((X-1.453)*k,Z-1.261,0,2.164)
 }
 if(big){
   reading(l,-5.933,4.883,0,4.595,walnut,'read')
   loungePair(l,6.207,5.345,E,3.739,sea,'talk',null,'astronomy club')
   put('clock',4.433,-Z+.731,0,{r:.841,y:2.455})
 }else{
   lounge(l,-5.971,6.788,N,4.327,port,'talk','astronomy club')
   reading(l,5.916,6.401,N,3.716,pine,'read')
   put('pinboard',5.339,-Z+.646,0,{w:3.529,h:1.628})
 }
 starChamber(l,big)
}
function ranger(l){
 const {put,rug,lamp,plant,glow}=l
 object(l,'tripodMap',-2.58,-2.31,0,3.243,.351,2.289,{},{kind:'map',v:.144,gap:1.48,y:1.464})
 rug(-2.578,-1.116,3.886,1.517,0,'woven',{c:spruce,edge:brass})
 glow(-2.421,-1.99,2.541,5.117,1.217)
 object(l,'cardDesk',3.206,-2.319,0,3.286,.792,1.263,{w:3.275})
 staff(l,3.17,-3.391,0,'park assistant','Chris','If you’re lost, you’ve made it to the right place.')
 put('pinboard',3.621,-5.266,0,{w:3.622,h:1.336})
 lamp(3.473,-2.181,2.496,4.678,'dome',{c:spruce})
 lounge(l,-4.772,2.615,E,2.685,sea,'read','visitor')
 plant(5.754,4.286,0,2.118)
 wall(l,6.329,1.984,W,'trees',3.713,1.689)
 wall(l,-2.929,-5.267,0,'brand',3.111,1.396)
}
export const sciences={stars:observatory,astro:observatory,ranger}
function tillman(l){
 const {put,rug,lamp,resident,plant}=l
 object(l,'lab',-5.697,6.038,0,4.732,1.119,.903,{w:4.728,live:true},{kind:'experiment',v:.048,y:1.342})
 staff(l,-6.127,4.851,0,'lab instructor','Alex Hu','The bubbles are encouraging. The marks on the ceiling less so.')
 wall(l,-5.67,3.775,0,'brand',4.512,1.694,3.189)
 lamp(-5.753,6.191,2.964,5.927,'dome',{c:ink})
 for(const k of S){
   for(let i=0;i<3;i++){
     const x=k*(5.87+i*6.247)
     object(l,'hood',x,-11.639,0,4.812,1.187,2.527,{w:4.83})
     for(let j=0;j<3;j++){
       if(i===0&&j===2&&k<0)continue
       const z=-6.473+j*6.052
       object(l,'lab',x,z,j===1?N:0,4.236,1.103,.881,{w:4.236,c:k>0?sea:navy})
       lamp(x,z,2.948,5.752,'dome',{c:ink})
       if((j+i)%2===0){
         const r=j===1?0:N
         for(const q of [-1,1]){
           const a=x+q*1.036,b=z+(j===1?-1:1)*1.016
           object(l,'chair',a,b,r,.436,.474,.687,{c:spruce})
           if(i===1&&q===1&&j!==2)l.sit('think',a,b,j===1?N:0,'lab partner')
         }
       }
     }
     put('flag',x,9.021,N,{w:1.27,y:3.991,h:1.839,c:i===0?port:spruce,id:i===1?'glass':'grand'})
   }
   for(let i=0;i<3;i++){
     const z=-6.873+i*6.416,r=k>0?W:E
     if(i===1)put('pinboard',21.828*k,z,r,{w:4.064,h:1.68})
     else object(l,'pipes',21.571*k,z,r,4.486,.476,2.194,{w:4.477})
   }
   object(l,'lockers',k*14.364,11.835,N,7.279,.54,2.031,{n:13,c:k>0?sea:steel})
   plant(k*20.571,10.877,0,2.49)
   wall(l,5.854*k,12.287,N,k===1?'atlas':'night',3.772,1.744)
   resident('carry',k*14.913,-3.883,k>0?E:W,'chemistry')
 }
 rug(0,.061,4.778,22.316,0,'tile',{c:tile,edge:sea})
 put('clock',-2.973,-12.276,0,{r:.727,y:2.367})
}
function gneiss(l){
 const {put,lamp,rug,plant,resident}=l
 const field=l.b.id==='granite',X=l.short,Z=l.deep
 const x=field?3.671:-5.749,z=field?-2.684:4.481
 object(l,'geologyBench',x,z,0,4.128,1.204,.932,{w:4.117},{kind:'rock',y:1.123,v:.197})
 lamp(x,z+.23,2.661,4.933,'dome',{c:ink})
 staff(l,x-.96,z-1.343,0,field?'field guide':'geologist',field?'Avery':'Tess',field?'If a rock splits on its own, do we still call it fieldwork?':'I shouldn’t take my work for granite. Sorry.')
 wall(l,x,z-2.328,0,'brand',3.091,1.064,field?2.682:3.041)
 const gems=[0x9a7dd0,0x5cafa4,0xd8963e,0x7695bc,0xb56759]
 if(field){
   for(let j=0;j<4;j++){
     const a=-8.471+(j%2)*4.816,b=-4.838+Math.floor(j/2)*4.992
     object(l,'mineral',a,b,0,1.83,1.825,1.616,{r:1.153,c:gems[j]})
     lamp(a,b,2.843,3.914,'dome',{c:ink})
   }
   lounge(l,7.658,4.113,N,4.476,navy,'read','rock club')
   reading(l,-6.133,4.479,0,4.201,pine,null)
   put('pinboard',-11.239,3.506,E,{w:3.282,h:1.66})
   wall(l,5.753,7.347,N,'atlas',4.165,1.924)
   plant(10.497,-6.684,0,2.074)
 }else{
   for(let j=0;j<3;j++){
     for(let i=0;i<2;i++){
       const u=5.529+i*5.13,v=-6.445+j*6.182
       object(l,'mineral',u,v,0,2.193,2.177,1.914,{r:1.337,c:gems[j+i*2],raw:i===1&&j===2})
       lamp(u,v,3.217,4.536,'dome',{c:ink})
     }
   }
   for(let j=0;j<2;j++){
     const v=-6.408+j*5.129
     object(l,'geologyBench',-7.386,v,0,6.441,1.225,.918,{w:6.41})
     lamp(-7.472,v,3.142,4.933,'tiered')
     wall(l,-13.292,v,E,j?'atlas':'trees',3.721,1.692)
   }
   put('pinboard',-8.882,9.282,N,{w:4.264,h:1.856})
   rug(0,0,4.426,17.435,0,'woven',{c:sea,edge:cream})
   resident('read',-7.581,-8.142,N,'mineralogy')
   resident('photo',5.967,3.351,N,'rock club')
   for(const k of S)plant(k*12.418,8.553,0,2.448)
 }
}
function fisheries(l){
 const {put,rug,lamp,plant,glow,resident}=l
 object(l,'aquarium',-.078,1.447,0,5.881,1.33,2.491,{w:5.873,d:1.336,top:2.451,y:.631},{kind:'tank',v:.489,gap:1.994,y:1.51})
 rug(-.075,3.525,5.988,1.919,0,'tile',{c:tile,edge:navy})
 glow(-.071,2.491,1.711,4.348,.471)
 // Keep the north-south route around the central tank, with a broad
 // bypass on either side and separate work benches in the wet lab.
 for(const k of S){
   const r=k>0?W:E
   for(let j=0;j<3;j++){
     const z=-6.407+j*6.23
     object(l,'aquarium',k*15.412,z,r,5.268,1.142,2.47,{w:5.267,d:1.14,top:2.428})
     glow(14.23*k,z,1.919,4.321,.582)
     object(l,j===0?'hood':'lab',k*9.291,z,r,3.918,1.121,j===0?2.284:.904,{w:3.908,c:navy})
     if(j>0)lamp(k*9.276,z,3.066,5.428,'dome',{c:steel})
   }
   wall(l,6.942*k,-10.291,0,k>0?'brand':'shore',4.483,1.906)
   put('pinboard',7.331*k,10.224,N,{w:3.858,h:1.748})
   plant(14.773*k,9.283,0,2.392)
   lamp(3.683*k,-5.063,3.101,4.661,'dome',{c:navy})
   lamp(3.512*k,6.875,3.031,4.903,'dome',{c:navy})
 }
 resident('point',3.866,1.892,E,'fisheries biologist',{staff:true,dialogue:'Sometimes I think the fish are studying us.'})
 resident('read',-12.636,.317,W,'marine biology')
 resident('think',13.141,-6.557,W,'freshwater ecology')
}
function birds(l){
 const {put,rug,lamp,plant,resident}=l
 const high=l.b.id==='shelter',x=high?2.261:-2.216,z=-3.413
 object(l,'hide',x,z,0,2.832,.916,1.122,{w:2.827},{kind:'bird',y:1.431,v:.153,gap:1.439})
 lamp(x+(high?1.153:-1.153),z+.437,2.386,3.773,'dome',{c:spruce})
 rug(x,z+.618,3.175,2.317,0,'field',{c:spruce,edge:brass})
 wall(l,-x,-5.342,0,'bird',2.919,1.41)
 if(high){
   lounge(l,-3.737,1.446,E,3.64,sea,'read','birding club')
   bookcase(l,5.636,1.979,W,3.537,2.227,4,oak)
   put('pinboard',-3.703,5.226,N,{w:2.721,h:1.397})
 }else{
   object(l,'aquarium',4.723,-1.898,W,3.531,1.151,2.278,{w:3.515,d:1.146})
   lounge(l,3.368,3.168,N,2.632,navy,'sip','birder',{note:true})
   bookcase(l,-5.11,1.122,E,3.137,2.368,5,oak)
 }
 resident('think',-x,-3.242,0,'naturalist',{staff:true,dialogue:high?'Some people get a lifer every hour up here. I’m still hoping for a loon.':'If it quacks a little bit like a bike bell, you’re facing the path.'})
 plant(high?-5.079:4.437,-4.374,0,1.769)
 plant(high?5.287:-4.084,4.829,0,2.217)
}
Object.assign(sciences,{till:tillman,geology:gneiss,granite:gneiss,aquatic:fisheries,pond:birds,shelter:birds})
