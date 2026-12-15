import {edition,inks,roundel,films,seal} from './blocks.js'
import {atlas,layout,stock,tools} from './atelier.js'
import {clamp,mix} from '../shore.js'
const {hypot,min,max,round,abs}=Math
const rescue=q=>JSON.parse(JSON.stringify(q))
export function compositor(g,original,chart,record){
 const d=edition(original),history=[]
 let l,plate,tool='pen',line=null,holding=false,gesture=null,layer=0
 let x=0,y=0,aiming=false,dragged=false,redo=true
 const sound=(n,f)=>g.sound?.(n,undefined,undefined,f)
 // A single commit is a stroke, a stamp, a fresh colour separation or
 // a rubbing of a walk. Undo never disturbs the last published edition.
 function backup(){
   history.push(rescue(d))
   if(history.length>18)history.shift()
 }
 function change(){
   layer++
   redo=true
 }
 function back(){
   if(!history.length)return
   Object.assign(d,history.pop())
   line=gesture=null;holding=false
   if(tool!=='pen'&&tool!=='pencil'&&tool!=='erase')tool=d.mark
   change();sound('page',.71)
 }
 function nib(tall){
   if(l&&tall===l.tall)return l
   const prior=l
   l=layout(g,tall)
   plate=stock(l.W,l.H)
   if(prior){
     x=l.x+(x-prior.x)*l.span/prior.span
     y=l.y+(y-prior.y)*l.span/prior.span
   }else{x=l.x;y=l.y}
   line=gesture=null;holding=false
   change()
   return l
 }
 function drape(now){
   if(!redo)return
   redo=false
   const c=plate
   tools(c,g,d,l,tool)
   atlas(c,g,d,l.x,l.y,l.span,chart)
   return c.canvas
 }
 function move(dx,dy){
   aiming=true
   x=clamp(x+dx,7,l.W-7)
   y=clamp(y+dy,7,l.H-7)
   if(holding)sample('move')
 }
 function point(u,v,phase){
   x=u*l.W;y=v*l.H;aiming=false
   sample(phase)
 }
 function pick(which){
   if(which==='undo'){back();return}
   backup()
   if(which.startsWith('dye')){
      d.film=Number(which.at(-1))
      sound('click',.52)
   }else if(which==='tracks'){
      const lines=record.filter(a=>a.length>=5)
      if(d.lines.some(a=>a[0]===-1))d.lines=d.lines.filter(a=>a[0]!==-1)
      else if(lines.length){
        d.lines.push(...lines.map(a=>a.slice()))
        d.lines=d.lines.slice(-38)
        sound('rustle',.76)
      }else{
        history.pop();sound('chink',.5)
      }
   }else{
      tool=which
      if(!['pen','pencil','erase'].includes(tool))d.mark=tool
      else history.pop()
      sound('peg',.6)
   }
   change()
 }
 function close(){
    if(line&&line.length===3){
      const [i,x,z]=line
      line.push(x+1,z)
    }
    if(gesture){
      if(!dragged&&gesture.retap)gesture.place[3]=(gesture.place[3]+1)%3
      sound('stamp',.76)
      redo=true
    }
    line=gesture=null;holding=false
 }
 function sample(phase){
   if(phase==='end'||phase==='cancel'){
     if(phase==='cancel'&&(gesture||line))back()
     close();return
   }
   const top=phase==='start'
   if(top){
     if(holding)close()
     for(const list of [l.controls,l.buttons])for(const q of list){
       if(hypot(q.x-x,q.y-y)<=q.r*1.055){pick(q.key);return}
     }
   }
   const u=(x-l.x)/l.span,v=(y-l.y)/l.span
   if(top&&(abs(u)>.497||abs(v)>.497))return
   const xx=clamp(round(u*1480),-696,696),zz=clamp(round(v*1480),-696,696)
   if(top){
     backup()
     holding=true;dragged=false;gesture=null;line=null
     if(tool==='pen'||tool==='pencil'){
       line=[tool==='pen'?0:1,xx,zz]
       if(d.lines.length>=38)d.lines.shift()
       d.lines.push(line)
       sound('page',.38)
     }else if(tool!=='erase'){
       const found=d.stamps.slice().reverse().find(a=>hypot(a[1]-xx,a[2]-zz)<61&&a[0]===tool)
       const place=found||[tool,xx,zz,1]
       if(!found){
         if(d.stamps.length>=18)d.stamps.shift()
         d.stamps.push(place)
       }
       gesture={place,retap:!!found,ox:xx,oz:zz}
       d.mark=tool
     }
     change()
   }
   if(!holding)return
   if(gesture){
     if(!dragged&&hypot(gesture.ox-xx,gesture.oz-zz)<11)return
     dragged=true
     gesture.place[1]=xx;gesture.place[2]=zz
     redo=true
   }
   if(line){
     const dx=xx-line.at(-2),dz=zz-line.at(-1)
     if(dx*dx+dz*dz<16)return
     if(line.length>=511){
       const copy=line.slice()
       line.length=1
       for(let i=1;i<copy.length;i+=4)line.push(copy[i],copy[i+1])
     }
     line.push(xx,zz)
     redo=true
   }
   if(tool==='erase'){
     let changed=false
     for(let j=d.stamps.length-1;j>=0;j--){
       const [,a,b]=d.stamps[j]
       if(hypot(xx-a,zz-b)<87){d.stamps.splice(j,1);changed=true}
     }
     d.lines=d.lines.filter(arr=>{
       for(let j=1;j<arr.length-1;j+=2){
         const a=arr[j],b=arr[j+1],dx=(arr[j+2]??a)-a,dz=(arr[j+3]??b)-b
         const t=clamp(((xx-a)*dx+(zz-b)*dz)/max(1,dx*dx+dz*dz))
         if(hypot(a+t*dx-xx,b+t*dz-zz)<42){changed=true;return false}
       }
       return true
     })
     if(changed){sound('rub',.54);change()}
   }
 }
 return {nib,drape,point,sample,move,back,close,pick,edition:d,
   get history(){return history.length},get down(){return holding},get hovering(){return aiming},
   get tip(){return {u:x/l.W,v:y/l.H,key:tool}},get layout(){return l},get revision(){return layer},
   get changed(){return JSON.stringify(d)!==JSON.stringify(edition(original))}}
}
