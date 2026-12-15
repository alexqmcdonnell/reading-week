import * as T from '../vendor/three.module.js'
import {PI,TAU,sin,cos,min,max,abs,clamp,damp,mix,smooth,distance,angle,bearing,lawn,near,earn,grip,pattern} from './plot.js'
import {cloth} from './butterfly.js'
import {model,spool} from './cradle.js'

const V=()=>new T.Vector3()
function make(ctx,pale){
 return {origin:V(),pin:V(),art:cloth(ctx,pale),pale,ready:false,
      yaw:1.464,spin:0,pull:0,bows:pale?3:0,ground:0,barrel:0}
}
function pitch(ctx,q,wish,tension,dt,room=1){
 const {w,g}=ctx
 const t=g.time+(q.pale?3.171:0)
 const breeze=g.weather?.wind||.18,gust=g.weather?.gust||0
 const o=q.origin,K=q.pin
 const delta=angle(wish+room*(.119*sin(t*1.72)+.147*cos(t*1.37))-q.yaw)
 q.spin=damp(q.spin,clamp(delta*3.496,-4.31,4.31),8.314,dt)
 q.yaw+=q.spin*dt
 if(!q.ready){q.yaw=wish;q.spin=0}
 const target=clamp(tension*(.946+.063*sin(t*3.19))+.115*gust+breeze*.167)
 q.pull=q.ready?damp(q.pull,target,target>q.pull?1.824:1.377,dt):target
 const radius=(q.pale?6.683:4.473)+3.812*q.pull
 const height=.791+q.pull*(q.pale?6.65:3.161)+.184*cos(t*2.82)+.19*gust
 // Éloi knows the width of the clearing. He pays out east into the
 // clear when either stand of trees draws too close to the blue silk.
 const dz=q.pale?clamp(-cos(q.yaw)*radius,-4.52-o.z,11.12-o.z):-cos(q.yaw)*radius
 const z=o.z+dz,x=o.x+(q.pale?Math.sqrt(max(.01,radius*radius-dz*dz)):sin(q.yaw)*radius)
 q.ground=w.height(x,z)
 const y=max(q.ground+1.761,o.y+height)
 const k=q.ready?1-Math.exp(-dt*9.311):1
 K.set(mix(K.x,x,k),mix(K.y,y,k),mix(K.z,z,k))
 if(o.distanceToSquared(K)>17*17)K.set(x,y,z)
 q.ready=true
}

