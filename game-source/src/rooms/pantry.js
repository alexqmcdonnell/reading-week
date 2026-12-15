import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {E,N,W} from './objects.js'
import {book,bottle,cup,choice,leaves} from './home.js'
const {PI,floor,sin,cos,max,min}=Math
const S=[-1,1],leather=0x73442c
export function steam(s,x,y,z,k=1){
 // One small twisting body, carried by a warm updraught above the cups.
 s.moving(x,y,z,(m,t,B)=>{
   m.rotation.y=B+.33*sin(t*2.13)
   m.rotation.z=.16*sin(t*3.14)
   m.scale.setScalar(k*(.85+.137*sin(t*1.74)))
 },a=>{
   for(let j=0;j<3;j++){
     let p=[j*.047-.047,0,0]
     for(let i=1;i<8;i++){
       const q=[(j-1)*.047+.015*sin(i*1.28+j),i*.043,.009*sin(j+i)]
       a.pole(p,q,.0045-i*.00036,cream,4,.0041-i*.00039,.47)
       p=q
     }
   }
 })
}
function enamel(s,x,y,z){
 s.turn(x,y,z,.055,.063,.137,11,honey)
 s.turn(x,y+.043,z,.06,.063,.031,11,cream)
 s.turn(x,y+.132,z,.068,.066,.022,11,port)
 s.round(x+.058,y+.073,z,.041,.026,port,8)
 s.round(x+.058,y+.073,z+.009,.041,.026,port,8)
}
export function counter(s,o){
 const w=o.w||3,d=o.d||.88,c=o.c||spruce,h=o.h||1.02
 s.spot(0,.046,w*.68,d*.88,.48)
 s.box(0,.092,0,w-.19,.15,d-.13,walnut,WOOD)
 s.box(0,h*.493,0,w-.074,h-.224,d-.061,c,WOOD)
 const n=Math.ceil(w/.148)
 if(o.glass){
   s.box(0,h+.017,-d*.36,w-.13,.19,.078,walnut,WOOD)
 }else{
   for(let j=0;j<n;j++)s.box((j+.5)/n*(w-.19)-(w-.19)*.5,h*.5,d*.46,.052,h-.365,.069,c,WOOD,'flr')
 }
 for(const x of S){
   s.box(x*(w*.5-.074),h*.504,0,.106,h-.213,d,c,WOOD)
   s.box(x*(w*.5-.071),h*.658,d*.506,.126,.061,.046,brass)
 }
 s.box(0,h-.112,d*.505,w-.088,.04,.035,brass)
 s.box(0,.179,d*.487,w-.09,.073,.063,oak,WOOD)
 s.box(0,h-.051,0,w,.102,d+.063,o.top||cream,o.top?WOOD:STONE)
}
export function espresso(s,x,y,z,c=port){
 s.spot(x,z,.89,.44,.38,y+.007)
 s.cushion(x,y+.069,z,1.156,.124,.621,ink,STONE)
 s.cushion(x,y+.322,z-.071,1.074,.51,.437,c,STONE)
 s.cushion(x,y+.539,z,1.197,.254,.663,c,STONE,.051)
 s.box(x,y+.427,z+.339,1.096,.046,.041,copper)
 s.box(x,y+.671,z-.021,1.091,.035,.531,steel)
 s.picture(x,y+.548,z+.345,.304,.129,'mugs',null)
 for(const u of S){
   const dx=x+u*.32
   s.round(dx,y+.551,z+.344,.084,0,brass,12)
   s.round(dx,y+.551,z+.351,.068,0,paper,12)
   s.bar(dx,y+.554,dx+.028*u,y+.59,z+.358,.009,.008,port)
   s.turn(dx,y+.341,z+.269,.059,.075,.073,9,ink)
   s.pole([dx,y+.342,z+.269],[dx+u*.15,y+.312,z+.42],.018,walnut,6)
   s.turn(dx,y+.273,z+.255,.014,.014,.068,8,brass)
   for(let i=0;i<4;i++)s.round(x+u*(.083+i*.042),y+.464,z+.349,.014,0,i?cream:honey,6,FLATINK,i?0:.88)
   enamel(s,dx,y+.133,z+.247)
   for(const j of S)cup(s,x+u*.28+u*.124*j,y+.693,z+.031,cream)
   s.pole([x+u*.5,y+.406,z+.253],[x+u*.474,y+.167,z+.32],.013,brass)
 }
 for(let j=0;j<10;j++)s.box(x-.231+j*.05,y+.132,z+.224,.009,.011,.158,steel)
}
export function tart(s,x,y,z,r=.094){
 s.turn(x,y,z,.72*r,r,.063,9,0xe79a45)
 s.turn(x,y+.061,z,r*.799,r*.771,.009,10,0x9c521d)
 s.turn(x,y+.067,z,r*.521,r*.63,.007,10,0xc57826)
 for(let i=0;i<3;i++)s.turn(x+r*.34*cos(i*2.12),y+.069,z+r*.34*sin(i*2.12),.012,.014,.007,5,walnut)
}
export function bagel(s,x,y,z,r=.112){
 for(let j=0;j<2;j++){
   s.turn(x,y+.041*j,z,r*.886,r,.036,12,j?0xe2a04b:0xc67634)
 }
 s.turn(x,y+.076,z,r*.236,r*.236,.005,7,walnut)
 for(let j=0;j<7;j++){
   const a=tau*j/7
   s.turn(x+r*.655*cos(a),y+.076,z+r*.655*sin(a),.009,.008,.005,5,cream)
 }
}
export function register(s,x,h,z){
 s.box(x,h+.061,z,.423,.122,.334,ink)
 s.box(x,h+.129,z,.384,.03,.308,steel)
 s.box(x,h+.202,z-.086,.089,.174,.111,ink)
 s.cushion(x,h+.309,z-.074,.368,.242,.059,ink,STONE,.018)
 s.picture(x,h+.319,z-.035,.321,.157,'patch',null,.343)
 s.box(x+.098,h+.059,z+.173,.069,.027,.018,brass)
}
export function jar(s,x,h,z,col){
 s.turn(x,h,z,.084,.093,.187,10,col,STONE)
 s.turn(x,h+.056,z,.095,.094,.076,10,cream)
 s.turn(x,h+.177,z,.095,.092,.028,10,brass)
 s.turn(x,h+.199,z,.022,.019,.019,8,brass)
}
function pastryCase(s,o){
 const food=o.food||'tart',width=o.w||1.57
 counter(s,{w:width,c:o.c||spruce,d:.88,h:.774})
 s.box(0,.827,0,width,.058,.791,oak,WOOD)
 for(const i of S)for(const j of S){
   s.box(i*(width/2-.064),1.128,j*.34,.04,.589,.058,brass)
   s.box(i*(width/2-.064),1.125,j*.34,.061,.071,.064,walnut)
 }
 for(let y of [.87,1.15]){
   s.box(0,y,0,width-.067,.033,.748,cream,STONE)
   s.box(0,y-.032,.374,width,.033,.018,walnut,WOOD)
   for(let k=0;k<2;k++){
     const count=floor((width-.19)/.259)
     for(let x=0;x<count;x++){
       const X=(x+.5-count/2)*.259,Z=k*.299-.142
       if(food==='tart')tart(s,X,y+.021,Z)
       else if(food==='bagel')bagel(s,X,y+.021,Z)
       else if(food==='pie'){
         s.turn(X,y+.021,Z,.103,.114,.088,9,0xe5ae62)
         for(let j=-2;j<=2;j++)s.box(X+j*.032,y+.106,Z,.012,.012,.151,0xd08842)
       }else if(food==='fish'){
         s.oval(X,y+.057,Z,.07,.043,.126,0xd06e4c,7)
         s.oval(X,y+.093,Z,.048,.015,.102,0x7e928a,7)
       }else jar(s,X,y+.019,Z,choice(s,[clay,sea,copper]))
     }
   }
 }
 s.box(0,1.423,0,width,.062,.79,walnut,WOOD)
 s.box(0,1.39,.363,width-.114,.024,.046,0xffd187,FLATINK,'fblrtu',1)
 s.picture(.242,1.055,.386,.289,.122,s.b.id==='mugs'?'mugs':'patch',oak)
}
function kitchen(s,o){
 const w=o.w||3.8,c=o.c||sea,h=.983,n=max(3,floor(w/.73))
 counter(s,{w,d:.714,h,c})
 s.box(0,1.519,-.349,w,1.548,.034,tile,TILE,'f')
 for(const u of [1.585,2.131]){
   s.box(0,u,-.119,w,.067,.456,walnut,WOOD)
   for(let j=0;j<n;j++){
     const x=((j+.5)/n-.5)*(w-.055)
     if(j%2)for(let i=0;i<3;i++)bottle(s,x+(i-1)*.191,u+.036,.009,choice(s),.82+.44*s.rnd())
     else if(u<2)for(let i=0;i<2;i++)jar(s,x+(i-.5)*.222,u+.038,-.062,choice(s))
     else for(let i=0;i<2;i++)cup(s,x+(i-.5)*.222,u+.039,-.018,cream)
     s.box(x,u-.117,-.271,.032,.217,.044,brass)
   }
 }
 for(let j=0;j<n;j++){
   const x=((j+.5)/n-.5)*(w-.126)
   if(j===0){
     s.turn(x,h,0,.19,.224,.223,9,steel)
     s.oval(x,h+.232,0,.227,.061,.227,ink)
   }else if(j===1){
     s.box(x,h+.011,0,.49,.04,.37,ink)
     s.pole([x,h,-.15],[x,h+.348,-.15],.023,brass)
     s.pole([x,h+.348,-.15],[x,h+.348,.049],.023,brass)
   }else for(let i=0;i<2;i++)jar(s,x+(i-.5)*.211,h,0,choice(s))
 }
}
function coffeeStation(s,o){
 const c=o.c||spruce,w=o.w||3.21,h=1.02
 counter(s,{c,w})
 espresso(s,w*.136,h,-.094,o.machine||port)
 register(s,-w*.339,h,.046)
 for(let i=0;i<3;i++)enamel(s,-.616+i*.131,h,.269)
 for(const i of S){
   const x=w*.376+.052*i
   s.turn(x,h+.149,-.099,.087,.096,.24,9,ink)
   s.turn(x,h+.377,-.099,.087,.123,.159,9,leather)
   s.turn(x,h+.524,-.099,.128,.119,.03,9,brass)
   s.turn(x,h+.039,-.109,.083,.092,.143,10,cream)
 }
 steam(s,w*.13+.397,h+.69,-.062,.89)
 if(!o.noBrand)s.picture(0,.568,.487,1.12,.457,'mugs',brass)
}
function barStation(s,o){
 const w=o.w||3.1
 counter(s,{w,d:.885,c:o.c||walnut,top:pine})
 for(let j=-2;j<=2;j++){
   const x=j*.192
   if(o.food==='soup'){
     if(j%2===0){
       s.turn(x*1.29,1.039,.042,.195,.188,.25,13,steel)
       s.oval(x*1.29,1.286,.042,.191,.061,.191,dark)
       s.oval(x*1.29,1.351,.042,.041,.031,.041,walnut,5)
     }
   }else{
     s.turn(x,1.025,-.064,.058,.032,.346,9,brass)
     s.turn(x,1.106,-.064,.072,.075,.088,9,ink)
     s.round(x,1.347,-.013,.072,0,choice(s),9)
     s.pole([x,1.266,-.032],[x,1.233,.088],.019,ink)
     s.turn(x,1.021,.2,.053,.063,.136,9,honey)
   }
 }
 register(s,-w*.33,1.02,.022)
 bottle(s,w*.322,1.02,.029,port,1.24)
 jar(s,w*.249,1.02,.155,spruce)
}
export const pantry={pastry:pastryCase,kitchen,coffee:coffeeStation,bar:barStation,counter}
