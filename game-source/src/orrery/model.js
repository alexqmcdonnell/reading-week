// The real thing is outside. The indoor model has a wind-up goose
// with a tomato scarf, a pickle steering yoke and a crimped foil firebox.
import {height,inside,outside,slicePose} from './orbit.js'
import {FLATINK,WOOD} from '../rooms/studio.js'
const {cos,sin,PI,max}=Math,tau=PI*2
const ink=0x111939,nite=0x20285c,navy=0x34426f,slate=0x526497,cloud=0xe8ffff,
  white=0xfff6dd,foil=0xdfebf4,tin=0x86a2c2,amber=0xffbf44,citrus=0xff981a,
  orange=0xed6426,scarlet=0xff3317,rye=0xd87d26,bread=0xffd189,salad=0x9fd22f,
  cheese=0xffe889,mocha=0x6d3d25,steel=0x45556f,red=0xa93925
const ends=[-1,1]
const make=(q,m,t)=>q.rotation.set(0,m,t,'YXZ')
function bite(q){
 // Each collectible is one sixth of an orange. As the model wound
 // around and around, the goose rediscovered how to assemble a fruit.
 const slice=(y,front,outer,inner,col,l,edge,n=10)=>q.round(0,y,front,outer,inner,col,n,FLATINK,l,PI/2-edge,PI/2+edge)
 slice(-.516,0,.672,.359,ink,.233,.519)
 slice(-.516,.006,.66,.37,orange,.481,.512)
 slice(-.516,.012,.629,.374,white,.682,.5)
 slice(-.516,.019,.604,.398,citrus,.733,.459)
 for(let j=-1;j<=1;j++){
   const a=.306*j
   const p=(r,d)=>[sin(a+d)*r,cos(a+d)*r-.516,.023]
   q.q(p(.418,-.122),p(.423,.124),p(.584,.117),p(.588,-.121),j===0?0xffff87:0xffc737,FLATINK,null,.847)
   if(j){
     q.oval(.487*sin(a),.482*cos(a)-.516,.025,.009,.019,.006,white,6,.878)
   }
 }
}
function lunarCheese(s){
 const h=height
 s.pole([0,h,.109],[0,h,.201],.387,rye,36)
 s.round(0,h,.205,.387,0,bread,40,FLATINK,.418)
 s.round(-.006,h+.009,.207,.357,0,cheese,40,FLATINK,.528)
 for(const [x,y,r] of [[.151,.193,.059],[.061,.224,.033],[-.133,.254,.061],[-.227,.197,.018],
    [-.193,-.173,.032],[-.117,-.237,.043],[.216,-.181,.071],[.119,-.207,.021],[.258,.048,.026]]){
   s.round(x,h+y,.211,r,0,amber,10,FLATINK,.35)
   s.round(x-.003,h+y-.008,.212,r*.831,0,rye,9,FLATINK,.34)
 }
 for(const d of ends){
   s.oval(.106*d,h+.021,.215,.052,.075,.024,white,10,.559)
   s.oval(.217*d,h-.059,.217,.047,.027,.009,0xff8455,8,.402)
 }
 s.round(0,h-.037,.22,.091,.071,ink,14,FLATINK,.266,PI*1.09,PI*1.91)
 s.round(0,h-.036,.222,.071,0,mocha,14,FLATINK,.145,PI*1.046,PI*1.954)
 s.oval(0,h-.091,.222,.044,.017,.006,scarlet,6,.45)
}
function goose(s){
 // Thin bread, melted cheddar, tomato and leaf. The bread and foil
 // undercarriage have different asymmetric silhouettes in a bank.
 s.cut([-.212,-.124],[.183,-.111],[.246,-.046],[-.226,-.053],.016,.148,rye)
 s.cut([-.199,-.108],[.184,-.101],[.221,-.059],[-.224,-.066],.028,.159,bread)
 s.cut([-.213,-.059],[.203,-.061],[.223,-.007],[-.198,-.021],.018,.122,salad)
 for(let i=0;i<9;i++)s.oval(-.181+.046*i,-.053,.093,.029,.018,.014,i%2?salad:0x4fa627,6,.421)
 s.box(.015,-.02,.015,.387,.039,.153,scarlet,0,undefined,.441)
 s.cut([-.12,.029],[.072,-.049],[.176,.024],null,.041,.134,amber)
 s.cut([-.218,.008],[.238,.003],[.171,.069],[-.163,.087],.015,.173,orange)
 s.cut([-.204,.021],[.216,.018],[.159,.068],[-.137,.073],.029,.158,bread)
 s.bar(-.193,.041,-.25,.152,.04,.055,.064,scarlet)
 s.bar(-.249,.151,-.217,.196,.041,.021,.043,foil)
 s.bar(-.218,.19,-.24,.205,.04,.017,.036,amber)
 s.bar(-.203,-.071,-.203,-.132,.042,.071,.047,tin)
 for(let i=0;i<8;i++){
   const x=-.201+i*.051
   const A=[x,-.132-(i%2)*.018,.11],B=[x+.052,-.132-((i+1)%2)*.018,.11]
   const C=[x+.05,-.084,.123],D=[x,-.087,.127]
   s.q(A,B,D,null,i%3?tin:slate,FLATINK,null,.669)
   s.q(B,C,D,null,i%2?foil:cloud,FLATINK,null,.641)
 }
 // Little round pilot window and bakelite controls.
 s.round(-.024,.073,.118,.111,0,ink,17,FLATINK,.289)
 s.round(-.024,.073,.124,.106,0,foil,17,FLATINK,.613)
 s.round(-.024,.073,.129,.091,0,slate,17,FLATINK,.577)
 s.round(-.024,.073,.134,.081,0,ink,17,FLATINK,.508)
 s.bar(-.054,.036,-.051,.098,.139,.031,.004,white)
 s.oval(-.024,.103,.144,.041,.034,.012,white,8,.891)
 s.oval(-.013,.111,.154,.008,.009,.008,ink,6,.241)
 s.q([.006,.087,.154],[.043,.094,.153],[.009,.107,.153],null,amber,FLATINK,null,.694)
 s.bar(-.078,.061,-.033,.053,.153,.017,.009,scarlet)
 s.bar(.011,.049,.026,.059,.15,.023,.008,salad)
 for(let i=0;i<3;i++)s.oval(.098+.031*i,.047,.11,.008,.006,.01,white,6,.672)
 for(let i=0;i<2;i++){
   const y=-.062+.065*i
   s.pole([-.226,y,0],[-.292,y,0],.027,tin,6,.042,.549)
   s.oval(-.296,y,0,.028,.031,.033,amber,7,.89)
 }
}
function lettering(s){
 const y=.206
 for(const x of [-.296,.296]){
   for(const j of [-1,0,1])s.line(x,y+j*.091,.246,.194,.042,white,FLATINK,.687)
   for(const d of ends)s.line(x-d*.076,y+d*.045,.245,.041,.119,white,FLATINK,.687)
 }
 s.round(0,y,.251,.119,.066,white,17,FLATINK,.625)
}
// Coordinates here, two rings of fixed wire and six cast segments, are
// in metres on a vertical plane. No changes to the camera on approach.
export function lunchKit(s){
 const g=s.room.plan.g,baseX=s.x,baseZ=s.z,ct=s.c,st=s.s,h=height
 s.spot(0,0,2.397,.951,.626)
 s.spot(0,.379,1.963,.697,.117,.051,true)
 // Flip-top lunchbox and folded carry handle.
 s.box(0,h-.096,-.163,3.711,3.724,.386,nite)
 s.box(0,h-.154,-.256,3.543,3.827,.266,orange,WOOD)
 for(const d of ends){
   const x=d*1.883
   s.box(x,h-.087,-.071,.127,3.634,.588,red,WOOD)
   s.box(x,h-.056,.16,.128,3.547,.161,orange,0,undefined,.343)
   s.line(x-d*.096,h+.01,.094,.05,3.467,amber,FLATINK,.493)
   s.box(d*.526,h+1.996,-.157,.124,.349,.213,foil)
   s.box(d*1.069,.351,.053,.921,.244,.46,navy)
   s.box(d*1.072,.239,.012,.187,.394,.754,steel)
   s.box(d*1.066,.093,.003,.601,.163,.892,red)
   for(const v of ends){
     s.round(x,.642+(v+1)*1.391,.251,.051,0,white,8,FLATINK,.723)
     s.round(d*1.676,h+1.573*v,.091,.083,.041,tin,12,FLATINK,.629)
   }
   for(let i=0;i<4;i++){
     const j=i*2+1
     s.line(d*(.593+.07*j),h+1.755,.211,.076,.056,foil,FLATINK,.592)
     s.line(d*(.593+.07*j),h-1.759,.211,.076,.056,foil,FLATINK,.592)
   }
 }
 s.box(0,h+2.198,-.157,1.117,.122,.213,foil)
 s.box(0,h+2.214,-.157,.843,.153,.253,orange)
 s.box(0,h+1.755,-.016,3.941,.198,.406,orange)
 s.box(0,h-1.755,-.016,3.941,.208,.407,orange)
 s.line(0,h+1.814,.203,3.261,.036,amber,FLATINK,.717)
 s.box(0,.193,.027,1.152,.346,.429,navy)
 lettering(s)
 s.round(0,h,.053,1.729,.023,ink,76,FLATINK,.662)
 s.round(0,h,.064,1.74,1.699,slate,76,FLATINK,.493)
 for(let j=0;j<47;j++){
   const x=1.593*sin(7.8*j),y=1.513*cos(5.71*j+.191)
   const r=Math.hypot(x,y)
   if((r<1.596&&r>1.514||r>1.071&&r<1.246||r>1.757)&&!(j%4)){
    s.round(x,h+y,.092,.031,0,cloud,4,FLATINK,.634)
   }else if(r>.631)s.round(x,h+y,.091,.011+.003*(j%4),0,tin,5,FLATINK,.584)
 }
 for(const r of [inside,outside]){
   s.round(0,h,.091,r+.052,r-.052,navy,76,FLATINK,.438)
   s.round(0,h,.094,r+.039,r-.037,nite,76,FLATINK,.674)
   for(let j=0;j<32;j++){
     const a=tau*j/32
     s.round(0,h,.101,r+.011,r-.011,tin,3,FLATINK,.529,a,a+.103)
   }
 }
 lunarCheese(s)
 s.dust(0,h,.356,3.918,3.104,.68,11)
 function moved(x,y,z,callback,draw){
   s.moving(x,y,z,(m,t,r)=>{
     const w=g.north?.orbit?.body
     if(!w){m.visible=false;return}
     callback(w,m,t,r)
   },draw)
 }
 function place(m,x,y,z){
   m.position.set(baseX+ct*x+st*z,h+y,baseZ-st*x+ct*z)
 }
 moved(0,h,.241,(w,m,t)=>{
   place(m,.018*sin(w.angle),.024+.021*cos(w.angle),.237)
   m.scale.y=max(.043,1-.993*Math.pow(.5+.5*sin(1.899*t),174))
 },q=>{
    for(const d of ends){
      q.oval(.106*d,0,0,.026,.047,.01,ink,8)
      q.oval(.106*d+.008,.018,.01,.009,.011,.006,white,6,.91)
    }
 })
 for(let j=0;j<6;j++)moved(0,h,.187,(w,m,t,r)=>{
   const [x,y,a,k,z]=slicePose(w,j,t)
   place(m,x,y,z)
   make(m,r,a)
   m.scale.setScalar(k)
 },bite)
 moved(0,h,.124,(w,m,t)=>{
   const a=w.angle,r=w.goal?outside:inside
   m.rotation.z=-a
   m.scale.setScalar((w.finished||!w.game?w.reach:r)*.988)
 },q=>{
   q.round(0,0,0,1.013,.988,0x95faff,76,FLATINK,.882)
   q.round(0,0,.012,1.019,.977,cloud,12,FLATINK,.937,.829,1.599)
 })
 moved(0,h,.278,(w,m,t,r)=>{
   const k=w.reach*.951
   place(m,k*sin(w.angle),k*cos(w.angle),.286+.027*cos(2.638*t))
   const tilt=w.roll+(w.finished?.157*sin(t*6.3):0)
   const roll=clampAge(t-w.last,w.last)*tau
   make(m,r,-w.angle+tilt+roll)
 },goose)
}
function clampAge(age,last){
 if(last<0||age>=.53)return 0
 return .162*Math.sin(max(0,age)/.53*PI*2)*(1-age/.53)
}
