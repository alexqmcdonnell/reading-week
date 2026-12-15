// Lepus americanus · the small black tips stay when the rest of the
// ears go white. Different hares finish their winter moult weeks apart.
import {Sculpt,PI,sin,cos,abs,max,clamp,smooth,mix,blink,joint,sides,
    eye,ink,linen,cream,sweep,blend} from './parts.js'

export function hare(moult){
 const t=moult/3,m=new Sculpt()
 const brown=blend(0xaf673c,0xece5db,t),gold=blend(0xe69d55,0xfff9eb,t),
   cool=blend(0x83503f,0xc1c2c8,t),light=blend(0xfed5a1,0xfff9ef,t)
 const dark=0x302130,ear=blend(0xce764b,0xd6948e,t)
 // The forequarters lean back and the front legs hang close to the
 // breast when the animal rises to listen. Feet stay in the hollow.
 m.joint(0)
 m.oval(0,.01,.064,.094,.101,.136,brown,10)
 m.oval(0,-.049,.042,.067,.054,.102,light,9)
 for(const s of sides){
   m.rod([s*.051,.051,.055],[s*.061,.067,.13],.012,cool,5,.001)
   m.rod([s*.034,.083,.003],[s*.049,.089,.065],.011,gold,5,.002)
 }
 m.joint(1)
 sweep(m,brown,[[-.165,.018,.011,.074],[-.134,.064,.059,.036],
   [-.071,.072,.086,.016,gold],[-.01,.079,.083],[.077,.059,.051]],10)
 m.oval(0,-.03,-.083,.057,.059,.088,light,8)
 m.joint(2)
 sweep(m,brown,[[-.118,.007,.012,-.027],[-.086,.035,.038,-.02,light],
    [-.034,.061,.063,-.002,gold],[.012,.066,.073],[.063,.042,.054],[.085,.01,.03]],11)
 m.oval(0,-.047,-.073,.033,.018,.031,cream,8)
 for(const s of sides){
   m.oval(s*.02,-.03,-.082,.023,.022,.032,light,8)
   m.rod([s*.052,.029,-.052],[s*.049,.043,.01],.009,light,6,.012)
   m.rod([s*.049,.033,-.057],[s*.055,.047,-.012],.007,cool,5,.006)
   m.joint(s<0?3:4)
   m.section(0,0,0,brown,[[0,.013,.013],[.046,.022,.018],[.103,.031,.02,.008],
      [.133,.027,.016,.011,0,1,gold],[.147,.022,.012,.014,0,1,dark],
      [.164,.012,.009,.013,0,1,dark],[.169,0,0,.013,0,1,dark]],8)
   m.section(0,0,0,ear,[[.015,.009,.005,-.011],[.067,.014,.007,-.011],
      [.112,.023,.008,-.005],[.147,.011,.006,.004],[.156,0,0,.004]],7)
   m.joint(2)
 }
 m.joint(5)
 m.oval(0,0,0,.014,.009,.009,0x60363d,7,4)
 m.joint(6)
 for(const s of sides){
   m.rod([s*.031,-.029,-.101],[s*.079,-.017,-.147],.0016,cool,4,.0007)
   m.rod([s*.032,-.036,-.098],[s*.093,-.043,-.131],.0016,cool,4,.0007)
 }
 m.joint(7)
 eye(m,.056,.011,-.037,.0189,0x502c27)
 m.joint(8)
 m.oval(0,0,0,.039,.044,.048,cream,8)
 for(const s of sides){
   m.joint(s<0?9:10)
   m.oval(0,0,-.007,.045,.089,.072,brown,9)
   m.oval(s*.014,-.034,-.007,.027,.056,.068,gold,8)
   m.joint(s<0?11:12)
   m.oval(0,0,-.036,.033,.024,.086,light,8)
   m.oval(0,.013,-.004,.026,.018,.052,cool,7)
   m.joint(s<0?13:14)
   m.section(0,0,0,gold,[[-.127,.006,.004],[ -.115,.018,.02],[ -.057,.024,.023],
      [ -.013,.025,.026],[.02,.011,.013]],7)
   m.oval(0,-.109,-.012,.023,.019,.042,light,7)
 }
 return m.finish()
}
export const hareParents={1:0,2:1,3:2,4:2,5:2,6:2,7:2,8:0,9:0,10:0,11:0,12:0,13:1,14:1}
export function poseHare(g,n,b){
 const t=g.time+n.phase,k=n.stride%1
 const paw=n.state==='move'?n.step:0,watch=n.alert*(1-paw)
 const hop=n.state==='move'?clamp(k/(n.escaping?.864:.642)):.5
 const spring=sin(2*PI*hop)
 const stretch=watch*(n.rang>1?1:smooth(.75,.89,sin(t*.61)))*(1-n.graze)*(1-(n.running||0))
 const sniff=sin(t*27)+.35*sin(t*11)
 const up=.131+.003*cos(t*4)+.018*paw
 joint(b[0],0,up,0,n.grade+.252*spring,0,.024*sin(t*1.88))
 const lift=.17+.24*watch+.71*stretch-.59*n.graze-.11*paw
 joint(b[1],0,.004,-.016,lift,.31*n.look)
 joint(b[2],0,.068,-.118,-lift*.73-.086-.397*n.graze+.043*sin(t*3)+n.nod-.172*spring,
   .69*n.look,.071*sin(t*1.97+.46)+.104*(n.rang>1.4?watch:0))
 const backward=smooth(.03,.96,paw)
 for(const s of sides){
   const catchSound=.242*smooth(.71,1,cos(t*4.61+s))
   joint(b[s<0?3:4],s*.026,.048,.016,-.686+.593*watch-.38*n.graze-.78*backward+catchSound,
     .48*s+sin(t*1.111+s)*.371,-s*(.12+.263*watch+.073*sin(t*2.66+s)))
   const thigh=-.278-spring*.784-.612*paw
   joint(b[s<0?9:10],s*.064,-.019,.086,thigh,0,s*.141)
   // Those long trailing snowshoes pass the front paws in the air.
   const bend=smooth(0,.4,paw)
   joint(b[s<0?11:12],s*.069,mix(-up+.023,-.019-.076*cos(thigh),bend),
      mix(.074,.086-.081*sin(thigh),bend),-spring*1.11-paw*1.738)
   const fore=b[s<0?13:14]
   joint(fore,s*.044,-.002,-.087,-.67*lift+.77*paw-.31*spring+1.11*stretch)
   fore.scale.y=clamp((up+.004+.087*sin(lift))/.128, .618,1.5)-.333*stretch
 }
 joint(b[5],0,-.022+.003*sniff,-.111-.003*cos(t*20.6))
 joint(b[6],0,0,0,.011*sniff)
 b[7].scale.y=blink(t,.521)
 joint(b[8],0,.017+.012*paw+.01*smooth(.892,1,sin(t*6.54)),.187)
}
