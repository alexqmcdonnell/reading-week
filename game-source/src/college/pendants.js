// Projecting trade signs. Seen edge-on from the college, they turn into
// a second whole street of little pictures as you crest Pencil Hill.
import {ECHO} from './peal.js'
const dark=0x202b32,gold=0xf3b859
const corners={
 ticket:[[-.532,-.33],[-.326,-.531],[.326,-.531],[.532,-.33],[.532,.33],[.326,.531],[-.326,.531],[-.532,.33]],
 book:[[-.438,-.542],[.431,-.542],[.541,.541],[-.341,.541]],
 shield:[[-.522,-.23],[0,-.693],[.522,-.23],[.522,.458],[0,.55],[-.522,.458]],
 angled:[[-.673,-.023],[0,-.683],[.671,-.023],[0,.699]],
 flag:[[-.5,-.555],[0,-.345],[.5,-.555],[.5,.466],[-.5,.466]],
 wide:[[-.666,-.445],[.666,-.445],[.666,.445],[-.666,.445]],
 plaque:[[-.422,-.535],[.422,-.535],[.422,.537],[-.422,.537]]
}
const cut={
 prints:'shield',sleeves:'flag',bike:'ticket',fix:'book',kite:'angled',pub:'shield',butter:'wide',
 flock:'angled',spoon:'plaque',maple:'shield',chippy:'ticket',dive:'flag',lifeguard:'shield',
 laundry:'book',nook:'plaque',wool:'angled',owl:'shield',dugout:'flag',summit:'angled',ferry:'wide'
}
export function pendant(c,f,b,y,edge,face,zSide){
 const plan=corners[cut[b.id]]
 if(!plan){
   c.round(0,y,.038,.589,0,dark,22)
   c.round(0,y,.045,.538,0,edge,22)
   c.round(0,y,.056,.482,0,b.colour,22)
   return
 }
 for(let j=0;j<plan.length;j++){
   const [x,h]=plan[j],[a,q]=plan[(j+1)%plan.length]
   const point=(x,v,k,z)=>[k*x,y+v*k,z]
   if(zSide<0)c.q(point(x,h,1.07,-.051),point(a,q,1.07,-.051),point(a,q,1.07,.051),point(x,h,1.07,.051),dark)
   c.q(point(x,h,1.07,.038),point(a,q,1.07,.038),point(a,q,.948,.05),point(x,h,.948,.05),face)
   c.q(point(x,h,.948,.05),point(a,q,.948,.05),[0,y,.05],null,b.colour)
 }
 for(let j of [-1,1]){
   const x=j*.294,k=cut[b.id]==='angled'?.292:.364
   f.round(x,y+k,.064,.044,0,gold,7,ECHO,.157)
 }
}
