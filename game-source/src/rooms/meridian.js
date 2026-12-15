// MacLeod. The fork and the graduations use the enamel, copper and
// lampblack of the retired North Head lantern. The collar was cast twice.
import {ink,cream,copper,brass,steel,navy,FLATINK,LINEN,tau} from './studio.js'
const {PI,sin,cos,sqrt}=Math
const night=0x172b3a,blued=0x174350,verdigris=0x297575,gilt=0xffbe57,
 ivory=0xffefcc,coal=0x212128,wax=0xc83827,flint=0x435065,white=0xf1e4c8
const pair=[-1,1]

// A latitude circle on each cheek, with differently set index arms.
// The near side carries the tangential drive. The far side has a weight.
function cheek(s,h,k){
 const drive=k>0
 s.at(.644*k,0,k*PI/2,()=>{
  s.pole([0,h,-.218],[0,h,.041],.316,ink,19)
  s.round(0,h,.044,.343,0,copper,26)
  s.round(0,h,.053,.321,0,gilt,26,FLATINK,.08)
  s.round(0,h,.062,.244,0,blued,26)
  for(let i=0;i<32;i++){
   const a=i*tau/32,r=i%4?.269:.226
   const at=(t,d)=>[d*cos(t),h+d*sin(t),.071]
   s.q(at(a,.31),at(a+.046,.31),at(a+.046,r),at(a,r),i%8===0?wax:night)
  }
  s.pole([0,h,.053],[0,h,.113],.152,ink,11,.136)
  s.round(0,h,.115,.136,0,brass,11)
  s.bar(0,h,k*.32,h+.179,.123,.046,.014,wax)
  s.round(0,h,.139,.046,0,night,7)
  if(drive){
   const y=1.352
   s.pole([0,y,-.139],[0,y,.178],.079,copper,9)
   s.round(0,y,.182,.238,.199,gilt,21)
   for(let i=0;i<5;i++){
    const a=tau*i/5
    s.bar(0,y,.221*cos(a),y+.221*sin(a),.194,.042,.024,brass)
   }
   s.round(0,y,.217,.068,0,cream,9)
   s.pole([.207,y,.211],[.207,y,.306],.046,coal,7,.04)
   s.round(.207,y,.306,.041,0,wax,7)
  }else{
   s.pole([0,h,.133],[0,h,.18],.099,ink,13)
   s.round(0,h,.184,.099,0,coal,13)
  }
 })
}

