// The glass roofs meet the garden in two entirely different ways.
// Ferns in the long house, a paper flower pressed in the orchid room.
import {BOARD,SEAM,WOOD,FLAT} from './fabric.js'
import {VINE,BASKET,ECHO,NEEDLE,pin} from './peal.js'
const {PI,sin,cos,abs}=Math,both=[-1,1]
const deep=0x17433b,moss=0x76a552,mint=0x74b794,bank=0x246559,
 bronze=0xbc8338,wax=0xffdf8f,amber=0xf4a735,shell=0xffedcf,chalk=0xfff9e8,
 peach=0xf2a282,pink=0xe1697b,plum=0x823559,hot=0xb23447,brass=0xa86535
function glass(s){
 const {core:c,fine:f,glass:g,b}=s
 g.face(0,b.d/2)
 const roof=(x,y,r,z,d,n,tall)=>{
   const point=(i,r,d)=>[x+r*cos(i*PI/n),y+r*tall*sin(i*PI/n),d]
   for(let j=0;j<n;j++){
     const a=point(j,r,z),u=point(j+1,r,z)
     c.bar(a[0],a[1],u[0],u[1],z,.235,.261,bank)
     f.bar(a[0],a[1],u[0],u[1],z+.151,.096,.087,bronze)
     g.q(a,u,point(j+1,r,z-d),point(j,r,z-d),chalk)
     if(j%2)c.box(a[0],a[1],z-.5*d,.117,.133,d,mint)
   }
   c.box(x,y-.011,z,r*2+.153,.223,.278,deep)
 }
 roof(0,3.912,4.996,2.067,7.477,16,.928)
 for(let i of both){
   roof(i*9.288,3.812,4.251,1.22,5.263,9,.481)
   c.box(i*4.881,3.736,.989,.281,.737,2.162,bank)
   c.box(i*12.734,3.716,.678,.223,.491,1.245,bank)
   c.bar(i*5.115,3.763,i*3.062,6.917,2.048,.17,.131,deep)
   c.bar(i*2.272,3.823,i*3.804,6.921,2.057,.156,.127,mint)
   for(let j=0;j<5;j++){
      const x=i*(6.272+j*1.517),y=3.913+.271*sin(j*.76),z=1.327
      f.turn(x,y,z,.137,.279,.332,7,brass)
      for(let k=0;k<4;k++){
        const X=x+.148*cos(k*2.773),Y=y+.171*sin(k*2.331)
        f.turn(X,Y+.25,z,.157,.076,.41,6,k%2?bank:moss,VINE)
      }
      if(j%2)f.turn(x,y+.571,z,.247,.16,.193,7,peach,BASKET)
   }
 }
 // A brass fiddlehead. Three turns of cane; one leaf made out of a
 // scrapped oven door. The upper return never quite meets its twin.
 const fern=(t,d)=>{
   const R=(1-t)*1.189+.157
   return [d*(1.457-R*cos(t*PI*2)),6.081+R*sin(t*PI*2)]
 }
 for(let d of both){
   c.bar(d*.186,3.866,...fern(0,d),2.081,.138,.142,bronze)
   for(let j=0;j<18;j++)f.bar(...fern(j/18,d),...fern((j+1)/18,d),2.172,.184,.101,bronze)
   for(let j=0;j<4;j++){
     const x=.191*d,y=4.281+.294*j
     const p=(a,b)=>[x+a*d,y+b]
     const tip=.743+.184*sin(j*1.671)
     f.bar(x,y,...p(tip,.63),2.178,.046,.087,deep)
     const A=p(0,0),B=p(.441,.019),D=p(tip,.63),F=p(.153,.411)
     f.cut(A,B,D,F,2.153,.08,j%2?mint:bank)
   }
 }
 c.turn(0,8.376,2.037,.187,.322,.273,9,bronze)
 c.turn(0,8.638,2.039,.267,.059,.369,9,amber,ECHO,0,true,.437)
 // The two gutters above the entrance carry a line of cut glass.
 for(let j=-7;j<=7;j++){
   const x=j*.592
   f.turn(x,3.562,2.06,.092,.179,.252,5,j%2?mint:wax,ECHO,0,true,.353)
 }
 g.face()
}
function orchid(s){
 const {core:c,fine:f}=s
 // The awning is a wandering stem. Five little lamps point down the
 // way the flowers do in the botanical drawings inside.
 for(let j=0;j<24;j++){
   const x=(j-12)*.626,u=x+.626
   const y=t=>3.664+.687*sin(t*.84+.134)**2
   const z=t=>1.617+.613*cos(.692*t)
   const p=t=>[t,y(t),z(t)],h=t=>[t,3.691,.224]
   c.q(p(x),p(u),h(u),h(x),j%3?shell:peach,BOARD)
   c.q(h(x),h(u),p(u),p(x),j%2?mint:pink)
   c.bar(x,y(x),u,y(u),z(x+.27),.156,.319,j%2?plum:hot)
   if(j%5===1){
     const U=x+.221,Y=y(U),Z=z(U)
     f.turn(U,Y-.229,Z,.095,.14,.246,7,amber,ECHO,0,false,.69)
     f.turn(U,Y-.418,Z,.169,.093,.183,7,shell,BASKET)
   }
 }
 const x=.035,y=5.716,z=2.487
 c.box(x,4.774,z-.256,.214,2.051,.221,deep)
 c.box(x,y,z-1.201,.234,.127,2.417,bank)
 for(let k=0;k<5;k++){
   const n=k*PI/2.5
   const p=(a,b,c)=>[x+cos(n)*a+sin(n)*b,y-sin(n)*a+cos(n)*b,z+c]
   const v=k%2?peach:chalk
   const A=p(0,.053,0),B=p(.693,.906,-.18),C=p(.528,1.606,-.112),
     D=p(.041,1.947,.031),U=p(-.697,1.536,-.161),V=p(-.719,.813,-.101),
     O=p(.027,1.243,.153)
   c.q(A,B,C,O,v);c.q(C,D,U,O,chalk);c.q(O,U,V,A,k%2?shell:pink)
   c.q(O,C,B,A,pink);c.q(O,U,D,C,peach);c.q(A,V,U,O,peach)
   f.q(p(-.079,.197,.166),p(.248,.914,.197),p(.054,1.359,.186),p(-.153,.926,.151),k%2?plum:hot)
 }
 c.round(x,y,z+.232,.479,0,hot,13)
 c.round(x,y,z+.251,.313,0,amber,13,ECHO,.168)
 for(let i of both){
   c.box(i*6.782,3.806,.585,.275,.218,1.011,bank)
   // Fine sepals in a translucent bud.
   const X=i*5.723
   f.bar(X,3.707,X+.387*i,5.437,.776,.109,.103,moss)
   f.bar(X+.161*i,4.358,X-1.12*i,5.19,.711,.313,.16,bank)
   f.turn(X+.387*i,5.143,.769,.273,.094,.609,7,peach)
 }
}
export function arbours(s){
 const {b,core:c,fine:f}=s
 if(b.kind!=='greenhouse')return
 c.face(0,b.d*.5);f.face(0,b.d*.5)
 if(b.id==='glass')glass(s)
 else orchid(s)
 c.face();f.face()
}
