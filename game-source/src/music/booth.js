// The old exchange still works. Strip lamps, phone jacks and the old
// furniture survived the student takeover in 1976.
import {FLAT,WOOD,BOARD} from '../college/fabric.js'
import {desk} from './layout.js'
import {rug,table,couch,cable,pot,cup,racks,signal,speaker,philco,black,coal,ivory,gold,steel,red,walnut,oak,teal,green,lemon} from './carpentry.js'
const {PI,cos,sin}=Math
const TAU=PI*2
function jackfield(m){
 const {s}=m
 m.pose(-5.35,5.37,PI)
 table(s,0,0,3.7,.93,.92,walnut)
 const f=.17
 s.box(0,1.64,-.194,3.48,1.49,.372,oak,WOOD)
 s.box(0,1.62,-.02,3.29,1.38,.11,black)
 s.box(0,2.21,.13,2.19,.49,.052,walnut)
 m.print('exchange',0,2.21,.16,1.94,.467)
 for(const u of [-1,1]){
  s.box(1.15*u,1.64,f-.071,.038,1.49,.135,walnut,WOOD)
  s.round(1.377*u,2.18,f,.178,0,0x835824,14)
  s.round(1.377*u,2.18,f+.006,.144,0,0xdaab54,14)
  s.round(1.377*u,2.18,f+.011,.036,0,black,10)
 }
 for(let j=0;j<6;j++){
  const y=1.203+j*.136
  for(let i=0;i<3;i++){
   const x=1.025*(i-1)
   s.box(x,y,f-.066,.987,.126,.094,i===1?0x503229:0x392827)
   s.panel(x,y+.049,f-.016,.94,.02,0xc9aa7d)
   for(let h=0;h<10;h++){
    const a=x+(h-4.5)*.093
    s.round(a,y-.011,f-.005,.029,0,0xa08046,6)
    s.round(a,y-.011,f,.019,0,black,6)
   }
  }
 }
 for(let j=0;j<10;j++){
   const x=(j-4.5)*.194,y=1.208+.136*((7*j+1)%6)
   const u=1.025*((5*j)%3-1)+.093*((3*j)%10-4.5),v=1.189+.136*((3*j+1)%6)
   const col=[red,gold,black,green,red][j%5]
   cable(s,[[x,y,.157],[x,y-.06,.262],[x-.03,y-.104,.303],[x*.74+u*.26,.951,.35],[x*.5+u*.5,.942,.401],[x*.25+u*.75,.962,.343],[u,v-.16,.274],[u,v-.042,.24],[u,v,.161]],col,.027)
   s.round(u,v,.191,.041,0,col,7)
   s.round(x,y,.19,.037,0,ivory,7)
 }
 for(const i of [-1,1]){
   const x=i*1.379
   s.box(x,1.018,.297,.494,.18,.283,black)
   s.turn(x,1.108,.297,.119,.097,.018,15,gold)
   s.turn(x,1.121,.297,.069,.06,.015,15,black)
   for(let j=0;j<9;j++){
    const a=.559*j
    s.turn(x+.081*cos(a),1.126,.297+.081*sin(a),.009,.009,.004,6,black)
   }
   for(const h of [-1,1]){
     s.turn(x+h*.187,1.116,.196,.072,.053,.129,8,coal)
     s.turn(x+h*.187,1.122,.196,.078,.078,.031,9,black)
   }
   s.box(x,1.212,.18,.422,.073,.066,black)
   cable(s,[[x+i*.18,1.22,.196],[x+i*.314,1.11,.273],[x+i*.36,.936,.289],[x+i*.317,.94,.385],[x+i*.228,.989,.362]],coal,.02)
 }
}
function vinyl(m,i){
 const {s}=m
 const x=(i-.5)*2.36,y=.899,z=.043,r=.292
 s.box(x,y+.032,z,.881,.07,.858,walnut,WOOD)
 s.box(x,y+.077,z,.861,.054,.843,0xb1a88d)
 s.box(x,y+.101,z,.774,.028,.732,green)
 const u=x-.063,v=y+.109
 s.turn(u,v,z,.34,.34,.039,32,black)
 s.turn(u,v+.027,z,.336,.336,.019,34,steel)
 s.turn(u,v+.048,z,.322,.322,.024,42,0x131923)
 for(let j=0;j<5;j++){
   const h=r-j*.035
   s.turn(u,v+.072+j*.004,z,h,h,.002,32,j%2?0x191a24:0x20202b)
 }
 s.turn(u,v+.094,z,.107,.107,.009,20,i?0x22957e:0xd3583a)
 m.revolve(l=>{
   l.box(u,v+.112,z-.055,.096,.002,.017,ivory,FLAT,'t')
   l.box(u,v+.113,z+.039,.069,.002,.014,0x592636,FLAT,'t')
 },u,z,t=>t.deck===i?-3.49:0)
 s.turn(u,v+.105,z,.015,.015,.021,8,steel)
 const a=x+.344
 s.turn(a,v,z-.279,.057,.051,.136,10,coal)
 s.turn(a,v+.13,z-.279,.045,.045,.019,9,steel)
 cable(s,[[a,v+.13,z-.279],[a-.038,v+.13,z+.088],[a-.106,v+.123,z+.126]],steel,.029)
 s.box(a-.115,v+.104,z+.132,.074,.05,.051,black)
 s.turn(x-.349,v,z+.353,.043,.039,.037,10,coal)
 m.glow(l=>l.box(x-.244,v+.016,z+.357,.076,.019,.027,i?0x82e8c9:0xff573a),t=>t.deck===i?.94:.19)
}
function deck(m){
 const {s}=m
 m.pose(...desk)
 table(s,0,0,4.5,1.30,.90,oak)
 for(const k of [-1,1])s.box(2.066*k,.464,0,.328,.674,1.20,walnut,WOOD)
 s.box(0,.47,.43,3.97,.781,.148,0x123835)
 s.panel(0,.503,.516,3.81,.627,teal)
 for(let k=-17;k<18;k++)s.box(k*.105,.492,.534,.045,.647,.037,k%2?0x6c382e:0x8e472d,WOOD)
 s.box(0,.47,.55,1.97,.435,.043,black)
 m.print('loon',0,.47,.577,1.94,.404)
 s.box(0,.797,.533,4.05,.024,.059,gold)
 s.box(0,.174,.533,4.05,.028,.044,gold)
 for(let i=0;i<2;i++)vinyl(m,i)
 // Twelve faders on a live stereo board. The envelopes split by channel.
 s.box(0,.971,.042,1.246,.121,.921,coal)
 s.box(0,1.039,.042,1.196,.034,.907,0x424244)
 for(let i=0;i<12;i++){
   const x=(i-5.5)*.097
   s.box(x,1.057,.222,.017,.011,.264,black)
   const f=.279-.084*sin(i*2.368)
   s.box(x,1.073,f,.076,.048,.048,[ivory,ivory,red,teal][i%4])
   s.box(x,1.10,f,.069,.004,.006,coal)
   s.box(x,1.066,.395,.078,.023,.064,[ivory,green,red,gold][i%4])
   for(let j=0;j<3;j++){
    const b=-.222+j*.109
    s.turn(x,1.061,b,.034,.034,.032,8,[black,black,0xa83826][j])
    s.box(x,1.10,b,.009,.004,.043,ivory)
   }
   m.glow(l=>l.box(x,1.071,-.336,.054,.018,.061,0xfbf783),(_u,t)=>Math.abs(sin(t*1.55+i*1.9))>.51?.97:.114)
 }
 s.box(0,1.127,-.426,1.15,.32,.12,black)
 for(let i=0;i<20;i++){
   const x=(i-9.5)*.053
   m.glow(l=>{
    for(let j=0;j<2;j++)l.panel(x,1.143+j*.066,-.358,.04,.049,i<12?0x59db86:i<16?lemon:0xff5725)
   },(u,t)=>i<10+sin(t*7.2)*4+sin(t*13)*2+u.arm*6?.946:.103)
 }
 signal(m,-.76,.913,-.427,-1)
 signal(m,.716,.913,-.427,1)
 cup(s,1.85,.913,.13)
 const x=-1.945,y=1.279
 s.turn(x,.915,0,.128,.128,.029,12,coal)
 s.turn(x,.942,0,.022,.022,.578,8,steel)
 s.round(x,y,.035,.246,.194,black,21,FLAT,0,0,PI)
 for(const i of [-1,1]){
  s.box(x+i*.219,y-.052,.042,.073,.18,.132,coal)
  s.box(x+i*.168,y-.055,.042,.039,.189,.168,black)
  s.round(x+i*.216,y-.035,.112,.029,0,red,8)
 }
 cable(s,[[x+.197,y-.11,.11],[x+.241,.949,.174],[x+.193,.935,.344],[-1.56,.91,.527],[-.485,.905,.526],[-.42,.939,.459]],black,.013)
}
function backPanel(m){
 const {s}=m
 m.pose(desk[0],-4.94)
 s.box(0,1.906,0,5.48,3.74,.447,0x63382b,BOARD)
 for(let i=-21;i<=21;i++)s.box(i*.121,1.906,.252,.069,3.63,.081,[walnut,oak,0x9e5435][Math.abs(i)%3],WOOD)
 s.box(0,3.069,.352,5.187,1.224,.125,teal)
 m.print('loon',0,3.069,.423,5.102,1.124)
 s.box(0,2.046,.326,1.159,.613,.111,black)
 m.shade(()=>m.print('onAir',0,2.046,.394,1.089,.541),(u,t)=>u.air?.96:.224+.03*sin(t*3))
 for(const i of [-1,1]){
  const side=i<0?0:1
  s.box(1.588*i,1.39,.347,1.612,1.986,.102,black)
  m.shade(()=>m.print('cover'+side,1.588*i,1.457,.413,1.464,1.461),u=>u.deck===side?.94:.522)
  for(let j=-5;j<=5;j++){
   const x=1.588*i+.119*j
   m.glow(l=>l.panel(x,.551,.419,.079,.093,side?0x79d7a8:0xffaf40),(u,t)=>u.deck===side?.48+.38*sin(t*7+j*.87):.12)
  }
 }
 for(let i=0;i<3;i++){
   const x=(i-1)*.463
   s.box(x,1.157,.37,.361,.69,.127,black)
   for(let j=0;j<8;j++){
    const y=.91+j*.067
    s.panel(x,y,.444,.329,.041,0x837359)
    s.round(x+.094,y,.453,.013,0,red,6)
   }
 }
 m.pose(...desk)
 for(const i of [-1,1]){
   const x=i*2.32,z=-1.61
   s.turn(x,.058,z,.339,.322,.093,10,black)
   s.turn(x,.146,z,.05,.05,.786,10,coal)
   speaker(s,x,.932,z,.846,.53,walnut)
   cable(s,[[x,.092,z],[x,.071,-1.107],[x-.193*i,.069,-.941],[x-.352*i,.06,-.851],[x-.493*i,.181,-.535]],black,.026)
 }
}
function stacks(m){
 const {s,R}=m
 m.pose(4.39,-6.05)
 racks(s,0,.129,0,4.54,2.49,.435,3)
 for(let i=0;i<3;i++){
   const h=.167+i*.828
   for(let j=0;j<8;j++){
     const x=(j-3.5)*.538
     const id=(i*7+j*3)%4
     s.box(x,h+.362,.121,.503,.692,.138,0x33272b,BOARD)
     m.print('cover'+id,x,h+.379,.208,.464,.479)
     s.panel(x,h+.038,.208,.416,.041,ivory)
   }
 }
 s.box(0,2.87,0,2.026,.536,.19,teal)
 m.print('sleeves',0,2.87,.105,1.93,.476)
 m.pose(4.3,-4.65)
 table(s,0,0,4.381,1.29,.756,walnut)
 for(let i=0;i<7;i++){
   const x=(i-3)*.594
   s.box(x,.943,0,.55,.378,1.027,0x9d5433,WOOD)
   s.box(x,1.13,0,.489,.061,.969,0x382f28)
   for(let j=0;j<20;j++){
    const z=(j-9.5)*.046
    const h=.19+R()*.066
    s.box(x,1.15+h*.5,z,.468,h,.038,[gold,ivory,red,0x508d88,oak,coal][Math.floor(R()*6)],FLAT,'tf')
   }
   m.print('cover'+i%4,x,1.077,.522,.358,.345)
 }
 pot(m,2.86,-.69,1.54)
}
function couchRoom(m){
 const {s}=m
 m.pose(4.69,.93)
 rug(s,0,0,4.56,4.65,0x386057,0xffb45b)
 m.pose(6.47,.95,-PI*.5)
 couch(s,3.78,4,0xbc5635)
 m.pose(2.91,1.4,PI*.5)
 couch(s,1.65,2,0xb74238)
 m.pose(4.69,.93)
 s.turn(0,.053,0,.337,.279,.076,14,coal)
 s.turn(0,.129,0,.082,.081,.371,10,black)
 s.turn(0,.458,0,.639,.639,.081,19,oak,WOOD)
 s.turn(0,.539,0,.613,.611,.014,19,walnut)
 cup(s,.302,.552,.235);cup(s,-.247,.552,-.227)
 for(let i=0;i<3;i++){
   const y=.558+.022*i
   s.box(.042*i,y,.019*i,.298,.024,.293,i===1?ivory:gold)
 }
 m.decal('cover1',.084,.624,.038,.289,.283)
}
export function recorder(m,x,z,w){
 const {s}=m
 m.pose(x,z,PI)
 table(s,0,0,w,.93,.761,walnut)
 philco(m,0,.786,.122)
 for(let i of [-1,1]){
   speaker(s,i*.938,.763,.038,.626,.411,teal)
   const a=w*.41*i
   s.box(a,.911,.055,.65,.254,.578,oak,WOOD)
   for(let j=-3;j<4;j++)s.box(a+j*.07,1.093,.031,.054,.092,.279,j%2?red:coal)
   s.box(a,.952,.349,.441,.119,.026,black)
   s.panel(a,.949,.365,.377,.055,ivory)
 }
 s.box(0,.423,.291,2.14,.518,.095,black)
 m.print('record',0,.423,.346,2.06,.479)
}
export function booth(m){
 m.pose(...desk)
 rug(m.s,0,-.365,5.85,4.366,0x802d34,0xe8aa63)
 deck(m)
 backPanel(m)
 jackfield(m)
 stacks(m)
 couchRoom(m)
 recorder(m,5.04,4.88,4.46)
 m.pose()
 pot(m,-7.44,4.07,1.61)
}
