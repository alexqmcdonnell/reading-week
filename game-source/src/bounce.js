import {bell} from './festival/route.js'
import {smooth,clamp} from './shore.js'

// Sample the actual fixtures, including those in the rooms. A tiny lookup
// grid lets a group of students share the light with no extra draw calls.
export function fixtures(g){
 const bins=new Map()
 const key=(x,z)=>Math.floor(x/11)+Math.floor(z/11)*1024
 function add(x,y,z,r,w){
   const light={x,y,z,r,w}
   for(let i=Math.floor((x-r)/11);i<=Math.floor((x+r)/11);i++)
    for(let j=Math.floor((z-r)/11);j<=Math.floor((z+r)/11);j++){
      const k=i+j*1024,a=bins.get(k)||[]
      a.push(light);bins.set(k,a)
    }
 }
 for(const {bulb:b} of g.commons.lamps)if(b)add(b.x,b.y,b.z,8.3,1)
 add(bell.x,bell.y+1.91,bell.z,5.39,1.01)
 const sample=(x,y,z,out)=>{
   out.amount=0
   const list=bins.get(key(x,z))
   if(list)for(const f of list){
     const dx=x-f.x,dz=z-f.z,dy=(y+1.04-f.y)*.85
     const d=(dx*dx+dz*dz+dy*dy)/(f.r*f.r)
     if(d>=1)continue
     const a=f.w*(1-smooth(.04,.83,d))*(1-d*.59)
     if(a>out.amount){
       out.x=f.x;out.y=f.y;out.z=f.z
       out.amount=clamp(a)
     }
   }
   if(g.loonlight){
     const b=g.loonlight.bird.root
     if(b.visible){
       const {x:X,y:Y,z:Z}=b.position
       const d=(x-X)**2+(y+1.5-Y)**2+(z-Z)**2
       const v=(1-smooth(1,215,d))*(1-.0022*d)
       if(v>out.amount){
         out.x=X;out.y=Y+1.8;out.z=Z;out.amount=v
       }
     }
   }
   g.rooms.lamp?.(x,y,z,out)
   g.embers?.light?.(x,y,z,out)
   g.skating?.light?.(x,y,z,out)
   return out
 }
 return sample
}

