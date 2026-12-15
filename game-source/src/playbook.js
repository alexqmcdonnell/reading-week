// Loose Leaf, passed from one student to the next. It lives entirely in
// the guide. It never changes the camera, the player's kit or their save.
import {lessons} from './playbook/lessons.js'
import {dimensions,folio} from './playbook/folio.js'
export {drawFlicker} from './playbook/folio.js'

const installed=new WeakMap()
function nearby(g){
 const p=g.player,spot=g.lastOffer?.id,activity=g.activity?.id
 if(activity==='loose-leaf'&&g.kine?.key)return g.kine.key
 if(activity==='big-knots'||spot==='field-big-knots')return 'rope'
 if(activity==='lineup'||spot==='swoop')return 'whip'
 if(p?.climb?.ladder)return 'ladder'
 if(p?.climb?.gutter)return 'roof'
 if(p?.mode==='bike'){
   if(p.speed<3.6&&g.glider?.ladders?.list?.some(a=>
     Math.hypot(p.x-a.x,p.z-a.z)<2.62&&Math.cos(p.yaw-a.yaw)>.61))return 'ladder'
   if(Math.abs(p.whip)>.11)return 'whip'
   if(p.salute>.1||p.grounded===false)return 'bell'
   return 'bike'
 }
 if(p?.gliding||p?.airborneRoof)return 'air'
 if(p?.mode==='foot'&&g.world?.venues&&g.glider?.eaves?.seek?.(p,p.yaw,true))return 'roof'
 if(p?.slide>.1||p?.longJump)return 'slide'
 return spot==='ride'?'bike':'feet'
}
export function playbook(g,host,first){
 installed.get(host)?.close()
 const doc=host.ownerDocument||document
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const entries=Object.keys(lessons).filter(k=>k!=='best'||(g.kine?.clip&&typeof g.kine.draw==='function'))
 const article=doc.createElement('div')
 article.innerHTML='<div aria-live="polite" aria-atomic="true"></div><canvas aria-hidden="true"></canvas>'
 const note=article.firstElementChild,canvas=article.querySelector('canvas'),c=canvas.getContext('2d')
 let i=entries.indexOf(first)
 if(i<0)i=Math.max(0,entries.indexOf(nearby(g)))
 let leaf=lessons[entries[i]]
 let paused=!!media?.matches,phase=paused?leaf.poster:0,unfold=1,dir=1
 let closed=false,visible=typeof IntersectionObserver==='undefined'
 let hover=-1,finger=null,raf=0,prior=null,last=-1,type='',box,was=null
 let resize,observer
 function device(){return g.touch?'touch':g.pad?'pad':'keys'}
 article.style.cssText='position:relative;width:100%;max-width:512px;box-sizing:border-box;margin-inline:auto;isolation:isolate;background:#fff2cf;border-radius:4px 2px 5px 2px;box-shadow:0 0 0 1px #89582039,0 2px 0 #e4ce9d,0 3px 0 #9e7d4e88,0 5px 9px #48291426'
 article.setAttribute('role','group')
 article.setAttribute('aria-label','Loose Leaf · movement flipbook')
 if(host.id){note.id=host.id+'-caption';article.setAttribute('aria-describedby',note.id)}
 canvas.style.cssText='display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y;border-radius:inherit'
 note.style.cssText='position:absolute;overflow:hidden;clip-path:inset(50%);width:1px;height:1px;top:0;left:0;white-space:nowrap'
 const controls=['Previous drawing','','Next drawing'].map((label,j)=>{
   const el=doc.createElement('button')
   el.type='button'
   el.style.cssText='position:absolute;display:block;width:44px;height:44px;border:0;border-radius:50%;background:transparent;padding:0;box-shadow:none;touch-action:manipulation;transition:none'
   if(label)el.setAttribute('aria-label',label)
   el.onclick=()=>{
     g.focusedButton=el
     if(j===1)toggle()
     else turn(j-1)
   }
   el.onpointerenter=()=>{hover=j;redraw()}
   el.onpointerleave=()=>{hover=-1;redraw()}
   el.onfocus=()=>{
     // A guide can be longer than the screen. On a pad the row of
     // buttons alone is no use if the whole drawing has scrolled away.
     if(g.pad||!g.touch)article.scrollIntoView?.({block:'nearest',inline:'nearest'})
     if(type!==device())redraw()
   }
   article.appendChild(el)
   return el
 })
 host.textContent=''
 host.appendChild(article)
 function labels(){
   controls[1].setAttribute('aria-label',paused?'Play drawing':'Pause drawing')
   const name=dir=>lessons[entries[(i+dir+entries.length)%entries.length]].title
   controls[0].setAttribute('aria-label','Previous drawing, '+name(-1))
   controls[2].setAttribute('aria-label','Next drawing, '+name(1))
   const description=leaf.title+'. '+leaf.description
   if(note.textContent!==description)note.textContent=description
 }
 function size(){
   if(closed)return
   const w=Math.round(article.clientWidth||host.clientWidth||320)
   const next=dimensions(w)
   // Leave paper fibres sharp without a full 3× backing on large slabs.
   const limit=g.quality===0?2:3
   const dpr=Math.min(limit,Math.sqrt(553000/(next.w*next.h)),Math.max(1,globalThis.devicePixelRatio||1))
   const px=Math.round(next.w*dpr),py=Math.round(next.h*dpr)
   if(box?.w===next.w&&canvas.width===px&&canvas.height===py)return
   box=next
   article.style.height=box.h+'px'
   canvas.width=px
   canvas.height=py
   c.setTransform(canvas.width/box.w,0,0,canvas.height/box.h,0,0)
   box.buttons.forEach((button,j)=>{
     const el=controls[j]
     el.style.left=(button.x-22)+'px'
     el.style.top=(button.y-22)+'px'
   })
   redraw()
 }
 function redraw(force=true){
   if(!visible||closed||!box)return
   // On twos, like a flipbook. Each new sheet gets its own slight changes
   // of pose and line. A thumb can also scrub to any in-between drawing.
   const sample=Math.floor(phase*leaf.sec*12)
   if(!force&&last===sample&&unfold===1&&device()===type)return
   last=sample;type=device()
   if(unfold===1)was=null
   folio(c,box,leaf,phase,type,paused,g.kine,unfold,dir,hover,was)
 }
 function rest(){
   if(raf)cancelAnimationFrame(raf)
   raf=0;prior=null
 }
 function run(){
   if(!raf&&visible&&!closed&&(unfold<1||(!paused&&!finger)))raf=requestAnimationFrame(frame)
 }
 function frame(now){
   raf=0
   if(closed||!visible||article.isConnected===false||!observer&&article.closest?.('[hidden]'))return
   const dt=prior==null?0:Math.max(0,Math.min(.15,(now-prior)/1000))
   prior=now
   if(unfold<1){
     const n=Math.floor(unfold*6)
     unfold=Math.min(1,unfold+dt/.218)
     if(n!==Math.floor(unfold*6))redraw()
   }else if(!paused&&!finger){
     phase=(phase+dt/leaf.sec)%1
     redraw(false)
   }
   run()
 }
 function toggle(){
   if(closed)return
   rest()
   paused=!paused
   unfold=1
   labels()
   redraw()
   run()
 }
 function turn(by=1){
   if(closed)return
   rest()
   finger=null
   dir=by<0?-1:1
   was=media?.matches?null:{leaf,phase}
   i=(i+dir+entries.length)%entries.length
   leaf=lessons[entries[i]]
   phase=paused?leaf.poster:0
   unfold=media?.matches?1:0
   labels()
   g.sound?.('page')
   redraw()
   run()
 }
 function reduced(){
   if(closed||!media.matches)return
   paused=true
   rest()
   unfold=1;phase=leaf.poster
   labels()
   redraw()
 }
 canvas.onpointerdown=e=>{
   if(finger||e.button>0||closed)return
   rest()
   finger={id:e.pointerId,x:e.clientX,y:e.clientY,t:phase,drag:false}
   try{canvas.setPointerCapture?.(e.pointerId)}catch{}
   if(unfold<1){unfold=1;redraw()}
 }
 canvas.onpointermove=e=>{
   if(!finger||e.pointerId!==finger.id)return
   const dx=e.clientX-finger.x
   if(!finger.drag&&Math.abs(dx)<5)return
   finger.drag=true
   const t=finger.t+dx/(box.w*.72)
   phase=t-Math.floor(t)
   redraw()
 }
 function release(e){
   if(!finger||e.pointerId!==finger.id)return
   const f=finger
   finger=null
   if(e.type==='pointerup'&&!f.drag&&Math.abs(e.clientY-f.y)<5)toggle()
   else run()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 function close(){
   if(closed)return
   closed=true;rest()
   installed.delete(host)
   media?.removeEventListener?.('change',reduced)
   resize?.disconnect();observer?.disconnect()
   for(const el of controls)el.onclick=el.onpointerenter=el.onpointerleave=el.onfocus=null
   canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null
   if(controls.includes(g.focusedButton))g.focusedButton=null
   canvas.width=canvas.height=1
   article.remove()
 }
 labels();size()
 if(typeof ResizeObserver!=='undefined'){
   resize=new ResizeObserver(size)
   resize.observe(article)
 }
 if(typeof IntersectionObserver!=='undefined'){
   observer=new IntersectionObserver(changes=>{
     if(closed)return
     visible=!!changes[changes.length-1]?.isIntersecting
     if(!visible)rest()
     else{redraw();run()}
   })
   observer.observe(article)
 }
 media?.addEventListener?.('change',reduced)
 const api={close,turn,toggle,resize:size,get id(){return entries[i]}}
 installed.set(host,api)
 run()
 return api
}
