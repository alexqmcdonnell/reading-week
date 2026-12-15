import {transept} from './transept.js'
// Two kinds of time, across a courtyard. Jubilee's big hand ticks on
// through the fog. This meridian on the south face of Wren cannot.
import {FLAT,SEAM,ASHLAR,WOOD,STONE} from './fabric.js'
import {ECHO,NEEDLE,pin} from './peal.js'
import {crossGable} from './roof.js'
const {cos,sin,PI,atan2,abs}=Math
const slate=0x284a49,copper=0x3f8a7e,oxidized=0x6eac92,coal=0x1d3139,
 blue=0x23465b,paper=0xffebc3,milk=0xfff5df,buff=0xdec399,warm=0xe9d8bd,
 stone=0xb8a489,gold=0xe2ab58,brass=0xac7b36,red=0x8e3130,amber=0xf3a32e
const pair=[-1,1]
function summerClock(s){
 const {b,cap,core:c,fine:f}=s
 const a=s.sides[3],D=b.w*.5
 c.face(a.U,a.V,a.a);f.face(a.U,a.V,a.a)
 const pitch=cap+.094
 crossGable(c,f,0,1.18,10.391,6.693,pitch,5.035,warm,copper,slate,SEAM)
 for(let i of pair){
   const x=i*(1.5*a.m)
   c.box(x,.5*cap,.387,.58,cap,.614,warm,STONE)
   c.box(x,.653,.417,.818,1.322,.71,stone,ASHLAR)
   c.box(x,1.331,.426,.832,.226,.793,buff)
   c.box(x,pitch-.561,.518,.884,.472,.963,buff,ASHLAR)
   c.box(x,pitch-.24,.614,1.123,.214,1.045,warm,ASHLAR)
   c.turn(x,pitch,.763,.295,.27,.814,7,coal)
   c.turn(x,pitch+.798,.744,.394,.041,.898,7,oxidized,SEAM)
   c.turn(x,pitch+1.616,.744,.068,.062,.454,6,brass)
   f.bar(i*1.743,pitch+.646,i*3.527,pitch+.623,1.241,.093,.086,gold)
   for(let j=0;j<3;j++){
     const X=i*(2.516+j*.383),Y=pitch+.935
     f.bar(X,Y,X-.26*i,Y+.231,1.239,.106,.074,oxidized)
   }
 }
 c.box(0,pitch-.039,.681,10.853,.344,1.399,warm,ASHLAR)
 c.box(0,pitch-.274,.636,10.824,.175,1.269,stone)
 for(let i=-7;i<=7;i++)f.box(i*.682,pitch-.45,1.04,.298,.316,.376,warm)
 // Marks cast from the island's September sun. Solve the projection
 // of a brass gnomon on the masonry. Short winter dots sit inside.
 const x=0,y=pitch+1.646,z=1.542
 c.round(0,y,z-.068,2.073,0,slate,32)
 c.round(0,y,z-.05,1.975,0,warm,32)
 c.round(0,y,z-.033,1.839,0,coal,32)
 c.round(0,y,z,1.717,0,blue,32)
 f.round(0,y,z+.018,1.781,1.734,gold,32)
 f.round(0,y,z+.017,1.443,1.416,brass,21,FLAT,0,PI,2*PI)
 const hour=(n,winter=false)=>{
   const t=PI*(6+n)/12
   return atan2(-cos(t),(.887-(winter?.276:0))*sin(t)-(winter?.065:0)+.56*(.42+.06*cos(2*t)+(winter?.21:0)))
 }
 for(let j=-6;j<=6;j++){
    const a=hour(j),u=sin(a),v=-cos(a)
    f.bar(.376*u,y+.376*v,1.679*u,y+1.679*v,z+.031,j%3?.029:.061,0,j%3?buff:gold)
    f.round(1.576*u,y+1.576*v,z+.051,.062,0,gold,7,ECHO,.35)
    const t=hour(j,true)
    f.round(1.126*sin(t),y-1.126*cos(t),z+.048,.039,0,milk,6)
 }
 c.round(0,y,z+.055,.423,0,gold,17,ECHO,.19)
 f.round(0,y,z+.063,.321,0,paper,15,ECHO,.18)
 for(let j=0;j<11;j++){
    const a=j*PI/10,h=j%2?.973:1.377
    const p=(r,b)=>[r*cos(b),y+r*sin(b)]
    c.cut(p(.506,a-.137),p(h,a),p(.506,a+.137),null,z+.032,.062,j%2?warm:gold)
 }
 const P=[-.044,y,z+.112],Q=[.044,y,z+.112],R=[.044,y-.564,z+1.057],S=[-.044,y-.564,z+1.057]
 c.q(P,Q,R,S,brass);c.q(S,R,Q,P,brass)
 const A=[0,y,z+.112],B=[0,y-.564,z+1.057],C=[0,y-.564,z+.079]
 c.q(A,B,C,null,gold);c.q(C,B,A,null,brass)
 c.turn(0,y-.601,z+1.057,.124,.087,.129,6,gold)
 // Two wrought straps, rather than a third column across the window.
 for(let i of pair){
   c.bar(i*4.517,pitch-.109,i*2.268,pitch-1.105,.629,.197,.453,stone)
   f.bar(i*4.517,pitch-.143,i*2.243,pitch-1.134,.918,.068,.122,gold)
 }
 c.face();f.face()
}
function folio(s){
 const {core:c,fine:f,b}=s
 f.face(0,b.d*.5);c.face(0,b.d*.5)
 // A folding rule made a rather good hinge for the old stationer's crest.
 for(let i of pair){
   const x=i*2.423,y=5.93,z=2.931
   f.box(x,5.676,z,.073,.46,.119,gold)
   f.bar(x,5.816,x-.871*i,6.516,z,.063,.041,copper)
   f.round(x,5.816,z+.056,.09,0,brass,9)
   f.round(x-.871*i,6.516,z+.056,.068,0,gold,9)
   f.bar(x-.871*i,6.516,x-1.12*i,6.939,z,.058,.044,copper)
   for(let j=0;j<5;j++)f.round(x-i*.16*j,5.836+.129*j,z+.042,.021,0,paper,6)
 }
 const y=6.57,z=3.022
 f.box(0,5.968,2.87,.072,1.27,.093,copper)
 pin(f,0,y,()=>{
   const a=[-1.069,y+.311,z],b=[-.453,y-.186,z+.16],d=[1.127,y+.372,z],
    e=[-.652,y-.526,z],m=[-.116,y-.237,z+.271],r=[.618,y-.371,z]
   f.q(a,b,d,null,warm);f.q(d,b,a,null,brass)
   f.q(b,e,d,null,slate);f.q(d,e,b,null,copper)
   f.q(e,m,d,null,gold);f.q(d,m,e,null,brass)
   f.q(m,r,d,null,paper);f.q(d,r,m,null,buff)
 },NEEDLE)
 c.face();f.face()
}
function wings(s){
 const {b,core:c,fine:f,cap}=s
 // Birds shelter under the bells in the two end gables. On the east
 // wing, the little brass knot is out of phase with the west by a beat.
 c.face(0,b.d/2);f.face(0,b.d/2)
 for(let i of pair){
   const x=(b.w/2-5.08)*i
   for(let k of pair){
     const X=x+2.421*k
     c.turn(X,cap+.113,.443,.204,.119,1.153,6,coal)
     c.turn(X,cap+1.214,.443,.216,.05,.387,6,brass)
     c.bar(X,cap+.13,x+k*1.139,cap+1.993,.446,.13,.136,copper)
   }
   f.round(x,cap+1.86,.712,1.389,1.306,gold,24)
   for(let j=0;j<12;j++){
     const a=j*PI/6,u=1.348*cos(a),v=1.348*sin(a)
     f.round(x+u,cap+1.86+v,.754,.076,0,warm,7,ECHO,.26)
   }
   // Tin eyebrows and a worn brass line catch winter light along the wings.
   c.box(i*10.96,cap-.13,.583,11.525,.153,.991,slate,SEAM)
   f.box(i*10.96,cap-.086,1.09,11.551,.057,.053,brass)
   for(let j=0;j<8;j++){
      const X=(7.233+j*1.527)*i
      f.bar(X,cap-.134,X-.426*i,cap-.736,.493,.119,.254,stone)
      f.box(X,cap-.133,.981,.138,.194,.187,copper)
   }
 }
 c.face();f.face()
}
export function scholars(s){
 if(s.b.id==='archives'){summerClock(s);folio(s)}
 if(s.b.id==='bell'){wings(s);transept(s)}
}
