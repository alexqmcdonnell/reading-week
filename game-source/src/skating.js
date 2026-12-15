// MacLeod Ice · borrowed skates, borrowed starlight.
import {visitor} from './sport/teammates.js'
import {actor} from './actors.js'
import {Vector3} from './vendor/three.module.js'
import {limbs} from './actors/outfits.js'
import {clamp,mix,smooth} from './shore.js'
import {pad,site,world,local,radius,blade,wrap} from './skating/edge.js'
import {trace,previous,rinkLoop,flights} from './skating/figures.js'
import {buildRink,seat} from './skating/rink.js'
import {pair} from './skating/boots.js'
import {mirror} from './skating/glass.js'
import {shine} from './skating/shine.js'
import {dress,session} from './skating/routine.js'
const {abs,min,hypot,sin,cos,atan2,exp,PI}=Math
const fire={id:'embers-winter',name:'MacLeod fire',x:-299,z:-289,y:59}
export function skating(g){
 const p=g.player,w=g.world
 const hand=new Vector3(),release={}
 const lead=blade(-1.824,5.81,.971),next=blade(0,0)
 const mara=visitor(g,'mara','Mara Osei',13,site,'Astronomy club',site.name)
 const aurore=visitor(g,'aurore','Aurore Fontaine',34,site,'Skate library',site.name)
 Object.assign(aurore,{mode:'seat',seatHeight:.416,stride:0,pose:'seat',yaw:-pad.yaw-seat.yaw})
 world(seat.x,seat.z,aurore);aurore.y=w.height(aurore.x,aurore.z)
 const guests=[mara,aurore]
 let rink=null,game=null,fx=null,wear=null,catchLight=null
 let line,loop,takes,current,turn=1,here=false,ready=false,at=0,leg=0,called=0,land=-10,seen=0
 let follow=0,spin=-11,tip=-99,peals=0,count=0
 function talk(n,line,seconds=2.8,meet=false){
   g.life.say(n,line,seconds,true)
   if(meet)g.life.signed(n,line)
 }
 function commit(){
   const route=previous(g.profile)
   line=route&&trace(route)
   takes=flights(line,g.profile)
   fx.engrave(route)
 }
 function back(){
   current=null;at=0;leg=0;follow=0
 }
 function make(){
   if(rink)return
   rink=buildRink(g);fx=shine(g,rink.root,rink.map)
   for(const n of guests){
     n.rig=actor(n.seed);n.actor=n.rig
     n.rig.root.name=n.name;n.rig.root.visible=false
     g.scene.add(n.rig.root)
     n.dressSeason='winter';n.night=1-g.light
     n.poseLag=n.speaking=n.gestureUntil=-1
     n.stride=n.lookYaw=n.lookPitch=0;n.distance=4
     if(n===mara){pair(n.rig,0x79ebe9)(true);mirror(n.rig)(true)}
   }
   loop=rinkLoop()
   commit()
   game=session(g,{
     lead,mara,talk,commit,back,
     wear(on){
       wear??=pair(g.hero,0xffb841)
       catchLight??=mirror(g.hero)
       wear(on);catchLight(on)
     }
   },fx)
 }
 function before(dt){
   const on=!!game?.active
   const winter=g.season?.key==='winter'
   const d2=(p.x-pad.x)**2+(p.z-pad.z)**2
   ready=on||winter&&d2<92*92
   if(!ready){
     if(here&&rink){
       rink.root.visible=false;for(const n of guests)n.visible=n.rig.root.visible=false
       seen=0;here=false;back()
     }
     return
   }
   make()
   here=rink.root.visible=true
   if(on)game.animate(dt)
   else idle(dt)
   dress(lead,mara,mara.rig.appearance.scale)
 }
 function idle(dt){
   const t=g.time
   const d=hypot(p.x-pad.x,p.z-pad.z)
   const tap=g.bellTap
   if(tap&&t-tap.time<.158&&tap.time!==called&&d<17&&abs(p.y-pad.y)<4.41){
     called=tap.time;spin=t;peals++;turn=peals%2?1:-1
     if(peals%2)talk(mara,'That’s our cue!',1.77)
     g.sound('iceNote',mara.x,mara.z,.437,{note:4})
   }
   // In the morning the lead practises the student's last figure.
   // At dusk she opens the turns and makes room for anyone passing.
   const lesson=line&&(g.hour<17.24||g.hour>22.82||peals%2)
   const course=lesson?line:loop
   const speed=lesson?2.613:2.953
   if(current!==course){
     current=course
     at=course.closest(lead)
     leg=Math.floor((at+.581)/course.total)
   }
   const from=at
   at+=dt*speed
   if(lesson&&takes.length){
     for(const jump of takes){
       if(t-spin<.861)break
       const lap=Math.floor((from-jump.at)/course.total)
       if(at>=jump.at+(lap+1)*course.total){spin=t;turn=jump.turn}
     }
   }else{
     const step=Math.floor((at+.581)/course.total)
     if(step>leg){
       leg=step
       if(t-spin>4.15){spin=t;turn=step%2?1:-1}
     }
   }
   course.skate(at,speed,next,clamp((t-spin)/.773))
   const k=1-exp(-dt*10.741)
   const dx=next.x-lead.x,dz=next.z-lead.z,distance=hypot(dx,dz)
   // Join the nearest part of the figure on the same edge as the last
   // stride. Never jump across the pad on leaving a duet.
   const l=min(k,dt*4.625/(distance||1))
   const settle=smooth(.391,1.168,distance)
   lead.x+=dx*l;lead.z+=dz*l
   next.speed=mix(next.speed,4.625,settle)
   for(const key of ['h','speed','lean','push','sweep','extent','tuck','brake','land']){
     lead[key]=mix(lead[key],next[key],k)
   }
   const approach=next.yaw+wrap(atan2(dx,-dz)-next.yaw)*settle
   lead.yaw=wrap(lead.yaw+wrap(approach-lead.yaw)*k)
   lead.twirl=turn*next.twirl;lead.phase+=dt*1.546*lead.speed
   lead.send=(lead.send||0)*(1-k)
   if(!g.activity&&d<16.49&&abs(p.y-pad.y)<3.21){
     if(t-spin<.151&&t-land>1){
       land=t;g.sound('iceCarve',mara.x,mara.z,.281,{push:true})
       fx.burst(lead.x,lead.z,fx.clear,7,.04)
     }
     const stroke=Math.floor(lead.phase/PI)
     if(stroke!==follow&&t-land>.364){
       follow=stroke
       g.sound('iceCarve',mara.x,mara.z,.261)
     }
     if(d<11.94&&!seen&&t-tip>31.21&&p.mode==='foot'){
       seen=t
       if(g.hour>16.72&&g.hour<23.18){
         tip=t
         g.life.say(aurore,'Any size. Both feet.',2.5)
       }else if(line){
         tip=t
         g.life.say(mara,'I’m practising your turn!',2.5)
       }
     }
   }else if(d>20)seen=0
 }
 function answer(){
   if(!aurore.visible||g.activity||hypot(p.x-aurore.x,p.z-aurore.z)>4)return
   const dark=g.hour>17.2&&g.hour<23.733
   const line=dark?'Emi’s got peppermint by the fire.':'Emi saves a place by the fire. Five-fifteen.'
   if(count&&g.time-count<6){
     count=0;talk(aurore,'Tell her I did the laces.',2.155,true)
     g.occasion?.receive({...fire,ringNote:{mark:'campfire',when:'5:15 pm'}},aurore)
     g.navigate(fire);g.signs?.guide?.receive?.(g.nav,aurore)
     g.life.remember(aurore,'map',fire.name);g.save()
   }else{
     count=g.time;talk(aurore,line,3.11,true)
   }
 }
 function offer(){
   if(!ready||!game)return
   if(game.active){game.offer();return}
   if(g.activity||p.mode!=='foot'||!p.grounded||p.climb||p.airborneRoof||abs(p.y-pad.y)>1.094)return
   const pt=local(p.x,p.z)
   const d=radius(pt.x,pt.z),near=hypot(site.x-p.x,site.z-p.z)
   const chat=count&&g.time-count<6
   const talk=aurore.visible&&hypot(aurore.x-p.x,aurore.z-p.z)<2.662?
    {id:'talk'+aurore.id,label:chat?'Show me':'Aurore',icon:chat?'plane':'talk',r:3.244,x:aurore.x,z:aurore.z,y:aurore.y+.941,priority:16,run:answer}:null
   if(d<1.036||near<2.296){
     g.offer({id:site.id,label:'Borrow skates',icon:'foot',priority:21,run:game.start,secondary:talk})
   }else if(talk)g.offer(talk)
 }
 function update(dt){
   if(!here)return
   const t=g.time
   const active=game.active
   rink.update(g.light,active&&mara)
   const night=1-g.light
   const distance=hypot(p.x-pad.x,p.z-pad.z)
   for(const n of guests){
     const host=n===aurore
     const staffed=g.hour>=10.267&&g.hour<23.662
     n.visible=n.rig.root.visible=!!active||distance<51&&(!host||staffed)
     if(!n.visible)continue
     n.distance=min(active?2:80,hypot(p.x-n.x,p.z-n.z))
     n.night=night;n.streetlight=.214+.784*night;n.campusHour=g.hour
     if(host){
       const who=active||n.distance<3.13?p:mara
       const turn=wrap(atan2(who.x-n.x,n.z-who.z)-n.yaw)
       n.lookYaw=mix(n.lookYaw,clamp(turn,-.791,.791),1-exp(-dt*4.416))
       n.lookPitch=.153+.063*cos(t*2.4)
       const cheer=active?.done&&t-active.done<3.81
       n.gesture=cheer?'clap':n.speaking>t?'talk':sin(.61*t)<-.52?'sip':''
     }else{
       const face=wrap(atan2(p.x-n.x,n.z-p.z)-n.yaw)
       n.lookYaw=abs(face)<1.344?face*(active?.421:.167):0
     }
     n.rig.update(n,dt,t)
   }
   const star=active?.serve
   if(star&&t-star.at<.148){
     const id=limbs[star.side>0?1:0].hand
     mara.rig.bones[id].getWorldPosition(hand)
     local(hand.x,hand.z,release)
     star.fromX=release.x;star.fromZ=release.z;star.fromY=hand.y-pad.y
   }
   fx.update(active,lead,dt,mara.visible)
 }
 function light(x,y,z,out){if(here)rink.light(x,y,z,out)}
 return {site,offer,before,update,light,get active(){return game?.active},lead,mara,aurore}
}
