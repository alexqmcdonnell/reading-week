// The pass. One tray, two people, and a bell nobody told the coach about.
import {clamp,mix,smooth} from '../shore.js'
import {service} from './supper/service.js'
const {abs,sin,min,hypot,PI}=Math
const menu={
 bagel:['Ring toss','Breakfast for the eight o’clock crew!',.596,.21,1,'coffee','Coffee too?','Breakfast is served!'],
 egg:['Soft landing','I’ve got the nest. Nice and gentle.',.735,.227,.81,'honey','A jar of honey too.','An egg for the road. Easy on the jumps.'],
 tart:['Butter fingers','Three for the ferry, please!',.632,.184,1.24,'birch','A birch latte for the ferry.','Even the raisin people want seconds.'],
 pretzel:['Seventh inning','Three for the home bench!',.512,.158,1.54,'fizz','Have a fizz for the bleachers.','They’re doing the wave!']
}
const praise={
 bagel:['Hole in one!','Whole wheat!','Beauty!'],egg:['Gently…','Good egg!','No cracks!'],
 tart:['No raisins!','One raisin!','It’s a tie!'],pretzel:['Safe!','Double!','Home run!']
}
const goal=3,restY=.097
export function supper({k,g,round=0,emit,react}){
 if(!menu[k])return
 const [name,guest,pace,lift,speed,pair,gift,after]=menu[k]
 const egg=k==='egg',tart=k==='tart',flat=egg||tart
 const dir=(round+(k==='pretzel'||tart?1:0))%2?-1:1
 const home={x:0,y:egg?.145:.109,z:.372}
 const plate={x:0,y:restY,z:-.36}
 const bell={x:-dir*.691,z:.015,since:-10,slide:false}
 const food={...home,spin:0,tilt:0,yaw:0}
 const aim={x:0,z:-.36}
 const held={power:0,active:false}
 const served=[]
 let phase='ready',time=0,t=0,misses=0,tries=0,streak=0
 let shot,drag,button,begin=0,spin=0,mark=-10,release=-10,shift=0
 let angle=0,range=-.36,bank=false
 const seal='ringer.'+k
 // A thumb on Flip can draw the same shot as a finger on the food.
 // Keep the displacement through release even between simulation ticks.
 const drawShot={
   get enabled(){return game.loaded},triggerable:true,
   grab(id,x,y,travel){
     if(!drag&&!button)button={id,x,y,u:0,v:0,k:.435/travel}
   },
   move(id,x,y){
     if(button?.id!==id||button.end)return
     button.u=(button.x-x)*button.k;button.v=(y-button.y)*button.k
   },
   release(id,cancel){
     if(button?.id!==id)return
     if(cancel)reset()
     else button.end=true
   },
   cancel:reset
 }
 const game={type:'supper',recipe:k,name,guest,surface:.109,render:service,act,update,prompt,touch,drawShot,
  plate,food,aim,home,held,trace,served,bell,goal,exitTime:1.88,
  get time(){return time},get t(){return t},get phase(){return phase},get tries(){return tries},
  get loaded(){return phase==='ready'||phase==='return'&&t>shot.d*.6},
  get score(){return served.length},get stamp(){return !!g.profile.notes[seal]},
  get overBell(){return nearBell()},
  get rings(){return served.filter(q=>q.bank).length},
  get impact(){return time-mark},get release(){return time-release},
  get partnerX(){return plate.x*.89},get focusX(){return food.x}}
 function stage(next){phase=next;t=0}
 function nearBell(){return hypot(aim.x-bell.x,aim.z-bell.z)<.137}
 function landing(){
   if(nearBell())return .196
   return restY+height(served.length)*smooth(.43,.181,hypot(aim.x-plate.x,aim.z-plate.z))
 }
 // The guide and the moving pastry follow the same parabola. The near
 // half of the flight is legible even when the landing is a long shot.
 function trace(f,out,arc){
   const a=arc?.a||food,b=arc?.b||aim
   out.x=mix(a.x,b.x,f)
   out.y=mix(a.y,b.y??landing(),f)+4*f*(1-f)*(arc?.rise??apex())
   out.z=mix(a.z,b.z,f)
 }
 function apex(){return (lift*(1-.22*clamp(aim.z+.32))+.033*held.power)*(nearBell()?.69:1)}
 function move(x,z){
   aim.x=clamp(x,-.827,.827)
   aim.z=clamp(z,-.612,.141)
 }
 function reset(){
   held.active=false;held.power=0;drag=null;button=null
 }
 function act(i){
   if(i||!game.loaded||drag||held.active)return
   begin=time
   held.active=true
   held.power=0
 }
 function pull(u,v){
   const back=v>=-.045
   move(home.x+(back?u*2.18:-u*1.63),home.z-abs(v)*(back?2.25:1.63))
   held.power=clamp(hypot(u,v)*2.42)
 }
 function touch(x,z,which){
   if(button)return
   if(which==='cancel'){
     if(drag){move(angle,range);reset()}
     return
   }
   if(!game.loaded||!Number.isFinite(x+z))return
   if(which==='start'){
     reset()
     drag={x,z}
     return
   }
   if(!drag)return
   const u=drag.x-x,v=z-drag.z
   // A pull on the peel or a forward flick. Keep the centre of the
   // launcher under the resting hand, so it also works away from the art.
   if(hypot(u,v)>.06){
     pull(u,v)
     drag.aim=true
   }else if(!drag.aim&&which==='end'){
     if(hypot(x-bell.x,z-bell.z)<.174){reset();ding(false);return}
     if(hypot(x-plate.x,z-plate.z)<.29)move(x,z)
     else if(hypot(x-home.x,z-home.z)>.28){reset();return}
   }
   if(which==='end')flip()
 }
 function steer(dt,i){
   if(drag)return
   if(button&&hypot(button.u,button.v)>.057){
     pull(button.u,button.v)
     if(button.end)flip()
     return
   }
   const x=angle+(i.x||0)*dt*1.24+(i.lookX||0)
   const z=range-(i.z||0)*dt*1.01-(i.lookY||0)
   angle=clamp(x,-.827,.827);range=clamp(z,-.612,.185)
   if(held.active)held.power=smooth(0,.568,time-begin)
   move(angle,range-.106*held.power)
   if(held.active&&!i.actionHeld)flip()
 }
 function swing(a,b,d,rise,spins){
   shot={a:{...a},b:{...b},d,rise}
   spin=spins
 }
 function flip(){
   stage('flight')
   bank=nearBell()
   swing(food,{...aim,y:landing()},pace*(bank?.81:1),apex(),1)
   tries++;release=time
   reset()
   react('ooh')
   emit(k==='pretzel'?'toss':'sweep',.72)
 }
 // A clean knock bounces back at the tray. The edge of the cap sends
 // one skidding sideways, leaving the other player to make the save.
 function ding(hit){
   if(!hit&&time-bell.since<.45)return
   bell.from=bell.x;bell.z0=bell.z
   bell.slide=hit;bell.since=time
   emit('bell',hit?.98:.74)
   react(hit?'wink':'ooh',hit?'Ding!':'Bank one?')
 }
 function ring(){
   stage('bank')
   ding(true)
   const b=target(time+.414)
   const x=clamp(b.x+(food.z-bell.z)*2.1,-.74,.74)
   const z=b.z+(bell.x-food.x)*1.29
   swing(food,{x,z,y:restY+height(game.score)},.414,.151,-1)
 }
 function tossBack(caught){
   stage('return')
   shift=time
   // The next pastry comes over the far lip of the tray. The previous
   // one stays on the stack, right where your partner caught it.
   const at=caught?{x:plate.x-dir*.138,y:.137,z:plate.z-.143}:food
   swing(at,home,pace*.874,lift*.745,-1)
   shot.px=plate.x;shot.pz=plate.z
   Object.assign(food,at)
   angle=caught?0:aim.x;range=caught?-.36:aim.z
   move(angle,range)
   emit('sweep',.36)
 }
 function target(now){
   const s=game.score,d=now-shift
   const trick=s===2||round>0&&s===1
   // A good partner slows the return after a spill. This also breaks
   // the feedback loop where a player's natural rhythm always misses.
   const lateral=sin((.35+d)*(speed+.069*min(4,round))/(1+.39*streak))
   const x=s===0?round?.104*sin(d):0:trick?.471*lateral:.416+.033*sin(d*2.8)
   const z=-.36+(s>0?.048*sin(d*speed*1.83):0)
   return {x:x*dir*(1-.091*min(streak,4)),z}
 }
 function hands(){
   if(phase==='done'||phase==='miss')return
   if(phase==='catch'){
     plate.y=restY-.016*sin(PI*clamp(t/.143))+.009*sin(PI*clamp((t-.143)/.16))
     return
   }
   let {x,z}=target(time)
   if(phase==='return'){
     const f=smooth(0,shot.d,t)
     x=mix(shot.px,x,f);z=mix(shot.pz,z,f)
   }else if(phase==='bank'||phase==='flight'&&!bank){
     const f=smooth(.43,.92,t/shot.d)
     const dx=shot.b.x-x,dz=shot.b.z-z
     const d=hypot(dx,dz)
     const reach=min(.088+.066*streak,.352)
     const adjust=smooth(.28+reach,.109,d)*f
     x+=clamp(dx,-reach,reach)*adjust
     z+=clamp(dz,-reach,reach)*adjust
   }
   plate.x=clamp(x,-.527,.527);plate.z=clamp(z,-.449,-.243)
   plate.y=restY+.007*sin(time*5.12)
 }
 function height(index){
   return egg?.031:tart?.012:index*(k==='bagel'?.076:.061)
 }
 function slot(index){
   const y=height(index)
   if(!flat)return {x:0,y,z:0}
   const half=egg?.095:.113
   return {x:index===2?0:(index===0?-half:half),y,z:index===2?.115:-.066}
 }
 function catchIt(){
   mark=time
   const d=hypot(plate.x-food.x,plate.z-food.z)
   if(d<.20+min(.21,streak*.043)){
     stage('catch')
     const n=game.score
     streak=0
     served.push({...slot(n),bank,perfect:d<.072})
     emit(egg?'cloth':k==='pretzel'?'catch':'chink',.83)
     react(d<.072?'grin':'nod',bank?(game.rings===3?'HAT TRICK!':'Bank shot!'):d<.167?praise[k][n]:'What a save!')
   }else{
     stage('miss')
     streak++;misses++
     emit(egg?'cloth':'table',.48)
     react('oops',food.z>-.124?'Further!':streak>1?'I’ll reach!':'Again!')
   }
 }
 function prize(){
   stage('done')
   let note=after
   if(game.rings===goal&&!game.stamp&&g.pantry?.grant?.(pair)){
     g.profile.notes[seal]=1
     note='Three bells! '+gift
   }
   return {done:true,won:true,best:!misses,after:note}
 }
 function update(dt,i){
   if(phase==='done')return
   time+=dt;t+=dt
   if(bell.slide){
     // Felt feet slide quite a way on the service mat. Try both hands.
     const u=smooth(.074,.697,time-bell.since)
     bell.x=bell.from*(1-2*u)
     bell.z=mix(bell.z0,.104-bell.z0,u)-.068*sin(PI*u)
     if(u===1)bell.slide=false
   }
   hands()
   if(game.loaded&&i.bell)ding(false)
   if(game.loaded)steer(dt,i)
   if(phase==='ready'){
     food.x=home.x-aim.x*.125*held.power
     food.z=home.z+.079*held.power
     food.y=home.y-.033*held.power
     food.spin=.17*held.power
   }else if(phase==='flight'||phase==='bank'||phase==='return'){
     const f=clamp(t/shot.d)
     trace(f,food,shot)
     const roll=sin(PI*f)
     food.spin=flat?.33*roll*spin:2*PI*f*spin
     food.yaw=tart?PI*2*f*spin:k==='pretzel'?roll*spin*1.18:0
     food.tilt=(shot.a.x-shot.b.x)*roll*(egg?.91:.45)
     if(f>=1){
       food.spin=food.yaw=food.tilt=0
       if(phase==='return'){stage('ready');shot=null}
       else if(phase==='flight'&&bank)ring()
       else catchIt()
     }
   }else if(phase==='miss'){
     const f=clamp(t/.334)
     food.y=(egg?.085:.053)+.072*abs(sin(6*f))*(1-f)
     food.tilt=sin(10*f)*.24
     if(f===1)tossBack(false)
   }else if(phase==='catch'){
     const f=smooth(0,.216,t),q=served[served.length-1]
     food.x=mix(shot.b.x,plate.x+q.x,f)
     food.z=mix(shot.b.z,plate.z+q.z,f)
     food.y=mix(shot.b.y,plate.y+q.y,f)+.044*sin(PI*f)
     if(t>.379){
       if(game.score===goal)return prize()
       tossBack(true)
     }
   }
 }
 function prompt(){
   const ready=game.loaded,aiming=held.active||drag
   const sub=tries===0?g.touch?'Pull back · Release':g.pad?'Aim · Hold A':'Aim · Hold E':''
   return {labels:ready?[aiming?'Release':'Flip']:[],icons:['food'],brief:sub?{sub}:null}
 }
 return game
}
