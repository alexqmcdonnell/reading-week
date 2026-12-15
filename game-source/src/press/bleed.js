// The folded sheet is paused. Keep a slightly wider print beneath the
// fingers, leaving marks, pins and place names to the live pass.
const {round,min,max,abs,sqrt}=Math
const margin=n=>max(68,min(124,round(n*.143)))
// Reprint at the two big changes in the linework, even during a pinch.
const band=k=>k>1.12?k>=2.76?3:2:1
export function backing(draw){
 let stock,ink,last,timer,settle
 function stop(){
   if(timer!=null)clearTimeout(timer)
   timer=null
 }
 function restored(){
   // A phone can reclaim an offscreen canvas while the tab is asleep.
   last=null
   draw?.()
 }
 function clear(){
   stop()
   if(stock){
     stock.removeEventListener?.('contextrestored',restored)
     stock.width=stock.height=1
   }
   stock=ink=last=settle=null
 }
 // c is already in island coordinates. Use device pixels only for the
 // transfer, to keep the finest lines sharp on a fractional scroll.
 function blit(c,paint,x,z,k,ratio,W,H,variant){
   stop()
   const exact=settle===k||!draw
   settle=null
   if(k<.67)return paint(c,x,z,k,W,H)
   if(!stock){
     stock=document.createElement('canvas')
     ink=stock.getContext('2d')
     stock.addEventListener?.('contextrestored',restored)
   }
   if(!ink||ink.isContextLost?.()){
     last=null
     return paint(c,x,z,k,W,H)
   }
   const u=margin(W),v=margin(H)
   // Stay native on phones, up to 16 MiB of temporary ink on big screens.
   const r=min(ratio,sqrt(4180000/((W+2*u)*(H+2*v))))
   if(exact&&r<ratio)return paint(c,x,z,k,W,H)
   const width=round(W*r)+2*round(u*r),height=round(H*r)+2*round(v*r)
   const fit=last&&W===last.W&&H===last.H&&ratio===last.ratio&&variant===last.variant
   const amount=fit?k/last.k:0
   const dx=fit?(x-last.x)*k:0,dz=fit?(z-last.z)*k:0
   const inside=fit&&abs(dx)+.5*W+1<=.5*width*amount/r&&abs(dz)+.5*H+1<=.5*height*amount/r
   const scaling=!exact&&amount>.819&&amount<1.216&&band(k)===band(last.k)
   if(!inside||amount!==1&&!scaling){
     if(height<stock.height)stock.height=height
     if(stock.width!==width)stock.width=width
     if(stock.height!==height)stock.height=height
     // At a constant zoom slide the old impression by whole pixels,
     // with a little lead. Only stamp what enters at the two edges.
     const shift=(d,a)=>abs(d)<a*.67?0:round((d+max(-a*.52,min(a*.52,d*.5)))*r)
     const sx=shift(dx,u),sz=shift(dz,v)
     const slide=amount===1&&(sx||sz)&&abs(sx)<width*.51&&abs(sz)<height*.51
     const x1=slide?last.x+sx/(r*k):x,z1=slide?last.z+sz/(r*k):z
     function print(l,t,w,h){
       ink.save()
       if(slide){
         ink.beginPath();ink.rect(l,t,w,h);ink.clip()
       }
       ink.clearRect(l,t,w,h)
       ink.setTransform(r*k,0,0,r*k,width/2-x1*r*k,height/2-z1*r*k)
       const mx=x1+(l+(w-width)/2)/(r*k),mz=z1+(t+(h-height)/2)/(r*k)
       paint(ink,mx,mz,k,w/r+2,h/r+2)
       ink.restore()
     }
     if(slide){
       ink.globalCompositeOperation='copy'
       ink.drawImage(stock,-sx,-sz)
       ink.globalCompositeOperation='source-over'
       if(sx)print(sx>0?width-sx:0,0,abs(sx),height)
       if(sz)print(sx<0?-sx:0,sz>0?height-sz:0,width-abs(sx),abs(sz))
     }else print(0,0,width,height)
     last={x:x1,z:z1,k,W,H,ratio,variant}
   }
   const scale=ratio*k/(r*last.k)
   const left=(.5*W+(last.x-x)*k)*ratio-width*scale*.5
   const top=(.5*H+(last.z-z)*k)*ratio-height*scale*.5
   c.save()
   c.setTransform(1,0,0,1,0,0)
   if(scale===1)c.drawImage(stock,round(left),round(top))
   else c.drawImage(stock,left,top,width*scale,height*scale)
   c.restore()
   // Exact-size ink after a pinch. One deferred frame, none while idle.
   if(draw&&(last.k!==k||ratio!==r))timer=setTimeout(()=>{
     timer=null;settle=k;draw()
   },121)
 }
 return {blit,clear}
}
