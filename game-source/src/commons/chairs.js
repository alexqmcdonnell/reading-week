import {colours as C,offset} from './workshop.js'
const {abs,sin,cos,min,max,hypot,PI}=Math
const brass=C.brass,iron=C.iron
function flask(b,x,y,z,c){
 b.turn(x,y,z,[[0,.044],[.008,.052],[.219,.052],[.244,.039]],c,11)
 b.post(x,y+.244,z,.015,.042,.043,0xd6cdbc)
 b.post(x,y+.259,z,.047,.044,.045,0x2b3934)
 b.post(x,y+.139,z,.061,.053,.053,0xe6dac0,11,false)
}
function muskoka(ctx,x,z,yaw,id,other){
 const {m,f,w,shade,claim}=ctx
 const y=w.height(x,z),tone=other?0xb93224:0xc83628,edge=other?0x8f221f:0x942b1e
 m.at(x,y,z,yaw,106,1.6,'Muskoka')
 // Splayed back slats follow a shallow arc, with individually rounded crowns.
 for(let i=-3;i<=3;i++){
   const a=abs(i)
   const base=[i*.074,.338,.173+.011*a*a],u=i*.093,h=1.018+.032*(3-a),v=.476-.008*a*a
   const top=[u,h,v]
   m.beam(base,top,.071,.031,a===2?0xd33b27:tone,-1)
   m.rod([u,h-.005,v-.018],[u,h-.005,v+.018],.036,.036,tone,6)
 }
 for(const sign of [-1,1]){
   const front=m.world(sign*.31,-.208),back=m.world(sign*.279,.587)
   m.beam([sign*.249,.463,-.345],[sign*.279,w.height(...back)-y-.031,.587],.069,.099,edge,-1)
   m.beam([sign*.311,w.height(...front)-y-.052,-.216],[sign*.32,.636,-.18],.082,.069,tone,-1)
   m.beam([sign*.286,.339,.124],[sign*.306,.68,.38],.06,.079,edge)
   m.box(sign*.34,.673,.006,.152,.054,.83,tone,sign*.039,.016,0,-1)
   m.post(sign*.351,.649,-.40,.052,.073,.073,tone,9)
 }
 m.box(0,.636,.336,.748,.086,.068,edge,0,-.21,0,-1)
 m.box(0,.287,.284,.634,.074,.063,edge,0,.16)
 m.box(0,.335,.013,.572,.053,.554,edge,0,.175)
 f.at(x,y,z,yaw,43,1.7,'Chair details')
 for(let j=0;j<8;j++)f.box(0,.443-j*.011,-.324+j*.069,.585,.027,.063,
   j%3===1?0xd73f31:tone,0,.157,0,-1)
 for(const side of [-1,1])for(const yy of [.684,.695]){
   f.post(side*.341,yy,-.21,.018,.012,.011,brass,6)
 }
 f.box(0,.704,.304,.196,.106,.024,C.brass,0,-.34)
 f.plate(0,.716,.265,.176,.1,48+(id%8))
 if(other)flask(f,-.33,.702,-.056,id%2?C.spruce:0xcf9624)
 shade(x,z,.94)
 claim(x,z,.66,'chair')
}
const names=['Upper year','Happily lost','Blue hour','Dean’s list','Home game','First frost','Reading week','Le bon temps']
function twin(ctx,s,i){
 const {w,seat,clear}=ctx
 let best=null
 // These reference spots are also map pins. Retain their sightlines and
 // physical proximity while keeping every seat off the cycling surface.
 for(let k=0;k<7&&!best;k++)for(let j=0;j<(k?12:1)&&!best;j++){
   const x=s.x+.45*k*sin(j*PI/6),z=s.z-.45*k*cos(j*PI/6)
   if(!clear(x,z,.53,s.id))continue
   for(const sign of [1,-1]){
    const [u,v]=offset(x,z,s.yaw,1.285*sign,.055)
    if(!clear(u,v,.53,s.id))continue
    if(abs(w.height(x,z)-w.height(u,v))>.53)continue
    best={x,z,u,v,sign}
    break
   }
 }
 if(!best)return false
 const {x,z,u,v,sign}=best
 muskoka(ctx,x,z,s.yaw,i,false)
 muskoka(ctx,u,v,s.yaw-.079*sign,i,true)
 seat(s.id,x,z,s.yaw,s.name,{red:true,spot:s})
 seat(s.id+'-partner',u,v,s.yaw-.079*sign,s.name)
 return true
}
function bench(ctx,x,z,yaw,id,site){
 const {m,f,w,R,bystander,seat,claim,shade}=ctx
 const y=w.height(x,z),slats=[0xb7673c,0x934c2e,0xbe7948,0x83462e,0x9d5937]
 const mount=R()>.32?0x24433e:iron
 m.at(x,y,z,yaw,77,1.67,'Reading bench')
 m.box(0,.366,0,1.86,.069,.458,0x643728,0,.037)
 m.box(0,.76,.302,1.842,.29,.048,0x79462e,0,.17)
 for(const s of [-1,1]){
  m.box(.702*s,.193,0,.093,.506,.104,mount)
  m.box(.702*s,.028,0,.127,.056,.419,mount)
  m.beam([s*.783,.184,0],[s*.783,.915,.31],.06,.06,mount)
  m.box(.797*s,.657,.028,.065,.061,.481,mount)
  m.post(.797*s,.414,-.167,.236,.029,.029,mount)
 }
 f.at(x,y,z,yaw,53,1.65,'Plaque')
 for(let i=0;i<5;i++)f.box(0,.437-i*.003,-.202+i*.1,1.882,.054,.091,slats[(i+id)%5],0,.039,0,-1)
 for(let j=0;j<3;j++)f.box(0,.623+j*.115,.232+j*.023,1.868,.104,.042,slats[(id+j)%5],0,.18,0,-1)
 f.box(0,.75,.213,.226,.064,.014,brass)
 f.box(0,.76,.202,.16,.012,.007,C.ink)
 for(let i=0;i<2;i++)f.box(0,.738-i*.008,.201,.12-i*.015,.004,.009,C.mahogany)
 for(const s of [-1,1]){
   f.box(s*.797,.698,.028,.074,.031,.505,C.oak,0,0,0,-1)
   for(let i=0;i<3;i++)f.rod([s*.748,.623+i*.115,.196+i*.023],[s*.748,.623+i*.115,.218+i*.023],.008,.013,C.bright,5)
 }
 const [u,v]=offset(x,z,yaw,-.397,-.021)
 seat('bench-'+site,u,v,yaw,names[id%names.length])
 const [a,b]=offset(x,z,yaw,.396,-.01)
 if(id%3!==1)bystander('reader-'+site,a,b,yaw,id%2?'read':'sip','reader',[
   'Just one more chapter. I said that before lunch.',
   'Yesterday a squirrel paid for my muffin in pine cones.',
   'To be fair, this is a very short commute.',
   'Due back Wednesday. Which Wednesday is the question.',
   'I’ve got a study group. We watch the leaves turn.',
   'It’s a reading week. My timetable counts.',
   'The view was booked solid until this chair opened up.',
   'Just me and a library book that smells like cinnamon.'
 ][id%8],{seat:true})
 else if(id%2===1){
   f.box(.46,.479,.02,.268,.044,.183,C.spruce,.16,0,0,-1)
   f.box(.46,.502,.02,.256,.029,.171,C.cream,.16)
   f.box(.46,.521,.02,.268,.011,.183,C.spruce,.16)
   f.stencil(.46,.529,.02,.117,.143,11,.16)
 }
 shade(x,z,1.33)
 claim(x,z,1.04,'bench')
}
export function chairs(ctx){
 const {w,find}=ctx
 let i=0
 for(const s of w.spots)if(s.kind==='chair')twin(ctx,s,i++)
 const sites=[
  [-19,-9,.87],[-17,1,1.29],[19,-9,-1.02],[21.6,1.2,-1.5],
  [-24,35,1.86],[26,35,-1.97],[-9,-67,.8],[10,-104,1.53],
  [-48,72,2.75],[47,72,-2.52],[66,122,-1.28],[-56,123,.44],
  [23,157,1.68],[84,222,1.9],[90,254,3.14],[113,235,-1.76],
  [107,-61,-1.73],[144,-46,2.13],[-106,-10,.95],[273,228,2.44],
  [-225,29,2.54],[-291,118,.05],[-243,251,1.37],[-315,-275,.82],
  [-342,-366,4.71],[106,-307,.71],[304,294,1.25],[166,100,-1.8],
  [216,-203,-.63],[-166,357,-2.25],[156,345,3.62],[-336,213,1.14]
 ]
 for(let k=0;k<sites.length;k++){
   const [x,z,yaw]=sites[k],site=find(x,z,1.26,'',5)
   if(site)bench(ctx,...site,yaw,k,k+1)
 }
}
