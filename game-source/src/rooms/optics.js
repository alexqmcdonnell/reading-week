// The science club repaired a brass refractor using sections of a spare
// camera mount. Cue the same winding screws on the Press Box equipment.
import {oak,pine,walnut,ink,spruce,cream,copper,brass,steel,clay,WOOD,LINEN,FLATINK,tau} from './studio.js'
import {hands as S} from './fixtures.js'
import {macLeod,clubSun,planet,schoolProjects} from './meridian.js'
import {cabinetArt} from '../orrery/brass.js'
const {sin,cos,PI}=Math
function mount(s,y,u,c=oak){
 s.spot(0,.046,u*1.485,u*1.419,.568)
 for(let i=0;i<3;i++){
   const a=i*tau/3,x=sin(a+PI),z=cos(a+PI)
   const p=[x*u,.052,z*u],b=[x*u*.131,y-.061,z*u*.131]
   for(const k of S){
     s.pole([p[0]+k*z*.028,p[1],p[2]-k*x*.028],[b[0]+k*z*.043,b[1],b[2]-k*x*.043],.036,c,6,.049)
   }
   s.pole(p,[x*u*.934,.169,z*u*.934],.071,ink,7)
   const f=.697
   s.pole([x*u*(1-f*.869),f*y,z*u*(1-f*.869)],[x*u*(1-f*.869-.051),f*y+.096,z*u*(1-f*.869-.051)],.086,brass,7)
   s.pole([x*u*.544,y*.483,z*u*.544],[0,y*.574,0],.024,ink)
 }
 s.turn(0,y-.091,0,.211,.177,.136,14,ink)
 s.turn(0,y+.034,0,.186,.186,.054,14,brass)
}
export function telescope(s,o){
 if(o.big)return macLeod(s)
 const c=spruce,h=1.941
 schoolProjects(s)
 mount(s,1.558,.964,pine)
 s.turn(0,1.589,0,.081,.084,.33,12,copper)
 s.turn(0,1.72,0,.109,.109,.081,12,brass)
 s.pole([-.16,1.827,0],[.187,1.827,0],.119,ink,11)
 s.pole([.164,1.827,0],[.377,1.687,.031],.049,brass,8)
 s.oval(.379,1.686,.032,.077,.073,.069,copper,9)
 s.pole([0,1.913,-.143],[-.059,1.579,.434],.023,brass,7)
 s.pole([-.059,1.579,.424],[-.059,1.524,.561],.028,walnut,8)
 const point=(z,x=0,v=0)=>[x,h-z*(h-1.496)/.98+v,z]
 const tube=(a,b,r,f,r2=r,n=18)=>s.pole(point(a),point(b),r,f,n,r2)
 tube(1.013,.884,.043,ink,.053)
 tube(.884,.702,.068,brass,.067)
 tube(.702,.577,.108,copper,.136)
 tube(.577,-.273,.137,c,.158)
 tube(-.273,-1.071,.156,brass,.213)
 tube(-1.071,-1.266,.233,c)
 tube(-1.257,-1.364,.243,brass)
 for(const z of [.579,.519,.061,-.18,-.281,-.739,-1.026])tube(z,z-.042,z<-.7?.221:.169,z<-.7?copper:brass)
 s.oval(...point(-1.346),.234,.213,.119,0x244363,12,.25)
 s.oval(...point(.994),.054,.054,.041,0x346594,8,.227)
 s.oval(...point(1.023,.017,.011),.017,.017,.015,0xc9fbff,7,.36)
 for(const z of [.277,-.142])s.pole(point(z,.082,.029),point(z,.229,.207),.023,ink,6)
 s.pole(point(.402,.234,.211),point(-.29,.234,.211),.076,c,9)
 s.pole(point(.491,.234,.211),point(.311,.234,.211),.058,copper,9)
 s.pole(point(-.23,.234,.211),point(-.341,.234,.211),.084,brass,8)
 s.oval(...point(.475,.234,.211),.043,.046,.029,ink,7)
}
function camera(s,o){
 mount(s,1.316,.639,oak)
 s.box(0,1.619,-.061,.691,.503,.633,walnut,WOOD)
 s.box(0,1.608,-.053,.749,.538,.537,ink,LINEN)
 for(let j=0;j<6;j++)s.box(0,1.62,.216-.086*j,.767,.539,.026,j%2?copper:oak,WOOD)
 s.box(0,1.627,.291,.718,.536,.062,brass)
 s.box(0,1.631,.334,.673,.483,.034,ink)
 s.box(-.243,1.876,.195,.143,.154,.232,ink)
 s.panel(-.244,1.913,.314,.103,.038,steel)
 for(let j=0;j<5;j++)s.pole([0,1.633,.34+j*.068],[0,1.633,.418+j*.068],j%2?.157:.181,j%2?ink:brass,13)
 s.oval(0,1.633,.68,.133,.132,.039,0x2c354f,11)
 s.oval(.029,1.677,.711,.049,.046,.009,0x6abfd6,9,.27)
 s.pole([.284,1.808,0],[.427,2.136,0],.035,steel,5)
 s.round(.427,2.138,0,.213,0,steel,17)
 s.round(.427,2.138,.017,.181,0,cream,17,FLATINK,.435)
 s.round(.427,2.138,.039,.076,0,0xeaf9fb,11,FLATINK,1)
}
function tripodMap(s,o){
 const w=o.w||3.217,h=o.h||1.66
 s.spot(0,.076,w*.784,.634)
 for(const k of S){
   const x=k*(w*.5-.272)
   s.box(x,1.178,-.039,.113,2.291,.176,oak,WOOD)
   s.box(x,.108,0,.157,.173,.719,ink)
 }
 s.box(0,1.498,.041,w+.209,h+.149,.154,walnut,WOOD)
 s.picture(0,1.498,.144,w,h,'atlas',brass,.254)
 for(const k of S)s.round(k*(w*.49),1.505-h*.468,.218,.034,0,brass,7)
}
function solar(s,o){
 const h=o.h||3.366,k=o.k||1
 s.turn(0,h-.643,0,.026,.026,s.b.ceiling-h+.649,8,brass)
 clubSun(s,h)
 s.moving(0,h-.57,0,(m,t,b)=>{m.rotation.y=b+t*.193},q=>{
   const worlds=[[.743,.114,steel],[1.053,.153,copper],[1.397,.206,0x4086ab],[1.794,.157,clay],[2.398,.344,0xdf8640],[3.089,.297,brass]]
   for(const [i,[r,size,c]]of worlds.entries()){
     const a=r*5.719,u=k*r*sin(a),v=k*r*cos(a)
     q.pole([0,.191,0],[u,.191,v],.017,brass,5)
     q.pole([u,.208,v],[u,-.313,v],.011,steel,4)
     planet(q,i,u,-.314,v,size,c)
   }
 })
}
export const opticsArt={...cabinetArt,tripodMap,camera,telescope,solar}
