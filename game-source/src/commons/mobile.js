// A paper-and-copper automaton strung between old lamp posts by the
// printmaking class. Hinged wings answer a passing bicycle's bell.
import {colours as C} from './workshop.js'
const {sin,cos,PI,min,max,abs,atan2}=Math
function loon(j,x,y,z,yaw,reverse){
 const felt=reverse?C.port:C.spruce,dark=reverse?0x522435:0x183737
 j.at(x,y,z,yaw,68,2.161,'A little flattery')
 j.post(0,.02,0,.431,.012,.013,C.brass,5,false)
 j.rod([0,.001,.616],[0,.004,-.131],.063,.216,felt,10)
 j.ball(0,.023,-.128,.204,.178,felt,9)
 j.rod([0,.043,-.149],[0,.259,-.336],.149,.103,dark,8)
 j.ball(0,.278,-.384,.153,.127,felt,9)
 j.rod([0,.287,-.482],[0,.272,-.777],.072,.012,C.bright,7)
 j.rod([0,-.059,.432],[0,-.123,-.163],.067,.126,C.cream,8,true,.091)
 j.rod([0,.171,-.25],[0,.206,-.284],.132,.135,C.cream,8)
 j.rod([0,.137,-.222],[0,.155,-.238],.143,.139,C.cream,8)
 for(const d of [-1,1]){
   j.ball(.136*d,.313,-.407,.025,.024,C.honey,6)
   j.ball(.146*d,.314,-.417,.014,.014,C.ink,5)
   const a=[.122*d,.046,-.204],b=[.146*d,.035,.277]
   const c=[.553*d,.194,.289],e=[.682*d,.241,-.087]
   const top=[.565*d,.239,.071]
   j.q(a,e,top,b,felt,[-12,-12.57,-12.47,-12])
   j.q(b,top,c,null,dark,[-12,-12.47,-12.45])
   j.q(c,top,e,null,felt,[-12.45,-12.47,-12.57])
   // Assemble primaries like overlapping woodcuts. Brass edging catches
   // the street light as the ornament rocks in the breeze.
   for(let i=0;i<7;i++){
     const q=i/6
     const root=[(.433+.082*q)*d,.221-q*.043,-.081+.335*q]
     const mid=[(.628+.061*q)*d,.25-q*.026,-.116+.389*q]
     const tip=[(1.19-.394*q)*d,.318-q*.146,.107+.474*q]
     const aft=[tip[0]-.138*d,tip[1]-.021,tip[2]+.049]
     const lean=-13.162+.396*q
     j.q(root,mid,tip,aft,i%2?dark:felt,[-12.384,-12.527,lean,lean+.137])
     const brass=[tip[0]-.089*d,tip[1],tip[2]-.001]
     j.q(brass,tip,aft,null,i%2?C.bright:C.cream,[lean+.089,lean,lean+.137])
   }
   for(let k=0;k<4;k++){
     const m=.207+.058*k,s=.149+.006*k
     const a=[m*d,s,-.099],b=[(m+.045)*d,s+.015,-.078],c=[(m+.046)*d,s+.019,.009],e=[m*d,s,-.028]
     j.q(a,b,c,e,C.cream,-12.06-k*.058)
   }
 }
 j.turn(0,-.463,0,[[0,.116],[.032,.114],[.07,.086],[.167,.062],[.208,.029],[.301,.012]],
   C.brass,8,.395)
 j.ball(0,-.479,0,.041,.047,C.bright,7,.451)
}
export function mobile(ctx,p,q,k){
 const x=(p.x+q.x)*.5,y=(p.y+q.y)*.5-.812,z=(p.z+q.z)*.5
 const yaw=atan2(q.z-p.z,q.x-p.x)
 loon(ctx.j,x,y,z,yaw+(k===3?PI+.546:-.611),k!==3)
 ctx.lights.dot(x,y-.418,z,.384)
 const chimes=ctx.chimes??=[]
 chimes.push({x,y,z})
}
export function vibrate(ctx){
 const {g,ink:{U},chimes=[]}=ctx
 let pulsed=-18,pending=null,lastRing=0
 return ()=>{
  const p=g.player
  if(p.ring>.5&&lastRing<p.ring&&g.time-pulsed>1.07){
    let hit=null,d=19**2
    for(const m of chimes){
      const dist=(p.x-m.x)**2+(p.z-m.z)**2
      if(dist<d){d=dist;hit=m}
    }
    if(hit){
      U.chime.value.set(p.x,p.z,g.time)
      pulsed=g.time;pending=hit
      g.sound('chain',hit.x,hit.z,.444)
    }
  }
  lastRing=p.ring||0
  if(pending&&g.time-pulsed>.512){
    const {x,y,z}=pending
    g.sound('loon',x,z,.614);g.fx('stars',x,y-.4,z)
    pending=null
  }
 }
}
