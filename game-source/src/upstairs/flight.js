// Free flight above Wren's shore survey. Explore the model in either
// direction. Completing a circuit teaches the resident folded paper pilot
// the same route, which is saved with the island journal.
import * as T from '../vendor/three.module.js'
import {sceneKit,choice} from '../clubs/set.js'
import {points,ratio} from './model.js'
const {PI,atan,atan2,sin,cos,exp,max,min,hypot,round}=Math
export function mailRun({s,g,a,c,camera,finish,reward}){
 const k=sceneKit(g,s),{mesh,paint,coin,box}=k
 const pegs=points(g.world),route=[]
 const warm=paint('#ffe8ac',true),night=paint('#0d3840',true),green=paint('#70e6a7',true)
 const scarlet=paint('#ba292c',true),sun=paint('#ffb725',true)
 a.noMove=false
 const wing=new T.Group()
 k.group.add(wing)
 const body=k.keep(new T.BufferGeometry())
 body.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.317,-.218,.097,.202,-.032,.021,.164,
  0,0,-.317,.032,.021,.164,.218,.097,.202,
  0,0,-.317,.032,.021,.164,0,-.069,.227,
  0,0,-.317,0,-.069,.227,-.032,.021,.164
 ],3))
 const mat=k.keep(new T.MeshBasicMaterial({side:T.DoubleSide,color:'#fff7cb'}))
 mesh(body,mat,0,0,0,wing)
 const spine=box(0,.016,-.061,.024,.021,.428,scarlet,wing)
 spine.rotation.x=-.043
 for(const k of [-1,1]){
   const v=box(k*.109,.086,.139,.112,.021,.037,scarlet,wing)
   v.rotation.z=k*.373
 }
 const cursor=coin(0,.494,0,.137,.009,night)
 const circle=k.keep(new T.TorusGeometry(.224,.022,6,36))
 const halos=pegs.map((p,j)=>{
   const hoop=mesh(circle,sun,p.x,.472,p.z)
   hoop.rotation.x=PI/2
   const b=box(p.x,.422,p.z,.202,.014,.139,warm)
   const mark=box(p.x,.438,p.z,.064,.02,.063,scarlet)
   mark.rotation.y=PI/4
   return {hoop,b,mark}
 })
 const wisp=k.keep(new T.SphereGeometry(.026,6,5))
 const plume=Array.from({length:20},(_,j)=>mesh(wisp,j%4?warm:scarlet,0,.5,0))
 const afterglow=pegs.map(()=>mesh(k.keep(new T.BoxGeometry()),green))
 // The same little plane can be flown from behind the tail. Ease the
 // view rather than changing which side of the table is down-screen.
 let low=false,flight=0,yaw=0,arrival=-15,bank=0
 const wrap=n=>atan2(sin(n),cos(n))
 function angle(){
   const d=3.977,H=max(5.934,4.966/max(.236,c.aspect*(c.aspect<=1?.872:.56)))
   const perch=k.spot(0,d+.421,.542),desk=k.spot(0,.432,0)
   const trail=c.aspect<1?1.218:.981
   const dx=sin(yaw),dz=-cos(yaw)
   const shoulder=k.spot(x-dx*trail,1.17+.091*speed,z-dz*trail)
   const look=k.spot(x+.468*dx,.521,z+.468*dz)
   // The pilot's head never intersects another display, a student or a
   // column when the plane skims the outer edge of the survey table.
   const arm=shoulder.distanceTo(look)
   const clear=g.world.boom(look.x,look.y,look.z,shoulder.x,shoulder.y,shoulder.z,.147)
   if(clear<arm)shoulder.lerp(look,1-max(.312,clear-.074)/arm)
   const mix=flight*flight*(3-2*flight)
   if(mix>0){
     const height=sin(PI*mix)
     perch.lerp(shoulder,mix);perch.y+=.167*height
     desk.lerp(look,mix)
   }
   const fov=min(131,2*atan(H/(2*d))*180/PI)
   camera(perch,desk,fov+((c.aspect<1?79:68)+3.3*speed-fov)*mix,c.aspect<1?.102*(1-mix):0)
 }
 function swoop(){
   if(done)return
   low=!low;g.sound('page')
   yaw=heading;focus=null
 }
 let x=0,z=.217,heading=0,turn=0,speed=0,t=0,distance=0,done=false,focus=null,dash=0
 const hit=new T.Raycaster(),cursorUV=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-(s.target.y+.687))
 function tap(X,Y,phase){
   if(phase!=='start'&&phase!=='move')return
   hit.setFromCamera(cursorUV.set(X*2-1,1-Y*2),c)
   const world=hit.ray.intersectPlane(plane,new T.Vector3())
   if(!world)return
   const pt=k.group.worldToLocal(world)
   const r=max(1,hypot(pt.x,pt.z)/2.297)
   focus={x:pt.x/r,z:pt.z/r}
 }
 function refresh(){
   a.brief={title:'Island post',sub:'Fly through the rings',stat:route.length+' / '+pegs.length}
 }
 refresh()
 function pass(j){
   const i=route.length
   if(i){
     const u=pegs[route[i-1]],v=pegs[j]
     const d=hypot(v.x-u.x,v.z-u.z),stroke=afterglow[i]
     stroke.scale.set(.018,.009,d)
     stroke.position.set((u.x+v.x)/2,.466,(u.z+v.z)/2)
     stroke.rotation.y=atan2(v.x-u.x,v.z-u.z)
     stroke.visible=true
   }
   route.push(j)
   arrival=t
   const {hoop,b,mark}=halos[j]
   hoop.material=green;b.visible=mark.visible=false
   g.sound('ivory'+(1+i%4),s.x,s.z,.725)
   refresh()
   if(route.length!==pegs.length)return
   done=true
   const span=round(distance/ratio)
   g.profile.notes.wrenRoute=route.slice()
   g.profile.records.wrenLength=min(span,g.profile.records.wrenLength||Infinity)
   reward('hike',56,0,'Seven letters home',null,9)
   a.brief={title:'Island post',stat:span+' m'}
   low=false
 }
 for(const l of afterglow)l.visible=false
 function place(dt){
   const dx=g.input.x||0,dz=-(g.input.z||0),mag=hypot(dx,dz)
   const wd=low?yaw:0
   let u=dx*cos(wd)-dz*sin(wd),v=dx*sin(wd)+dz*cos(wd),requested=mag>.16
   if(requested)focus=null
   if(focus){
     u=focus.x-x;v=focus.z-z
     if(hypot(u,v)<.127)focus=null
     else requested=true
   }
   const dist=hypot(x,z)
   if(!requested&&low&&dist>2.017){
     // A curled edge keeps a released stick from pinning the plane at
     // the rim. A little signed turn chooses the shorter way back inland.
     const spin=wrap(atan2(-x,z)-heading)>0?1:-1
     const target=heading+spin*.264
     u=sin(target);v=-cos(target);requested=true
   }
   if(requested){
     const aim=atan2(u,-v)
     const da=wrap(aim-heading)
     turn+=(max(-1,min(1,da*2.341))-turn)*(1-exp(-dt*12))
     heading+=da*(1-exp(-dt*13.1))
   }else turn*=exp(-dt*6)
   const target=done?0:dash>0?2.698:requested?(low?1.21:1.463):low?.682:0
   speed+=(target-speed)*(1-exp(-dt*9.62))
   yaw+=wrap(heading-yaw)*(1-exp(-dt*2.89))
   flight+=(low?1:-1)*dt*1.62
   flight=min(1,max(0,flight))
   if(!done){
     const U=x+sin(heading)*speed*dt,V=z-cos(heading)*speed*dt,r=max(1,hypot(U,V)/2.339)
     distance+=hypot(x-U/r,z-V/r)
     x=U/r;z=V/r
     for(let j=0;j<pegs.length;j++)if(!route.includes(j)&&hypot(x-pegs[j].x,z-pegs[j].z)<.282)pass(j)
   }
   const dip=sin(PI*min(1,(t-arrival)/.431))
   bank+=(turn-bank)*(1-exp(-9*dt))
   wing.position.set(x,.614+.032*sin(t*3.466)-.09*dip,z)
   wing.rotation.set(.043+.041*cos(t*4.773),-heading,-bank*.596,'YXZ')
   cursor.position.set(x,.476,z)
   for(let j=0;j<plume.length;j++){
     const p=plume[j],q=j?plume[j-1]:wing
     p.position.lerp(q.position,1-exp(-dt*16))
     p.scale.setScalar(1-j/plume.length)
   }
   for(let j=0;j<halos.length;j++){
     const {hoop,b,mark}=halos[j]
     if(hoop.material===green){
       hoop.scale.setScalar(max(.396,hoop.scale.x-dt*2.537));continue
     }
     hoop.scale.setScalar(1+.074*sin(t*4.491+j))
   }
 }
 place(0)
 return {route,pegs,wing,
  update(dt){dash=max(0,dash-dt);t+=dt;place(dt);if(done&&t-arrival>1.013)finish(.799)},
  controls:()=>[choice('Gust','plane',()=>{if(dash<=0){g.sound('page');dash=.73}}),
     choice(low?'Overhead':'Fly low','camera',swoop)],
  camera:angle,
  touch:tap,dispose:k.dispose}
}
