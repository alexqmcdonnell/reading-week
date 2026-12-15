import {PI,sin,cos,min,max,angle,turn,wrap,gap,group,earth,mix,smooth,clamp,
 mould,gratitude,wake,motion} from './foundry.js'
import {plinth,bird,ballotBox} from './voter.js'

// Fold a route out of actual footsteps. If the player doubles back,
// the councillor walks the bend instead of skating through their shoes.
function trail(g){
 const w=g.world
 const queue=[]
 let length=0,written
 function clear(){
   queue.length=0;length=0;written=null
 }
 function mark(p,q){
   if(!written){
     written={x:q.x,z:q.z,y:0}
     queue.push(written)
   }
   const d=gap(written,p)
   if(d<.223)return
   const h=max(0,p.y-w.height(p.x,p.z))
   const b={x:p.x,z:p.z,y:min(2,h)}
   queue.push(b);length+=d;written=b
 }
 function read(q,dt,chick){
   if(queue.length<2)return 0
   const room=chick?2.82:1.87
   let amount=min(dt*17.7,dt*max(2.1,1.76*(length-room)),max(0,length-room))
   const moved=amount
   while(amount>0&&queue.length>1){
     const b=queue[1],d=gap(q,b)
     const delta=min(amount,d),u=clamp(delta/max(.001,d))
     q.x=mix(q.x,b.x,u);q.z=mix(q.z,b.z,u)
     q.jump=mix(q.jump,b.y,u)
     length-=delta;amount-=delta
     if(d<=delta+.001)queue.shift()
   }
   return moved
 }
 return {clear,mark,read,get length(){return length}}
}
export function motionCarried(g){
 const w=g.world,p=g.player
 const base=earth(w,-231.6,206.91),box=earth(w,-241.16,198.8)
 const yaw=2.002
 const cast=mould(g,'The Motion')
 const bell=plinth(cast,base,yaw)
 const ballot=ballotBox(cast,box,angle(box,base))
 const parent=group(cast.root)
 const voter=bird(cast,parent),chick=bird(cast,parent,true)
 const step=trail(g),little=trail(g)
 const spot=cast.shadow(parent,0,0,0,.389,.61)
 const kid=cast.shadow(parent,0,0,0,.134,.217)
 const plinthHeight=.848,boxHeight=1.29
 const home={...base,y:base.y+plinthHeight}
 const nest={x:base.x+.484*cos(yaw),z:base.z-.484*sin(yaw),y:home.y}
 const body=w.disc(base.x,base.z,.769,base.y-.22,base.y+2.434,'foundry')
 w.disc(box.x,box.z,.574,box.y-.24,box.y+1.26,'foundry')
 const q={...base,id:'vote',root:cast.root,voter:voter.root,box,update,ready:false,phase:'still'}
 const sound=wake(g,q,base,1.28,7.86)
 const birdPos={...home,jump:0,yaw,step:0},kidPos={...home,jump:0,yaw,step:0}
 let born=-12,left=-12,flyFrom,landing,phaseTime=0
 let throat=0,fold=0,nod=0,air=0,mouth=0,feet=0
 let young=false,winter=false,unstuck=0,pulse=-10,applaud=false,returning=null
 let reply=0,answered=false,call=-30,responded=-30,echo=-30
 const voice=(type='honk')=>{
   g.sound(type,birdPos.x,birdPos.z,.58)
   throat=g.time
 }
 function set(phase){
   q.phase=phase;born=g.time;phaseTime=0
 }
 function reset(){
   set('still');left=g.time
   Object.assign(birdPos,home,{jump:0,yaw,step:0})
   voter.root.position.copy(home);voter.root.rotation.y=yaw
   chick.root.position.copy(nest);chick.root.rotation.y=yaw+.155
   body.top=base.y+2.434
   kid.visible=chick.root.visible=spot.visible=false
   young=false;answered=false;unstuck=0
   call=responded=echo=-30
   step.clear();little.clear()
   air=feet=mouth=fold=nod=reply=0;throat=pulse=-20
 }
 reset();left=-8
 function fly(x,y,z,phase){
   if(phase==='return')returning=chick.root.position.clone()
   flyFrom={...birdPos}
   landing={x,y,z}
   set(phase)
   voice('wings')
 }
 function arrive(t,duration,height){
   const u=clamp(t/duration),b=smooth(0,1,u)
   const sine=sin(PI*u)
   birdPos.x=mix(flyFrom.x,landing.x,b)
   birdPos.z=mix(flyFrom.z,landing.z,b)
   birdPos.y=mix(flyFrom.y,landing.y,b)+sine*height
   return {u,b,sine}
 }
 function update(dt,d,open,tap){
   const t=g.time,isFresh=q.phase==='still'
   phaseTime=t-born
   ballot.stamp.visible=!!g.profile.stamps['casting.vote']
   if(!isFresh&&(!open||d>55)){
     if(d>55||g.menu||g.cinema)reset()
     else if(q.phase!=='return'){
       fly(home.x,home.y,home.z,'return')
       step.clear()
     }
   }
   const rang=sound.listen(d,open,tap,isFresh&&t-left>3.6)
   cast.root.visible=d<97||gap(g.camera.position,base)<100
   if(!cast.root.visible||isFresh&&d>41&&gap(g.camera.position,base)>41)return
   ballot.flag.rotation.y=.17*sin(t*3.79)+.12*cos(t*1.62)+motion(.617,t-responded)
   ballot.bell.rotation.z=motion(.638,t-responded)
   if(isFresh){
     young=g.season.key==='spring'||g.season.key==='summer'
     winter=g.season.key==='winter'
   }
   if(rang){
     set('wake')
     applaud=false;reply=0
     voice('gear')
   }
   const a=phaseTime,b=birdPos
   let spread=0,bend=.055,look=0,awake=0,hop=0,walk=0
   let face=yaw
   const thaw=motion(.42,sound.since)
   bell.rotation.x=thaw
   if(q.phase==='still'){
     // A stiff bronze bird. Very occasionally not quite as stiff.
     bend=.065+.041*thaw
     look=motion(.169,sound.since)*clamp(wrap(angle(b,p)-yaw),-1,1)
   }else if(q.phase==='wake'){
     const r=smooth(0,.312,a)
     awake=r
     bend=.571*sin(PI*smooth(.025,.663,a))
     spread=.31*r+.16*sin(a*5.924)
     look=clamp(wrap(angle(b,p)-yaw),-1.06,1.06)*r
     if(a>.27&&!reply){voice();sound.call();reply=1}
     if(a>.74){
       const toYou=angle(b,p)
       let dir=gap(b,p)<2.91?toYou+1.34:toYou
       let x=b.x+sin(dir)*1.825,z=b.z+cos(dir)*1.825
       if(!w.clear(x,z,.346,w.height(x,z))){dir=yaw;x=b.x+sin(dir)*1.825;z=b.z+cos(dir)*1.825}
       fly(x,w.height(x,z),z,'down')
       body.top=base.y+plinthHeight
     }
   }else if(q.phase==='down'){
     const {u,sine}=arrive(a,.721,.73)
     awake=1;spread=.4+.6*sine;hop=sine
     face=angle(flyFrom,landing)
     if(u>=1){
       set('follow')
       Object.assign(kidPos,b)
       voice('stamp')
       reply=0
     }
   }else if(q.phase==='follow'){
     awake=1
     const old={x:b.x,z:b.z}
     step.mark(p,b)
     const moved=step.read(b,dt)
     if(moved<dt*.16){
       unstuck+=dt
       b.jump=max(0,b.jump-dt*4.321)
     }
     else unstuck=0
     const speed=moved/max(.001,dt)
     const flapping=smooth(3.6,7.381,speed)
     const oldStep=b.step
     b.step+=moved*(winter?.92:3.64)
     if(winter&&speed>2.34&&speed<7.49&&Math.floor(oldStep/PI)!==Math.floor(b.step/PI))
       g.sound('iceCarve',b.x,b.z,.343)
     face=moved>.0001?angle(old,b):angle(b,p)
     const hello=gap(b,p)
     if(tap&&hello<9.7&&t-pulse>1.18){
       pulse=t
       if(t-responded>3.22)call=t+.734
       voice()
     }
     // It can imitate a hop on the spot, too. The gosling is always
     // half a beat behind. A bell gets a reply from the ballot box.
     if(!p.grounded&&p.speed<1.27&&p.vy>3.35&&hello<5&&t-echo>.627)echo=t+.158
     if((unstuck>2&&!answered||call>0&&t>=call)&&d<21){
        answered=true
        responded=t
        call=-30
        const pt=ballot.pitch
        g.sound('ring',pt.x,pt.z,.77)
        g.fx?.('ring',pt.x,pt.y,pt.z)
     }
     if(unstuck>1.335){
       face=angle(b,box)
       look=clamp(wrap(angle(b,p)-face),-1.063,1.063)*smooth(0,.8,sin(t*3.02))
       bend=.19*sin(t*3.3)
     }else if(speed<.49){
       bend=.61*smooth(0,1,sin(3*t))
     }
     const hopTime=clamp((t-pulse)/.42)
     const leap=max(sin(hopTime*PI),sin(PI*clamp((t-echo)/.495)) * 1.31)
     const floor=w.height(b.x,b.z)
     const blocked=!w.clear(b.x,b.z,.164,floor)
     let rise=max(b.jump,leap*.41,flapping*.85,blocked?1.318:0)
     if(winter&&!blocked&&rise<1.04)rise=leap*.41
     b.y=max(floor,mix(b.y,floor+rise,clamp(dt*11.91)))
     walk=smooth(.07,2.631,speed)*(1-flapping)*(winter?.28:1)
     spread=max(flapping,.82*leap,.74*b.jump,winter?smooth(1,3,speed)*.61:0)
     hop=smooth(.049,.519,b.y-floor)
     if(a>1.13&&(gap(p,box)<4.844&&gap(b,box)<7.12||gap(b,box)<2.93)){
       fly(box.x,box.y+boxHeight,box.z,'vote')
       reply=0
     }else if(step.length>22||p.mode==='swim'||w.indoor(p.x,p.z)||gap(b,home)>31||t-born>76){
       fly(home.x,home.y,home.z,'return')
     }
   }else if(q.phase==='vote'){
     const {u,sine}=arrive(a,1.314,1.51)
     face=angle(flyFrom,box)+sine*.24;spread=.14+.86*sine;hop=sine
     awake=1
     if(u>=1){
       set('sit')
       g.sound('gear',box.x,box.z,.63)
       g.fx?.('ring',box.x,b.y+.021,box.z)
     }
   }else if(q.phase==='sit'){
     awake=1
     face=angle(b,p)
     b.y=box.y+boxHeight-.221*smooth(.063,.41,a)
     bend=1.09*sin(PI*smooth(.104,1.203,a))-.147*smooth(1.17,1.61,a)
     look=.413*motion(1,a-1.198)
     if(!applaud&&a>1.283){
       applaud=true;voice()
       if(open&&gap(box,p)<17)gratitude(g,box,'vote','social','Motion carried','Still undecided.','Quorum, eh?')
     }
     if(a>=5.23||a>1.64&&tap||gap(box,p)>17)fly(home.x,home.y,home.z,'return')
   }else if(q.phase==='return'){
     const {u,sine}=arrive(a,1.18+gap(flyFrom,home)*.053,2.91+gap(flyFrom,home)*.134)
     face=turn(angle(flyFrom,home),yaw,smooth(.514,.927,u))
     spread=.053+.947*sine;hop=sine;awake=smooth(1,.64,u)
     if(u>=1)reset()
   }
   const vocal=sin(PI*clamp((t-throat)/.349))
   feet=mix(feet,walk,clamp(16*dt))
   fold=mix(fold,clamp(spread),clamp(10*dt))
   nod=mix(nod,bend,clamp(13*dt))
   mouth=mix(mouth,vocal,clamp(23*dt))
   air=mix(air,hop,clamp(dt*21))
   b.yaw=turn(b.yaw,face,dt*min(18,8.69+feet*6))
   voter.root.position.set(b.x,b.y+(winter?.094:0),b.z)
   voter.root.rotation.y=b.yaw
   voter.pose(t,b.step,feet,fold,air,look,nod,mouth,awake,winter)
   const ground=w.height(b.x,b.z)
   spot.visible=gap(b,home)>.697&&gap(b,box)>.521&&b.y-ground<2.6
   if(spot.visible){
     spot.position.set(b.x,ground+.044,b.z)
     spot.rotation.y=b.yaw
   }
   cast.sheen((q.phase==='sit'?.841:.16)*awake+thaw*thaw)
   const following=q.phase==='follow'||q.phase==='vote'||q.phase==='sit'
   if(young){
    const size=g.season.key==='summer'?.567:.428
    chick.root.scale.set(size*1.06,size*.91,size*1.06)
    if(following){
     const old={x:kidPos.x,z:kidPos.z}
     little.mark(b,kidPos)
     const moved=little.read(kidPos,dt,true)
     kidPos.step+=moved*7.126
     const speed=smooth(0,.073,moved)
     const yaw=angle(moved>.001?old:kidPos,moved>.001?kidPos:b)
     kidPos.yaw=turn(kidPos.yaw,yaw,dt*8)
     const ascent=sin(PI*clamp((t-echo-.173)/.454))
     const height=w.height(kidPos.x,kidPos.z)
     kidPos.y=height+.343*ascent
     const lag=q.phase==='follow'?smooth(.15,.832,a):1
     chick.root.position.lerpVectors(nest,kidPos,lag)
     chick.root.position.y+=.612*sin(PI*lag)
     chick.root.rotation.y=kidPos.yaw
     chick.pose(t*1.542,kidPos.step,speed,max(ascent,sin(PI*lag),fold*.815),max(ascent,air*.588),0,0,vocal)
     kid.position.set(kidPos.x,height+.041,kidPos.z)
     kid.rotation.y=kidPos.yaw
    }else if(q.phase==='return'&&returning){
     const u=smooth(.117,1.18+gap(flyFrom,home)*.053,a)
     chick.root.position.lerpVectors(returning,nest,u)
     chick.root.position.y+=2.677*sin(PI*u)
     chick.root.rotation.y=turn(angle(returning,nest),yaw+.155,u)
     chick.pose(t*1.36,kidPos.step,0,sin(PI*u),sin(PI*u),0,0,vocal)
    }else{
     chick.root.position.copy(nest)
     chick.pose(t,0,0,0,0,thaw*.33,.083,0,awake*.52)
    }
   }
   kid.visible=young&&following
   chick.root.visible=young
 }
 update(0,999,false,null)
 return q
}
