import {stepInLane} from './walks.js'
import {plumage} from './plumage.js'
import {nesting} from './rookery.js'

const {hypot,sin,cos,atan2,min,max,PI,abs}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
const wrap=x=>atan2(sin(x),cos(x))
const names=['The Dean','Professor Poutine','Registrar','Toonie','Syllabus','Puck','Nanaimo','Chairgoose','Duff','Honours','Captain Raincoat','Dawn','Butter Tart','The Provost','Dr. Lake','Terry','Parka','Ada','Cedar','Nibs','Juniper','Gord','Thistle','Jasper','Wawa','Timbits','Maple','The Mayor','Gosling 101','Lou','Chip','Baffin','Alba','Tulip','Rocky','Marsh','Oat','Pip','Spruce','Tony','Fern','Alder','Lentil','Toque','Bruce','Agent 705','Mittens','Squish','Herbie','Clara','Sedge','Paddle','Beech','Moss','Clove','Waffles','Opal']
function landing(g,x,z,inWater){
  const w=g.world
  for(let i=0;i<40;i++){
    const radius=i*.42,a=i*2.4
    const u=x+cos(a)*radius,v=z+sin(a)*radius,y=w.height(u,v)
    if((y<0)!==inWater||!w.clear(u,v,.45,max(0,y))||w.indoor(u,v))continue
    if(!inWater&&(hypot(u-1,v-18.5)<2.3||hypot(u-1.8,v-21)<2.2))continue
    return {x:u,z:v,y:max(0,y)}
  }
}
function cove(g,angle){
  const w=g.world
  let u=46,v=850
  const x=cos(angle),z=sin(angle)
  if(w.shore(x*v,z*v)>0)return
  for(let i=0;i<15;i++){
    const m=.5*(u+v)
    if(w.shore(m*x,m*z)>0)u=m
    else v=m
  }
  return [x*(v+12),z*(v+12)]
}
export function senate(g,say,surprise){
  const w=g.world, rand=g.rng(0x1a455),birds=[],groups=[]
  const add=(x,z,count,aquatic=false)=>{
    const base=landing(g,x,z,aquatic)
    if(!base||groups.some(f=>hypot(f.x-base.x,f.z-base.z)<64))return
    const family={...base,id:groups.length,birds:[],leader:null,guide:-1,bell:-10,beat:0,
      lastYell:-10,next:12+rand()*20,swim:aquatic,phase:rand()*6.28,heading:rand()*6.28}
    groups.push(family)
    for(let j=0;j<count;j++){
      const x=base.x-j*.92,z=base.z+sin(j*1.97)*.65
      const spot=landing(g,x,z,aquatic)||base
      const i=birds.length
      const n={...spot,id:'goose-'+family.id+'-'+j,name:names[i%names.length],
        mode:'goose',role:i===0?'Dean of Students':'Canada goose',phase:rand()*6.28,
        lift:0,dean:i===0,flock:family,index:j,seed:i,velocity:0,speed:0,yaw:PI*.5,stride:rand()*7,
        size:i===0?1.36:1+rand()*.22,swim:aquatic,glance:0,graze:0,honk:0,flap:0,
        patchX:0,patchZ:0,patchY:0,patchUntil:0,patchNext:0,patchMode:'',flee:-5,pause:-5,echo:-1,scare:0,cheer:false,distance:1000,visible:false,action:null}
      family.birds.push(n)
      birds.push(n)
    }
    family.leader=family.birds[0]
  }
  add(2.5,11.6,6)
  for(const a of [.304,1.26,1.83,-2.7,-1.25,-.57]){
    const at=cove(g,a)
    if(at)add(...at,4,true)
  }
  // Each of the walks has its own resident gaggle. Prefer park edges.
  for(let i=0;i<4;i++){
    const a=i*PI*.5+.66
    const x=190*cos(a),z=181*sin(a)
    let best,cost=Infinity
    for(const path of w.paths)for(const p of path.points){
      if(w.height(...p)<.04||w.indoor(...p))continue
      const d=hypot(x-p[0],z-p[1])
      if(d<cost){cost=d;best=p}
    }
    if(best&&cost<120)add(best[0]+2,best[1]+2,4+i%2)
  }
  const rookery=nesting(g,birds,groups,call,say)
  const art=plumage(g.scene,max(1,birds.length))
  function call(n,vol=.74){
    // The nest sentinels acknowledge directly. The Senate on the lawn
    // sings the same one, two, three at the end of each delayed echo.
    if(n.nest&&n.flock.bell===g.time){
      n.replyAt=g.time
      n.replyBeat=n.flock.rings||3
    }
    n.honk=1
    n.flap=max(n.flap,.54)
    n.graze=0
    n.flock.lastYell=g.time
    if(n.distance<45)g.sound('honk',n.x,n.z,vol)
  }
  function lead(n,duration){
    for(const f of groups)if(f!==n.flock)f.guide=-1
    const f=n.flock
    if(g.time>f.guide){
      const {x,z}=g.player
      f.trail=[{x,z,d:0}]
      f.lastX=x;f.lastZ=z;f.distance=0;f.progress=0;f.retry=0;f.honkAt=0
    }
    f.guide=g.time+duration
    for(const m of f.birds){
      m.pause=-10
      m.flee=-5
      m.echo=g.time+.12+m.index*.195
    }
  }
  function ring(x,z){
    rookery.ring(x,z)
    for(const f of groups){
      const n=f.leader
      // A goose can hear the bicycle bell on final approach. Listen for
      // every audible stroke, even if the tail of the V is still aloft.
      if(!n||g.time-f.bell<.135)continue
      const close=hypot(x-n.x,z-n.z)<=16
      if(f.flight){
        if(g.time-f.flight.at<7.1||!close&&hypot(x-n.depart.x,z-n.depart.z)>16)continue
      }else if(!close)continue
      f.beat=g.time-f.bell>6?1:f.beat%3+1
      f.bell=g.time
      n.pause=g.time+1.2
      if(f.beat===3){
        lead(n,17)
        for(const m of f.birds){m.bellEcho=m.echo;m.replyBeat=3}
      }else{
        const next=f.birds[f.beat-1]||n
        next.replyBeat=f.beat
        if(f.flight){next.replyAt=g.time;call(next,.66)}
        else{
          next.echo=g.time+.27
          next.bellEcho=next.echo
        }
      }
    }
  }
  // The real tower bell sends the faculty up in a fly-by. Depart from and
  // return to each bird's own clear spot so a second peal cannot creep
  // the whole flock through a building.
  function peal(x=0,z=6,radius=45){
    let count=0
    for(const f of groups){
      if(!f.leader||f.flight||hypot(f.leader.x-x,f.leader.z-z)>radius)continue
      f.guide=-1
      f.flight={x,z,at:g.time}
      for(const n of f.birds){
        n.depart={x:n.x,z:n.z,y:n.y,yaw:n.yaw}
        n.action=null
        n.echo=-1
        count++
      }
      g.sound('wings',f.leader.x,f.leader.z,.95)
    }
    return count
  }
  function airborne(f,n,t,dt){
    const {x,z,at}=f.flight
    const age=t-at-n.index*.144
    const s=clamp(age/11.2,0,1),a=s*PI*2
    const ease=clamp(min(s,1-s)*5.2,0,1)
    const flank=(n.index%2===1?1:-1)*n.index*.65
    const xx=x+sin(a)*(13+flank),zz=z-4+cos(a)*(10+flank)
    const u=n.depart.x+(xx-n.depart.x)*ease
    const v=n.depart.z+(zz-n.depart.z)*ease
    if(age>0&&s<1){
      if(abs(n.x-u)+abs(n.z-v)>.001)n.yaw=wrap(n.yaw+clamp(wrap(atan2(u-n.x,n.z-v)-n.yaw),-dt*6,dt*6))
      if(age<.61&&age>dt)n.flap=1
      if(!n.cackle&&age>.37){
        n.cackle=true
        if(n.index%2===0)g.sound('honk',u,v,.82)
      }
      n.x=u;n.z=v;n.y=n.depart.y
      n.lift=clamp(min(s,1-s)*6.6,0,1)*(3.35+2.8*sin(a*.5)+.42*sin(n.phase+a))
      n.glance=.13*sin(a+n.phase)
      n.flap=.68+.31*cos(2*a+n.phase)
      n.graze=0;n.honk=.18
    }else{
      Object.assign(n,n.depart)
      n.lift=0;n.honk=0;n.flap=0;n.speed=0;n.cackle=false
    }
  }
  function talk(n,choice){
    if(n.nest)return rookery.talk(n)
    const f=n.flock
    let line
    if(choice&&n.action?.kind==='internal'){
      if(f.guide>g.time){f.guide=-1;line='Honk.'}
      else{lead(n,40);line=n.dean?'HONK!':'Honk honk!'}
      n.action=null
    }else{
      call(n)
      n.pause=g.time+1.8
      line=['Honk?','Ha-ONK!','Honk.','Hooooonk!'][n.seed%4]
      n.action={kind:'internal',label:f.guide>g.time?'Dismiss class':'Lead the parade'}
    }
    say(n,line,2.25)
    return line
  }
  // Each goose chases a different point on the same recent path. A queue
  // of followers chasing one another directly would cut every bend and
  // fall farther behind with each additional bird. At running speed they
  // skim the ground and use wingbeats to close the gap.
  function rehearsal(f,dt){
    const p=g.player,t=g.time
    const d=hypot(p.x-f.lastX,p.z-f.lastZ)
    if(p.gliding||p.airborneRoof||d>1.1+dt*26||(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))){
      f.guide=-1
      return
    }
    const path=f.trail
    f.distance+=d
    f.lastX=p.x;f.lastZ=p.z
    if(f.distance-path.at(-1).d>.29){
      path.push({x:p.x,z:p.z,d:f.distance})
      if(path.length>49)path.shift()
    }
    let i=path.length-1,keepingUp=0
    for(const n of f.birds){
      const spacing=2.15+1.29*n.index
      const mark=f.distance-spacing
      while(i>0&&path[i].d>mark)i--
      const start=path[i],end=path[i+1]||start
      const a=clamp((mark-start.d)/max(.01,end.d-start.d),0,1)
      // Form a staggered V in flight while leaving space for the rider.
      const flank=(p.speed>4?1:.2)*(n.index%2?1:-1)*n.index*.26
      const dx=(end.x-start.x)/max(.01,end.d-start.d),dz=(end.z-start.z)/max(.01,end.d-start.d)
      n.leadX=start.x+a*(end.x-start.x)-dz*flank
      n.leadZ=start.z+a*(end.z-start.z)+dx*flank
      if(mark<=0){
        const prev=f.birds[n.index-1]||p
        n.leadX=prev.x;n.leadZ=prev.z
      }
      if(hypot(n.x-n.leadX,n.z-n.leadZ)<4.65)keepingUp++
    }
    if(keepingUp>=4)f.progress=max(f.progress,f.distance)
    const profile=g.profile?.life
    if(profile&&!profile.parade&&f.progress>=15&&keepingUp>=4&&t>=f.retry&&typeof g.award==='function'){
      f.retry=t+8
      if(!g.profile.stamps?.parade&&g.award('social',65,0,'Honorary Dean','parade')===false)return
      profile.parade=true
      for(const n of f.birds)n.echo=t+.16*n.index+.08
      surprise(f)
    }
  }
  let nextDean=0
  function step(f,n,dt,time,nearby){
    const p=g.player
    const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz)
    const following=f.guide>time
    const leader=n.index===0
    const ahead=leader?null:f.birds[n.index-1]
    const bell=time-f.bell<1.6
    const wave=time*.36+n.phase,sway=sin(wave*.8)
    const forward=(p.vx||0)*dx+(p.vz||0)*dz
    if(n.echo>0&&n.echo<=time){
      if(n.echo===n.bellEcho)n.replyAt=time
      n.echo=-1
      call(n,n.index?.45:.8)
    }
    n.honk=max(0,n.honk-dt*3.6)
    n.flap=max(0,n.flap-dt*1.8)
    const v=p.speed||0
    const intrusion=min(8.2,(n.dean?1.41:n.swim?2.786:3.217)+.447*v)
    const sideDist=abs((p.vz||0)*dx-(p.vx||0)*dz)/(v||1)
    const welcome=n.dean&&!following&&!g.menu&&!g.activity&&p.mode==='foot'&&!p.gliding&&!p.airborneRoof&&
      !g.profile?.life?.parade&&d<6.59&&abs(n.y-p.y)<1.11&&p.z<17.82&&!w.indoor(p.x,p.z)
    if(welcome&&time>nextDean&&d>1.2&&p.speed<6.9&&time>f.lastYell+2.86){
      nextDean=time+37
      n.welcome=time+4.53
      n.pause=time+1.937
      call(n,.711)
      if(d>2.72)say(n,'Honk?',2.427)
      if(f.birds[1])f.birds[1].echo=time+.468
    }
    const bow=welcome&&n.welcome>time
    const surprised=d<.81&&v>4.8
    const startled=!bow&&!g.menu&&!p.gliding&&!p.airborneRoof&&!g.activity?.freeze&&
      (!following||surprised)&&(!bell&&n.pause<time||surprised)&&
      d<intrusion&&((forward>.073&&sideDist<1.694)||d<(n.dean?.826:2.372))
    // Riders also make the geese sidestep. Give visitors absolute priority
    // during a procession, and let them scatter the flock by sprinting at it.
    if(!following&&!startled&&n.flee+.2<time){
      for(const rider of nearby)if(rider.mode==='bike'){
        const a=n.x-rider.x,b=n.z-rider.z
        if(abs(a)>4||abs(b)>4||abs(n.y-rider.y)>1.8)continue
        const u=a*sin(rider.yaw)-b*cos(rider.yaw)
        const v=a*cos(rider.yaw)+b*sin(rider.yaw)
        if(u>-.5&&u<max(1,rider.speed*.68)&&abs(v)<.97){
          n.scare=rider.yaw+(v>0?1:-1)*1.37
          n.flee=time+.49
          n.flap=.62
          break
        }
      }
    }
    if(startled&&n.flee+.3<time&&abs(p.y-n.y)<2.8&&!w.indoor(p.x,p.z)){
      n.flee=time+(v>3?.912:.71+.103*(1+sin(n.phase)))
      n.wary=time+3.7
      const approach=v>3&&forward>0?atan2(p.vx,-p.vz):p.yaw
      const side=sin(approach)*dz+cos(approach)*dx>=0?1:-1
      n.scare=v>3&&forward>0?approach+1.37*side:atan2(dx,-dz)+.329*sin(n.phase)
      n.launch=time
      n.flap=.99
      if(time-f.lastYell>2&&v>2){
        call(n)
        if(d<16)g.sound('wings',n.x,n.z,.58)
      }
    }
    let tx,tz,stop=0
    if(following){
      tx=n.leadX;tz=n.leadZ
      stop=f.distance<2.15+1.29*n.index?(leader?1.74:.97):.06
    }else if(ahead){
      tx=ahead.x
      tz=ahead.z
      stop=following?.97:1.19
      if(!following){
        tx+=cos(wave*.45)*.64
        tz+=sin(wave*.61)*.71
      }
    }else{
      const radius=n.swim?14:5.2
      const heading=time*.159+f.phase
      tx=f.x+(sin(heading)-sin(f.phase)*.56)*radius
      tz=f.z+cos(heading*.79)*radius*.41
      stop=.62
    }
    let ax=tx-n.x,az=tz-n.z
    const distance=hypot(ax,az)
    if(distance>0){
      const smooth=max(0,distance-stop)/distance
      ax*=smooth;az*=smooth
    }
    for(const bird of f.birds)if(bird!==n){
      const a=n.x-bird.x,b=n.z-bird.z,d=a*a+b*b
      if(d<.91){
        const scale=(.91-d)*1.37/max(.025,d)
        ax+=a*scale;az+=b*scale
      }
    }
    if(d<1.16&&d>.05){ax+=dx/d;az+=dz/d}
    const target=hypot(ax,az)
    const grazing=!n.swim&&!following&&!bell&&n.honk===0&&time>n.flee&&(time+n.phase*1.9)%12<2.61
    let pace=min(target*1.45,following?3.35:distance>12?2.27:leader?.94:1.45)
    let yaw=target>.16?atan2(ax,-az):n.yaw
    if(following){
      pace=min(target*4.32,max(4,min(22,2.48+v*1.28)))
      if(pace>5&&time>f.honkAt){
        f.honkAt=time+5.7
        if(d<13)g.sound('wings',n.x,n.z,.36)
      }
    }
    if(grazing)pace=0
    if(bow){pace=0;yaw=atan2(-dx,dz)}
    if(!following&&(bell||time<n.pause)){
      pace=0
      yaw=atan2(p.x-n.x,n.z-p.z)
    }
    if(!following&&!bell&&time<n.wary&&d<4.81&&time>=n.flee){
      pace=0;yaw=atan2(-dx,dz)
    }
    const flee=time<n.flee
    if(flee){pace=n.swim?2.847:3.82;yaw=n.scare}
    if(pace<.12)pace=0
    const turn=dt*(flee?10.31:5.4)
    n.yaw=wrap(n.yaw+clamp(wrap(yaw-n.yaw),-turn,turn))
    // A quick pivot on the inside foot before pushing off. In particular,
    // never take three running steps into the approaching front wheel.
    if(flee)pace*=max(.032,cos(yaw-n.yaw))
    const speed=n.speed+(pace-n.speed)*(1-Math.exp(-dt*(flee?17:7)))
    const u=sin(n.yaw)*speed*dt,dv=-cos(n.yaw)*speed*dt
    if(speed>.01){
      const x=n.x,z=n.z
      stepInLane(w,n,u,dv,.24,time)
      const y=w.height(n.x,n.z)
      if((!n.swim&&y<n.y-.45)||y>n.y+.46||w.indoor(n.x,n.z)){
        n.x=x;n.z=z
        n.scare=n.yaw+1.57
        n.flee=time+.68
      }else{
        n.y=max(0,y)
        n.swim=y<-.06
      }
    }
    n.speed=speed
    const migration=clamp((speed-3.67)*.28,0,1)*(.89+.28*sin(wave*1.8))
    const hop=n.swim||!flee||n.launch==null?0:.23*sin(PI*clamp((time-n.launch-.15)*2.21,0,1))
    n.lift+=(max(hop,migration)-n.lift)*(1-Math.exp(-dt*(flee?14:5.3)))
    n.flap=max(n.flap,clamp(n.lift*4,0,1))
    n.stride=(n.stride+dt*(speed*6.8+2.5))%(2*PI)
    const dip=bow?max(0,sin((time-n.welcome+4.16)*4.11))*.539:0
    n.graze+=((bow?dip:grazing?1:0)-n.graze)*(1-Math.exp(-dt*8))
    n.glance=.28*sway
  }
  const cyclists=[]
  function update(dt,eye,shadow,nearby,inView){
    cyclists.length=0
    for(let i=0;i<nearby.length;i++)if(nearby[i].mode==='bike')cyclists.push(nearby[i])
    const p=g.player,t=g.time
    art.clear()
    for(const f of groups){
      const n=f.leader
      if(!n)continue
      const d2=(p.x-n.x)**2+(p.z-n.z)**2
      if(d2>3600)f.guide=-1
      const far=(eye.x-n.x)**2+(eye.z-n.z)**2>17161
      if(far&&d2>10404&&f.guide<t){
        if(!f.sleep)for(const bird of f.birds)bird.visible=false
        f.sleep=(f.sleep||0)+dt
        if(f.sleep<.58)continue
      }
      const elapsed=min(.6,(f.sleep||0)||(dt||0))
      f.sleep=0
      if(f.flight&&t-f.flight.at>11.5+f.birds.length*.144){
        for(const b of f.birds)if(b.depart){Object.assign(b,b.depart);b.lift=0;b.cackle=false;b.depart=null}
        f.flight=null
      }
      if(f.guide>t)rehearsal(f,elapsed)
      if(f.next<t){
        if(d2<900&&t-f.lastYell>9)call(n,.48)
        f.next=t+13+10*(1+cos(t+f.phase))
      }
      for(const bird of f.birds){
        bird.distance=Math.sqrt((eye.x-bird.x)**2+(eye.z-bird.z)**2)
        if(f.flight)airborne(f,bird,t,elapsed)
        else step(f,bird,elapsed,t,cyclists)
        bird.visible=bird.distance<(f.flight?131:g.quality===0?47:87)
        if(!bird.visible||inView&&!inView(bird,eye))continue
        art.show(bird,t)
        if(!bird.swim&&bird.lift<1.36)shadow(bird.x,bird.y,bird.z,.51*bird.size,.31*bird.size,bird.yaw)
      }
    }
    rookery.update(art,dt,eye,shadow,inView)
    art.flush()
  }
  return {birds,groups,update,ring,talk,peal,rookery}
}
