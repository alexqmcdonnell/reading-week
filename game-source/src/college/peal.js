// Movable pieces are cut from the same stock as the rest of the facade.
// Two short UVs can describe an axle just as easily as a texture address.
import {Vector4} from '../vendor/three.module.js'
export const ECHO=25, WHEEL=26, REGISTER=27, TAIL=28, VINE=29, BASKET=30, NEEDLE=31
export function answer(){
 return {rotor:{value:Array.from({length:4},()=>new Vector4(0,0,0,-99))},gridAge:{value:-1},quarters:{value:new Vector4(0,0,0,0)},founder:{value:new Vector4(10,0,0,0)},knock:{value:new Vector4(0,0,99,0)},term:{value:new Vector4(1,0,0,0)}}
}
export const reedX=[-8.2,-4.1,0,4.1,8.2]
export function listen(g,{knock,term,gridAge,rotor}){
 const works=g.world.buildings.find(b=>b.id==='works')
 let heard=null,next=0,spin=-100,last=-100,repaired=g.profile?.stamps?.['club.eden-study']?-99:null
 return ()=>{
   const t=g.time||0,tap=g.bellTap,s=g.season
   if(g.profile?.stamps?.['club.eden-study']){
     repaired??=t
     gridAge.value=Math.min(6,t-repaired)
   }else{
     repaired=null
     gridAge.value=-1
   }
   if(s)term.value.set(s.autumn,s.winter,s.spring,s.summer)
   const dt=t-(tap?.time??-100)
   // A second bell can overlap the first. Let the ratchet finish its
   // travel instead of jerking every spoke back to its starting point.
   if(tap&&dt>=0&&dt<.209&&tap.time-spin>.639){
     rotor.value[next].set(tap.x,tap.z,0,tap.time)
     next=(next+1)%4
     spin=tap.time
   }
   for(let k=0;k<4;k++){
     const axle=rotor.value[k],u=(t-axle.w)/2.45
     const f=1-(1-u)*(1-u)
     axle.z=u>0&&u<1?2*Math.PI*f*f*(3-2*f):0
   }
   if(!tap||dt>=3.2||dt<0){knock.value.z=99;return}
   knock.value.set(tap.x,tap.z,dt,99)
   if(!works)return
   const X=tap.x-works.x,Z=tap.z-works.z,C=Math.cos(works.rot),S=Math.sin(works.rot)
   const u=C*X-S*Z,v=S*X+C*Z-works.d*.5
   if(v<-.88||v>8.4||Math.abs(u)>11.1||Math.abs((g.player?.y??works.y)-works.y)>4.9)return
   const key=Math.max(0,Math.min(4,Math.round(2+u/4.1)))
   knock.value.w=reedX[key]
   if(heard===tap||dt>.17||t-last<.49)return
   last=t;heard=tap
   g.sound?.('organWhistle',tap.x,tap.z,.89,{key})
 }
}
// In the plane of any face, rotors can be built from round(),
// bar() and ordinary polychrome inlay, then assigned a common pivot.
export function pin(sheet,x,y,draw,type=WHEEL){
 const at=sheet.v
 draw()
 for(let j=at;j<sheet.v;j++){
  sheet.U[2*j]=(sheet.P[3*j]-sheet.x)*sheet.c-(sheet.P[3*j+2]-sheet.z)*sheet.s-x
  sheet.U[2*j+1]=sheet.P[3*j+1]-y
  sheet.T[2*j]=type
 }
}
export const weathered=`
    if(vStone.x>=25.){
      if(vStone.x==29.||vStone.x==30.){
        float leaf=dot(vColor.rgb,vec3(.65,.6,.5));
        vec3 early=vec3(.24,.44,.085),green=vec3(.056,.237,.053);
        vec3 winter=vec3(.315,.242,.181);
        if(vStone.x==30.) {
          early=vec3(.98,.51,.53);
          green=mix(vec3(.93,.29,.083),vec3(.82,.101,.161),clamp(leaf*1.57,0.,1.));
          winter=vec3(.52,.64,.68);
        }
        vColor.rgb=vColor.rgb*term.x+(.27+1.22*leaf)*
          (winter*term.y+early*term.z+green*term.w);
      }else if(vStone.x==28.){
        float loose=clamp(1.-16.*vMapUv.y,0.,1.);
        transformed.z+=loose*(.056*sin(6.4*windTime+vRoom.x*3.7)+.047*sin(vRoom.x*4.2+3.7*windTime))/length(modelMatrix[0].xyz);
      }else{
        float scale=length(modelMatrix[0].xyz);
        float heat=0.;
        bool endWall=abs(vRoom.x)>vHouse.x+.14;
        if(knock.z<3.2){
          vec3 localDoor=endWall?vec3(sign(vRoom.x)*vHouse.x,0.,0.):vec3(0.,0.,vHouse.y);
          vec2 foot=(modelMatrix*vec4(localDoor/scale,1.)).xz;
          float nearDoor=1.-smoothstep(10.,16.,distance(foot,knock.xy));
          float age=max(0.,knock.z-.036*abs(vRoom.x));
          heat=nearDoor*smoothstep(0.,.103,age)*(1.-smoothstep(.118,1.355,age));
          if(vStone.x==27.) {
            float aired=1.-smoothstep(.86,1.32,abs(vRoom.x-knock.w));
            heat=nearDoor*aired*smoothstep(0.,.117,knock.z)*(1.-smoothstep(.21,.71,knock.z));
            transformed.y+=.167*heat/scale;
          }
          vColor.rgb+=vec3(.94,.57,.165)*heat;
          vStone.y+=.74*heat*255.;
        }
        if(vStone.x==31.||vStone.x==26.){
          float turn=0.;
          if(vStone.x==26.){
            vec3 local=endWall?vec3(sign(vRoom.x)*vHouse.x,0.,0.):vec3(0.,0.,vHouse.y);
            vec2 centre=(modelMatrix*vec4(local/scale,1.)).xz;
            for(int i=0;i<4;i++){
              vec2 delta=centre-rotor[i].xy;
              turn+=rotor[i].z*step(dot(delta,delta),169.);
            }
          }
          float angle=vStone.x==31.?(.042+.047*heat)*sin(.9723*windTime+vRoom.z)+.083*heat:windTime*.43+turn;
          float c=cos(angle),s=sin(angle);
          vec2 step2=mat2(c-1.,s,-s,c-1.)*(vMapUv*(32767./2048.))/scale;
          if(endWall)transformed.zy+=vec2(-sign(vRoom.x)*step2.x,step2.y);
          else transformed.xy+=step2;
        }
      }
    }else if((vStone.x==2.||vStone.x==3.)&&normal.y>.23){
      float dust=smoothstep(.21,.79,normal.y)*smoothstep(.24,.86,term.y);
      vColor.rgb=mix(vColor.rgb,vec3(.817,.868,.923),dust*.873);
    }
`
