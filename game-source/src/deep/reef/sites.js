// Outward from each of the seven field buoys, just beyond its resident shoal.
// Centres are photographic marks; the basalt arch points through the door.
export const gardens=[
 {x:429,y:-4.26,z:487,id:'sugarloaf',name:'The Sugarloaf'},
 {x:523,y:-4.59,z:207,id:'basaltGate',name:'Basalt Gate'},
 {x:614,y:-5.95,z:-92,id:'agateNest',name:'Agate Cradle'},
 {x:366,y:-4.73,z:-444,id:'ghostPines',name:'Ghost Pines'},
 {x:40,y:-5.31,z:-630,id:'emberReef',name:'Ember Reef'},
 {x:-405,y:-5.02,z:-502,id:'copperFan',name:'Copper Fan'},
 {x:-623,y:-4.53,z:92,id:'giantKeys',name:'Giant’s Keys'}
]
import {habitat} from './habitat.js'
import {quarry} from './stone.js'
import {sculptors} from './shapes.js'
const {abs,min,max,sqrt}=Math
export function closeToSite(x,z,r){
  for(let k=0;k<gardens.length;k++){
    const q=gardens[k]
    if(abs(x-q.x)<r+7&&abs(z-q.z)<r+7)return true
  }
  return false
}
export function galleries(g,root,mat){
 let current=null
 function prepare(X,Z){
   let n=-1
   for(let i=0;i<gardens.length;i++){
     const q=gardens[i]
     if(abs(X-q.x)<57&&abs(Z-q.z)<57){n=i;break}
   }
   if(gardens[n]!==current?.site){
      if(current){
         root.remove(current.mesh);current.mesh.geometry.dispose()
         current=null
      }
      if(n>=0){
         const rock=quarry(gardens[n],n,g.world.height)
         sculptors[n](rock)
         habitat(rock,n)
         current=rock.finish(mat)
         root.add(current.mesh)
      }
   }
   return current?.traces
 }
 function floor(x,z,y){return current?.under(x,z,y)??-Infinity}
 function ceiling(x,z,y){
   return current?.site===gardens[1]?current.under(x,z,y,true):Infinity
 }
 function exit(x,z,y){
   if(ceiling(x,z,y)===Infinity)return null
   return {x:x<523?518.65:527.35,z:207}
 }
 function visible(p,v,eye){
   const x=p.x-eye.x,y=p.y-eye.y,z=p.z-eye.z,d=sqrt(x*x+y*y+z*z)
   if(d>15.94||d<.51)return false
   const dot=(x*v.x+y*v.y+z*v.z)/d
   if(dot<.94||dot<.986-.21*min(.21,(p.r||1.2)/d))return false
   const guard=min((p.r||1.49)+.18,2.16)
   for(let s=.19;s<d-guard;s+=.29){
      const t=s/d,X=eye.x+x*t,Y=eye.y+y*t,Z=eye.z+z*t
      if(g.deep.bed(X,Z,Y)>Y+.053||ceiling(X,Z,Y)<Y-.051)return false
   }
   return true
 }
 function rare(view,eye){
   if(!current)return null
   const {site,spots}=current
   if(!visible(site,view,eye)&&!spots.some(p=>visible(p,view,eye)))return null
   return {id:site.id,name:site.name,pts:49}
 }
 return {prepare,floor,ceiling,exit,rare}
}
