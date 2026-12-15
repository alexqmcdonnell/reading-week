// A practice putt on each green. Yield to the visiting thrower, act as
// a marshal while the disc is live, then take up the practice again.
import * as T from '../vendor/three.module.js'
import {actor} from '../actors.js'
import {Sculpt} from '../actors/sculpt.js'
import {gap,smooth,clamp,wrap,heading,mix,relative,flight,flightAt} from './flight.js'
import {hands,mould} from './saucer.js'
import {signed,visitor} from './teammates.js'
const {exp,sin,min,abs,hypot,PI}=Math
const names=['Sam Boucher','Marta Cruz','Jules Lake']
const advice=[
 ['That sock reads the wind. It also eats mittens.','The press used to pay us in apples. We made bells.'],
 ['Bank a little. Let the pine keep its teeth.','We left that tree right where it grew.'],
 ['I take two throws. Three if the lake votes.','That last apple was cast from an old pie tin.']
]
function paddle(tint){
 // The club cut their judges’ paddles from the cider press stencils.
 const a=new Sculpt(),gold=0xfacc59,cream=0xffedb3
 a.rod([0,-.13,0],[0,.535,0],.025,0x613a1d,6)
 a.at(0,.506,0,[PI/2,0,0],()=>{
   a.section(0,0,0,tint,[[-.036,0],[-.036,.257],[-.015,.273],[.015,.273],[.036,.257],[.036,0]],17)
   for(const d of [-1,1]){
     a.at(0,.039*d,0,[0,0,PI/2],()=>a.ring(0,0,0,.229,.014,cream,19,4))
     for(const k of [-1,1])a.oval(.047*k,.039*d,.024,.107,.013,.133,cream,11)
     a.rod([0,.039*d,-.062],[-.019,.039*d,-.182],.013,gold,5)
     a.oval(.053,.039*d,-.136,.061,.014,.032,gold,7)
   }
 })
 return a.finish()
}
function station(g,row){
 const b=row.basket,w=g.world
 // The first green has a low cedar on the right. The third has a
 // fork in the path just beyond the chains. Stand off both sight lines.
 const choice=[[.711,4.98],[4.1,2.41],[3.71,1.123]][row.number-1]
 for(const [u,v] of [choice,[4.1,2.41],[3.78,3.013],[3.86,1.083],[-4.29,2.41]]){
   const pt=relative(b,row.yaw,u,v)
   pt.y=w.height(pt.x,pt.z)
   if(!w.clear(pt.x,pt.z,.649,pt.y)||w.indoor(pt.x,pt.z)||w.surface(pt.x,pt.z)==='dirt')continue
   const close=relative(b,heading(b,pt),0,.758)
   if(w.boom(close.x,b.y+.907,close.z,pt.x,pt.y+.907,pt.z,.347)<gap(pt,close)-.08)continue
   return pt
 }
}
export function orchardClub(g,course,park){
 const p=g.player,w=g.world
 const team=[]
 let loanee=null,material
 for(const row of course.rows||[]){
   const home=station(g,row)
   if(!home)continue
   const k=row.number-1,yaw=heading(home,row.basket)
   const n=visitor(g,row.id,names[k],[4,26,43][k],home,'Disc club',row.name)
   n.yaw=yaw;n.stride=0;row.marshal=n
   const goal=relative(row.basket,yaw,0,-.746)
   team.push({row,n,k,home,goal,yaw,t:k*.694,rest:0,count:0})
 }
 function equip(r){
   const rig=r.rig=actor(r.n.seed,false)
   rig.root.name='Disc club · '+r.n.name
   material??=new T.MeshLambertMaterial({vertexColors:true})
   r.paddle=new T.Mesh(paddle(r.row.tint),material)
   r.paddle.name='Cider Press · Apple paddle'
   rig.root.add(r.paddle)
   loanee??=mould()
   r.disc=new T.Mesh(loanee,material)
   r.disc.name='Disc club · Warm-up'
   g.scene.add(rig.root,r.disc)
 }
 function hand(r,spin=0){
   const {disc,n}=r,k=r.rig.appearance.scale
   const h=n.holdRight
   const q=relative(n,n.yaw,k*(h[0]-.083),-k*(h[2]-.082))
   disc.position.set(q.x,n.y+h[1]*k,q.z)
   disc.rotation.set(.081,-n.yaw+spin,h[5]||0,'YXZ')
 }
 function practice(r,dt){
   const {n,row,disc,home,goal,yaw}=r,b=row.basket
   const t=r.t+=dt
   disc.visible=true
   const go=smooth((t-3.8)/2.19),back=smooth((t-6.72)/2.64)
   const to=go-back
   const angle=yaw+PI*(smooth((t-6.511)/.59)-smooth((t-9.17)/.72))
   n.x=mix(home.x,goal.x,to);n.z=mix(home.z,goal.z,to)
   n.yaw+=wrap(angle-n.yaw)*(1-exp(-dt*11.47))
   n.y=w.height(n.x,n.z)
   const tilt=[0,.39,-.511][r.k]
   if(t<2.265){
     const u=.56*smooth((t-1.474)/.791)
     hands(n,u,.551,tilt);hand(r)
     return
   }
   const age=t-2.265
   if(!r.shot){
     const k=r.rig.appearance.scale
     const point=relative(home,yaw,k*.148,k*.613);point.y=n.y+1.157*k
     r.shot=flight(g,row,point,heading(point,b),gap(point,b),tilt,g.wind)
     r.tinkle=r.shot.events.find(a=>a.id==='chain')?.t
   }
   if(age<.512)hands(n,.56+.44*smooth(age/.512),.55,tilt)
   if(t<6.286){
     const q=flightAt(r.shot,age)
     disc.position.set(q.x,q.y,q.z)
     disc.rotation.set(q.pitch,-q.yaw+q.spin,q.bank,'YXZ')
     if(age>=r.tinkle){
       park.rattle(b,yaw,.337)
       if(gap(b,p)<18)g.sound('basketChains',b.x,b.z,.341)
       r.tinkle=Infinity
     }
     if(t>5.83){
       n.touchdown=.594*smooth((t-5.83)/.456)
       n.holdRight=[.117,.808,-.577,1.08]
     }
   }else{
     const hold=smooth((t-6.286)/.482)
     n.touchdown=.594*(1-hold)
     n.holdRight=[.117+.264*hold,.807+.217*hold,-.566+.337*hold,1.153,0,.817*hold]
     hand(r)
   }
   if(t>10.14){r.t=0;r.shot=null}
 }
 function watch(r,s,dt){
   const {n,row,home}=r
   r.t=0;r.shot=null;r.disc.visible=false
   const remaining=gap(n,home)
   r.retreating=remaining>.054
   if(r.retreating){
     const k=min(1,dt*3.744/remaining)
     n.x=mix(n.x,home.x,k);n.z=mix(n.z,home.z,k);n.y=w.height(n.x,n.z)
   }
   const winning=s?.mode==='result',live=s?.mode==='fly'
   const mark=live?flightAt(s.shot,s.progress):winning?row.basket:p
   const goal=heading(n,remaining>.18?home:mark)
   n.yaw+=wrap(goal-n.yaw)*(1-exp(-dt*9.11))
   if(!s){n.gesture=n.speaking>g.time?'talk':'wave';return}
   const wave=sin(9.52*g.time),up=winning?smooth(s.age/.309):0
   const grip=n.holdRight=[.421-.174*up*wave,.917+.913*up,-.216,1.14]
   r.paddle.visible=true
   r.paddle.position.set(grip[0],grip[1],grip[2])
   r.paddle.rotation.z=mix(-.637,(-.24+.423*wave),up)
   if(live)n.holdLeft=[-.108,1.693,-.29,1.673,0,.899]
   if(winning){
     n.holdLeft=[-.449,1.839+.072*wave,-.131,.063]
     if(r.scored!==s.shot){
       r.scored=s.shot
       if(!s.practice)g.life?.remember?.(n,'field',s.comment+' at '+row.name+'.')
     }
   }
 }
 function update(dt=0){
   const c=g.camera.position,s=course.current
   for(const r of team){
     const {n,row}=r
     const d=gap(n,c),round=s?.row===row?s:null
     const visible=!g.menu&&d<(g.quality===0?38:56)&&d>1.93&&(!g.activity||round)&&
       (round||g.hour>6.5&&g.hour<21.8||g.nav?.id==='hello-'+n.id)
     if(!visible){
       if(r.rig)n.visible=r.rig.root.visible=r.disc.visible=false
       continue
     }
     if(!r.rig)equip(r)
     const {rig}=r
     n.visible=rig.root.visible=true;n.distance=d
     r.paddle.visible=false
     const x=n.x,z=n.z
     n.holdLeft=n.holdRight=null;n.sportPose=n.gesture='';n.touchdown=0
     if(round||r.retreating||r.rest>g.time||gap(row.basket,p)<2.63||gap(n,p)<1.974)watch(r,round,dt)
     else practice(r,dt)
     const moved=hypot(n.x-x,n.z-z)
     n.stride+=moved*4.261;n.speed=dt?min(4.4,moved/dt):0
     n.interior=g.light<.327
     rig.update(n,dt,g.time)
   }
 }
 function offer(){
   if(g.activity||p.mode!=='foot'||!p.grounded)return
   for(const r of team){
     const {n,row,k}=r
     if(!n.visible||gap(p,n)>3.681||abs(p.y-n.y)>1.82)continue
     const next=g.profile.stamps['sport.'+row.id]?row.next:row
     g.offer({id:'cider-'+n.id,label:n.name.split(' ')[0],icon:'talk',priority:15,x:n.x,y:n.y+1.27,z:n.z,r:3.737,
       run(){
         const play=g.profile.records['sport.'+row.id]
         const line=play&&r.count%3===0?play===1?'We’re still talking about your ace!':'I’ve got your best on file. '+play+' throws!':advice[k][r.count%2]
         r.count++;r.rest=g.time+3.253
         if(g.life?.say?.(n,line,2.792,true))signed(g,n,line)
         p.gesture='wave';p.gestureEnd=g.time+1.01
       },
       secondary:{label:'Find tee '+next.number,icon:'flag',run:()=>g.navigate(next.tee)}})
   }
 }
 return {offer,update,team}
}
