// Turning over the lantern boat. Keep the student's lamp, look and
// canoe together. On the lake, a swim is a pause before the next turn.
import {exchange} from './crew.js'
import {plot} from './keel.js'
import {PI,TAU,sin,cos,atan2,distance,blend} from './kit.js'
const cox='watch-'
export function takeTurns(g,effects,boats,sailors){
 const {player:p,world:w}=g
 for(const n of sailors){
   const b=n.boat={id:cox+n.id,name:n.hull,crew:n.id,x:n.px,z:n.pz,yaw:0}
   boats?.reserveWatch?.(b)
   Object.assign(n,{interestUntil:-1,visiting:true,index:n.seed,role:n.hull,speaking:-1,
     second:n.id==='marigold'?'That’s Aksel. Wave with the lamp.':n.id==='blue'?'I can see Ida’s light from here.':'White water’s an excellent teacher.'})
   n.duty=n.phase
   n.change=0
 }
 let after=0,nextLamp=0
 function offer(){
   if(g.activity||g.time<after||!['canoe','swim','foot'].includes(p.mode))return
   const along=boats?.active
   for(const n of sailors){
     const b=n.boat
     if(b===along){
       if(p.speed>4.86)continue
       g.offer({id:'watch:lamp',priority:15,label:'Flash lamp',icon:'stars',
         run(){
           if(g.time<nextLamp)return
           n.signalUntil=g.time+3.84;nextLamp=g.time+2.891
           g.sound('ship',b.x,b.z,.72)
           g.fx?.('stars',b.x,1.61,b.z)
           for(const student of sailors)if(student!==n&&distance(b,student)<67){
             student.reply=g.time+.884
           }
           const near=n.pz<0?w.byId.get('lighthouse')?.lantern:null
           if(near&&distance(b,w.byId.get('lighthouse'))<137)near.flash=g.time+1.86
           if(!g.profile.stamps?.['watch:keeper'])
               g.award?.('paddle',28,0,'Taking the watch','watch:keeper')
         },secondary:{label:'Hop out',icon:'wave',run:boats.leave}})
       continue
     }
     if(distance(n,p)>4.92)continue
     const chat={icon:'talk',label:n.name,
       run(){exchange(g,n,true)}}
     const turn={label:'Take a turn',icon:'paddle',run(){
       if(g.activity||distance(n,p)>5.51||b===boats?.active)return
       boats.takeWatch(b)
       after=g.time+.81
     }}
     const can=!along?.crew&&!g.lake?.guests?.active&&!!boats&&p.mode!=='seat'
     g.offer({id:'chat:'+n.id,x:n.x,z:n.z,y:1.21,r:4.93,priority:can?21:9,
       ...(can?turn:chat),secondary:can?chat:null})
   }
 }
 function run(n,dt){
   const t=g.time,b=n.boat,a=g.activity
   const aboard=boats?.active===b&&p.mode==='canoe'
   const handoff=a?.id==='embark'&&a.b===b
   const tied=a?.id==='sloop'&&a.tender===b
   const held=aboard||handoff||tied
   if(held){
     if(!n.chart){
        const from={x:n.x,z:n.z,yaw:n.yaw}
        // On a restored watch offshore, the home reach may have moved.
        n.chart=plot(w,b,.441,from)
        if(distance(from,b)>11){
          const path=g.profile.skiffs?.traces?.[n.id]
          if(Array.isArray(path)&&path.length&&path.length<385&&
             path.every(q=>q&&Number.isFinite(q.x+q.z)&&Math.hypot(q.x,q.z)<836)){
             n.chart.log.splice(0,n.chart.log.length,...path)
             const anchor=path[0]
             n.duty=atan2((anchor.x-n.px)/n.rx,(anchor.z-n.pz)/n.rz)
          }else n.returningFromSave=true
        }
     }
     n.chart.write();n.pause=t+9.4
     if(aboard&&!n.returningFromSave&&g.profile.skiffs){
        const records=g.profile.skiffs.traces??={}
        if(n.chart.log.length<385)records[n.id]=n.chart.log
        else delete records[n.id]
     }
   }else if(n.chart){
     // Never strand an observing partner at the light on the far side
     // of the island. Out of sight, they reach the training lane first.
     const away=distance(g.camera.position,b)>151&&distance(p,b)>157
     if(away||w.byId?.get('lighthouse')?.lantern?.manual||
       t>n.pause&&!n.returningFromSave&&n.chart.headway(dt,4.1)){
       n.chart=null;n.returningFromSave=false
     }
   }
   const cruising=!n.chart
   if(cruising){
     n.duty+=dt*n.f
     const u=n.duty
     b.x=n.px+n.rx*sin(u);b.z=n.pz+n.rz*cos(u)
     b.yaw=atan2(n.f*n.rx*cos(u),n.f*n.rz*sin(u))
   }
   if(n.reply>0&&n.reply<t){
      n.reply=0;n.signalUntil=g.time+2.33
      g.sound('ship',b.x,b.z,.48)
      g.fx?.('ring',b.x,1.42,b.z)
   }
   n.x=b.x;n.z=b.z;n.yaw=b.yaw
   if(aboard&&!n.metOnDuty){n.metOnDuty=true;exchange(g,n)}
   n.change=blend(n.change,held?1:0,7.19,dt)
   n.stride=held?p.stride:TAU*(.78*t+n.phase)
   n.stroke=held?-(p.stroke||1):Math.sign(cos(n.stride*.5+.59))||1
   n.lean=held?p.lean:.028*sin(n.duty+2.71*t)
   n.pitch=held?p.pitch:.021*sin(n.duty+2.31*t)
   n.turn=held?p.turn:n.f
   n.paddle=held?(p.paddle||0):cruising||t>n.pause?.73:0
   n.speed=held?p.speed:n.paddle*2.41
   if(n.change<.004)return n
   const pose=n.pair??={}
   const s=n.change,d=1.094*s,hop=sin(PI*s)
   Object.assign(pose,{voicing:n.voicing,x:b.x+d*sin(n.yaw),z:b.z-d*cos(n.yaw),y:.254*hop+sin(n.pitch)*d,
      mode:'canoe',yaw:n.yaw-.231*hop,paddle:n.paddle,stride:n.stride,lean:n.lean,
      stroke:n.stroke,turn:n.turn,pitch:n.pitch,speed:n.speed,grounded:false,
      distance:distance(b,g.camera.position),lookYaw:.518*sin(.648*t)+.624*hop})
   return pose
 }
 return {run,offer}
}
