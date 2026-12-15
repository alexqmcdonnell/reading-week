import {offset} from '../shore.js'
import {reserve} from './reception.js'
const {PI}=Math
export const dance=[-6.12,.57],desk=[-4.80,-.97]
export const pads=[
 [-1.90,0,0xdd4d37], [0,-1.90,0xfabf32],
 [1.90,0,0x198d89], [0,1.90,0x7751a6]
]
export const sides=1.64
function arrange(g,b){
 const w=g.world,spots=b.stations=[],people=w.lifeSlots??=[]
 const at=(u,v,y=0)=>{const [x,z]=offset(b,u,v);return {x,z,y:y+b.y}}
 function station(kind,label,icon,u,v,x,z,y=1){
   const point=at(u,v),target=at(x,z,y)
   const yaw=Math.atan2(target.x-point.x,point.z-target.z)
   const s={id:b.id+'-'+kind,kind,label,icon,skill:'music',building:b.id,...point,target,yaw}
   spots.push(s)
   return s
 }
 function person(id,name,role,pose,u,v,yaw,dialogue,staff=false,banter=null){
   const slot={id,name,role,pose,...at(u,v),yaw:yaw-b.rot,dialogue,home:b.id,interior:true,staff}
   if(banter)slot.banter=banter
   people.push(slot)
   return slot
 }
 function box(u,v,width,depth,top,rot=0){
   const {x,z}=at(u,v)
   w.box(x,z,width,depth,b.rot+rot,b.y,b.y+top,'music-'+b.id)
 }
 function disc(u,v,r,top){
   const {x,z}=at(u,v)
   w.disc(x,z,r,b.y,b.y+top,'music-'+b.id)
 }
 if(b.id==='fm'){
   const [x,z]=desk
   box(x,z,4.49,1.29,1)
   box(x,-4.94,5.48,.57,3.77)
   box(-5.35,5.37,3.7,.93,2.39)
   box(4.30,-4.65,4.38,1.28,1.06)
   box(4.39,-6.05,4.5,.41,3.16)
   box(6.47,.95,1.23,3.78,.97)
   box(2.91,1.4,1.28,1.65,.97)
   box(5.04,4.88,4.46,.93,1.29)
   disc(4.69,.93,.641,.49)
   disc(7.16,-5.35,.37,1.51)
   disc(-7.44,4.07,.39,1.61)
   disc(-7.12,-2.58,.394,1.37)
   disc(-2.48,-2.58,.394,1.37)
   const host=person('dj-fm','Mo Chen','Radio host','talk',x-.03,-2.63,PI,
    'Phone exchange in ’58. Radio in ’76. Same coffee.',true)
   person('fm-morning','Sam Demers','Morning show','read',3.21,-2.81,-.03,
    'The librarian found a recording of the first broadcast. Twenty minutes of dial tone.')
   person('fm-tape','Ash Pope','Archivist','sip',6.34,3.42,PI,
    'Record a little tune at the Bandstand. Mo puts new ones on the air.')
   const radio=station('dedication','Take requests','note',x,z+1.71,x,z+.37,1.27)
   const crates=station('vinyl','Spin vinyl','disc',5.06,-3.19,5.05,-4.27,1.12)
   const archive=station('exchange','Patch a call','call',-5.3,3.84,-5.35,4.90,1.48)
   const tape=station('reel','Play the tape','note',5.09,3.33,5.09,4.45,1.47)
   return {b,host,radio,crates,archive,tape}
 }
 const [x,z]=dance
 box(x,-5.98,7.35,.58,3.77)
 box(4.78,-5.94,2.47,.98,1.63)
 box(9.47,-3.48,2.81,.99,1.23,-.55)
 disc(6.52,.18,1.37,1.14)
 box(7.23,6.45,6.31,1.63,.75)
 box(10.63,1.46,.84,4.52,1.74)
 box(2.39,.48,.81,3.72,1.96)
 disc(10.98,-6.04,.56,1.97)
 disc(3.54,-4.92,.28,1.48)
 for(const i of [-1,1]){
   disc(x+i*3.71,-4.44,.557,1.85)
   disc(x+i*3.76,5.54,.57,1.62)
 }
 box(-6.6,6.87,4.8,.87,1.26)
 box(2.778,5.976,2.06,1.318,2.6)
 const host=person('duet-pavilion','Kit Roy','Song leader','play',x-1.56,-3.81,2.79,
  'Hear that? We tuned the floorboards to the old piano.',true)
 person('brass','Annie Low','Percussionist','cheer',4.5,1.55,1.32,
  'The snare left with the orchestra. We’ve had a biscuit tin ever since.')
 person('winds','Robin Po','Trumpet student','sip',3.9,3.39,-2.67,
  'I came to practise scales. There’s a dance party on the floor.')
 person('choral','Nadia Lo','Alto','cheer',-10.52,1.67,1.31,
  'Leave your song on tape. You’ll hear it again in the quad.')
 const duet=station('duet','Play a duet','note',x,z,x,z-1,.39)
 const drums=station('rhythm','Drum break','note',6.5,2.44,6.52,1.15,1.39)
 const upright=station('upright','Play keys','note',4.77,-4.67,4.78,-5.41,1.19)
 const strings=station('strings','Try a guitar','note',9.05,1.46,10.23,1.46,1.18)
 const tape=station('reel','Play the tape','disc',-6.63,5.58,-6.6,6.47,1.47)
 const theatre=station('theatre','Paper theatre','stars',2.778,7.642,2.778,6.665,1.411)
 return {b,host,duet,drums,upright,tape,strings,theatre}
}
export function layout(g){
 const find=id=>g.world.buildings.find(b=>b.id===id)
 reserve(g.world)
 return {fm:arrange(g,find('fm')),stage:arrange(g,find('pavilion'))}
}
