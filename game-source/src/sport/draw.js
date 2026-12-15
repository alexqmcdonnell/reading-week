// A captured thumb can wind, ease off or hold a shot indefinitely.
// Keep the last displacement through pointer-up. Slow phones can receive
// down, move and up between two simulation frames. The match owns the
// press edge so walking onto the field never loads a shot.
import {clamp,smooth} from './fields.js'

// Stretch the physical scale near the basket. The derivative goes
// smoothly from 1 to 2. Invert analytically so returning the thumb to
// the same place always restores the exact throw, even after a detour.
export function throwDistance(rest,displacement,target){
 if(!displacement)return rest
 const d=rest-target,k=clamp(.221*target,.386,5.3)
 const u=d+k*d/(k+Math.abs(d))+displacement
 return target+.5*(u+Math.sign(u)*(Math.hypot(u,2*k)-2*k))
}

export function drawShot(activity,tilt=false){
 let touch=null
 const draw={
   enabled:false,triggerable:true,tilt,loading:false,released:false,held:0,x:0,y:0,power:0,
   grab(id,x,y,travel){
     if(!draw.enabled||touch?.down)return
     touch={id,x,y,travel,dx:0,dy:0,down:true}
   },
   move(id,x,y){
     if(touch?.down&&touch.id===id){
       touch.dx=(x-touch.x)/touch.travel
       touch.dy=(y-touch.y)/touch.travel
     }
   },
   release(id,cancel){
     if(touch?.id!==id||!touch.down)return
     if(cancel)draw.cancel()
     else touch.down=false
   },
   cancel(){
     touch=null
     draw.released=draw.loading=draw.manual=false
     draw.x=draw.y=draw.held=draw.power=0
   },
   read(dt,pressed,down){
     if(!draw.enabled){draw.cancel();return false}
     if(draw.released){
       draw.released=false;draw.manual=false
       draw.x=draw.y=draw.held=draw.power=0
     }
     if(!draw.loading&&!pressed)return false
     draw.held+=dt
     draw.loading=!!down
     draw.released=!down
     if(touch){
       // A short central detent avoids power or direction changes on taps.
       const offset=v=>Math.sign(v)*clamp((Math.abs(v)-.066)/.934)
       draw.x=offset(touch.dx);draw.y=offset(touch.dy)
       if(Math.abs(draw.y)>.069)draw.manual=true
       if(!touch.down)touch=null
     }
     draw.power=draw.manual?Math.abs(draw.y):smooth((draw.held-.078)/.417)
     return draw.released
   }
 }
 activity.drawShot=draw
 return draw
}
