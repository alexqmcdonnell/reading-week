import * as T from './vendor/three.module.js'
import {icon} from './glyph.js'
import {worldPrompts} from './prompt.js'
import {outfits} from './actors/outfits.js'
import {thresholds} from './kit.js'
import {subjects} from './journal.js'
import {ticket,ticketLane} from './derby/ticket.js'
import {clamp,smooth} from './shore.js'
import {escape,write,markup,distance,clocks,badge} from './guide.js'
const {abs,min,max,round,sin,cos,PI,hypot,random}=Math
const tau=PI*2
const point=new T.Vector3()
const padKeys={E:'A',F:'B',B:'LB',G:'RB',C:'↑',Q:'↓',X:'View'}
const kb=k=>'<kbd aria-hidden="true">'+k+'</kbd>'
const key=(g,k)=>g.touch?'':kb(g.pad?padKeys[k]||k:k)
const padStyle=(g,label,k,glyph,item)=>key(g,k)+'<i>'+(item&&g.pantry?.icon?.(item)||icon(glyph))+'</i><span>'+escape(label)+'</span>'
function uiStore(){
 const cache={}
 return id=>cache[id]||=document.getElementById(id)
}
const negative=entry=>entry?.icon==='stop'||/^(?:Get up|Wake up|Stand up|Step ashore|Step back|Wade ashore|Hand back|Hop out|Hop off|Go for a swim|Give back|Return umbrella|Stop|Stop music|Leave the light|Hang up|Fold chart|Fold map|Pack up|Sign off|Go back|Dismiss)$/i.test(entry?.label)
function exitAlias(g,o){
 if(!o||!g.activity||g.activity.passive)return false
 if(o.exit!=null)return !!o.exit
 if(o.run===g.cancel||o.id==='up'||o.id==='window-up'||o.id==='tower-floor'&&o.label==='Lobby')return true
 if(o.run===g.finish&&['Step back','Leave the light','Fold map'].includes(o.label))return true
 if(o.icon==='stop'&&/^(Back|Leave|Finish|Exit|Pack up)$/.test(o.label))return true
 return o.label==='Fold chart'&&g.activity.id==='lake-chart'
}
const cue=(element,value)=>{
  if(value&&element.getAttribute('aria-label')!==value){
    element.setAttribute('aria-label',value)
    element.title=value
  }
}
const visible=(el,show)=>{if(el.hidden===!!show)el.hidden=!show}
function spot(el,box){
 const s=el.style
 s.left=box.x+'px';s.top=box.y+'px';s.width=box.w+'px';s.height=box.h+'px'
}
function placard(el,[x,y,w,align]){
 const s=el.style
 s.left=round(x)+'px';s.top=round(y)+'px';s.maxWidth=round(w)+'px'
 s.setProperty('--offset',align==='middle'?'-50%':align==='end'?'-100%':'0%')
}
// A keyboard keycap needs extra space beside longer campus names.
export function promptFit(label,w,touch){
 const snug=w<136||label.length>=15&&w<177
 const keyMargin=/\S{8}/.test(label)?182:148
 // Leave the pictogram on small physical actions such as Lift or Toss.
 const short=touch&&(w>=94&&label.length<=6||w>=80&&label.length<=4)
 const typeOnly=!short&&(w<(touch?116:keyMargin)||w<128&&label.length>=15||label.length>(touch?17:13)&&w<165||label.length>24)
 const smallPrint=w<(touch?105:123)&&label.length>7
 const keyOutside=smallPrint&&!touch&&w<112
 return {snug,typeOnly,smallPrint,keyOutside}
}
// The action zone lives outside the centre of the view. Reserve actual
// touch rectangles for speech, even where the visible ink is much smaller.
// Measure only after a mode, safe-area or layout change, never on camera pan.
export function hudLayout(W,H,insets,f){
 const short=min(W,H),tall=W<=H
 const {touch,focus,table,leaf,flips,draw,exit,call,walk,jump,bell,cam,use,first,second}=f
 const L=insets.left,R=W-insets.right,T=insets.top,B=H-insets.bottom
 const wid=R-L,high=B-T
 const rail=table||leaf
 const gap=round(clamp(short*.015,7,13))
 const tool=round(clamp(short*.058,touch?44:36,touch?56:50))
 const hop=round(clamp(short*.091,W<310?48:56,74))
 const button=round(clamp(short*.073,touch?50:42,touch?68:62))
 const alt=round(clamp(short*.061,touch?44:38,56))
 const text=clamp(short*.020,15,21)
 const caps=clamp(short*.018,14,19)
 const boxes={}
 const box=(id,x,y,w=tool,h=w)=>boxes[id]={x:round(x),y:round(y),w:round(w),h:round(h)}
 const count=3+Number(!!cam)+Number(!!use)
 const step=tool+gap,menu=focus?step:tool+clamp(Math.floor((wid-count*tool)/(count-1)),4,gap)
 let left=L,right=R
 box('mini',left,T)
 left+=menu
 if(cam){box('quickcam',left,T);left+=menu}
 if(use){box('quickuse',left,T);left+=menu}
 if(!focus){
   box('satchel',right-tool,T)
   right-=menu
   const dial=min(round(caps*5.4),right-left)
   if(dial>=tool){box('clock',right-dial,T,dial,tool);right-=dial+gap}
 }else if(rail&&exit){
   box('quickexit',right-tool,T)
   right-=step
 }
 // A predictable lower row for leaving or parking. Give the player the
 // same jump and bell targets even when a passer-by offers something new.
 const low=touch&&!rail&&high<275
 const side=touch&&!low
 let tail=side?R:L
 const bottom=(id,width=tool)=>{
   if(side)tail-=width
   box(id,tail,B-tool,width,tool)
   tail+=side?-gap:width+gap
 }
 if(call)bottom('quickbike',f.bike&&touch&&!exit?min(round(tool*2.22),.36*wid):tool)
 if(exit&&!rail)bottom('quickexit',f.exitText&&touch&&!call?min(round(tool*2.76),.405*wid):tool)
 if(!touch&&bell){
   if(tail+tool>W*.42)box('quickbell',L,B-tool-step)
   else bottom('quickbell')
 }
 const foot=side?B-step:B
 const rise=foot-hop
 if(touch&&jump)box('jump',R-hop-(W<310?0:gap/2),rise,hop)
 if(touch&&bell){
   const n=tool+(W<310?0:4)
   box('quickbell',R-(jump?hop+gap*(W<310?.8:2):gap)-n,rise+(hop-n)*.5,n)
 }
 // Tabletop activities frame their work on the upper part of a phone
 // or across the middle half of a landscape view. Leave it unbroken.
 const apron=table&&tall?round(.63*H):0
 // Some small phones have the height for a note below the work,
 // but not for a note plus two full-width buttons stacked below it.
 const pair=table&&tall&&touch&&second&&!draw&&B-apron<150
 const stack=second&&!pair?alt+gap:0
 const roomBelow=min(B-(touch?44:33),draw&&touch?H-72-button*.5:Infinity)-stack-gap-apron
 const foldUp=table&&tall&&roomBelow<42
 const note=table&&!foldUp?min(tall?roomBelow:Infinity,clamp(high*.097,49,64)):0
 const under=table&&!tall?min(high-step-88,.244*W-L):min(.342*W,160)
 const stick=round(min(under,clamp(short*.305,94,154),table&&tall?B-apron-note-gap:low?high-2*step:Infinity))
 if(touch&&walk){
   const lift=table?0:low?step:round(clamp(high*.059,12,39))
   const offset=table?0:min(gap*1.7,short*.031)
   box('walk',L+offset,B-stick-lift,stick)
 }
 const margin=table&&!tall?W*.753:W*.579
 const maxW=max(72,R-margin)
 const wide=round(min(maxW,touch?clamp(short*.43,154,209):clamp(short*.29,187,260)))
 let base=rail?B:touch?foot-(jump||bell?hop+gap*1.5:gap):B
 // Pull back and tilt without running out of screen on either axis.
 if(draw&&touch){
   const minBase=table&&tall?apron+note+gap+button+stack:0
   const rise=max(table?92:112,clamp(short*.222,74,136)+gap)
   base=min(base,max(minBase,H-rise+button*.5+stack))
 }
 if(f.lower&&side){
   const w=min(wide,round(tool*2.94))
   box(first,R-w,B-tool,w,tool)
 }else if(leaf||flips){
   const w=min(wid*.46,wide),h=flips?clamp(high*.21,touch?44:38,78):button
   if(first)box(first,flips?L:R-w,B-h,w,h)
   if(second)box(second,flips?R-w:L,B-h,w,h)
 }else if(pair){
   const leftEdge=walk?L+stick+gap:L
   const w=min(wide,Math.floor((R-leftEdge-gap)*.5))
   box(first,R-w,B-button,w,button)
   box(second,R-2*w-gap,B-alt,w,alt)
 }else if(low&&second&&base-T-step<button+gap+alt){
   // A phone with browser bars may have less than two taps of room
   // between the clock and the bell. Keep both choices in reach.
   const w=round((maxW-gap)*.5),main=draw?max(w,140-2*(W-R)):w
   box(first,R-main,base-button,main,button)
   box(second,R-w*2-gap,base-(button+alt)*.5,2*w-main,alt)
 }else{
   const room=table&&tall?base-apron-note-gap:base-T-(focus&&!rail?0:step)
   const h=min(button,room-(second?alt+gap:0))
   if(second){
     const w=round(min(wide,wide*.92+5))
     box(second,R-w,base-alt,w,alt)
     base-=alt+gap
   }
   if(first){
     const reach=draw&&touch?max(0,(table?min(70,.133*W):70)-(W-R)-wide*.5):0
     box(first,R-wide,base-h,wide-2*reach,h)
   }
 }
 // One line of information at a time. A notice never pushes a control.
 const mid=(L+R)*.5
 const lane=min(388,(mid-left)*2,(right-mid)*2)
 const bridge=low&&right-left>=146?[(left+right)*.5,T,min(right-left,388),'middle']:null
 let band=lane>224?[mid,T,lane,'middle']:bridge||[mid,T+step+2,min(wid,384),'middle']
 let receipt=band
 if(!focus){
   const bay=touch?foot-hop-gap*1.5:B
   const split=low&&bay-T-step<button+gap+alt
   const rightHand={x:R-(split?maxW:wide)-gap,y:bay-button-(split?0:alt+gap)-gap}
   const thumb=boxes.walk
   const leftHand=thumb?{x:thumb.x+thumb.w+gap,y:thumb.y-gap}:{x:L,y:B-2*step}
   receipt=ticketLane(H,mid,[[left,right,T],[L,R,T+step+2]],leftHand,rightHand)||band
   if(touch&&first&&band[1]+76>boxes[first].y)band=[receipt[0],receipt[1],receipt[2],'middle']
 }
 let status=band
 if(table){
    // On a taller phone leave the hand-written tickets at the near
    // edge of the counter in view as well as the board itself.
    const edge=min(boxes.walk?.y??B,boxes[first]?.y??B,boxes[second]?.y??B)
    const offset=clamp((edge-apron-max(58,note))*.5,0,H*.052)
    status=foldUp?[mid,T,right-left,'middle']:tall?[mid,apron+offset,min(440,wid),'middle']:[L,T+step,.245*W-L,'start']
 }else if(focus){
    status=[R,T,min(366,max(.415*W,low?288:211),R-left),'end']
 }else{
    const room=first&&boxes[first].y<T+step+62?boxes[first].x-L-gap:wid
    status=bridge||[L,T+step,min(320,.67*wid,room),'start']
 }
 const intro=!focus&&!touch&&W>712&&high>376?{x:L,y:B-step-32,w:min(294,.36*W),h:32}:null
 return {boxes,band,status,receipt,intro,tool,text,caps}
}

