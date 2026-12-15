// One long jump, traced on the class light table. The thumbnail on the
// cover comes from the student's *actual performance*, including which
// hand waved, the pitch of a wheelie and the angle of the front fork.
import {Vector3} from '../vendor/three.module.js'
const {cos,sin,min,max,round}=Math
const full=41,span=41,sample=1/15
const stroke=[0,1,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18]
const wheels=[3,2,4]
const valid=q=>q&&typeof q.s==='string'&&q.s.length>=span*5&&q.s.length<=full*span&&
  q.s.length%span===0&&!/[^\u0023-\u005b\u005d-\u007e]/.test(q.s)&&
  Number.isInteger(q.d)&&q.d>=27&&q.d<=800&&Number.isInteger(q.o)&&q.o>=0&&q.o<6
// # through ~ excluding backslash. Quantisation about 25 mm at full
// size, one column for rise, each location two columns of the notebook.
function put(v){
 const q=35+min(90,max(0,round(v)))
 return String.fromCharCode(q+(q>=92?1:0))
}
function get(s,i){const n=s.charCodeAt(i);return n-35-(n>92?1:0)}
function unpack(q){
 if(!valid(q))return null
 const s=q.s,frames=[]
 let high=0
 for(let j=0;j<s.length;j+=span){
   const h=get(s,j)**2/576,points=[]
   high=max(h,high)
   for(let k=1;k<span;k+=2)points.push([(get(s,j+k)-45)/40,(get(s,j+k+1)-12)/33])
   frames.push({h,points})
 }
 return {frames,high,coat:q.o,d:q.d}
}
export function contact(g){
 const p=g.player,notes=g.profile.notes
 let clip=unpack(notes.kinograph)
 let roll=[],when=-1,jump=null,next=0,was=false
 const v=new Vector3()
 function point(root,k,h,s,c){
    const a=v.copy(root.bones[k].position).applyQuaternion(root.root.quaternion).add(root.root.position)
    return put((s*(a.x-p.x)-c*(a.z-p.z))*40+45)+put((a.y-h)*33+12)
 }
 function snap(d){
   const s=sin(p.yaw),c=cos(p.yaw)
   let row=put(Math.sqrt(max(0,d))*24)
   for(const k of stroke)row+=point(g.hero,k,p.y,s,c)
   for(const k of wheels)row+=point(g.bike,k,p.y,s,c)
   return row
 }
 function update(){
   if(p.mode!=='bike'||(p.speed<.15&&!jump)||(p.mount??1)<.98||g.menu||p.wade||p.dismount||g.lockPlayer||
     g.activity?.freeze||!g.hero?.bones||!g.bike?.bones){
     jump=null;roll.length=0;was=false;next=0;return
   }
   const t=g.time
   if(g.time-when>.17){jump=null;roll.length=0;was=false}
   when=t
   if(jump&&(p.landedAt===t||p.grounded)){
     if(p.landedAt===t&&p.jumpSeconds>.211){
       jump.d=round(10*p.reach)
       if(jump.d>max(26,clip?.d||0)&&jump.d<=800&&jump.h>.079){
         // Secure the last exposure on contact. There may not be
         // another game frame before the player opens the album.
         jump.frames.push(snap(0))
         commit()
       }
     }
     jump=null;was=true
   }
   if(p.grounded)was=true
   else if(was){
     was=false
     jump={h:0,d:0,frames:roll.slice(-5)}
   }
   if(t<next)return
   next=next<0||t-next>.07?t+sample:next+sample
   const rise=p.grounded?0:max(0,p.clearance||0)
   const row=snap(rise)
   roll.push(row)
   if(roll.length>5)roll.shift()
   if(!jump)return
   jump.h=max(rise,jump.h)
   jump.frames.push(row)
   if(jump.frames.length>84)jump=null
 }
 function commit(){
    const a=jump.frames
    const frames=a.length<=full?a:Array.from({length:full},(_,i)=>a[round(i*(a.length-1)/(full-1))])
    const q={s:frames.join(''),o:p.outfit|0,d:jump.d}
    jump=null
    const fresh=unpack(q)
    if(!fresh)return
    notes.kinograph=q;clip=fresh
    g.save?.()
 }
 return {get clip(){return clip},update}
}
