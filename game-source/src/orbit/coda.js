// The school chimes have a constellation. After a pilot takes a turn at
// the light table in Star Club, the class puts *their* drawing in the sky.
import {zero,aim} from './course.js'
import {C,vec,tau,sin,cos,max,smooth,hypot} from './paint.js'

const tower=[
 [0,-.648],[-.115,-.793],[0,-.941],[.121,-.796],[0,-.648],
 [-.299,-.568],[-.494,-.331],[-.577,.101],[-.822,.411],
 [-.222,.411],[-.198,.587],[0,.723],[.188,.588],[.232,.411],
 [.825,.411],[.573,.116],[.477,-.337],[.318,-.568],[0,-.648]
]
export function drawing(g,root,page){
 let last=null,shape=[]
 const sky=page(root)
 sky.mesh.name='Class portrait of the bell'
 const {dot,flash}=sky
 const prev=vec()
 function set(s,q){
   last=s
   const proposed=g.north?.ink?.sample?.()
   shape=proposed?.length>2&&proposed.length<40?proposed:tower
   const f=sky.mesh
   aim(f.position,s.a+.738,s.r,0)
   f.position.y=q.y+22.458
   f.rotation.y=s.a+.369+zero
 }
 function show(s,q){
   sky.mesh.visible=false
   if(!s?.done)return
   const t=s.age-s.finish
   if(t<.334||t>2.629)return
   if(last!==s)set(s,q)
   const n=shape.length
   const k=smooth(.334,1.058,t)
   const r=16.53+6.34*k
   const light=smooth(2.6,1.616,t)
   const dissolve=smooth(1.237,2.815,t)
   for(let i=0;i<n;i++){
     const [a,b]=shape[i]
     const spin=7.145*i
     const u=smooth(.337,.807,t-.35*i/n)
     const x=r*a+sin(spin)*(1-u)*8
     const y=-r*b+cos(spin)*(1-u)*6
     const z=3.573*sin(spin)*dissolve
     if(i&&u>0){
       const dx=x-prev.x,dy=y-prev.y
       const size=.274/max(.061,hypot(dx,dy))
       const h=-dy*size,v=dx*size
       const opacity=light*u
       dot(prev.x+h,prev.y+v,prev.z,C.wax,opacity)
       dot(prev.x-h,prev.y-v,prev.z,C.wax,opacity)
       dot(x-h,y-v,z,C.wax,opacity)
       dot(x+h,y+v,z,C.wax,opacity)
     }
     prev.set(x,y,z)
     const glow=light*u
     const blink=sin(g.time*6.137+i*1.276)
     const size=2.127*(.78+.22*blink)+.264
     flash(x,y,z,.623*size,C.gold,glow*.727,1)
     flash(x,y,z,.274*size,C.cream,glow,4.73)
     flash(x,y,z,.863*size,C.white,glow,.271)
   }
   for(let j=0;j<56;j++){
      const a=tau*j/56
      const f=1.07+.473*sin(2.031*j)
      const h=30*f*(.71+.59*smooth(.447,2.56,t))
      const x=h*sin(a),y=h*cos(a)-dissolve*9
      const brightness=k*light*(.77+.221*sin(5.62*t+j))
      flash(x,y,-2,.521,j%3?C.orange:C.ice,brightness,1.23)
   }
   sky.finish()
 }
 return {show}
}
