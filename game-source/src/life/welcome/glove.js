import {Vector3,Quaternion} from '../../vendor/three.module.js'
import {grip,headset} from '../../cycles.js'
import {atan2,min,max,sin,cos,wrap,clamp} from '../walks.js'

const wheel=new Quaternion(),bar=new Vector3()
function smooth(q){
  q=min(1,max(0,q))
  return q*q*(3-2*q)
}

// Acknowledgement at speed. Keep one hand on the turning bars. The
// other peels off its grip, swings free of the basket, gives two small
// beats and returns to the grip wherever it is now.
export function hello(n){
  const hand=[0,0,0,0,0,0]
  let start=-100,side=1
  function wave(t,arm){
    if(t-start<1.9||n.lent)return
    side=arm;start=t;n.saluteAt=t;n.lastWave=t
  }
  function reset(){
    n.holdLeft=n.holdRight=null
    n.rivalry=undefined
  }
  function pose(t,dt,p,watch){
    const u=t-start
    const aboard=smooth(((n.mount??1)-.61)/.39)
    const lift=aboard*smooth(u/.39)*smooth((1.52-u)/.43)
    const turn=aboard*smooth((u+.22)/.45)*smooth((1.76-u)/.55)
    const toward=wrap(atan2(p.x-n.x,n.z-p.z)-n.yaw)
    const look=watch?clamp(toward,-1,1):0
    const target=n.lent?look:look+(side-look)*turn
    n.lookYaw+=(target-n.lookYaw)*(1-Math.exp(-dt*7.8))
    n.lookPitch+=((turn*.082)-n.lookPitch)*(1-Math.exp(-dt*7.8))
    if(n.lent){reset();return}
    n.rivalry=max(turn,watch?(1-aboard)*.92:0)
    n.holdLeft=n.holdRight=null
    if(n.mount<.24){
      // Settle a hand on the leather saddle while waiting at the kerb.
      const reach=smooth((.24-n.mount)/.24)
      hand[0]=-.059+.037*reach
      hand[1]=.764+.275*reach
      hand[2]=-.054+.275*reach
      hand[3]=-.28+.927*reach
      hand[4]=-.281*reach
      hand[5]=-.29-.79*reach
      n.holdRight=hand
      return
    }
    if(!lift)return
    grip(side,headset(n,wheel),bar)
    const beat=sin(12.24*(u-.267))
    hand[0]=bar.x+(side*(.508+.087*beat)-bar.x)*lift
    hand[1]=bar.y+(1.812+.035*cos(u*11.4)-bar.y)*lift
    hand[2]=bar.z+(-.122+.064*beat-bar.z)*lift
    hand[3]=-.28+.462*lift
    hand[4]=-n.steer+(.337*side+n.steer)*lift
    hand[5]=side*(-.29+(3.09-.493*beat)*lift)
    if(side>0)n.holdRight=hand
    else n.holdLeft=hand
  }
  return {wave,pose,reset}
}
