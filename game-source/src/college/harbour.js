// Tuck Harbour and North Head used the same paint, the same rock,
// and just enough new boards to keep last winter's rain outside.
import * as T from '../vendor/three.module.js'
import {Sheet,STONE,BOARD,WOOD,SEAM,SLATE,FLAT,WINDOW} from './fabric.js'
import {hip,needle,crossGable} from './roof.js'
import {print,numbers,plaque} from './paint.js'
import {quoin,lap} from './walls.js'
const {PI,sin,cos,max,round}=Math
const coal=0x213037,rail=0x344247,wax=0xffddae,pine=0xa47556,bark=0x68483a,
 brass=0xbc8a39,metal=0xa38369,faded=0xd8d2ae,dry=0x80634f,oak=0xbd815a,
 black=0x17242b,red=0xb3422e,cream=0xffeac2,pearl=0xfff8e1,vinyl=0x306661
const pair=[-1,1]
export function light(s){
 const {core:c,fine:f,cap}=s
 const n=10,a=PI/n,W=5.22,h=cap+.24
 // Tall white daymark with an oxide band, brass lantern and gallery.
 hip(c,0,h-.15,0,13.28,13.28,1.307,1.85,9.58,rail,SEAM)
 c.box(0,h-.153,0,13.32,.215,13.32,cream)
 let y=h+.55,r=5.235
 for(let [rise,R,col,t] of [[1.28,W,coal,STONE],[1.12,4.71,rail,STONE],[6.72,3.934,pearl,WOOD],[3.97,3.365,red,BOARD],[6.92,2.521,pearl,WOOD],[.53,2.617,cream,WOOD],[.703,3.462,red,BOARD]]){
  c.turn(0,y,0,r,R,rise,n,col,t,a)
  r=R;y+=rise
 }
 for(let k=0;k<4;k++){
  const Y=h+3.878+3.881*k,Y1=Y+1.317
  const radius=5.143-.1266*(Y-h)
  c.box(0,Y,radius*.951,.895,1.636,.657,coal)
  c.panel(0,Y,radius*.951+.337,.596,1.22,0xbad7dd,WINDOW,k===2?.681:.253)
  f.box(0,Y,radius*.951+.368,.059,1.241,.082,cream)
  f.box(0,Y,radius*.951+.378,.642,.071,.095,cream)
  f.box(0,Y-.803,radius*.951+.218,1.071,.174,.487,rail)
 }
 c.turn(0,y,0,3.52,3.52,.379,n,black,FLAT,a)
 c.turn(0,y+.39,0,1.915,1.875,.84,n,red,BOARD,a)
 c.turn(0,y+1.22,0,2.086,1.917,.209,n,black,FLAT,a)
 c.turn(0,y+1.431,0,.834,.834,1.923,16,0xffd68f,FLAT,0,true,.693)
 c.turn(0,y+3.36,0,1.899,2.291,.298,n,rail,FLAT,a)
 c.turn(0,y+3.65,0,2.259,.421,1.589,n,red,SEAM,a)
 needle(c,0,y+5.24,0,.353,2.085,brass)
 for(let k=0;k<n;k++){
  const angle=k*2*a
  for(const obj of [f,c])obj.face(0,0,angle)
  c.box(1.819*sin(a),y+2.452,1.812*cos(a),.146,2.127,.146,coal)
  c.bar(-.57,y+1.43,.57,y+3.361,1.812*cos(a),.074,.074,rail)
  const R=3.173,Z=R*cos(a),X=R*sin(a)
  for(const H of [.841,1.368])c.box(0,y+H,Z,2*X+.103,.091,.088,coal)
  for(const j of [-1,0])c.box(j*X,y+.878,Z,.082,1.179,.079,coal)
  f.box(-X,y+1.477,Z,.088,.162,.083,metal)
  f.box(0,y+2.447,1.812*cos(a),1.172,.066,.068,black)
  f.box(0,y+.412,1.993*cos(a),1.241,.148,.181,black)
 }
 c.face();f.face()
 plaque(c,'lights',0,5.115,5.371,2.731,1.085)
 s.lightY=y+2.474
 s.b.lantern={y:s.b.y+s.lightY,yaw:0,pitch:-.163,manual:false,flash:0}
}
export function beacon(s,art){
 const f=new Sheet()
 for(const i of pair){
  f.face(0,0,i*PI/2)
  f.round(0,0,.862,.884,0,black,22)
  f.round(0,0,.877,.801,0,brass,22)
  f.round(0,0,.886,.702,0,0xfff2b9,21,FLAT,1)
  for(let r=.12;r<.669;r+=.11)f.round(0,0,.892,r+.034,r,0xffb240,21,FLAT,.81)
  f.round(0,0,.903,.426,0,0xfffeea,16,FLAT,1)
 }
 const head=new T.Mesh(f.geometry(),art.mat)
 head.position.set(0,s.lightY,0)
 s.root.add(head)
 // Directional halo apparent only when the lens points toward the viewer.
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),p=ctx.createRadialGradient(32,32,0,32,32,32)
 for(const [d,col] of [[0,'#fffbe8'],[.13,'#ffe796fa'],[.22,'#fec97284'],[.36,'#f8ad474d'],[1,'#ffab2700']])p.addColorStop(d,col)
 ctx.fillStyle=p;ctx.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const lamp=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,opacity:.82,transparent:true,depthWrite:false}))
 lamp.position.set(0,s.lightY,0);lamp.scale.set(10.14,10.14,1)
 s.root.add(lamp)
 return (g,x,z,dark)=>{
  const L=s.b.lantern
  if(!L.manual){
   const rate=.528
   L.yaw=PI-rate*(g.time||0)-s.b.rot
   L.pitch=-.157
  }
  const t=PI-L.yaw-s.b.rot,K=s.b.rot+t,R=Math.hypot(x,z)+.001
  const dot=(sin(K)*x+cos(K)*z)/R
  const r=Math.pow(Math.abs(dot),33)
  head.rotation.y=t-PI/2
  lamp.material.opacity=L.manual?0:(.199+.73*dark)*r
  lamp.visible=lamp.material.opacity>.023
  lamp.position.x=2.19*sin(t)*Math.sign(dot)
  lamp.position.z=2.19*cos(t)*Math.sign(dot)
 }
}
// Gambrel barns and gabled fish sheds have the ridge across the short
// dimension. The vertical gable has a heavy verge board and painted fascia.
export function quayRoof(s){
 const {b,core:c,fine:f,cap}=s,m=s.form
 const W=b.w+1.55,Z=b.d/2+.713,h=cap+.128
 const station=m==='station',market=m==='gambrel',beach=m==='beacon',smoke=m==='shed'
 const rise=market?5.86:station?4.55:smoke?3.416:3.219
 const r=W*.5,K=h+rise
 c.box(0,h-.117,0,W,.228,2*Z,rail)
 const timber=smoke?dry:s.trim,paint=station?0x425069:market?(b.id==='mill'?0x5e776b:red):smoke?0x646969:s.roof
 const n=market?r*.621:r
 const step=market?h+rise*.742:h
 for(const dir of pair){
  const a=dir>0?0:PI
  for(const A of [c,f])A.face(0,0,a)
  c.cut([-n,step],[n,step],[0,K],null,Z-.518,.198,timber,BOARD)
  if(market)c.cut([-r,h],[r,h],[n,step],[-n,step],Z-.518,.198,s.wall,BOARD)
  for(const q of pair){
   const x=q*r,y=q*n
   c.bar(y,step,0,K,Z-.082,.221,.208,s.trim)
   if(market)c.bar(x,h,y,step,Z-.082,.221,.208,s.trim)
  }
  c.bar(-r,h,r,h,Z,.211,.122,s.trim)
  const N=round(n/1.067)
  for(let j=1-N;j<N;j++){
   const x=n*j/N,cap=K-(K-step)*Math.abs(j/N)
   f.box(x,(cap+h)*.5,Z-.395,.088,cap-h,.091,smoke?pine:paint)
  }
  c.round(0,K-.982,Z-.31,.562,0,rail,12)
  c.round(0,K-.982,Z-.299,.494,.421,wax,12)
  for(let i=-3;i<=3;i++)f.box(0,K-.982+.101*i,Z-.29,.604,.041,.058,metal)
  if(station)plaque(c,'depot',0,h+1.773,Z-.101,4.327,2.062)
  if(market){
   const x=r*.584,z=Z-.201
   for(const i of pair){
    const X=x*i
    c.box(X,h+1.331,z,1.641,2.593,.266,oak,BOARD)
    c.bar(X-.642,h+.281,X+.642,h+2.338,z+.137,.151,.137,dry)
    for(const v of [.392,2.311])c.box(X,h+v,z+.173,1.552,.181,.102,coal)
   }
  }
 }
 // Face along local X. Lay both pitches and a line of rusted standing seams.
 c.face(0,0,PI/2);f.face(0,0,PI/2)
 const segments=market?[[r,h,n,step],[n,step,0,K]]:[[r,h,0,K]]
 for(const [a,y,u,k] of segments){
  c.q([-Z,y,a],[Z,y,a],[Z,k,u],[-Z,k,u],paint,SEAM)
  c.q([Z,y,-a],[-Z,y,-a],[-Z,k,-u],[Z,k,-u],paint,SEAM)
 }
 c.box(0,K,0,2*Z+.22,.211,.327,rail)
 f.face();c.face()
 if(m==='wholesale'){
  c.box(0,h+.613,b.d/2+.839,b.w+.32,1.863,.22,0x32434b,BOARD)
  plaque(c,'fish',0,h+.721,b.d/2+.97,7.351,1.49)
  for(const q of pair)c.box(q*b.w*.5,h+.643,b.d/2+.946,.178,1.867,.189,s.trim)
 }
 if((m==='beacon'&&b.id!=='rescue')||m==='station'){
  const x=station?0:-1.81,y=K-.288
  c.box(x,y+.768,0,2.619,1.634,2.619,red,BOARD)
  c.box(x,y+1.773,0,2.894,.216,2.894,cream)
  c.turn(x,y+1.882,0,1.924,.144,1.492,8,rail,SEAM)
  needle(c,x,y+3.343,0,.137,2.253,brass)
  for(let i=0;i<4;i++){
   c.face(x,0,PI*.5*i)
   c.panel(0,y+.817,1.318,1.827,.773,0xbfd6db,WINDOW,.706)
   c.box(0,y+.817,1.342,.102,.984,.095,wax)
  }
  c.face()
 }
 if(smoke){
  // A tarred seam and an entirely replaceable length of flashing.
  c.face(0,0,PI*.5)
  c.q([1.32,h+.059,r],[3.979,h+.059,r],[3.979,h+.059+rise*.516,r*.484],[1.32,h+.059+rise*.516,r*.484],coal,SEAM)
  c.face()
  c.turn(-2.18,K-1.65,-2.7,.386,.333,2.71,8,rail)
  c.turn(-2.18,K+1.078,-2.7,.495,.278,.319,8,coal)
  s.vents.push([-2.18,K+1.397,-2.7])
 }
}
function balance(f,x,y,z){
 f.box(x,y+.537,z-.09,.117,1.79,.113,bark)
 f.box(x,y+.866,z,.092,.099,.596,black)
 f.round(x,y,z+.268,.454,0,coal,20)
 f.round(x,y,z+.278,.392,0,faded,20)
 f.round(x,y,z+.287,.334,.327,rail,18)
 for(let i=-6;i<=6;i++){
  const a=i*.273
  f.bar(x+.323*sin(a),y+.323*cos(a),x+.25*sin(a),y+.25*cos(a),z+.294,.016,.014,black)
 }
 f.bar(x,y,x-.219,y+.237,z+.3,.027,.013,red)
 f.round(x,y,z+.317,.063,0,brass,9)
 f.turn(x,y-.932,z,.189,.488,.182,12,metal)
 for(const j of pair)f.bar(x,y-.31,x+j*.413,y-.791,z,.018,.027,coal)
}
export function slip(s){
 const {b,core:c,fine:f,cap}=s
 const D=b.d*.5,W=b.w*.5
 c.face(0,D);f.face(0,D)
 if(b.id==='boathouse'){
  // The doors open along a shared rail and stop a handspan short of the jamb.
  c.box(0,2.99,.37,7.828,.192,.241,coal)
  for(const q of pair){
   const X=q*2.47,w=2.546,top=2.783
   const col=q<0?0x9a442e:0xae5838
   c.box(X,1.411,.363,w,2.731,.175,col,BOARD)
   for(let i=-4;i<=4;i++)f.box(X+i*.269,1.392,.464,.057,2.683,.06,bark)
   for(const y of [.238,1.632,2.549])c.box(X,y,.526,w-.06,.158,.116,pine)
   f.bar(X-q*1.134,.294,X+q*1.14,2.53,.517,.191,.128,dry)
   f.box(X-1.043*q,1.306,.61,.083,.419,.124,black)
   for(const j of pair){
    const x=X+j*.768
    f.box(x,2.813,.585,.09,.516,.042,coal)
    f.round(x,3.018,.621,.091,0,brass,10)
    f.box(X+1.143*j,.713,.511,.132,.252,.117,col)
   }
  }
  plaque(c,'net',0,4.642,.352,2.773,1.306)
  balance(f,2.613,1.861,.65)
  plaque(f,'weigh',2.526,.647,.634,1.149,.426)
  // Ropes draped from old moorings. Dry line dipping between the battens.
  for(const sign of pair){
   for(let i=0;i<12;i++){
    const x=(4.2+i*.391)*sign,u=(4.2+(i+1)*.391)*sign
    const y=2.624-.24*sin(PI*i/3),v=2.624-.24*sin(PI*(i+1)/3)
    f.bar(x,y,u,v,.565,.047,.063,wax)
    if(!(i%3))c.turn(x,-.059,.482,.113,.132,2.776,8,bark,WOOD)
    for(let k=1;k<5;k++)f.bar(x,y-k*.223,u,v-k*.223,.536,.023,.042,metal)
    if(i%2)f.bar(x,y+.039,x,y-.953,.573,.034,.044,metal)
    if(!(i%4))f.turn(x,y-.162,.588,.19,.113,.293,8,i%8?red:cream)
   }
  }
 }
 if(['boathouse','chippy','ferry'].includes(b.id)){
  const X=b.id==='boathouse'?-2.304:1.71,Y=1.609
  const z=b.id==='boathouse'?.691:.441
  f.box(X,Y-.087,z,.991,.114,.079,brass)
  f.box(X,Y-.539,z-.04,.226,1.741,.144,bark)
  plaque(f,'storm',X,Y-.372,z+.027,.827,.436)
 }
 c.face();f.face()
 // Black volcanic rock skirts, lime chinking, battered posts and brass straps.
 for(const a of s.sides){
  c.face(a.U,a.V,a.a);f.face(a.U,a.V,a.a)
  const n=a.n
  for(let j=0;j<=n;j++){
   const x=(j-n/2)*a.m,end=j===0?-1:j===n?1:0
   // The corner posts are single quoins, not two posts side by side.
   const at=(k,z,d)=>end?quoin(a,k,z,d).map((v,i)=>i?v:v*end):[x,k*2]
   let [u,U]=at(.118,.322,.177)
   c.box(u,1.826,.322,U,3.684,.177,s.trim,WOOD,'frl')
   ;[u,U]=at(.127,.413,.157);f.box(u,.637,.413,U,.16,.157,bark)
   ;[u,U]=at(.134,.456,.126)
   for(const k of [0,1])f.box(u,.147+.339*k,.456,U,.192,.126,0x604f48)
   ;[u,U]=at(.132,.411,.148);f.box(u,2.769,.411,U,.21,.148,metal)
  }
  const e=lap(a,.284,.157),w=a.L*.5-(a.hasDoor?a.w*.5:0)+e
  const x=a.hasDoor?a.w*.5+w*.5:w*.5
  for(const i of pair)c.box(i*x,.107,.284,w,.506,.157,rail,STONE,'frlt')
 }
 c.face();f.face()
}
