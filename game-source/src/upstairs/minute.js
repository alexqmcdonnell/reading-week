import {oak,walnut,ink,port,spruce,sea,cream,paper,copper,brass,tile,honey,navy,clay,WOOD,LINEN,FLATINK,tau} from '../rooms/studio.js'
const {PI,sin,cos,max,min,exp}=Math
const sides=[-1,1]
const smooth=x=>{const k=max(0,min(1,x));return k*k*(3-2*k)}
const month='gallery.ferry'
export const ferryTrip=10.7
function keeper(g){return !!g.profile?.stamps?.[month]}
function since(g,t){return t-(g.rooms?.gallery?.ferry??-31)}
export function late(g,t){
 if(!keeper(g))return 0
 return smooth(since(g,t)/1.07)/60
}
export function lend(g,s){
 const a=g.rooms.gallery
 if(g.time-a.ferry<ferryTrip)return
 a.departure=keeper(g)?0:drift(g.time)
 a.ferry=a.ring=g.time
 const p=g.player
 p.gesture='pull';p.gestureEnd=g.time+.748
 g.sound('rope',s.x,s.z,.75)
 g.fx('ring',s.target.x,s.target.y+.331,s.target.z)
 if(!keeper(g))g.award('social',29,0,'A minute to spare',month)
}
function drift(t){return .138+.721*smooth((.5-.5*cos(t*.776))*.913)}
function voyage(g,n){
 // The borrowed minute lets the launch back up. It sails back with the
 // extra passenger, who hops off on the same dock when the loop ends.
 const arrive=(g.rooms?.gallery?.departure??0)*(1-smooth(n/.739))
 return arrive+smooth((n-2.184)/3.246)*(1-smooth((n-5.778)/3.067))
}
// The little green boat always leaves a yellow board short. Pulling its
// brass loop lets one more passenger catch it. No timing window.
function lastFerry(s){
 const g=s.room.plan.g
 s.spot(0,0,3.541,1.091,.475)
 s.box(0,.471,0,5.883,.902,.904,spruce,WOOD)
 s.box(0,.172,0,6.033,.131,1.012,oak,WOOD)
 s.box(0,.901,0,6.038,.196,1.041,brass)
 s.box(0,1.027,0,6.002,.084,1.052,navy,LINEN)
 s.box(0,1.552,-.438,5.984,1.172,.069,0x6aadb9,LINEN,'fb',.131)
 s.box(0,1.121,-.394,6.043,.267,.046,sea)
 // The hill and lighthouse are cut from the same paper as the show.
 for(let j=0;j<12;j++){
   const x=(j-5.5)*.46,h=1.271+.122*sin(j*.773)
   s.cut([x-.362,1.186],[x+.353,1.186],[x,h+.099],null,-.369,.03,j%2?moss:spruce)
 }
 s.turn(2.478,1.276,-.281,.123,.073,.503,8,paper)
 s.turn(2.478,1.465,-.281,.109,.098,.115,8,port)
 s.turn(2.478,1.778,-.281,.12,.13,.073,8,honey,FLATINK,0,true,1)
 s.turn(2.478,1.849,-.281,.136,.032,.119,8,ink)
 s.round(1.716,1.766,-.373,.239,0,0xffdb7e,18,FLATINK,.797)
 s.halo(1.716,1.77,-.293,.435,.282,.124)
 for(let j=0;j<20;j++){
   const x=(j-9.5)*.296
   s.box(x,1.074,.173+.251*sin(j*1.478),.176,.009,.027,j%2?sea:tile)
 }
 for(const k of sides){
   const x=k*2.961
   s.box(x,1.631,-.321,.187,1.211,.362,walnut,WOOD)
   s.box(k*2.856,.551,.477,.111,.641,.083,brass)
 }
 s.box(0,2.181,-.322,6.198,.155,.426,walnut,WOOD)
 s.box(0,2.171,-.1,6.115,.038,.036,brass)
 for(let i=0;i<11;i++){
   const x=-2.755+i*.195
   s.box(x,1.241,.129,.182,.082,.576,i===8?honey:oak,WOOD)
   if(i%3===0)s.box(x,1.141,.316,.086,.218,.088,walnut,WOOD)
 }
 const x0=s.x
 // On first approach, a person is forever just short of the launch.
 s.moving(0,1.242,0,(m,t)=>{
   const n=since(g,t),r=keeper(g)
   const wait=r?voyage(g,n):drift(t)
   m.position.x=x0-.181+2.209*wait
   m.position.y=1.251+.026*sin(t*2.046)
   m.rotation.z=.033*sin(t*2.246)
 },q=>{
   q.cut([-.421,-.117],[.359,-.117],[.602,.109],[-.53,.111],.116,.435,port)
   q.box(0,.124,.116,1.123,.047,.483,cream)
   q.box(.096,.242,.055,.508,.242,.328,spruce,WOOD)
   q.box(.092,.377,.065,.602,.044,.387,honey)
   for(let j=-1;j<=1;j++)q.box(.098+j*.146,.264,.231,.109,.087,.032,cream,FLATINK,'f',.711)
   q.turn(.164,.366,.033,.062,.053,.161,8,ink)
   q.pole([-.361,.164,-.023],[-.361,.503,-.023],.013,walnut)
   q.cut([-.359,.403],[-.544,.412],[-.359,.493],null,-.018,.022,port)
 })
 s.moving(0,1.352,.213,(m,t)=>{
   const n=since(g,t)
   const dash=smooth((n-.352)/1.576)*(1-smooth((n-8.977)/1.542))
   const wait=n>.79?voyage(g,n):0
   m.position.x=x0-1.387+.037*sin(t*5.13)+.937*dash+2.209*wait
   m.position.y=1.314+.178*sin(dash*PI)+.088*dash+.021*sin(t*6.13)*(1-dash)+dash*.026*sin(t*2.046)
   m.rotation.z=.059*sin(t*5.63)
 },q=>{
   q.turn(0,0,0,.104,.068,.184,8,navy)
   q.oval(0,.218,0,.071,.077,.073,0xcf916b,6)
   q.turn(0,.243,0,.089,.068,.058,7,honey)
   q.oval(0,.308,0,.037,.038,.034,paper,5)
   q.box(.121,.106,0,.173,.093,.083,clay)
 })
 s.moving(.614,1.186,.552,(m,t)=>{
   const n=since(g,t)
   m.position.y=1.214-.236*sin(PI*smooth(n/.761))
   m.rotation.z=.128*sin(n*8)*exp(-n*.811)
 },q=>{
   q.round(0,0,0,.166,.089,brass,16)
   q.pole([0,.127,0],[0,.548,0],.017,copper,6)
 })
 for(let i=-6;i<=6;i++){
   const x=.398*i
   s.round(x,.549,.467,.111,0,walnut,10)
   s.round(x,.549,.476,.087,.069,brass,10)
 }
}
const moss=0x587753
// Paper flowers on Wren's east windowsill. Two which find each other
// stay tied with a red ribbon, even in the next session.
function paperBouquet(s){
 const g=s.room.plan.g
 s.box(0,.651,0,2.17,.114,.649,oak,WOOD)
 s.box(0,.581,0,2.244,.038,.613,brass)
 s.turn(0,.677,0,.146,.187,.328,8,spruce)
 s.turn(0,.973,0,.196,.127,.072,8,spruce)
 s.turn(0,1.041,0,.148,.145,.043,8,brass)
 for(let j=-3;j<=3;j++){
   const x=j*.174,y=1.537+.239*sin(j*1.271),z=.094*cos(j*1.14)
   s.pole([0,1.025,0],[x,y,z],.011,moss)
   s.at(x,z,j*.781,()=>{
     for(let i=0;i<5;i++){
       const a=i*tau/5,b=(i+1)*tau/5
       const A=[.119*cos(a),y+.127*sin(a),0],B=[.137*cos(b),y+.127*sin(b),.042],tip=[0,y,-.063]
       s.q(A,B,tip,null,j%2?cream:port);s.q(tip,B,A,null,j%2?paper:clay)
     }
     s.round(0,y,.031,.039,0,honey,7)
   })
 }
 s.moving(0,1.047,.103,(m,t)=>{
   const joined=g.life?.four?.together
   const memory=g.profile?.life?.four?.day
   m.visible=!!(joined||memory)
   m.rotation.z=(joined?.14:.02)*sin(t*1.182)
 },q=>{
   for(const k of sides){
     q.round(.082*k,0,0,.083,.037,port,8)
     q.bar(k*.033,0,k*.176,-.254,0,.061,.034,port)
   }
 })
}
export const minuteArt={lastFerry,paperBouquet}
