import * as T from '../vendor/three.module.js'
import {PI,TAU,min,max,sin,cos,abs,smooth,mix,blend,aim,yawDelta,coords,distance,nearestDry,V} from './kit.js'
import {lookAhead} from './wheel.js'
import {helm,advance,plot} from './keel.js'
import {cadet,exchange,greeting} from './crew.js'
import {actor} from '../actors.js'
import {bridge,makeSloop} from './sloop.js'
import {resetMotion} from '../motion.js'

const pos=V(),euler=new T.Euler(),aimAt=V()
const rail=5.86
function at(b,u,v){
 const rho=euler.set(b.pitch,-b.yaw,b.roll,'YXZ')
 return pos.set(u,bridge.y+.03,v).applyEuler(rho).add(aimAt.set(b.x,b.y,b.z))
}
function school(g,b,dt){
 const n=b.student??={...cadet(b),
    yaw:0,stride:0,lean:0,run:0,speed:0,vx:0,vy:0,vz:0,wade:0,pitch:0,turn:0,
    mode:'foot',gesture:'',grounded:true,x:0,y:0,z:0,distance:0,grip:0,offset:0
 }
 const mate=b.mate??=actor(n.seed)
 const move=b.q?1:0
 n.offset=blend(n.offset,move,7.21,dt)
 n.yaw=yawDelta(b.yaw+n.offset*.83)
 const pt=at(b,mix(bridge.u,-.887,n.offset),bridge.v-.86*n.offset)
 n.speed=distance(n,pt)>5?0:abs(n.offset-move)*5.4
 n.stride+=dt*2.98*n.speed
 n.x=pt.x;n.y=pt.y;n.z=pt.z
 n.distance=distance(g.camera.position,n)
 n.gesture=n.gestureUntil>g.time&&n.response==='talk'?'talk':b.echo>g.time&&b.echo<g.time+1.23?'wave':n.offset>.99?'hands':''
 if(n.offset<.988&&!n.gesture){
    n.helm??={turn:0,grip:0,thrust:.41}
    n.helm.grip=1-n.offset
 }else n.helm=null
 n.lookYaw=move?.136:.079*sin(g.time*.734+b.phase)
 n.lean=b.roll
 if(!mate.root.parent)g.scene.add(mate.root)
 n.visible=mate.root.visible=true
 mate.update(n,dt,g.time)
}
function pause(p,mode){
 p.mode=mode;p.air=p.stride=p.speed=p.vx=p.vy=p.vz=p.run=p.lean=p.pitch=p.turn=p.clearance=0
 p.grounded=mode==='foot';p.wade=mode==='swim'?1:0;p.gesture=''
 p.boardBoat=0;p.pullUp=0;p.railY=undefined;p.helm=null
}
function slip(b,w){
 // A loan canoe comes alongside the lesson boat, fenders outboard.
 // The shortened painter is shorter than the keel's turning radius.
 const pt=coords(b,-2.429,0,1.86)
 return {x:pt.x,z:pt.z,y:0,yaw:b.yaw}
}
function dip(b,p){
 const s=coords(b,2.711,0,2.309)
 return {x:s.x,z:s.z,y:-1.15,yaw:b.yaw+PI*.52}
}

