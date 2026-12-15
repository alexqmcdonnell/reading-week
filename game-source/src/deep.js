// Superior, below the surface. The campus still runs above you.
import * as T from './vendor/three.module.js'
import {echo} from './deep/echo.js'
import {optics} from './deep/optics.js'
import {swim} from './deep/swim.js'
import {shoal} from './deep/shoal.js'
import {steamer} from './deep/steamer.js'
import {receipt} from './deep/seats.js'
import {buoys} from './deep/buoys.js'
import {reef,gardens} from './deep/reef.js'
import {clamp,smooth,mix} from './shore.js'
const {max,min,sin,cos,hypot,abs,round,atan2}=Math
const ship={x:-250,y:-7.48,z:618}
const bell={x:-238,y:-6.4,z:618}
const face=new T.Vector3(),spot=new T.Vector3()
const delta=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function deep(g){
 const {world:w,player:p,camera:c,profile:pr}=g
 const api={active:false,depth:0,wet:0,fog:.051,echo:0,sonar:new T.Vector3(),target:null,
   get ready(){return dive.ready},optics:null,ship:null,reef:null,shoal:null,offer,update,before,bed,hide,take,ping,ring}
 const dive=swim(g,api),floats=buoys(g),letter=receipt(g)
 api.buoys=floats.list;api.gardens=gardens
 let jumping=0
 function plunge(){
   if(g.activity||p.mode!=='canoe'||w.height(p.x,p.z)>-3.2)return
   g.lake.boats.leave()
   if(g.activity?.id==='embark')jumping=g.time+1.3
 }
 api.enter=dive.enter;api.surface=dive.surface
 let next=-5,called=-1,shutter=0,expect=null
 function bed(x,z,y=-api.depth){
    return max(w.height(x,z),api.ship?.floor(x,z)??-Infinity,api.reef?.floor?.(x,z,y)??-Infinity)
 }
 function gap(u){return hypot(p.x-u.x,p.y+1.07-u.y,p.z-u.z)}
 function hide(){
    api.optics?.set(api)
    for(const sys of [api.reef,api.shoal,api.ship])if(sys)sys.root.visible=false
    g.sky.ocean.visible=g.sky.dome.visible=true
 }
 function before(dt){
   dive.arc()
   if(expect&&pr.stamps['photo.'+expect.id]){
      const n=gardens.filter(q=>pr.stamps['photo.'+q.id]).length
      expect=null
      if(n===gardens.length&&!pr.gear.fins){
         pr.gear.fins=1;p.flyingFins=true;g.save()
         g.notice('Flying fish fins · Hold jump to breach',5.1)
         g.sound('diveFind',p.x,p.z,1)
      }else if(n>0)g.notice('Sunken gardens · '+n+' / '+gardens.length,3.3)
   }
   if(jumping&&!g.activity){
      if(g.time<jumping&&p.mode==='swim')dive.enter()
      jumping=0
   }
   const offshore=p.mode==='swim'||p.mode==='canoe'
   if(!api.ship&&offshore&&delta(p,ship)<85){
     api.ship=steamer(g)
     api.ship.root.visible=false
   }
   if(api.ship&&!api.ship.ready)api.ship.prepare?.()
   if(!api.active)return
   if(!api.optics){
     api.optics=optics(g)
     api.light=echo(g)
     api.reef=reef(g)
     api.shoal=shoal(g)
   }
   dive.aim(dt)
   if(!api.active)return
   api.target=gap(bell)<96?bell:null
   if(!api.target)for(const garden of gardens)if(gap(garden)<79){api.target=garden;break}
   if(g.input.bell&&!dive.surfacing){
     if(api.ship&&gap(bell)<3.84)ring()
     else ping()
   }
   api.echo=called<0?0:(g.time-called)*19
   if(api.echo>=46){api.echo=0;called=-1}
 }
 function update(dt){
   floats.update();letter.update()
   if(!api.active)return
   api.optics.set(api)
   const wet=c.position.y<-.013
   api.light.update()
   const model=api.ship
   if(model){
      model.root.visible=wet&&delta(p,ship)<85
      if(model.root.visible)model.update(dt)
   }
   for(const sys of [api.reef,api.shoal]){
      sys.root.visible=wet
      if(wet)sys.update(dt)
   }
 }
 function take(){
   if(!api.active||dive.surfacing||shutter>g.time)return
   shutter=g.time+.67
   c.getWorldDirection(face)
   const little=api.ship?.postmaster
   let shot=null
   if(little&&c.position.x>-241.9&&gap(little)<12&&spot.copy(little).sub(c.position).normalize().dot(face)>.91)shot={id:'postmaster',name:'The Midnight Clerk',pts:72}
   shot||=api.reef?.rare?.(face,c.position)||api.shoal?.photo?.(face,c.position)||api.reef?.photo?.(face,c.position)
   if(!shot&&delta(p,ship)<29){
      for(const x of [-238,-242,-247,-253,-259,-265]){
        spot.set(x,x===-238?bell.y:ship.y,ship.z).sub(c.position).normalize()
        if(face.dot(spot)>.831)shot={id:'postscript',name:'S.S. Postscript',pts:62}
      }
   }
   if(shot&&!pr.stamps['photo.'+shot.id]&&gardens.some(q=>q.id===shot.id))expect=shot
   g.photos.capture(shot||{id:'superior',name:'Under Lake Superior',pts:19})
 }
 function ping(){
    if(!api.active||g.time<next)return
    p.echoAt=g.time;next=g.time+1.32;called=g.time
    api.sonar.set(p.x,p.y+1.07,p.z)
    if(api.target)api.light.call(api.target)
    g.sound('diveEcho',p.x,p.z,1)
 }
 function ring(){
   if(!api.active||!api.ship||gap(bell)>4)return
   p.diveBellPoint=api.ship.tip||bell;p.bellAt=g.time;api.ship.ring();api.shoal?.bell?.()
   api.sonar.copy(bell);called=g.time;next=g.time+1.17
   if(!pr.stamps['deep.mail']){
      p.mailAt=g.time;pr.notes.postcard1912=true
      g.award('hike',81,0,'S.S. Postscript · 1912','deep.mail')
      g.sound('diveFind',p.x,p.z,1)
      g.notice('Boathouse mail · In your field notes',3.46)
   }
   g.fx('stars',bell.x,bell.y+.36,bell.z)
 }
 function offer(){
   if(!api.active){
     if(!g.activity&&p.mode==='canoe'&&floats.near&&w.height(p.x,p.z)<-3.2&&dive.ready)g.offer({id:'deep-board',icon:'wave',label:'Dive',priority:16,run:plunge,secondary:{label:'Swim',icon:'paddle',run:g.lake.boats.leave}})
     if(!g.activity&&p.mode==='swim'&&dive.ready&&w.height(p.x,p.z)<-2.68)g.offer({id:'deep-enter',priority:4,icon:'wave',label:'Dive',run:dive.enter})
     return
   }
   if(g.activity?.id!=='deep'||dive.surfacing)return
   if(api.target?.id&&!pr.stamps['photo.'+api.target.id]&&api.reef?.rare?.(c.getWorldDirection(face),c.position)){
      g.offer({id:'deep-view',priority:120,icon:'camera',label:'Take photo',run:take})
      return
   }
   const at=!!api.ship&&gap(bell)<3.84
   g.offer({id:at?'deep-bell':'deep-echo',priority:119,label:at?'Ring the bell':'Echo',icon:at?'bell':'sound',run:at?ring:ping})
 }
 return api
}

