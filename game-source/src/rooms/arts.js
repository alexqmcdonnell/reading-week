import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,book,cup,table,legs} from './home.js'
import {hands as S,move,object,wall,bookcase,reading,couch,lounge,staff} from './fixtures.js'
import {divider} from './lodge.js'
import {work,rolls} from './mainstreet.js'
const {cos,sin,PI,max,min}=Math
function birds(s,o){
 // A hinged flight of tin loons, cut from scraps saved at the woodshop.
 const h=o.h||3.214,k=o.k||1
 s.turn(0,h-.07,0,.017,.017,s.b.ceiling-h+.073,6,ink)
 s.moving(0,h-.044,0,(m,t,b)=>{
   m.rotation.y=b+t*.279
   m.rotation.z=.035*sin(t*1.63)
 },q=>{
   for(let i=0;i<6;i++){
     const a=i*tau/6,r=k*(i%2?1.322:2.041),x=r*cos(a),z=r*sin(a),h=-.503-.167*(i%3)
     q.pole([0,0,0],[x,0,z],.015,brass,5)
     q.pole([x,0,z],[x,h,z],.006,steel,4)
     q.at(x,z,-a,()=>{
       const col=i%2?sea:navy
       q.oval(0,h,0,.113,.071,.281,col,8)
       q.oval(0,h+.081,.218,.087,.094,.082,ink,7)
       q.pole([0,h+.087,.233],[0,h+.077,.422],.04,brass,6,.004)
       for(const u of S){
         q.oval(u*.062,h+.104,.251,.018,.017,.017,cream,5)
         const p=[u*.013,h+.023,.158],v=[u*.163,h+.148,.117],w=[u*.516,h+.173,-.203],b=[u*.061,h-.008,-.146]
         q.q(p,v,w,b,col);q.q(p,b,w,v,col)
         q.pole(v,w,.017,cream)
         q.pole([u*.136,h+.077,-.005],[u*.218,h+.126,-.079],.017,brass)
       }
     })
   }
 })
}
function dryingLine(s,o){
 const w=o.w||3.673,h=o.h||2.523,n=o.n||6
 let p=[-w/2,h,0]
 for(const k of S){
   s.pole([k*w*.5,h,0],[k*w*.5,s.b.ceiling,0],.009,ink,4)
 }
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*w/n,y=h-.194*sin(PI*(j+.5)/n)
   s.pole(p,[x,y,0],.009,walnut,4)
   p=[x,y,0]
   s.box(x,y-.174,.014,w/n*.846,.357,.017,paper)
   s.picture(x,y-.149,.031,w/n*.752,.226,choice(s,['trees','night','grand','shore','bike','fall','flower','loon','atlas']),null,.062)
   s.box(x-.066,y+.009,.043,.029,.093,.029,ash)
 }
 s.pole(p,[w*.5,h,0],.009,walnut,4)
}
function shades(s,o){
 const w=o.w||4.131,h=.833
 table(s,{w,h,d:1.177,c:walnut})
 for(let j=-1;j<=1;j++){
   const x=j*w*.306
   s.box(x,h+.049,.036,w*.264,.084,.758,j%2?sea:clay)
   s.box(x,h+.092,.032,w*.235,.017,.682,0x2a3440)
   s.box(x,h+.107,.054,.521,.014,.369,paper)
   for(let i=0;i<4;i++)s.box(x+.068*(i-1.5),h+.117,.046,.052,.009,.211,navy)
 }
}
function lumber(s,o){
 const n=o.n||4,w=o.w||3.476
 s.spot(0,.014,w*.714,.775,.624)
 for(const k of S)s.box(k*w*.394,.784,-.37,.099,1.496,.088,ink)
 for(let i=0;i<n;i++){
   const h=.226+i*.356
   for(const k of S)s.box(w*k*.394,h,0,.081,.079,.916,steel)
   for(let j=0;j<3;j++){
     const u=w-.368*s.rnd()
     s.box((s.rnd()-.5)*.227,h+.088+.081*j,.017,u,.073,.641-.046*j,choice(s,[ash,oak,pine]),WOOD)
   }
 }
}
function shavings(s,o){
 for(let i=0;i<65;i++){
   const x=s.rnd()*1.678-.839,z=s.rnd()*.733-.373,a=s.rnd()*tau,u=.047*cos(a),v=.047*sin(a)
   s.q([x-u,.058,z-v],[x-v,.045,z+u],[x+u,.051,z+v],null,choice(s,[cream,oak,pine]),WOOD)
 }
}
function rose(s,o){
 const r=o.r||1.55
 s.box(0,2.084,-.083,.097,4.132,.124,walnut,WOOD)
 s.round(0,2.159,0,r,0,navy,41)
 s.round(0,2.159,.027,r*.995,r*.933,brass,42)
 for(let j=0;j<18;j++){
   const a=tau*j/18,b=a+.297
   s.round(0,2.159,.051,r*.864,r*.264,[0xd97959,0xd18839,0x499889,0x50799e][j%4],7,FLATINK,.471,a,b)
   s.round(r*.624*cos(a+.146),2.159+r*.624*sin(a+.146),.08,.072,0,cream,8,FLATINK,.673)
 }
 s.round(0,2.159,.073,r*.209,0,honey,15,FLATINK,.748)
 s.round(0,2.159,.083,r*.16,0,cream,15,FLATINK,.84)
}
export const artsCollection={birds,dryingLine,shades,lumber,shavings,rose}

