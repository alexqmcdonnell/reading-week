// The last rider is the one watching how you did it. A few carbon
// copies in the club's atlas, with takeoffs, the odd wheelie, even the
// hand you took off the bars. No extra racer. No change to the course.
import {mix,smooth,clamp} from '../shore.js'
const {sin,cos,hypot,abs,max,min,round,floor,sqrt,atan2}=Math
const pace=12,maxSamples=888,limit=13900
const put=n=>String.fromCharCode(35+n+(n>56?1:0))
const number=(s,i)=>s.charCodeAt(i)-35-(s.charCodeAt(i)>92?1:0)
function mark(p){
   return {x:p.x,z:p.z,h:max(0,p.grounded?0:p.clearance||0),pitch:p.pitch||0,
     salute:p.salute||0,whip:p.whip||0,manual:p.manual||0}
}
const delta=(p,q)=>hypot(p.x-q.x,p.z-q.z)
function pack(d,x,z){
   // Deltas relative to the decoded line, so precision never drifts.
   const dx=round(18*(d.x-x)),dz=round(18*(d.z-z))
   if(max(abs(dx),abs(dz))>45||d.h>26||!Number.isFinite(dx+dz+d.h))return
   const height=round(sqrt(d.h)*17)
   const sign=d.whip<0?1:0
   const w=d.h>.04?round(clamp(abs(d.whip))*4):0
   const trick=d.h>.04?16*sign+3*w+round(2*clamp(d.salute)):32+round(15*clamp(d.manual))
   const slope=round(45+41*clamp(d.pitch,-1.08,1.08))
   return {text:put(dx+45)+put(dz+45)+put(height)+put(slope)+put(trick),x:x+dx/18,z:z+dz/18}
}
export function carbon(course){
   const start=course.start
   let previous=mark({...start,grounded:true}),when=0,bad=false,ink='',x=start.x,z=start.z,step=1
   function observe(p,time){
     if(bad||time<=when)return
     if(time>maxSamples/pace||time-when>.18||delta(p,previous)>(time-when)*28+.42){bad=true;return}
     const now=mark(p)
     while(step/pace<=time+.000001){
       const u=clamp((step/pace-when)/(time-when))
       const d={x:mix(previous.x,now.x,u),z:mix(previous.z,now.z,u),h:mix(previous.h,now.h,u),
        pitch:mix(previous.pitch,now.pitch,u),manual:mix(previous.manual,now.manual,u),
        salute:mix(previous.salute,now.salute,u),whip:mix(previous.whip,now.whip,u)}
       const a=pack(d,x,z)
       if(!a){bad=true;return}
       ink+=a.text;x=a.x;z=a.z;step++
     }
     previous=now;when=time
   }
   function sign(profile,w,p){
     if(!profile.notes||bad||ink.length<235)return
     const tail=pack(mark(p),x,z)
     if(!tail)return
     const code=ink+tail.text
     const copy=courseOf(course,w,code)
     if(!copy)return
     // A trace from the same start belongs to just this particular finish.
     const key=course.id
     const old=profile.notes.linesClub
     const book=Object.fromEntries(Object.entries(old||{}).filter(([k,t])=>typeof t==='string'&&t.length<=maxSamples*5+5&&/^[a-z-]{1,24}$/.test(k)))
     delete book[key]
     book[key]=code
     const stack=Object.keys(book)
     let total=stack.reduce((n,k)=>n+book[k].length,0)
     while(total>limit&&stack.length>1){
        const id=stack.shift();total-=book[id].length;delete book[id]
     }
     profile.notes.linesClub=book
     return copy
   }
   return {observe,sign}
}
export function school(profile,course,w){
  const code=profile.notes?.linesClub?.[course.id]
  if(code)return courseOf(course,w,code)
}
function courseOf(course,w,code){
   if(typeof code!=='string'||code.length<230||code.length%5||code.length>maxSamples*5+5||/[^\u0023-\u005b\u005d-\u007e]/.test(code))return
   const {start,finish}=course
   const first={...mark({...start,grounded:true}),s:0,t:0,yaw:start.yaw}
   const pts=[first]
   let x=start.x,z=start.z,previous=first
   for(let j=0;j<code.length;j+=5){
      x+=(number(code,j)-45)/18;z+=(number(code,j+1)-45)/18
      if(abs(x)>660||abs(z)>660)return
      const h=(number(code,j+2)/17)**2,pitch=(number(code,j+3)-45)/41,t=number(code,j+4)
      const whip=t<32?(t>=16?-1:1)*floor((t%16)/3)*.25:0
      const manual=t>=32?(t-32)/15:0,salute=t>=32?0:((t%16)%3)/2
      if(manual>1||abs(whip)>1||abs(pitch)>1.14)return
      const d=hypot(x-previous.x,z-previous.z)
      if(d<.029)continue
      const yaw=atan2(x-previous.x,previous.z-z)
      const y=w.height(x,z)+h
      if(y<-.2||!w.clear(x,z,.23,y))return
      if(d>.97&&!w.clear((x+previous.x)/2,(z+previous.z)/2,.22,y))return
      const angle=yaw-previous.yaw
      if(pts.length>4&&cos(angle)<-.5)return
      const a={x,z,h,pitch,salute,manual,whip,yaw,s:previous.s+d,t:(j/5+1)/pace}
      pts.push(a);previous=a
   }
   const last=previous,len=last.s
   if(pts.length<37||len<delta(start,finish)*.88||len>course.len*1.21||delta(last,finish)>8.1||
      last.t>len/8.9+4.6)return
   // Interpolate in distance. Each rider pedals at their own pace with
   // the same local curve limits and a little room to pass on the bell.
   function at(s,lateral=0){
     if(s>len){
       const pre=pts[max(0,pts.length-6)]
       const yaw=atan2(last.x-pre.x,pre.z-last.z)
       const span=min(21.72,s-len)
       // Never send a teammate through a shut door beyond the tape.
       let u=0
       while(u<span){
          const d=min(span,u+.45)
          const x=last.x+sin(yaw)*d,z=last.z-cos(yaw)*d
          if(!w.clear(x,z,.25,w.height(x,z)))break
          u=d
       }
       const settle=smooth(4,0,s-len)
       return {x:last.x+sin(yaw)*u,z:last.z-cos(yaw)*u,yaw,air:last.h*settle,
         pitch:last.pitch*settle,manual:last.manual*settle,salute:last.salute*settle,whip:last.whip*settle}
     }
     s=clamp(s,0,len)
     let i=0,k=pts.length-1
     while(k-i>1){const j=(i+k)>>1;if(pts[j].s<s)i=j;else k=j}
     const a=pts[i],b=pts[k],r=(s-a.s)/(b.s-a.s)
     const yaw=b.yaw
     const drift=lateral*smooth(0,1,Math.max(0,len-s))
     const u=mix(a.x,b.x,r)+cos(yaw)*drift,v=mix(a.z,b.z,r)+sin(yaw)*drift
     const air=mix(a.h,b.h,r)
     return {x:u,z:v,yaw,air,pitch:mix(a.pitch,b.pitch,r),manual:mix(a.manual,b.manual,r),
        salute:mix(a.salute,b.salute,r),whip:mix(a.whip,b.whip,r)}
   }
   return {len,at,id:course.id+'*',start,finish,learnt:true,seconds:last.t}
}
