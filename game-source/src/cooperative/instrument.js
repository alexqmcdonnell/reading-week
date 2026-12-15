import {counter} from './counter.js'
import * as T from '../vendor/three.module.js'
import {setup} from '../food/cart.js'
import {clamp,smooth,mix} from '../shore.js'
import {basket,cabinet,ticket,placard,brass,copper,pine,ink,oatmeal,red,cream,walnut,canvas} from './crafts.js'
import {span,tilt} from './load.js'
const {max,min,sin,cos,exp,PI,abs}=Math
const TAU=2*PI, axle=1.075
const arm=(n,i)=>span(n,i)*(n===6?.33:.454)
// The lightest load should already tip the beam enough to read on a
// phone. The stops at both ends stay where they are.
export const roll=moment=>-.151*Math.tanh(moment*.394)
function beam(kit,n){
 const group=new T.Group()
 kit.top.add(group)
 group.position.set(0,axle,0)
 kit.make(a=>{
   a.block(0,0,0,2.309,.102,.282,walnut,.016)
   a.block(0,0,0,2.291,.072,.293,brass,.006)
   a.block(0,0,0,2.297,.057,.298,ink,.006)
   for(let i=0;i<n;i++){
     const x=arm(n,i)
     a.block(x,.062,0,.295,.033,.268,copper,.009)
     a.block(x,.076,0,.293,.008,.262,pine,.002)
     const r=abs(span(n,i))
     for(let k=0;k<r;k++){
       const u=x+(k-(r-1)*.5)*.042
       a.rod([u,0,.146],[u,0,.158],.013,cream,9,.012,true)
     }
   }
   for(const s of [-1,1]){
     a.block(s*1.118,0,0,.043,.121,.323,brass,.013)
     a.oval(s*1.168,.003,0,.042,.039,.042,copper,9)
   }
 },group)
 return group
}
function gauge(kit){
 // The pointer magnifies the beam angle. The bell clapper will line
 // up with the brass hammer when both sides pull with equal force.
 const y=1.055,z=.334
 kit.make(a=>{
   a.rod([0,y,.293],[0,y,z],.153,copper,32,.154,true)
   a.rod([0,y,z],[0,y,z+.011],.152,brass,34,.148,true)
 })
 const {item,ctx:c,tex}=kit.face(512,512,true)
 item.position.set(0,y,z+.015)
 item.scale.setScalar(.143)
 item.rotation.x=PI/2
 c.fillStyle='#12362b';c.fillRect(0,0,512,512)
 c.translate(256,256)
 c.fillStyle='#fce9bd'
 c.beginPath();c.arc(0,0,234,0,TAU);c.fill()
 for(let i=-10;i<=10;i++){
   c.save();c.rotate(i*.128)
   c.strokeStyle=i%5?'#733c2b':'#092a25';c.lineWidth=i%5?5:10
   c.beginPath();c.moveTo(0,-221);c.lineTo(0,i%5?-191:-163);c.stroke()
   c.restore()
 }
 c.beginPath();c.arc(0,0,158,PI*1.46,PI*1.54);c.lineTo(0,-31);c.fillStyle='#1c5b45';c.fill()
 c.font='54px Graduate,serif';c.textAlign='center';c.fillText('1891',0,146,264)
 c.fillStyle='#894023'
 for(const x of [-1,1]){c.beginPath();c.arc(x*172,49,14,0,TAU);c.fill()}
 tex.needsUpdate=true
 return kit.make(a=>{
   a.rod([0,-.025,0],[0,.116,0],.012,red,9,.003,true)
   a.rod([0,0,-.004],[0,0,.016],.016,brass,13,.013,true)
 })
}
function cursor(kit,c){
 return kit.make(a=>{
   for(const u of [-1,1]){
     for(const v of [-1,1]){
       const x=u*.145,y=.094+v*.1,z=.121
       a.rod([x,y,z],[x-u*.073,y,z],.015,c,8,.015,true)
       a.rod([x,y,z],[x,y-v*.054,z],.015,c,8,.015,true)
       a.oval(x,y,z,.017,.017,.017,c,7)
     }
   }
 })
}
function cradle(kit,key,n){
 const q=new T.Group();kit.top.add(q)
 kit.make(a=>basket(a,key,n),q)
 ticket(kit,q,n)
 const bail=kit.make(a=>{
   a.pipe([[-.134,0,0],[-.134,.146,0],[-.084,.211,0],[0,.219,0],[.084,.211,0],[.134,.146,0],[.134,0,0]],.008,brass,6)
   a.rod([-.048,.217,0],[.048,.217,0],.016,walnut,10,.016,true)
 },q)
 bail.position.y=.131;bail.rotation.x=-1.617
 return {q,bail,n}
}
export function instrument(g,desk){
 const {station:s}=desk
 const base=new T.Group(),kit=setup(base)
 const b=g.world.byId.get(s.building)
 base.name='The Fair Share • '+b.name
 base.position.set(s.target.x,b.y,s.target.z)
 base.rotation.y=-s.yaw
 g.scene.add(base)
 const primer=cabinet(kit,s.building==='market')
 const reduce=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 let lastChoice=-2,choiceAge=0
 const deskArt=counter(kit,desk,desk.fair)
 const pointer=gauge(kit)
 const focus=cursor(kit,0xffdd52),guide=cursor(kit,0x1ae786)
 pointer.position.set(0,1.055,.357)
 let loadKit,weights,frames,plank,n,angle=0,omega=0,swap=null,mini=null
 function reload(){
   const group=new T.Group()
   base.add(group)
   if(loadKit)loadKit.dispose()
   loadKit=setup(group)
   weights=desk.board.cargo
   frames=weights.map(v=>cradle(loadKit,desk.key,v))
   n=frames.length;plank=beam(loadKit,n)
   angle=roll(tilt(weights));omega=0
   swap=null
 }
 function exchange(i,j){
   const from=frames[i],to=frames[j]
   frames[i]=to;frames[j]=from
   swap={from,to,age:0}
   for(const k of [from,to]){k.sx=k.q.position.x;k.sy=k.q.position.y}
 }
 function update(dt,t,q=null){
   if(weights!==desk.board.cargo)reload()
   deskArt(t)
   const selected=q?.selected??-1,drag=q?.drag
   const age=q?.cheer||0,help=q?.assist
   // Only while learning. After one exchange the next load can speak
   // for itself. A lift invites any different weight, never a solution.
   const first=!!q?.board&&q.board.round===0&&!q.board.moves&&!q.board.asked&&!q.done
   primer(first,dt,reduce)
   if(!first||selected!==lastChoice){choiceAge=0;lastChoice=selected}
   const demonstrate=first&&!reduce&&!drag&&!swap&&(selected<0?q.cursor===0:q.cursor===selected)
   if(demonstrate)choiceAge+=min(dt,.05)
   // Fold the load down onto the yoke. This same woven carrier is in
   // the rooftop shot, lit by the sky instead of the desk lamp.
   if(age>.68&&age<1.571&&q.flight?.parcel){
     if(!mini){mini=q.flight.parcel.clone();base.add(mini)}
     const u=smooth(.86,1.571,age)
     mini.position.set(-.64*smooth(.642,1.137,age),1.144+.479*u,.161+.241*u)
     mini.rotation.set(.033,sin(3*age)*.47,.111*sin(9*age))
     mini.scale.setScalar(smooth(.68,1.143,age)*.306)
     mini.visible=true
   }else if(mini){mini.removeFromParent();mini=null}
   const torque=tilt(weights,selected)
   const target=roll(torque)
   const h=min(.043,dt)
   omega=(omega+(target-angle)*174*h)*exp(-h*12.1)
   angle=clamp(angle+h*omega,-.164,.164)
   plank.rotation.z=angle
   pointer.rotation.z=angle*7.67
   focus.visible=guide.visible=false
   let u=1
   if(swap){
     swap.age+=h
     u=clamp(swap.age/.384)
     if(u>=1)swap=null
   }
   for(let i=0;i<n;i++){
     const k=frames[i],radius=arm(n,i),slot=radius*cos(angle)-.082*sin(angle)
     const y0=axle+radius*sin(angle)+.082*cos(angle)
     const raised=i===selected,aim=!!help&&(i===help.pick||i===help.drop)
     const pulse=.5+.5*sin(t*9.13)
     const going=age?.048+.016*i:0
     const bounce=age>.08?sin(PI*clamp((age-.08-i*.049)/.42)):0
     if(q&&i===q.cursor&&!age){
       focus.visible=true;focus.position.set(slot,y0,.027)
       focus.rotation.z=angle
       focus.scale.setScalar(1+.077*pulse)
     }
     if(aim){
       const dest=i===help.drop?guide:focus
       dest.visible=true
       dest.position.set(slot,y0,.028)
       dest.rotation.z=angle
       dest.scale.setScalar(1+.1*(i===help.drop?pulse:1-pulse))
     }
     let nudge=0
     if(demonstrate&&choiceAge<7.83){
       const next=selected<0?i===0:k.n!==frames[selected].n
       if(next){
         const start=selected<0?1.208:.539+i*.163
         const pass=choiceAge-(choiceAge>=4.256?4.256:0)-start
         if(pass>0&&pass<.858)nudge=sin(PI*pass/.858)**2
       }
     }
     if(nudge&&i===q.cursor)focus.position.y+=.089*nudge
     const lift=raised?(q.passive?.059:.19):.089*nudge
     let x=slot,y=y0+lift+.091*bounce+(aim?.018*(i===help.drop?pulse:1-pulse):0)
     let z=raised?(q.passive?-.27:.19):0
     if(raised&&drag?.held){
       x=drag.x
       y=max(y,clamp(drag.y-.042,1.32,1.575))
     }
     let flight=false
     if(swap&&(k===swap.from||k===swap.to)){
       flight=true
       const e=smooth(0,1,u),high=k===swap.from
       x=mix(k.sx,x,e)
       y=mix(k.sy,y,e)+sin(u*PI)*(high?.346:.103)
       z=sin(u*PI)*(high?.21:-.116)
     }
     const show=age&&q?.sending?1-smooth(.566+going,1.133+going,age):1
     if(show<1){y+=(1-show)*.468;x*=show;z+=.114*(1-show)}
     k.q.scale.setScalar(show)
     const v=flight?1:1-exp(-h*(raised?34:38))
     if(!k.primed){k.q.position.set(x,y,z);k.primed=true}
     else k.q.position.set(mix(k.q.position.x,x,v),mix(k.q.position.y,y,v),mix(k.q.position.z,z,v))
     if(raised&&(aim||i===q.cursor&&!drag?.held)){
       focus.position.copy(k.q.position)
       focus.position.z+=.047
     }
     k.q.rotation.z=angle*(flight?0:1)+(raised?.071*sin(t*5):0)-omega*.026
     k.bail.rotation.x=mix(k.bail.rotation.x,raised||flight||age?.01:-1.635+1.473*nudge,1-exp(-h*19))
   }
 }
 function index(x){
   let best=10,slot=0
   for(let i=0;i<n;i++){
     const d=abs(arm(n,i)-x)
     if(d<best){best=d;slot=i}
   }
   return slot
 }
 return {base,update,index,exchange,get angle(){return angle},get frames(){return frames}}
}