export function hud(g){
 const node=uiStore(),el=node('hud'),glass=node('airspace'),canvas=node('sparks')
 const p=g.player,c=g.camera,pr=g.profile,ctx=canvas.getContext('2d')
 let W=1,H=1,pixel=1,age=0,active=false,rigHint=false,rigAge=0
 let lastReceipt,lastMsg,offerOld,after=0,lastBasis='',lastBell
 let signature='',frame,bounds=[],insets=null,delayed
 let liveSince=0,lastActivity=null,slip=null,played=false,riding=0
 const dots=[],chips=[],occupied=[],firstPlay=!pr.position
 const worldProbe=new T.Vector3()
 const place=worldPrompts(g,ctx,project)
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 function resize(){
  W=max(1,innerWidth);H=max(1,innerHeight);pixel=clamp(devicePixelRatio||1,1,1.6)
  canvas.width=round(W*pixel);canvas.height=round(H*pixel)
  ctx.setTransform(pixel,0,0,pixel,0,0)
  insets=null;signature=''
  for(const chip of chips)chip.w=0
 }
 function arrange(f){
  const key=Object.values(f).join('|')
  if(signature===key)return
  signature=key
  if(!insets){
   const style=globalThis.getComputedStyle?.(el)
   const edge=H<=520&&W>H?10:clamp(.024*min(W,H),12,36)
   const side=k=>max(edge,parseFloat(style?.['padding'+k])||0)
   insets={left:side('Left'),right:side('Right'),top:side('Top'),bottom:side('Bottom')}
  }
  frame=hudLayout(W,H,insets,f)
  bounds=[]
  for(const [id,pos] of Object.entries(frame.boxes)){
   if(id==='primary'||id==='secondary')node(id)._floating=null
   spot(node(id),pos)
   const keyMargin=!f.touch&&!f.table&&!f.leaf&&pos.w<112&&(id==='primary'||id==='secondary')?25:0
   bounds.push({id,l:pos.x-keyMargin,r:pos.x+pos.w,t:pos.y,b:pos.y+pos.h})
  }
  el.style.setProperty('--tool',frame.tool+'px')
  el.style.setProperty('--copy',frame.text+'px')
  el.style.setProperty('--caps',frame.caps+'px')
  el.classList.toggle('table',f.table)
  el.classList.toggle('leafing',f.leaf)
  el.classList.toggle('flippers',f.flips)
  el.classList.toggle('aiming',f.draw)
  el.classList.toggle('compact',!!(f.table&&W>H&&frame.status[2]<192))
  el.classList.toggle('gamepad',f.pad)
  node('clock').classList.toggle('short',frame.boxes.clock?.w<frame.caps*5.3)
  const status=f.table?frame.status:frame.band
  placard(node('brief'),frame.status)
  placard(node('earned'),status)
  placard(node('notice'),status)
  write(node('mapKey'),f.pad?'☰':'M')
  write(node('bagKey'),f.pad?'Y':'Tab')
  if(frame.intro)spot(node('onboard'),frame.intro)
 }
 function project(x,y,z,allow=false){
  point.set(x,y,z).project(c)
  if(point.z<0||point.z>1||!allow&&(abs(point.x)>1.15||abs(point.y)>1.14))return null
  return {x:(1+point.x)*W*.5,y:(1-point.y)*H*.5}
 }
 function chip(k,content,name,u,v,alpha,mini=false){
  let item=chips[k]
  if(!item){
    const obj=document.createElement('div'),inner=document.createElement('div')
    obj.appendChild(inner);glass.appendChild(obj)
    item=chips[k]={obj,inner}
  }
  const {obj,inner}=item
  visible(obj,true)
  if(!item.w||item.name!==name||item.content!==content){
    item.name=name;item.content=content
    inner.className=name
    if(mini)inner.innerHTML=icon(content)
    else if(name==='balloon signed')inner.innerHTML=icon('book')+escape(content)
    else inner.textContent=content
    item.w=inner.offsetWidth||(mini?30:min(W*.6,28+content.length*7.7))
    item.h=inner.offsetHeight||(mini?30:40)
  }
  const w=item.w*.5,h=item.h,off=clamp(u,9+w,W-9-w),l=off-w,r=off+w
  const top=insets.top+h
  // Moving over one voice can put us beside a higher one or a menu
  // target. Each pass clears at least one rectangle for good.
  let y=v,was
  do{
    was=y
    for(const b of occupied){
      if(l<b.r+6&&r>b.l-6&&y-h<b.b+7&&y>b.t-12)y=b.t-13
    }
  }while(y<was&&y>=top)
  // A voice can rise over a head. Never point to an unrelated object.
  if(y<top||y>H*.91||v-y>(mini?10:H*.184))return false
  if(!mini){
    const at=clamp(50+(u-off)*50/w,8,92).toFixed(1)+'%'
    inner.style.setProperty('--tail',at)
  }
  occupied.push({l,r,t:y-h,b:y})
  obj.style.opacity=alpha>.98?'1':String(alpha)
  obj.style.transform='translate3d('+off.toFixed(1)+'px,'+y.toFixed(1)+'px,0)'
  return true
 }
 function layoutPrompts(f,o){
  const float=!f.touch&&!f.table&&!f.leaf&&!f.draw&&!f.flips&&!slip&&!g.photos?.camera&&
    node('postscript').hidden&&f.first&&W>=320&&H>=240
  const small=W<600||H<=480
  occupied.length=0
  for(const box of bounds)if(!float||box.id!=='primary'&&box.id!=='secondary')occupied.push(box)
  if(!node('onboard').hidden&&frame.intro){
    const {x,y,w,h}=frame.intro
    occupied.push({l:x,r:x+w,t:y,b:y+h})
  }
  const brief=!node('brief').hidden
  if(brief||!node('earned').hidden||!node('notice').hidden){
    const [x,y,w,align]=brief?frame.status:frame.band
    const l=x-(align==='middle'?w/2:align==='end'?w:0)
    occupied.push({l,r:l+w,t:y,b:y+(small?64:83)})
  }
  if(!float)return {}
  const actor=!g.view.close&&!g.lockCamera&&project(p.x,p.y+(p.mode==='bike'?2.1:2.04),p.z)
  const radius=clamp(H*.085,32,112)
  const head=actor&&{l:actor.x-radius,r:actor.x+radius,t:actor.y,b:H}
  const count=occupied.length
  const result=place(W,H,insets,frame,f,o,occupied,head)
  if(result)return result
  // Exceptionally small viewports can run out of space. Restore both
  // controls together so one never falls on top of the other's binding.
  occupied.length=count
  for(const box of bounds)if(box.id==='primary'||box.id==='secondary')occupied.push(box)
  return {}
 }
 function labels(o,focus,table,floating){
  let n=0
  const dismiss=()=>{for(let i=n;i<chips.length;i++)visible(chips[i].obj,false)}
  if(table||slip||g.photos?.camera||!node('postscript').hidden)return dismiss()
  const small=W<600||H<=480
  // Keep the head and the line of sight clear even when the camera
  // swings close over a shoulder. Speech is attached to its own speaker.
  if(!g.view.close&&!g.lockCamera){
    const q=project(p.x,p.y+(p.mode==='bike'?2.1:2.04),p.z)
    if(q)occupied.push({l:q.x-.105*W,r:q.x+.105*W,t:q.y,b:H})
  }
  const balloons=[...g.life.bubbles,...g.speech].filter(s=>s.until>g.time)
  balloons.sort((a,b)=>+!!b.signed-+!!a.signed||b.start-a.start)
  const cap=focus?1:small?2:3
  const voices=[]
  for(const s of balloons){
   if(n>=cap)break
   const a=s.actor
   if(!a||!s.text||voices.some(q=>q.actor===a||q.text===s.text&&distance(a,q.actor)<1.2))continue
   // Don't let passers-by call across a pitch while lining up a throw.
   if(focus&&!s.signed&&a.mode!=='prop'&&(g.activity?.drawShot||g.activity?.id==='disc-golf'))continue
   const h=a.y+(a.mode==='prop'?0:a.mode==='dog'?1.0:a.mode==='goose'?1.05:a.pose==='seat'?1.73:2.14)
   const pos=project(a.x,h,a.z)
   if(!pos||pos.y<8||pos.x<0||pos.x>W)continue
   const eye=c.position,d=hypot(eye.x-a.x,eye.z-a.z,eye.y-h)
   if(d>(small?20:26)&&a.mode!=='prop')continue
   if(d>4&&g.world.boom(eye.x,eye.y,eye.z,a.x,h,a.z,.015)<d-.72&&a.mode!=='prop')continue
   if(chip(n,s.text,s.signed?'balloon signed':'balloon',pos.x,pos.y-8,smooth(0,.32,s.until-g.time))){n++;voices.push(s)}
  }
  function hint(u,h,v,glyph,mod='',alpha=.93){
    const q=project(u,h,v)
    if(!q||q.x<13||q.x>W-13||q.y<H*.08||q.y>H*.81)return
    if(chip(n,glyph,'worldtag '+mod,q.x,q.y+(reduced?0:sin(g.time*3)*1.8)-4,alpha,true))n++
  }
  if(o?.id!==offerOld){offerOld=o?.id;after=g.time}
  if(!focus&&!n&&!p.airborneRoof&&!g.glider?.flying){
    const ride=g.life.ride
    if(ride?.near<15&&p.mode==='bike'&&!ride.joined&&!ride.done&&ride.riders?.length){
     const who=ride.riders.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b)
     hint(who.x,who.y+2.59,who.z,'bell')
    }
    if(!n&&!floating.primary&&o?.x!=null&&o.id!=='ride'&&g.time>after+.28&&!o.id?.startsWith('talk')){
     const q=o.mark||o,m=distance(p,q)
     if(m>.58)hint(q.x,(q.y??g.world.height(q.x,q.z)+1.2)+.36,q.z,o.icon)
    }
    if(!o&&!g.activity&&!g.nav&&!n&&p.mode==='foot'&&p.grounded&&p.speed<3){
      const b=g.world.indoor(p.x,p.z)
      const objects=b?.stations
      if(objects){
       let choice=0,s=null
       for(const q of objects){
        if(q.kind==='seat'||!q.target)continue
        const d=distance(p,q)
        if(d>17||d<2.5)continue
        const face=((q.x-p.x)*sin(g.view.yaw)-(q.z-p.z)*cos(g.view.yaw))/max(d,.1)
        const rank=(face-.7)*10+1/d
        if(rank<choice)continue
        const a=q.target,eye=g.camera.position
        const h=max(a.y+.31,b.y+1.29)
        if(g.world.boom(eye.x,eye.y,eye.z,a.x,h,a.z,.035)<hypot(a.x-eye.x,h-eye.y,a.z-eye.z)-.64)continue
        choice=rank;s=q
       }
       if(s){
        const a=s.target
        hint(a.x,max(b.y+1.35,a.y+.51),a.z,s.icon||'stars','muted',.85)
       }
      }
    }
  }
  dismiss()
 }
 function spark(kind,x,y,z){
  if(!Number.isFinite(x+y+z))return
  const wave=kind==='ring'||kind==='splash'
  if(dots.length>85)dots.splice(0,dots.length-70)
  for(let i=0;i<(wave?2:13);i++){
   const a=tau*(i+random())/12,q=.35+random()*.68
   dots.push({kind,wave,t:g.time+(wave?i*.11:random()*.09),x,y,z,dx:cos(a)*q,dz:sin(a)*q,dy:.66+random(),d:.41+random()*.43,color:['#ffd451','#fff9e1','#ff9c22','#fff3b9'][i%4]})
  }
 }
 g.fx=spark
 function celebrate(){
   const colors=['#e35937','#ffca41','#308e77','#feedd1']
   const m=H<450||W<520?14:27
   for(let i=0;i<m;i++){
    const dir=i%2?1:-1
    dots.push({ui:true,t:g.time+random()*.31,d:.61+random()*.73,x:W*.5+dir*min(114,W*.26),
     y:(frame?.band[1]||0)+27,dx:dir*(32+random()*min(.28*W,200)),dy:-36-random()*157,angle:random()*tau,color:colors[i%4]})
   }
 }
 function effects(){
   if(!dots.length&&!active&&!slip)return
   ctx.clearRect(0,0,W,H)
   active=dots.length>0||!!slip
   const now=g.time
   for(let i=dots.length-1;i>=0;i--){
    const o=dots[i],t=(now-o.t)/o.d
    if(t<0)continue
    if(t>=1){dots.splice(i,1);continue}
    ctx.globalAlpha=o.ui?smooth(1,.64,t):smooth(.05,.22,t)*smooth(.96,.3,t)
    ctx.fillStyle=o.color
    if(o.ui){
     ctx.save()
     ctx.translate(o.x+o.dx*t,o.y+o.dy*t+315*t*t)
     ctx.rotate(o.angle+t*6.4)
     ctx.fillRect(-3,-6,6,7+sin(t*9+o.angle)*4.2)
     ctx.restore()
    }else if(o.wave){
     const q=project(o.x,o.y+.18*t,o.z)
     if(!q)continue
     const radius=(.12+.9*t)*H/max(3,c.position.distanceTo(worldProbe.set(o.x,o.y,o.z)))*.52
     ctx.strokeStyle=o.kind==='splash'?'#96e2e3':'#ffe381';ctx.lineWidth=2
     ctx.beginPath();ctx.ellipse(q.x,q.y,radius,radius*.47,0,0,tau);ctx.stroke()
    }else{
     const q=project(o.x+o.dx*t,o.y+o.dy*t-.74*t*t,o.z+o.dz*t)
     if(!q)continue
     const size=(1+sin(PI*t)*6.8)*clamp(11/c.position.distanceTo(worldProbe.set(o.x,o.y,o.z)),.25,1.25)
     ctx.beginPath()
     for(let j=0;j<8;j++){
      const r=(j%2?.29:1)*size
      ctx.lineTo(q.x+cos(j*PI*.25+t)*r,q.y+sin(j*PI*.25+t)*r)
     }
     ctx.fill()
    }
   }
   ctx.globalAlpha=1
   if(slip)ticket(ctx,slip,frame.receipt,H)
 }
 function timeAndAwards(f,brief){
   const now=g.time,u=node('earned'),msg=node('notice')
   if(frame.boxes.clock){
     const full=clocks(g.hour)
     write(node('hour'),frame.boxes.clock.w<frame.caps*5.3?full.split(' ')[0]:full)
     const clock=g.fastTime?'clock':g.hour>=6.45&&g.hour<18.75?'sun':'moon'
     if(lastBasis!==clock){markup(node('hourIcon'),icon(clock));lastBasis=clock}
   }
   const finish=g.race?.photo
   let a=g.receipt
   // Save a pin reveal for the instant the photo clears. Ordinary XP
   // prints directly on the race slip and doesn't need a second receipt.
   if(finish&&a===finish.receipt)a=null
   if(a&&a!==lastReceipt&&a.until>now){
     lastReceipt=a
     const name=subjects[a.skill]?.[0]||a.skill
     const count=frame.band[2]<250||f.table&&frame.status[2]<250?'':'  ·  '+p.badges.length+' / 12'
     const title=a.pin?name+' pin'+count:a.up?name+' · Level '+a.level:a.title
     const gains='+'+a.xp+' '+(a.up?'':name+' ')+'XP'
     const compact=!a.up&&(!title||brief?.title===title||f.focus||a.xp<10)
     markup(u,badge(a.skill)+(compact?'<span>'+escape(gains)+'</span>':
       '<div><strong>'+escape(title)+'</strong><span>'+escape(gains)+'</span></div>'))
     u.classList.toggle('sunny',!!a.up)
     u.classList.toggle('small',compact)
     if(a.up&&!reduced&&!f.table&&!f.leaf)celebrate()
     if(a.pin){
       const n=p.badges.length,j=thresholds.indexOf(n)
       const reward=g.loonlight&&n===6?'Horseshoe Pier · Ride Loonlight':
         g.loonlight&&n===9?'Loonlight · Take the reins':g.loonlight&&n===12?'Ring in flight · Light the sky':
         n===3&&g.glider?'Hold jump on gusts or off ledges':
         g.nest&&n===1?'A gift in your room':
         j>0?outfits[j].name+' jacket · In your pack':
         g.glider&&n<3?(n===1?'2 more pins':'1 more pin')+' to glide':null
       if(reward)g.afterPin={reward,when:a.until+.05}
     }
   }
   if(!a||a.until<=now||f.leaf||a.start<liveSince-.08&&f.focus)a=null
   if(g.afterPin&&now>=g.afterPin.when&&!g.glider?.flying&&!g.activity&&!a&&
      (!g.message||g.message.until<now)&&(!delayed||delayed.until<=now)){
     g.notice(g.afterPin.reward,2.8);g.afterPin=null
   }
   // One quiet message lane. Preserve a story delivered with an award
   // (e.g. sitting in a red chair) without covering play with two cards.
   const n=g.message
   if(n!==lastMsg){
     lastMsg=n
     delayed=n?.text?{...n}:null
     if(delayed&&a&&!f.focus&&n.until-n.start>2.8&&n.start>=a.start-.08){
       delayed.until=max(delayed.until,a.until+min(3,n.until-n.start))
     }
   }
   const urgent=delayed&&/reload to save|storage unavailable|cannot save/i.test(delayed.text)
   if(urgent)a=null
   if(delayed&&(delayed.until<=now||!urgent&&(f.focus&&delayed.start<liveSince-.08||
      /^paper glider$/i.test(delayed.text)||delayed.text===brief?.title||delayed.text===brief?.sub||
      delayed.text===g.lastOffer?.label||a?.title===delayed.text)))delayed=null
   const mail=!node('postscript').hidden
   slip=finish&&!mail&&!urgent&&!f.focus?finish:null
   if(slip){
     visible(u,false);visible(msg,false)
     return false
   }
   visible(u,!!a&&!mail)
   visible(msg,!mail&&!a&&!!delayed&&!f.leaf)
   if(!msg.hidden)write(msg,delayed.text)
   return !mail&&u.hidden&&msg.hidden
 }
 function score(f,brief){
   const banner=node('brief')
   let {title,stat,sub}=brief||{}
   const fresh=g.time-liveSince<3.2
   if(title===stat||title===sub||/^paper glider$/i.test(title))title=''
   const hasStat=!!stat||stat===0
   const match=g.sport?.match
   const inPlay=match&&match.state===g.activity&&!match.done
   if(inPlay&&g.activity.drawShot?.loading)played=true
   // Court names are for the introduction. Keep the changing score and
   // coaching cue when attention turns to the ball. The result is its own title.
   if(inPlay&&(!fresh||played||f.touch&&H<318)&&(hasStat||sub))title=''
   if(!fresh&&f.focus&&title&&title===g.activity?.title&&(hasStat||sub))title=''
   const label=g.lastOffer?.label
   if(sub===stat||sub===label||f.draw&&label==='Release'&&sub==='Pull back · Release')sub=''
   const ok=timeAndAwards(f,brief)
   visible(banner,ok&&!f.leaf&&!!(title||hasStat||sub))
   if(banner.hidden)return
   const name=title?'<strong>'+escape(title)+'</strong>':''
   const tally=hasStat?'<b>'+escape(stat)+'</b>':''
   const tip=sub?'<small>'+escape(sub)+'</small>':''
   markup(banner,name+tally+tip)
 }
 function actions(){
  const act=g.activity,mode=p.mode,bike=mode==='bike',foot=mode==='foot'
  if(act!==lastActivity){liveSince=act?.since??g.time;lastActivity=act;played=false}
  const table=!!act?.tabletop,leaf=typeof act?.page==='function'
  const focus=!!act?.exclusive||table||leaf,exit=!!act&&!act.passive
  const touch=!!g.touch,pad=!!g.pad
  const o=g.lastOffer,s=o?.secondary
  const quick=pr.quick&&pr.bag[pr.quick]>0?g.pantry?.foods?.[pr.quick]:null
  const deep=!!g.deep?.active,tour=act?.id==='lake-tour'
  const deckBell=!!act?.helm||tour
  const bell=deep||deckBell||act?.id==='derby'&&act.go||act?.id==='press-portrait'||act?.id==='open-case'||
      !focus&&(bike||foot||mode==='canoe')
  // Keep the real input bindings intact. When a shortcut and a prompt
  // do the same thing, show the one where a thumb will expect it.
  const duplicate=q=>!q||q.id==='park'||q.id==='deep-echo'||q.id==='deep-bell'||exitAlias(g,q)||
    deckBell&&q.label==='Ring bell'
  const main=!duplicate(o),alt=!duplicate(s)
  const borrow=foot&&p.grounded&&(o?.id==='ride'||s?.id==='ride')
  const call=!focus&&(bike||foot&&!!g.nav?.bike)&&!borrow
  const use=!!quick&&!focus
  const cam=!!g.photos&&(deep&&o?.id!=='deep-view'||!act)
  const walk=touch&&!act?.noMove&&act?.id!=='booth'&&act?.id!=='slow-blink'&&act?.id!=='embark'
  const jump=touch&&!act?.noJump&&mode!=='seat'&&!table&&!leaf&&
    !['skips','fish','potluck','embark','window','last-summer'].includes(act?.id)
  const reverse=alt&&(!main||!act?.flippers&&(negative(o)&&!negative(s)||s.id==='ride'||s.label==='Borrow bike'))
  const first=reverse?'secondary':main?'primary':''
  const second=main&&alt?(reverse?'primary':'secondary'):''
  const lower=!!(first&&!second&&!call&&!exit&&!table&&!leaf&&negative(main?o:s))
  const alias=exitAlias(g,o)?o:exitAlias(g,s)?s:null
  const exitText=alias&&/^(?:Stand up|Get up|Wake up|Take a dip|Lobby)$/.test(alias.label)?alias.label:''
  const f={touch,pad,focus,table,leaf,flips:!!act?.flippers,draw:!!act?.drawShot?.enabled,
    exit,exitText,call,walk,jump,bell,cam,use,first,second,bike,lower}
  arrange(f)
  visible(node('walk'),walk)
  visible(node('satchel'),!!frame.boxes.satchel)
  visible(node('clock'),!!frame.boxes.clock)
  const camera=node('quickcam')
  const airborne=!act&&!p.grounded&&mode!=='swim'&&mode!=='canoe'
  if(camera.disabled!==airborne)camera.disabled=airborne
  node('mini').classList.toggle('folded',!!g.nav)
  function context(id,entry,k,floating){
   const target=node(id),box=floating||frame.boxes[id]
   target.classList.toggle('anchored',!!floating?.seen)
   target.classList.toggle('inScene',!!floating)
   if(floating){
     const prior=target._floating
     if(!prior||prior.x!==box.x||prior.y!==box.y||prior.w!==box.w||prior.h!==box.h)spot(target,box)
     if(!prior||prior.font!==box.font)target.style.setProperty('--label-size',box.font+'px')
     if(!prior||prior.side!==box.side)target.dataset.stem=box.side
     if(!prior||prior.tail!==box.tail)target.style.setProperty('--stem',box.tail+'px')
   }else if(target._floating&&box)spot(target,box)
   target._floating=floating
   visible(target,!!box)
   if(!box)return
   const positive=(id===first&&!negative(entry))||f.flips
   target.classList.toggle('positive',positive)
   const held=id==='primary'?g.input.actionHeld:g.input.secondHeld
   target.classList.toggle('holding',!!(held&&!touch&&target._binding===entry.id&&target._binding!=null))
   target._binding=entry.id
   const {snug=false,typeOnly,smallPrint=false,keyOutside=false}=floating||promptFit(entry.label,box.w,touch)
   target.classList.toggle('snug',snug)
   target.classList.toggle('typeOnly',typeOnly)
   target.classList.toggle('smallPrint',smallPrint)
   target.classList.toggle('keyOutside',keyOutside&&!table&&!leaf)
   cue(target,entry.label)
   if(floating&&target.title)target.title=''
   else if(!floating&&!target.title)target.title=entry.label
   markup(target,padStyle(g,entry.label,k,entry.icon||'stars',entry.item))
  }
  const ride=g.life.ride,near=bike&&(ride?.yourTurn||ride?.near<15&&!ride.joined&&(!ride.done||ride.queued>0))
  let brief=act?.brief||g.brief||null
  if(!focus&&!brief&&bike){
    const ring=touch?'':pad?'LB · ':'B · '
    if(ride?.yourTurn)brief={title:'The Quiet Ride',sub:ring+'Ring to lead'}
    else if(ride?.joined&&!ride.leading)brief={stat:min(70,Math.floor(ride.progress))+' / 70 m',sub:ride.near>15?'Catch up':'Ride together'}
    else if(near)brief={title:'The Quiet Ride',sub:ring+'Ring to join'}
  }
  // Teach the pocket bell with a response from the flock.
  let flock
  if(!act&&(bike||foot&&p.grounded)&&!p.airborneRoof){
    for(const bird of g.life.geese){
      if(bird.index!==0||bird.flock.flight||abs(p.y-bird.y)>2.74)continue
      const group=bird.flock,following=group.guide>g.time
      if(!following&&distance(bird,p)>(g.time-group.bell<6?15.75:7.9))continue
      if(!following&&g.world.indoor(p.x,p.z))break
      flock=group
      if(!brief&&!pr.life?.parade){
        if(following)brief={stat:min(15,Math.floor(group.progress))+' / 15 m',sub:group.distance>group.progress+4?'Let them catch up':'Keep the faculty together'}
        else if(g.time-group.bell<5.99&&group.beat)brief={stat:group.beat+' / 3',sub:'Ring after the honk'}
      }
      break
    }
  }
  const parking=bike&&g.bikes?.parking
  const loanLabel=parking?'Stay on':bike?'Hop off':borrow?(o.id==='ride'?o.label:s.label):g.nav?.bike?'Fold away bike map':'Borrow a bike'
  const action=node('quickbike'),chime=node('quickbell')
  cue(action,loanLabel)
  const shortcuts=[
   ['quickbike','G',parking?'bike':bike?'foot':g.nav?.bike?'plane':'bike'],
   ['quickbell','B',deep&&o?.id!=='deep-bell'?'sound':'bell'],
   ['quickcam','C','camera'],
   ['quickuse','Q',quick?.icon||'food'],
   ['quickexit',!pad&&o?.returnKey?'Esc':'X',exitText?alias.icon:'stop']
  ]
  for(const [id,k,shape] of shortcuts){
    const button=node(id),box=frame.boxes[id]
    visible(button,!!box)
    if(!box)continue
    const symbol=id==='quickuse'&&g.pantry?.icon?.(pr.quick)||icon(shape)
    const label=id==='quickbike'&&bike?loanLabel:id==='quickexit'?exitText:''
    const text=label&&touch&&box.w>box.h?'<span>'+escape(label)+'</span>':''
    if(id==='quickuse')cue(button,quick?.name||quick?.short||'Use item')
    if(id==='quickbell')cue(button,shape==='sound'?'Echo':'Ring the bell')
    if(id==='quickexit')cue(button,exitText||'Stop activity')
    const capOnly=id==='quickexit'&&!touch&&!exitText
    if(id==='quickexit')button.classList.toggle('capOnly',capOnly)
    markup(button,(capOnly?'':'<i>'+symbol+'</i>')+text+key(g,k))
  }
  action.classList.toggle('urgent',foot&&g.nav?.outing==='pedal'&&!borrow&&!focus)
  chime.classList.toggle('urgent',o?.id==='deep-bell'||!!near||!!g.casting?.ready||!!flock&&!pr.life?.parade&&flock.guide<=g.time&&g.time-flock.bell>.36)
  if(g.bellTap&&lastBell!==g.bellTap){
   lastBell=g.bellTap
   chime.classList.toggle('sounding',true)
  }else if(g.time-(lastBell?.time??0)>.37)chime.classList.remove('sounding')
  const leap=node('jump')
  visible(leap,jump)
  const canoe=mode==='canoe'&&!!g.lake?.sailing&&!act
  const wing=canoe?'sail':(g.glider?.ready||g.glider?.active)?'plane':'jump'
  if(!rigHint&&canoe){
    rigAge=rigAge||g.time
    if(p.sail>.2)rigHint=true
    else if(g.time>rigAge+1.2&&(!g.message||g.message.until<g.time)){
       g.notice(touch?'Hold the sail to catch the wind':(pad?'Hold X':'Hold Space')+' to hoist the sail',2.8)
       rigHint=true
    }
  }
  if(jump){
    if(leap._wing!==wing){
      leap._wing=wing;leap.innerHTML=icon(wing)
      leap.classList.toggle('wing',wing==='plane')
    }
    cue(leap,canoe?'Hold to sail':wing==='plane'?'Hold to glide':deep?'Hold to swim up':'Jump')
    leap.classList.toggle('trim',!!(canoe&&p.sail>.01))
  }
  score(f,brief)
  const intro=node('onboard')
  const show=!!(firstPlay&&!act&&!brief&&!bike&&frame.intro&&age<9&&node('notice').hidden&&node('earned').hidden)
  visible(intro,show)
  if(show)markup(intro,kb(pad?'L':'WASD')+' Move '+kb(pad?'X':'Space')+' Jump')
  const floating=layoutPrompts(f,o)
  context('primary',o,!pad&&o?.returnKey?'↵':'E',floating.primary)
  context('secondary',s,'F',floating.secondary)
  labels(o,focus,table||leaf,floating)
 }
 function update(dt){
   if(g.cinema){visible(el,false);riding=0;return}
   // Let the rider settle into a long stretch. A slower return threshold
   // avoids blinking on little hills. These remain live at full size.
   if(p.mode!=='bike'||g.activity||g.clockHeld||g.fastTime||p.speed<4.3)riding=0
   else if(p.speed>6.4)riding+=dt
   el.classList.toggle('coasting',riding>1.7)
   age+=dt
   visible(el,true)
   actions();effects()
 }
 resize()
 return {update,resize}
}