// The entire optical train is posed around the existing eyepoint at
// (0,1.496,.98). Tube coordinates run up the slope, away from the user.
export function macLeod(s){
 const angle=.56,v=1/sqrt(1+angle*angle),u=angle*v,h=1.496+.98*angle
 const pt=(t,x=0,y=0)=>[x,h+u*t+v*y,-v*t+u*y]
 s.spot(0,.017,1.548,1.226,.7)
 // The cast pier and a two-speed worm gear with one red index pin.
 for(const [y,a,b,r,c]of [
  [.042,.794,.781,.094,night],[.128,.758,.737,.057,copper],[.18,.686,.57,.098,blued],
  [.246,.521,.361,.527,blued],[.273,.556,.548,.054,brass],[.718,.408,.477,.081,ink],
  [.788,.467,.64,.101,copper],[.872,.664,.668,.122,ink],[.97,.656,.669,.048,brass],
  [1,.618,.513,.172,blued]
 ])s.turn(0,y,0,a,b,r,20,c)
 for(let j=0;j<24;j++){
  s.at(0,0,tau*j/24,()=>{
   s.box(0,.921,.679,.078,.096,.074,j?brass:wax)
   if(j%3===0){
    s.turn(0,.181,.676,.048,.045,.059,6,steel)
    s.pole([0,.291,.532],[0,.756,.394],.046,verdigris,5,.031)
   }
  })
 }
 s.box(0,1.149,0,1.252,.22,.358,blued)
 for(const k of pair){
  const x=.553*k
  s.box(x,1.573,0,.187,.964,.493,blued)
  s.box(x,1.474,0,.199,.528,.523,ink)
  s.box(x,1.458,.268,.123,.375,.047,verdigris)
  for(const y of [1.194,1.714])s.box(x,y,0,.226,.049,.559,brass)
  s.pole([k*.28,1.026,0],[x,1.473,0],.117,blued,7,.151)
  cheek(s,h,k)
 }
 // A rolled bronze comb on the declination axle.
 s.pole([-.527,h,0],[.527,h,0],.207,night,12)
 // The long cream tube, baffle collars and a navy cast cell at each end.
 const edge=(t,r,a,x=0,y=0)=>pt(t,x+r*cos(a),y+r*sin(a))
 function shell(t,r,T,R,c,n=20,glow=0,x=0,y=0){
  for(let j=0;j<n;j++){
   const a=tau*j/n,b=tau*(j+1)/n
   s.q(edge(t,r,a,x,y),edge(T,R,a,x,y),edge(T,R,b,x,y),edge(t,r,b,x,y),c,FLATINK,null,glow)
  }
 }
 const eye=-.98/v
 const rings=[
  [eye-.044,.001,night],[eye-.044,.047,0x4283cc],[eye-.044,.073,night],
  [eye+.073,.066,coal],[eye+.092,.088,brass],[eye+.231,.103,brass],
  [eye+.231,.144,blued],[-.69,.157,night],[-.659,.346,blued],[-.617,.395,brass],
  [-.502,.395,copper],[-.48,.376,night],[.189,.376,blued],[.214,.398,copper],
  [.328,.398,brass],[.346,.356,coal],[1.623,.395,white],[1.642,.427,copper],
  [1.719,.427,gilt],[1.737,.397,ink],[2.379,.409,ivory],[2.394,.454,brass],
  [2.495,.454,brass],[2.518,.445,ink],[2.983,.472,blued],[2.999,.49,copper],
  [3.086,.49,brass],[3.086,.431,gilt],[2.816,.402,coal],[2.769,.318,0x1b526f],
  [2.751,.176,0x2997b4],[2.746,.001,0x4dc4d2]
 ]
 for(let i=1;i<rings.length;i++){
  const [t,r]=rings[i-1],[T,R,c]=rings[i]
  shell(t,r,T,R,c,i<8?12:20,i>28?.25:0)
 }
 // Light caught inside the shade. The four-point reflection is a little
 // echo of the transit in the floor, visible from the lighthouse side.
 for(let i=0;i<9;i++){
  const a=.362+i*.163,b=a+.163
  const p=(t,r)=>edge(2.831,r,t)
  s.q(p(b,.36),p(a,.36),p(a,.325),p(b,.325),0x80ecff,FLATINK,null,.56)
 }
 const glint=(x,y)=>pt(2.857,x+.11,y+.116)
 for(const k of pair){
  s.q(glint(0,.107*k),glint(.017*k,.014*k),glint(0,0),glint(-.017*k,.014*k),0xc9feff,FLATINK,null,.773)
  s.q(glint(.083*k,0),glint(.017*k,-.014*k),glint(0,0),glint(.017*k,.014*k),0xc9feff,FLATINK,null,.773)
 }
 // Retaining rods sit just proud of the tube.
 for(let i=0;i<6;i++){
  const a=(i+.5)*tau/6
  s.pole(edge(.274,.401,a),edge(2.436,.464,a),.021,i===1?gilt:ink,5)
  s.pole(edge(-.699,.284,a),edge(-.636,.284,a),.035,brass,6)
  shell(-.699,.001,-.699,.035,steel,6,0,.284*cos(a),.284*sin(a))
 }
 // A spark in the ocular. Deliberately nothing hangs over the eye.
 s.oval(...pt(eye-.048,.017,.015),.012,.012,.012,0xb9ffff,6,.73)
 // Side focuser and vernier.
 for(const k of pair){
  s.pole(pt(-.831,k*.114),pt(-.831,k*.222),.034,brass,7)
  s.pole(pt(-.831,k*.212),pt(-.831,k*.281),.102,copper,9)
  s.at(k*.281,pt(-.831)[2],k*PI/2,()=>{
   s.round(0,pt(-.831)[1],.001,.102,0,brass,9)
   s.round(0,pt(-.831)[1],.01,.051,0,ink,8)
  })
 }
 // Finder piggybacked on two asymmetric dovetails.
 for(const a of [-.314,.578])s.pole(pt(a,.096,.301),pt(a,.213,.519),.039,copper,7,.046)
 for(const [a,b,r,R,c] of [[-.811,-.722,.026,.06,ink],[-.724,-.443,.065,.065,gilt],
  [-.444,.571,.081,.081,blued],[.571,.811,.104,.107,brass],[.811,.811,.107,.001,navy]]){
  shell(a,r,b,R,c,9,0,.201,.508)
 }
}

