// Arrange the actual input buttons in screen space. An offer's approach
// point can be in the aisle, a metre away from the thing on the shelf.
import {clamp} from './shore.js'
const {min,max,round,ceil,abs,hypot}=Math
const finite=Number.isFinite
const location=q=>finite(q?.x)&&finite(q?.z)
const mark=o=>o&&[o.mark,o.target,o].find(location)
const intersects=(x,y,w,h,b)=>x<b.r+5&&x+w>b.l-5&&y<b.b+6&&y+h>b.t-7

export function worldPrompts(g,ctx,project){
 const sizes=new Map()
 let previous={}
 const measure=(text,font)=>{
   const key=font+' '+text
   if(!sizes.has(key)){
     if(sizes.size>192)sizes.clear()
     ctx.font='600 '+font+'px Labels, Barlow, Arial, sans-serif'
     sizes.set(key,ceil(ctx.measureText(text).width))
   }
   return sizes.get(key)
 }
 document.fonts?.ready?.then(()=>sizes.clear())
 return function place(W,H,edge,frame,f,o,occupied,head){
   const result={},last=previous
   previous={}
   const entries={primary:o,secondary:o?.secondary}
   const groups=[]
   const L=ceil(edge.left),R=W-ceil(edge.right),T=ceil(edge.top),B=H-ceil(edge.bottom)
   for(const id of [f.first,f.second]){
     if(!id)continue
     const entry=entries[id]
     const own=mark(entry)
     const base=own||(id==='secondary'&&mark(o))
     if(!base){
       const {x,y,w,h}=frame.boxes[id]
       occupied.push({l:x-(w<112?25:0),t:y,r:x+w,b:y+h})
       continue
     }
     const source=own?entry:o
     const y=base.y??source.y??g.world.height(base.x,base.z)+1.25
     const top=source.promptY??y+(String(source.id).startsWith('talk')?.56:.18)
     const q=project(base.x,top,base.z,true)
     const seen=q&&finite(q.x)&&finite(q.y)&&q.x>=0&&q.x<=W&&q.y>=0&&q.y<=H
     const u=q&&finite(q.x)?clamp(q.x,L,R):W*.5
     const v=q&&finite(q.y)?clamp(q.y,T,B):B
     const font=round(clamp(min(W,H)*.019,15,19))-(id===f.first?0:1)
     const width=measure(entry.label,font)
     const w=min(R-L,ceil(min(width+font*4.15+14,max(226,font*16))))
     const typeOnly=w<width+font*4+8
     const h=ceil(font*(width>w-font*2.5-11?2.95:2.32)+2)
     const item={id,font,w,h,typeOnly}
     // Same-object alternatives share a single stem. The primary stays
     // closest to the prop. Distinct nearby seats still get their own.
     const group=groups.find(a=>a.base===base||
       hypot(base.x-a.base.x,base.z-a.base.z)<.4&&hypot(a.u-u,a.v-v)<38)
     if(group){
       group.items.push(item);group.w=max(group.w,w);group.h+=h+5
     }else groups.push({base,u,v,seen:!!seen,w,h,items:[item]})
   }
   // A clipped or behind-camera offer remains usable but never points at
   // an unrelated object. Give the in-frame action first choice of space.
   groups.sort((a,b)=>b.seen-a.seen)
   for(const {u,v,seen,w,h,items} of groups){
     const id=items[0].id,identity=entries[id].id??entries[id].label
     const prev=last[id]?.identity===identity?last[id]:null
     let best,score=Infinity
     const consider=(side,left,top,cost)=>{
       const x=round(clamp(left,L,R-w)),y=round(clamp(top,T,B-h))
       const gap=side==='above'?v-y-h:side==='below'?y-v:side==='left'?u-x-w:x-u
       const penalty=occupied.some(b=>intersects(x,y,w,h,b))?10000:0
       const cover=head&&intersects(x,y,w,h,head)?115:0
       const value=cost+hypot(x-left,y-top)+penalty+cover+(gap<9?140:0)+(prev&&prev.side!==side?14:0)
       if(value>=score)return
       score=value;best={x,y,side,identity,gap}
     }
     const gap=seen?16:0
     const above=v-h-gap,center=u-w/2
     consider('above',center,above,0)
     if(head&&seen&&u>head.l-10&&u<head.r+10&&v>head.t){
       consider('above',center,head.t-h-12,17+abs(head.t-v)*.65)
       consider('right',head.r+12,v-h*.5,48+abs(head.r-u)*.44)
       consider('left',head.l-w-12,v-h*.5,48+abs(head.l-u)*.44)
     }
     consider('above',u-w+23,above,22)
     consider('above',u-23,above,22)
     consider('right',u+gap,v-h/2,33)
     consider('left',u-gap-w,v-h/2,33)
     consider('below',center,v+gap,54)
     if(score>=10000){
       // Step around fixed HUD islands or a second, overlapping object.
       for(const b of occupied){
         consider('above',center,b.t-h-11,60+abs(b.t-v))
         consider('below',center,b.b+11,60+abs(b.b-v))
       }
     }
     if(score>=10000)return null
     // Do not chase a fraction of a pixel of idle motion with the mouse.
     if(prev&&prev.side===best.side&&prev.x>=L&&prev.y>=T&&prev.x+w<=R&&prev.y+h<=B&&prev.w===w&&prev.h===h&&abs(best.x-prev.x)<2&&abs(best.y-prev.y)<2&&
        !occupied.some(b=>intersects(prev.x,prev.y,w,h,b))){
        best.x=prev.x;best.y=prev.y
     }
     const {x,y,side}=best
     previous[id]={...best,w,h}
     const vertical=side==='above'||side==='below'
     let line=side==='above'?y+h:y
     for(const item of items){
       const left=side==='left'?x+w-item.w:side==='right'?x:round(clamp(u-item.w/2,x,x+w-item.w))
       const top=side==='above'?line-item.h:line
       line+=side==='above'?-item.h-5:item.h+5
       const tail=vertical?u-left:v-top
       const span=vertical?item.w:item.h
       const stem=seen&&item===items[0]&&best.gap>=9&&best.gap<=32&&tail>=-4&&tail<=span+4
       result[item.id]={...item,x:left,y:top,seen,side:stem?side:'',tail:round(clamp(tail,16,span-16))}
     }
     occupied.push({l:x-3,r:x+w+3,t:y-3,b:y+h+5})
   }
   return result
 }
}
