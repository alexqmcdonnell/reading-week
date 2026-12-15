// Cut and turned by the model shop. All the brass, gears, lens hood,
// scallops and light sources are part of the existing interior batches.
import {oak,ash,walnut,ink,port,spruce,cream,paper,copper,brass,steel,honey,navy,WOOD,LINEN,FLATINK,tau} from '../rooms/studio.js'
import {inlay} from './visitor.js'
import {lunchKit} from './model.js'
import {brassLamp,transit,blackout} from './lamproom.js'
const {cos,sin,PI}=Math
const petrol=0x153548,china=0xbdece5,sapphire=0x25608c,indigo=0x161e44,rose=0xc65255,scarlet=0xff5644
const old=0x773340,patina=0x277a80,gold=0xffde86,iron=0x171b27
const sides=[-1,1]
const vertex=(a,x,y,r)=>[x+r*cos(a),y+r*sin(a)]
function gear(s,x,y,z,r,n,c,g=0){
   for(let k=0;k<n;k++){
     const a=(k+g)*tau/n,h=tau/n*.275
     s.cut(vertex(a-h,x,y,r),vertex(a-.61*h,x,y,r*1.11),vertex(a+.61*h,x,y,r*1.11),vertex(a+h,x,y,r),z,.033,c)
   }
   s.round(x,y,z+.019,r,.75*r,c,n*2)
   for(let k=0;k<5;k++){
     const a=tau*k/5+g
     s.bar(x,y,...vertex(a,x,y,.83*r),z,r*.128,.036,c)
   }
   s.round(x,y,z+.023,r*.22,0,ink,10)
   s.round(x,y,z+.024,r*.16,0,gold,8,FLATINK,.22)
}
function aster(s,x,y,z,r,c=gold){
  for(let j=0;j<4;j++){
    const a=j*PI/2,p=u=>vertex(a+u*PI/2,x,y,u===0?r:r*.264)
    s.q([x,y,z],[...p(-.5),z],[...p(0),z],[...p(.5),z],c,FLATINK,null,.64)
  }
}
function moth(s,x,y,z,k,glow=gold,hinges){
  // Luna-moth eyespots, tails and combs rendered in cloisonné.
  for(const d of sides){
    const start=s.v
    const p=(u,v,w=.0)=>[x+u*d*k,y+v*k,z+w*k]
    const wing=(list,c,h)=>{
      const q=list.map(a=>p(a[0],a[1],h))
      if(d<0)q.reverse()
      s.q(q[0],q[1],q[2],q[3],c,FLATINK,null,.373)
    }
    wing([[.04,-.056],[.777,.116],[1,.507],[.033,.17]],brass,0)
    wing([[.16,.03],[.701,.14],[.88,.41],[.157,.155]],patina,.006)
    wing([[.092,.016],[.136,.057],[.77,.322]],glow,.018)
    wing([[.046,-.076],[.619,-.517],[.476,-.069],[.113,-.033]],brass,0)
    wing([[.149,-.092],[.523,-.38],[.423,-.127]],china,.009)
    wing([[.566,-.491],[.806,-.879],[.581,-.344]],brass,0)
    s.round(...p(.452,.179,.021),k*.112,0,petrol,13)
    s.round(...p(.452,.179,.027),k*.066,0,glow,12,FLATINK,.6)
    hinges?.push([d,start,s.v])
    s.pole(p(.012,.134),p(.173,.366),k*.028,brass,5)
    s.oval(...p(.174,.366),k*.044,k*.044,k*.042,gold,5,.62)
  }
  s.oval(x,y,z+.019,.061*k,.26*k,.079*k,glow,8,.414)
  s.oval(x,y+.124*k,z+.022,.088*k,.117*k,.088*k,copper,8)
}
function body(s,{big}){
 if(big)return brassLamp(s,moth)
 const c=patina,casework=petrol
 const lamp=0xe4ffef
 const y=1.851
 s.spot(0,0,2.46,1.132,.664)
 for(const hand of sides){
   s.at(hand*1.399,0,0,()=>{
     s.box(0,.119,0,.45,.197,1.037,casework,WOOD)
     s.box(0,.238,0,.286,.082,.722,copper)
     s.box(0,.932,0,.205,1.336,.222,casework,WOOD)
     for(const j of sides)s.pole([0,.203,j*.384],[0,.88,j*.08],.054,copper)
     s.turn(0,1.501,0,.219,.151,.269,10,brass)
     s.turn(0,1.742,0,.136,.143,.216,11,casework)
     s.turn(0,1.944,0,.177,.117,.113,10,copper)
     s.oval(0,2.067,0,.091,.124,.091,copper,7)
     s.at(hand*.448,0,0,()=>{
       s.pole([-hand*.352,y,0],[0,y,0],.072,casework,9)
       s.box(0,1.34,0,.058,1.096,.071,brass)
       s.turn(0,.838,0,.162,.061,.383,9,casework)
       s.turn(0,.928,0,.142,.135,.053,9,gold)
       for(let i=0;i<3;i++){
         s.turn(0,y+.213+i*.064,0,.16-i*.017,.16-i*.017,.045,11,i===1?gold:copper)
       }
       s.turn(0,y+.346,0,.129,.114,.326,10,lamp,FLATINK,0,true,.817)
       s.halo(0,y+.53,0,.74,.256,.15)
       for(let j=0;j<5;j++){
         const a=tau*j/5
         s.box(.123*sin(a),y+.491,.123*cos(a),.028,.338,.025,casework)
       }
       s.turn(0,y+.66,0,.18,.04,.133,10,copper)
       s.oval(0,y+.817,0,.049,.057,.049,brass,7)
       gear(s,0,y,.151,.245,14,casework)
       s.round(0,y,.178,.174,.123,brass,17)
     })
     s.moving(.087*hand,.659,.251,(m,t)=>{m.rotation.z=t*.349*hand},q=>{
       gear(q,0,0,0,.261,17,copper)
       q.round(0,0,.03,.245,.225,brass,27)
       q.pole([.127,0,0],[.127,0,.121],.041,casework)
       q.oval(.127,0,.13,.051,.051,.062,c)
     })
   })
 }
 s.box(0,.237,0,2.457,.226,.23,casework,WOOD)
 s.line(0,.23,.121,2.422,.049,brass)
 s.pole([0,y,-.163],[0,y,.071],1.362,casework,58)
 s.round(0,y,.077,1.421,.0,casework,72)
 s.round(0,y,.091,1.396,1.313,c,72)
 s.round(0,y,.11,1.357,1.334,brass,72)
 s.pole([0,y,.091],[0,y,.224],1.291,copper,58)
 s.round(0,y,.225,1.292,1.211,copper,72)
 s.at(0,0,PI,()=>{
    s.round(0,y,.163,1.351,0,casework,64)
    s.round(0,y,.183,1.281,1.24,copper,64)
    s.round(0,y,.183,1.17,1.137,brass,64)
    moth(s,0,y,.214,.861,lamp)
 })
 for(let j=0;j<24;j++){
   const a=tau*j/24,[x,Y]=vertex(a,0,y,1.371)
   if(j%3)s.round(x,Y,.112,.022,0,cream,7,FLATINK,.509)
   else aster(s,x,Y,.127,.092,lamp)
 }
 for(let i=0;i<4;i++){
   const a=PI*(.3+.13333*i)
   const [x,Y]=vertex(a,0,y,1.455)
   gear(s,x,Y,-.094,.203,14,i%2?copper:brass,i*.48)
 }
 inlay(s,.611,lamp,moth)
 s.dust(0,2.066,.345,2.882,2.764,.793,17)
}
// Each plate is pegged to its own run, leaving the front path open.
// The same coordinates place the changing sheets and their mounts.
export function mounting(big,i){
  const side=i<2?-1:1
  const x=side*4.79+(i%2?1:-1)*.692
  const y=2.763+.059*cos(i*7.53)+(big?.127:0)
  const z=(big?2.51:3.04)-.314*(Math.abs(x)-4.79)
  return {x,y,z,r:side*.304,width:1.031,height:1.289}
}
function hang(s,{big}){
  for(let i=0;i<4;i++){
    const {x,y,z,r,width:w,height:h}=mounting(big,i)
    s.at(x,z,r,()=>{
      for(const end of sides){
        s.pole([end*.399,y+h*.5,.0],[end*.399,4.687,.0],.012,big?copper:ink)
        s.box(end*.399,y+h*.5,.006,.084,.179,.058,big?brass:ash,WOOD)
      }
      const c=big?walnut:paper
      s.box(0,y,0,w+.092,h+.071,.044,c,WOOD)
      s.at(0,0,PI,()=>{
        s.round(0,y,.033,.358,.337,big?brass:patina,21)
        moth(s,0,y+.04,.044,.281)
      })
      if(big)for(const dir of sides)s.box(0,y+dir*.5*h,.012,w+.114,.061,.061,copper)
    })
  }
}
function canopy(s,{big}){
  if(big)return transit(s)
  const k=1
  const palette=[indigo,navy,patina,sapphire]
  // A skirt of northern pennants over the sun, sewn from observation sails.
  const n=24
  const piece=(u,r,h)=>[k*r*sin(u*tau/n),h,k*r*cos(u*tau/n)]
  for(let i=0;i<n;i++){
    const hue=palette[(i%4===1?0:i%4)]
    const a=piece(i,.227,4.467),b=piece(i+1,.227,4.467)
    const u=piece(i,3.714,3.948),v=piece(i+1,3.714,3.948)
    s.q(a,b,v,u,hue,LINEN)
    s.pole(a,u,.021,brass,5)
    s.pole(u,v,.032,copper,6)
    const f=piece(i+.5,3.718,3.303)
    s.q(v,u,f,null,palette[(i+3)%4],LINEN)
    for(const t of [v,u])s.pole(t,f,.013,brass,4)
    s.oval(...f,.052,.079,.052,gold,6,.34)
    for(let j=1;j<6;j++){
      const t=piece(i+(j%2?.36:.672),.547+j*.521,4.356-j*.076)
      s.oval(...t,.032,.037,.037,j%2?china:gold,5,.682)
    }
  }
}
function tracing(s,{big}){
  // A dark red folding shade at MacLeod, or a student's ink-splashed
  // plywood light box, with a butterfly pinned to the fresh plate.
  const c=big?old:patina
  s.spot(0,0,1.71,1.19,.36)
  for(const x of sides)for(const z of sides){
    s.turn(x*.646,.036,z*.277,.052,.073,.869,6,oak,WOOD)
  }
  s.box(0,.883,0,1.526,.124,.802,oak,WOOD)
  s.box(0,.957,0,1.403,.053,.748,ink)
  s.box(0,.988,0,1.277,.038,.638,china,FLATINK,undefined,.477)
  for(const d of sides){
    s.box(.673*d,1.112,-.323,.046,.414,.051,c)
    s.pole([d*.602,1.121,-.251],[d*.602,1.277,.193],.024,brass)
    s.turn(d*.491,1.017,.147,.062,.054,.124,7,copper)
    s.box(d*.491,1.163,.147,.041,.201,.052,c)
  }
  s.box(0,1.267,.205,1.367,.119,.127,c)
  s.box(0,1.249,.208,1.117,.078,.133,gold,FLATINK,undefined,.72)
  s.halo(0,1.188,.219,.462,.179,.122)
  for(let j=0;j<3;j++){
    s.at(-.281+.23*j,-.119+j*.019,.49-j*.25,()=>{
      s.box(0,1.019+j*.012,0,.364,.014,.45,cream)
      s.box(0,1.029+j*.012,0,.324,.006,.384,big?old:navy)
    })
  }
  if(big)for(const side of sides)s.at(.516*side,-.424,.24*side,()=>{
    s.box(0,1.191,0,.918,2.243,.059,old,LINEN)
    for(const q of sides)s.box(q*.432,1.191,0,.035,2.262,.083,copper)
    moth(s,0,1.813,.038,.352)
  })
}
export const cabinetArt={lunchKit,blackout,starPress:body,printRails:hang,skySkirt:canopy,lightBox:tracing}
