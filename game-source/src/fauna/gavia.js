// Gavia immer · black and white checks on folded wings, malachite
// neck and a red eye. The feet are set well behind the centre of mass.
import {Sculpt,PI,TAU,sin,cos,abs,max,clamp,smooth,mix,blink,joint,
    sides,eye,ink,linen,cream,sweep,blend,mark} from './parts.js'
const black=0x141927,back=0x1c2434,brown=0x54352b,down=0x6a4138,
  green=0x104444,blue=0x214957,grey=0xadbfca,pearl=0xfff7df
function clutch(m){
 m.joint(12)
 m.oval(0,.027,.029,.067,.059,.089,brown,9)
 m.oval(0,.015,0,.056,.049,.084,0x98654a,9)
 for(const s of sides)m.oval(s*.044,.036,.026,.031,.036,.068,down,8)
 m.joint(13)
 m.oval(0,0,0,.059,.064,.061,brown,9)
 m.oval(0,-.021,-.017,.051,.032,.047,down,9)
 m.oval(0,.039,.019,.043,.028,.041,down,9)
 m.rod([0,-.009,-.038],[0,-.012,-.109],.017,black,7,.001)
 m.joint(14);eye(m,.047,.006,-.034,.014,black)
}
function minnow(m){
 m.joint(15)
 m.at(0,0,0,[0,-PI*.5,-.36],()=>{
   sweep(m,grey,[[-.077,.006,.008],[-.059,.013,.021],
     [-.031,.016,.024,0,0xe5d892],[.013,.012,.018,0,0xb5dfda],[.064,.004,.008,.005,blue]],7)
   for(const s of sides)m.oval(s*.013,.006,-.051,.004,.006,.006,ink,6,4)
   m.rod([0,.012,-.02],[0,.029,.009],.006,blue,5,.001)
   for(const s of sides)m.rod([0,.004,.059],[0,.004+.027*s,.103],.011,grey,6,.002)
 })
}
function mantle(m){
 m.oval(0,-.039,-.013,.149,.157,.358,pearl,15)
 m.oval(0,.008,.022,.161,.171,.369,back,20,14)
 m.oval(0,-.004,.292,.091,.056,.156,black,9)
 const arc=(s,t,a,depth=.008)=>[
   s*(.161+depth)*sin(a)*cos(t),(.171+depth)*cos(a)*cos(t)+.008,.022+(.369+depth)*sin(t)
 ]
 for(const s of sides){
   for(let i=0;i<9;i++){
     const t=-.934+i*.242
     for(let j=0;j<6;j++){
       if(i<2&&j<3-i)continue
       const a=(j+.63)*.223+.032*sin(3*i)
       const edge=.928-.19*abs(t)-.049*abs(j-2)
       const u=.092*edge,v=.089*edge
       const q=[arc(s,t-u,a-v),arc(s,t+u,a-v),arc(s,t+u,a+v),arc(s,t-u,a+v)]
       if(s<0)q.reverse()
       mark(m,q,j>3?pearl:cream)
     }
   }
   // Fine, tidier lines of spots just where the wing meets the water.
   for(let i=0;i<12;i++){
      const a=i*.162-.924
      const q=[arc(s,a-.059,1.46),arc(s,a+.059,1.46),arc(s,a+.059,1.387),arc(s,a-.059,1.387)]
      if(s>0)q.reverse()
      mark(m,q,pearl)
   }
 }
}
function gorget(m){
 m.section(0,0,0,black,[[-.098,.13,.141],[.015,.132,.131],
   [.094,.11,.096,.006,0,1,0x192c3a],[.159,.082,.073,.002,0,1,green],
   [.231,.071,.065,0,0,1,0x11313b],[.301,.073,.068],[.354,.051,.05]],13)
 m.oval(0,.022,-.048,.106,.112,.104,cream,11)
 for(const s of sides){
   // Six sharp rays in each cheek patch, with a smaller one higher up.
   for(let i=0;i<9;i++){
     const a=-.835+i*.181,f=cos(a)
     m.rod([.088*s*f,.151+.012*sin(a),sin(a)*.073],
       [.075*s*cos(a-.139),.193+.025*cos(a),sin(a-.139)*.071],
       .0059,pearl,5,.0037)
   }
   for(let k=0;k<4;k++){
     const a=k*.174
     m.rod([s*.073*sin(a+.117),.226+.019*a,-.064*cos(a+.117)],
       [s*.073*sin(a),.233+.018*a,-.071*cos(a)],.006,pearl,5,.004)
   }
 }
}
function head(m){
 m.joint(2)
 m.oval(0,0,0,.087,.093,.124,black,14,9,2.14)
 m.oval(0,.019,-.016,.082,.088,.084,back,10)
 sweep(m,ink,[[-.267,0,0,.013],[-.156,.018,.02,.01],
    [-.092,.033,.031,.003],[-.061,.052,.033]],9)
 m.rod([0,.03,-.087],[0,.017,-.248],.004,0x799098,5,.002)
 m.joint(3)
 sweep(m,0x2a3041,[[-.176,.001,.001,.027],[-.063,.019,.012,.006],
   [.034,.033,.018]],8)
 m.joint(4)
 for(const s of sides){
   m.oval(s*.063,.019,-.069,.013,.022,.023,0x912523,9)
   m.oval(s*.071,.016,-.071,.011,.018,.019,0xe14025,8)
   m.oval(s*.075,.015,-.077,.011,.012,.011,ink,8)
   m.oval(s*.084,.021,-.081,.003,.004,.004,cream,6,4)
 }
}
function paddle(m,s){
  m.joint(s<0?5:6)
  m.rod([0,0,.003],[0,-.067,.113],.022,back,6,.016)
  m.joint(s<0?7:8)
  m.rod([0,0,0],[0,-.049,.102],.019,blue,6,.013)
  m.joint(s<0?9:10)
  const web=[[-.046,0,.093],[.007,0,.118],[.051,0,.089]]
  mark(m,[[0,0,0],...web],blue)
  for(const p of web)m.rod([0,0,0],p,.006,black,5,.003)
}
export function loon(){
 const m=new Sculpt()
 m.joint(0);mantle(m)
 m.joint(1);gorget(m)
 head(m)
 for(const s of sides)paddle(m,s)
 clutch(m);minnow(m)
 m.joint(11);m.oval(0,0,0,.052,.011,.014,0x9adec8,7)
 return m.finish()
}
export const loonParents={1:0,2:1,3:2,4:2,5:0,6:0,7:5,8:6,9:7,10:8,11:13,12:0,13:12,14:13,15:2}
export function poseLoon(g,n,b){
 const t=g.time+n.phase,idle=t*.93,rise=n.call||0,sub=n.under||0,turn=n.turn||0,feed=n.feed||0,preen=n.preen||0
 const wet=1-sub
 const sway=.042*cos(t*1.53)*wet+.049*n.step*sin(t*4.07)+.12*turn
 const tilt=n.grade+.021*sin(idle*2.6)*wet+.082*rise
 joint(b[0],0,.043*rise-.011,0,tilt,0,sway)
 const reach=-.241-.049*sin(t*2.32)+.088*rise-.931*sub-.379*feed-.29*preen
 const neck=n.look*.35+1.346*preen
 joint(b[1],0,.015,-.232,reach,neck,-sway*.73)
 const yaw=n.look*.65+1.574*preen
 joint(b[2],0,.313,-.016,-reach-.274+.268*rise-.956*sub-.239*feed-.346*preen+n.nod,yaw)
 joint(b[3],0,-.014,-.092,-.017-.437*rise-.139*feed)
 b[4].scale.y=blink(t,n.phase)
 for(const s of sides){
    const beat=n.stride+s*.5*PI
    const w=.581*n.step
    joint(b[s<0?5:6],s*.075,-.061,.192,-.124+w*sin(beat),s*.136)
    joint(b[s<0?7:8],0,-.067,.113,.121+1.379*w*cos(beat),s*.193)
    joint(b[s<0?9:10],0,-.049,.102,.139-.283*w*cos(beat),.24*s*n.step,1.01*sin(beat)*n.step)
 }
 const chick=n.chick||0,beg=n.beg||0
 joint(b[12],.013,.163,.011,-.022+.049*sin(t*2)-.074*rise,.23*sin(idle*.89)-.739*beg)
 b[12].scale.setScalar(max(.0001,chick))
 joint(b[13],0,.094,-.048,-.083+.329*beg+.123*sin(t*2.29),.47*sin(t*.83)-.527*beg)
 b[14].scale.y=blink(t,n.phase+.941)
 joint(b[11],0,-.018,-.088)
 b[11].scale.setScalar(max(.0001,n.received||0))
 const fish=n.fish||0
 joint(b[15],0,-.023,-.189,-.13,0,.141*sin(t*15.77)+.066)
 b[15].scale.setScalar(max(.0001,fish))
}
