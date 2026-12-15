// Gravity keeps the lending rope just out of reach. A rack of four pins
// catches at each detent, then tips the little counterweight over centre.
// Mounted in the existing 1902 mechanism, in the clockmaker's scale.
import * as T from '../vendor/three.module.js'
import {firstPins,inlay} from './invitation.js'
import {rounds} from './song.js'
import {smooth} from '../shore.js'
import {DECK} from '../college/clockspace.js'
import {BELL_X,BELL_Z} from '../college/machinery.js'
const {PI,cos,sin,max,min}=Math

function nameplate(rig){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=174
 const c=canvas.getContext('2d')
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const material=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.59,side:T.FrontSide})
 const plate=new T.Mesh(new T.PlaneGeometry(1.512,.411),material)
 plate.position.set(BELL_X,DECK+.721,BELL_Z-.234)
 plate.rotation.set(-.21,PI,0,'YXZ')
 plate.name='Founders • index of loans'
 rig.terrace.add(plate)
 function print(keys){
   c.clearRect(0,0,640,174)
   for(let j=0;j<5;j++){
     const tone=['#42251c','#d59529','#fff5b5','#ad7226','#113638'][j]
     c.fillStyle=tone;c.beginPath()
     const inset=4*j
     c.moveTo(inset,85);c.lineTo(67+inset,15+inset)
     c.lineTo(573-inset,15+inset);c.lineTo(640-inset,85)
     c.lineTo(573-inset,158-inset);c.lineTo(67+inset,158-inset)
     c.closePath();c.fill()
   }
   for(let i=0;i<4;i++)inlay(c,119+134*i,86,62,keys[i])
   for(const x of [39,601]){
     c.fillStyle='#e5bb70';c.beginPath();c.arc(x,87,11,0,2*PI);c.fill()
     c.fillStyle='#594126';c.fillRect(x-7,85,14,4)
   }
   tex.needsUpdate=true
 }
 return print
}
export function clasp(g,rig){
 const cord=rig.terrace.getObjectByName('Lending cord')
 let print,previous='',fitted=-1,starting=0,lowered=false,inRoom=false
 function update(phase){
   if(!cord||!rig.root.visible||!rig.terrace.visible)return
   const active=phase==='landing'||phase==='gallery'
   const favoured=g.profile.notes.firstPins||firstPins(g)
   const eligible=!!g.jubilee?.eligible,remember=g.profile.notes.bellPins||0
   const count=eligible?4:favoured.length
   // Repeat callers hear only newly fitted pins.
   const at=g.time
   if(active&&!inRoom){
     starting=at+.418;fitted=min(remember,count);lowered=fitted===4
   }
   inRoom=active
   let drop=0
   if(active){
     const t=at-starting
     const n=1+Math.floor(t/.272)
     if(n>0&&fitted<count){
       g.sound('tinBell',undefined,undefined,.68,{key:rounds(favoured)[fitted]})
       fitted++;g.profile.notes.bellPins=fitted
       starting+=.272
     }
     const stroke=at-starting+.272
     const k=smooth(0,.213,stroke)
     const settle=stroke>0?sin(stroke*23)*Math.exp(-stroke*4):0
     drop=max(0,fitted-(1-k))*.141+.041*settle
     if(fitted===4){
       if(!lowered){g.sound('rope');lowered=true}
       drop+=.794*(smooth(0,.471,stroke)+.13*settle)
     }
     if((g.time-rig.lastStrike)<2.8)drop=1.358
   }else{
     fitted=min(count,remember)
     drop=eligible&&fitted===4?1.358:.141*fitted
   }
   cord.position.y+=1.358-drop
   if(!active)return
   const key=favoured.slice(0,fitted).join(',')
   if(!print||previous!==key){
     print??=nameplate(rig)
     print(favoured.slice(0,fitted))
     previous=key
   }
 }
 return {update}
}
