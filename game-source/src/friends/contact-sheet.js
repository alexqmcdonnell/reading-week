// The darkroom line loops through the latest shared photos. One small print
// is pinned independently, so the twelfth new shot won't displace a keepsake.
import * as T from '../vendor/three.module.js'
import {canvas,flag,paper,drop,group,cos,sin,min,max,PI,smooth} from '../fieldwork/art.js'

export function contactSheet(ctx,s,phone){
 const {g,p,get,begin,button,controls}=ctx
 const memory=s.q.memory
 const saved=g.rooms?.album
 const roll=(g.profile.photos??={}).roll??=[]
 let portraitTime=-3,page=-1,show=null,selection=0,record=null,pinned=null,view=[],revision=0,screen=null,last=-1
 const shared=item=>item&&(/^(ezra-|outdoor-picnic|loon-reunion)/).test(item.id)
 const tag=item=>[item.id,item.day,item.when,item.slot,item.x,item.z].join('.')
 function update(force=false){
   // Only develop an otherwise empty print when the frame is in reach.
   // Spread the GPU portrait readbacks across separate frames.
   if(s.clips&&Math.hypot(p.x-s.x,p.z-s.z)<16&&g.time>portraitTime+.04){
     const next=view.find(r=>!r.source&&!r.developed&&r.map)
     if(next){
       const portrait=phone.photo(next.seed)
       next.developed=true
       if(portrait){
         next.map.image.getContext('2d').drawImage(portrait,20,27,345,359)
         next.map.needsUpdate=true
       }
       portraitTime=g.time
     }
   }
   const newest=roll[0]
   if(newest===record&&!force)return
   record=newest
   const images=roll.filter(shared)
   page=images[0]?tag(images[0]):''
   if((memory.negative!==page||!saved?.option('ezraPinned'))&&images.length)stash(images[0],page)
   if(s.clips)refresh()
 }
 function stash(item,stamp){
   if(!saved||typeof Image==='undefined')return
   const source=g.photos?.printURL(item.slot)
   if(!source?.startsWith('data:image/jpeg'))return
   const image=new Image()
   image.onload=()=>{
     if(page!==stamp||!image.width||!image.height)return
     const scale=min(1,390/max(image.width,image.height))
     const thumb=document.createElement('canvas')
     thumb.width=Math.round(image.width*scale);thumb.height=Math.round(image.height*scale)
     thumb.getContext('2d')?.drawImage(image,0,0,thumb.width,thumb.height)
     try{
       const data=thumb.toDataURL('image/jpeg',.79)
       if(!data?.startsWith('data:image/jpeg')||data.length>53000)return
       saved.option('ezraPinned',data)
       memory.negative=stamp;memory.printTitle=item.title
       g.save?.()
     }catch{}
   }
   image.src=source
 }
 // Keep a single, small local JPEG of the player's selection. The photo
 // roll rotates, and names and slot numbers alone do not survive a new roll.
 function chosen(){
   if(pinned)return pinned
   const q=memory.press
   if(!q)return
   if(Number.isInteger(q.seed))return pinned={...q}
   const data=saved?.option('ezraChoice')
   if(data?.startsWith(q.key+'|data:image/jpeg'))return pinned={...q,source:data.slice(q.key.length+1)}
 }
 function copy(row,src){
   if(!saved||!src?.width||!src?.height||memory.press?.key!==row.key)return
   try{
     const thumb=document.createElement('canvas')
     for(const bound of [413,306,233]){
       const k=min(1,bound/max(src.width,src.height))
       thumb.width=Math.round(src.width*k);thumb.height=Math.round(src.height*k)
       thumb.getContext('2d').drawImage(src,0,0,thumb.width,thumb.height)
       const jpeg=thumb.toDataURL('image/jpeg',.82)
       if(jpeg.startsWith('data:image/jpeg')&&jpeg.length+row.key.length<47500){
         saved.option('ezraChoice',row.key+'|'+jpeg)
         return
       }
     }
   }catch{}
 }
 function hang(){
   if(!show||!view.length)return
   const row=view[selection]
   if(row.featured){g.finish();return}
   memory.press={key:row.key,name:row.name,seed:row.seed,colour:row.colour}
   pinned={...memory.press,source:row.source}
   if(row.source){
     if(row.photo)copy(row,row.photo)
     else if(row.source.length+row.key.length<47500)saved?.option('ezraChoice',row.key+'|'+row.source)
     else if(typeof Image!=='undefined'){
       const src=new Image()
       src.onload=()=>copy(row,src)
       src.src=row.source
     }
   }
   g.finish()
   s.featuredAt=g.time
   refresh()
   g.sound('stamp',s.x,s.z,.82)
   g.sound('page',s.x,s.z,.64)
   g.fx?.('stars',s.x,s.y+1.684,s.z+.185)
   p.gesture='hands';p.gestureEnd=g.time+1.121
   s.answer?.(row.name)
   g.save?.()
 }
 function stock(){
   const picks=[],cover=chosen()
   function include(row){
     if(!row||cover?.key===row.key||picks.some(other=>other.key===row.key)||picks.length>=3)return
     picks.push(row)
   }
   // Personal snapshots are welcome alongside the pictures Ezra took.
   // They are all local to this player's journal.
   for(const image of [...roll.filter(shared),...roll]){
     if(picks.length===3)break
     const key=tag(image)
     if(cover?.key===key||picks.some(r=>r.key===key))continue
     const source=g.photos?.printURL(image.slot)
     if(source?.startsWith('data:image/jpeg'))include({name:image.title||'Bellwether',key,source})
   }
   if(!picks.length&&memory.negative){
     const source=saved?.option('ezraPinned')
     if(source?.startsWith('data:image/jpeg'))include({name:memory.printTitle,key:memory.negative,source})
   }
   for(const id of ['ezra','maddie','nell','aicha']){
     if(picks.length===3)break
     const q=get(id)
     if(q)include({name:q.n.name,key:'portrait.'+id,colour:q.info.colour,seed:q.n.seed})
   }
   if(cover){
     picks.splice(1,0,{...cover,featured:true})
     picks.length=min(picks.length,3)
   }
   return picks
 }
 function texture(row,index){
   const map=canvas(385,472,(c,w,h)=>{
     c.fillStyle='#fff6df';c.fillRect(0,0,w,h)
     c.fillStyle=row.colour||'#f4deba';c.fillRect(19,22,w-38,h-112)
     if(!row.source){
       c.fillStyle='#e7b440';c.beginPath();c.arc(w*.5,h*.477,136,0,6.29);c.fill()
       c.fillStyle='#99343f';c.beginPath();c.arc(w*.5,h*.49,91,0,6.29);c.fill()
     }
     c.fillStyle='#77202b';c.font='51px Yellowtail,Georgia,serif';c.textAlign='center'
     c.fillText(row.name,row.featured?w/2+23:w/2,438,w-(row.featured?85:40))
     if(row.featured){
       c.save();c.fillStyle='#b9362e';c.translate(37,430);c.rotate(-.29)
       c.beginPath();c.arc(0,0,25,0,PI*2);c.fill()
       c.fillStyle='#ffde8d';c.beginPath()
       for(let i=0;i<10;i++){
         const a=PI*.2*i-PI*.5,r=i%2?8.54:19.31
         c.lineTo(cos(a)*r,sin(a)*r)
       }
       c.closePath();c.fill();c.restore()
     }
   })
   if(map&&row.source&&typeof Image!=='undefined'){
     const src=new Image(),version=revision
     src.onload=()=>{
       if(version!==revision||!src.width||!src.height)return
       row.photo=src
       const {width:w,height:h}=map.image
       const ratio=min((w-32)/src.width,(h-105)/src.height)
       const c=map.image.getContext('2d')
       c.setTransform(1,0,0,1,0,0)
       c.fillStyle='#122e34';c.fillRect(18,21,w-36,h-112)
       c.drawImage(src,(w-ratio*src.width)/2,(h-80-ratio*src.height)/2,ratio*src.width,ratio*src.height)
       map.needsUpdate=true
     }
     src.src=row.source
   }
   return map
 }
 function refresh(){
   if(show||!s.clips)return
   revision++
   view=stock()
   for(let i=0;i<s.clips.length;i++){
     const anchor=s.clips[i]
     while(anchor.children.length)drop(anchor.children[0])
     const row=view[i]
     if(!row)continue
     const map=texture(row,i)
     if(!map)continue
     const face=flag(anchor,.516,.648,map,0,-.308,0)
     face.material.transparent=false
     row.map=map
     row.developed=false
   }
 }
 function advance(){
   if(!show||!view.length)return
   selection=(selection+1)%view.length
   g.sound('page',s.x,s.z,.63)
   screen.material.map=view[selection].map||null
   screen.material.needsUpdate=true
   last=g.time
 }
 function inspect(){
   if(g.activity||!s.art||p.mode!=='foot')return
   if(!view.length)refresh()
   if(!view.length)return
   const old=g.view.close
   const a={id:'contact-sheet',title:'The line',freeze:true,noJump:true,
     init(){
       g.view.close=false
       selection=view[1]?.featured?1:0
       screen=flag(g.scene,1,472/385,view[selection].map||null)
       screen.material.toneMapped=false;screen.material.depthTest=false
       screen.material.depthWrite=false;screen.material.fog=false
       screen.renderOrder=26981
       p.gesture='read';last=g.time
       g.sound('page',s.x,s.z,.61)
     },
     post(){
       const cam=g.camera
       const d=.457
       const h=2*d*Math.tan(cam.fov*PI/360)
       const u=smooth((g.time-last)/.282)
       screen.position.set(h*.362*(u-1),h*(cam.aspect<1?.071:.016),-d).applyQuaternion(cam.quaternion).add(cam.position)
       screen.quaternion.copy(cam.quaternion);screen.rotateY((u-1)*.69);screen.rotateZ((1-u)*.177-.031)
       screen.scale.setScalar(min(h*.617,h*cam.aspect*.822)*(.52+.48*u))
     },
     controls(){controls(button('Next print','camera',advance),
       button(view[selection]?.featured?'Done':'Hang print','accept',hang))},
     stop(){
       if(screen){
         screen.material.map=null
         drop(screen);screen=null
       }
       p.gesture='';g.view.close=old;show=null
     }
   }
   show=begin(a)
 }
 s.prints=refresh
 return {update,inspect}
}
