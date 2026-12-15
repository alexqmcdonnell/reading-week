import {expose} from './worklight.js'
import {fixtures} from './bounce.js'
import * as T from './vendor/three.module.js'
import {rng,clamp,smooth,mix} from './shore.js'
import {start} from './plan.js'
import {outdoors} from './air.js'
import {landscape} from './ground.js'
import {rooms} from './rooms.js'
import {broadcast} from './broadcast.js'
import {commons} from './commons.js'
import {grove} from './grove.js'
import {college} from './college.js'
import {life} from './life.js'
import {actor,shoeAnchor} from './actors.js'
import {cycle} from './cycles.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
import {seasonAt} from './forecast.js'

// Multisampling stays on at every quality. Phone GPUs resolve it on chip
// at little cost, and the low-quality draw scale makes jagged edges plain.
export function island(canvas,world,{quality=1,touch=false,profile={},renderer}={}){
 const {clientWidth,clientHeight}=canvas
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,clientWidth&&clientHeight?clientWidth/clientHeight:1,.066,1575)
 const player={...start,y:world.height(start.x,start.z),mode:'foot',surface:world.surface(start.x,start.z),grounded:true,ring:0,mount:1}
 const view={yaw:player.yaw,pitch:start.pitch,reveal:!profile.position?1:0}
 const input={x:0,z:0,lookX:0,lookY:0}
 const g={shoeAnchor,scene,camera,player,view,input,renderer:renderer||new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false}),
  weather:{wind:.25,rain:0,damp:0,rainbow:0,gust:0},time:0,hour:15.78,day:1,light:1,cloud:.034,quality,world,rng,touch,profile,menu:false,
  mods:{speed:1,jump:1,grip:1,sprint:1},sound(){},notice(){},fx(){}}
 g.season=seasonAt(profile.days||1,profile.hour??g.hour)
 resetMotion(g)
 follow(g,0,true)
 return g
}

// Resident groups, closed workshops and the current race grid can each
// have hundreds of children. The live, unparented scene is traversed on
// every render (including reflections). Refresh only roots submitted this
// frame. Force the full branch on first reveal, retain ordinary explicit
// world matrix updates for tools and preserve getWorldPosition for queries.
function displayWorld(reflected,force){
 if(force||this.parent||!this.matrixAutoUpdate||!this.matrixWorldAutoUpdate)
   return T.Scene.prototype.updateMatrixWorld.call(this,force)
 this.updateMatrix()
 this.matrixWorld.copy(this.matrix)
 this.matrixWorldNeedsUpdate=false
 const children=this.children
 for(let i=0;i<children.length;i++){
   const root=children[i]
   if(root.visible||root===reflected)root.updateMatrixWorld(true)
 }
}
export function *populate(g){
 g.sky=outdoors(g);yield 'sun'
 g.ground=landscape(g);yield 'trails'
 g.college=college(g);yield 'college'
 g.grove=grove(g);yield 'trees'
 g.rooms=rooms(g);yield 'rooms'
 g.commons=commons(g);g.lantern=fixtures(g);g.glint={};yield 'shops'
 g.broadcast=broadcast(g);yield 'music'
 g.hero=actor(0,true)
 g.scene.add(g.hero.root)
 // The dressing mirror can still see the player in a close camera.
 if(g.reloadOnRestore)g.scene.updateMatrixWorld=displayWorld.bind(g.scene,g.hero.root)
 g.bike=cycle(0)
 g.scene.add(g.bike.root)
 const s=g.world.spots.find(a=>a.id==='arrival')
 g.loan={...s,yaw:1.21,lean:-.11,seed:0}
 yield 'bike'
 g.life=life(g);yield 'life'
}

export function stage(g,dt){
 g.camera.updateMatrixWorld()
 g.sky.update(dt)
 g.ground.update(dt)
 g.college.update(dt)
 g.grove.update(dt)
 g.rooms.update(dt)
 g.commons.update(dt)
 g.broadcast.update(dt)
 const p=g.player
 p.night=1-g.light
 p.lamp=p.night>.001&&g.lantern(p.x,p.y,p.z,g.glint).amount>.003?g.glint:null
 g.hero.root.visible=!g.view.close
 g.hero.attend?.(g,dt)
 // A passing high five shares this frame's exact road and wrist positions.
 // Decide before life.update, which can start or end the gesture itself.
 const together=!!p.rollingTap
 if(!together)g.hero.update(p,dt,g.time)
 if(g.bikes)g.bikes.update(dt)
 else{
  g.bike.root.visible=p.mode!=='bike'||!g.view.close
  g.bike.update(p.mode==='bike'?p:g.loan,dt,g.time)
 }
 g.life?.update(dt)
 if(together)g.hero.update(p,dt,g.time)
}
export function paint(g){
 const focus=g.activity?.worklight
 if(focus)expose(g,focus)
 else g.renderer.render(g.scene,g.camera)
 g.film?.finish()
}
