// A place at the counter. The person across from you is the very one
// you walked up to, with the same face, voice and memories in the album.
import * as T from '../vendor/three.module.js'
import {actor} from '../actors.js'
import {clamp,smooth} from '../shore.js'
const {min,max,sin,cos,hypot,abs,PI}=Math
const memory={
 coffee:'Made latte art together.',shortbread:'Opened an icing exhibition.',
 apple:'Divided a pie. Still friends.',bagel:'A very good breakfast shift.',
 syrup:'Saved a little February.',cider:'Pressed the windfalls.',soup:'We fed the lunch crowd.',
 pretzel:'Worked the stands together.',crokinole:'Split a game of crokinole.',
 egg:'An afternoon with the hens.',tart:'Finally settled the raisin debate.',clover:'Helped the bees.'
}
export function together(g,s,k,round){
 let mate=null,score=1e6
 for(const n of g.life?.locals||[]){
   const same=!s.outside&&s.building&&(s.building===n.slot?.home||n.building?.id===s.building)
   if(!same&&!s.outside)continue
   const d=hypot(n.x-s.target.x,n.z-s.target.z)
   if(abs(n.y-g.player.y)>1.53||n.edge||s.outside&&d>4.82)continue
   const cost=d+(n.slot?.staff?0:1.57)+(n.slot?.seat&&k!=='crokinole'?2.91:0)
   if(cost<score){mate=n;score=cost}
 }
 let feel='nod',since=g.time,speech=0,sound=-10
 const who=mate&&{id:mate.id,name:mate.name,first:mate.name.split(' ')[0]}
 function join(line){
   if(!mate)return false
   g.activity.tableHost=mate
   g.life.say?.(mate,line,1.95,true)
   g.life.signed?.(mate,line)
   return true
 }
 function react(key,words=''){
   if(!mate)return
   feel=key;since=g.time
   if(!words)return
   speech=since+1.42
   if(since-sound>.61){
     g.radio?.murmur?.({...mate,visible:true},words,1.06,true)
     sound=since
   }
 }
 function record(kind='supper',line){
   if(!mate)return
   g.life.remember?.(mate,kind,line||memory[k]||'Made something together.')
   if(g.time-since>.6)react('grin')
 }
 function model(kit,board,game){
   if(!mate)return
   const local=actor(mate.seed),tray=game.type==='supper'
   const offset=new T.Group()
   kit.top.add(offset)
   offset.add(local.root)
   const span=(board?2.42:2.28)/local.appearance.scale
   offset.scale.setScalar(span)
   const size=span*local.appearance.scale
   kit.keep({dispose:local.dispose})
   const guest={distance:1,mode:'foot',grounded:true,interior:true,holdLeft:[],holdRight:[],yaw:PI,
     slot:mate.slot,role:mate.role,stitch:mate.stitch}
   // The wrist is placed at the handle and the actor's own elbow solver
   // follows the plate. Height of the worktop is just above the belt.
   const centreZ=board?-1.802:-1.451
   const grip=(side,q,t,bop,applause)=>{
     const plate=game.plate
     let x,y,z,roll=-.38
     const clutch=game.grips?.[side===1?0:1]
     if(clutch){
        x=clutch.x;y=clutch.y;z=clutch.z;roll=.93
     }else if(tray&&plate){
        x=plate.x-.218*side;y=plate.y-.031;z=plate.z-.152;roll=1.12
     }else{
        const f=board&&side===1&&game.player===1&&game.from&&game.phase==='windup'
        x=f?game.from.x+.021:-side*(.568+.023*sin(t*2.32+side)-.453*applause)
        y=f?.128:.053+.58*applause+.034*bop+.008*sin(t*4.1+side)
        z=f?game.from.z-.12:(board?-1.24:-.955)-.11*applause
        roll=.17+applause*1.1
     }
     q[0]=(offset.position.x-x)/size
     q[1]=(y-offset.position.y)/size
     q[2]=(offset.position.z-z)/size
     q[3]=1.46
     q[4]=-.16*side
     q[5]=roll*side
   }
   let look=0
   return function animate(dt,time,attention=0){
     const d=g.time-since,amp=smooth(.98,.4,d),t=time+(mate.index||0)%17
     const cheer=feel==='grin'||feel==='wink',thought=feel==='think'
     const bop=sin(min(PI,d*11))*amp
     const follow=game.cursor?.x??game.focusX??0
     look+=(clamp(follow,-.75,.75)-look)*min(1,dt*9)
     offset.position.set(game.partnerX||0,-1.121*size+.033*bop,centreZ)
     const clap=cheer?amp*(.87+.129*cos(d*24)):0
     guest.speaking=max(speech,mate.speaking||0)
     guest.gesture=thought&&amp?'think':clap>.31?'laugh':'hands'
     guest.lookYaw=.57*look+.045*sin(2*t)
     guest.lookPitch=-.479+.44*attention-.062*bop+.278*amp*smooth(.32,.58,time)
     grip(-1,guest.holdLeft,t,bop,clap)
     grip( 1,guest.holdRight,t,bop,clap)
     for(const side of [1,-1]){
       const tip=side===1?game.cocoa:game.receive
       if(!tip?.weight)continue
       const k=clamp(tip.weight),q=side===1?guest.holdRight:guest.holdLeft
       q[0]+=k*((offset.position.x-tip.x)/size-q[0])
       q[1]+=k*((tip.y-offset.position.y)/size-q[1])
       q[2]+=k*((offset.position.z-tip.z)/size-q[2])
       q[3]+=k*(.87-q[3])
       q[4]+=k*(side*.337-q[4])
       q[5]+=k*(side*1.28-q[5])
     }
     local.update(guest,dt,g.time)
   }
 }
 return {mate:who||{id:null,first:'Sam',name:'Sam'},react,join,model,record}
}