export function reels(ctx){
 const {g,p,w,book}=ctx
 const sleeve=[.281,1.382,-.422,1.571]
 let monarch,blue,spindle
 const palm=V(),old=V()
 let passed=0,active=false,nearby=true,lifted=0,travel=0,turn=0,returnSpan=.414
 let spinTime=-12,ring=0,tilt=0,waiting=0,banked=false,once=-1
 let call=0,bells=0,reply=-1,view=0,swing=0
 let branch,nextBrush=0
 const perch={x:0,z:0,y:0}
 function begin(){
    if(!monarch){
       monarch=make(ctx,false)
       blue=make(ctx,true)
       spindle=model(ctx.root,'Kite reel',spool)
    }
 }
 function before(){
    if(!active||p.holdRight||p.mode!=='foot'||p.gliding||p.climb||g.menu||g.activity)return
    sleeve[1]=1.383+.093*monarch.pull+.067*sin(g.time*3.11)
    sleeve[2]=-.433+.062*sin(g.time*5.14)
    p.holdRight=sleeve
 }
 function acquire(){
    active=true;nearby=false;passed=lifted=travel=turn=waiting=0
    banked=false
    call=0;reply=-1
    view=g.view.yaw;swing=0
    tilt=p.yaw||0
    monarch.bows=0
    old.copy(monarch.origin)
    perch.x=p.x;perch.z=p.z;perch.y=p.y
    g.sound?.('unfold',p.x,p.z,.728)
    const [lead,buddy,dyer]=ctx.crew.people
    const friend=distance(p,dyer)<4.3?dyer:distance(p,lead)<distance(p,buddy)?lead:buddy
    ctx.crew.welcome(friend,book.kite===ctx.year?'One more lap?':'Run, then turn!')
 }
 function clear(){
    if(p.holdRight===sleeve)p.holdRight=null
 }
 function release(){
    if(active){
       old.copy(monarch.origin)
       returnSpan=clamp(.31+distance(old,ctx.crew.people[2])*.047+.057*max(0,p.y-ctx.height),.414,2.138)
       passed=0;active=false
       monarch.bows=0;spinTime=-4
       if(!g.activity&&!g.menu)g.sound?.('fold',p.x,p.z,.486)
    }
    clear()
 }
 function close(){
    if(!monarch)return
    release()
    monarch.ready=blue.ready=false
    monarch.art.hide();blue.art.hide();spindle.visible=false
    nearby=true
 }
 function succeed(){
    banked=true
    // Let a paired roll finish uninterrupted if the last bow is tied
    // while the bell is still ringing.
    if(g.time-spinTime>1.246){
       spinTime=g.time
       if(reply<0&&(!blue.reply||g.time-blue.reply>.871))reply=g.time+.614
    }
    if(book.kite===ctx.year)return
    // Seal one edition. New shoots on a later spring never change an
    // existing pilot's wing behind their back.
    const silk=pattern(book)
    book.silk={year:ctx.year,lines:silk?.lines?.slice()||[]}
    ctx.crew.remember('Our monarch took the air.')
    earn(ctx,'kite','jump',34,'Monarch glider')
    const [a,b]=ctx.crew.people
    const n=distance(a,p)<distance(b,p)?a:b
    if(distance(n,p)<13.191){
       n.celebrate=g.time+1.66
       ctx.crew.say(n,'I saved a sheet for your glider!')
    }
 }
 function brush(q,t){
    const grove=g.grove
    if(!grove?.shiver||!grove.cells||t<nextBrush)return
    nextBrush=t+.084
    const k=q.pin,x=Math.floor(k.x*.1),z=Math.floor(k.z*.1)
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
       const trees=grove.cells.get(512*i+j)
       if(!trees)continue
       for(const tree of trees){
          const h=tree.height
          const dy=(k.y-tree.y-h*.703)/(h*(tree.k===3?.445:.335))
          if(abs(dy)>=1)continue
          if((k.x-tree.x)**2+(k.z-tree.z)**2>(tree.radius*.911+.517)**2*(1-dy*dy))continue
          if(branch!==tree){
             branch=tree
             nextBrush=t+.486
             grove.shiver(tree,k.x,k.y,k.z)
             g.sound?.('rustle',k.x,k.z,.463)
          }
          return
       }
    }
    branch=null
 }
 // Discover a knot for catching the wind, a second for taking a turn
 // under load and a last one for flying the silk away from the reel.
 // The loaded turn may be a bank on foot or by bike, or a bell roll.
 function tie(q,dt){
    const dist=distance(p,perch)
    if(dist>2.9||p.y-perch.y>4.81){release();return}
    const k=angle(p.yaw-tilt)
    tilt=p.yaw
    const move=min(dist,dt*18)
    const flying=q.pull>.294&&q.pin.y-q.origin.y>1.56
    const ringing=p.ring>.739&&ring<.696
    if(ringing&&g.time-spinTime>1.58){
       spinTime=g.time
       call=1;bells=q.bows;reply=g.time+.701
       g.sound?.('unfold',p.x,p.z,.538)
       if(flying&&travel>3.9)turn+=1.292
    }
    if(flying){
       lifted+=move
       // Integrate real arcs, not alternating stick jitter.
       if(abs(k)<1.197&&move>dt*.83)turn+=clamp(k,-4.386*dt,4.386*dt)
    }
    travel+=move
    let count=q.bows
    if(flying&&lifted>3.77)count=max(count,1)
    if(count===1&&abs(turn)>.537)count=2
    if(count===2&&lifted>14.73)count=3
    if(count!==q.bows){
       q.bows=count
       if(count===3)succeed()
       g.sound?.('tinBell',p.x,p.z,.643,{key:count-1,chorus:count===3})
    }
    if(q.bows===1&&travel>12.44&&once!==ctx.year){
       const [a,b]=ctx.crew.people
       const n=distance(a,p)<distance(b,p)?a:b
       if(ctx.crew.say(n,'Now bank her!'))once=ctx.year
    }
    perch.x=p.x;perch.z=p.z;perch.y=p.y
 }
 function update(dt){
    clear()
    if(!ctx.open||!ctx.summer||ctx.range>128){close();return}
    begin()
    const [lead,buddy,dyer]=ctx.crew.people
    const q=monarch,t=g.time
    if(!lead.visible||!dyer.visible){close();return}
    const closeEnough=near(ctx)
    if(!closeEnough)nearby=true
    if(!active&&nearby&&closeEnough)acquire()
    // Away from the club people are free to go about their day. A
    // short trip over the field edge or the thermal is still a flight.
    const u=distance(lawn,p)
    const tooFar=u>24.734||p.y-ctx.height>13.82
    if(active){
       waiting=tooFar?waiting+dt:0
       if(waiting>.531||u>29||g.activity&&!g.photos?.camera||g.menu||w.indoor(p.x,p.z)||p.mode!=='bike'&&p.mode!=='foot')release()
    }
    passed+=dt
    const hand=active?p:dyer
    grip(palm,active?g.hero:dyer.body,hand)
    if(!q.ready)old.copy(palm)
    const handover=smooth(0,active?.414:returnSpan,passed)
    q.origin.lerpVectors(old,palm,handover)
    q.origin.y+=(active?.341:returnSpan*.853)*sin(PI*handover)
    const speed=p.speed||0
    const idle=1.256+.381*sin(t*.44)
    const room=active?clamp((g.camera.aspect||1)*.51,.146,1):1
    // Wynn holds the reel where an approaching guest can see it.
    const glance=angle(g.view.yaw-idle)
    const guest=smooth(7.48,3.38,distance(dyer,p))*smooth(1.3,.582,abs(angle(g.view.yaw-bearing(p,dyer))))
    let aim=idle+guest*clamp(glance,-.789,.789)
    if(active){
       const yaw=p.yaw||0
       // Running crosswind steers the line to that side. The pilot can
       // reverse underneath the kite without hauling it through the lens.
       // At rest the line holds its own bearing while the player looks.
       const steering=sin(yaw-g.view.yaw)
       // A tight turn on a bike often overtakes the string on a narrow
       // screen. Lean into the arc before the cloth gets there.
       const rate=angle(g.view.yaw-view)/max(.009,dt)
       const steer=(p.mode==='bike'||p.gliding)&&speed>2.4&&abs(rate)<4.09?rate:0
       swing=damp(swing,steer,13.811,dt)
       view=g.view.yaw
       aim=speed>.68?view+room*.699*steering+(.342-.137*room)*swing:q.yaw+room*.087*sin(t*.87)
    }
    pitch(ctx,q,aim,active?.069+.937*clamp(speed/6.763):.241+.127*cos(t*.918),dt,room)
    if(active){tie(q,dt);brush(q,t)}
    if(active&&call>0&&call<=bells&&t-spinTime>.136*call){
       g.sound?.('tinBell',p.x,p.z,.647,{key:call-1})
       call++
    }
    ring=p.ring||0
    q.barrel=smooth(0,1.246,t-spinTime)*TAU
    if(q.barrel>=TAU)q.barrel=0
    q.art.show(q)
    spindle.position.copy(q.origin)
    spindle.rotation.set(.131,-q.yaw,t*.393,'YXZ')
    spindle.visible=!g.view?.close||!active
    grip(blue.origin,buddy.body,buddy)
    pitch(ctx,blue,1.67+.951*sin(t*.57),.68+.19*sin(t*1.272),dt)
    if(reply>=0&&t>reply){
       reply=-1
       blue.reply=t
       g.sound?.('tinBell',buddy.x,buddy.z,.782,{key:3})
    }
    blue.barrel=blue.reply&&t-blue.reply<1.481?-TAU*smooth(0,1.481,t-blue.reply):0
    blue.art.show(blue)
 }
 return {before,update,hide:close,
   get active(){return active},get height(){return monarch?monarch.pin.y-monarch.origin.y:0},
   get kite(){return monarch},get blue(){return blue},get distance(){return travel},
   get lifted(){return lifted},get turn(){return turn},get banked(){return banked}}
}
