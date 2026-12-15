import {FLAT,WOOD,BOARD,PARQUET} from '../college/fabric.js'
import {dance,pads,sides} from './layout.js'
import {rug,table,couch,cable,cup,pot,signal,speaker,black,coal,ivory,gold,steel,red,walnut,oak,teal,green,lemon} from './carpentry.js'
import {recorder} from './booth.js'
const {sin,cos,PI,abs,min,max}=Math
const brass=0xc7823d,cream=0xffebb9,TAU=2*PI
const index=(u,i)=>u.lamps[i]+u.chorus*.61
function boards(m){
 const {s}=m
 m.pose(...dance)
 s.turn(0,.025,0,3.821,3.821,.012,48,walnut,PARQUET)
 s.turn(0,.037,0,3.765,3.765,.004,48,brass)
 s.turn(0,.041,0,3.69,3.69,.004,48,teal)
 s.turn(0,.045,0,3.49,3.49,.004,48,oak,PARQUET)
 for(let i=0;i<4;i++){
   const [x,z,c]=pads[i]
   // Four brass-inlaid maple pedals on a continuous level stage.
   s.box(x,.058,z,sides+.166,.008,sides+.166,0x57332f)
   s.box(x,.066,z,sides+.135,.008,sides+.135,gold)
   s.box(x,.074,z,sides+.08,.008,sides+.08,0x402d31)
   s.box(x,.082,z,sides,.008,sides,c,BOARD,'t',.33)
   for(let j=-2;j<3;j++){
    s.box(x+j*.301,.089,z,.006,.003,sides-.01,0x4c3029,FLAT,'t')
   }
   m.shade(()=>m.decal('key'+i,x,.093,z,1.057,1.057),
     u=>.574+.52*index(u,i))
   m.glow(l=>{
     for(let k=0;k<4;k++){
       const dx=(k%2?0:k===0?1:-1),dz=dx?0:k===1?1:-1
       l.box(x+.747*dx,.096,z+.747*dz,dx?.093:1.519,.009,dx?1.519:.093,cream,FLAT,'t')
     }
   },u=>.094+index(u,i)*1.85)
   for(let j=-1;j<=1;j+=2)for(let h=-1;h<=1;h+=2){
     s.turn(x+.618*j,.091,z+.618*h,.035,.035,.007,6,0xd09048)
   }
   // A luminous quaver hops from the wood on the downbeat. Inactive
   // geometry rests inside the board, never in the player's path.
   m.kinetic(l=>{
     l.round(x-.035,.094,z,.104,0,cream,11)
     l.box(x+.047,.241,z,.041,.336,.035,cream)
     l.bar(x+.065,.382,x+.188,.296,z,.061,.039,cream)
   },(u,t,dst,at,src)=>{
     const k=u.lamps[i],v=k>0?.114+.688*sin(PI*k):-.513
     for(let j=1;j<src.length;j+=3)dst[at+j]=src[j]+v
   })
   const a=PI*.5*i
   m.glow(l=>{
    for(let j=-3;j<=3;j++){
      const angle=a+j*.172
      const dx=3.589*cos(angle),dz=3.589*sin(angle)
      l.turn(-dx,.053,-dz,.052,.052,.006,8,c)
    }
   },(u,t)=>.46+sin(t*2.3+i*PI/2)*.21+index(u,i))
 }
 s.turn(0,.06,0,.912,.912,.009,32,teal)
 s.turn(0,.069,0,.876,.876,.008,32,gold)
 s.turn(0,.077,0,.813,.813,.008,32,black)
 for(let j=0;j<4;j++){
   const angle=PI*.5*j
   const [x,z,c]=pads[j],dx=cos(angle),dz=sin(angle)
   const point=(a,b)=>[-a*dx+b*dz,.093,-a*dz-b*dx]
   s.q(point(.741,0),point(.508,-.158),point(.554,0),point(.508,.158),c,FLAT,null,.48)
   s.q(point(.508,.158),point(.554,0),point(.508,-.158),point(.741,0),c,FLAT,null,.48)
 }
 // Stylized linked quavers here mark the neutral spot.
 const note=(x,z)=>{
  s.turn(x,.097,z,.105,.105,.006,12,ivory,FLAT,0,true,.48)
  s.box(x+.077,.098,z-.171,.055,.006,.351,ivory,FLAT,'t',.48)
 }
 note(-.203,.184);note(.119,.127)
 s.q([-.153,.099,-.122],[.22,.099,-.18],[.22,.099,-.273],[-.153,.099,-.207],ivory,FLAT,null,.48)
}
function boardsAbove(m){
 const {s}=m
 m.pose(dance[0],-5.98)
 // Grooved spruce shell and fluted red curtains behind the bandleader.
 s.box(0,1.868,0,7.32,3.736,.315,0x234441,BOARD)
 s.box(0,1.916,.168,7.11,3.559,.081,0x17392f,WOOD)
 for(const sign of [-1,1]){
   for(let i=0;i<11;i++){
     const x=sign*(1.74+i*.171)
     const w=.071+sin(.314*i)*.057
     s.box(x,1.97,.217+w, .178,3.44,.098,i%2?0xb1322b:0x882630,BOARD)
     s.box(x-.034,2.11,.274+w,.021,3.03,.019,0xc3462c)
   }
   s.box(3.586*sign,1.838,.2,.216,3.615,.377,walnut,WOOD)
   s.box(3.586*sign,1.834,.408,.067,3.523,.034,gold)
   for(let j=0;j<9;j++){
     const y=.37+j*.291
     s.round(3.407*sign,y,.483,.068,0,brass,9)
     m.glow(l=>l.round(3.407*sign,y,.497,.051,0,lemon,9),
       (u,t)=>.84+.14*cos(t*4+j)+u.chorus)
   }
   for(let k=0;k<2;k++){
    const x=sign*(2.135+k*.763)
    s.bar(x,2.76,x,1.802-k*.37,.468,.023,.025,black)
    s.turn(x,1.78-k*.37,.468,.207,.081,.174,10,brass)
    m.glow(l=>l.turn(x,1.704-k*.37,.468,.083,.157,.079,9,lemon),u=>.92+u.chorus)
   }
 }
 s.box(0,3.197,.45,6.88,1.081,.118,0xbb7944)
 m.print('duet',0,3.195,.521,6.783,.979)
 for(let i=0;i<4;i++){
   const [a,b,c]=pads[i]
   const x=a*.529,y=1.526-b*.354,z=.282
   s.round(x,y,z,.442,0,0x995c31,20)
   s.round(x,y,z+.007,.399,0,c,20,FLAT,.3)
   s.round(x,y,z+.012,.372,0,black,20)
   m.shade(()=>m.print('key'+i,x,y,z+.039,.508,.508),u=>.593+.62*index(u,i))
   m.glow(l=>l.round(x,y,z+.065,.439,.373,ivory,23),u=>.18+1.7*index(u,i))
 }
 s.box(0,.224,.254,2.069,.227,.107,black)
 for(let j=0;j<8;j++){
   const x=(j-3.5)*.232
   m.glow(l=>l.round(x,.224,.319,.071,0,0xffc964,9),u=>u.notes>j?.98:.24)
 }
 // Red tally lamp is also visible from the rear aisle.
 m.shade(()=>m.print('rolling',0,1.53,.331,.757,.373),u=>u.record?.967:.16+.055*u.flash)
 for(const i of [-1,1]){
   m.pose(dance[0]+i*3.71,-4.44,-i*.203)
   s.box(0,.242,0,.942,.437,.716,0x5b3628,WOOD)
   s.box(0,.155,0,.967,.119,.737,walnut)
   speaker(s,0,.441,0,1.308,.856,coal)
   m.pose(dance[0]+i*3.76,5.54,.47*i+PI)
   s.box(0,.27,0,.883,.416,.618,walnut)
   speaker(s,0,.477,0,1.17,.697,coal)
 }
 m.pose(dance[0]-.775,-3.54)
 s.turn(0,.038,0,.187,.152,.054,12,black)
 s.turn(0,.092,0,.026,.026,1.008,8,steel)
 signal(m,0,1.023,0,-1)
 // A single scalloped strand of incandescent bulbs.
 m.pose(dance[0],-1.46)
 for(let i=0;i<4;i++){
   const x=-3.71+i*(7.42/4)
   const y=4.194-.079*cos(x),v=4.194-.079*cos(x+1.855)
   for(const k of [1,-1]){
    s.bar(x,y,x+1.855,v,k*3.58,.019,.019,black)
    for(let j=0;j<4;j++){
      const t=(j+.5)*.25,h=y*(1-t)+v*t-.073
      const a=x+t*1.855
      s.turn(a,h,k*3.58,.031,.031,.078,6,0x71422a)
      m.glow(l=>l.turn(a,h-.101,k*3.58,.039,.053,.11,8,0xffcd79),
       (u,t)=>.81+.163*sin(t*1.8+a*2.8)+u.chorus+u.lamps[(i+j)%4]*.39)
    }
   }
 }
}
function upright(m){
 const {s}=m
 m.pose(4.78,-5.94)
 s.box(0,.823,-.172,2.469,1.592,.621,0x4c2924,WOOD)
 s.box(0,1.632,-.177,2.52,.059,.65,walnut,WOOD)
 s.box(0,1.58,.15,2.477,.038,.046,gold)
 s.box(0,1.227,.139,2.203,.591,.046,0x7d392c,WOOD)
 s.box(0,.451,.134,2.107,.547,.055,walnut,WOOD)
 for(const i of [-1,1]){
   const x=i*1.138
   s.box(x,.413,.329,.177,.813,.181,0x5d2e24,WOOD)
   s.box(x,.084,.33,.203,.115,.208,0x362222)
   s.box(x,.714,.33,.188,.045,.187,gold)
   s.box(x,.897,.17,.178,.187,.666,0x7b3925,WOOD)
   s.box(x,.96,.189,.184,.048,.667,walnut)
   s.round(.765*i,1.26,.173,.182,0,brass,24)
   s.round(.765*i,1.26,.177,.165,0,black,24)
   for(let j=-6;j<7;j++)s.box(.765*i+.0212*j,1.26,.181,.011,.087+.026*(6-abs(j)),.009,walnut)
 }
 s.box(0,.801,.328,2.243,.111,.342,0x361e24,WOOD)
 s.box(0,.747,.322,2.23,.016,.361,gold)
 const blackKeys=[1,1,0,1,1,1,0]
 const w=2.082/52
 for(let j=0;j<52;j++){
   const x=(j-25.5)*w
   const index=[19,23,26,31].indexOf(j)
   if(index===-1)s.box(x,.868,.346,w*.927,.048,.309,cream)
   else m.kinetic(l=>l.box(x,.868,.346,w*.927,.048,.309,pads[index][2]),(u,t,dst,at,src)=>{
    for(let k=1;k<src.length;k+=3)dst[at+k]=src[k]-(u.piano===index+1?u.punch*.055:0)
   })
   if(j<51&&blackKeys[j%7])s.box(x+w*.5,.907,.293,w*.554,.047,.175,black)
 }
 for(let j=-1;j<=1;j++)s.box(.101*j,.095,.243,.062,.051,.178,gold)
 s.box(0,1.002,.228,1.07,.047,.197,walnut)
 s.box(0,1.241,.187,.746,.463,.041,black)
 for(const i of [-1,1]){
   const x=i*.171
   s.panel(x,1.255,.211,.335,.433,ivory)
   for(let l=0;l<3;l++){
    for(let j=0;j<5;j++)s.panel(x,1.117+.126*l+.014*j,.217,.285,.0027,walnut)
    for(let k=0;k<8;k++){
     const u=x+.033*(k-3.5),v=1.112+.126*l+(k*7+l*3)%5*.014
     s.round(u,v,.223,.008,0,black,6)
     s.panel(u+.007,v+.017,.224,.004,.038,black)
    }
   }
 }
 s.turn(0,1.67,-.095,.121,.105,.016,12,brass)
 s.turn(0,1.682,-.095,.013,.013,.245,7,gold)
 s.box(0,1.948,.036,.044,.03,.298,gold)
 s.box(0,1.943,.207,.44,.117,.148,green)
 m.glow(l=>l.box(0,1.89,.211,.398,.027,.141,lemon))
}
function kit(m){
 const {s}=m
 m.pose(6.52,.18)
 rug(s,0,0,3.437,3.36,0x923737,0xf0bb61)
 // Bass drum on its side. Wooden shell, tension rods and a felt beater.
 for(let j=0;j<26;j++){
  const a=j*TAU/26,b=a+TAU/26
  const p=[.419*cos(a),.48+.419*sin(a)],q=[.419*cos(b),.48+.419*sin(b)]
  s.q([...p,.612],[...p,-.113],[...q,-.113],[...q,.612],red,WOOD)
  if(j%2===0)s.box(.441*cos(a),.48+.441*sin(a),.254,.031,.032,.741,steel)
 }
 for(const i of [-1,1]){
   s.bar(.338*i,.399,.443*i,.063,.477,.029,.043,coal)
   s.bar(.329*i,.403,.436*i,.066,-.032,.03,.041,steel)
 }
 s.round(0,.48,.618,.444,0,0xa58454,29)
 s.round(0,.48,.632,.422,0,black,29)
 s.round(0,.48,.641,.396,0,ivory,29)
 s.round(0,.48,.649,.321,0,teal,29)
 for(let i=-1;i<=1;i++){
   const y=.465+i*.065
   for(let j=0;j<7;j++){
     s.bar(-.177+j*.052,y+sin(j*1.84)*.033,-.125+j*.052,y+sin((j+1)*1.84)*.033,.665,.024,.016,i===1?gold:ivory)
   }
 }
 s.round(0,.562,.656,.129,.001,lemon,18)
 s.round(.265,.334,.659,.057,0,black,11)
 s.round(.265,.334,.663,.049,0,0x372d2c,11)
 s.turn(0,.076,-.203,.038,.037,.976,8,steel)
 s.turn(0,.076,-.731,.226,.154,.053,10,black)
 s.turn(0,.124,-.731,.042,.042,.483,8,steel)
 s.turn(0,.59,-.731,.243,.239,.094,14,black)
 function stand(x,z,h){
   s.turn(x,.082,z,.019,.016,h-.077,8,steel)
   for(let j=0;j<3;j++){
     const a=j*TAU/3
     cable(s,[[x,.313,z],[x+.185*sin(a),.069,z+.185*cos(a)]],steel,.027)
     s.turn(x+.185*sin(a),.054,z+.185*cos(a),.036,.027,.038,6,black)
   }
 }
 function tom(x,z,h,r,d,col){
   stand(x,z,h-d)
   s.turn(x,h-d,z,r,r,d,18,col,WOOD)
   for(const v of [h-d,h-.029])s.turn(x,v,z,r+.011,r+.011,.028,16,steel)
   s.turn(x,h,z,r-.016,r-.016,.009,18,ivory)
   for(let i=0;i<7;i++){
     const u=x+sin(i*TAU/7)*r,v=z+cos(i*TAU/7)*r
     s.turn(u,h-d,v,.013,.014,d,5,steel)
   }
 }
 tom(-.274,.114,1.208,.211,.311,red)
 tom(.228,.108,1.16,.214,.273,red)
 tom(-.69,-.133,.835,.309,.442,red)
 tom(.674,-.108,.858,.243,.183,coal)
 function dish(x,z,h,r){
   stand(x,z,h+.094)
   s.turn(x,h,z,r,.079,.064,23,0xc78941)
   s.turn(x,h+.061,z,.092,.048,.034,17,0xf3af50)
   s.turn(x,h+.091,z,.034,.017,.063,8,coal)
   m.kinetic(l=>l.turn(x,h-.019,z,r,r,.02,23,0xeaba65,FLAT,0,false),(u,t,dst,at,src)=>{
     const tilting=u.snare*sin(t*43)*.092
     for(let i=1;i<src.length;i+=3)dst[at+i]=src[i]+(src[i-1]-(6.52+x))*tilting
   })
 }
 dish(-.939,.42,1.49,.322)
 dish(.795,.503,1.419,.287)
 dish(.978,-.43,1.128,.219)
 s.turn(.978,1.094,-.43,.217,.076,.016,17,gold)
 cable(s,[[.481,.88,-.109],[.867,.889,-.138]],oak,.021)
 cable(s,[[.534,.897,.027],[.821,.9,-.259]],oak,.021)
}
function strings(m){
 const {s}=m
 m.pose(10.63,1.46,-PI*.5)
 s.box(0,.153,0,4.52,.126,.741,walnut,WOOD)
 s.box(0,.301,-.194,4.52,.131,.134,brass)
 s.box(0,1.104,-.194,4.52,.091,.089,oak)
 for(let j=0;j<6;j++){
   const x=(j-2.5)*.717,c=[0xffac42,0xac4829,0xe2b766,0x8e3b22,0xbf7738,0xe3a75a][j]
   s.box(x,.717,-.188,.086,1.115,.111,coal)
   s.box(x,1.117,-.093,.157,.042,.159,black)
   const h=.508+(j===2?.074:0)
   if(j===2){
    s.round(x,h,.067,.269,0,black,22)
    s.round(x,h,.074,.251,0,brass,22)
    s.round(x,h,.079,.239,0,ivory,22)
    s.round(x,h,.085,.213,.207,walnut,22)
   }else{
    for(const [y,r] of [[h,.206],[h+.258,.161]]){
      s.round(x,y,.079,r+.021,0,walnut,21)
      s.round(x,y,.087,r+.015,0,ivory,21)
      s.round(x,y,.093,r,0,c,21)
    }
    s.round(x,h+.175,.103,.091,0,walnut,14)
    s.round(x,h+.175,.109,.082,0,ivory,14)
    s.round(x,h+.175,.113,.071,0,black,14)
   }
   s.box(x,h+.594,.043,.077,.718,.097,walnut,WOOD)
   s.box(x,h+.602,.107,.067,.682,.023,black)
   for(let k=0;k<11;k++)s.box(x,h+.334+k*.048,.122,.068,.006,.015,steel)
   s.box(x,h+.978,.073,.109,.189,.108,c,WOOD)
   for(const side of [-1,1])for(let k=0;k<3;k++){
    s.box(x+.071*side,h+.931+k*.047,.073,.045,.028,.023,steel)
   }
   s.box(x,h-.027,.116,.214,.05,.038,black)
   for(let k=-1;k<=1;k++)s.panel(x+.022*k,h+.415,.148,.0045,.896,ivory)
 }
 for(let i=0;i<6;i++)s.box(-1.79+.717*i,.287,.069,.263,.123,.17,0x583b2f,WOOD)
 m.pose(2.39,.48,PI*.5)
 s.box(0,.851,-.124,3.707,1.689,.317,teal,WOOD)
 s.box(0,1.718,-.124,3.784,.071,.457,oak,WOOD)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.81
  s.box(x,.881,.1,.779,1.482,.244,walnut,WOOD)
  m.print('cover'+j,x,1.137,.227,.719,.726)
  s.box(x,.507,.13,.697,.454,.247,coal)
  for(let i=-2;i<=2;i++)s.panel(x,.449+i*.054,.267,.627,.009,steel)
  for(let i=-2;i<=2;i++)s.round(x+i*.106,.643,.269,.02,0,i?gold:red,8)
 }
}
function audience(m){
 const {s}=m
 // A cotton runner, coffee, gig flyers and a row of old theatre seats.
 m.pose(7.23,6.45,PI)
 couch(s,6.281,7,0x28645b)
 for(let j=0;j<6;j++){
   const x=(j-2.5)*.848
   s.box(x,.598,.321,.086,.287,.568,oak,WOOD)
   s.box(x,.757,.321,.105,.061,.637,0xb47d45,WOOD)
   if(j%3===0)cup(s,x,.791,.458)
 }
 m.pose(9.47,-3.48,-.55)
 table(s,0,0,2.807,.973,.836)
 for(let i=-2;i<=2;i++){
   const x=i*.491
   if(i===-2){cup(s,x,.836,.077);continue}
   for(let j=0;j<4;j++){
     s.box(x,.859+j*.041,0,.389,.042,.421,[oak,ivory,red,walnut][j])
   }
   m.decal('cover'+(i+1)%4,x,1.009,0,.378,.406)
   s.box(x,1.136,-.26,.441,.561,.058,teal)
   m.print('cover'+(i+1)%4,x,1.196,-.225,.402,.419)
 }
 m.pose()
 pot(m,10.98,-6.04,1.95)
 pot(m,3.54,-4.92,1.238)
}
export function pavilion(m){
 boards(m)
 boardsAbove(m)
 upright(m)
 kit(m)
 strings(m)
 audience(m)
 recorder(m,-6.6,6.87,4.8)
 m.pose()
}
