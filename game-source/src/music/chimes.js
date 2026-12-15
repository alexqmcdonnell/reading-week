import * as T from '../vendor/three.module.js'
import {mix,smooth,clamp} from '../shore.js'
import {height,carillon,notes} from './carillon.js'
import {chickadee} from './chickadee.js'
import {firstAir} from './firstair.js'

const {sin,cos,PI,hypot,atan2,abs,exp,min,max}=Math
const gap=(a,b)=>hypot(b.x-a.x,b.z-a.z)
const angle=a=>atan2(sin(a),cos(a))
// South-east, south-west, north-west and north-east lawns, in the
// grass outside both the paved and informal paths through the quad.
const lawns=[[8.91,18.74],[-11.83,18.89],[-7.13,-9.48],[7.13,-9.48]]
const ledger='music.birds'
function score(record){
  return typeof record==='string'&&/^[0-3]{1,4}$/.test(record)&&new Set(record).size===record.length?record:''
}
function unplayed(stops,from){
  let next,dist=Infinity
  for(const q of stops){
    if(q.known)continue
    const d=gap(q,from)
    if(d<dist){next=q;dist=d}
  }
  return next
}
function overhead(q){
  return {x:q.x,y:q.y+height+.194,z:q.z}
}
function journey(a,b,t){
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
  // Swing in towards Clock Walk on the two long runs. That keeps the
  // song in view all the way past the thick trunks of the big maples.
  const curve=abs(dz)>16&&a.x*b.x>0?-Math.sign(a.x)*8.29:0
  return {a,b,dx,dz,curve,at:t,duration:1.416+.076*d}
}
function fly(f,t,pos){
  const {a,b,dx,dz,curve,at,duration}=f
  const u=clamp((t-at)/duration)
  const s=mix(u,smooth(0,1,u),.708),chord=sin(PI*s)
  const turn=cos(PI*s)*PI*curve
  pos.x=mix(a.x,b.x,s)+curve*chord
  pos.y=mix(a.y,b.y,s)+chord*(.556+.184*sin(3*PI*s))+.124*sin(PI*4*u)
  pos.z=mix(a.z,b.z,s)-.35*chord
  return {yaw:atan2(-dx-turn,-dz+.35*PI*cos(PI*s)),bank:-.036*curve*chord,u}
}

