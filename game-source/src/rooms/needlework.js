import {ash,walnut,oak,pine,ink,port,spruce,sea,cream,paper,copper,brass,steel,honey,navy,clay,WOOD,LINEN,FLATINK,tau} from './studio.js'
import {studio} from './atelier.js'
import {banker} from './home.js'
const {sin,cos}=Math
const lacquer=0x123538,bronze=0xae6828,deep=0x0f2331,gilt=0xffce68,fluff=0xfae0ac,scarlet=0xcb3f42
const thread=[0xd54137,0xfdbe26,0xf5e3bc,0x194655,0x319681,0x7d4198]
export const sampler={x:-.434,z:.039,y:studio.y+.034,w:.842,h:1.022}

function machine(s,h){
 // Cast iron swan-neck, brass flywheel and the little guide at the needle.
 s.cushion(0,h+.064,.01,1.158,.122,.584,walnut,WOOD,.021)
 s.cushion(0,h+.138,.012,1.071,.056,.546,lacquer,FLATINK,.024)
 for(const z of [-.224,.224])s.box(0,h+.166,z,.935,.012,.019,gilt)
 s.cushion(.239,h+.424,.029,.234,.528,.242,lacquer,FLATINK,.077)
 s.cushion(.218,h+.618,.026,.377,.283,.239,lacquer,FLATINK,.094)
 s.cushion(-.061,h+.643,.021,.691,.217,.216,lacquer,FLATINK,.082)
 s.cushion(-.338,h+.546,.021,.179,.391,.189,lacquer,FLATINK,.059)
 s.box(.226,h+.251,.154,.133,.036,.019,brass)
 s.turn(-.338,h+.313,.025,.048,.074,.082,9,bronze)
 s.pole([-.357,h+.247,-.017],[-.357,h+.188,-.017],.014,steel)
 s.box(-.357,h+.188,.014,.049,.013,.089,steel)
 // Painted flowers in the gilt border, rubbed away by the crank.
 s.bar(-.317,h+.661,.297,h+.661,.152,.013,.014,gilt)
 s.bar(-.317,h+.576,.227,h+.576,.152,.009,.014,gilt)
 for(let j=-3;j<=2;j++){
   const x=j*.113+.017
   s.round(x,h+.619,.163,.024,0,brass,7)
   s.round(x+.021,h+.591,.167,.013,0,sea,6)
   s.round(x-.021,h+.641,.167,.013,0,sea,6)
 }
 s.round(.216,h+.399,.159,.068,0,brass,12)
 s.round(.216,h+.399,.163,.044,0,port,11)
 s.round(.216,h+.399,.168,.019,0,butter,7)
 // Fabric under the presser foot, can be seen bunching as the needle runs.
 s.box(-.336,h+.177,.041,.291,.019,.393,port,LINEN)
 s.box(-.336,h+.172,.244,.291,.027,.086,port,LINEN)
 s.box(-.336,h+.142,.287,.291,.077,.028,port,LINEN)
 s.box(-.336,h+.108,.291,.289,.019,.031,cream)
 s.turn(.157,h+.699,-.005,.014,.014,.206,6,steel)
 s.turn(.157,h+.759,-.012,.048,.048,.117,8,scarlet)
 for(const y of [.756,.874])s.turn(.157,h+y,-.012,.056,.057,.013,8,ash)
 s.pole([.134,h+.842,.028],[-.347,h+.786,.022],.003,scarlet,4)
 s.pole([-.347,h+.786,.022],[-.384,h+.424,.08],.003,scarlet,4)
 const g=s.room.plan.g
 const rotation=()=>g.rooms?.tailor?.drive||0
 s.moving(-.337,h+.341,.042,obj=>{obj.position.y=h+.341+.045*sin(rotation())},a=>{
   a.turn(0,-.152,0,.003,.006,.121,6,steel)
   a.turn(0,-.044,0,.019,.012,.129,7,brass)
 })
 s.at(.462,-.015,Math.PI/2,()=>{
   s.moving(0,h+.599,0,(obj,t)=>{obj.rotation.z=rotation()},a=>{
     for(const z of [-.027,.027]){
       a.round(0,0,z,.194,.173,bronze,21)
       a.round(0,0,z+.004,.177,.148,brass,21)
     }
     for(let j=0;j<8;j++){
       const t=j*tau/8
       a.bar(0,0,.163*cos(t),.163*sin(t),0,.019,.031,brass)
     }
     a.round(0,0,.04,.054,0,copper,12)
     a.oval(.146,.067,.056,.021,.022,.058,walnut)
   })
 })
}
const butter=0xffd989
function cushion(s,x,y,z){
 // Tomato pincushion and glass heads.
 s.oval(x,y+.066,z,.102,.071,.086,scarlet,10)
 s.turn(x,y+.129,z,.037,.016,.018,7,spruce)
 for(let j=0;j<12;j++){
   const t=j*tau/12,u=cos(t),v=sin(t)
   const p=[x+u*.103,y+.186+.038*sin(t*4),z+v*.107]
   s.pole([x+.054*u,y+.074,z+.059*v],p,.002,steel,4)
   s.oval(...p,.011,.011,.011,thread[j%6],6)
 }
}
export function tailorDesk(s){
 const h=studio.y,w=studio.w,d=studio.d
 s.spot(0,0,w*.742,d*.761,.534)
 s.cushion(0,h-.062,0,w,.124,d,pine,WOOD,.033)
 for(const u of [-1,1]){
   const x=u*1.286
   s.turn(x,.179,-.376,.061,.047,h-.175,8,lacquer)
   s.turn(x,.179,.376,.061,.047,h-.175,8,lacquer)
   s.box(x,.118,0,.126,.135,1.017,lacquer)
   s.at(x,.022,Math.PI/2,()=>{
     s.round(0,.416,.065,.269,.239,brass,15)
     s.round(0,.416,.068,.204,.189,lacquer,15)
     for(let j=0;j<7;j++)s.bar(0,.416,.241*sin(j*tau/7),.416+.241*cos(j*tau/7),0,.039,.078,lacquer)
   })
 }
 s.box(0,.634,0,w-.152,.205,d-.132,walnut,WOOD)
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.686
   s.box(x,.634,.491,.669,.166,.079,oak,WOOD)
   s.box(x,.64,.536,.147,.064,.033,copper)
   s.box(x,.639,.566,.131,.023,.054,brass)
 }
 s.box(.549,.135,.246,.419,.058,.347,lacquer)
 for(let i=0;i<8;i++)s.box(.382+i*.046,.171,.246,.022,.036,.318,copper)
 s.pole([.548,.125,.263],[.548,.716,-.231],.027,steel)
 s.at(.659,-.014,0,()=>machine(s,h))
 banker(s,-1.289,h,-.295)
 cushion(s,-1.187,h,.238)
 // A ruler, the tape measure and the last six spools.
 s.box(.71,h+.006,.471,1.581,.013,.079,gilt)
 for(let i=0;i<49;i++)s.box(-.06+i*.032,h+.014,.493,.004,.003,i%5?.032:.057,walnut)
 s.box(.709,h+.031,-.421,1.327,.064,.186,walnut,WOOD)
 for(let j=0;j<6;j++){
   const x=.175+.21*j
   s.turn(x,h+.061,-.422,.066,.065,.107,8,thread[j],LINEN)
   s.turn(x,h+.164,-.422,.071,.073,.021,9,ash)
   s.turn(x,h+.183,-.422,.027,.027,.007,7,walnut)
 }
 s.turn(1.337,h+.004,.247,.106,.106,.063,10,honey)
 s.turn(1.337,h+.067,.247,.073,.073,.004,10,copper)
 s.turn(1.337,h+.07,.247,.051,.051,.004,10,walnut)
 s.cushion(sampler.x,h+.013,sampler.z,sampler.w+.022,.033,sampler.h+.031,deep,LINEN,.008)
 s.dust(.219,1.701,.098,1.859,1.232,1.336,16)
}
