// Street furniture, civic life and the outdoor stalls of Bellwether.
import * as T from './vendor/three.module.js'
import {duff} from './grove/duff.js'
import {location} from './commons/place.js'
import {commerce,neighbours} from './commons/stalls.js'
import {curb} from './commons/curb.js'
import {grounds} from './commons/grounds.js'
import {facades} from './grove/facades.js'
import {promenade} from './commons/operate.js'
import {publicWorks,freeLines} from './commons/public.js'
import {lamps} from './commons/lamps.js'
import {feeders} from './commons/habitat.js'
import {chairs} from './commons/chairs.js'

export function commons(g){
 const ctx=location(g)
 publicWorks(ctx)
 chairs(ctx)
 const lampSites=lamps(ctx)
 ctx.claim(18.09,22.61,2.156,'Courier hatch')
 commerce(ctx)
 grounds(ctx)
 neighbours(ctx)
 freeLines(ctx)
 feeders(ctx)
 facades(ctx)
 const motion=promenade(ctx),apron=curb(g)

 const {ink,stations,seats}=ctx
 const frustum=new T.Frustum(),sphere=new T.Sphere(),matrix=new T.Matrix4()
 const drawers=[
   ctx.m.mount(g,ink.material,'Commons · street furniture'),
   ctx.f.mount(g,ink.material,'Commons · joinery',false),
   ctx.j.mount(g,ink.material,'Commons · festival light',false),
   ctx.v.mount(g,ink.material,'Commons · sidewalk',false)
 ]
 const light=ctx.lights.mount()
 const shadow=duff(g,{...T.UniformsUtils.clone(T.UniformsLib.fog),daylight:ink.U.bright},
  ink.U.stencil.value,[],ctx.shadows.map(({x,y,z,r})=>({x,y,z,radius:r})))
 function update(dt){
  ink.update()
  motion.update(dt)
  const c=g.camera
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  for(const draw of drawers)draw(c.position,frustum,[.72,1,1.28][g.quality??1],sphere)
  light(c.position);shadow();apron()
 }
 const offer=motion.offer
 update(0)
 return {update,offer,lamps:lampSites,seats,stations,claims:ctx.claims}
}
