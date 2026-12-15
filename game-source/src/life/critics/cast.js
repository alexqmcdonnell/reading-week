import * as T from '../../vendor/three.module.js'
import {actor} from '../../actors.js'
import {offset,smooth,clamp} from '../../shore.js'
import {put,canvas} from '../../fieldwork/art.js'
import {anticipate,stepAside} from '../courtesy.js'
import {wrap} from '../walks.js'
import {present} from './copies.js'

const {sin,cos,hypot,exp,abs,atan2,min,max}=Math
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const angle=(n,p)=>atan2(p.x-n.x,n.z-p.z)
export function open(g,n,p){
 if(abs(p.y-n.y)>1.31)return false
 return g.world.boom(p.x,p.y+1.37,p.z,n.x,n.y+1.52,n.z,.024)>=hypot(n.x-p.x,n.z-p.z,.15+n.y-p.y)-.12
}

// Pairs stand off the through path. Each location has an open approach,
// clear of the counter, the artist's place, and the original residents.
const points={
 chalk:[[-2.19,.79],[-2.13,-.861]],
 gallery:[[-2.13,5.65],[-2.16,4.139]],
 archives:[[-9.058,2.124],[-10.538,2.192]],
 mugs:[[-1.988,1.19],[-1.692,2.948]],
 owl:[[-3.779,1.178],[-2.158,.976]],
 market:[[6.024,1.156],[7.68,1.479]]
}
export function places(q,i){
 const {g,key,work,script}=q,w=g.world
 const id=key==='chalk'?'chalk':key==='paint'?'gallery':key==='wren'?'archives':
    ['mugs','owl','market'].includes(work.where)?work.where:work.who==='Hadley'?'owl':work.who==='Dom'?'market':'mugs'
 const b=id==='chalk'?null:w.byId.get(id)
 const s=key==='wren'?g.wren.s:key==='chalk'?w.stations.find(p=>p.kind==='chalk'):
   b?.stations?.find(p=>p.kind===(key==='steam'?'coffee':'paint'))
 if(!s)return false
 q.station=s;q.home=b
 const frame=b||{x:s.x,z:s.z,rot:-s.yaw}
 for(let k=0;k<2;k++){
   let n=q.students[k]
   if(!n){
     const [name,seed]=script.names[k]
     n={id:'look-'+key+k,name,seed,role:script.role,index:872+k+2*i,
       visiting:true,mode:'foot',grounded:true,stride:0,speed:0,pose:'',gaze:0,stepAt:-1,
       speaking:-1,gesture:'',interestUntil:-1,lookYaw:0,lookPitch:0,visible:false}
     if(!k){n.holdLeft=[];n.holdRight=[]}
     g.life.visitors.push(n)
     q.students.push(n)
   }
   const [x,z]=offset(frame,...points[id][k])
   Object.assign(n,{x,y:b?s.y:w.height(x,z),z,slot:b?{home:b.id,interior:true,upstairs:key==='wren'}:{landmark:s},
     building:b,room:b?.id,aside:null})
   n.yaw=angle(n,s)
 }
 const [a,h]=q.students
 q.x=(a.x+h.x)*.5;q.z=(a.z+h.z)*.5;q.y=s.y
 return true
}

