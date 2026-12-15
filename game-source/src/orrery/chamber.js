import {frame} from './visitor.js'
import {height} from './orbit.js'
const {sin,cos}=Math
// The lunar moth appeared at North Head in '78. Making cyanotypes
// under a ship's lamp is an odd tradition, but it stuck.
export function starChamber(l,big){
 const {put,block,mark,rug,resident,lamp,glow}=l
 const {x,z,r}=frame(big)
 put('starPress',x,z,r,{big})
 block(x,z,big?3.255:3.703,big?1.194:.963,r,3.832)
 rug(x+.574*sin(r),z+.574*cos(r),4.488,2.998,r,'woven',{c:big?0x522935:0x154868,edge:0xddac6b})
 mark('starPlate',x+.248*sin(r),z+.248*cos(r),r,1.98,1.851,{label:'Draw stars',icon:'art',name:'Draw stars',skill:'sky'})
 glow(x,z+.466,2.449,4.162,1.313)
 put('skySkirt',0,.813,0,{big})
 put('printRails',0,0,0,{big})
 // Cut transparent proofs together at the back of the room. Their work
 // remains on display until someone makes new plates.
 const u=big?8.084:6.982,v=big?-6.844:-8.178
 put('lightBox',u,v,0,{big})
 block(u,v,1.721,.891,0,big?2.339:1.349)
 lamp(u,v+.112,3.073,3.511,'dome',{c:big?0xb13a35:0x2f7396})
 if(!big){
   const a=9.418,b=-4.013,angle=-Math.PI/2
   put('lunchKit',a,b,angle)
   block(a,b,3.942,.951,angle,4.213)
   mark('orbit',a-.224,b,angle,1.937,height,{label:'Test flight',icon:'plane',name:'Sandwich Orbit Society',skill:'sky'})
   glow(a-.783,b,1.46,3.403,.863)
 }
 const end=big?2.508:-2.508
 resident('point',x+cos(r)*end+sin(r)*1.507,z-sin(r)*end+cos(r)*1.507,(big?1.119:-1.119)+r,'star printer',{name:big?'Moe Beaulieu':'Astrid Mak',proof:true,
    dialogue:big?'North Head’s first guest? A moth.':'The higher the star, the higher the note.'})
 resident('talk',u+.131,v+1.137,.318,'night watch',{name:big?'Cam Beck':'Syd Ross',proof:true,
    dialogue:big?'Ring at your stars. They sing back.':'Our stories hang up front.'})
}
