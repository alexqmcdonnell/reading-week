import {escort} from './return.js'
import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
const {PI,min,max,sin,cos,abs,pow,atan2,hypot}=Math
const turn=a=>atan2(sin(a),cos(a))
const vec=()=>new T.Vector3()
// A metre of paper looks enormous when a wall brings the shoulder
// camera close. Use depth along the lens, not distance to the rider.
function allowance(c,p){
 const v=c?.matrixWorldInverse?.elements,m=c?.projectionMatrix?.elements
 if(!v||!m)return 8
 const depth=-(p.x*v[2]+p.y*v[6]+p.z*v[10]+v[14])
 return max(0,.451*depth/max(m[0],m[5]))
}
function fit(size,cap){
 const span=.2*cap
 if(size<=cap-span)return size
 if(size>=cap+span)return cap
 return size-(size-cap+span)**2/(4*span)
}
// A thread of bookbinding silk. Sample by distance, for even spacing
// whether the player is walking or racing downhill with a tailwind.
function thread(g){
 const count=38
 const pos=new T.BufferAttribute(new Float32Array(3*2*count),3)
 const color=new T.BufferAttribute(new Float32Array(4*2*count),4)
 const index=[],geo=new T.BufferGeometry(),trail=Array.from({length:count},vec)
 geo.setAttribute('position',pos);geo.setAttribute('color',color)
 for(let j=1;j<count;j++){
    const k=j*2
    index.push(k-2,k-1,k,k,k-1,k+1)
 }
 geo.setIndex(index)
 const mat=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat);mesh.name='A thread of gold';mesh.frustumCulled=false
 g.scene.add(mesh);mesh.visible=false
 const perp=vec(),segment=vec(),ray=vec()
 let last,z=0
 function hide(){last=null;mesh.visible=false}
 function update(x,opacity=1){
    if(!last||last.distanceToSquared(x)>9){
       last=vec().copy(x);z=0
       for(const p of trail)p.copy(x)
    }
    const d=last.distanceTo(x)
    if(d>.072){
       const n=min(28,Math.ceil(d/.116))
       for(let j=0;j<n;j++){
         const p=trail.pop().lerpVectors(last,x,(j+1)/n)
         trail.unshift(p)
       }
       last.copy(x);z=min(z+n,count)
    }
    if(z<3){mesh.visible=false;return}
    let spacing=0
    for(let k=0;k<z;k++){
       const q=k>0?trail[k]:x
       segment.subVectors(trail[max(0,k-1)],trail[min(k+1,z-1)])
       if(k)spacing+=q.distanceTo(trail[k-1])
       const t=k/z
       perp.crossVectors(segment,ray.subVectors(q,g.camera.position)).normalize()
       const thin=fit(1,allowance(g.camera,q))
       perp.multiplyScalar(.055*(1-t)*(.81+.21*sin(t*12-g.time*5))*thin)
       for(let s=0;s<2;s++){
          const a=2*s-1,i=k*2+s
          pos.setXYZ(i,q.x+perp.x*a,q.y+perp.y*a,q.z+perp.z*a)
          color.setXYZW(i,1,.85-.55*t,.29+.31*t,opacity*(1-t)*smooth(0,.06,spacing)*.9*thin)
       }
    }
    geo.setDrawRange(0,(z-1)*6);mesh.visible=true
    pos.needsUpdate=true;color.needsUpdate=true
 }
 return {update,hide}
}
function way(points,distance,goal){
 let n=max(0,distance)
 for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j],len=hypot(x-a,z-b)
    if(n<=len||j===points.length-1){
       const k=min(1,n/max(.01,len))
       goal.x=mix(a,x,k);goal.z=mix(b,z,k)
       return atan2(x-a,b-z)
    }
    n-=len
 }
 goal.x=points[0][0];goal.z=points[0][1]
 return 0
}
// A shop can be narrow even when the route to the counter is clear.
// Slip between the jambs and wait, nose pointed at the next turn, until
// the walker has crossed too. The camera comes through a few steps later.
function sill(w,p,goal,nav,t){
 const b=w.indoor(nav.x,nav.z)
 if(!b?.portals||abs(p.y-b.y)>.69)return 0
 for(const door of b.portals){
   const x=p.x-door.x,z=p.z-door.z
   if(x*x+z*z>21)continue
   const a=sin(door.yaw),c=cos(door.yaw)
   const u=x*c+z*a,v=x*a-z*c,r=door.width*.5
   const k=smooth(3.66,2.23,v)*smooth(-1.42,-.129,v)*smooth(r+.71,r-.163,abs(u))
   if(!k)continue
   const inside=.921+max(0,-v),breeze=.085*sin(t*2.43)
   goal.x=mix(goal.x,door.x-a*inside+c*breeze,k)
   goal.z=mix(goal.z,door.z+c*inside+a*breeze,k)
   return k
 }
 return 0
}
export function glide(g,paper){
 const w=g.world,p=g.player,s=paper.sheet
 const ribbon=thread(g),buddy=escort(g)
 const spark=document.createElement('canvas');spark.width=spark.height=96
 const ctx=spark.getContext('2d'),ring=ctx.createRadialGradient(48,48,2,48,48,48)
 ring.addColorStop(0,'#fff6bcad');ring.addColorStop(.29,'#ffc5456d')
 ring.addColorStop(.75,'#ffd55619');ring.addColorStop(1,'#ffdb6600')
 ctx.fillStyle=ring;ctx.fillRect(0,0,96,96)
 const light=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(spark),depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false}))
 light.visible=false;light.renderOrder=8;g.scene.add(light)
 const delta=vec(),goal=vec(),flight=vec(),start=vec(),face=new T.Quaternion(),finish=new T.Quaternion(),euler=new T.Euler()
 let yaw=0,bank=0,dive=0,scale=0,folded=false
 function begin(){
    buddy.clear()
    paper.airborne()
    scale=s.scale.x;start.copy(s.position);face.copy(s.quaternion)
    yaw=g.view.yaw;bank=0;dive=0;folded=true
    flight.set(p.x,p.y+1.68,p.z)
    ribbon.hide()
 }
 function fly(dt,nav,age,arrival){
   if(!folded)begin()
   const t=g.time
   const dx=nav.x-p.x,dz=nav.z-p.z,d=hypot(dx,dz)
   const room=w.indoor(p.x,p.z)
   const high=g.glider?.flying||p.airborneRoof
   const low=room&&!high
   const floating=p.mode==='canoe'||p.mode==='swim'||!!g.activity?.helm
   const close=arrival||d<2.42
   let want=yaw
   if(close){
      const a=(arrival||0)*2.7+p.yaw
      const r=(low?.31:.57)*smooth(0,.32,arrival||0)
      goal.x=nav.x+cos(a)*r;goal.z=nav.z+sin(a)*r
      want=-a+PI
   }else{
      const path=nav.points||[[p.x,p.z],[nav.x,nav.z]]
      let lead=min(d,low?3.3:high?10.8:5.62+.351*min(16,p.speed))
      if(path.length>2&&(low||w.indoor(path[1][0],path[1][1]))){
        const gap=hypot(path[1][0]-p.x,path[1][1]-p.z)
        lead=min(lead,max(.9,gap+.289))
      }
      want=way(path,lead,goal)
      const breeze=(low?.15:.479)*sin(t*2.26)*smooth(.94,3,d)
      goal.x+=cos(want)*breeze;goal.z+=sin(want)*breeze
   }
   const crossing=!close&&!high&&!floating&&!nav.racing&&d<55?sill(w,p,goal,nav,t):0
   const stop=hypot(goal.x-p.x,goal.z-p.z)
   const height=close?1.94:low?1.7:1.76+smooth(2,8,stop)*.55
   let ground=w.height(goal.x,goal.z)
   if(low){
      const loft=room.loft
      const onStairs=loft&&p.y>room.y+.15&&p.y<loft.y-.18
      const up=(nav.y??room.y)>=loft?.y-.6
      // While crossing the last tread the next target already belongs
      // to the far landing. Never let the plane fall through the gallery.
      const hint=onStairs&&up?loft.y:p.y
      ground=w.deck?.(goal.x,goal.z,hint)??ground
   }
   if(floating||nav.offshore)ground=max(0,ground)
   if(high){
     const up=nav.airmail?nav.y+.76:max(.3,w.height(nav.x,nav.z))
     ground=max(ground,mix(p.y,up,min(1,stop/max(d,.31))))
   }
   goal.y=ground+height+(.088+.134*smooth(1,8,stop))*sin(t*3.3+.073)+.056*sin(t*6)
   if(nav.passDoor)goal.y-=.37
   // Keep the tips above the bob of a toque under the lintel.
   if(crossing)goal.y=mix(goal.y,p.y+2.021+.073*sin(t*3.3),crossing)
   else if(low&&!close&&!w.indoor(goal.x,goal.z))goal.y=max(goal.y,p.y+1.99+.078*sin(t*3.3))
   if(!close&&stop>.741&&(low||nav.passDoor||crossing)){
      const len=hypot(stop,goal.y-p.y-1.58)
      const visible=w.boom(p.x,p.y+1.58,p.z,goal.x,goal.y,goal.z,.122)
      if(visible<len-.023){
         const scale=max(0,visible-.155)/len
         goal.x=mix(p.x,goal.x,scale)
         goal.z=mix(p.z,goal.z,scale)
         goal.y=mix(p.y+1.58,goal.y,scale)
      }
   }
   want=buddy.join(goal,want,dt,age,nav,low,close)
   if(buddy.beside>.03&&Number.isFinite(p.vx+p.vz)){
      const ahead=.135*buddy.beside
      goal.x+=p.vx*ahead;goal.z+=p.vz*ahead
   }
   const alpha=1-pow(.0025,min(dt,.13))
   delta.subVectors(goal,flight)
   flight.addScaledVector(delta,min(alpha,25*dt/max(.1,delta.length())))
   const weight=smooth(0,.48,age)
   s.position.lerpVectors(start,flight,weight);s.position.y+=sin(PI*weight)*.59
   const a=turn(want-yaw)
   yaw+=clamp(a,-1.28,1.28)*(1-pow(.00032,dt))
   bank=mix(bank,clamp(-a*.71+.126*cos(t*2.02),-.76,.76),alpha)
   dive=mix(dive,clamp(atan2(delta.y,.95+hypot(delta.x,delta.z)), -.39,.37),alpha)
   // Roll around the nose, the vertical axis of the unfolded page.
   const cruising=1-smooth(1.22,5.57,p.speed)
   const arch=cruising*(.198+.059*cos(t*2.02))
   euler.set(-PI*.5+dive-arch+.057*sin(t*2.02),-yaw,0,'YXZ')
   finish.setFromEuler(euler)
   s.quaternion.slerpQuaternions(face,finish,weight);s.rotateY(weight*bank)
   const size=low?.688:mix(1.057+smooth(5,10,stop)*.19,.688,crossing)
   s.scale.setScalar(mix(scale,size,weight)*(1-smooth(.88,1.5,arrival||0)))
   buddy.fold(s.position,arrival,size,s)
   const raw=s.scale.x,shown=fit(raw,allowance(g.camera,s.position))
   s.scale.setScalar(mix(raw,shown,smooth(0,.203,age)))
   // A newly folded guide can be at eye level for half a second. The
   // first move at a counter needs a clear sightline just like the last.
   s.visible=!g.cinema&&!g.loonlight?.riding&&!g.activity?.tabletop&&(!g.activity?.exclusive||!!g.activity.helm||nav.racing)
   light.visible=s.visible
   g.paperInAir=s
   light.position.copy(s.position);light.scale.setScalar(s.scale.x*2.3)
   light.material.opacity=(.719+.121*sin(g.time*5))*weight*(.77+.23*g.light)*(.54+.46*s.scale.x/max(raw,.001))
   if(s.visible)ribbon.update(s.position,weight*(1-smooth(.41,1.43,arrival||0)))
   else ribbon.hide()
 }
 function hide(){if(g.paperInAir===s)g.paperInAir=null;ribbon.hide();paper.hide();light.visible=false;folded=false}
 return {begin,fly,hide,buddy}
}

