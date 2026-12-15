// Oran learned one tune in first year. The capo keeps moving up.
import {PI,tau,sin,cos,smooth} from '../fieldwork/art.js'
import {model,cup,brass,iron,wood,bark,coal,cream,paper,cedar} from './rings.js'

export function guitar(parent,mat){
 const instrument=model(parent,m=>{
   // Flat top, figured mahogany back, spruce face and a red tortoise guard.
   m.at(0,0,0,[0,0,-PI*.5],()=>{
     const waist=[[-.128,.02],[-.112,.081],[-.059,.146],[.029,.16],
       [.098,.127],[.15,.121],[.223,.171],[.292,.196],[.361,.172],[.411,.099],[.422,0]]
     function plate(z,d,col){
       m.section(0,0,z,col,waist.map(([x,w])=>[x,w,d]),12,7)
     }
     plate(.004,.055,0x7c2a12)
     plate(-.049,.009,cream)
     plate(-.058,.007,0xf0a441)
   })
   m.block(-.303,0,-.04,.616,.073,.057,bark,.012,8)
   m.block(-.312,0,-.067,.594,.062,.017,iron,.004,8)
   m.block(-.673,0,-.036,.155,.093,.033,cedar,.013,8)
   for(let i=0;i<3;i++)for(const s of [-1,1]){
     const x=-.628-i*.045
     m.rod([x,.033*s,-.036],[x,.067*s,-.036],.006,cream,5)
     m.block(x,.069*s,-.036,.023,.016,.028,brass,.007,6)
   }
   for(let i=0;i<15;i++){
     const x=-.596+.057*i-.0014*i*i
     m.rod([x,-.032,-.075],[x,.032,-.075],.0027,cream,4)
   }
   for(const [i,r,col] of [[0,.079,cedar],[1,.069,cream],[2,.063,coal]]){
     const z=-.067-.0029*i
     m.rod([.124,0,z+.002],[.124,0,z],r,col,16,r,true)
   }
   m.oval(.151,-.093,-.068,.083,.037,.009,0x962a13,10,4)
   m.block(.276,0,-.068,.044,.14,.022,bark,.006,8)
   for(let i=0;i<6;i++){
     const h=i*.0101-.025
     m.rod([-.593,h,-.078],[.29,h,-.082],.00149,i%2?brass:paper,4)
   }
 },mat)
 function play(beat,seated){
   const strum=sin(tau*beat*3)
   instrument.position.set(-.027,.888+(seated?0:.353)+.014*cos(tau*beat),-.318)
   instrument.rotation.set(.107,.047,-.235+.043*sin(beat*PI))
   return [[-.442-.073*cos(beat*.81),.973+(seated?0:.353),-.355,-.17,0,1.422],
     [.127+.037*cos(tau*beat),.847+.012*cos(tau*beat)+.065*strum+(seated?0:.353),-.405,.746,.067,-1.177]]
 }
 return {instrument,play}
}

// An odd percussion part made with two bent spoons, a little mug of
// cocoa, a spun-sugar paddle and a hoop drum shy of one jingle.
export function special(parent,mat){
 const props={}
 let last=''
 function build(m,key){
   if(key==='autumn'){
     for(const a of [-1,1]){
       m.rod([0,a*.003,.087],[0,a*.037,-.151],.011,iron)
       m.oval(0,a*.043,-.173,.032,.015,.047,0x9bafbb,7,4)
     }
   }else if(key==='winter')cup(m,-.102,-.054,0,0xb73124,true)
   else if(key==='spring'){
     m.rod([0,0,.078],[0,.022,-.287],.015,wood)
     for(let i=0;i<8;i++){
       const h=-.168-i*.015
       m.rod([0,.014,h],[0,.016,h-.02],.037+.012*sin(i*1.9),i%3?0xffb740:0xd56b22,7)
     }
   }else{
     m.at(0,.101,-.036,[0,PI*.5,0],()=>{
       m.ring(0,0,0,.116,.019,0xd74c26,17,5)
       m.rod([-.02,0,0],[.02,0,0],.113,cream,18,.113,true)
       for(let j=0;j<7;j++)for(const k of [-1,1]){
         const a=j*tau/8+PI*1.25
         m.oval(.013*k,.144*cos(a),.144*sin(a),.013,.021,.026,brass,7,3)
       }
     })
   }
 }
 function play(n,key,beat,given){
   if(last!==key){
     if(props[last])props[last].visible=false
     props[key]??=model(parent,m=>build(m,key),mat)
     last=key
   }
   const prop=props[key]
   prop.visible=given<.052
   if(!prop.visible)return
   const on=beat*PI*2,bob=.019*cos(on)
   if(key==='winter'){
     const tea=smooth((sin(beat*.541)-.576)/.355)
     prop.rotation.set(-.437*tea,0,.153*tea)
     n.holdRight=[.172-.066*tea,.818+tea*.327,-.31+.075*tea,.606,.31,-1.137]
   }else if(key==='summer'){
     n.holdRight=[.243+.038*cos(on),.884+.047*cos(on*3),-.342,.421,0,-1.231]
     prop.rotation.set(.225,.084*cos(on),-.351+.157*sin(on))
     n.holdLeft=[-.083+.127*cos(on),.946+bob,-.302,.177,0,1.21]
   }else if(key==='spring'){
     const t=smooth((sin(beat*1.37)-.182)/.66)
     n.holdRight=[.182-.077*t,.828+.177*t,-.306+.117*t,1.204,.31,-1.125]
     prop.rotation.set(.663+.278*t,.227+.392*t,1.37*beat)
   }else{
     n.holdRight=[.164,.744+.034*sin(on*3),-.321,1.213,.31,-1.13]
     n.holdLeft=[-.147,.662+.052*cos(on),-.378,.547,0,1.215]
     prop.rotation.set(.043+.297*sin(on*3),.344,.213)
   }
 }
 function update(hand){
   if(props[last]?.visible)props[last].position.copy(hand)
 }
 function hide(){if(props[last])props[last].visible=false}
 return {play,update,hide}
}
