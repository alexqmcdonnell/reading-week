// Jubilee's hour and minute hands use the campus time directly. The four
// clock faces are anchored to the stonework independent of frame rate.
import * as T from '../vendor/three.module.js'
import {Sheet,STONE,SLATE,SEAM,WOOD,ASHLAR,WINDOW,ORNAMENT,SIGN,STANDARD,FLAT,DIAL} from './fabric.js'
import {archivolt} from './walls.js'
import {eaves,clock,pendulum} from './crown.js'
const {PI,sin,cos,abs}=Math
const lime=0xe6dec7,chalk=0xffefcb,bronze=0xd4a655,shadow=0x827264,steel=0x234047,black=0x11202b,dark=0x11151b
const roof=0x344e58,copper=0x3a847f,stone=0xd4c7ad
const hr=22.8
function hands(minute){
 const c=new Sheet(),w=minute?.095:.148,r=minute?2.391:1.699
 c.cut([-w,-.41],[w,-.41],[w*.62,r*.823],[-w*.62,r*.823],0,.034,dark)
 c.cut([0,r*.664],[w*1.8,r*.806],[0,r],[-w*1.8,r*.806],0,.034,dark)
 c.round(0,-.442,.022,w*1.56,.029,dark,10)
 c.round(0,.0,.027,.127,0,minute?bronze:dark,16)
 return c.geometry()
}
function stoneBand(c,Z,y,w,h,col){
 c.box(0,y,Z,w,h,w,col)
}
function niche(c,f,x,y,z,w,h){
 const r=w*.5
 c.panel(x,y+h*.5,z+.015,w,h,black)
 c.round(x,y+h,z+.016,r,0,black,10,FLAT,0,0,PI)
 archivolt(c,x,y+h,z+.145,r,.19,.292,lime,11,chalk)
 for(const k of [-1,1])c.box(x+k*(r+.095),y+h*.5,z+.097,.179,h,.246,lime,ASHLAR,'frl')
 for(let i=0;i<10;i++){
  f.box(x,y+.21+i*(h-.26)/9,z+.059,w-.086,.104,.117,i%2?0x35404a:0x495459,FLAT,'ftu')
 }
 for(let i=1;i<4;i++)f.bar(x,y+h,x+cos(i*PI/4)*(r-.04),y+h+sin(i*PI/4)*(r-.04),z+.075,.048,.054,bronze)
}
const signs=[-1,1]
export function jubilee(s,art){
 const {b,root,core:c,fine:f}=s,Z=b.d*.5-3.54,A=4.14
 // The lower tower rises over a stone arch above the main through-door.
 c.box(0,10.0,Z,A*2,10.24,A*2,lime,STONE)
 c.box(0,20.619,Z,A*2,11.262,A*2,stone,ASHLAR)
 for(const [y,w,h,k] of [
  [5,8.87,.28,shadow],[5.24,8.99,.201,chalk],[12.22,8.79,.23,shadow],
  [12.46,8.93,.295,chalk],[13.19,8.6,.102,chalk],[18.92,8.6,.3,lime],
  [19.19,8.74,.2,shadow],[19.42,8.98,.268,chalk],[25.96,8.62,.21,lime],
  [26.18,8.9,.248,shadow],[26.43,9.07,.35,chalk]
 ])stoneBand(c,Z,y,w,h,k)
 for(const i of signs)for(const j of signs){
  const x=i*3.86,z=Z+j*3.86
  c.box(x,15.85,z,1.12,21.48,1.12,stone,ASHLAR)
  for(const y of [6.21,12.24,14.4,18.62,20.27,25.626]){
   f.box(x,y,z,1.24,.151,1.24,shadow)
   f.box(x,y+.183,z,1.32,.22,1.32,chalk)
  }
 }
 const hands0=hands(false),hands1=hands(true)
 for(let i=0;i<4;i++){
  const a=i*PI*.5,X=sin(a)*A,V=Z+cos(a)*A
  c.face(X,V,a);f.face(X,V,a)
  // Four sides share the same chapter ring and enamel dial.
  clock(s,hr)
  const face=new T.Group()
  face.name='Clock face '+(i+1)
  face.position.set(X,hr,V);face.rotation.y=a
  const H=new T.Mesh(hands0,art.mat),M=new T.Mesh(hands1,art.mat)
  H.position.z=1.018;M.position.z=1.097
  face.add(H,M);root.add(face)
  s.hands.push([H,M])
  for(let k=-1;k<=1;k++)if(k||i)niche(c,f,k*1.921,14.788,.0,1.276,2.8)
  c.box(0,14.445,.13,7.76,.346,.493,chalk)
  c.box(0,14.13,.131,7.76,.271,.39,shadow)
  for(let k=-4;k<=4;k++){
   const x=k*.766
   f.box(x,25.88,.176,.284,.411,.271,shadow)
  }
  if(i!==0)continue
  pendulum(s)
  c.round(0,8.994,.064,2.59,0,shadow,32)
  c.round(0,8.994,.089,2.44,0,chalk,32)
  c.round(0,8.994,.112,2.21,0,0xffffff,32,ORNAMENT,.697)
  f.box(0,6.26,.139,6.58,.178,.49,shadow)
  f.box(0,11.764,.139,6.58,.173,.49,lime)
  for(const j of signs){
   f.box(2.952*j,8.95,.216,.241,5.574,.304,chalk,ASHLAR)
   f.box(2.952*j,11.62,.24,.472,.34,.488,chalk)
   f.box(2.952*j,6.56,.24,.424,.39,.447,chalk)
  }
 }
 c.face();f.face()
 eaves(s)
 // Two university standards flank the approach, set off from the masonry.
 c.face(0,b.d*.5,0);f.face(0,b.d*.5,0)
 for(const i of signs){
  const x=5.688*i,z=1.07
  for(const y of [11.93,6.193]){
   c.box(x,y,.559,.07,.105,1.118,black)
   c.box(x,y,z,2.73,.116,.108,bronze)
   for(const k of [-1,1])f.round(x+k*1.377,y,z+.057,.135,0,bronze,9)
  }
  c.box(x,9.058,z,2.275,5.592,.06,0x113f2f)
  c.panel(x,9.058,z+.04,2.273,5.584,0xffffff,STANDARD,.225)
 }
 c.face();f.face()
}