// The old sweep of the transit divided in 24 hours. From north, the
// moon waxes on the right and wanes on the left as you walk clockwise.
// A flat inlay keeps the original dance-floor clearance.
export function moonDial(s,r){
 s.turn(0,.028,0,r,r,.016,48,night,LINEN)
 s.at(0,0,-s.b.rot,()=>{
  const at=(a,d,h=.051)=>[d*sin(a),h,-d*cos(a)]
  const ring=(radius,w,c,n=64)=>{
   for(let j=0;j<n;j++){
    const a=j*tau/n,b=(j+1)*tau/n
    s.q(at(b,radius),at(a,radius),at(a,radius-w),at(b,radius-w),c)
   }
  }
  ring(.997*r,.043,brass)
  ring(.873*r,.056,steel)
  ring(.503*r,.046,copper)
  ring(.479*r,.025,brass)
  ring(.164*r,.093,gilt,24)
  for(let j=0;j<96;j++){
   const a=tau*j/96,dx=j%4?.005:.011,inset=j%4?.927:.88
   s.q(at(a+dx,r*.986),at(a-dx,r*.986),at(a-dx,r*inset),at(a+dx,r*inset),j===0?wax:j%4?steel:gilt)
  }
  for(let j=0;j<8;j++){
   const a=tau*j/8,x=sin(a)*r*.681,z=-cos(a)*r*.681
   const R=.132*r,D=.158*r,side=j<4?1:-1
   // The boundary between light and shadow is an ellipse. Each strip
   // is cut once for each colour so there is no transparent decal.
   for(let i=0;i<12;i++){
    function line(k,width){
     const q=PI*k/12
     return [x+R*width*sin(q),.053,z+R*cos(q)]
    }
    const lo=side*cos(a)
    const band=(l,h,c)=>{
      if(h-l<.001)return
      const p=line(i,l),q=line(i,h),u=line(i+1,h),v=line(i+1,l)
      if(i===0)s.q(p,u,v,null,c)
      else if(i===11)s.q(p,q,u,null,c)
      else s.q(p,q,u,v,c)
    }
    band(-1,lo,side>0?flint:ivory)
    band(lo,1,side>0?ivory:flint)
   }
   const b=a+.118,c=a-.118
   s.q(at(a,j%2?.303*r:.461*r,.06),at(c,D,.06),at(a,.01,.06),null,j%2?copper:gilt)
   s.q(at(b,D,.06),at(a,j%2?.303*r:.461*r,.06),at(a,.01,.06),null,j%2?brass:ivory)
  }
 })
}

// A live pin-up. The three stages of an ambitious first-year project are
// taped over the chart, including the sandwich that will actually fly.
export function schoolProjects(s){
 const paper=0xffedc6,mint=0x91d7ce,sky=0x335674,tape=0xf7ce87
 const chart=s.room.plan.prop.find(p=>p.kind==='poster'&&p.o.id==='stars')
 if(!chart)return
 s.at(chart.x-s.x,chart.z-s.z,chart.r,()=>{
   const sheet=(x,y,w,h,z,slant,c)=>{
    const at=(a,b)=>[x+a*w,y+b*h+a*slant,z]
    s.q(at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5),c,FLATINK,null,.13)
    s.bar(x-.047,y+h*.5-.089,x+.029,y+h*.5+.058,z+.024,.164,.012,tape)
    s.round(x,y+h*.5,z+.04,.034,0,wax,6)
   }
   sheet(-1.731,2.873,.952,.775,.087,-.101,paper)
   sheet(-1.541,1.817,.781,.916,.115,.077,mint)
   sheet(1.867,1.777,.973,.732,.093,.144,paper)
   // Fold lines into a paper glider.
   s.cut([-2.083,2.856],[-1.73,2.819],[-1.414,2.988],null,.114,.01,verdigris)
   s.q([-2.083,2.856,.125],[-1.954,2.759,.125],[-1.414,2.988,.125],null,sky)
   s.q([-1.908,2.741,.126],[-1.751,2.636,.126],[-1.414,2.988,.126],null,gilt)
   s.q([-1.949,2.759,.123],[-1.948,2.622,.123],[-1.414,2.986,.123],null,copper)
   // A dotted arc over the tilted planet, with a misplaced moon.
   s.round(-1.527,1.744,.135,.217,0,sky,17)
   s.round(-1.445,1.743,.142,.25,.23,ivory,15,FLATINK,.23,1.61,4.412)
   s.bar(-1.804,1.689,-1.207,1.814,.16,.047,.012,gilt)
   for(let j=0;j<6;j++){
    s.round(-1.833+j*.115,1.953+.061*sin(.636*j),.148,.023,0,ink,6)
   }
   s.round(-1.233,1.993,.151,.071,0,wax,8)
   // The test article. A paper pilot dome, cheese, lettuce and foil.
   s.round(1.843,1.834,.116,.15,0,sky,12,FLATINK,.16,0,PI)
   s.round(1.817,1.88,.124,.052,0,mint,8)
   for(const [i,c] of [ink,copper,0x639739,wax,gilt,copper].entries()){
    s.panel(1.855,1.591+.041*i,.116,.452+(i%3)*.051,.04,c,FLATINK,.11)
   }
   s.bar(1.605,1.803,1.538,1.937,.142,.027,.016,ink)
   s.round(1.535,1.957,.156,.037,0,wax,6)
   // Thumbtacks and the hand-drawn flight between attempts.
   const path=[[-1.299,2.834],[-.951,2.515],[-1.224,2.08],[-.621,1.802],[.096,1.951],[.543,1.642],[1.441,1.799]]
   for(let i=0;i<path.length;i++){
    const [x,y]=path[i]
    if(i)s.bar(...path[i-1],x,y,.148,.019,.011,i%3?wax:copper)
    s.round(x,y,.17,.047,0,i%2?ivory:wax,7,FLATINK,.247)
   }
 })
}

