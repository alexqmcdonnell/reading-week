// A paddler races the wake they left last time. Store eight samples per
// second, relative to Tuck, including stroke side and paddle phase.
import * as T from '../vendor/three.module.js'
import {TAU,sin,cos,abs,min,max,floor,round,mix,clamp,smooth,distance,yawDelta} from './kit.js'
import {actor} from '../actors.js'
const rate=8,limit=180*rate
export function record(g,q){
 const t=g.time-q.since
 if(t>180){q.pace=null;return}
 const p=g.player
 if(!q.pace)return
 const frames=q.pace.frames
 if(frames.length*.25<=rate*t){
   frames.push(round((p.x-80)*100),round((p.z-350)*100),
     round(yawDelta(p.yaw)*1000),(1+round(100*p.stride))*(p.stroke<0?-1:1))
 }
}
function rig(g,hull){
 const sailor=actor(0,true)
 const wash=new T.MeshLambertMaterial({color:0xb3e8ec,emissive:0x55a5aa,transparent:true,opacity:.23,depthWrite:false})
 const skin=new T.MeshLambertMaterial({color:0xc3f0e1,emissive:0x4a8c89,transparent:true,opacity:.29,depthWrite:false})
 hull.name='Personal best • pace boat'
 for(const m of hull.children){
   m.material=wash;m.castShadow=m.receiveShadow=false
 }
 const pose={mode:'canoe',lean:0,turn:0,pitch:0,y:0,grounded:false,paddle:1,speed:6,stroke:1,ring:0}
 hull.visible=sailor.root.visible=false
 g.scene.add(hull,sailor.root)
 function show(q,dt,frames){
   const t=(g.time-q.since)*rate
   const i=floor(t)*4,f=t-floor(t)
   const j=min(frames.length-4,i+4)
   const angle=(a,b)=>a+yawDelta(b-a)*f
   pose.x=80+.01*mix(frames[i],frames[j],f)
   pose.z=350+.01*mix(frames[i+1],frames[j+1],f)
   const d=distance(g.player,pose)
   const power=smooth(.96,3.02,d)*(1-smooth(37,59,d))*smooth(0,4,t)*(1-smooth(frames.length/4-9,frames.length/4,t))
   hull.visible=sailor.root.visible=power>.021
   if(!hull.visible)return
   pose.yaw=angle(frames[i+2]*.001,frames[j+2]*.001)
   pose.stride=angle((abs(frames[i+3])-1)*.01,(abs(frames[j+3])-1)*.01)
   pose.stroke=Math.sign(frames[f>.5?j+3:i+3])||1
   pose.lean=.033*sin(pose.stride)
   pose.pitch=.027*cos(pose.stride)
   hull.position.set(pose.x,.015*sin(t*.27),pose.z)
   hull.rotation.set(pose.pitch,-pose.yaw,-pose.lean,'YXZ')
   sailor.update(pose,dt,g.time)
   for(const m of [sailor.mesh,sailor.prop]){
     if(!m)continue
     m.material=skin;m.castShadow=m.receiveShadow=false
   }
   skin.opacity=.323*power;wash.opacity=.291*power
 }
 return {show,hide(){hull.visible=sailor.root.visible=false}}
}
export function personalBest(g,boats){
 let model
 function start(q){
   q.pace={frames:[],splits:[]}
   const last=g.profile.records['tuck:slalom']?.pace
   const tape=last?.frames
   if(Array.isArray(tape)&&tape.length%4===0&&tape.length>=8&&tape.length<=limit*4+4&&tape.every(Number.isFinite)){
     q.previous=last
     model??=rig(g,boats.blank())
   }
 }
 function split(q){
   if(!q.pace)return
   const t=round(100*(g.time-q.since))*.01
   q.pace.splits.push(t)
   const benchmark=q.previous?.splits?.[q.index-1]
   if(!Number.isFinite(benchmark)||q.index<=1)return
   const diff=benchmark-t
   q.brief.sub=abs(diff)<.05?'Neck and neck':abs(diff).toFixed(1)+' s '+(diff<0?'behind':'ahead')
   q.splitUntil=g.time+2.15
 }
 function update(q,dt){
   if(!model)return
   if(!q?.previous||!q.running||q.previous.frames.length/4<=(g.time-q.since)*rate){model.hide();return}
   model.show(q,dt,q.previous.frames)
 }
 return {start,split,update}
}