function shadow(g){
 return g.critics.patch??=new T.MeshBasicMaterial({
   color:0x291626,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1,
   map:canvas(48,48,c=>{
     const cloud=c.createRadialGradient(24,24,0,24,24,24)
     cloud.addColorStop(0,'rgba(255,255,255,.46)')
     cloud.addColorStop(.61,'rgba(255,255,255,.125)')
     cloud.addColorStop(1,'rgba(255,255,255,0)')
     c.fillStyle=cloud;c.fillRect(0,0,48,48)
   })
 })
}
function rig(g,n){
 const art=n.actor=n.rig=actor(n.seed)
 art.resident=n
 art.root.name=n.name
 put(art.root,new T.PlaneGeometry(1.3,1.061),shadow(g),0,.022,0).rotation.x=-Math.PI/2
 g.scene.add(art.root)
}
export function hide(q){
 for(const n of q.students){
   n.visible=false
   if(n.rig)n.rig.root.visible=false
 }
 if(q.copy?.sign)q.copy.sign.art.visible=false
 q.shown=false
}
export function perform(q,dt){
 const {g,key,students:[a,b]}=q
 const t=g.time,p=g.player,eye=g.camera.position
 const age=t-q.cheer,lift=t-q.photo
 const show=max(smooth(4.84,3.31,age),smooth(2.53,1.98,lift),q.asked?.71:0)
 // Distant observers need a pose but not 60 wrist solves a second.
 const d=distance(q,eye),period=d<15?0:d<24?.074:.13
 if(q.shown&&t-q.poseTime<period)return
 dt=q.shown?clamp(t-q.poseTime,.001,.23):.4
 q.poseTime=t;q.shown=true
 q.display+=(show-q.display)*(1-exp(-7.8*dt))
 const focus=t<q.watchUntil
 const hears=t<q.thinkUntil
 const debate=t<q.replyUntil
 const thanks=t<q.grinUntil
 const switching=sin(t*.764+a.index)
 for(const n of q.students){
    const first=n===a
    const other=first?b:a
    if(!n.rig)rig(g,n)
    n.visible=n.rig.root.visible=true
    n.distance=distance(n,eye)
    const close=distance(n,p)
    if(p.mode==='bike'&&!q.home)anticipate(g,n,p,close,p.speed,(p,n)=>open(g,n,p))
    const yielding=stepAside(g,n)
    const facePlayer=focus||yielding
    const inspect=!focus&&!debate&&(first?switching<.47:switching>-.47)
    const target=facePlayer?p:inspect&&key!=='wren'?q.station:other
    const bearing=angle(n,target)
    const delta=wrap(bearing-n.yaw)
    if(!yielding||n.aside?.progress>.999&&!n.aside.back){
      const turn=clamp(delta*(1-exp(-(facePlayer?5.5:2.5)*dt)),-5.2*dt,5.2*dt)
      n.yaw=wrap(n.yaw+turn)
      n.turn=turn/max(.015,dt)
      n.stride+=abs(turn)*1.7
    }else n.turn=0
    const nod=hears?.069*sin((q.thinkUntil-t)*7):0
    const skim=first&&inspect&&!facePlayer
    const dip=skim?-.521:inspect&&key==='chalk'?-.49:inspect&&key==='steam'?-.187:-.036
    const pitch=facePlayer?clamp((p.y-n.y-.08)/max(.72,close),-.31,.37):dip
    n.lookPitch+=(pitch+nod-n.lookPitch)*(1-exp(-dt*7.1))
    const glance=sin(1.62*t+n.seed)*.093
    n.lookYaw+=(clamp(delta,-.883,.883)+glance-n.lookYaw)*(1-exp(-dt*10))
    if(first){
      n.gesture=n.speaking>t?'talk':''
      present(q,n,dt)
    }else{
      const still=key==='steam'?'sip':key==='chalk'?'photo':key==='paint'?'point':'think'
      n.gesture=yielding&&n.aside?.progress<.999?'':n.pointUntil>t?'point':lift<2.1?'photo':thanks?'cheer':facePlayer?n.speaking>t?'talk':'wave':
        hears?'think':n.speaking>t?'talk':debate?'listen':switching>.181?still:key==='wren'?'point':'think'
      if(key==='chalk'){
        const wet=(g.weather?.rain||0)>.27&&!yielding
        n.umbrella=clamp((n.umbrella||0)+(wet?1:-1)*dt*2.05)
        if(n.umbrella>.04&&n.gesture==='photo')n.gesture='think'
      }
      if(n.gesture==='think')n.lookPitch+=.31*(1-exp(-dt*7.1))
    }
    n.rig.update(n,dt,t)
 }
}
// If the artist is in front of the proof, take a step into the open
// space beside their shoulder. Use the same foot plants as a bike pass.
// The camera stays exactly where the player put it.
function move(q,n,dx,dz){
 const {g,home,students}=q,w=g.world,t=g.time
 if(n.aside)return false
 const landing={x:n.x+dx,y:n.y,z:n.z+dz}
 const p=g.player
 if(distance(p,landing)<.87||distance(p,landing)>2.44||!open(g,landing,p))return false
 for(const k of [.33,.66,1]){
   const x=n.x+dx*k,z=n.z+dz*k
   const h=q.key==='wren'?w.deck(x,z,n.y):w.height(x,z)
   if(!(abs(h-n.y)<.125)||!w.clear(x,z,.368,n.y))return false
   if((w.indoor(x,z)?.id||'')!==(home?.id||''))return false
   if(!home&&hypot(q.station.x-x,q.station.z-z)<1.83)return false
 }
 for(const other of [students[1-students.indexOf(n)],...g.life.nearby]){
   if(abs(other.y-n.y)>1.4)continue
   const r=other.aside
   const x=r?r.x+r.dx:other.x,z=r?r.z+r.dz:other.z
   if(hypot(x-landing.x,z-landing.z)<.94)return false
 }
 const c=cos(n.yaw),s=sin(n.yaw),shift=hypot(dx,dz)
 if(shift<.15||shift>1.43)return false
 const localX=dx*c+dz*s,localZ=-dx*s+dz*c
 const lead=Math.sign(localX)||1,pairs=shift>.73?2:1,seconds=.303+.156*pairs
 n.aside={x:n.x,y:n.y,z:n.z,dx,dz,localX,localZ,lead,shift,pairs,seconds,start:t,
   wait:t+1.18,back:0,phase:0,progress:0,left:0,right:0,liftL:0,liftR:0,blendL:0,blendR:0,
   speed:0,run:0,stride:n.stride,ground:home?()=>q.y:w.height,urgency:.032,beat:0}
 return true
}
export function sidestep(q){
 const {g,students}=q,p=g.player
 const c=cos(g.view.yaw),s=sin(g.view.yaw)
 for(let i=0;i<2;i++){
   const n=students[i]
   n.chatUntil=q.watchUntil
   const side=(n.x-p.x)*c+(n.z-p.z)*s
   const ahead=(n.x-p.x)*s-(n.z-p.z)*c
   if(n.aside||abs(side)>.776||ahead>2.53||ahead<-.95)continue
   const peer=students[1-i]
   const clear=(n.x-peer.x)*c+(n.z-peer.z)*s>0?1:-1
   let tried=false
   for(const lead of [clear,-clear]){
     for(const forward of [clamp(1.35-ahead,-.39,.59),0,-.307]){
       const step=lead*.974-side
       if(move(q,n,c*step+s*forward,s*step-c*forward)){tried=true;break}
     }
     if(tried)break
   }
 }
}
