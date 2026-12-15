// The clear water around the dive flags. Follow the flash of a flank
// to find the lee of the formation, or swim between both schools where
// Basalt Gate is open.
import {rng,smooth,mix} from '../../shore.js'
import {individual,clamp,approach} from './drift.js'
const {sin,cos,hypot,min,max,PI}=Math
const marks=[
 ['sugarloaf',419,482,'perch',6],
 ['basaltGate',512,207,'shiner',13],
 ['agateNest',603,-95,'brook',3],
 ['ghostPines',356,-440,'cisco',9],
 ['emberReef',33,-622,'brook',3],
 ['copperFan',-399,-493,'shiner',11],
 ['giantKeys',-614,86,'cisco',7]
]
function course(g,[id,x,z,kind,n]){
 const garden=g.deep?.gardens?.find(mark=>mark.id===id)
 if(!garden)return null
 const dx=garden.x-x,dz=garden.z-z,r=hypot(dx,dz)
 const {y}=garden,ax=dx/r,az=dz/r
 const gate=id==='basaltGate'
 const half=gate?8.65:(r-4.94)*.5
 const side=gate?1.023:1.271
 const start=gate?2.03:.941
 const pace=gate?.158:kind==='perch'?.227:.315
 const pack=[],rnd=rng('silver '+id)
 const phase=PI*2*rnd()
 for(let i=0;i<(gate?2*n:n);i++){
    const t=individual(kind,x,y,z,rnd,.907+.265*rnd())
    const s=i%n,j=s*2.399
    const w=Math.sqrt((s+.26)/n)
    pack.push({t,phase:phase+(i<n?0:PI)+.07*cos(j)-s*(gate?.027:.117),
       width:sin(j)*w*.445,lift:w*cos(j)*.55,last:-Infinity,avoid:0})
 }
 return {x,z,y,ax,az,half,start,side,pace,gate,pack}
}
export function running(g,bed,travel){
 const courses=marks.map(mark=>course(g,mark)).filter(Boolean)
 const pos={x:0,y:0,z:0}
 return function(dt,player,eye,submit){
    for(const a of courses){
      const dx=eye.x-a.x,dz=eye.z-a.z
      if(dx*dx+dz*dz>(a.gate?37:33)**2)continue
      const t0=g.time*a.pace,limit=a.gate?-.7:0
      for(const b of a.pack){
        const {t}=b,u=t0+b.phase
        const ahead=a.start+a.half*(1-cos(u))
        const away=sin(u)*a.side+.156*cos(.862*g.time+t.look)+b.width
        const lift=.119*sin(.627*g.time+t.look)+b.lift
        const drop=a.gate?smooth(1,7,ahead):smooth(1,8,ahead)
        const depth=mix(-2.984,a.gate?-5.15:a.y+.51,drop)+lift
        pos.x=a.x+a.ax*ahead-a.az*away
        pos.z=a.z+a.az*ahead+a.ax*away
        const distance=hypot(pos.x-player.x,pos.z-player.z,depth-player.y)
        const goal=1.-smooth(.57,2.263,distance)
        b.avoid=approach(b.avoid,goal,goal>b.avoid?8.5:3.61,dt)
        const turn=t.bank*b.avoid
        pos.x-=a.az*.718*turn
        pos.z+=a.ax*.718*turn
        const low=bed(pos.x,pos.z,depth)
        const roof=a.gate?(g.deep?.reef?.ceiling?.(pos.x,pos.z,depth)??0):0
        const top=min(limit,roof)-.219
        if(low>top-.471)continue
        pos.y=clamp(depth-.365*turn,low+.286,top)
        const fresh=g.time-b.last>.48
        if(fresh)t.yaw=Math.atan2(a.ax,-a.az)+(sin(u)>0?0:PI)
        t.alert=b.avoid
        travel(t,pos,dt,fresh)
        b.last=g.time
        submit(t)
      }
    }
 }
}
