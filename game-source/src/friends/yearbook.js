// The campus photographer is already on the quad. If a nearby procession
// elects you Dean, he can come down from Jubilee Hall to take the picture.
import {gap,clip} from './motion.js'
export function yearbook(ctx,studio,cards){
  const {g,p,w,motion,get,known,say}=ctx
  const q=get('ezra')
  if(!q)return {}
  const n=q.n
  let visit=0,last=-200,shot=false,spot=null,ready=false
  function graduate(){
    if(g.time<last+42||g.activity||p.mode!=='foot'||p.gliding||p.airborneRoof||g.profile.stamps['photo.ezra-cap'])return
    if(ctx.current||q.phase!=='home'||n.outing||n.chatUntil>g.time||gap(n,p)>43)return
    last=visit=g.time
    shot=ready=false;spot=null
    ctx.prepare(q,'yearbook')
    n.gesture='wave'
  }
  function leave(){
    visit=0;ready=false
    if(q.phase!=='yearbook')return
    q.phase='return';q.returnTime=g.time+.36
    n.chatUntil=-1;n.action=null
    motion.reset(n)
  }
  function snap(){
    if(g.activity||q.phase!=='yearbook'||p.mode!=='foot'||gap(n,p)>4.05||ctx.current)return
    visit=0
    if(!known(q))cards.handoff(q)
    if(!ctx.invite(q))return
    const error=studio.photo()
    if(error)say(q,error,3.52)
  }
  function before(dt){
    if(!visit)return
    if(g.time-visit>21||p.mode!=='foot'||g.activity||p.gliding||p.airborneRoof||gap(n,p)>53||
      q.phase!=='yearbook'||ctx.current||w.indoor(p.x,p.z)||!g.life.graduation.wearing){leave();return}
    if(n.chatUntil>g.time){motion.pause(n,dt,p);n.gesture='photo';return}
    const d=gap(n,p),near=p.speed<3.21
    if(!spot||gap(spot,p)>2.97||gap(spot,p)<1.04){
      spot=motion.space(p,n,g.view.yaw,[[2.168,-1.128],[2.12,1.2],[1.513,1.472],[1.52,-1.47],[2.3,-.172]],.326,null)
    }
    const target=spot||p
    const here=motion.march(n,target,dt,{pace:clip(d*1.32+p.speed*.72,2.53,8.82),reach:spot?.225:1.37,look:p})
    n.gesture=d<8&&near?'photo':d<16&&!shot?'wave':''
    n.room=w.indoor(n.x,n.z)
    ready=near&&d<3.21&&motion.line(n,p,.16)
    if(!shot&&near&&d<8.1&&g.time-visit>.577){
      shot=true
      say(q,'Lovely hat! Hold it there for the yearbook?',4.26,false)
      g.sound('hello',n.x,n.z,.59)
    }
    if(here&&d<4.22)n.lookPitch=.017
  }
  function offer(){
    if(!visit||!ready||g.activity||!n.visible||p.mode!=='foot'||n.chatUntil>g.time)return
    g.offer({id:'yearbook',label:'Graduation photo',icon:'camera',priority:22,x:n.x,z:n.z,y:n.y+1.41,r:3.54,
      run:snap,secondary:{label:'Later','icon':'stop',run:leave}})
  }
  return {before,offer,graduate,get visiting(){return !!visit}}
}
