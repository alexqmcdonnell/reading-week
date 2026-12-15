import * as T from '../../vendor/three.module.js'
import {clamp,smooth} from '../../shore.js'
import {deck,radius} from './routes.js'
import {sleeves} from './sleeves.js'
import {sprinkles} from './sprinkles.js'
import {enamel} from './enamel.js'
import {venue,produce,inlay} from './woodshop.js'
const {PI,sin,cos,hypot,exp}=Math
const amber=0xf69c0d,cream=0xfff3c0,gold=0xffcf47,red=0x941629,brass=0xa85419,green=0x185447,oak=0x7f3319
const tau=2*PI
function bell(make,q){
 const metal=make(m=>{
   m.section(0,0,0,0xf9950d,[[-.053,.077],[-.044,.076],[-.029,.061],[.034,.05],[.051,.036],[.061,.016],[.061,0]],14)
   m.oval(0,-.056,0,.074,.009,.074,0x64311c,14)
   inlay(m,0,-.048,0,.076,.009,0xffe590)
   inlay(m,0,-.021,0,.062,.004,0xe5730f)
   inlay(m,0,.039,0,.044,.004,gold)
   m.oval(0,-.064,0,.021,.019,.021,gold,8)
   m.oval(-.029,.008,.044,.012,.022,.006,cream,8)
   m.rod([0,.051,0],[0,.089,0],.012,brass,7)
   m.oval(0,.089,0,.02,.017,.018,cream)
 })
 const seal=make(m=>{
   m.section(0,.005,0,green,[[0,.126],[.008,.124],[.01,0]],19)
   inlay(m,0,.017,0,.1,.005,0xfaf3c0)
   m.rod([-.055,.021,.008],[-.017,.021,.04],.015,cream,7)
   m.rod([-.017,.021,.04],[.058,.021,-.041],.015,cream,7)
 })
 seal.position.set(q.x,0,q.z)
 const wave=make(m=>inlay(m,0,.006,0,.127,.008,cream))
 wave.position.set(q.x,.001,q.z)
 return t=>{
   const age=t-q.when,f=q.hit?clamp(age/.408):0
   const flash=(sin(t*2.77+q.i*2)+1)*.5
   seal.visible=q.hit
   metal.visible=f<1
   metal.scale.setScalar((1-f)*(1+.167*sin(PI*f)))
   metal.position.set(q.x,.102+.009*flash+.174*sin(PI*f),q.z)
   metal.rotation.set(-1.272+f*6.28,0,.169*sin(t*5+q.z*8))
   wave.visible=!q.hit||f<.84
   wave.scale.setScalar(q.hit?1+f*.63:.93+.114*flash)
 }
}
function biscuit(make,b){
 const {star:q}=b.route
 const jewel=make(m=>{
   // A scalloped flower cookie. Echo the blossoms on our china
   // without using the star reserved for academic progress.
   m.oval(0,0,0,.071,.026,.071,0xb55c14,14)
   const jam=b.recipe==='cider'?0xb52336:b.recipe==='soup'?0xeb341b:0xcb521b
   for(let i=0;i<6;i++)m.at(0,0,0,[0,tau*i/6,0],()=>{
     m.oval(0,0,-.055,.041,.023,.041,0xe08824,8,6)
     m.oval(0,.012,-.053,.038,.016,.038,0xffcb68,8,5)
     m.oval(0,.027,-.055,.024,.008,.027,cream,7,5)
   })
   m.oval(0,.028,0,.043,.017,.043,cream,11)
   m.oval(0,.041,0,.034,.022,.034,jam,10)
   m.oval(-.011,.06,-.007,.012,.005,.008,0xffddd5,6)
 })
 return t=>{
   const u=b.bonus?smooth(0,.556,t-b.bonus):0
   jewel.visible=u<1
   jewel.rotation.set(.24,t*1.63,.14)
   jewel.position.set(q.x,.171+.029*sin(t*3.42)+.147*sin(PI*u),q.z)
   jewel.scale.setScalar(1-u)
 }
}
function kettle(make,b){
 const q=b.route.goal
 const summer=b.recipe==='soup'
 make(m=>{
   m.at(q.x,.002,q.z,null,()=>{
     m.section(0,0,0,0x52251d,[[0,.158],[.011,.154],[.037,.141],[.037,.121],[.004,.116]],27)
     inlay(m,0,.043,0,.133,.012,amber)
     m.oval(0,.016,0,.128,.01,.129,b.spec.liquid,24)
     for(const s of [-1,1])m.rod([s*.161,.045,-.06],[s*.161,.045,.06],.018,brass,9,.018,true)
     for(let j=0;j<7;j++){
       const x=.071*sin(j*2.14),z=.089*cos(j*1.79)
       m.oval(x,.027,z,.019,.008,.016,summer&&j%2?0x509336:b.spec.light,8)
     }
   })
 })
 const lid=make(m=>{
   m.section(0,0,0,b.spec.trim,[[0,0],[0,.148],[.018,.148],[.067,.079],[.067,0]],24)
   inlay(m,0,.014,0,.146,.005,gold)
   inlay(m,0,.069,0,.077,.005,0xffe390)
   m.oval(0,.083,0,.046,.027,.046,oak,12)
   m.oval(0,.101,0,.037,.016,.037,amber,11)
 })
 const wake=make(m=>inlay(m,0,0,0,.16,.012,cream))
 wake.position.set(q.x,.018,q.z)
 return t=>{
   const u=b.open?smooth(.037,.456,t-b.open):0
   lid.position.set(q.x,.05+.167*sin(u*PI),q.z+.065*u)
   lid.scale.setScalar(1-u)
   lid.visible=u<1
   const bump=t-(q.when??-2)
   lid.rotation.x=-u*2.11+.19*sin(bump*39)*exp(-bump*6.3)
   lid.position.y+=.043*sin(clamp(bump/.293)*PI)
   wake.visible=!!b.open
   wake.scale.setScalar(.892+.13*(1+sin(t*6)))
 }
}
function moving(make,b){
 const list=[]
 for(const f of b.route.obstacles)if(f.kind==='mill'){
   const sail=make(m=>{
     for(let i=0;i<4;i++)m.at(0,0,0,[0,0,i*PI/2],()=>{
       m.rod([0,0,0],[0,.129,0],.008,oak,5)
       m.block(.014,.088,-.004,.034,.096,.011,cream,.003)
       m.block(.019,.122,.002,.027,.016,.006,red)
     })
     m.oval(0,0,.009,.027,.028,.019,amber,9)
   })
   sail.position.set(f.x,.21,f.z+.127);sail.rotation.x=-.553
   list.push(t=>{sail.rotation.z=t*2.41+(b.piece.travel*.41)})
 }
 return t=>{for(const update of list)update(t)}
}
function rollingStock(make,b){
 const ball=make(m=>produce(m,b.recipe))
 const axis=new T.Vector3(),r=new T.Quaternion()
 const shadow=make(m=>{
    m.oval(0,0,0,.084,.004,.077,0x623127,17)
 })
 shadow.material=shadow.material.clone()
 shadow.material.opacity=.392;shadow.material.transparent=true;shadow.material.depthWrite=false
 const charge=make(m=>inlay(m,0,0,0,.104,.009,cream))
 const focus=make(m=>{
    inlay(m,0,.015,0,.119,.015,green)
    inlay(m,0,.019,0,.129,.006,cream)
    for(let i=0;i<8;i++)m.at(0,0,0,[0,i/8*tau,0],()=>{
      m.rod([.138,.018,0],[.162,.02,0],.009,gold,6,.002)
    })
 })
 const p=b.piece
 let x=p.x,z=p.z,settled=0
 function update(t){
   const d=hypot(p.x-x,p.z-z)
   if(d>1e-6){
     axis.set((p.z-z)/d,0,(x-p.x)/d)
     r.setFromAxisAngle(axis,d/radius)
     ball.quaternion.premultiply(r)
   }
   x=p.x;z=p.z
   const vanish=b.finish?smooth(.289,.48,t-b.finish):0
   const squash=b.charge*.22
   if(p.y>.018||hypot(p.vx,p.vz)>.075||b.charge)settled=t
   const still=t-settled>.613
   const arriving=b.motion?0:b.start?1-smooth(0,.157,t-b.start):1
   const lob=arriving*.163*sin(PI*clamp((t-.789)/.47))
   const entry=1+arriving*.17*sin(PI*smooth(.7,1.49,t))
   const s=(1-vanish)*entry
   ball.scale.set(s*(1+squash*.66),s*(1-squash),s*(1+squash*.66))
   ball.position.set(x,p.y+radius*entry+.006-.015*b.charge+lob,z)
   focus.visible=!b.finish&&(!b.start||still&&p.y<.018)
   focus.position.set(x,0,z)
   focus.rotation.y=t*.71
   focus.scale.setScalar(1+.082*sin(4.7*t))
   shadow.position.set(x+.016,.013,z+.019)
   shadow.scale.setScalar((1-vanish)*(1-.73*p.y))
   charge.position.set(x,.029,z)
   charge.visible=b.charge>0
   charge.scale.setScalar(1+b.charge*.43)
 }
 return {update,dispose(){shadow.material.dispose()}}
}
export function service(kit,b){
 const tray=new T.Group()
 kit.top.add(tray)
 tray.position.y=deck
 const make=fn=>kit.make(fn,tray)
 make(m=>venue(m,b))
 enamel(kit,tray,b)
 const parts=b.route.bells.map(q=>bell(make,q))
 parts.push(biscuit(make,b),kettle(make,b),moving(make,b),sleeves(kit,tray,b))
 const food=rollingStock(make,b),bits=sprinkles(kit,tray,b)
 function update(dt,time){
   const t=b.done?time:b.age
   tray.rotation.set(b.pitch,0,b.roll)
   tray.position.y=deck+b.heave
   for(const step of parts)step(t)
   food.update(t);bits(t)
 }
 update(0,0)
 return {update,dispose:food.dispose}
}
