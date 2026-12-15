// Only a standard, two-motor controller. A phone, a single pulse motor
// and the browser's generic Vibration API are deliberately out of scope.
const dual='dual-rumble'
const accepts=a=>typeof a?.playEffect==='function'&&
   (a.effects==null?a.type===dual:a.effects.includes(dual))
function motor(pad){
 if(pad.mapping!=='standard'&&(pad.mapping||!/xbox|xinput/i.test(pad.id)))return
 const main=pad.vibrationActuator
 if(accepts(main))return main
 return pad.hapticActuators?.find?.(accepts)
}

export function feeling(g,ui){
 let reduced,unit,index,id,moving,blocked=false,enabled=true,armed=false
 let foreground=true
 let chime=g.profile?.notes?.chimeAt,quietUntil=-Infinity
 // Inputs, menus and the media query can interrupt a strike between
 // frames. Never queue an effect to play after the player comes back.
 function release(){
   armed=false
   if(!moving)return
   const {actuator}=moving
   moving=null
   try{Promise.resolve(actuator.reset?.()).catch(()=>{})}catch{}
 }
 function forget(){
   release()
   unit=index=id=null
   blocked=false
 }
 function unplug(e){
   try{if(e.gamepad?.index===index)forget()}catch{forget()}
 }
 try{window.addEventListener('gamepaddisconnected',unplug)}catch{}
 function away(){foreground=false;release()}
 function back(){foreground=true}
 window.addEventListener('blur',away)
 window.addEventListener('pagehide',away)
 window.addEventListener('focus',back)
 window.addEventListener('pageshow',back)
 try{
   reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
   if(reduced?.addEventListener)reduced.addEventListener('change',release)
   else reduced?.addListener?.(release)
 }catch{reduced={matches:true}}
 function supported(){
   try{return !!unit&&!blocked&&!reduced?.matches}catch{return false}
 }
 function playing(){
   try{
     return enabled&&foreground&&supported()&&g.pad&&!g.touch&&!g.menu&&!g.fly&&!g.cinema&&
       !document.hidden&&document.visibilityState!=='hidden'&&ui.running()&&document.hasFocus?.()!==false
   }catch{return false}
 }
 function poll(pad,exclusive,deliberate){
   if(!pad){
     if(unit||blocked)forget()
     return
   }
   // Some browsers return a new wrapper on every poll. The slot and
   // identity, rather than object equality, define a connection.
   try{
     if(index!==pad.index||id!==pad.id){
       forget();index=pad.index;id=pad.id
     }
     if(blocked)return
     unit=motor(pad)
     if(!exclusive||!playing())release()
     else if(deliberate)armed=true
   }catch{forget()}
 }
 function play(ms,low,high){
   const hit=moving={actuator:unit}
   quietUntil=g.time+ms*.001+.042
   // Only this particular command can invalidate this particular pad.
   // A late Bluetooth rejection mustn't disable a new connection.
   function settle(result){
     if(moving!==hit)return
     moving=null
     if(result==='not-supported'||result==='invalid-parameter'||result===false){
       blocked=true;armed=false
     }
   }
   try{
     const out=unit.playEffect(dual,{startDelay:0,duration:ms,strongMagnitude:low,weakMagnitude:high})
     if(out?.then)Promise.resolve(out).then(settle,()=>settle(false))
     else if(out!==undefined)settle(out)
   }catch{settle(false)}
 }
 // Runs immediately after motion, the bike and the belfry. A button
 // press alone has no weight. The clapper must actually hit the bell.
 function update(){
   const note=g.profile?.notes?.chimeAt
   const first=note&&note!==chime&&g.jubilee?.struck===g.time
   chime=note
   if(!armed)return
   if(!playing())return release()
   const t=g.time,p=g.player
   if(first)return play(187,.58,.21)
   if(t<quietUntil)return
   if(p.mode==='bike'&&p.grounded&&!p.wade&&p.landedAt===t&&p.jolt>.28&&p.reach>=6.5){
     // A level bunny hop travels about seven metres. Extra springs
     // or a snack shouldn't turn every one into a big landing.
     const lift=Math.min(1.45,Math.max(1,(g.mods?.jump||1)*(g.flavour?.jump||1)))
     if(p.jolt>=.69*lift||p.reach>=10.6*lift){
       const load=Math.min(1,.65*p.jolt+.35*Math.max(0,(p.reach-8)/7))
       return play(Math.round(43+57*load),.135+.44*load,.09+.11*load)
     }
   }
   if(g.bellTap?.hand&&g.bellTap.time===t&&(g.input.bell||g.input.second||g.input.action))
     play(34,.035,.48)
 }
 return {update,poll,release,get supported(){return supported()},
   get enabled(){return enabled},
   set enabled(on){enabled=!!on;if(!enabled)release()}}
}
