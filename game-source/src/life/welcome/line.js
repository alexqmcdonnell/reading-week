import {CatmullRomCurve3,Vector3} from '../../vendor/three.module.js'
import {overlook} from '../../firstlook.js'

const {sin,cos,atan2,hypot,min,max}=Math
const fx=sin(overlook.yaw),fz=-cos(overlook.yaw)
export const down=p=>(p.x-overlook.x)*fx+(p.z-overlook.z)*fz
export const across=p=>(p.z-overlook.z)*fx-(p.x-overlook.x)*fz
const grade=(s,u)=>[overlook.x+fx*s-fz*u,overlook.z+fz*s+fx*u]

// Pick a shoulder or the line between the old runners. Join Cedar Drive,
// cut across the field above Gannet and coast down Science Drive. At Deans,
// the west cloister opens into the quad.
export function commute(side=-1){
 const run=side===0?
  [[19,.29],[35,.48],[47,.25],[55,-.08],[66,.28],[79,.35],[93,.4],[108,.16]]:
  side>0?
  [[19,2.6],[35,2.35],[53,2.79],[65,2.1],[77,1.81],[93,2.29],[109,1.6]]:
  [[19,-2.71],[35,-2.84],[47,-2.55],[56,-2.11],[66,-2.48],[75,-2.1],
   [83,-.81],[94,-1.66],[108,-.63]]
 const turns=[...run.map(([s,u])=>grade(s,u)),[-146,-123.37],[-136,-119.66],
   [-120,-118.53],[-108,-113],[-87,-95],[-73,-79],[-68,-68],
   [-64,-63],[-57,-60],[-46,-59.45],[-37.56,-56.49],[-31.38,-48.74],[-30.8,-34],
   [-27.8,-24.53],[-23.8,-21.04],[-13.9,-19.29]]
 const line=new CatmullRomCurve3(turns.map(([x,z])=>new Vector3(x,0,z)))
 line.arcLengthDivisions=turns.length*24
 const length=line.getLength(),a=new Vector3(),b=new Vector3(),c=new Vector3()
 const at=(s,q)=>line.getPointAt(max(0,min(1,s/length)),q)
 function sample(s,out){
   s=min(length,max(s,0))
   at(s,a);at(s-.58,b);at(s+.58,c)
   const dx=c.x-b.x,dz=c.z-b.z,h=hypot(dx,dz)||1
   out.x=a.x;out.z=a.z;out.fx=dx/h;out.fz=dz/h
   out.yaw=atan2(dx,-dz)
   return out
 }
 return {length,sample}
}
