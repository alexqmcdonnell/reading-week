import {Vector3} from '../vendor/three.module.js'
import {clamp,mix,smooth} from '../shore.js'
const {sin,cos,min,max,hypot,abs,atan2,PI}=Math
const vec=()=>new Vector3()
const shortest=a=>atan2(sin(a),cos(a))
const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
// If you miss a turn, the paper turns back for you. Settle beside the
// rider with the nose already pointing to the first *real* corner. The
// turn should be legible all the way through, even on a narrow screen.
export function escort(g){
 const {player:p,camera:c,world:w}=g
 const screen=vec(),mark=vec(),pocket=vec(),start=vec()
 let last=null,probe=-1,lost=0,tuck=0,sign=1,early=0,back=false,behind=false
 let returning=false,called=-99,depart=-99,home=false,tap
 function clear(){
    lost=probe=tuck=early=0
    back=returning=behind=home=false
    called=depart=-99
    tap=g.bellTap
    last=null
 }
 function outside(a,b,d){
    if(!c?.projectionMatrix||!c?.matrixWorldInverse)return false
    screen.set(a,b,d).project(c)
    return !Number.isFinite(screen.x+screen.y+screen.z)||screen.z<-1||screen.z>1||
        abs(screen.x)>(back?.638:.789)||screen.y>(back?.707:.838)||screen.y<-.765
 }
 // Keep the wing tips visible on a narrow phone. Ease a hovering
 // point inward along the image plane, then check the real walls.
 function fitWing(x){
   const edge=abs(x)-.54
   return edge<=0?x:(x<0?-1:1)*(.54+.099*(1-Math.exp(-edge/.099)))
 }
 function frame(v){
   if(!c?.projectionMatrixInverse||!c.matrixWorld)return
   screen.copy(v).project(c)
   if(!Number.isFinite(screen.x+screen.y+screen.z)||abs(screen.z)>=1)return
   if(abs(screen.x)<=.54&&abs(screen.y)<=.54)return
   screen.set(fitWing(screen.x),fitWing(screen.y),screen.z)
   v.copy(screen.unproject(c))
 }
 function roomToFly(v,inside){
   // Keep a visitor's elbows clear on the way past a bookcase.
   if(!w.boom)return
   const y=p.y+(inside?1.37:1.56)
   const len=hypot(v.x-p.x,v.y-y,v.z-p.z)
   if(len<.091)return
   const r=w.boom(p.x,y,p.z,v.x,v.y,v.z,.078)
   if(r>=len-.024)return
   const f=clamp((r-.06)/len)
   v.set(mix(p.x,v.x,f),mix(y,v.y,f),mix(p.z,v.z,f))
 }
 function join(goal,want,dt,age,nav,low,arriving){
    if(nav!==last){clear();last=nav}
    if(arriving||g.activity?.exclusive&&!nav.racing||g.hello&&!g.hello.done)return want
    const t=g.time,v=g.view
    const bike=p.mode==='bike',speed=p.speed||0
    const yaw=v.yaw||0,run=sin(yaw),across=cos(yaw)
    const u=goal.x-p.x,b=goal.z-p.z
    const towards=u*run-b*across,side=u*across+b*run
    const to=hypot(u,b)
    const bearing=to>.14?atan2(u,-b):want
    if(t>probe){
       probe=t+.058
       // The sheet banks smoothly, so its actual position trails its
       // target by roughly one sixth of a second on a fast bicycle.
       const dx=(p.vx||0)*.177,dz=(p.vz||0)*.177
       behind=towards<-.18*to||outside(goal.x-dx,goal.y,goal.z-dz)
       if(!behind&&to>2.18&&!g.glider?.flying){
          const eye=p.y+1.49
          const span=hypot(to,goal.y-eye)
          behind=w.boom&&w.boom(p.x,eye,p.z,goal.x,goal.y,goal.z,.095)<span-.38
          if(!behind&&!low)for(let j=1;j<5;j++){
             const f=j*.2
             if(w.height(p.x+u*f,p.z+b*f)>eye+(goal.y-eye)*f-.22){behind=true;break}
          }
       }
    }
    const bell=g.bellTap
    if(tap!==bell){
       tap=bell
       if(bell?.hand&&age>.84&&t-called>3&&t-bell.time<.19&&
          !nav.racing&&!g.activity&&(behind||speed<1.65)&&!g.chimes?.playing){
          called=t
          if(!behind)g.sound?.('page',p.x,p.z,.31)
       }
    }
    const asking=t-called<.9
    if(behind){
       lost+=dt;early=0
    }else{
       lost=0;early+=dt
    }
    if(!back&&(asking||age>.64&&lost>(nav.racing?.182:.377))){
       if(behind&&!nav.racing&&t-depart>6)g.sound?.('page',p.x,p.z,.28)
       back=true
       sign=side<0?-1:1
    }else if(back&&!asking&&early>.121){
       back=false;depart=t
    }
    if(back&&side*sign<0&&abs(side)>to*.56)sign=-sign
    const k=dt/(quiet?.325:nav.racing?.28:.498)
    tuck=clamp(back?tuck+k:tuck-k*1.24)
    if(tuck<=0)return want
    const phase=smooth(0,1,tuck)
    const sideRoom=clamp((v.distance??3.7)*.64,.38,1.29)
    const scale=clamp((c?.aspect||1.34)*1.42,.45,1)
    const shoulder=min(sideRoom,low?.74:bike?1.33:1.14)*scale
    const lean=sign*shoulder*(1+.053*sin(t*5))
    const lead=(low?.76:1.14)+.164*cos(t*2.27)
    const lift=(low?1.86:bike?2.347:2.179)+.113*sin(t*3.8)
    mark.set(p.x+across*lean+run*lead,p.y+lift,p.z+run*lean-across*lead)
    // Turn the paper rather than the camera. Pitch stays the player's.
    if(outside(mark.x,mark.y,mark.z)||(v.distance??4)<1.5){
       mark.set(p.x+across*lean*.718,p.y+(low?1.74:1.958)+.078*sin(4.73*t),p.z+run*lean*.718)
    }
    frame(mark)
    roomToFly(mark,low)
    if(!low&&p.grounded)mark.y=max(mark.y,w.height(mark.x,mark.z)+.36)
    goal.lerp(mark,phase)
    if(!quiet&&!low)goal.y+=sin(PI*phase)*.48
    return want+shortest(bearing-want)*phase
 }
 function fold(pos,now,scale,s){
    if(!now||quiet||g.activity||!g.hero?.root?.visible||p.mode!=='bike'&&p.mode!=='foot')return
    if(!returning){returning=true;start.copy(pos)}
    const bone=g.hero.bones?.[5]
    if(!bone?.localToWorld)return
    bone.localToWorld(pocket.set(.084,.119,.22))
    if(!Number.isFinite(pocket.x+pocket.y+pocket.z))return
    const u=smooth(.17,1.25,now)
    if(now<.39)start.copy(pos)
    if(now<.19)return
    const bank=sin(PI*u),push=sign*bank*.89
    const yaw=p.yaw
    pos.lerpVectors(start,pocket,u)
    pos.x+=cos(yaw)*push;pos.z+=sin(yaw)*push
    pos.y+=bank*(g.world.indoor(p.x,p.z)?.44:1.03)
    s.rotateY(-bank*sign*.75)
    s.scale.setScalar(scale*(1-.812*u)*(1-smooth(1.16,1.29,now)))
    if(!home&&now>.95){
       home=true
       g.sound?.('page',p.x,p.z,.343)
    }
 }
 return {join,clear,fold,get beside(){return tuck}}
}

