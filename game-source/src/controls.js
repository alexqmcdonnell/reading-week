import {feeling} from './feeling.js'
const {abs,min,max,sqrt,hypot,PI}=Math
const cap=x=>max(-1,min(x,1))
const signed=x=>abs(x)<.136?0:cap((x-Math.sign(x)*.136)/.864)
const project=(x,z)=>{
 const m=hypot(x,z)
 return m>1?[x/m,z/m]:[x,z]
}
// Steering and pedalling are separate controls. A bike at full lock
// should still pedal at full power. Keep the inner half of a thumbstick
// circular for fine course corrections, then open its corners gradually.
function bikeStick(x,z,dead){
 const reach=hypot(x,z)
 if(reach<=dead)return [0,0]
 const r=min(1,(reach-dead)/(1-dead))
 const k=min(1,max(0,(r-.53)/.47))
 const shape=(reach/max(abs(x),abs(z))-1)*k*k*(3-2*k)
 const gain=r*(1+shape)/reach
 return [cap(x*gain),cap(z*gain)]
}
// A bare thumb can land 2–3 px either side of top centre. At full
// pedal leave a little flat there, then gently recover the intended
// direction. No guidance towards any road or destination. Keep
// precise low-speed control, gamepad axes and the full skid arc.
function handlebar(x,z){
 const a=abs(x)
 if(z<=.72||a>=.24)return x
 const u=min(1,(z-.72)/.22)
 const k=max(0,(a-.066)/.174)
 const steered=Math.sign(x)*k*k*(.24+.306*(1-k))
 return x+(steered-x)*u*u*(3-2*u)
}
const keyActions={
 KeyE:'action',Enter:'action',KeyF:'second',Space:'jump',KeyB:'bell',
 KeyG:'call',KeyQ:'use',Backspace:'cancel',KeyC:'camera',KeyX:'cancel'
}
const panels={KeyM:'map',KeyV:'pins',Tab:'bag',KeyI:'bag',KeyP:'map',Slash:'help'}
// Disconnecting a wireless controller can invalidate even individual
// getters. Take one input sample, skipping a torn or incomplete one.
const analogue=v=>Number.isFinite(v)?cap(v):0
function sample(pads){
 for(let n=0;n<pads?.length;n++)try{
   const raw=pads[n]
   if(!raw?.connected)continue
   const a=raw.axes,buttons=raw.buttons
   if(!(buttons?.length>=12))continue
   const pressed=[]
   for(let j=0;j<min(17,buttons.length);j++)pressed.push(!!buttons[j]?.pressed)
   return {raw,slot:n,x:analogue(a?.[0]),y:analogue(a?.[1]),rx:analogue(a?.[2]),ry:analogue(a?.[3]),
     left:analogue(buttons[6]?.value),right:analogue(buttons[7]?.value),pressed}
 }catch{}
}
export function controllers(g,canvas,ui){
 const held=new Set(),live=new Set(),sticks=new Map()
 const buttons=new Map(),events=new Set()
 const $=name=>document.getElementById(name)
 const input=g.input
 const haptics=g.haptics=feeling(g,ui)
 g.systems?.push(haptics)
 let mouseShot=null,padShot=null,lastTrigger=false,cursorJob=null,recapture=false
 const take=(node,id)=>{try{node.setPointerCapture?.(id)}catch{}}
 let lookX=0,lookY=0,knob=null,prev=[],padMenu=0,look=null,lastPad=false,mouseFallback=false
 let tilted=false,menuRest=false,lastDirection='',padTime=false
 const touchMode=value=>{
  if(g.touch===value)return
  g.touch=value;document.body.classList.toggle('touch',value)
 }
 const gesture=()=>g.radio?.unlock()
 function request(){
   gesture()
   if(g.touch||g.activity?.job?.mouse||document.pointerLockElement===canvas||!ui.running())return
   recapture=false
   if(!canvas.requestPointerLock){mouseFallback=true;return}
   try{
    mouseFallback=false
    canvas.requestPointerLock()?.catch?.(()=>{mouseFallback=true})
   }catch{mouseFallback=true}
 }
 function unlock(){
   mouseFallback=false
   if(document.pointerLockElement===canvas)document.exitPointerLock?.()
 }
 function scrollOff(){
   // The field guide clears held keys and touch contacts. On returning
   // to a flight, give the player time to take hold of the wing again.
   clear();g.glider?.resume?.();unlock()
 }
 function endLook(e){
   const prev=look
   look=null
   if(!prev?.job||prev.job!==g.activity?.job)return
   // Older activities have one 'end' path for all exits. Tabletops
   // opt into a distinct 'cancel' so a lost touch cannot commit a move.
   const phase=prev.job.mouse&&e?.type!=='pointerup'?'cancel':'end'
   prev.job.touch((e?.clientX??prev.x)/innerWidth,(e?.clientY??prev.y)/innerHeight,phase)
 }
 function clear(){
  haptics.release()
  menuRest=tilted;lastDirection='';padMenu=0;padTime=false
  if(look?.job?.mouse)endLook()
  mouseShot=padShot=null;g.activity?.drawShot?.cancel()
  held.clear();events.clear();live.clear();look=null;knob=null
  for(const entry of sticks.values())entry.clear()
  sticks.clear()
  for(const el of buttons.values())el.classList.remove('pressed')
  buttons.clear()
  g.fastTime=0;g.clockHeld=false;lookX=lookY=0
  for(const k of Object.keys(input))input[k]=0
 }
 function hot(code){
   if(code==='Escape'){
    if(g.activity)g.cancel()
    else ui.open('map')
    return
   }
   if(code in panels){ui.open(panels[code]);return}
   const k=keyActions[code]
   if(k)events.add(k)
 }
 const capture=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab','Space','Enter','Escape','Slash','Backspace'])
 window.addEventListener('keydown',ev=>{
   if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.isComposing)return
   const k=ev.code
   if(ev.target?.closest?.('input,textarea,[contenteditable=true]')&&k!=='Escape')return
   if(!ui.running()){
    if(!ev.repeat&&g.pad)g.guidePad?.(null)
    if(!ev.repeat&&ui.key(k,ev))ev.preventDefault()
    return
   }
   if(capture.has(k))ev.preventDefault()
   if(ev.repeat)return
   haptics.release()
   held.add(k);touchMode(false);g.pad=false;gesture()
   if(recapture&&mouseFallback&&!g.activity&&!panels[k]&&k!=='Escape')request()
   if(!g.activity?.job?.key?.(k))hot(k)
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',clear)
 function losePad(slot){
   if(!padShot||slot!=null&&padShot.slot!==slot)return
   padShot.shot.cancel()
   padShot=null
 }
 function unplug(e){
    let slot
    try{slot=e.gamepad?.index}catch{}
    losePad(slot)
 }
 try{window.addEventListener('gamepaddisconnected',unplug)}catch{}
 window.addEventListener('pointerdown',haptics.release,true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
 document.addEventListener('pointerlockerror',()=>{mouseFallback=true})
 document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement===canvas){lookX=lookY=0;mouseFallback=false;if(g.activity?.job?.mouse)unlock()}
    else if(mouseShot){mouseShot.shot?.cancel();mouseShot=null;events.delete('action')}
 })
 window.addEventListener('mousemove',ev=>{
   if(!ui.running()||g.touch||!ev.isTrusted)return
   if(g.activity?.job?.mouse||document.pointerLockElement!==canvas&&!mouseFallback)return
   if(abs(ev.movementX)>245||abs(ev.movementY)>245)return
   if(ev.movementX||ev.movementY)haptics.release()
   lookX+=ev.movementX*.00275;lookY-=ev.movementY*.00248
 })
 canvas.addEventListener('pointerdown',e=>{
   if(!ui.running())return
   gesture()
   const direct=e.pointerType==='touch'||e.pointerType==='pen'
   const tabletop=g.activity?.job?.mouse===true&&document.pointerLockElement!==canvas
   if(direct||tabletop){
     touchMode(direct)
     // Same shortcut as Space on the way in. The landing tick consumes
     // this press, and a thumb still on the glass can't swivel the camera.
     if(direct&&g.fly&&g.menu){events.add('action');return}
     if(!direct&&e.button!==0){if(e.button===2)events.add('second');return}
     if(direct&&look&&!look.pinch&&look.id!==e.pointerId&&g.photos?.camera?.mode==='hand'&&!look.sheet&&!look.job){
       look.pinch={id:e.pointerId,x:e.clientX,y:e.clientY}
       take(canvas,e.pointerId)
       return
     }
     if(!look){
       look={id:e.pointerId,x:e.clientX,y:e.clientY}
       take(canvas,e.pointerId)
       if(!g.activity?.job?.mouse&&typeof g.activity?.page==='function')look.sheet=g.activity
       else if(g.activity?.job?.touch){
          look.job=g.activity.job
          look.job.touch(e.clientX/innerWidth,e.clientY/innerHeight,'start')
       }
     }
     return
   }
   touchMode(false)
   if(document.pointerLockElement!==canvas&&(!mouseFallback||recapture)){const resumed=mouseFallback;request();if(!resumed)return}
   if(e.button===0&&g.activity?.drawShot?.enabled){
     mouseShot={id:e.pointerId,shot:g.activity.drawShot}
   }else if(e.button===0&&g.activity?.job?.mouse===true){
     mouseShot={id:e.pointerId,job:g.activity.job}
   }else if(e.button===0&&g.activity?.holdAction){
     mouseShot={id:e.pointerId,owner:g.activity}
   }
   events.add(e.button===2?'second':'action')
 })
 canvas.addEventListener('wheel',ev=>{
    if(!ui.running()||g.photos?.camera?.mode!=='hand')return
    const unit=ev.deltaMode===2?innerHeight:ev.deltaMode===1?16:1
    if(g.photos.adjust(Math.exp(cap(-ev.deltaY*unit/360))))ev.preventDefault()
 },{passive:false})
 canvas.addEventListener('pointermove',ev=>{
   if(!look||!ui.running())return
   const other=look.pinch
   if(other&&(ev.pointerId===other.id||ev.pointerId===look.id)){
     const prev=hypot(other.x-look.x,other.y-look.y)
     const which=ev.pointerId===look.id?look:other
     which.x=ev.clientX;which.y=ev.clientY
     const now=hypot(other.x-look.x,other.y-look.y)
     if(prev>9&&now>9)g.photos?.adjust?.(now/prev)
     return
   }
   if(ev.pointerId!==look.id)return
   if(look.sheet){
     if(!look.flipped&&g.activity===look.sheet){
        const dx=ev.clientX-look.x
        if(abs(dx)>min(69,max(36,.108*innerWidth))&&abs(dx)>abs(ev.clientY-look.y)){
           look.flipped=true
           look.sheet.page(dx<0?1:-1)
        }
     }
     return
   }
   if(look.job){
     look.x=ev.clientX;look.y=ev.clientY
     if(look.job===g.activity?.job)look.job.touch(look.x/innerWidth,look.y/innerHeight,'move')
     return
   }
   if(g.activity?.noLook)return
   const k=PI/max(370,min(innerWidth,innerHeight)*1.12)
   lookX+=(ev.clientX-look.x)*k;lookY-=(ev.clientY-look.y)*k
   look.x=ev.clientX;look.y=ev.clientY
 })
 document.addEventListener('contextmenu',ev=>{if(ui.running())ev.preventDefault()})
 function stick(id,side){
  const el=$(id),nub=el.querySelector('i')
  let ptr=null
  function move(e){
   const s=sticks.get(side)
   if(ptr!==e.pointerId||!s)return
   const [x,z]=project((e.clientX-s.u)/s.r,(s.v-e.clientY)/s.r)
   s.x=x;s.z=z
   nub.style.transform='translate3d('+x*s.r+'px,'+(-z*s.r)+'px,0)'
  }
  el.addEventListener('pointerdown',e=>{
    if(ptr!==null||!ui.running())return
    e.preventDefault();gesture();touchMode(true)
    const b=el.getBoundingClientRect()
    ptr=e.pointerId
    const reset=()=>{ptr=null;el.classList.remove('pressed');nub.style.transform=''}
    sticks.set(side,{id:ptr,u:b.x+b.width/2,v:b.y+b.height/2,r:b.width*.298,x:0,z:0,clear:reset})
    take(el,ptr);el.classList.add('pressed');move(e)
  })
  el.addEventListener('pointermove',move)
 }
 stick('walk','walk')
 for(const el of document.querySelectorAll('[data-action]')){
   el.addEventListener('pointerdown',e=>{
     if(!ui.running())return
     e.preventDefault();gesture()
     const id=el.dataset.action
     if(id==='map'||id==='bag'||id==='help'||id==='pins'){ui.open(id);return}
     if(id==='action'&&g.activity?.drawShot?.enabled){
       const space=min(innerWidth-e.clientX,innerHeight-e.clientY)
       const travel=max(44,min(space*.936,125,min(innerWidth,innerHeight)*.219))
       g.activity.drawShot.grab(e.pointerId,e.clientX,e.clientY,travel)
     }
     if(id==='time'){knob=e.pointerId;g.clockHeld=true}
     else{events.add(id);live.add(id)}
     take(el,e.pointerId);buttons.set(e.pointerId,el);el.classList.add('pressed')
   })
 }
 window.addEventListener('pointermove',e=>{
   if(buttons.has(e.pointerId))g.activity?.drawShot?.move(e.pointerId,e.clientX,e.clientY)
 },true)
 function release(e){
   if(mouseShot?.id===e.pointerId){
     if(e.type!=='pointerup'){mouseShot.shot?.cancel();events.delete('action')}
     mouseShot=null
   }
   if(buttons.get(e.pointerId)?.dataset.action==='action'&&g.activity?.drawShot){
     const cancel=e.type!=='pointerup'
     const shot=g.activity.drawShot
     if(!cancel&&shot.triggerable&&Number.isFinite(e.clientX+e.clientY))shot.move(e.pointerId,e.clientX,e.clientY)
     shot.release(e.pointerId,cancel)
     if(cancel)events.delete('action')
   }
   if(e.pointerId===look?.pinch?.id)delete look.pinch
   else if(e.pointerId===look?.id){
      if(look.pinch)look=look.pinch
      else endLook(e)
   }
   if(knob===e.pointerId){knob=null;g.fastTime=0;g.clockHeld=false}
   for(const [name,s] of sticks)if(s.id===e.pointerId){s.clear();sticks.delete(name)}
   const node=buttons.get(e.pointerId)
   if(node){
     buttons.delete(e.pointerId)
     if(![...buttons.values()].includes(node)){
       live.delete(node.dataset.action)
       node.classList.remove('pressed')
     }
   }
 }
 for(const t of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(t,release,true)
 const down=(...keys)=>keys.some(k=>held.has(k))
 // Some embedded web views expose Gamepad but deny access at call time.
 let pollPad=()=>typeof navigator!=='undefined'&&navigator.getGamepads?.()
 function read(dt){
   // Drag a real cursor on a work surface. On leaving, free movement
   // works immediately, before a user gesture can restore pointer lock.
   const table=g.activity?.job?.mouse?g.activity.job:null
   if(cursorJob!==table){
      if(look?.job===cursorJob&&cursorJob)look=null
      cursorJob=table
      lookX=lookY=0
      if(table)unlock()
      else if(!g.touch&&ui.running()&&document.pointerLockElement!==canvas)recapture=mouseFallback=true
   }
   let pad
   try{pad=sample(pollPad?.())}catch{pollPad=null}
   const b=i=>!!pad?.pressed[i]
   const rise=i=>b(i)&&!prev[i]
   let ax=signed(pad?.x||0),az=-signed(pad?.y||0),rx=signed(pad?.rx||0),ry=signed(pad?.ry||0)
   const trigger=pad?.right>.19
   const shot=g.activity?.drawShot
   const triggerShot=shot?.triggerable&&shot.enabled&&trigger
   // A lost connection is not a release. Track who began the pull so
   // stowing an idle controller can't erase a keyboard or touch shot.
   if(padShot&&padShot.slot!==pad?.slot)losePad()
   if(padShot&&(padShot.shot!==shot||!b(0)&&!triggerShot))padShot=null
   const active=pad&&(ax||az||rx||ry||trigger||pad.left>.19||pad.pressed.some(Boolean))
   if(active){g.pad=true;touchMode(false)}
   if(!pad&&lastPad){g.pad=false;prev=[];g.guidePad?.(null)}
   if(held.size||sticks.size)g.pad=false
   lastPad=!!pad
   const tilt=!!pad&&max(abs(ax),abs(az),abs(rx),abs(ry),pad.left,pad.right)>.2
   haptics.poll(pad?.raw,!(events.size||live.size||buttons.size||look||mouseShot||lookX||lookY),
      tilt&&!tilted||pad?.pressed.some((v,i)=>v&&!prev[i]))
   tilted=tilt
   if(!ui.running()){
     // Opening the map while pedalling, or choosing a pin while
     // scrolling, must not move a second control on that same tilt.
     if(!tilt)menuRest=false
     const cross=b(12)?'ArrowUp':b(13)?'ArrowDown':b(15)?'ArrowRight':b(14)?'ArrowLeft':''
     const direction=cross||(menuRest?'':az>.52?'ArrowUp':az<-.52?'ArrowDown':ax>.52?'ArrowRight':ax<-.52?'ArrowLeft':'')
     const face=rise(9)?'Menu':rise(1)?'Escape':rise(0)?'Enter':rise(2)?'Index':rise(3)?'Home':rise(4)?'Previous':rise(5)?'Next':''
     const repeat=direction===lastDirection
     const key=face||(repeat&&padMenu>0?'':direction)
     if(key)padMenu=repeat&&!face ? .135 : .303
     lastDirection=direction
     const scroll=!menuRest&&!direction&&!key&&abs(ry)>.24 ? Math.sign(ry)*(abs(ry)-.24)/.76 : 0
     if(active&&(key||scroll||!menuRest&&(hypot(ax,az)>.119||abs(pad.right-pad.left)>.19))){
       const used=g.guidePad?.({key,dt,cross,scroll,x:menuRest?0:ax,y:menuRest?0:-az,zoom:menuRest?0:pad.right-pad.left})
       if(!used&&key){
         if(key==='Menu'||key==='Escape')ui.key('Escape')
         else if(key==='Enter'||key.startsWith('Arrow'))ui.key(key)
       }
       if(face&&tilt)menuRest=true
     }
   }else{
     if(rise(9)||rise(8)&&!g.activity)ui.open('map')
     if(rise(8)&&g.activity)events.add('cancel')
     if(rise(3))ui.open('bag')
     if(rise(0)||triggerShot&&!lastTrigger){
       if(shot?.enabled&&!shot.loading)padShot={shot,slot:pad.slot}
       events.add('action')
     }
     if(rise(1))events.add('second')
     if(rise(2))events.add('jump')
     if(rise(4))events.add('bell')
     if(rise(5))events.add('call')
     if(rise(12))events.add('camera')
     if(rise(13))events.add('use')
     const drive=sticks.get('walk')
     const keysX=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
     const keysZ=+down('KeyW','ArrowUp')-down('KeyS','ArrowDown')
     const throttle=pad?pad.right-pad.left:0
     if(g.player.mode==='bike'&&!g.activity?.freeze){
       const [px,pz]=bikeStick(pad?.x||0,-(pad?.y||0),.136)
       const [tx,tz]=bikeStick(drive?.x||0,drive?.z||0,.044)
       input.x=cap(keysX+handlebar(tx,tz)+px)
       input.z=cap(keysZ+tz+pz+throttle)
     }else{
       ax+=(drive?.x||0)+keysX
       az+=(drive?.z||0)+keysZ
       if(g.player.mode==='canoe'||g.activity?.helm)az+=throttle
       const xv=project(ax,az)
       input.x=xv[0];input.z=xv[1]
     }
     input.lookX=lookX+dt*(cap(rx+(+down('KeyL')-down('KeyJ'))))*2.85
     input.lookY=lookY+dt*(cap(-ry+(+down('KeyU')-down('KeyK'))))*1.97
     const focus=g.photos?.camera?.magnify||1
     if(focus>1){input.lookX/=focus;input.lookY/=focus}
     input.jumpHeld=down('Space')||live.has('jump')||b(2)
     input.sprint=down('ShiftLeft','ShiftRight')||b(10)||b(7)&&!triggerShot||!!drive&&hypot(drive.x,drive.z)>.91
     for(const k of ['action','second','jump','call','bell','use','camera','cancel'])input[k]=events.has(k)
     // A held click belongs to this activity only. A restart can
     // have the same identifier but is a different set of contacts.
     const pressing=mouseShot&&(mouseShot.owner?mouseShot.owner===g.activity:
       mouseShot.job?mouseShot.job===g.activity?.job:mouseShot.shot===shot)
     input.actionHeld=live.has('action')||down('KeyE','Enter')||b(0)||!!triggerShot||!!pressing
     // Disc golf lets the left stick aim while the right wrist banks the disc.
     // Free mouse movement still aims until the throw is drawn.
     input.bank=shot?.tilt?input.lookX-(g.touch||input.actionHeld?0:lookX):0
     input.drawDepth=shot?.tilt&&!g.touch?lookY:0
     input.secondHeld=live.has('second')||down('KeyF')||b(1)
     input.callHeld=live.has('call')||down('KeyG')||b(5)
     // Coasting on one pedal: no pedalling, and only a little steering.
     if(g.player.glideOff){input.z=0;input.x*=.55}
     if(g.life?.autopilot){input.x=0;input.z=0}
     padTime=b(15)&&(padTime||rise(15))&&!g.menu&&ui.running()
     if(g.clockHeld||down('KeyT')||padTime)g.fastTime=(g.fastTime||0)+dt
     else g.fastTime=0
   }
   lastTrigger=trigger
   if(pad)prev=pad.pressed
   padMenu-=dt;lookX=lookY=0;events.clear()
   return input
 }
 return {read,clear:scrollOff,request,unlock}
}
