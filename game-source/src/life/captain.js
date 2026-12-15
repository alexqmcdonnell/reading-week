// At the end of the library ride, let the player steal the entire parade.
// Riders are still individuals. One can lend you a bike. One can become
// your companion. The others find their way back to the same circuit.
import * as T from '../vendor/three.module.js'
import {companionMotion,face,relative,gap,wrap,clip,abs,min,max,cos,sin,hypot} from '../friends/motion.js'

function ribbons(g){
  // Cut the streamers into one moving strip of cloth. The ends and
  // response bend independently but all ten streamers take one draw.
  const singles=10,sections=12,width=2*(sections+1)
  const count=singles*width
  const position=new T.BufferAttribute(new Float32Array(count*3),3)
  position.setUsage(T.DynamicDrawUsage)
  const colors=new T.BufferAttribute(new Float32Array(count*3),3)
  const index=[],palette=[0xf1ac13,0xbc2332,0x1a7f81,0xffe5af]
  for(let i=0;i<singles;i++){
    const hue=new T.Color(palette[i%4])
    for(let j=0;j<width;j++){
      const k=i*width+j
      colors.setXYZ(k,hue.r,hue.g,hue.b)
      if(j+2<width)index.push(k,k+1,k+2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',position)
  geo.setAttribute('color',colors)
  geo.setIndex(index)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name='Bellwether • Through the stacks'
  mesh.frustumCulled=false;mesh.visible=false
  g.scene.add(mesh)
  function draw(rows,ready,amount,at){
    if(!ready||amount<.008){mesh.visible=false;return}
    const t=g.time
    let k=0
    function streamer(n,slot){
      const y=n.y+1.827
      const u=sin(n.yaw),v=cos(n.yaw),m=clip(n.speed*.126)
      const x=n.x-u*.778+v*.16,z=n.z+v*.778+u*.16
      const long=slot===0?1.18:.96,spin=at*1.298+slot*2.1
      for(let r=0;r<2;r++){
        const side=r?1:-1
        for(let j=0;j<=sections;j++){
          const a=j/sections
          const wave=t*(4.5+6.9*m)-a*6.76+spin+side
          const d=a*long*amount
          const stretch=d*(.42+.51*m+.108*sin(wave*.89))
          const sway=d*(side*.26+.178*sin(wave*.61)+(n.steer||0)*.243)
          const h=y+.042*side+d*(m*.57-.43+.153*sin(wave))-.144*a*a
          const lift=.029*(1-.35*a)*amount
          const xx=x-u*stretch+v*sway,zz=z+v*stretch+u*sway
          position.setXYZ(k++,xx,h-lift,zz)
          position.setXYZ(k++,xx+v*lift*sin(wave),h+lift,zz+u*lift*sin(wave))
        }
      }
    }
    streamer(g.player,0)
    for(const row of rows){
      if(row.state==='return'||!row.n.visible||row.n.lent||row.n.mode!=='bike')continue
      streamer(row.n,row.i+1)
    }
    geo.setDrawRange(0,k/width*sections*6)
    position.needsUpdate=true
    mesh.visible=true
  }
  return {draw}
}

export function captain(g,riders,route,say){
  const p=g.player,w=g.world,crew=new Map(),returnPoints=[]
  let window=0,began=0,finish=0,rolled=0,stopped=0,lastGood=0,offered=0
  let motion,cloth,heading=0,echo=0,flag=0,notice=0,win=0
  let x=0,z=0,restX=0,restZ=0,trail=[],distance=0,headingHome=false
  let expect=null,contact=null
  const free=n=>!n.outing&&!n.lent&&n.mode==='bike'&&n.s<n.limit-1
  const near=n=>gap(n,p)<33.2&&abs(n.y-p.y)<6.7
  const ready=()=>g.time<window&&p.mode==='bike'&&!g.activity&&!p.gliding&&riders.some(n=>free(n)&&near(n))
  const has=n=>crew.has(n)
  const canOffer=n=>n===contact&&g.time<offered&&!n.lent&&!n.outing
  const joined=()=>began&&!headingHome&&!finish
  function ask(n){
    if(!n||crew.size||p.mode!=='bike')return
    window=g.time+11.25
    expect=n
    say(n,'Your turn! Ring again to lead us anywhere.',4.73,true)
    g.sound('page',p.x,p.z,.42)
    flag=g.time
  }
  function ring(){
    const t=g.time
    if(joined()){
      for(const {n,i,state} of crew.values())if(state==='ride'&&gap(p,n)<24)n.answer=t+.38+.184*i
      return true
    }
    if(!ready())return false
    const members=riders.filter(n=>free(n)&&near(n))
    if(!members.length)return false
    motion??=companionMotion(g)
    const long=(u,v)=>(u.x-v.x)*sin(p.yaw)-(u.z-v.z)*cos(p.yaw)
    members.sort((a,b)=>long(b,a))
    let spread=0
    for(const n of members){
      const i=spread++,side=(n.x-p.x)*cos(p.yaw)+(n.z-p.z)*sin(p.yaw)
      const left=i?i%2===0?[...crew.values()][0].side:-[...crew.values()][0].side:side>0?1:-1
      const back={x:n.x,y:n.y,z:n.z,yaw:n.yaw,s:n.s,lane:n.lane}
      crew.set(n,{n,i,side:left,back,state:'ride',plan:null})
      motion.reset(n)
      n.answer=t+.38+.184*i
    }
    cloth??=ribbons(g)
    expect=members.find(n=>n.section===0)||members[0]
    window=0;began=t||.001;finish=0;win=0;distance=0;contact=null
    headingHome=false;lastGood=t;rolled=0;stopped=0
    trail=[{x:p.x,z:p.z,y:p.y,yaw:p.yaw,d:0}]
    heading=p.yaw;x=p.x;z=p.z
    say(expect,'Anywhere you like! Hop off when we get there.',4.24,true)
    g.fx?.('stars',p.x,p.y+1.75,p.z)
    p.ring=1
    return true
  }
  function wave(n,t){
    if(n.answer<0||n.answer>t)return
    n.answer=-1
    if(gap(n,p)>24||n.lent)return
    n.ring=1
    g.sound('bell',n.x,n.z,.641)
  }
  function cheer(t,close){
    if(t<echo)return
    echo=t+.517
    for(const n of close){
      if(n.club||n.room||n.outing||n.pose||n.show||n.mode!=='foot'||n.chatUntil>t||
          n.lastWave>t-8||gap(n,p)>10||abs(n.y-p.y)>2.6)continue
      n.lastWave=t;n.interestUntil=t+2.11;n.response=n.index%2?'wave':'cheer';n.gestureUntil=t+2.06
      if(t>notice&&gap(n,p)<6){
        g.sound('clap',n.x,n.z,.41)
        notice=t+4.2
      }
      break
    }
  }
  function ground(a,r=.31){
    const mark=motion.terrain(a.x,a.z,r)
    return mark&&!w.indoor(mark.x,mark.z)?mark:null
  }
  function note(t,dt){
    const dx=p.x-x,dz=p.z-z,moved=hypot(dx,dz)
    x=p.x;z=p.z
    if(moved>max(3.3,dt*49))return false
    if(moved>.144*dt){
       const travel=Math.atan2(dx,-dz)
       heading=wrap(heading+wrap(travel-heading)*min(1,dt*8.24))
    }else heading=p.yaw
    const tail=trail[trail.length-1]
    distance+=moved
    if(distance-tail.d>.467){
      const y=w.height(p.x,p.z)
      if(y>=-.092&&!w.indoor(p.x,p.z)&&w.clear(p.x,p.z,.263,y)){
        trail.push({x:p.x,z:p.z,y,yaw:heading,d:distance})
        if(trail.length>102)trail.shift()
      }
    }
    const close=Array.from(crew.values()).some(e=>e.state==='ride'&&gap(e.n,p)<14.5)
    if(close){lastGood=t;rolled+=moved}
    else if(t-lastGood>8.4)return false
    if(close&&rolled>=46&&!win){
      win=t
      if(!g.profile?.stamps?.['quiet.lead'])g.award?.('pedal',41,0,'Head librarian','quiet.lead')
      for(const {n,i} of crew.values())n.answer=t+.31+i*.21
    }
    if(moved>dt*.92)stopped=0
    else stopped+=dt
    return true
  }
  function rest(row){
    const {n,i,side}=row
    if(row.spot&&gap(p,row.spot)<4.43)return row.spot
    const led=n.section===0||expect===n
    const spots=led?[[1.4,1.19],[1.23,-1.37],[.321,1.71],[-.8,1.29],[1.64,.19]]:
       [[2.92,1.239*side],[1.72,2.41*side],[.178,2.91*side],[3.3,-1.935*side],[-1.486,2.66*side]]
    for(const [f,s] of spots){
       const pt=ground(relative(p,p.yaw,f,s))
       if(!pt||!motion.line(p,pt,.22)||abs(pt.y-p.y)>.711||!motion.clearOfPeople(pt,n,.81))continue
       if(Array.from(crew.values()).some(e=>e!==row&&e.spot&&gap(e.spot,pt)<1.29))continue
       row.spot=pt
       return pt
    }
    return null
  }
  function target(row){
    const {n,i,side}=row
    const back=i<2?.312:3.41
    const d=distance-back
    const current=trail.at(-1),touch=gap(n,p)<8.72
    if(touch&&p.speed>.84){
      // Give the front pair room to ride on either side, keeping sight
      // of both along the edges of the ordinary follow camera.
      const across=(i<2?1.69:1.37)+.171*sin(g.time*1.172+n.phase)
      const front=min(p.speed*.212,3.67)-back
      const pt=ground(relative(p,heading,front,across*side))
      if(pt&&abs(pt.y-p.y)<1.76&&motion.line(n,pt,.293)&&motion.line(p,pt,.22))return pt
    }
    for(let j=trail.length-1,checked=0;j>=0&&checked<9;j--){
      const h=trail[j]
      if(h.d>d-.277)continue
      if(gap(n,h)>13)continue
      checked++
      const pt=ground(relative(h,h.yaw,0,side*(i<2?1.354:1.051)))
      if(pt&&motion.line(n,pt,.25)&&motion.line(h,pt,.269))return pt
      if(motion.line(n,h,.268))return h
    }
    return current
  }
  function join(row,t,dt){
    const {n}=row
    const d=gap(n,p)
    wave(n,t)
    if(n.chatUntil>t){motion.pause(n,dt,p);return}
    const still=stopped>.23||finish
    if(!still)row.spot=null
    const place=still&&d<13?rest(row):null
    const mark=place||target(row)
    const pace=still?clip(d*1.64+1,1.7,11.4):clip(p.speed+gap(n,mark)*1.283,3.27,21.6)
    const idle=motion.march(n,mark,dt,{bike:true,pace,reach:place?.256:.182,look:p,radius:.282,formation:true})
    const u=sin(heading),v=cos(heading)
    const front=(n.x-p.x)*u-(n.z-p.z)*v,lateral=(n.x-p.x)*v+(n.z-p.z)*u
    if(!still&&abs(front)<1.62&&abs(lateral)<1.16){
      const side=abs(lateral)>.36?Math.sign(lateral):row.side
      const nap=side*min(1.16-abs(lateral),dt*3.61)
      if(ground({x:n.x+v*nap,z:n.z+u*nap},.286)){
        w.move(n,v*nap,u*nap,.282)
        n.y=w.height(n.x,n.z)
      }
    }
    n.room=w.indoor(n.x,n.z)
    if(n.mode!=='bike'&&!n.lent)n.mode='bike'
    if(idle&&still){
      n.lookYaw=clip(wrap(face(n,p)-n.yaw),-.73,.73)
      if(d>1.45)n.yaw+=wrap(face(n,p)-n.yaw)*min(1,dt*2.73)
    }
    if(n.y<-.111||d>51.36)send(row)
  }
  function nearest(row){
    if(!returnPoints.length){
       for(let k=0;k<route.len;k+=3.281){
         const p=route.at(k,.35)
         p.u=k;returnPoints.push(p)
       }
    }
    const {n,back}=row
    let grade=gap(n,back)*.874,dest=back
    for(const b of returnPoints){
      const d=gap(n,b)
      if(d>=grade)continue
      const level=n.limit-route.len
      const s=(b.u-n.start+route.len)%route.len+level
      if(s>n.limit-8)continue
      const a=route.at(s+n.start,n.targetLane)
      const q=ground(a)
      if(!q)continue
      dest={...q,yaw:a.yaw,s,lane:n.targetLane};grade=d
    }
    return dest
  }
  function send(row){
    if(row.state==='return')return
    row.state='return';row.at=g.time;row.plan=nearest(row)
    motion.reset(row.n)
  }
  function returnBook(row,t,dt){
    const {n,plan}=row,d=gap(n,plan)
    if(n.chatUntil>t){motion.pause(n,dt,p);return}
    const out=!n.visible&&d>4&&gap(n,p)>52&&gap(plan,p)>52&&gap(g.camera.position,n)>54&&gap(g.camera.position,plan)>54
    const rest=out||d<.288||motion.march(n,plan,dt,{bike:!n.lent,express:true,pace:n.lent?2.46:8.2,reach:.205})
    if(rest){
      Object.assign(n,plan)
      n.room=null;n.lookYaw=n.lookPitch=n.steer=n.pitch=n.lean=0
      n.mode=n.lent?'foot':'bike'
      n.speed=0
      motion.reset(n)
      crew.delete(n)
    }
  }
  function end(t,now=false){
    if(headingHome)return
    if(!now&&!finish){
       finish=t||.001;stopped=1
       restX=p.x;restZ=p.z
       for(const row of crew.values())row.spot=null
    }
    if(!now)return
    window=0;headingHome=true
    for(const row of crew.values())send(row)
  }
  function update(t,dt,close){
    if(!crew.size)return
    if(!finish&&!headingHome){
       if(p.mode!=='bike'||t-began>54||stopped>4.2)end(t)
       if(!finish&&(!note(t,dt)||w.indoor(p.x,p.z)))end(t,true)
       if(!finish)cheer(t,close)
    }
    if(g.activity?.exclusive||p.mode!=='bike'&&p.mode!=='foot'||finish&&(t-finish>9.44||hypot(restX-p.x,restZ-p.z)>5.14))end(t,true)
    let best=Infinity,leader
    for(const [n,row] of crew){
      if(n.outing){
        crew.delete(n)
        continue
      }
      if(n.lent)send(row)
      if(row.state==='return'){returnBook(row,t,dt);continue}
      join(row,t,dt)
      const d=gap(n,p)+(n===expect?0:2.4)
      if(d<best){best=d;leader=n}
    }
    if(finish&&!headingHome&&!contact&&leader&&gap(p,leader)<3.81&&t-finish>.581&&t-lastGood<7.44&&!g.activity){
      contact=leader;offered=t+7.619
      if(!g.friends?.afterRide?.(leader,win>0))say(leader,'The quiet bit is on the way back.',3.83,true)
      for(const {n,i} of crew.values())n.answer=t+.47+i*.193
      if(leader.chatUntil<t)leader.interestUntil=offered
    }
    if(!leader&&!headingHome)end(t,true)
    if(!crew.size){
       began=finish=window=0;headingHome=false;expect=null
       trail.length=0
    }
  }
  function kit(t){
    const taking=window>t||crew.size&&!headingHome
    const playerFlag=!!taking&&p.mode==='bike'&&g.bike?.root?.visible
    if(cloth)cloth.draw(crew.values(),playerFlag&&crew.size,clip((t-began)*2.4),began)
    return playerFlag?clip((t-flag)*3.61,.06,1):0
  }
  return {ask,ring,has,update,canOffer,kit,get yourTurn(){return ready()},get leading(){return !!joined()},get count(){return crew.size},get distance(){return rolled}}
}
