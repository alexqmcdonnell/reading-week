// Four generations of student-made objects. The first bell drive, the map
// room's brass orrery, the Union uniforms, the machine beside the canteen.
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {E,N,W} from './objects.js'
import {book,openBook,cup,choice,leaves,legs,banker} from './home.js'
import {sphere} from './orrery.js'
import {outfits,buckskin} from '../actors/outfits.js'
import {screen,peg,primaryRail} from '../workbench/silkscreen.js'
const {PI,sin,cos,floor,abs}=Math
const sides=[-1,1]
function cog(s,x,y,z,r,n,speed){
 s.moving(x,y,z,(mesh,t)=>{mesh.rotation.z=(t+(s.room.plan.g.rooms?.winding||0))*speed},f=>{
   const a=n*2
   f.round(0,0,0,r,r*.762,copper,a)
   f.round(0,0,.046,r,r*.77,brass,a)
   f.round(0,0,.055,r*.964,r*.903,copper,a)
   f.round(0,0,.065,r*.814,r*.782,cream,a)
   for(let j=0;j<n;j++){
     const t=j*tau/n,k=tau/n*.267
     const A=[r*.97*cos(t-k),r*.97*sin(t-k)],B=[r*1.094*cos(t-k*.73),r*1.094*sin(t-k*.73)]
     const C=[r*1.094*cos(t+k*.73),r*1.094*sin(t+k*.73)],D=[r*.97*cos(t+k),r*.97*sin(t+k)]
     f.cut(A,B,C,D,.019,.081,brass)
   }
   for(let i=0;i<6;i++){
     const t=i*tau/6
     f.bar(0,0,r*.78*cos(t),r*.78*sin(t),.026,r*.087,.081,brass)
     f.round(r*.865*cos(t),r*.865*sin(t),.064,r*.033,0,ink,6)
   }
   f.round(0,0,.092,r*.21,0,copper,18)
   f.round(0,0,.098,r*.128,0,brass,8)
   f.round(0,0,.103,r*.06,0,walnut,9)
 })
}
function gears(s){
 s.spot(0,0,3.31,1.08,.61)
 s.spot(.021,1.209,3.261,1.36,.169,.049,true)
 s.dust(.093,2.049,1.467,5.157,2.96,2.135,28)
 // Reading lamps on the original exhibition case, with amber task pools.
 for(const u of sides){
   const x=u*1.177
   s.pole([x,3.724,.166],[x,3.724,.802],.033,brass,7)
   s.turn(x,3.617,.802,.052,.046,.141,8,copper)
   s.turn(x,3.44,.802,.247,.074,.191,12,spruce,FLATINK,0,false)
   s.turn(x,3.438,.802,.247,.247,.036,12,brass,FLATINK,0,false)
   s.oval(x,3.432,.802,.191,.067,.191,paper,10,.956)
   s.halo(x,3.441,.802,.731,.284,.182)
 }
 
 s.box(0,.183,0,5.236,.339,1.366,0x69453a,WOOD)
 s.box(0,.382,0,5.069,.097,1.288,brass)
 s.box(0,.658,0,4.91,.474,1.16,walnut,WOOD)
 s.box(0,.925,0,5.21,.098,1.368,pine,WOOD)
 s.box(0,2.301,-.384,4.98,2.744,.248,spruce,WOOD)
 for(const u of sides){
   const x=u*2.29
   s.box(x,2.363,0,.224,2.936,.916,walnut,WOOD)
   for(const z of sides)s.turn(x,.984,z*.443,.069,.069,2.675,10,brass)
   for(const h of [1.11,3.571])s.box(x,h,.114,.441,.089,1.12,oak,WOOD)
   s.box(u*2.037,2.311,-.202,.062,2.713,.078,brass)
   s.box(u*2.037,2.317,-.181,.017,2.713,.082,cream)
 }
 s.box(0,3.701,0,5.051,.182,1.114,oak,WOOD)
 s.box(0,3.833,0,5.27,.079,1.193,brass)
 s.picture(0,.636,.591,1.115,.42,'gear',oak,.077)
 // Clock date is cast into the restored bracket nearest the through-road.
 for(let i=0;i<11;i++){
   const x=-2.04+i*.408
   s.turn(x,1.045,-.051,.043,.043,2.519,7,i%2?copper:steel)
 }
 for(const [x,y,r,n,v] of [[-.639,2.206,.882,28,.276],[.743,2.826,.549,18,-.43],[.574,1.62,.423,14,-.552],[1.541,2.109,.475,16,.486]]){
   cog(s,x,y,.203,r,n,v)
 }
 s.moving(1.709,3.491,.409,(m,t)=>{m.rotation.z=.156*sin(t*PI)},q=>{
   q.box(0,-.881,0,.034,1.784,.025,copper)
   q.round(0,-1.764,.019,.255,0,brass,24)
   q.round(0,-1.764,.025,.189,.162,copper,24)
 })
 for(const u of sides){
   s.turn(u*2.51,.033,.974,.143,.131,.11,9,ink)
   s.turn(u*2.51,.135,.974,.027,.031,.756,10,brass)
   s.oval(u*2.51,.90,.974,.076,.074,.077,brass)
 }
 // Display rope. It hangs behind the interaction point, never across a door.
 for(let j=0;j<16;j++){
   const x=(j/8-1)*2.51,x1=((j+1)/8-1)*2.51
   s.pole([x,.872-.16*sin(j*PI/16),.971],[x1,.872-.16*sin((j+1)*PI/16),.971],.026,port,6)
 }
}
function lift(s){
 const c=0x144c42
 for(const side of sides){
   s.box(side*1.303,1.861,0,.194,3.706,2.639,c,WOOD)
   for(const z of [-1.245,0,1.245]){
     s.box(side*1.235,1.867,z,.172,3.724,.13,brass)
     s.box(side*1.231,1.888,z,.198,3.557,.09,walnut,WOOD)
   }
   for(let j=0;j<5;j++){
     const z=-1.037+j*.513
     s.box(side*1.19,.609,z,.064,.943,.425,sea,WOOD)
     s.box(side*1.163,.627,z,.068,.826,.316,c,WOOD)
   }
   s.box(side*1.138,1.113,0,.079,.068,2.545,brass)
   s.box(side*1.163,.107,0,.116,.118,2.561,oak,WOOD)
   s.box(side*1.157,1.857,1.242,.47,3.693,.221,c,WOOD)
   s.box(side*.922,1.343,1.366,.083,2.652,.068,brass)
   s.box(side*1.324,1.825,1.379,.119,3.708,.077,brass)
   s.box(side*1.138,.175,1.352,.548,.279,.191,walnut,WOOD)
   s.box(side*1.138,2.565,1.381,.472,.094,.088,copper)
   s.round(side*1.132,1.813,1.377,.143,0,brass,12)
   s.round(side*1.132,1.813,1.383,.121,0,ink,12)
   s.round(side*1.132,1.813,1.394,.086,0,0xffd58b,12,FLATINK,.84)
 }
 s.box(0,1.844,-1.232,2.691,3.684,.204,walnut,WOOD)
 s.box(0,1.84,-1.111,2.178,3.572,.063,c,WOOD)
 s.box(0,1.986,-1.056,1.879,1.395,.082,brass)
 s.picture(0,1.974,-1.011,1.677,1.25,'grand',walnut,.32)
 s.box(0,1.101,-.912,2.269,.098,.077,brass)
 s.box(0,3.17,1.242,2.378,1.059,.222,c,WOOD)
 s.box(0,2.671,1.371,2.362,.062,.131,brass)
 s.box(0,3.67,1.37,2.793,.078,.124,brass)
 s.picture(0,3.151,1.376,1.938,.779,'lift',walnut,.39)
}
function globe(s,o){
 const y=o.y||1.192,r=o.r||.638
 s.spot(0,0,r*1.4)
 s.turn(0,.034,0,r*.68,r*.71,.087,16,walnut,WOOD)
 s.turn(0,.12,0,r*.305,r*.079,y-.95*r-.12,10,copper)
 s.turn(0,y-r-.04,0,r*.35,r*.37,.066,10,brass)
 s.round(0,y,0,r*1.16,r*1.067,brass,42)
 s.moving(0,y,0,(m,t,a)=>{
   m.rotation.order='ZXY'
   m.rotation.z=.292;m.rotation.y=a-.69+t*.107
 },q=>{
   sphere(q,r)
 })
}
function uniform(s,x,h,z,n,shop){
 const {coat:c,sleeve:d,trim:f,hood,striped,uniform,parka}=outfits[n%outfits.length]
 const length=parka?.793:.674
 s.cushion(x,h-.056-.5*length,z,.463,length,.144,c,LINEN,.061)
 if(hood){
   s.oval(x,h-.105,z-.018,.18,.074,.093,f,8)
   for(const i of sides)s.line(x+i*.048,h-.218,z+.083,.008,.146,cream)
 }
 if(striped)for(let i=0;i<3;i++)s.box(x,h-.364-i*.063,z,.42,.019,.157,i===1?f:cream)
 s.line(x,h-.099-.5*length,z+.082,.017,length-.078,f)
 const hem=h-length-.033
 s.box(x,hem,z,.443,.059,.138,f,LINEN)
 s.box(x,hem+.016,z,.438,.012,.159,cream)
 s.box(x,hem-.007,z,.438,.008,.159,buckskin)
 for(const sign of sides){
   const X=x+sign*.287
   s.pole([x+sign*.176,h-.107,z],[X,h-.666,z+.053],.091,d,8,.069)
   s.oval(x+sign*.173,h-.121,z,.083,.093,.091,d,7)
   s.pole([X,h-.653,z+.053],[X,h-.712,z+.053],.071,f,8)
   s.pole([x,h+.055,z],[x+sign*.221,h-.129,z],.017,walnut)
   s.pole([x,h-.159,z+.092],[x+sign*.095,h-.042,z+.053],.018,f)
   if(uniform){
     for(let j=0;j<2;j++){
       const a=.197+j*.055,y=h-.107-a,u=x+sign*(.176+a*.199),t=z+a*.095
       s.pole([u,y,t],[u+.006*sign,y-.031,t+.003],.088,c,8)
     }
     s.pole([x+sign*.084,h-.428,z+.077],[x+sign*.164,h-.531,z+.077],.011,cream)
   }else{
     s.box(x+.137*sign,h-.543,z+.076,.125,.122,.017,f,LINEN)
     s.box(x+.137*sign,h-.561,z+.086,.111,.092,.014,c,LINEN)
   }
 }
 if(uniform)for(let j=0;j<6;j++)s.round(x,h-.215-.076*j,z+.097,.011,0,brass,6)
 if(!shop){
   s.round(x-.101,h-.251,z+.091,.063,0,f,9)
   s.round(x-.101,h-.251,z+.095,.044,0,cream,9)
 }
 s.round(x,h+.091,z,.047,.034,brass,8)
}
function rack(s,o){
 const w=o.w||3.6,n=o.n||4,shop=primaryRail(s.b.id,o)
 s.spot(0,0,w*.68,.574,.51)
 s.box(0,.163,0,w,.157,.682,walnut,WOOD)
 for(const side of sides){
   s.turn(side*(w/2-.063),.21,0,.029,.024,1.62,8,copper)
   s.turn(side*(w/2-.063),1.716,0,.044,.044,.135,8,brass)
 }
 s.pole([-w*.49,1.791,0],[w*.49,1.791,0],.023,brass,9)
 for(let i=0;i<n;i++){
   const j=i+(o.start||0),x=peg(w,n,i)
   const shirt=outfits[j%outfits.length]
   uniform(s,x,1.689,0,j,shop)
   for(let k=0;k<3;k++){
     const scrap=choice(s)
     s.cushion(x,.279+k*.074,0,.489,.075,.514,shop?[shirt.coat,shirt.sleeve,shirt.wool][k]:scrap,LINEN,.026)
   }
   if(!shop)continue
   if(j%3===1){
     // One of the borrowed scarves is unravelling a little.
     s.cushion(x,.495,.011,.314,.073,.509,shirt.wool,LINEN,.017)
     s.box(x,.393,.275,.314,.261,.051,shirt.wool,LINEN)
     for(let k=0;k<2;k++)s.box(x,.284+k*.033,.302,.31,.018,.006,k?cream:buckskin)
     for(let k=0;k<10;k++)s.line(x-.132+k*.029,.251,.274,.016,.031+k%3*.011,shirt.wool)
   }else{
     const h=shirt.hat
     s.oval(x,.573,0,.189,.14,.178,h,10)
     s.turn(x,.498,0,.195,.191,.078,12,h,LINEN)
     s.turn(x,.503,0,.196,.196,.016,12,buckskin)
     s.line(x+.006,.546,.198,.063,.042,cream)
     s.round(x+.002,.544,.212,.012,0,shirt.coat,6)
     if(j%3===0)s.oval(x,.709,.045,.06,.061,.061,h,8)
   }
 }
 screen(s,o)
}
function pinball(s,o){
 s.spot(0,0,.727,1.159,.58)
 const c=o.c||port
 legs(s,0,.029,0,.981,.7,1.554,.08,ink)
 s.box(0,.716,0,.981,.32,1.632,c,WOOD)
 for(const i of sides){
   s.box(i*.464,.906,0,.056,.129,1.631,walnut,WOOD)
   s.box(i*.466,.984,0,.053,.029,1.637,brass)
   s.round(i*.306,.759,.824,.057,0,honey,10,FLATINK,.43)
 }
 s.box(0,.853,.811,.901,.141,.078,ink)
 s.box(0,.879,-.042,.89,.027,1.489,0x134b4f,LINEN)
 s.box(0,1.257,-.653,1.131,.844,.264,c,WOOD)
 s.picture(0,1.347,-.512,1.038,.528,'grand',brass,.48)
 s.box(0,1.012,-.506,.897,.093,.023,ink)
 for(let i=0;i<10;i++)s.round(-.405+i*.09,1.012,-.481,.026,0,i%3?0xffd454:clay,7,FLATINK,.86)
 for(const [x,z] of [[-.218,-.23],[.218,-.23],[0,.011],[.243,.229],[-.243,.229]]){
   s.turn(x,.895,z,.089,.09,.053,10,ink)
   s.turn(x,.941,z,.077,.081,.026,10,choice(s,[honey,sea,cream]),FLATINK,0,true,.66)
 }
 for(const i of sides)s.pole([i*.261,.911,.514],[i*.041,.925,.604],.031,clay,6)
 s.moving(0,.92,0,(m,t)=>{m.position.y=.924+.007*sin(t*5);m.rotation.y=t*2},f=>{
   f.oval(.183,0,.089,.042,.042,.042,silver,8,.45)
 })
}
const silver=0xc1d9d6
function cardDesk(s,o){
 const w=o.w||3.613,c=o.c||walnut
 s.spot(0,0,w*.649,.811)
 s.box(0,.611,0,w,1.184,.751,c,WOOD)
 const n=Math.ceil(w/.423)
 for(let j=0;j<5;j++)for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*(w-.077),y=.205+j*.201,z=.381+(s.rnd()<.055?.098:0)
   s.box(x,y,z-.061,w/n-.034,.192,.232,j%2?pine:oak,WOOD)
   s.box(x,y,z+.059,.126,.073,.016,brass)
   s.panel(x,y+.008,z+.071,.1,.037,cream)
   s.box(x,y-.034,z+.081,.084,.023,.031,walnut)
 }
 s.box(0,1.222,0,w+.112,.094,.824,oak,WOOD)
 for(const x of sides){
   for(let j=0;j<4;j++)book(s,x*w*.287,1.269+.051*j,.12-.058*j,.296,.234,choice(s))
 }
}
function column(s,o){
 const h=o.h
 s.box(0,h*.5,0,.702,h,.702,0xe6c49b,STONE)
 for(const y of [.153,.416,h-.143,h-.276])s.box(0,y,0,.93,.148,.93,y>.5?cream:walnut,WOOD)
 for(const u of sides){
   s.box(.323*u,h*.5,.312,.116,h-.614,.116,oak,WOOD)
   s.box(.323*u,h*.5,-.312,.116,h-.614,.116,oak,WOOD)
 }
}
export const heritage={column,gears,lift,globe,rack,pinball,cardDesk}
