// Three conversions of the same timber frame. Visit the split to see
// banded gneiss, the canoe shop for green woodworking and the ropes
// course to see why the ropes course had to move outdoors.
import {BOARD,WOOD,SEAM} from './fabric.js'
import {TAIL,ECHO} from './peal.js'
const {abs,cos,PI}=Math,both=[-1,1]
const cherry=0x8b3e25,cedar=0xb66637,heart=0xebaf62,husk=0xfbe0b0,
 steel=0x445259,iron=0x273042,copper=0x489286,pine=0x28534f,
 orange=0xf4763a,gold=0xf6bc33,plum=0x863348
function quarry(s){
 const {core:c,fine:f}=s
 // One transom roof sliced and shifted along an inclined plane.
 const strata=[0x5ab69c,0x63b4ba,0xc5e8cf,0xc7856e,0x93b698,0x4697a6]
 for(let d of both){
    const x=t=>d*(.171+9.776*t)+1.372-.622*t
    const y=t=>3.863+(1-t)*(d<0?5.892:3.583)
    const A=[x(1),3.497],B=[x(0)-2.517,3.496],C=[x(0),y(0)]
    c.cut(...(d>0?[B,A,C]:[A,B,C]),null,-1.012,3.953,pine,BOARD)
    c.bar(...A,...C,1.048,.248,.596,steel)
    c.bar(...B,...C,1.244,.278,.391,iron)
    for(let j=0;j<6;j++){
      const p=(a,b)=>[.94*(B[0]+(A[0]-B[0])*a+(C[0]-B[0])*b),
        3.613+.91*(C[1]-B[1])*b]
      const arc=(t,x)=>p((1-t)*x,t+cos(4*t-x*.853)*.045*(1-t))
      const u=j/6,v=(j+1)/6
      const shape=[arc(u,0),arc(u,1),arc(v,1),arc(v,0)]
      if(d<0)shape.reverse()
      c.cut(...shape,1.091,.142,strata[j],j===2?ECHO:SEAM)
      f.bar(...arc(u,0),...arc(u,1),1.221,.077,.115,j===3?husk:iron)
    }
    c.bar(...A,...C,1.373,.232,.274,0xc4dbbe)
    c.bar(...B,...C,1.478,.125,.17,gold,ECHO)
    f.bar(...A,...B,1.209,.202,.337,iron)
 }
 // Window samples in a row, the magnetite stripe continues past the rock.
 for(let j=-5;j<=5;j++){
   if(abs(j)<2)continue
   const x=j*2.054,h=.318+.296*cos(3*x)**2,y=3.548
   f.turn(x,y,.582,.204,.183,h,6,copper)
   f.turn(x,y+h,.582,.18,.016,.276,6,0xb1f0ce,ECHO)
 }
}
function woodshop(s){
 const {core:c,fine:f}=s
 // The original workshops trained boatwrights. Half a steamed cedar
 // hull, intact ribs and all, shelters the front door.
 c.box(0,3.591,.672,16.723,.241,1.463,cherry,BOARD)
 for(let i=0;i<15;i++){
   let x=(i-7)*1.083
   const h=3.587+.024*x*x
   c.box(x,h,.867,.318,.409,1.881,cedar,WOOD)
   f.box(x,h,1.881,.388,.466,.192,heart,BOARD)
   f.round(x,h,1.989,.096,0,iron,7)
 }
 const p=(x,t)=>[x,3.891+.026*x*x+t*.773,.947+(1-.016*x*x)*(.822+t*.667)]
 for(let i=0;i<14;i++){
   let x=(i-7)*1.074,u=x+1.074
   for(let j=0;j<3;j++){
     const t=j/3,h=t+.334
     c.q(p(x,t),p(u,t),p(u,h),p(x,h),j===2?cherry:cedar,WOOD)
     c.q(p(x,h),p(u,h),p(u,t),p(x,t),heart,WOOD)
   }
   const a=p(x,1),v=p(u,1)
   c.bar(a[0],a[1],v[0],v[1],(a[2]+v[2])*.5,.156,.401,husk)
   const rib=(x,t)=>[x,p(x,t)[1],p(x,t)[2]+.092]
   f.q(rib(x,0),rib(x+.149,0),rib(x+.149,1),rib(x,1),heart)
 }
 // A cooper's bent outer timbers. The middle space is intentionally empty.
 for(let i of both){
   c.bar(i*7.661,3.643,i*7.546,6.439,.998,.179,.238,cherry)
   c.bar(i*5.414,3.597,i*7.672,5.753,.91,.281,.303,cedar)
   f.turn(i*7.556,6.422,.999,.172,.139,.237,7,heart)
   c.bar(i*7.597,6.377,i*2.788,4.268,.986,.21,.244,cherry)
 }
}
function treetop(s){
 const {core:c,fine:f}=s
 // A suspended rickety little model of the course, complete with
 // somebody's lost trousers and a lopsided flag at the far end.
 const h=x=>3.784+.0332*(x+.671)**2
 for(let d of both){
   const x=d*6.739,y=h(x)
   c.turn(x,3.384,.692,.277,.229,y-1.717,8,cedar,BOARD)
   f.turn(x,y+1.647,.692,.267,.224,.151,8,heart)
   c.bar(x,3.459,d*3.223,5.021,.558,.152,.16,cherry)
   c.box(x,y+.056,.693,1.317,.274,1.211,heart,BOARD)
   c.turn(x,y+.191,1.16,.086,.064,1.281,7,husk)
   f.turn(x,y+1.459,1.16,.13,.091,.161,7,gold,ECHO)
   const t=y+1.456,r=x+1.564
   const uv=[0,1,0,1,1,0]
   c.q([x,t-.825,1.17],[r,t-.426,1.17],[x,t,1.17],null,d<0?plum:gold,TAIL,uv)
   f.turn(x,y+.89,.699,.265,.265,.18,8,pine)
   f.turn(x,y+1.133,.699,.268,.27,.089,8,husk)
 }
 for(let j=0;j<18;j++){
   const x=(j-9)*.7,u=x+.7,y=h(x),v=h(u)
   c.bar(x,y,u-.064,v,1.061,.188,1.171,j%3?heart:cedar,WOOD)
   f.bar(x+.06,y,x+.077,y+1.154,1.651,.074,.084,husk)
   c.bar(x,y+1.173,u,v+1.173,1.631,.132,.142,pine)
   f.bar(x,y-.153,u,v-.153,1.497,.082,.067,steel)
 }
 for(let i of both)f.bar(0,4.04,i*6.672,h(i*6.672),1.372,.053,.061,cherry)
 const x=-2.67,y=h(x)+1.199
 f.box(x,y-.168,1.743,.561,.346,.196,0x375285)
 for(let i of both)f.bar(x+.122*i,y-.229,x+.24*i,y-.973,1.829,.213,.158,0x334565)
 f.box(x,y+.019,1.771,.593,.122,.26,orange)
}
export function outposts(s){
 const make={granite:quarry,corral:woodshop,ropes:treetop}[s.b.id]
 if(!make)return false
 s.core.face(0,s.b.d*.5);s.fine.face(0,s.b.d*.5)
 make(s)
 s.core.face();s.fine.face()
 return true
}