export function chimes(g){
  const p=g.player,w=g.world,records=g.profile.records??={}
  let song=score(records[ledger])
  const stops=lawns.map(([x,z],key)=>{
    const known=song.includes(key),y=w.height(x,z)
    const yaw=atan2(-x,-z)
    w.disc?.(x,z,.137,y,y+height,'soft')
    return {x,y,z,key,yaw,known,lit:known?-10:Infinity,hit:-10,sounded:-10,called:-10,stress:0}
  })
  // Restore the same next perch on a new page, including a partial
  // performance. Only the order of the four notes needs saving.
  const latest=song?stops[song.at(-1)]:stops[0]
  let home=unplayed(stops,latest)||latest
  const scene=g.scene&&g.camera||null
  const art=scene&&carillon(g,stops),pip=scene&&chickadee(g),staff=scene&&notes(g)
  const dance=firstAir(g,staff)
  const spot=new T.Vector3(),upright=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI*.5)
  let lastTap=-10,attention=-10,guide=null,music=[],landed=-10,chirped=-10,arrival=-10
  let page=null,seen=-9,onBoard=-10,marker=null,flight=null,yaw=home.yaw+PI,clue=0
  const complete=()=>song.length===4
  const garden=g.bikes?.racks?.find(r=>r.state.rack==='gardenRack')
  let oldBike=null,nextBell=0,lastOld=-1
  let hour=Math.floor(g.hour??0),evening=null

  function outside(){
    return !g.menu&&!g.activity&&!p.airborneRoof&&!p.gliding&&!g.glider?.flying&&
      (p.mode==='foot'||p.mode==='bike')&&p.grounded&&!w.indoor(p.x,p.z)
  }
  function nearby(x,z,r){
    if(abs(x)>22||z< -18||z>28)return
    let near
    for(const q of stops){
      const d=hypot(q.x-x,q.z-z)
      if(d<r&&abs(p.y-q.y)<1.02){near=q;r=d}
    }
    return near
  }
  function chirp(q,call,flying){
    chirped=g.time
    g.sound('tinBird',q.x,q.z,flying?.938:.67,{call,flight:flying})
  }
  function strike(q,stress=1){
    q.hit=g.time;q.stress=stress
  }
  function five(t){
    // The clock plays this round at five. The instruments in the
    // garden answer as well, even with the speaker switched off.
    const now=Math.floor(g.hour??0)
    if(now!==hour){
      if(now===17&&hour===16&&complete())evening={at:t,index:0}
      hour=now
    }
    if(!evening)return
    const intervals=[.018,.348,.822,1.37]
    if(t-evening.at>=intervals[evening.index]){
      const q=stops[song[evening.index++]]
      strike(q,.828)
      q.sounded=t
      if(gap(q,p)<45)g.fx('ring',q.x,q.y+1.997,q.z)
      if(evening.index===4)evening=null
    }
  }
  function sing(q,perform){
    const now=g.time
    music.length=0
    // Let the player's thumb bell sound before the answering strike.
    music.push({at:now+.24,q,key:q.key})
    if(perform){
      const delays=[.878,1.154,1.542,2.074]
      for(let j=0;j<4;j++){
        const b=stops[song[j]]
        music.push({at:now+delays[j],q,key:b.key,chorus:true})
      }
    }
  }
  // The co-op's first bike still lends a hand. Its bent bell will
  // answer a newcomer or the approaching guide, even away from home.
  function answer(t){
    const borrowed=g.loan?.rack==='gardenRack'
    const bike=borrowed?g.loan:garden?.state
    if(oldBike&&t>nextBell){
      oldBike.ring=clamp(1-(t-nextBell)*2.7)
      if(!oldBike.ring)oldBike=null
    }
    if(!bike||bike.hidden||borrowed&&p.mode==='bike'||lastOld===g.day||p.mode!=='foot')return
    const dx=p.x-bike.x,dz=p.z-bike.z
    if(dx*dx+dz*dz>74||abs(p.y-bike.y)>2.6||!outside()||g.nav&&!g.nav.bike)return
    if(t<2||g.time-lastTap<.63||g.time-chirped<.45)return
    const a=bike.yaw,x=bike.x+.194*cos(a)+.489*sin(a),z=bike.z+.194*sin(a)-.489*cos(a)
    if(w.boom&&w.boom(p.x,p.y+1.32,p.z,x,bike.y+1.099,z,.03)<hypot(p.x-x,p.z-z)-.2)return
    lastOld=g.day
    oldBike=bike;nextBell=t
    g.fx('ring',x,bike.y+1.099,z)
    g.sound('bentBell',x,z,1)
  }
  function hear(q){
    if(g.time-q.called<1.19)return
    q.called=g.time
    const newNote=!q.known
    if(newNote){
      q.known=true;q.lit=g.time+.245
      song+=String(q.key)
      records[ledger]=song
    }
    sing(q,complete())
    // No timer, prescribed first note or penalty for wandering off.
    // A bird on the next bracket is a suggestion. Any chime will do.
    const next=unplayed(stops,q)||q
    const a=flight?{...spot}:overhead(home)
    guide=next
    const b=overhead(q)
    if(gap(a,b)>.53){
      flight=journey(a,b,g.time+.085)
      flight.duration=min(1.66,flight.duration)
      flight.via=q
    }else{
      flight=null;home=q
      if(next!==q)flight=journey(b,overhead(next),g.time+.611)
      else arrival=g.time+.578
    }
    if(!newNote)return
    if(complete()){
      g.award('music',72,0,'The four chickadees',ledger)
      clue=g.time+3.78
    }else g.save()
  }
  function response(){
    if(!complete()||p.mode!=='foot'||g.nav?.racing||g.nav?.outing||g.nav?.guide||!outside())return false
    const bike=g.bikes?.closest?.(p)
    if(!bike||!Number.isFinite(bike.x)||!Number.isFinite(bike.z))return false
    marker={x:bike.x,z:bike.z,y:bike.y??w.height(bike.x,bike.z)}
    // When it's right behind you a chirp at the saddle is enough.
    // Otherwise let the campus map do its usual fold and launch.
    if(gap(marker,p)<1.86){
      chirp(marker,2,true)
      g.fx('ring',marker.x,marker.y+1.05,marker.z)
    }else{
      g.bikes.find(bike)
    }
    return true
  }
  function ring(x=p.x,z=p.z){
    if(!outside()){lastTap=-10;return}
    const now=g.time
    const double=now-lastTap>.16&&now-lastTap<=1.1
    const greet=g.life?.ringUsedAt===now
    lastTap=greet||double||p.mode==='bike'?-10:now
    dance.ring(double||greet)
    // Friends' answering wave gets first refusal on a double ring.
    if(double&&!greet&&response())return
    const stop=nearby(x,z,7.32)
    if(stop)hear(stop)
  }
  function offer(){
    dance.offer()
    if(p.mode!=='foot'||p.speed>3.75)return
    const q=nearby(p.x,p.z,3.24)
    if(!q||!outside()||g.time-q.called<1.29)return
    g.offer({id:'chime'+q.key,label:complete()?'Play our song':q.known?'Call the bird':'Ring the chime',
      icon:'bell',x:q.x,z:q.z,y:q.y+1.82,r:3.24,priority:9,through:true,
      run:()=>g.bikes.ring()})
  }
  function plane(obj){
    if(!complete())return
    if(g.time-seen>.166||!page)onBoard=g.time
    seen=g.time;page=obj
  }
  function ride(dt,t){
    const age=t-onBoard
    if(t-seen>.097||!page?.visible)return false
    // Her feet follow the rolling keel. She alights from starboard and
    // sometimes looks over her shoulder to check that you're still there.
    const {root}=pip,size=page.scale.x
    const a=smooth(.087,.539,age),flap=1-a
    if(age<.077||size<.028){root.visible=false;return true}
    if(chirped<onBoard)chirp(page.position,2,true)
    root.visible=true
    root.scale.setScalar(size*.781*smooth(.074,.286,age))
    root.position.set(.5*flap,.107,.141+.426*flap).multiplyScalar(size).applyQuaternion(page.quaternion).add(page.position)
    root.quaternion.copy(page.quaternion).multiply(upright)
    const look=smooth(.73,.945,sin(age*1.28))
    root.rotateY(look*.925)
    pip.pose(dt,flap,look*.893,0,smooth(.377,.501,age)*smooth(.71,.501,age))
    return true
  }
  function move(dt,t){
    if(pip&&ride(dt,t))return
    if(page){
      if(marker&&p.mode==='foot'&&gap(marker,p)<4.2){
        g.fx('ring',marker.x,marker.y+.954,marker.z)
        chirp(marker,2,false)
      }
      page=marker=null
    }
    const journeying=flight&&t>=flight.at
    let bank=0,air=0,heading=home.yaw+PI,look=0
    if(journeying){
      const pose=fly(flight,t,spot)
      if(!flight.sang){
        flight.sang=true
        chirp(spot,flight.via?2:0,true)
      }
      heading=pose.yaw
      bank=pose.bank
      air=smooth(0,.055,pose.u)*smooth(1,.921,pose.u)
      if(air>.3)staff?.trail(spot.x,spot.y-.063,spot.z)
      if(pose.u===1){
        home=flight.via||guide
        landed=t
        if(home!==guide){
          flight=journey(overhead(home),overhead(guide),t+.586)
        }else{
          flight=null
          if(!complete()){
            arrival=t+.097
            g.fx('ring',home.x,home.y+2.022,home.z)
          }
        }
      }
    }else{
      if(!flight&&t>=arrival&&arrival>0){
        arrival=-10;chirp(home,1,false)
      }
      if(!pip)return
      spot.set(home.x,home.y+height+.194,home.z)
      const near=gap(p,home)<7.91
      if(near){
        const facing=atan2(home.x-p.x,home.z-p.z)
        heading+=clamp(angle(facing-heading),-.98,.98)
        look=clamp(angle(facing-heading),-.827,.827)
      }
      const hop=t-chirped
      if(hop>0&&hop<.296)spot.y+=.087*sin(PI*hop/.296)
    }
    if(!pip)return
    const {root}=pip
    root.visible=spot.distanceToSquared(g.camera.position)<3844
    if(!root.visible)return
    yaw+=angle(heading-yaw)*(1-exp(-10*dt))
    root.position.copy(spot)
    root.rotation.set(0,yaw,bank,'YXZ')
    root.scale.setScalar(1)
    const settle=t-landed
    pip.pose(dt,air,look,smooth(.577,.282,t-chirped),settle<.232?sin(PI*settle/.232):0,bank)
  }
  function update(dt){
    const t=g.time
    dance.update(dt)
    answer(t)
    five(t)
    while(music[0]?.at<=t){
      const {q,key,chorus}=music.shift()
      strike(q,chorus?.684:1)
      if(chorus&&stops[key]!==q)strike(stops[key],.81)
      stops[key].sounded=t
      g.sound('tinBell',q.x,q.z,chorus?.896:1.26,{key,chorus})
      g.fx('ring',q.x,q.y+1.997,q.z)
    }
    if(clue&&t>clue){
      clue=0
      if(!g.activity&&!g.menu&&!(g.message?.until>t)&&gap(p,home)<38)
        g.notice('Two rings on foot. Pip finds bikes.',3.185)
    }
    const riding=p.mode==='bike'
    const nearbyHome=!complete()&&!flight&&t-attention>29&&t-chirped>7.9&&
      gap(p,home)<(riding?10.9:6.92)&&(riding||p.speed<5.7)&&outside()&&!g.race?.active
    if(nearbyHome){
      attention=t;chirp(home,2,false)
      strike(home,.387)
      g.fx('ring',home.x,home.y+2.056,home.z)
    }
    move(dt,t)
    staff?.update(t)
    art?.update(t,g.light<.37)
  }
  return {ring,plane,offer,update,stops,get friends(){return complete()},get playing(){return music.length>0},
    dance,before:dance.before,toggleHeadphones:dance.toggleHeadphones}
}
