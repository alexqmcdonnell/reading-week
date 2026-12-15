// An open stage and a little cut-paper lake. Three painted flats ride on
// different battens and the club's old velvet tabs part for a short loop.
import {E,N,W} from './objects.js'
import {drape} from './drape.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
const {sin,cos,max,min,abs,floor}=Math
const sides=[-1,1]
function theatre(s){
 const state=s.room.plan.g.rooms?.show
 const closed=()=>state?.open!=null
 const cues=(t,name)=>{
   if(closed())return max(0,min(1,state[name]||0))
   const a=(t%25)/25
   return name==='open'?min(1,max(0,sin(Math.PI*a)*3.7-.38)):
     name==='moon'?min(1,a*2.16):name==='boat'?a:
       max(0,min(1,(a-.16)*1.38))
 }
 s.box(0,.035,.015,12.57,.019,3.868,walnut,WOOD,'t')
 s.box(0,.042,1.869,12.651,.018,.081,brass)
 s.box(0,1.834,-1.919,12.08,3.659,.121,0x132b4c,LINEN)
 s.box(0,1.666,-1.844,9.926,3.253,.03,navy,LINEN,'f',.186)
 for(let j=0;j<83;j++){
   const x=s.rnd()*9.342-4.671,y=1.027+s.rnd()*2.213
   s.round(x,y,-1.813,.008+s.rnd()*.019,0,j%4?cream:honey,5,FLATINK,.68)
 }
 // The tabs mask the resetting end of the tracks.
 s.moving(0,0,-1.783,(m,t)=>{
   const p=cues(t,'moon')
   m.position.x=-3.5+2*p;m.position.y=.6+p*2.03
 },q=>{
   q.round(0,0,0,.602,0,honey,38,FLATINK,.706)
   q.round(0,0,.005,.548,0,cream,38,FLATINK,1)
   q.round(-.101,.029,.009,.494,0,navy,38,FLATINK,.278)
   for(let j=0;j<5;j++)q.round(-.124+.253*sin(j),.152*cos(j*2),.017,.021,0,cream,6,FLATINK,.64)
 })
 for(let k=0;k<2;k++){
   const z=-1.719+k*.067,c=k?0x11534f:0x976479
   let y=1.121
   for(let j=0;j<26;j++){
     const x=-5.2+.4*j,h=1.271-.367*k+.192*sin(j*.673)+.256*cos(j*.431+k*1.91)+s.rnd()*.317
     s.q([x,.1,z],[x+.4,.1,z],[x+.4,h,z],[x,y,z],c,FLATINK,null,.37)
     y=h
   }
 }
 for(let j=0;j<22;j++){
   const x=2.76+s.rnd()*2.3,h=.375+s.rnd()*1.235
   s.q([x-.243,.782,-1.636],[x+.243,.782,-1.636],[x,.782+h,-1.636],null,ink)
 }
 s.box(0,.406,-1.53,10.641,.771,.042,0x2c9291,FLATINK,'f',.44)
 for(let j=0;j<46;j++){
   const x=s.rnd()*9.615-4.817,y=s.rnd()*.32+.437
   s.panel(x,y,-1.502,s.rnd()*.351+.126,.017,j%3?tile:brass,FLATINK,.209)
 }
 s.moving(0,0,-1.243,(m,t)=>{
   m.position.x=-3.5+7*cues(t,'boat')
   m.position.y=.626+.061*sin(t*3.36)
   m.rotation.z=.068*sin(t*2.693)
 },q=>{
   q.box(0,.662,0,.042,1.243,.055,walnut)
   q.cut([-.619,.242],[-.055,.242],[-.063,1.144],null,.021,.041,paper)
   q.cut([.06,.241],[.598,.241],[.062,1.23],null,.021,.041,cream)
   q.cut([.019,1.21],[.037,1.383],[-.467,1.296],null,.074,.037,port)
   q.cut([-.557,-.141],[.607,-.141],[.89,.172],[-.821,.172],.115,.11,clay)
   q.line(0,.162,.181,1.711,.051,brass)
   for(let i=-2;i<=2;i++)q.round(i*.229,.012,.179,.059,0,ink,7)
 })
 s.moving(0,0,-.969,(m,t)=>{
   const p=cues(t,'bird')
   m.position.x=3.5-7*p
   m.position.y=1.84+.434*sin(Math.PI*p)+.049*sin(t*4.911)
   m.rotation.z=.124*sin(t*2.4)
 },q=>{
   q.cut([-.572,.055],[.021,-.083],[.21,.024],[-.313,.089],0,.074,cream)
   q.cut([-.181,.017],[.042,-.017],[.23,.434],null,.086,.06,paper)
   q.round(-.426,.093,.035,.118,0,ink,10)
   q.round(-.438,.103,.038,.033,0,cream,7,FLATINK,.68)
   q.round(-.449,.104,.041,.018,0,port,7,FLATINK,.29)
   q.cut([-.46,.068],[-.483,.128],[-.706,.122],null,.07,.032,honey)
   q.cut([.131,.051],[.38,-.108],[.352,.107],null,.028,.053,navy)
 })
 for(let j=0;j<29;j++){
   const x=-5.16+j*.362
   s.round(x,.334,-.869,.245,0,j%2?0x27697d:0x326780,12)
   s.round(x,.336,-.861,.214,0,sea,12)
 }
 s.box(0,.206,-.786,10.237,.324,.03,sea,FLATINK,'f',.34)
 for(const k of sides){
   s.moving(0,0,-.317,(m,t)=>{
     const p=cues(t,'open');m.position.x=k*4.843*p;m.scale.x=1-p;m.visible=p<.994
   },q=>{
     for(let j=0;j<42;j++){
       const a=j*2.47,b=a+2.47,x=k*j*.12,X=k*(j+1)*.12
       const z=.108*sin(a)-.128,Z=.108*sin(b)-.128
       const A=[x,.032,z],B=[X,.032,Z],C=[X,3.391,Z],D=[x,3.391,z]
       if(k>0)q.q(A,B,C,D,j%2?port:0x722543,LINEN)
       else q.q(B,A,D,C,j%2?port:0x722543,LINEN)
     }
     q.box(0,1.688,.01,.049,3.354,.052,honey)
   })
   s.box(k*5.478,1.904,0,1.335,3.769,.632,ink,WOOD)
   s.box(k*5.478,1.963,.362,1.276,3.811,.114,port,LINEN)
   drape(s,k*5.704,.099,.581,1.287,3.391,k,port,23)
   for(let i=0;i<4;i++){
     const x=k*(5.83+.186*i)
     s.box(x,1.939,.422,.108,3.716-i*.136,.146,i%2?brass:copper)
     s.box(x,.467,.451,.238,.872,.314,walnut,WOOD)
     s.box(x,.882,.452,.247,.086,.351,brass)
   }
   for(let i=0;i<9;i++){
     const x=k*(4.989+.112*i)
     s.pole([x,3.444,.49],[k*6.38,3.711+i*.029,.458],.023,brass)
   }
   for(let j=0;j<7;j++)s.round(k*6.027,1.181+j*.311,.517,.051,0,honey,9,FLATINK,.83)
 }
 s.box(0,3.733,.023,12.527,.913,.777,ink,WOOD)
 s.box(0,3.748,.42,11.533,.814,.093,port,LINEN)
 for(let i=-5;i<=5;i++){
   const x=i*1.058
   s.round(x,3.635,.47,.539,0,port,18,LINEN,0,Math.PI,tau)
   s.round(x,3.635,.481,.511,.488,brass,18,FLATINK,0,Math.PI,tau)
 }
 for(const h of [3.728,3.915,4.142])s.box(0,h,.48,11.906,.062,.05,brass)
 s.picture(0,3.771,.551,3.54,.852,'play',brass,.43)
 for(let i=-8;i<=8;i++){
   const x=i*.57
   s.turn(x,.061,1.682,.124,.082,.079,7,ink)
   s.oval(x,.133,1.682,.072,.042,.072,cream,7,.9)
 }
}
function seats(s,o){
 for(let j=0;j<o.n;j++){
   const x=(j+.5-o.n*.5)*.787
   s.spot(x,0,.56,.549)
   for(const k of sides){
     s.box(x+k*.311,.281,.037,.058,.508,.416,walnut,WOOD)
     s.box(x+k*.311,.552,.037,.079,.072,.469,oak,WOOD)
   }
   s.cushion(x,.417,.091,.57,.116,.493,o.c,LINEN,.06)
   s.cushion(x,.761,-.204,.617,.776,.189,o.c,LINEN,.079)
   s.box(x,1.146,-.209,.491,.036,.162,brass)
   s.box(x,.913,-.302,.173,.068,.02,cream)
 }
}
export const showArt={theatre,seats}
export function stage(l){
 const {put,mark,block,resident,sit,lamp,rug,plant,bench,glow}=l
 put('theatre',0,-6.2)
 mark('theatre',0,-6.2,0,3.4,1.692)
 block(0,-7.039,12.784,2.173,0,3.891)
 for(const k of sides){
   block(k*5.447,-5.744,1.519,1.018,0,3.916)
   glow(k*2.208,-4.545,2.671,5.001,2.13)
   const r=k>0?W:E
   put('cardDesk',k*12.682,6.518,N,{w:4.121})
   block(k*12.682,6.518,4.14,.787,N,1.31)
   put('poster',k*12.682,7.511,N,{id:k>0?'play':'ticket',w:3.771,h:1.386,y:3.171,hanging:true})
   plant(k*15.345,5.924,0,2.089)
   put('pinboard',k*12.537,9.807,N,{w:4.202,h:1.636})
   put('couch',k*15.759,-3.191,r,{w:3.991,c:port})
   block(k*15.759,-3.191,4.018,.79,r,.954)
   put('poster',k*16.315,-3.431,r,{w:3.507,h:1.699,y:2.337,id:k>0?'night':'grand'})
   put('clock',k*16.423,3.258,r,{r:.489,y:2.632})
   put('flag',k*9.441,-5.234,0,{y:3.714,w:2.05,h:2.952,c:k>0?port:spruce})
   for(let j=0;j<4;j++){
     const x=k*5.59,z=-.327+1.575*j
     put('seats',x,z,N,{n:8,c:j%2?0x863442:port})
     block(x,z,6.269,.673,0,1.145)
     if(j===0){
       mark('seat',x-k*2.754,z,N,.996,.69,{seat:{...l.at(x-k*2.754,z,0),height:.462}})
       sit('talk',x+k*1.181,z,0,'film society')
     }
     if(j===2){
       sit('phone',x-k*.394,z,0,'film student')
       sit('think',x+k*.394,z,0,'film student')
     }
     if(j%2===0)lamp(x,z,3.247,5.477,'tiered')
   }
   for(const z of [-6.817,.327,6.257])lamp(k*12.391,z,3.047,5.811,'dome',{c:port})
   rug(k*5.506,2.097,7.156,6.282,0,'field',{c:0x4a3540,edge:brass})
   for(const j of [0,1]){
     const x=k*(10.072+j*3.409)
     put('poster',x,-9.831,0,{w:2.718,h:1.255,id:j?'shore':'good',y:2.13,hanging:true})
     put('flag',x,-9.861,0,{w:.885,h:1.26,c:port,y:4.167})
   }
 }
 rug(0,4.076,3.694,10.826,0,'woven',{c:port,edge:brass})
 resident('talk',-12.855,7.668,0,'box office',{staff:true})
 resident('point',9.884,-3.718,E,'stage manager')
}
