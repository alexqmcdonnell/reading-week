// LOONLIGHT  ◆  Bellwether Lantern Society, apprentice workshop
// In flight, a common loon holds its neck low, much nearer level than
// a duck. All the warmth is in the belly. Dark shoulders and the small
// moonlight chequers along the back read as a silhouette from shore.
import * as T from '../vendor/three.module.js'
import {mix,smooth,clamp} from '../shore.js'
import {Paper,silk,at,vec,PI,tau,sin,cos,abs,max,min,sqrt,hypot,atan2,
   wood,brass,gold,flame,orange,soot,ink,teal,sky,spruce,cream,lemon,wine} from './cane.js'
const fir=0x092b38,blue=0x164955,copper=0xc97b47,coal=0x0e1621,poppy=0xf0392e
const ring=(a,f,h,n=16)=>Array.from({length:n+1},(_,i)=>f(a+i*tau/n,h))
const bands=[
 // z, x, y, width, depth
 [-3.93,0,.516,.642,.626],
 [-3.41,0,.26,.81,.781],
 [-2.86,0,.064,1.08,.94],
 [-2.23,0,.018,1.328,1.16],
 [-1.39,0,.005,1.531,1.342],
 [-.51,0,0,1.62,1.42],
 [.45,0,0,1.66,1.395],
 [1.37,0,.035,1.61,1.276],
 [2.25,0,.09,1.42,1.08],
 [3.07,0,.142,1.08,.86],
 [3.79,0,.228,.71,.56],
 [4.49,0,.29,.492,.296],
 [5.22,0,.33,.059,.05]
]
function hull(m){
 const hues=[fir,spruce,blue,0x0c3d47,0x082f38]
 const stripe=(j,i,c,s)=>{
   if(c<-.32)return [i%3?cream:0xffdfb0,.87]
   if(c<-.14)return [lemon,.74]
   if(c<.01)return [i%2?ink:fir,.11]
   return [hues[((i>>1)*5+j*13)%hues.length],.36]
 }
 function wire(j,i,[a,b,c,d]){
   const bottom=a[1]<-.44,big=i%6===0
   const bead=j%2!==0
   if(big||bottom||i%2===1)m.rod(a,d,big?.022:.012,big?brass:ink,-.28,4)
   m.rod(a,b,bead?.026:.016,bottom?copper:ink,-.19,4)
   // Each cream mark is a tiny window set into the curved paper.
   if(j<2||j>9||min(i,23-i)>5||j%2&&min(i,23-i)===5)return
   function inlay(u,v){
     const off=at(at(a,b,u),at(d,c,u),v)
     off[1]+=.016
     off[0]*=1.018
     return off
   }
   const small=j===2||j===9
   const f=small?.249:.219
   m.quad(inlay(f,.25),inlay(1-f,.29),inlay(1-f,.75),inlay(f,.68),small?gold:cream,small?.68:1.04)
 }
 m.body(bands,24,stripe,wire)
 // Brass rubbing strips, the gold side stripe of the old mail steamer
 // and strings of circular portholes glowing along the waterline.
 for(const sign of [-1,1]){
   const pts=bands.map(([z,u,y,w,h])=>[(w+.008)*sign,y-.12*h,z])
   m.bend(pts,.052,brass,-.9,6)
   for(let j=2;j<10;j++){
     const [x,y,z]=pts[j]
     m.sphere(x,y,z,.089,.173,.192,ink,.24,9,5)
     m.sphere(x+sign*.036,y,z,.088,.126,.141,lemon,1.78,9,4)
   }
   for(let i=0;i<3;i++){
     const base=[sign*(.215+i*.306),.316,3.45]
     plumage(m,base,sign*.273*(i+.3),.033+i*.063,2.635-i*.164,.397-i*.062,0,ink,.3,sign,false)
   }
 }
}
const neck=[
 [-4.368,0,.778,.027,.03],
 [-4.214,0,.85,.311,.247],
 [-4.02,0,.934,.633,.57],
 [-3.752,0,1.01,.847,.784],
 [-3.411,0,1.051,.937,.883],
 [-3.144,0,1.06,.959,.924],
 [-2.862,0,1.037,.937,.902],
 [-2.536,0,.952,.844,.791],
 [-2.239,0,.788,.716,.661],
 [-2.001,0,.651,.64,.592],
 [-1.839,0,.548,.601,.568],
 [-1.657,0,.412,.596,.589],
 [-1.438,0,.261,.6,.609],
 [-1.219,0,.129,.638,.623],
 [-.965,0,.004,.682,.636],
 [-.654,0,-.111,.71,.675],
 [-.169,0,-.213,.737,.699],
 [.425,0,-.347,.741,.684],
 [.905,0,-.487,.687,.73]
]
function head(p){
 const m=new Paper(p)
 const stripe=(j,i,c,s)=>{
    const side=abs(s)>.472
    if((j>=10&&j<=12&&side)||(j===8&&abs(s)>.891)||(j===14&&abs(s)>.843)){
      return i%3===1?[0xffebb7,.73]:[cream,.97]
    }
    if(j>14&&c<-.52)return [cream,.89]
    if(j>5&&c>.72)return [j%2===0?teal:spruce,.28]
    if(j<8&&c>.46)return [0x123c49,.19]
    return [i%4===0?fir:ink,.23]
 }
 m.body(neck,20,stripe,(j,i,[a,b,c,d])=>{
   if((j>=10&&j<=12||j===8||j===14)&&a[1]<1.14)m.rod(a,d,.013,ink,.11,4)
   if(j%3===2||j===10||j===13)m.rod(a,b,.016,0x12262d,-.23,4)
   if(i%5===0)m.rod(a,d,.017,brass,-.58,4)
 })
 // Slim and pointed. A strip of glowing cedar in each mandible.
 const beak=[
   [-6.482,0,.892,.02,.02],[-6.39,0,.87,.057,.055],
   [-5.747,0,.78,.137,.124],[-4.997,0,.756,.266,.215],
   [-4.241,0,.787,.395,.306],[-3.991,0,.84,.56,.351],[-3.66,0,.811,.629,.41]
 ]
 m.body(beak,12,(j,i,c)=>[j<2||c>.76?brass:coal,-.85])
 for(const sign of [-1,1]){
   m.bend(beak.map(([z,x,y,w,h])=>[x+sign*(w+.009),y-h*.027,z]),.027,lemon,1.4,5)
   m.sphere(.333*sign,.934,-4.59,.042,.039,.147,soot,-.6,8,4)
   const x=.879*sign
   // Glass bullseye, with a single candle and a white glint.
   for(const [shift,r,col,lit] of [[-.071,.341,coal,.05],[.004,.275,brass,-.77],[.034,.24,wine,.24],[.07,.201,poppy,1.16],[.106,.121,soot,.04]]){
     m.sphere(x+shift*sign,1.19,-3.468,.094,r,r*.962,col,lit,14,8)
   }
   m.sphere(x+.191*sign,1.247,-3.525,.039,.044,.047,cream,1.84,8,5)
   m.sphere(x+.165*sign,1.27,-3.36,.026,.024,.027,lemon,1.14,7,4)
   m.bend([[-3.91,.57,1.411],[-3.61,.777,1.527],[-3.32,.86,1.532],[-2.958,.803,1.496]].map(([z,u,y])=>[u*sign,y,z]),.025,sky,.51)
 }
 return m.finish('Hand-blown red glass')
}
// A paper feather folded on its quill. Each plane catches light separately.
function plumage(m,at0,x,y,z,w,twist,dye,lum,sign,windows=true){
 const length=hypot(x,z),normalX=z/length,normalZ=-x/length
 const samples=[0,.46,.707,.865,.961,1],edges=[.54,1,.937,.72,.359,.009]
 let last,crown
 const shaft=[]
 for(let n=0;n<samples.length;n++){
   const t=samples[n],r=edges[n]*w
   const mid=[at0[0]+x*t,at0[1]+y*t+.09*sin(t*PI),at0[2]+z*t]
   const edge=d=>[mid[0]+r*normalX*d,mid[1]-.184*r+twist*d*r,mid[2]+r*normalZ*d]
   const arc=[edge(-1),mid,edge(1)]
   if(n){
    const col=n===2&&windows?cream:n===3&&windows?lemon:dye
    const glow=n>1&&n<4&&windows?.936:lum
    for(let i=0;i<2;i++)m.quad(last[i],last[i+1],arc[i+1],arc[i],col,glow*(i?.89:1.12))
    m.rod(last[sign>0?2:0],arc[sign>0?2:0],.014,ink,-.3,4)
   }
   shaft.push(mid)
   last=arc
 }
 m.bend(shaft,.019,gold,-.39,4)
}
function wing(m,distal){
 const root=distal?0:1.046
 const L=distal?3.93:4.2
 const n=distal?7:8
 const chords=distal?
   [[0,.0,2.83],[1.06,.16,2.52],[2.256,.61,2.106],[3.32,1.401,1.31],[3.996,2.283,.19]]:
   [[0,.0,3.188],[1.024,-.156,3.437],[2.45,-.175,3.386],[3.475,-.078,3.147],[4.2,.0,2.83]]
 function pt(u,v,up=true){
    let low=0
    while(low<chords.length-2&&chords[low+1][0]<u)low++
    const a=chords[low],b=chords[low+1],t=(u-a[0])/(b[0]-a[0])
    const w=mix(a[2],b[2],t)
    const z=mix(a[1],b[1],t)
    const camber=(up?.271:-.144)*sin(v**.745*PI)
    return [u+root,(camber+.163*(1-v))*min(1,w*.77),z+v*w]
 }
 const cross=[0,.12,.38,.452,.578,.652,.763,.885,1]
 for(let k=0;k<n;k++){
    const u0=L*k/n,u1=L*(k+1)/n
    for(const up of [true,false]){
      for(let j=1;j<cross.length;j++){
        const a=cross[j-1],b=cross[j]
        const spot=k%2===1&&j===4||k%2===0&&j===6
        const tint=spot?cream:j===1?ink:j===7?teal:up?k%2?blue:spruce:k%2?cream:lemon
        m.quad(pt(u0,a,up),pt(u1,a,up),pt(u1,b,up),pt(u0,b,up),tint,spot?.982:up?.421:.71)
      }
      m.bend(cross.map(v=>pt(u0,v,up)),.017,brass,-.29,4)
    }
    m.rod(pt(u0,0),pt(u1,0),.085,brass,-.81,7)
    m.rod(pt(u0,.995),pt(u1,.995),.039,brass,-.4,6)
    const base=pt((u0+u1)*.5,.768,false)
    base[1]+=.04-k*.005
    const dx=distal?1.21+k*.189:.09+k*.063
    const dy=distal?-.191+.04*k:-.26
    const dz=distal?1.91-.074*k:1.99-.054*k
    plumage(m,base,dx,dy,dz,distal?.437:.329,distal?.104:.045,k%2?ink:fir,.27,1,k%3!==0)
 }
}
function saddle(m){
 // Oak seat for one, a brass stanchion and a tiny footrest.
 for(const side of [-1,1]){
   const s=side
   m.rod([s*.26,1.122,.701],[s*.36,1.822,.701],.055,brass,-.81,7)
   m.rod([s*.26,1.219,-.31],[s*.328,1.708,-.256],.057,brass,-.79,7)
   m.rod([s*.359,1.839,.70],[s*.328,1.911,-.256],.038,wood,-.51,6)
   m.rod([s*.276,1.22,-.686],[s*.276,1.487,.335],.073,wood,-.31,7)
 }
 for(const [y,w,d,c,e] of [[1.457,.888,.963,brass,-.54],[1.532,.797,.902,wine,.26],[1.624,.687,.78,poppy,.31],[1.671,.649,.744,wood,-.37]]){
   m.sphere(0,y,.433,w*.56,.106,d*.657,c,e,12,5)
 }
 m.rod([-.41,1.676,-.28],[.41,1.676,-.28],.065,brass,-.75,9)
 m.sphere(.276,1.771,-.28,.107,.123,.104,gold,.532,7,5)
}
export function lantern(g){
 const luminosity={value:.94}
 const skin=silk(g,luminosity)
 const root=new T.Group();root.name='Loonlight · Festival lantern'
 const shell=new Paper(skin)
 hull(shell);saddle(shell)
 const main=shell.finish('Paper hull and loan saddle',root)
 const eye=head(skin)
 eye.position.set(0,.735,-3.24);root.add(eye)
 const a=new Paper(skin),b=new Paper(skin)
 wing(a,false);wing(b,true)
 const left=a.finish('Twelve quills')
 const tip=b.finish('Primary feathers')
 const wings=[]
 for(const side of [-1,1]){
    const outer=tip.clone(),inner=left.clone(),joint=new T.Group()
    outer.position.set(5.246,0,0)
    joint.add(inner,outer)
    joint.scale.x=side
    joint.position.set(0,.24,-1.855)
    root.add(joint)
    wings.push({joint,inner,outer,side})
 }
 const seat=vec(0,1.289,.443)
 g.scene.add(root)
 function pose(t,u,glow=1,turn=0,look=0){
   luminosity.value=glow
   const flap=sin(t),lift=sin(t-.663)
   for(const {side,joint,outer} of wings){
      const rest=.238+.084*flap
      const full=.113+.401*flap+.04*sin(t+.11)
      joint.rotation.z=side*(mix(rest,full,u)+side*turn*.084)
      outer.rotation.z=mix(-.521+.11*lift,.114+.494*lift,u)
      outer.rotation.y=.117*mix(.78,.27,u)
   }
   eye.rotation.y=look
   eye.rotation.x=.085-.18*u+flap*(.037+.03*u)
   eye.rotation.z=-turn*.13
 }
 return {root,wings,seat,main,eye,skin,pose,luminosity}
}
