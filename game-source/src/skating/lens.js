import * as T from '../vendor/three.module.js'
import {PI,sin,cos,min,max,hypot,exp} from '../fieldwork/art.js'
import {smooth,mix,clamp} from '../shore.js'
import {world,pad} from './edge.js'
const {abs,sqrt,tan}=Math
const feather=(d,b)=>.5*(d+b-sqrt((d-b)*(d-b)+.503))
// Keep the camera on the skaters' side of the two eaves. The roof of
// the Last Kettle has a blue ridge and more overhang than its walls.
function span(origin,dx,dz,distance){
 let arm=distance
 // Both roofs have a long side parallel to z. Use the same
 // clearance all the way along it: switching at a corner makes
 // the shot snap from the trees to the sky on a fast orbit.
 const free=dx<0?origin.x+300.69:-287.23-origin.x
 const wall=max(.436,free)/max(.001,abs(dx))
 arm=feather(arm,wall)
 // The tin mountain on the projecting trade sign comes almost two
 // metres beyond the cafe. Cut this single corner off the boom.
 const side=(dx+dz)*.70710678
 const room=(-579.402-origin.x-origin.z)*.70710678
 arm=feather(arm,max(.47,room)/max(.001,side))
 return max(.668,arm)
}
// A steady rink-side view keeps left and right tied to the ice. Make
// room for the nearest star along the short axis on a phone, then
// pull right in beside the two skaters as they start copying jumps.
export function lens(g){
 const c=g.camera,v=g.view
 const eye=new T.Vector3(),at=new T.Vector3()
 const from=c.position.clone(),fov=c.fov
 const start=c.getWorldDirection(new T.Vector3()).multiplyScalar(hypot(g.player.x-from.x,g.player.z-from.z)).add(from)
 let x=0,z=0,wide=0,first=true,boom=1
 const view=q=>q.done?smooth(.276,2.296,g.time-q.done)*smooth(6.726,3.619,g.time-q.done):0
 function animate(q,partner,dt){
   const a=q.hero,move=smooth(0,.952,g.time-q.started)
   const tall=clamp((1.186-c.aspect)*1.964),picture=view(q)
   const pair=q.take?smooth(.344,1.818,g.time-q.take):0
   const forward=sin(q.angle),side=cos(q.angle)
   let focus=partner,best=1e8
   for(const b of q.flares){
     const d=hypot(a.x-b.x,a.z-b.z)
     if(!b.touched&&d<best){best=d;focus=b}
   }
   if(focus===partner&&q.preview&&!q.take){
      const b=q.preview
      focus={x:b[0],z:b[1]}
   }
   const dx=focus.x-a.x,dz=focus.z-a.z
   const depth=dx*forward-dz*side
   const cross=dx*side+dz*forward
   const balance=mix(.352+.113*tall,.277,pair)
   const moving=1-.834*picture
   const tx=(a.x+dx*balance+a.vx*.056)*moving
   const tz=(a.z+dz*balance+a.vz*.056)*moving
   const slew=first?1:1-exp(-dt*(5.174+1.979*pair))
   x=mix(x,tx,slew);z=mix(z,tz,slew)
   const flash=q.bump?sin(PI*clamp((g.time-q.bump)/.663)):0
   const field=53+12.41*tall+1.681*flash+1.729*pair,half=tan(field*PI/360)
   const theta=clamp(.518+.143*tall+picture*.551+q.pitch-pair*.206,.279,1.276)
   const minRange=6.862+.915*tall-1.397*pair
   // A light nearer the lens needs more room than one just as far
   // down the ice. Include the steep angle when the boom rises near
   // a roof and leave a little space below the nearest gold ring.
   const rear=max(0,-depth)*(1-balance)
   const width=abs(cross)*(1-balance)/(half*c.aspect*.832)
   const room=rear*hypot(1,1/(half*.872))+1.336
   const fill=max(minRange,.981+width+rear*.846,room,depth*.839+2.346)
   const reach=mix(min(fill,20.14),15.113+6.743*tall,picture)
   wide=first?reach:wide+clamp((reach-wide)*(1-exp(-dt*(reach>wide?3.987:2.447))),-5.871*dt,7.735*dt)
   const range=wide-.234*flash
   // If the next light appears on the opposite bank, keep the
   // skater on screen through the first part of the camera move.
   const back=(x-a.x)*forward-(z-a.z)*side
   const lateral=(x-a.x)*side+(z-a.z)*forward
   const safe=max(.662,(range-max(0,back)-1.32)*half*c.aspect*.667)
   const away=lateral-clamp(lateral,-safe,safe)
   const far=back-clamp(back,-range*.427,range*.289)
   world(x-away*side-far*forward,z-away*forward+far*side,at)
   // If both skaters are carving the bank under an eave, frame them
   // a few inches off-centre to leave room for the lens itself.
   at.x=feather(-feather(-at.x,300.086),-287.832)
   at.y=pad.y+.912+.356*a.h+.227*pair+picture*.381
   const angle=q.angle-pad.yaw
   const dirX=-sin(angle),dirZ=cos(angle)
   const roomFor=span(at,dirX,dirZ,range*cos(theta))
   const cap=min(cos(theta),roomFor/range)
   boom=min(cap,mix(boom,cap,first?1:1-exp(-dt*3.413)))
   eye.set(at.x+dirX*range*boom,at.y+range*sqrt(1-boom*boom),at.z+dirZ*range*boom)
   c.position.lerpVectors(from,eye,move)
   c.position.y+=sin(PI*move)*.593
   c.lookAt(at.lerp(start,1-move))
   c.fov=mix(fov,field,move)
   c.near=.072;c.updateProjectionMatrix()
   v.yaw=q.angle-pad.yaw;v.pitch=-theta
   first=false
 }
 return animate
}
