// Bellwether Packet Co. No. 3 • S.S. Postscript, 1912
import * as T from '../vendor/three.module.js'
import {yard} from './postscript/foundry.js'
import {origin,bellAt,floor} from './postscript/lines.js'
import {launch,machinery} from './postscript/hull.js'
import {postal} from './postscript/mail.js'
import {engine} from './postscript/engine.js'
import {postmaster} from './postscript/postmaster.js'
import {upperDeck} from './postscript/bridge.js'
import {lanterns,shipBell,chain} from './postscript/lanterns.js'

export function steamer(g){
 const root=new T.Group(),works=new T.Group()
 root.position.set(origin.x,origin.y,origin.z)
 root.name='S.S. Postscript • Bellwether Packet Co.'
 root.visible=works.visible=false
 root.add(works);g.scene.add(root)
 const bell={...bellAt},tip=new T.Vector3(-238.202,-6.87,618.026)
 let rung=-1e5,next=(g.time||0)+3.6,last=-1e5
 let Y,strike,link,windows,motor,clerk,visitor=null
 let repeat=!!g.profile?.stamps?.['deep.mail'],reply=-1e5,creak=-1e5
 // Deck contact and the sound cue are available straight away. As the
 // swimmer approaches the buoy, lay each section in a different frame.
 // No partial hull is revealed even if arriving by ferry or glider.
 function* slipway(){
   Y=yard(works)
   const L=lanterns(works)
   yield
   yield* launch(Y,L)
   yield
   upperDeck(Y,L)
   yield
   machinery(Y)
   yield
   postal(works,Y)
   yield
   strike=shipBell(works,Y,tip);link=chain(works,Y)
   windows=L.finish()
   yield
   motor=engine(works,Y,g)
   clerk=postmaster(works)
   strike(g.time||0,1e5)
 }
 let work=slipway()
 function prepare(){
   if(!work)return true
   last=g.time
   let count=g.deep?.active?(g.deep.wet>.013?3:2):1
   while(count-->0){
     if(work.next().done){
       work=null
       return true
     }
   }
   return false
 }
 function ring(){
   rung=g.time||0
   if(repeat)reply=rung
   repeat=true
   g.sound?.('wreckBell',bell.x,bell.z,1)
 }
 function update(dt){
   if(work&&last!==g.time)prepare()
   if(work)return
   const cam=g.camera?.position
   works.visible=!cam||(cam.x-origin.x)**2+(cam.z-origin.z)**2<67**2
   if(!works.visible){visitor=null;return}
   const t=g.time||0,age=t-rung
   Y.update(t,g.light??1,age,g.deep?.optics?.U)
   strike(t,age);link(t,age,t-creak);windows(t,age)
   motor(dt,t-reply)
   visitor=clerk(t,t-reply)
   if(g.player&&next<t&&age>6&&(g.player.x+265)**2+(g.player.z-618)**2<18**2){
     creak=t
     next=t+11.327+3.54*Math.sin(t)
     g.sound?.('wreckCreak',-265,618,.55)
   }
 }
 return {root,bell,tip,floor,ring,prepare,get ready(){return !work},get postmaster(){return root.visible?visitor:null},update}
}
