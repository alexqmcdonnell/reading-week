// Finch House • four toys made to be turned by hand. The patterns are in mm.
import * as T from '../vendor/three.module.js'
import {Paper,PI,tau,sin,cos,abs,max,min,wood,brass,gold,sky,lemon,wine,cream,ink,soot,teal,spruce} from '../festival/cane.js'
const red=0xc02f23,fire=0xff6537,plum=0x50192b,ivory=0xffefc4,pearl=0xf9e3b7,sea=0x237e81,blue=0x193958,mint=0x95e6c1
const sides=[-1,1]
function place(m,x,y,z){m.position.set(x*.001,y*.001,z*.001);return m}
const ring=(x,y,z,w,h=w)=>[[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]]
class E extends Paper{
 join(A,B,c,t=-.53){
   for(let i=0;i<A.length;i++){
    const j=(i+1)%A.length
    this.quad(A[i],A[j],B[j],B[i],c,t)
   }
 }
 box(x,y,z,w,h,d,c,t=-.53){
   const a=ring(x,y,z+d*.5,w*.5,h*.5),b=ring(x,y,z-d*.5,w*.5,h*.5)
   this.join(a,b,c,t)
   this.quad(...a,c,t);this.quad(...b,c,t)
 }
 disc(x,y,z,r,c,t=-.62,n=24,hole=0){
   let a=[x+r,y,z],b=[x+hole,y,z]
   for(let i=1;i<=n;i++){
     const u=cos(i*tau/n),v=sin(i*tau/n),p=[x+r*u,y+r*v,z],q=[x+hole*u,y+hole*v,z]
     this.quad(a,p,q,hole?b:null,c,t)
     a=p;b=q
   }
 }
 ball(x,y,z,r,c){this.sphere(x,y,z,r,r,r,c,-.81,8,4)}
 star(x,y,z,r,col=lemon,n=5){
   let a
   for(let j=0;j<=n*2;j++){
     const d=j*PI/n,l=j%2?r*.418:r,p=[x+sin(d)*l,y+cos(d)*l,z]
     if(a)this.quad(a,p,[x,y,z+r*.17],null,col,.57)
     a=p
   }
 }
 gear(r,n,c=gold){
   this.disc(0,0,0,r,c,-.823,n*2,.741*r)
   for(let i=0;i<n;i++){
     const edge=(a,l,z)=>[r*l*sin(a*tau/n),r*l*cos(a*tau/n),z]
     this.quad(edge(i-.31,.913,0),edge(i-.225,1.12,1),edge(i+.22,1.12,1),edge(i+.31,.913,0),c,-.72)
     if(i%3===0)this.rod([0,0,0],edge(i,.82,0),r*.062,brass,-.6,5)
   }
   this.disc(0,0,1,r*.305,ink)
   this.ball(0,0,2,r*.123,lemon)
 }
 toy(root,x=0,y=0,z=0){
   for(let i=0;i<this.pos.length;i++)this.pos[i]*=.001
   return place(this.finish(root.name,root),x,y,z)
 }
}
function theatre(root,make){
 root.name='The Star Fisher'
 const m=make()
 // Marquetry, a gaslit stage and the ridges of the north shore.
 m.box(0,299,-152,777,512,43,wood)
 m.box(0,289,-121,679,436,29,blue)
 m.disc(-171,395,-98,71,ivory,.72,37)
 m.disc(-146,414,-97,58,blue)
 for(let i=0;i<26;i++)m.star(-302+598*((i*117)%211)/211,269+179*((i*53)%107)/107,-83,5+i%5,ivory,4)
 for(let j=0;j<9;j++){
   const x=(j-4)*80,y=207+35*sin(8.3*j)
   m.quad([x-98,147,-72],[x+92,147,-72],[x,y+74,-72],null,teal,-.27)
   m.quad([x-24,y+42,-71],[x+19,y+47,-71],[x,y+74,-71],null,cream,.19)
 }
 for(const s of sides){
   m.box(363*s,307,45,70,507,225,wine)
   m.box(363*s,307,163,45,495,12,red)
   for(const h of [89,118,472,500])m.box(s*363,h,71,83,13,212,gold)
   for(const j of [-1,0,1])m.rod([s*363+12*j,120,179],[s*363+12*j,467,179],5,brass)
   m.ball(s*366,587,128,25,gold)
 }
 for(const [y,h,d,c] of [[32,63,373,wood],[64,16,374,gold],[544,61,352,wine],[500,16,352,gold],[575,11,348,gold]])m.box(0,y,0,838,h,d,c)
 m.disc(0,550,181,79,gold);m.disc(0,550,183,69,plum);m.star(0,550,184,59)
 for(let i=0;i<11;i++){
   const x=i*72-360
   if(abs(x)>81)m.star(x,542,178,21,cream,4)
 }
 // A scalloped valance and the eleven footlights in the stage apron.
 for(let i=-6;i<=6;i++){
   const x=i*51
   m.disc(x,493,151,28,gold,-.8,13)
   m.disc(x,499,155,25,wine,-.6,13)
   m.disc(x,59,189,9,brass,-.6,10)
   m.disc(x,59,191,6,lemon,.86,9)
 }
 for(let i=0;i<3;i++){
   const x=41+55*i,y=412+13*sin(i*3.3)
   for(const u of sides)m.quad([x,y,-55],[x+18*u,y+12,-55],[x+29*u,y+9,-55],[x,y-4,-55],cream)
 }
 const panels=[]
 for(const sign of sides){
   const p=make()
   for(let i=0;i<7;i++){
     const a=-sign*i*27,b=-sign*(i+1)*27,y=127+sin(i*1.6)*17
     const u=[a,520,0],v=[b,520,0],w=[(a+b)*.5,y,38]
     p.quad(u,[(a+b)*.5,520,24],w,[a,y+6,4],red,-.44)
     p.quad([(a+b)*.5,520,24],v,[b,133+sin((i+1)*1.6)*17,4],w,wine,-.36)
     p.rod([a,y+6,4],w,6,lemon).rod(w,[b,133+sin((i+1)*1.6)*17,4],6,brass)
     p.rod(w,[w[0],y-33,38],5,gold,-.56,6,11)
   }
   panels.push(p.toy(root,sign*347,0,91))
 }
 const hull=make()
 hull.quad([-148,14,8],[150,14,8],[96,-49,8],[-103,-49,8],red,-.58)
 hull.rod([-153,17,9],[157,17,9],7,lemon)
 for(let i=-1;i<=1;i++){hull.disc(i*47,-13,12,14,gold);hull.disc(i*47,-13,14,9,ink)}
 hull.rod([-52,16,0],[-52,89,0],39,sea,-.41,7,17)
 hull.ball(-53,107,0,27,pearl)
 hull.sphere(-56,124,2,37,18,31,red,-.64,12,4)
 hull.ball(-39,108,24,5,ink)
 hull.ball(-56,143,2,8,cream)
 hull.rod([-52,79,2],[-52,87,2],28,red)
 hull.quad([-63,82,7],[-95,104,7],[-116,94,7],[-77,73,7],red)
 hull.rod([-43,74,7],[10,69,7],11,cream)
 hull.bend([[4,52,9],[81,186,9],[118,213,9],[163,216,9],[184,193,9]],4,brass)
 hull.rod([184,193,7],[184,136,7],1.76,cream)
 hull.star(184,112,11,33)
 const boat=hull.toy(root)
 for(let k=0;k<2;k++){
   const z=62+k*9,y=118-k*39
   m.box(0,y-29,z,670,50,5,k?teal:sky)
   for(let i=-7;i<=7;i++){
     const x=i*45
     m.disc(x,y,z+3,26,k?sky:cream,.09,15)
     m.disc(x-3,y-4,z+4,23,k?teal:sky,-.24,16)
   }
 }
 m.toy(root)
 return (t,e)=>{
   boat.rotation.z=.079*sin(t*2)
   place(boat,79*sin(t*.74),172+12*cos(t*2)+22*e,14)
   for(const c of panels)c.scale.x=.78-.54*e+.037*sin(1.9*t)
 }
}
function jubilee(root,make){
 root.name='One minute at Jubilee'
 const m=make()
 const clock=378
 // Limestone, copper and the bell on the hour.
 for(const s of sides){
   const x=215*s
   m.box(x,89,-26,236,144,145,pearl)
   for(let i=-1;i<=1;i++){
     const j=x+i*63
     m.box(j,85,50,41,81,6,spruce);m.disc(j,126,55,20,spruce,-.37,12)
     m.box(j,95,56,4,87,6,gold)
     m.box(j,39,56,52,9,11,brass)
     m.disc(j,126,57,25,brass,-.38,20,19)
     m.disc(j,126,58,10,lemon,.47,12)
     for(const v of sides)m.box(j+v*10,68,55,9,18,3,sky)
     m.box(j,94,56,41,6,6,lemon)
   }
   for(const y of [24,167])m.box(x,y,-26,245,21,169,brass)
   m.quad([x-131,175,66],[x+131,175,66],[x+88,238,-27],[x-88,238,-27],sea,-.76)
   m.quad([x-131,175,-119],[x+131,175,-119],[x+88,238,-27],[x-88,238,-27],teal,-.76)
   for(let i=0;i<4;i++){
     const X=x-76+49*i
     m.box(X,206,23,28,36,22,pearl)
     m.box(X,207,36,15,21,5,blue)
     m.quad([X-19,222,41],[X+19,222,41],[X,242,41],null,brass)
     m.quad([X-19,222,41],[X,242,41],[X,235,-16],null,spruce)
     m.quad([X+19,222,41],[X,242,41],[X,235,-16],null,teal)
   }
   m.box(x,16,-26,241,30,177,wood)
   m.box(x,216,-68,44,94,48,wood)
   m.box(x,264,-68,53,13,55,brass)
   m.rod([x,226,-68],[x,283,-174],11,wood)
   for(const dir of sides){
     m.rod([x+dir*9,281,-174],[x+dir*9,413,-174],4,brass)
   }
   m.ball(x,424,-174,13,gold)
   m.rod([x-87,238,-27],[x+87,238,-27],8,gold)
 }
 m.box(0,238,0,192,475,198,pearl)
 for(const s of sides){
   m.box(s*96,242,77,26,465,59,cream)
   for(const y of [39,157,213,284,459])m.box(s*96,y,81,34,17,66,brass)
   m.rod([s*96,465,77],[s*96,548,77],24,teal,-.71,6,2)
   m.ball(s*96,548,77,8,gold)
 }
 m.box(0,87,111,112,153,9,ink)
 m.disc(0,161,112,56,ink)
 for(let i=-1;i<=1;i++){
   m.box(i*45,243,103,30,56,6,spruce)
   m.disc(i*45,270,109,15,spruce,-.48,11)
 }
 m.disc(0,161,114,63,brass,-.74,31,55)
 for(const u of sides)m.box(59*u,84,111,9,153,9,brass)
 for(const y of [225,296])m.box(0,y,113,188,7,8,brass)
 for(let j=0;j<4;j++)m.star(78*(j%2?1:-1),clock+(j<2?1:-1)*67,130,11,teal)
 m.box(0,469,0,232,21,228,brass)
 m.rod([0,477,0],[0,602,0],148,teal,-.7,8,11)
 for(let j=0;j<8;j++)m.rod([148*sin(j*PI/4),477,148*cos(j*PI/4)],[0,604,0],4,brass)
 m.rod([0,590,0],[0,633,0],5,gold);m.ball(0,631,0,14,gold)
 for(const [r,z,c] of [[102,112,gold],[93,116,ink],[83,119,cream]])m.disc(0,clock,z,r,c,-.52,32)
 for(let j=0;j<12;j++){
   const t=j*PI/6
   m.rod([61*sin(t),clock+61*cos(t),124],[76*sin(t),clock+76*cos(t),124],j%3?3:6,blue)
 }
 m.toy(root)
 function hand(length,r,z){
   const m=make()
   m.rod([0,-17,0],[0,length,0],r,ink,-.57,6,2)
   m.ball(0,0,0,9,gold)
   return m.toy(root,0,clock,z)
 }
 const hour=hand(49,7,137),minute=hand(74,4,153)
 const pend=make()
 pend.rod([0,0,0],[0,-98,0],4,brass)
 pend.disc(0,-98,0,24,lemon)
 const bob=pend.toy(root,0,165,137)
 const sun=make()
 sun.gear(87,18)
 sun.disc(0,0,14,56,fire,.53)
 sun.star(0,0,19,43)
 const light=sun.toy(root,0,370,-106)
 const tide=make()
 tide.gear(71,15,sky)
 tide.disc(0,0,16,49,pearl,.53)
 tide.disc(15,11,18,43,blue)
 tide.star(-12,3,19,21)
 const moon=tide.toy(root)
 
 return (t,e)=>{
   hour.rotation.z=-2.051-.037*sin(t*.49)-.89*e*sin(.7*t)
   minute.rotation.z=.524-.054*sin(t*.34)-e*tau-.77*e*sin(t)
   bob.rotation.z=sin(t*4.41)*.26
   light.rotation.z=t*.37
   place(light,215,381+54*cos(t*.448),-146)
   moon.rotation.z=-.22*t
   place(moon,-215,389+51*sin(t*.448),-151)
 }
}
function camera(root,make){
 root.name='Glass plate, brass lens'
 const m=make()
 m.box(-52,39,0,621,74,359,wood)
 m.box(-52,82,0,614,13,361,brass)
 m.box(-71,242,-148,421,326,64,plum)
 m.box(-71,249,-110,404,303,31,wood)
 for(const x of [-278,137]){
   m.box(x,243,-126,27,325,91,brass)
   m.box(x,248,4,16,16,223,gold)
   m.box(x,91,13,24,17,334,gold)
   m.rod([x,382,-106],[x,101,123],7,brass)
   m.rod([x,111,-106],[x,373,123],6,gold)
   m.ball(x,239,13,15,lemon)
   for(const z of [-138,141])m.rod([x,93,z],[x,121,z],13,wood,-.63,8)
 }
 // Concertina bellows. Each fold is a pair of complete rectangular rings.
 let row=ring(-71,242,-89,186,137)
 for(let j=1;j<=14;j++){
   const span=(j%2?19:0)-j
   const next=ring(-71,242,-89+j*12,179+span,126+span)
   m.join(row,next,j%2?wine:plum)
   row=next
 }
 for(const [z,w,h,d,c] of [[82,392,291,19,brass],[94,363,274,9,wood],[103,331,245,9,plum]])m.box(-71,242,z,w,h,d,c)
 for(const s of sides)for(const j of sides){
   m.ball(-71+167*s,242+124*j,104,9,gold)
   m.ball(-71+143*s,242+96*j,111,5,brass)
 }
 m.box(-59,414,-133,436,21,68,gold)
 m.box(-61,427,-133,376,14,51,soot)
 m.box(-61,429,-108,391,8,8,brass)
 // Ribbed reflector, porcelain collar, blue magnesium bulb.
 const X=258,Y=427
 m.rod([X,35,-26],[X,Y,-26],17,brass)
 m.rod([X,161,-26],[X,231,-26],28,wine,-.37,9)
 m.rod([X-81,169,-26],[X,169,-26],11,lemon)
 m.body([[-95,X,Y,19,19],[-37,X,Y,76,76],[13,X,Y,132,132],[24,X,Y,138,138]],20,(j,i)=>[j===2?gold:i%2?0xb7dcce:ivory,-.93])
 for(let j=0;j<10;j++){
   const t=j*PI/5
   m.rod([X,Y,-49],[X+131*cos(t),Y+131*sin(t),18],4,brass)
 }
 m.sphere(X,Y,53,43,57,42,mint,.52,12,6)
 m.rod([X,Y,-49],[X,Y,41],27,teal)
 m.box(-318,192,31,39,79,75,spruce)
 m.rod([-318,232,31],[-318,261,31],16,gold)
 // An enamel rising-sun maker's mark, twin rails and the advance crank.
 for(const s of sides){
    m.box(-71+s*106,94,76,14,13,188,brass)
    m.box(-71+s*106,35,182,87,11,6,brass)
    for(let j=0;j<4;j++)m.ball(-71+s*(88+j*12),36,188,4,lemon)
    m.box(-71+s*127,243,112,7,177,6,brass)
 }
 m.disc(-71,36,185,22,brass)
 m.disc(-71,36,187,18,blue)
 m.star(-71,36,190,15,lemon)
 for(let j=0;j<4;j++){
    const r=118-17*j
    m.disc(X,Y,26+j,r,j%2?gold:brass,-.8,32,r-4)
 }
 m.toy(root)
 const crank=make()
 crank.disc(0,0,0,38,gold)
 crank.disc(0,0,2,29,ink)
 crank.rod([0,0,6],[0,54,6],7,lemon)
 crank.rod([0,54,6],[0,54,36],11,wood)
 crank.ball(0,54,37,11,brass)
 const wheel=crank.toy(root,-313,188,81)
 let trigger=-100,raised=false
 const l=make()
 l.body([[0,0,0,101,101],[9,0,0,113,113],[21,0,0,113,113],[24,0,0,93,93],[53,0,0,86,86],[59,0,0,94,94],[73,0,0,94,94],[75,0,0,73,73]],24,j=>[j===1||j===3||j===5?brass:gold,-.83])
 for(let j=0;j<24;j++){
    const a=tau*j/24
    l.rod([88*cos(a),88*sin(a),57],[88*cos(a),88*sin(a),71],3,lemon,-.68,4)
 }
 l.disc(0,0,76,79,ink)
 l.disc(0,0,77,63,sky)
 l.disc(0,0,78,51,spruce)
 l.disc(0,0,79,34,blue)
 l.disc(0,0,80,26,soot)
 l.disc(-32,27,81,13,cream,.62,14)
 l.disc(-17,41,82,7,mint,.47,9)
 const lens=l.toy(root,-71,242,109)
 const f=make()
 for(let i=0;i<13;i++){
   const a=i*tau/13,r=i%2?125:168
   f.quad([0,0,0],[r*cos(a),r*sin(a),10],[66*cos(a+.276),66*sin(a+.276),0],null,lemon,1.72)
 }
 f.disc(0,0,4,79,ivory,2)
 const flash=f.toy(root,X,Y,104)
 const p=make()
 p.box(0,0,0,247,200,7,ivory)
 p.box(0,6,5,222,158,5,blue)
 p.disc(52,44,10,27,lemon,.56,18)
 for(let i=-1;i<=1;i++){
   const x=65*i
   p.quad([x-46,-16,11],[x+46,-16,11],[x-11,58-abs(i)*31,11],null,i===1?sky:sea)
 }
 p.box(0,-45,13,222,55,6,sky)
 for(let j=-1;j<=1;j++)p.box(47,-31+10*j,18,52-abs(j)*19,4,3,ivory)
 for(const s of sides)for(let j=1;j<=3;j++){
   const x=s*85
   p.quad([x-19,-26+16*j,18],[x+19,-26+16*j,18],[x,8+18*j,18],null,spruce)
 }
 const slide=p.toy(root,-61,0,-131)
 return (t,e)=>{
   wheel.rotation.z=-t*.51
   if(e>.89&&!raised){trigger=t;raised=true}
   if(e<.1)raised=false
   const click=.5+.5*cos((t-trigger)*tau/5.893)
   const z=.912+.051*sin(t*1.91)+e*(.083*click-.081)
   lens.scale.z=z
   lens.rotation.z=.39*sin(t*.897)+.238*e
   flash.scale.setScalar(e*click**34)
   flash.visible=raised&&flash.scale.x>.034
   slide.position.y=.411+.111*e+.005*sin(1.03*t)
 }
}
function boxSong(root,make){
 root.name='The Ballad of the Borrowed Boat'
 const m=make()
 m.box(0,74,0,786,121,358,wine)
 m.box(0,25,0,798,25,367,wood)
 for(const y of [41,124])m.box(0,y,0,806,12,369,gold)
 m.box(0,138,0,783,11,346,soot)
 m.box(0,307,-156,786,432,44,wood)
 m.box(0,329,-128,750,361,19,gold)
 m.box(0,329,-115,727,337,9,blue)
 for(const s of sides){
   m.rod([s*374,147,143],[s*374,361,-109],6,brass)
   m.rod([s*359,0,135],[s*359,20,135],15,gold,-.86,6,19)
   m.ball(s*351,72,178,13,lemon)
   for(let j=0;j<3;j++)m.star(s*351,448-j*74,-104,22,cream)
 }
 for(const u of sides){
    for(let j=0;j<5;j++)m.star(u*(73+j*53),79,182,14,brass)
    m.disc(u*347,473,-101,32,brass)
    m.disc(u*347,473,-98,26,spruce)
    m.star(u*347,473,-96,22,gold)
    m.rod([u*211,428,-155],[u*211,534,-155],24,gold)
    m.ball(u*211,540,-155,21,lemon)
 }
 m.disc(0,78,187,31,brass)
 m.disc(0,84,189,11,ink)
 m.box(0,75,190,12,21,4,ink)
 // Gilded music staff and a handful of silver notes.
 for(let j=0;j<5;j++)m.box(0,348+34*j,-105,610,4,4,brass)
 for(let j=0;j<10;j++){
   const x=-274+59*j,y=345+[0,1,2,0,2,2,4,3,2,1][j]*17
   m.sphere(x,y,-91,16,10,7,ivory,.36,8,4)
   m.rod([x+12,y,-91],[x+12,y+57,-91],3,ivory)
 }
 m.rod([-313,209,49],[-43,209,49],13,gold)
 for(const x of [-321,-57]){
   m.box(x,179,49,36,95,109,brass)
   m.rod([x,175,49],[x,247,49],19,gold)
 }
 // A blue comb and its gilded plucking tines.
 for(let j=0;j<12;j++){
   const x=-291+j*19
   m.rod([x,156,159],[x,176+j*2.6,119],5,lemon)
 }
 m.box(-188,153,162,247,15,26,teal)
 m.rod([0,222,-111],[0,222,-59],14,brass)
 m.rod([153,139,26],[153,158,26],141,brass,-.6,24)
 m.rod([153,146,26],[153,181,26],43,lemon)
 m.toy(root)
 const roll=make()
 roll.rod([-111,0,0],[111,0,0],57,spruce,-.71,20)
 for(let j=0;j<12;j++){
   const y=35+j*12
   for(let k=0;k<3;k++){
     const a=j*.79+k*2.036
     roll.rod([-104+j*19,57*sin(a),57*cos(a)],[-104+j*19,66*sin(a),66*cos(a)],4,lemon,-.83,4,3)
   }
 }
 for(const x of [-114,109])roll.rod([x,0,0],[x+7,0,0],62,gold,-.86,21)
 for(let j=-1;j<=1;j++)roll.rod([j*98,0,0],[j*98+6,0,0],59,brass,-.61,20)
 const drum=roll.toy(root,-188,209,49)
 // The little loon, floating on a blue lacquer turntable.
 const l=make()
 l.rod([0,-5,0],[0,17,0],144,teal,-.66,22)
 l.rod([0,17,0],[0,19,0],144,sky,-.77,22,.41)
 l.sphere(0,53,0,99,43,54,ivory,.04,13,6)
 l.sphere(-14,66,0,95,43,51,ink,-.71,14,6)
 l.rod([56,53,0],[67,133,0],36,ink,-.59,9,24)
 l.rod([60,93,0],[62,104,0],34,cream,-.47,10,33)
 l.sphere(68,134,0,38,33,30,spruce,-.72,12,5)
 l.rod([91,132,0],[149,141,0],14,soot,-.7,8,.48)
 for(const s of sides){
   l.ball(78,141,29*s,6,red)
   l.sphere(-17,73,41*s,63,24,17,blue,-.64,10,4)
   for(let j=0;j<8;j++)l.disc(-49+12*(j%4),68+14*(j>>2),s*59,4,cream,.13,7)
 }
 const loon=l.toy(root,153,181,26)
 const teeth=make()
 teeth.gear(52,18,lemon)
 const cog=teeth.toy(root,0,222,-61)
 return (t,e)=>{
   drum.rotation.x=-t*.97-e*tau
   loon.rotation.y=.652*sin(.821*t)+e*tau
   loon.position.y=.18+.012*sin(t*1.96)+.048*e
   cog.rotation.z=.9*t+e*tau
 }
}
export function arts(g,club,skin){
 const root=new T.Group()
 const turn={sky:jubilee,photo:camera,art:theatre,music:boxSong}[club](root,()=>new E(skin))
 let last=0,run=0
 return {root,update(t,excited=0){
   run+=max(0,min(.09,t-last))*excited
   last=t
   turn(t+run*1.143,excited)
 }}
}
