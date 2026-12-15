// Single skinned cat. The tail is a chain of overlapping tapered sections
// rooted at the hips. The eyelids compress independently from the cheeks.
import * as T from '../vendor/three.module.js'
import {Sculpt,skin,tint,blend,clamp,mix} from '../actors/sculpt.js'
const {cos,sin,atan2,abs,PI,max,min,exp}=Math
const whisker=0xf7e9cb,coral=0xda8d85,ink=0x2a2123
const variants={
 custard:[0xe68229,0x9f4724,0xffecba,0x6d9846,0x257175],
 duff:[0x434449,0x242531,0xf6ead2,0x90aa55,0x8e2932],
 carbon:[0x262b34,0x151e27,0x372d30,0xe7b03f,0xf3b445],
 mitten:[0xd4cbc1,0x655a53,0xffebc6,0x5394a2,0x8a2b43],
 seven:[0x8d7663,0x503529,0xdeb993,0xc78b43,0xd57326]
}
function fur(id){
 const [c,d,E,iris,band]=variants[id]
 const a=new Sculpt()
 const O=(x,y,z,w,h,l,col,n=10)=>a.oval(x,y,z,w,h,l,col,n,6)
 const R=(p,q,r,col,t=r)=>a.rod(p,q,r,col,6,t)
 const P=(points,r,col)=>a.pipe(points,r,col,5)
 a.joint(0)
 O(0,.007,-.046,.18,.135,.263,c,13)
 O(0,.043,.074,.141,.143,.129,c,12)
 for(const k of [-1,1]){
   O(.108*k,-.01,-.11,.093,.108,.143,c)
   for(let i=0;i<3;i++){
     const z=-.196+i*.066
     P([[.096*k,.096,z],[k*.158,.065,z+.021],[k*.186,.031,z+.026,.002]],.012,d)
   }
   O(.101*k,-.083,-.176,.061,.048,.081,E,8)
   O(.126*k,.041,.084,.044,.096,.057,c)
 }
 O(0,.044,.154,.108,.128,.076,E)
 // Ringing brass tag and the short band above a pale bib.
 a.section(0,.128,.1,band,[[-.019,.143,.126],[.017,.141,.123]],15)
 O(0,.091,.23,.023,.026,.009,0xf6b443)
 O(0,.102,.236,.007,.006,.006,whisker,7)
 a.joint(1)
 O(0,.014,0,.156,.129,.121,c,17)
 O(0,-.017,.026,.162,.099,.112,c,15)
 O(0,-.059,.067,.103,.057,.078,E,12)
 for(const k of [-1,1]){
   O(.041*k,-.042,.114,.061,.041,.045,E,10)
   for(let j=0;j<3;j++){
     O(k*(.049+j*.011),-.048+.008*j,.157-.003*j,.002,.002,.003,ink,5)
     const y=-.049+.011*j
     R([k*.062,y,.151],[k*.211,y-.022+j*.016,.137],.00135,whisker,.00045)
   }
   P([[k*.134,.049,.027],[k*.151,.047,.056],[k*.108,.026,.087,.002]],.009,d)
   P([[k*.149,.009,.026],[k*.163,.002,.044],[k*.129,-.009,.089,.003]],.009,d)
   P([[k*.029,.139,.017],[k*.029,.118,.074],[k*.022,.073,.112,.001]],.012,d)
   R([k*.021,-.067,.149],[k*.034,-.059,.153],.0025,ink)
   R([0,-.058,.158],[k*.021,-.067,.149],.0025,ink)
 }
 O(0,-.025,.157,.018,.012,.009,coral,9)
 R([0,-.028,.157],[0,-.056,.157],.002,ink)
 P([[0,.141,.025],[0,.127,.069],[0,.084,.113,.002]],.009,d)
 a.joint(2)
 for(const k of [-1,1]){
   O(k*.063,0,0,.031,.034,.013,ink,11)
   O(k*.063,0,.006,.027,.027,.014,iris,11)
   O(k*.063,.003,.014,.017,.022,.011,0x17121a,10)
   O(k*.063-.009,.013,.024,.006,.007,.003,0xfff7e9,7)
 }
 for(const k of [-1,1]){
   a.joint(k<0?3:4)
   a.section(0,0,0,c,[[-.026,.069,.041],[.042,.056,.042,.001,.018*k],[.101,.033,.021,-.009,.044*k],[.132,.007,.006,-.011,.062*k],[.138,0,0,-.008,.063*k]],10)
   a.section(0,.009,.021,id==='carbon'?0x823a43:coral,[[.003,.041,.023,0,.013*k],[.051,.027,.022,.004,.028*k],[.096,.004,.004,-.01,.051*k],[.101,0]],8)
   a.joint(k<0?5:6)
   P([[0,.031,.026,.047],[0,-.053,.081],[k*.006,-.101,.149,.043]],.041,c)
   O(k*.008,-.094,.171,.05,.043,.067,E,10)
   for(let j=-1;j<=1;j++)O(k*.008+j*.021,-.082,.209,.014,.018,.022,E,6)
   O(k*.007,-.126,.186,.023,.009,.021,coral,7)
 }
 for(let j=0;j<6;j++){
   a.joint(7+j)
   const col=j===5?E:j%2?d:c
   R([0,0,0],[0,0,.094],.036,col,.034)
   O(0,0,.089,.035,.035,.037,col,8)
 }
 return a.finish()
}
const loc=(v,b,x,y,z)=>v.set(x,y,z).applyQuaternion(b.quaternion).add(b.position)
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const scratch=new T.Vector3()
export function tabby(id){
 const puppet=skin(fur(id),13)
 puppet.setLamp(true)
 puppet.mesh.castShadow=false
 puppet.root.name='House cat • '+id
 const b=puppet.bones
 const [body,head,eyes]=b
 const pose=(spot,p,t,d,pet,sleep,fear)=>{
   const {x,z,yaw}=spot.slot.target
   const y=spot.slot.target.y-.333
   const drift=t+spot.phase
   const swat=spot.swat?pet:0
   const quiet=1-sleep
   const blink=smooth(abs((drift*.289)%1-.5)*29)
   const breath=.0047*sin(drift*2.68)
   puppet.root.position.set(x,y,z)
   puppet.root.rotation.y=-yaw
   const look=(p.z-z)*cos(yaw)-(p.x-x)*sin(yaw)
   const side=(p.x-x)*cos(yaw)+(p.z-z)*sin(yaw)
   const face=abs(atan2(side,look))<2.021?clamp(atan2(side,look),-.712,.712):.408*sin(drift*.713)
   body.position.set(0,.15+breath-.031*sleep-.022*fear,-.018-.077*fear-.028*sleep)
   body.rotation.set(.025-.092*quiet,.021*sin(drift*1.447),.01)
   body.scale.y=1+.021*sin(drift*2.683)
   head.position.set(-.073*sleep+.017*sin(drift*1.291),.328+1.67*breath-.172*sleep-.071*fear+.061*pet,.138+.051*sleep-.062*fear+.039*pet)
   head.rotation.set(.541*sleep-.208*quiet+.027*sin(drift*4.71)-.229*pet,
     .616*sleep+quiet*(d<3.16?face:.258*sin(drift*1.081)),
     .272*sleep+.127*pet*sin(drift*12.47)+.047*cos(drift*2.081),'YXZ')
   loc(eyes.position,head,0,.011,.127)
   eyes.quaternion.copy(head.quaternion)
   eyes.scale.y=.071+.929*blink*(1-.999*sleep)*(1-.968*pet)
   for(let j=0;j<2;j++){
     const k=j===0?-1:1,ear=b[j+3],paw=b[j+5]
     loc(ear.position,head,.083*k,.091,.005)
     ear.quaternion.copy(head.quaternion)
     const twitch=max(0,sin(drift*1.61+.55*j))**32
     ear.rotateZ(-k*(.125+fear*.703+.313*twitch))
     ear.rotateX(.137*twitch)
     const y=j===0?0:swat
     paw.position.set(.09*k,.132+breath+.086*y,.051-.044*sleep+.049*y)
     paw.rotation.set(-.729*y-.023*sin(drift*2.49+j),.33*k*sleep,.07*k-.209*y)
   }
   let tail=body
   const sway=sin(drift*(1.393+pet*1.933))
   for(let j=0;j<6;j++){
     const q=b[7+j]
     if(!j)q.position.set(.049,.098,-.204)
     else loc(q.position,tail,0,0,.085)
     q.rotation.set(.056-.176*sin(j*.884+drift*1.338)*quiet-.171*swat,1.919-j*.653+.147*sway+.2*fear,0,'YXZ')
     if(q.position.y<.047)q.position.y=.047
     tail=q
   }
 }
 return {...puppet,pose}
}