// Crepe paper, pencil shavings, a kitchen skewer and a little too much
// papier mâché. Everything on the mobile shares the original moving arm.
export function clubSun(s,h){
 const y=h-.718
 s.oval(0,y,0,.416,.42,.413,0xffb71e,14,.83)
 for(let i=0;i<14;i++){
  const a=i*tau/14
  const p=(da,r,h)=>[r*sin(a+da),y+h,r*cos(a+da)]
  const A=p(-.159,.366,.064),B=p(.153,.366,.055),C=p(.094,i%2?.637:.517,-.045)
  const c=i%2?0xff9431:0xffdf6c
  s.q(A,B,C,null,c,FLATINK,null,.682)
  s.q(A,C,B,null,c,FLATINK,null,.682)
 }
}

// Bands follow the sphere so they don't lose the silhouette at the pole.
export function planet(q,i,x,y,z,r,c){
 if(i===4||i===2){
  const bands=i===4?[0xe6a256,0xffda93,0xbb6339,0xffdcab,0xf58b36,0xfff1cc,0x995238,0xe58c32]:
    [0xd3fff1,0x2676b3,0x63b66c,0x2077ba,0x2085bb,0x7abd5b,0x2993bc,0xe3fff7]
  const n=11
  const p=(u,j)=>{
    const a=(u/8-.5)*PI,t=j*tau/n,d=Math.max(.001,r*cos(a))
    return [x+d*sin(t),y+r*sin(a),z+d*cos(t)]
  }
  for(let k=0;k<8;k++)for(let j=0;j<n;j++){
    const colour=i===2&&k>=2&&k<=5?((j+k*2)%7<2?0x68b758:0x247ebb):bands[k]
    q.q(p(k,j),p(k,j+1),p(k+1,j+1),p(k+1,j),colour,FLATINK,null,.327)
  }
  if(i===4){
   q.oval(x+.078,y-.086,z+.309,.111,.063,.051,0xc53721,7,.334)
  }else{
   q.pole([x,y+.413,z],[x+.3,y-.096,z+.15],.011,steel,5)
   q.oval(x+.3,y-.097,z+.15,.062,.067,.069,ivory,7,.477)
  }
 }else q.oval(x,y,z,r,r,r,c,9,.312)
 if(i===5){
  for(const [u,v,hue]of [[.327,.43,ivory],[.455,.511,gilt]]){
   const p=(j,r)=>[x+r*sin(j*tau/22),y+r*.31*sin(j*tau/22),z+r*cos(j*tau/22)]
   for(let j=0;j<22;j++){
    const a=p(j,v),b=p(j+1,v),c=p(j+1,u),d=p(j,u)
    q.q(a,b,c,d,hue,FLATINK,null,.437)
    q.q(a,d,c,b,hue,FLATINK,null,.318)
   }
  }
 }
}
