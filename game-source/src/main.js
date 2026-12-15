import './platform.js'
import {plate,ferry} from './arrival.js'
import {world} from './world.js'
import {preloadCollege} from './college/atelier.js'
import {warmHill} from './commons/curb.js'
import {preloadRooms} from './rooms/press.js'
import {preloadGrove} from './grove/press.js'
import {elevation} from './landload.js'
import {island,populate,paint} from './island.js'
import {emulsion} from './emulsion.js'
import {equip} from './play.js'
import {fresh,journal} from './journal.js'
import {titleFlight,glide} from './tour.js'
import {arms} from './college/arms.js'
import {titleArt} from './insignia.js'
import {stampIcons,icon} from './glyph.js'
import {radio} from './radio.js'
import {controllers} from './controls.js'
import {paper} from './paper.js'
import {pages} from './pages.js'
import {hud} from './hud.js'
import {$,write} from './guide.js'
import {clamp} from './shore.js'
const {min,max,sqrt,round,abs}=Math
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function error(err){
  console.error(err)
  const gl=/webgl|gl context|graphics/i.test(String(err))
  $('repairHead').textContent=gl?'Graphics unavailable':'A little turbulence'
  $('repairText').textContent=gl?'Bellwether needs WebGL 2. Try closing other 3D tabs or enabling graphics acceleration.':'Reload to return to the island. Your local save will still be here.'
  $('repair').hidden=false
  document.exitPointerLock?.()
}
function drawScale(g){
  const q=g.quality
  const pixelBudget=g.touch?[.54,1.01,2.12][q]:[.92,2.22,5.08][q]
  const high=g.touch?[1.02,1.52,2.15][q]:[1.05,1.5,2.2][q]
  return min(devicePixelRatio||1,high,sqrt(pixelBudget*1000000/max(1,innerWidth*innerHeight)))
}
function fit(g,scale=1){
  g.camera.aspect=innerWidth&&innerHeight?clamp(innerWidth/innerHeight,.16,6):1
  g.camera.updateProjectionMatrix()
  g.renderScale=drawScale(g)*scale
  g.renderer.setDrawingBufferSize(max(2,innerWidth),max(2,innerHeight),g.renderScale)
}
function autoResolution(g){
 let quality=1,good=0,measured=0,time=0,cool=2
 return {
   update(dt,allowed){
    if(!allowed||dt<=.003||dt>.17||document.hidden)return
    if(cool>0){cool-=dt;return}
    measured++;time+=dt
    if(time<2.2)return
    const fps=measured/time
    let n=quality
    if(fps<25&&g.quality!==2)n=max(g.touch?.57:.65,quality*.845)
    if(fps>52){if(++good>=3)n=min(1,quality*1.1)}
    else good=0
    if(abs(n-quality)>.025){quality=n;fit(g,n);good=0;cool=3}
    measured=0;time=0
   },
   fit(){fit(g,quality)}
 }
}
function drawStart(){
  const bay=$('bay')
  function print(){
    if(innerWidth<1||innerHeight<1)return
    const k=min(2,1850/max(innerWidth,innerHeight))
    bay.width=max(1,round(innerWidth*k));bay.height=max(1,round(innerHeight*k))
    plate(bay.getContext('2d'),bay.width,bay.height)
  }
  print()
  ferry($('crossing').getContext('2d'))
  window.addEventListener('resize',print)
  const s=$('stamp').getContext('2d')
  arms(s,128,80,159)
  return ()=>{
     window.removeEventListener('resize',print)
     bay.width=bay.height=1
  }
}
async function begin(){
 const canvas=$('scene')
 const book=journal()
 const user=book.load()||fresh()
 const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<880
 const preset=book.option('quality'),quality=['0','1','2'].includes(preset)?Number(preset):touch&&((navigator.deviceMemory||6)<=4||/iPhone|iPod/i.test(navigator.userAgent))?0:1
 const fonts=['120px Alfa','120px Yellowtail','18px Graduate','600 17px Barlow']
 const font=Promise.allSettled(fonts.map(a=>document.fonts?.load(a)))
 const land=elevation()
 const leaves=preloadGrove(quality),posters=preloadRooms(),stone=preloadCollege()
 warmHill()
 let destroyed=false
 const loading=$('boot'),bar=$('fill')
 function amount(n){
    bar.style.transform='scaleX('+n+')'
    $('crossing').style.left=(17+66*n)+'%'
 }
 document.body.classList.toggle('touch',touch)
 stampIcons()
 const arrived=drawStart()
 await frame()
 amount(.09)
 const w=world(await land)
 await Promise.race([font,wait(1600)])
 titleArt($('logo').getContext('2d'))
 font.then(()=>titleArt($('logo').getContext('2d')))
 const g=island(canvas,w,{quality,profile:user,touch})
 if(quality===2||quality===1&&!touch)g.film=emulsion(g)
 g.menu=true;g.fly=true
 if(user.position){g.day=Math.max(1,user.days||1);g.hour=Number.isFinite(user.hour)?user.hour:15.62}
 const budget=autoResolution(g)
 let fittedW=innerWidth,fittedH=innerHeight,fittedDpr=devicePixelRatio
 budget.fit()
 g.radio=radio(g)
 g.sound=(...args)=>g.radio.play(...args)
 g.radio.enabled(book.option('sound')!=='0')
 g.radio.music(book.option('music')==='0'?0:1)
 canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    destroyed=true
    g.save?.();g.radio.pause(true)
    error('WebGL context lost')
 })
 canvas.addEventListener('webglcontextrestored',()=>{if(destroyed)location.reload()})
 // One renderer owns every fixed vertex buffer for this page.
 g.reloadOnRestore=true
 const shares={sun:.13,trails:.19,college:.32,trees:.425,rooms:.48,shops:.551,music:.585,bike:.602,life:.62}
 for(const name of populate(g)){
   if(shares[name])amount(shares[name])
   if(name==='trails')await Promise.race([stone,wait(85)])
   if(name==='college')await Promise.race([leaves,wait(145)])
   if(name==='trees')await Promise.race([posters,wait(145)])
   await frame()
 }
 let mode='loading',fly=null,arrival=0,first=true,elapsed=0,saveBlock=false
 const filling=equip(g,book)
 let run,then=performance.now()
 for(;;){
   const job=filling.next()
   if(job.done){run=job.value;break}
   if(performance.now()-then>13){
      amount(job.value)
      await frame();then=performance.now()
   }
 }
 const start=$('start'),front=$('title'),playHud=$('hud')
 const soundIcon=()=>{$('soundToggle').innerHTML=icon(g.radio.enabled()?'sound':'mute')}
 function sound(){
   g.radio.unlock()
   const on=g.radio.enabled(!g.radio.enabled())
   book.option('sound',on?1:0)
   soundIcon()
   if(on)g.sound('select')
 }
 function ready(){
    mode='playing';g.menu=false;g.fly=false;front.hidden=true
    document.body.classList.remove('splash')
    playHud.hidden=false
    g.save()
    $('vignette').style.backgroundColor=''
 }
 function enter(){
   if(mode!=='title')return
   g.radio.unlock()
   g.sound('open')
   book.claim()
   mode='approach';front.classList.add('leaving')
   controls.clear()
   fly=glide(g,!!user.position)
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)arrival=fly.duration
   controls.request()
 }
 function resume(){
   if(mode!=='guide')return
   mode='playing'
   diary.close()
   g.focusedButton=null
   g.radio.unlock();g.radio.pause(false);g.sound('close')
   controls.clear()
   if(!g.cinema)playHud.hidden=false
   controls.request()
   pointerFocus()
 }
 function open(page='map',id){
   if(mode!=='playing'&&mode!=='guide')return
   mode='guide'
   g.save();g.radio.pause(true)
   controls.clear();playHud.hidden=true
   diary.open(page,id)
 }
 function key(code){
   if(mode==='title'&&(code==='Enter'||code==='Space')){enter();return true}
   if(mode==='guide')return diary.key(code)
   return false
 }
 function pointerFocus(){if(!g.touch&&!g.pad)canvas.focus({preventScroll:true})}
 const ui={running:()=>mode==='playing'||mode==='approach',open,key,resume,sound,reset(){
   saveBlock=true;destroyed=true;g.radio.destroy();location.reload()
 }}
 const controls=controllers(g,canvas,ui)
 const atlas=paper(g,resume)
 const diary=pages(g,book,atlas,ui)
 const overlay=hud(g)
 g.atlas=atlas;g.guide=open
 g.help=()=>open('help')
 amount(.91)
 await frame()
 let pending=0,last=performance.now()
 function resize(){
   if(destroyed||innerWidth<1||innerHeight<1)return
   fittedW=innerWidth;fittedH=innerHeight;fittedDpr=devicePixelRatio
   budget.fit()
   overlay.resize()
   diary.resize()
   if(mode==='guide')paint(g)
 }
 const requestResize=()=>{
  if(pending)return
  pending=requestAnimationFrame(()=>{pending=0;resize()})
 }
 window.addEventListener('resize',requestResize)
 // On iOS, the keyboard changes the visual viewport on every frame of
 // its animation. Search follows it independently. Reallocating the game,
 // map and HUD buffers for each of those frames can stall the whole page.
 function resizeView(){
   if(fittedW!==innerWidth||fittedH!==innerHeight||fittedDpr!==devicePixelRatio)requestResize()
 }
 window.visualViewport?.addEventListener('resize',resizeView)
 // A player may turn their phone while the island is still taking shape.
 resizeView()
 document.addEventListener('fullscreenchange',requestResize)
 const preserve=()=>{if(!saveBlock&&mode!=='title'&&mode!=='loading'&&mode!=='approach')g.save()}
 function stepAway(){preserve();book.rest()}
 function stepBack(){
    if(!document.hidden&&mode!=='title'&&mode!=='loading')book.claim()
    last=performance.now();requestResize()
 }
 window.addEventListener('pagehide',stepAway)
 window.addEventListener('pageshow',e=>{if(e.persisted)stepBack()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stepAway()
  else stepBack()
 })
 $('soundToggle').onclick=sound;soundIcon()
 start.onclick=enter
 if(user.position){
  front.classList.add('returning')
  write(start,'Resume')
  start.setAttribute('aria-label','Resume')
 }
 titleFlight(g)
 run.tick(.016)
 if(g.renderer.compileAsync)await Promise.race([g.renderer.compileAsync(g.scene,g.camera),wait(1050)]).catch(()=>{})
 if(destroyed)return
 paint(g)
 amount(1)
 await frame()
 mode='title'
 front.hidden=false
 last=performance.now()
 loading.classList.add('done')
 setTimeout(()=>{loading.hidden=true;arrived()},720)
 function update(now){
  if(destroyed)return
  try{
   const interval=(now-last)*.001,dt=clamp(interval,.001,.0667)
   last=now
   if(mode==='guide'){
    controls.read(dt)
    requestAnimationFrame(update)
    return
   }
   budget.update(interval,mode==='playing'||mode==='title')
   const input=controls.read(dt)
   if(mode==='title')titleFlight(g)
   else if(mode==='approach'){
    arrival+=dt
    if(arrival>.45&&(abs(input.x)+abs(input.z)>.16||input.action||input.jump))arrival=fly.duration
    if(fly.roll(arrival)){
      // This frame's presses belong to the fly-in. The next tick can
      // already see a bike, seat or workbench at the saved position.
      // Keep held movement and camera axes for a continuous handover.
      for(const key of ['action','jump','second','call','bell','use','camera','cancel'])input[key]=false
      ready();pointerFocus()
    }
   }
   if(mode!=='guide'){
     run.tick(dt)
     paint(g)
     g.afterPaint?.()
     if(mode==='playing')overlay.update(dt)
   }
   requestAnimationFrame(update)
  }catch(e){preserve();error(e)}
 }
 requestAnimationFrame(update)
 return {game:g,ui,enter,diary,controls,atlas,run,get mode(){return mode}}
}
export {begin}
if(!globalThis.__bellwetherUnit)begin().catch(error)

