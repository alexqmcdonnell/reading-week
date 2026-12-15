// The public face of sports and the evening social clubs.
// The Bandstand is the most recent piece: an old phonograph shell
// over the keyboard, with musical staves crossing all the way around.
import {BOARD,WOOD,FLAT,SEAM} from './fabric.js'
import {ECHO,TAIL} from './peal.js'
import {numbers} from './paint.js'
const {PI,sin,cos,abs}=Math,both=[-1,1]
const red=0xb92e2b,ruby=0xe1443a,orange=0xef7d3b,pitch=0x18202f,lake=0x2d5d76,
 blue=0x225181,ever=0x164842,mint=0x75b39e,turq=0x308279,ivory=0xfff0d4,
 shell=0xffe7bf,steel=0x4a4945,iron=0x394253,white=0xfffbea,sun=0xebaf32,
 gold=0xaf6e2f,honey=0xf9cb59,rust=0x9d3f27,wheat=0xe69f59
function shellac(s){
 const {core:c,fine:f}=s
 // Pavilion roof and an acoustic shell, ribs built up out of old
 // cedar bench planks, the back is patched with gold and green tin.
 const h=4.424,z=1.168,r=6.383
 for(let j=0;j<15;j++){
   const p=(k,u)=>{
     const a=k*PI/15
     return [r*u*cos(a),h+.837*r*u*sin(a),z+u*(1.065+.65*sin(a))]
   }
   const q=p(j,1),u=p(j+1,1)
   const A=p(j,.126),B=p(j+1,.126)
   c.q(A,q,u,B,j%2?turq:mint,WOOD)
   c.q(B,u,q,A,j%3?ever:gold,SEAM)
   c.bar(q[0],q[1],u[0],u[1],(q[2]+u[2])*.5,.229,.284,ever)
   c.bar(q[0],q[1],A[0],A[1],q[2],.124,.217,ivory)
   const arc=(k,t)=>{const [x,y,z]=p(k,t);return [x,y,z+.052]}
   f.q(arc(j,.882),arc(j,.941),arc(j+1,.941),arc(j+1,.882),sun)
   f.turn(q[0],q[1]+.035,q[2],.142,.123,.204,6,honey,ECHO,0,true,.33)
 }
 c.bar(-6.536,h,6.525,h,2.263,.242,.387,ever)
 c.round(0,h+.079,2.429,1.083,0,gold,12,FLAT,.016,0,PI)
 c.round(0,h+.083,2.49,.922,0,honey,14,ECHO,.19,0,PI)
 for(let i of both){
   c.box(i*6.169,4.617,1.021,.296,.473,2.131,ever)
   c.bar(i*3.295,4.27,i*1.403,8.126,1.505,.251,.408,gold)
 }
 // A syncopated figure, entirely before the shell so that it can be
 // read when you walk right under the overhang.
 const measure=x=>5.672+.368*sin(.821*x)+.154*cos(2*x)
 for(let j=0;j<4;j++)for(let k=-10;k<10;k++){
    const x=k*.911,h=j*.213
    f.bar(x,h+measure(x),x+.911,h+measure(x+.911),3.065,.064,.075,gold)
 }
 for(let [x,j] of [[-8.126,2],[-6.981,1],[-4.746,3],[-1.268,1],[.241,0],[3.117,3],[5.263,1],[6.499,1],[8.006,3]]){
   const y=measure(x)+j*.213,z=3.26
   f.round(x,y,z,.249,0,ivory,11,ECHO,.38)
   f.round(x,y,z+.037,.151,0,honey,9,ECHO,.49)
   f.bar(x+.176,y,x+.176,y+.873,z,.105,.087,ivory)
 }
 for(let d of both){
   const x=d*9.19
   c.box(x,5.288,2.975,.178,2.176,.314,ever)
   c.box(x,4.268,1.509,.293,.19,3.144,ever)
   c.box(x,5.517,3.043,.273,.136,.367,gold)
 }
}
function press(s){
 const {core:c,fine:f}=s,x=2.013,y=6.537,z=2.114
 // Reporter’s rangefinder. A long strip of perforated stock runs
 // across the cantilever edge and returns in a viewfinder.
 c.box(0,4.282,1.006,16.138,.532,2.429,pitch,SEAM)
 c.box(0,4.518,1.058,16.359,.172,2.487,shell)
 c.box(0,3.934,1.981,15.746,.171,.361,steel)
 for(let j=-12;j<=12;j++){
   const X=j*.613
   if(abs(j)<5)continue
   f.panel(X,4.171,2.234,.26,.247,ivory,ECHO,.214)
   f.box(X,3.874,2.139,.112,.226,.145,iron)
 }
 const a=-5.468
 for(let X of [-7.613,-3.483]){
   c.box(X,5.92,.817,.518,3.606,.816,iron,SEAM)
   f.box(X,5.921,1.268,.132,3.09,.112,ivory)
 }
 for(let Y of [4.828,7.28]){
   c.box(a,Y,.818,4.562,.417,.837,rust)
   c.box(a,Y,1.408,4.747,.191,.252,honey)
 }
 // The lens itself is open. Players in the gallery above can be
 // seen in the viewfinder, even at quite a distance from the glass.
 const ring=(R,r,l,h,c1,c2)=>{
   const p=(a,r,z)=>[x+r*cos(a),y+r*sin(a),z]
   for(let j=0;j<20;j++){
     const a=j*PI/10,u=a+PI/10
     c.q(p(a,R,h),p(u,R,h),p(u,r,h),p(a,r,h),c1)
     c.q(p(a,r,l),p(u,r,l),p(u,R,l),p(a,R,l),iron)
     c.q(p(a,R,l),p(u,R,l),p(u,R,h),p(a,R,h),j%2?c1:c2)
     c.q(p(a,r,h),p(u,r,h),p(u,r,l),p(a,r,l),c2)
   }
 }
 ring(2.276,1.845,.237,1.15,iron,steel)
 ring(2.012,1.661,1.103,1.94,pitch,iron)
 ring(1.932,1.517,1.919,z,ivory,wheat)
 for(let j=0;j<18;j++){
   const a=j*PI/9
   f.bar(x+1.651*cos(a),y+1.651*sin(a),x+1.863*cos(a),y+1.863*sin(a),z+.021,.071,.022,j%3?pitch:red)
 }
 f.round(x+2.943,y+1.289,.748,.378,0,ruby,14,ECHO,.31)
 c.box(x+2.955,y+1.289,.374,.902,.917,.599,shell)
 for(let i=0;i<7;i++)c.box(x+4.097+.431*i,5.987,.387,.231,2.673,.679,i%2?iron:steel)
}
function pretzel(s){
 const {core:c,fine:f}=s,x=0,y=5.663,z=.923
 c.box(x,y-.781,.646,3.028,2.643,.448,red,BOARD)
 c.box(x,y-.642,.872,2.676,2.244,.311,pitch)
 c.box(x,y+.547,.661,3.391,.229,.915,shell)
 c.box(x,y+.781,.647,2.915,.277,.876,red)
 const path=[[-.738,-1.067],[-.169,-.43],[.506,.174],[.871,.191],
   [1.193,-.074],[1.251,-.469],[1.003,-.856],[.521,-1.091],
   [0,-1.147],[-.521,-1.091],[-1.003,-.856],[-1.251,-.469],[-1.193,-.074],
   [-.871,.191],[-.506,.174],[.169,-.43],[.738,-1.067]]
 for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[r,t]=path[j],Z=z+.358+j*.018
   f.bar(a,y+b,r,y+t,Z,.216,.202,wheat)
   f.bar(a,y+b+.03,r,y+t+.033,Z+.109,.121,.016,honey,ECHO)
   if(j%3!==1)f.round(r,y+t-.045,Z+.16,.048,0,white,6,ECHO,.22)
 }
 for(let d of both){
   const X=d*1.916
   c.box(X,4.363,.993,.923,1.577,.179,shell)
   c.box(X,3.96,.649,.19,1.061,.647,red)
   numbers(f,9,X,4.35,1.126,.984)
   for(let j=0;j<3;j++){
      const x=d*(2.829+j*1.362)
      f.box(x,4.517,.603,.069,2.286,.067,shell)
      const uv=[0,1,1,0,0,1]
      c.q([x,4.787,.641],[x+1.237,5.253,.641],[x,5.651,.641],null,j===1?ivory:ruby,TAIL,uv)
   }
 }
}
function loon(s){
 const {core:c,fine:f}=s
 // A sheltered roost atop the old verandah.
 const y=6.777,z=1.02
 c.box(0,y,.589,7.381,.26,1.77,ever,WOOD)
 for(let i of both){
   c.bar(i*3.384,6.839,i*4.816,8.204,.915,.188,.355,ever)
   c.bar(i*4.816,8.204,i*1.113,9.691,.893,.212,.361,ever)
   c.bar(i*.97,7.026,i*4.781,8.113,.647,.176,.211,wheat)
   f.bar(i*4.887,8.359,i*1.152,9.852,.926,.141,.38,gold)
 }
 c.box(0,9.744,.917,2.583,.321,.444,ever)
 const moon=.317
 c.round(moon,8.268,z,1.263,0,sun,24,ECHO,.114)
 // The white throat band and red eye distinguish the loon at dusk.
 c.cut([-2.815,7.619],[-1.201,7.248],[1.941,7.248],[1.608,7.912],z+.15,.152,pitch)
 c.cut([-2.164,7.572],[1.71,7.637],[-.252,8.17],[-1.003,8.163],z+.16,.155,pitch)
 c.cut([1.939,7.248],[2.307,7.608],[2.073,8.592],[1.449,8.516],z+.161,.158,pitch)
 c.cut([1.27,7.44],[2.037,7.529],[1.494,8.365],null,z+.158,.17,pitch)
 c.round(1.812,8.614,z+.244,.523,0,pitch,12)
 c.cut([2.103,8.379],[3.221,8.628],[2.09,8.704],null,z+.157,.116,pitch)
 for(let j=-1;j<=1;j++)f.bar(1.601+j*.107,8.252,1.686+j*.123,7.982,z+.286,.069,.074,shell)
 for(let j=0;j<9;j++)f.box(-1.842+j*.378,7.583+.321*sin(j*.348),z+.282,.214,.151,.061,ivory)
 f.round(1.992,8.727,z+.281,.087,0,ruby,8,ECHO,.76)
 // Floating silhouettes of two chicks alongside.
 for(let x of [-3.58,3.837]){
    f.round(x,7.331,z,.391,0,steel,8)
    f.round(x+.231,7.611,z+.087,.241,0,pitch,9)
    f.bar(x+.31,7.606,x+.711,7.653,z+.127,.081,.039,shell)
 }
 for(let j=0;j<3;j++)f.box(0,y+.318+.13*j,1.213,9.101-.517*j,.087,.128,j===1?lake:mint)
}
const shows={press,dugout:pretzel,pavilion:shellac,dive:loon}
export function boxoffice(s){
 const make=shows[s.b.id]
 if(!make)return
 s.core.face(0,s.b.d*.5);s.fine.face(0,s.b.d*.5)
 make(s)
 s.core.face();s.fine.face()
}