export const easel=(l,x,z,r,id,w=1.437,kind)=>object(l,'easel',x,z,r,w+.148,.537,2.06,{w,id},kind?{kind,y:1.544,v:.196,gap:1.539}:null)
export const brushes=(l,x,z,r,w=3.191,kind)=>object(l,'paintbench',x,z,r,w,.953,.878,{w},kind?{kind,v:.206,y:.923}:null)
export const upright=(l,x,z,r,c=walnut)=>object(l,'organ',x,z,r,2.421,.975,1.419,{c},{kind:'music',v:.289,y:1.031})
export const camera=(l,x,z,r,kind)=>object(l,'camera',x,z,r,1.294,1.167,1.648,{},kind?{kind,v:.667,y:1.625,gap:1.744}:null)
export const pew=(l,x,z,r,w=3.483)=>object(l,'pew',x,z,r,w,.529,1.071,{w})
function gallery(l){
 const {put,rug,lamp,plant,resident}=l
 const subjects=['shore','trees','night','fall','grand','flower']
 put('birds',0,-1.581,0,{h:3.979,k:1.266})
 put('stars',0,-1.582,0,{r:2.832})
 for(let j=0;j<3;j++){
   const z=-5.744+j*5.739
   for(const k of S){
     wall(l,14.823*k,z,k<0?E:W,subjects[j+(k>0?3:0)],3.626,2.109,2.05)
     lamp(11.152*k,z,3.127,5.419,'dome',{c:k>0?walnut:port})
   }
   easel(l,-11.826,z,E,subjects[j+3],1.706)
   brushes(l,-7.581,z,E,3.321)
 }
 easel(l,-4.336,3.697,0,'shore',2.221,'paint')
 lamp(-4.271,4.263,3.146,4.797,'dome',{c:ink})
 rug(-4.462,4.366,3.478,2.851,0,'woven',{c:port})
 resident('point',-4.813,2.418,N,'artist in residence',{staff:true,name:'Harper',dialogue:'I asked for a still life and they gave me a goose.'})
 for(let j=0;j<4;j++){
   const x=6.362+(j%2)*5.182,z=-4.529+Math.floor(j/2)*8.577
   divider(l,x,z,0,3.362,2.673,j%2?navy:spruce)
   for(const k of S)put('poster',x,z+k*.081,k>0?0:N,{w:2.764,h:1.479,y:1.617,id:subjects[(j+(k>0?2:0))%6],fixed:true})
 }
 resident('photo',7.317,-1.829,N,'visitor')
 resident('think',10.114,1.423,N,'student')
 resident('talk',-9.79,-2.452,0,'artist')
 plant(-13.887,-7.391,0,2.159)
 plant(13.671,7.541,0,2.213)
 put('dryingLine',-6.551,-4.328,0,{w:7.154,h:3.273,n:9})
 wall(l,7.687,-8.31,0,'brand',4.224,1.843)
}
function hush(l){
 const {put,rug,lamp,plant,resident,sit}=l
 // Sightline to the organ from the street, two wide aisles around the
 // pipe case. The passage behind opens back onto the lakeside path.
 object(l,'organ',0,-3.243,0,3.911,1.182,3.989,{full:true},{kind:'organ',v:.35,gap:1.432,y:1.048})
 l.glow(0,-2.983,1.469,4.147,1.181)
 rug(0,1.753,3.589,8.418,0,'woven',{c:port,edge:brass})
 for(const k of S){
   for(let i=0;i<3;i++){
     const z=-.442+2.167*i
     pew(l,4.978*k,z,N,4.245)
     if(i===0)sit('think',4.802*k,z,0,'choir')
     if(i===2)l.mark('seat',4.613*k,z,N,.979,.654,{seat:{...l.at(4.613*k,z,0),height:.475}})
   }
   for(const z of [-4.096,1.221,5.548])lamp(4.716*k,z,3.198,5.933,'tiered')
   put('rose',8.821*k,-1.862,k>0?W:E,{r:1.632})
   put('flag',8.581*k,3.097,k>0?W:E,{w:1.811,h:2.713,y:4.176,id:'loon',c:port})
   wall(l,k*5.571,-6.813,0,k<0?'night':'grand',3.848,1.916)
   plant(7.926*k,5.919,0,2.149)
 }
 lamp(0,3.147,3.139,5.341,'tiered')
 resident('read',2.419,-3.27,E,'choir director',{staff:true,dialogue:'The pipes take a second to catch up to you. Like I do.'})
}
function pressBox(l){
 const {put,rug,lamp,plant,resident}=l
 camera(l,-4.446,-1.831,0,'camera')
 object(l,'shades',4.544,-2.432,0,4.211,1.128,.861,{w:4.227})
 object(l,'shades',5.755,2.003,N,3.611,1.186,.882,{w:3.612})
 put('dryingLine',4.861,-3.113,0,{w:5.363,h:2.446,n:9})
 put('dryingLine',5.817,2.863,N,{w:4.621,h:2.727,n:7})
 wall(l,-4.711,-6.326,0,'brand',3.978,1.853)
 put('pinboard',3.83,-6.332,0,{w:3.861,h:1.727})
 put('clock',8.827,1.817,W,{r:.659,y:2.422})
 reading(l,-5.263,4.021,N,3.63,oak,'read')
 lamp(-4.423,-1.282,3.039,4.868,'dome',{c:ink})
 lamp(4.839,-2.527,3.008,4.367,'dome',{c:port})
 lamp(5.983,2.507,3.291,4.659,'dome',{c:port})
 rug(-4.443,-1.432,3.132,2.996,0,'field',{c:navy,edge:cream})
 resident('point',-5.973,-1.711,W,'press photographer',{staff:true,dialogue:'Hold very still. I can only afford another forty-six shots.'})
 plant(-8.278,-5.757,0,2.012)
}
function woodshop(l){
 const {put,rug,lamp,plant,resident}=l
 work(l,1.46,-2.34,0,4.376,true)
 work(l,-5.698,-1.174,E,3.647)
 work(l,6.974,-1.381,W,3.786)
 for(const k of S){
   object(l,'lumber',4.296*k,-6.278,0,5.262,.824,1.446,{w:5.259,n:4})
   lamp(k*5.524,-1.323,2.681,4.412,'dome',{c:ink})
 }
 put('shavings',3.189,-1.463)
 put('shavings',-4.691,-.937,E)
 put('shavings',6.074,-.171,W)
 lamp(1.669,-1.983,2.616,4.019,'dome',{c:copper})
 object(l,'table',-4.671,3.991,0,4.584,1.454,.869,{w:4.588,h:.869,d:1.453,c:ash,read:true})
 object(l,'lumber',6.024,5.479,N,4.492,.824,1.451,{w:4.461,n:4})
 put('pinboard',-8.836,4.043,E,{w:3.577,h:1.533})
 wall(l,1.466,-4.127,0,'brand',3.617,1.043,2.676)
 wall(l,4.922,6.811,N,'trees',3.892,1.387,2.372)
 resident('think',-.291,-1.164,0,'woodworker',{staff:true,name:'Geordie',dialogue:'The spoon was in there already. We’re taking off the parts you don’t need.'})
 resident('read',-4.778,2.644,N,'design student')
}
function retreat(l){
 const {put,rug,lamp,plant,resident}=l
 brushes(l,-2.41,-1.038,0,3.628,'art')
 easel(l,4.261,-3.989,0,'lake',1.866)
 easel(l,5.779,-.414,W,'night',1.479)
 object(l,'sewing',-3.131,-4.726,0,3.481,.911,.856,{w:3.487})
 rolls(l,-6.42,-1.904,E,10)
 rolls(l,3.782,4.737,N,9)
 lounge(l,-4.414,3.816,N,2.995,sea,'read','craft circle')
 wall(l,3.884,-6.313,0,'brand',3.182,1.631)
 wall(l,6.773,3.433,W,'flower',2.791,1.613)
 put('dryingLine',-2.756,-2.719,0,{w:5.033,h:2.833,n:7})
 lamp(-2.468,-.667,2.473,4.379,'dome',{c:spruce})
 lamp(3.668,-1.333,2.597,4.447,'dome',{c:port})
 rug(-2.527,.009,3.706,1.361,0,'woven',{c:navy,edge:cream})
 staff(l,-2.672,-2.218,0,'studio guide','Meena','Leave a little paper showing for the clouds.')
 plant(5.261,5.326,0,2.173)
}
export const artsVenues={gallery,chapel:hush,press:pressBox,corral:woodshop,retreat}