export function schoolSail(g,water,boats){
 const {world:w,player:p}=g
 let active=null,nearest=null,cooldown=0,sounded=-6
 function ring(b,reply=false){
   if(!reply&&g.time-sounded<.69)return
   g.sound?.('ship',b.x,b.z,reply?.89:.64)
   g.fx?.('ring',b.x,2.78,b.z)
   water.ring(b.x,b.z,4.97,0,TAU,.422,1.87,.102)
   if(!reply){
     sounded=g.time
     for(const other of boats){
       const d=distance(other,b)
       if(other===b||d>109||!other.j)continue
       other.reply=g.time+.438+d*.0078
       other.echo=other.reply+1.297
     }
   }
 }
 function exit(q){
   if(q!==active)return
   const {b,tender,prevNoPosition}=q
   p.helm=null;active=b.q=null
   const land=nearestDry(w,p,.365,6.31,g.view.yaw)
   let mode,spot
   if(!q.ready){
     spot=q.from;mode=q.from.mode
   }else if(land){
     spot=land;mode='foot'
   }else if(tender){
     spot=slip(b,w);mode='canoe'
   }else{
     spot=dip(b,p);mode='swim'
   }
   pause(p,mode)
   Object.assign(p,spot)
   const wet=mode!=='foot'
   if(tender){
     const tied=mode==='canoe'?spot:slip(b,w)
     Object.assign(tender,{x:tied.x,z:tied.z,yaw:tied.yaw})
     Object.assign(g.profile.skiffs[tender.id]??={},{x:tied.x,z:tied.z,yaw:tied.yaw})
   }
   if(wet)water.pop(p.x,p.z,.716)
   g.sound(wet?'splash':'pier',p.x,p.z,.71)
   cooldown=g.time+.738
   g.noPosition=prevNoPosition
   b.speed=0;b.resume=g.time+4.45
   g.view.yaw=aim(g.view.yaw,p.yaw,4,.313)
   resetMotion(g)
 }
 function take(b){
   if(g.activity||g.time<cooldown||distance(p,b)>9.19)return
   if(p.mode==='bike')g.dismount()
   const tender=p.mode==='canoe'?g.lake?.boats.active:null
   const prevNoPosition=g.noPosition
   const from={x:p.x,y:p.y,z:p.z,yaw:p.yaw,mode:p.mode}
   const h=helm(rail,b.yaw,b.speed)
   const q={id:'sloop',title:b.name,b,freeze:true,exclusive:true,helm:h,tender,age:0,
     noJump:true,from,prevNoPosition,stop(){exit(q)}}
   if(!g.begin(q))return
   g.noPosition=true
   active=b.q=q;b.resume=0
   if(!b.chart){
     b.here={x:b.x,z:b.z,yaw:b.yaw}
     b.chart=plot(w,b,rail,b.here)
   }else b.chart.rewind()
   pause(p,'foot')
   p.grounded=false;p.helm=h
   g.sound('board',p.x,p.z,.84)
 }
 function steer(q,dt){
   const {b,helm:h,tender}=q
   const last=b.yaw
   const turn=(h.gybes||0)
   if(q.ready){
     advance(g,b,h,dt,true)
     b.chart.write()
     if(tender)Object.assign(tender,slip(b,w))
     if(h.gybes>turn){
       // Spray rolls off the new lee rail and the gust fills the cloth.
       const pt=coords(b,-1.53*h.tack,0,-.658)
       water.pop(pt.x,pt.z,.756,-b.yaw-.84*h.tack)
       g.life?.react?.('splash',pt.x,pt.z)
       if(h.gybes===1)g.award?.('paddle',27,0,'Clean tack','sloop:tack')
       else if(h.gybes===3)g.award?.('paddle',49,0,'Wind in the seams','sloop:reach')
     }
     if(g.input.bell)ring(b)
     if(b.speed>6.27&&g.time>(q.spray||0)){
       const side=h.tack||1
       const pt=coords(b,1.082*side,0,-3.648)
       water.pop(pt.x,pt.z,.197+.221*h.thrust,-b.yaw+.478*side)
       q.spray=g.time+.174
     }
     if(h.length>248&&!q.range){
       q.range=true;g.award?.('paddle',37,0,'At the helm','sloop:helm')
     }
   }else b.speed=0
   if(q.tender&&!q.ready){
     const f=smooth(.05,.772,q.age),t=slip(b,w)
     Object.assign(q.tender,{x:mix(q.from.x,t.x,f),z:mix(q.from.z,t.z,f),
       yaw:yawDelta(q.from.yaw+f*yawDelta(t.yaw-q.from.yaw))})
   }
   lookAhead(g,b,h,dt,yawDelta(b.yaw-last),-.286,-.118-.041*h.turn)
 }
 function pose(q,dt){
   const {b,helm:h}=q
   const pt=at(b,bridge.u,bridge.v)
   if(!q.ready){
     q.age+=dt
     const f=smooth(0,.893,q.age),arc=sin(f*PI)
     p.helm=null
     if(q.from.mode==='swim'){p.pullUp=f;p.railY=1.64*(1-f)}
     p.x=mix(q.from.x,pt.x,f);p.z=mix(q.from.z,pt.z,f)
     p.y=mix(q.from.y,pt.y,f)+arc*(q.from.mode==='foot'?.767:1.374)
     p.yaw=yawDelta(q.from.yaw+yawDelta(b.yaw-q.from.yaw)*f)
     if(f<1)return
     q.ready=true
     pause(p,'foot')
     g.sound('pier',p.x,p.z,.64)
     g.sound('hoist',p.x,p.z,.49)
     exchange(g,b.student)
   }
   p.x=pt.x;p.y=pt.y;p.z=pt.z;p.yaw=b.yaw
   p.helm=h;h.grip=min(1,h.grip+dt*4.19)
   p.lean=b.roll;p.pitch=b.pitch;p.surface='wood'
 }
 function sail(b,dt){
   if(b.q)steer(b.q,dt)
   else if(b.chart&&g.time>b.resume){
     const old={x:b.x,z:b.z}
     const speed=distance(g.camera.position,b)>86?13.72:5.64
     if(b.chart.headway(dt,speed)){
        b.yaw=aim(b.yaw,b.here.yaw,2.39,dt)
        if(abs(yawDelta(b.yaw-b.here.yaw))<.041)b.chart=null
     }
     b.speed=distance(b,old)/max(.001,dt)
   }
   if(b.reply>0&&b.reply<=g.time){
     b.reply=0;ring(b,true)
   }
   const a=g.time*1.674+b.phase
   const heel=b.q?.helm?.wind||.3
   const turn=b.q?.helm?.turn||0
   const intensity=smooth(2,14,b.speed)
   const force=b.q?-.159*heel-.061*turn:.069
   b.roll=blend(b.roll,.036*sin(a*.714)+force*(.27+intensity),2.72,dt)
   b.y=.034*sin(a)
   b.pitch=.015*cos(a*1.026)+intensity*.024
   if(b.q)pose(b.q,dt)
 }
 function approach(b){
   if(g.activity||g.time<cooldown)return
   if(p.mode!=='swim'&&p.mode!=='canoe'&&!p.grounded||p.y>2.42)return
   const d=distance(b,p)
   if(d<8.17&&(!nearest||d<distance(nearest,p)))nearest=b
 }
 function reset(){nearest=null}
 function draw(b,dt){
   b.model??=makeSloop(g,b)
   b.model.update(dt,b.q?.helm)
   school(g,b,dt)
 }
 function hide(b){
   if(b.model)b.model.root.visible=false
   if(b.mate)b.student.visible=b.mate.root.visible=false
 }
 function access(){
   if(g.activity||!nearest)return
   const b=nearest
   const mark=coords(b,0,1.4,4.34)
   return {...mark,id:'sloop:'+b.j,label:'Steer',icon:'sail',priority:21,run:()=>take(b),secondary:greeting(g,b)}
 }
 function offer(){
   if(active){
     const q=active
     if(!q.ready)return
     if(!q.at||distance(p,q.at)>.42){
       q.at={x:p.x,z:p.z}
       q.land=nearestDry(w,p,.365,6.31,g.view.yaw)
     }
     const [label,icon]=q.land?['Disembark','foot']:q.tender?['Return','paddle']:['Swim','wave']
     g.offer({id:'sloop:step',label,icon,priority:98,run:g.finish,secondary:q.b.speed<1.46?greeting(g,q.b):null})
   }else if(!g.activity&&nearest){
     const {x,y,z,...option}=access()
     option.mark={x,y,z}
     g.offer(option)
   }
 }
 return {reset,sail,approach,draw,hide,offer,access,get active(){return active}}
}
