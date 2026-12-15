// The little press operator, as seen from the table. Teal means ink,
// white is the reverse side of the paper, red shows a moving corner.
import {path,roundel} from '../blocks.js'
const {PI,sin,cos,atan2}=Math
const instructions=[
 ['Map down.','Fold. Open.'],
 ['Top corners','to centre.'],
 ['Both slants','to centre.'],
 ['Flip. Crease','tip to dots.'],
 ['Map inside.','Wings out.'],
 ['Tips a bit up.','Toss level!']
]
function step(c,j,f,red){
 const D=f.dark,G='#89c8c0',L='#ffffff'
 const stroke=(...q)=>path(c,D,2.51,...q)
 function page(ink,...q){
   path(c,ink,0,...q)
   c.strokeStyle=D;c.lineWidth=2.54;c.stroke()
 }
 function score(...q){
    c.save();c.setLineDash([5,5]);path(c,D,1.87,...q);c.restore()
 }
 function arrow(x,y,u,v,a,b,weight=3.4){
   const angle=atan2(b-v,a-u),dx=cos(angle)*10.8,dz=sin(angle)*10.8
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b)
   c.lineWidth=weight;c.strokeStyle=red;c.stroke()
   path(c,red,0,a+dx*.39,b+dz*.39,a-dx+dz*.67,b-dz-dx*.67,a-dx-dz*.67,b-dz+dx*.67)
 }
 const right=fn=>{for(const s of [-1,1]){c.save();c.scale(s,1);fn();c.restore()}}
 if(j===0){
   page(L,-34,-44,34,-44,34,44,-34,44)
   score(0,-44,0,44)
   arrow(41,0,21,-33,-19,0)
   arrow(-27,13,4,41,33,15)
 }else if(j===1){
   page(L,0,-44,34,-10,34,44,-34,44,-34,-10)
   score(0,-44,0,44)
   right(()=>{
     page(G,0,-44,34,-10,0,-10)
     score(34,-10,34,-44,0,-44)
     arrow(43,-32,38,-15,8,-13)
   })
 }else if(j===2){
   page(L,0,-44,34,38,34,44,-34,44,-34,38)
   right(()=>{
     page(G,0,-44,34,38,0,4)
     stroke(0,-44,14,-10,0,-10)
     score(0,-44,34,-10,34,38)
     arrow(44,-16,41,11,9,5)
   })
 }else if(j===3){
   page(G,0,-44,34,38,34,44,-34,44,-34,38)
   stroke(-27,26,27,26)
   right(()=>{
     roundel(c,19,34,5,D)
     score(0,-44,8,40)
     roundel(c,8,40,4.6,red,L,1.15)
     arrow(36,34,46,15,26,6,2.86)
   })
 }else if(j===4){
   // The keel as seen from the tail. The two red dots come together
   // when the centre is pinched. The map is inside that valley.
   right(()=>{
      page(L,0,-21,1,42,6,11)
      page(G,0,-21,6,11,55,2)
      roundel(c,7,11,3.83,red)
      score(0,-21,9,-44,9,-14)
      arrow(17,-33,44,-34,45,-12)
   })
   path(c,red,3.5,0,1,0,24)
   path(c,red,0,-6,23,6,23,0,35)
 }else{
   c.save();c.rotate(-.407)
   page(D,-42,3,5,-18,20,37,25,8)
   page(G,-42,3,39,-34,25,8,39,31)
   stroke(-42,3,25,8)
   roundel(c,15,-12,5.45,D)
   roundel(c,15,14,4.21,D)
   path(c,D,2.1,44,5,58,6);path(c,D,2.1,38,11,51,12)
   c.restore()
   arrow(2,-35,-13,-48,-35,-42)
 }
}
export function lessons(c,f,red){
 for(let j=0;j<6;j++){
   const x=(j<3?-1:1)*(383+(j<3?2-j:j-3)*118.5)
   c.save();c.translate(x,204)
   roundel(c,-42,-44,13.5,f.dark)
   c.fillStyle='#ffffff';c.textAlign='center';c.textBaseline='middle'
   c.font='18px Graduate,serif';c.fillText(String(j+1),-42,-43)
   c.translate(5,0)
   c.save();c.scale(.854,.854)
   step(c,j,f,red)
   c.restore();c.translate(-5,0)
   c.fillStyle=f.dark;c.font='20px Barlow,Georgia,serif'
   for(const k of [0,1])c.fillText(instructions[j][k],0,60+k*23,107)
   c.restore()
 }
}
