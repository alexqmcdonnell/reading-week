// Warm Seats is a club of three, which is why there are always four cups.
// Members own their Yearbook signatures and appear on the same guest list
// in rehearsal, on the walk over and beside the fire.
import * as T from '../vendor/three.module.js'
import {hypot,atan2,sin,cos,min,max,abs,exp,smooth,clip,mix} from '../fieldwork/art.js'
import {wrap} from '../life/walks.js'
import {anticipate,stepAside} from '../life/courtesy.js'
import {actor} from '../actors.js'
import {limbs} from '../actors/outfits.js'
import {guitar,special} from './rehearsal.js'
import {fork} from './mallow.js'

const pair={
 autumn:[['When’s that essay due?','Before the last leaf falls.'],['Pass the spoons?','I’m playing them.']],
 winter:[['Can you tune with mitts on?','I call this key January.'],['See Orion’s belt?','Your cocoa’s fogged up my glasses.']],
 spring:[['A wee bit more maple?','That was half a tree.'],['First frog of spring!','That was my chair.']],
 summer:[['I packed the bug spray.','Did they like it?'],['A loon in B flat.','Give them my part.']]
}
const hostLines={
 autumn:['Apple crisp, with proper crumbs.','My gran soloed on spoons.'],
 winter:['Bit of mint in the chocolate.','My eyelashes froze together.'],
 spring:['Try it with the maple butter.','I keep the first run for friends.'],
 summer:['I picked these by the ropes.','Gull got the first batch.']
}
const artist=[
 ['First year I played to a moth.','Encore? Ring in any time.','This capo was a binder clip.'],
 ['Turn it for an even toast.','There’s gold under the sugar.','Dark ones? Save those for me.']
]
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const towards=(n,p)=>atan2(p.x-n.x,n.z-p.z)
const east=limbs[1].hand
const west=limbs[0].hand
const people=[
 ['emi','Emi Lam',15,'Warm Seats · Percussion'],
 ['oran','Oran Leduc',18,'Warm Seats · Guitar'],
 ['imani','Imani Owusu',38,'Warm Seats · Kitchen']
]
function walk(s,n,log,j,near,depart){
 // Come round the outside of the circle. Nobody cuts through the fire.
 const [x,z]=s.guest
 const bearing=atan2(s.x-x,z-s.z),off=[0,1.21,-1.16][j]
 const dx=x-s.x+off*cos(bearing),dz=z-s.z+off*sin(bearing)
 const a=dx*s.c+dz*s.d,b=dz*s.c-dx*s.d
 const start=atan2(-a,b),d=hypot(a,b)
 const heading=wrap(log.a-start)
 const angle=start+heading*smooth((near-.214)/.668)
 const r=mix(d,2.826,smooth(near/.315))-smooth((near-.84)/.16)*(2.826-log.r)
 const bend=smooth((near-.175)/.102)*(1-smooth((near-.809)/.136))
 const yaw=angle-(heading>0?1.571:-1.571)*bend
 const u=-sin(angle)*r,v=cos(angle)*r
 s.point(u,s.height(u,v),v,n)
 n.yaw=s.yaw+yaw+(depart?Math.PI:0)
}
export function club(g,heat){
 const p=g.player,w=g.world
 const cast=people.map(([id,name,seed,role],j)=>{
   const n={id:'hearth-'+id,name,seed,role,index:1618+j,
     visiting:true,mode:'seat',pose:'seat',x:0,y:0,z:0,yaw:0,
     grounded:true,lookYaw:0,lookPitch:0,visible:false,speed:0,run:0,stride:0,slot:{},
     speaking:-1,gesture:'',interestUntil:-1,calls:0,holdRight:null,holdLeft:null}
   g.life.visitors.push(n)
   return n
 })
 const [host,musician,chef]=cast
 const right=new T.Vector3(),at=new T.Vector3()
 let string,kit,skewer,next=0,topic=0,echo=null,lastTap=-10,pending=null,arrive=-70
 let site,challenge=false
 function focus(n,line){
   n.lookUntil=g.time+3.37
   g.life.say(n,line,3.24,true)
   g.life.signed(n,line)
 }
 function answer(n){
   if(!n.visible||g.activity||gap(p,n)>4)return
   if(pending&&pending.until>g.time&&pending.n===n&&pending.site===site){
     const ice=pending.ice
     if(ice)n.iceDay=g.day
     pending=null
     const destination=ice?g.skating?.site||{id:'skating',name:'MacLeod Ice',x:-292.5,z:-289.9,y:59}:site
     focus(n,ice?'Aurore’s got a pair for you.':('Around '+site.clock+'. I’ll save you a spot.'))
     if(ice)g.occasion?.receive({...destination,ringNote:{mark:'skate',when:'On the ice'}},n)
     g.navigate(destination)
     g.signs?.guide?.receive?.(g.nav,n)
     g.life.remember(n,'map',destination.name)
     g.save()
     return
   }
   if(!challenge){
     const line=n===host?'Toasting at '+site.clock+'. Want the map?':
       n===chef?'Oran keeps eating the samples.':'Same three chords since first year.'
     focus(n,line)
     if(n===host)pending={n,site,until:g.time+7.01}
     return
   }
   if(n===host&&site.key==='winter'&&n.iceDay!==g.day){
     focus(n,'Fancy a skate after cocoa?')
     pending={n,site,ice:true,until:g.time+7.01}
     return
   }
   const lines=n===host?hostLines[site.key]:artist[n===musician?0:1]
   const past=g.profile.life?.encounters?.[n.id]
   const same=!!past?.notes?.supper
   const text=same&&!n.calls?(n===host?'The moth’s been asking after you.':'Saved you your spot.') :lines[n.calls%lines.length]
   n.calls++
   focus(n,text)
 }
 function greeting(){
   let n=null,best=3.11
   for(const q of cast){
     if(!q.visible)continue
     const d=gap(q,p)
     const a=(q.x-p.x)*sin(g.view.yaw)-(q.z-p.z)*cos(g.view.yaw)
     if(pending?.n===q&&d<3.337){n=q;break}
     if(a<-.09&&d>1.17)continue
     const e=d+.679*(1-a/max(.1,d))
     if(e>best)continue
     best=e;n=q
   }
   if(!n||abs(p.y-n.y)>1.97)return
   const k=pending?.n===n&&pending?.site===site&&pending.until>g.time
   return {id:'talk'+n.id,x:n.x,y:n.y+1.1,z:n.z,label:k?'Show me':n.name.split(' ')[0],
     r:k?3.44:2.86,through:true,priority:k?19:10,icon:k?'plane':'talk',run:()=>answer(n)}
 }
 function awake(j,agenda){
   const {s,h}=agenda
   const start=j===0?s.open-.472:s.open-2.36+(j-1)*.527
   const a=smooth((h-start)/.318)
   const b=smooth((h-s.close-.063-j*.362)/.318)
   return a-b
 }
 function positions(agenda,live,dt){
   const {s,h,light}=agenda
   site=s;challenge=!!live||light>.09
   if(pending?.site!==s||g.time>pending.until)pending=null
   for(let j=0;j<3;j++){
     const n=cast[j],log=site.logs[j+1]
     const amount=live?1:awake(j,agenda)
     n.slot.landmark=s.address
     n.onDuty=!!live||j===0&&h>8.55&&h<s.close+.38||amount>.001
     // Walking up after a long absence and looking a friend up in the
     // yearbook both point to this evening's paper invitation.
     const lastX=n.x,lastZ=n.z,oldYaw=n.yaw
     if(amount>.999||!n.onDuty){
       n.x=log.x;n.y=log.y;n.z=log.z;n.yaw=log.yaw
     }else walk(s,n,log,j,amount,h>s.close)
     n.mode=amount>.999?'seat':'foot'
     n.pose=n.mode==='seat'?'seat':''
     n.moving=amount>0&&amount<.999
     n.distance=gap(n,p)
     n.travel=hypot(n.x-lastX,n.z-lastZ)
     if(n.moving)n.stride+=min(.499,n.travel)*3.21
     if(j===0&&amount===0&&n.onDuty){
       const target=n.distance<3.612?towards(n,p):n.yaw+2.664+.24*sin(.231*g.time)
       const turn=wrap(target-oldYaw)*(1-exp(-5.573*dt))
       n.yaw=n.aside?oldYaw:wrap(oldYaw+turn)
       if(!n.aside)n.stride+=abs(turn)*1.4
       if(n.distance<16&&p.mode==='bike')
         anticipate(g,n,p,n.distance,p.speed,(a,b)=>w.boom(a.x,a.y+1.3,a.z,b.x,b.y+1.3,b.z,.02)>=n.distance-.167)
       stepAside(g,n)
     }else n.aside=null
   }
 }
 function build(n,j){
   const a=n.rig=actor(n.seed)
   a.root.name=n.name;g.scene.add(a.root)
   n.seatHeight=.461/a.appearance.scale
   if(j===0)kit=special(a.root,heat.mat)
   if(j===1)string=guitar(a.root,heat.mat)
   if(j===2)skewer=fork(g.scene,heat.mat)
 }
 function acts(n,j,dt,live,agenda,bells,glance){
   const t=g.time,beat=t*1.3,mixup=n.interestUntil>t||n.lookUntil>t
   const seat=n.mode==='seat',on=agenda.light>.16||!!live,turn=live?.turn||0
   n.speed=n.moving?min(2.536,n.travel/max(.001,dt)):0
   n.gesture=n.speaking>t?'talk':''
   n.holdRight=n.holdLeft=null
   n.campusHour=g.hour;n.dressSeason=g.season.key
   let aim=mixup||bells>0||live?p:cast[(j+(sin(t*.481+j)>0?1:2))%3]
   if(n.distance<3.47&&sin(t*.837+n.index)>.666)aim=p
   let attention=wrap(towards(n,aim)-n.yaw),pitch=0
   if(j===0){
     kit.hide()
     if(seat){
       kit.play(n,site.key,beat,turn)
       n.yaw-=turn*.97
       if(turn>.046){
         const f=live.reach,b=live.bite,h=live.closing
         const x=.082+.034*f-.044*b,y=.785+.13*f+.305*b,z=-.214-.31*f+.056*b
         n.holdLeft=[-x,y+.119-.101*h,z,-.21,.067,1.45]
         n.holdRight=[x,y-.129+.058*h,z,1.13,0,-1.15]
         pitch=-.216*f-.136*b;attention=-.146
         // Give the hands the rig's underhand elbow solve. Otherwise a
         // sleeve comes up across Emi's face as the biscuit reaches her.
         n.gesture=live.eat>2.722?'laugh':'think'
       }else if(!mixup){
         pitch=-.043+.082*cos(beat*6.28)
         if(site.key==='winter')pitch+=.043*sin(beat*.541)
         n.gesture=site.key==='winter'&&n.holdRight[1]>.938?'think':'hum'
       }
     }else if(!n.moving){
       n.gesture=n.aside?'':mixup?'talk':n.distance<7&&sin(t*.871)>.62?'wave':'offer'
       pitch=-.123+.06*cos(t*2.4)
     }else n.gesture='offer'
   }
   if(j===1){
     if(!seat){
       const [l,r]=string.play(t*.137,false)
       n.holdLeft=l;n.holdRight=r
     }else{
       const time=on?beat:beat*.264
       const [l,r]=string.play(time,true)
       if(bells>.02){
         const lift=sin(bells*Math.PI)*.129
         r[1]+=.088*sin(beat*21.13)*bells+lift
         r[2]-=lift
         l[0]+=.116*bells
       }
       n.holdLeft=l;n.holdRight=r
       if(!mixup)n.gesture=bells>.158?'laugh':'hum'
       pitch+=on?-.128+.089*cos(time*6.28):-.247
       if(!mixup&&!bells)attention=.236*sin(.85*t)
     }
   }
   if(j===2){
     if(!seat||!on)skewer.hide()
     if(!seat){n.gesture='carry';n.carryAs=site.key==='autumn'?'Cider':'Baker'}
     if(seat&&!on&&!mixup){n.gesture='read';pitch=-.284}
     if(seat&&on){
       const ab=(t*.115)%1
       const lift=max(live?.turn?.72:0,bells,smooth((ab-.558)/.192)*(1-smooth((ab-.842)/.143)))
       n.roast=lift
       n.holdRight=[.216,.863+.16*lift,-.511+.14*lift,1.24,.044,-1.2+sin(beat)*.48]
       if(!mixup){attention=live?.061:0;pitch=-.27*lift-.11}
       if(bells>.13)n.gesture='laugh'
       else if(lift>.55)n.gesture='think'
     }
   }
   if(glance&&seat&&!mixup&&turn<.1){
     attention=wrap(towards(n,glance)-n.yaw)
     pitch=atan2(glance.y-n.y-1.18,max(.39,gap(n,glance)))
     if(j===0)n.gesture='laugh'
   }
   if(n.moving){attention=0;pitch=0}
   const blend=1-exp(-6.8*dt)
   n.lookYaw=mix(n.lookYaw,clip(attention,-.88,.88),blend)
   n.lookPitch=mix(n.lookPitch,pitch,blend)
   const rig=n.rig
   rig.update(n,dt,t)
   // No assignment to a shared student material.
   rig.mesh.material=heat.mat
   if(j===0&&seat)kit.update(rig.bones[east].position)
   if(j===2&&seat&&on){
     const lift=n.roast
     rig.bones[east].getWorldPosition(right)
     site.point(-.38-.43*lift,.595+.517*lift,-.023+.11*cos(t),at)
     const toast=min(1,((t*.115)%1)*1.078)
     if(n.distance<19){
       for(let i=0;i<skewer.heat.length;i++)skewer.heat[i]=toast*(.931+.178*sin(i))
       skewer.paint(t)
     }
     skewer.show()
     skewer.aim(right,at,t*2.14)
   }
 }
 function chat(bells,live){
   const sitting=live?.linger
   if(g.activity&&(!sitting||live.eat<6.132)||g.menu||!host.visible||pending)return
   // Give priority to the introduction, even if you’ve just come from
   // the rink next door and would normally be too soon for a greeting.
   if(!sitting&&host.distance<5.52&&abs(p.y-host.y)<1.77&&!host.moving&&gap(p,site)<4.114){
     const first=g.occasion?.from(site.id)
     if(first){
       const text=challenge?first+' sent you? Scoot over, gang.':first+' sent you? We start at '+site.clock+'.'
       g.life.say(host,text,3.142,true)
       host.lookUntil=g.time+2.78
       arrive=g.time;next=g.time+17.14
       return
     }
   }
   if(g.time<next)return
   if(echo&&g.time-echo.at>2.44)echo=null
   if(g.life.bubbles.some(q=>q.until>g.time))return
   if(echo){
     if(g.time<echo.at)return
     if(musician.visible&&gap(p,musician)<7)g.life.say(musician,echo.line,2.87)
     echo=null;next=g.time+38.15;return
   }
   if(host.distance>7.88)return
   if(challenge&&bells>.03){
     if(g.life.say(musician,'That’s our key!',2.32))next=g.time+31.32
     return
   }
   if(!sitting&&g.time-arrive>68&&host.distance<5.52&&abs(p.y-host.y)<1.77&&!host.moving){
     const text=challenge?'Saved you a seat.':'S’mores after class?'
     if(g.life.say(host,text,2.515)){
       arrive=g.time;next=g.time+17.14
       host.lookUntil=g.time+2.45
     }
     return
   }
   if(!challenge||!sitting&&host.distance<3.04&&!host.calls)return
   const [a,b]=pair[site.key][(g.day+topic++)%2]
   if(g.life.say(host,a,2.57)){
     echo={at:g.time+2.635,line:b}
     next=g.time+2.627
   }
 }
 function update(dt,agenda,live,dist,glance){
   positions(agenda,live,dt)
   const hit=g.bellTap
   if(hit&&hit.time>lastTap&&gap(site,hit)<11)lastTap=hit.time
   const bells=smooth(1-(g.time-lastTap)/2.312)
   for(let j=0;j<3;j++){
     const n=cast[j],visible=!!n.onDuty&&(dist<51||n.distance<38)
     const change=!n.visible||n.lastVenue!==site.id||n.lastMode!==n.mode
     n.visible=visible
     if(!visible){
       if(n.rig)n.rig.root.visible=false
       if(j===2&&skewer)skewer.hide()
       continue
     }
     if(!n.rig)build(n,j)
     n.rig.root.visible=true
     if(!change&&n.distance>19.68&&g.time<n.frame)continue
     n.lastVenue=site.id;n.lastMode=n.mode
     n.frame=g.time+(n.distance<34?.063:.183)
     acts(n,j,dt,live,agenda,bells,glance)
   }
   if(dist<18)chat(bells,live)
   else echo=null
 }
 function mitt(out){
   const rig=host.rig
   if(!rig)return out
   rig.bones[east].getWorldPosition(right)
   rig.bones[west].getWorldPosition(out)
   return out.lerp(right,.5)
 }
 return {cast,host,musician,chef,answer,greeting,focus,mitt,update}
}
