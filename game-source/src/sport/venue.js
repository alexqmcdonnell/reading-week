import * as T from '../vendor/three.module.js'
import {windchimes} from './cider.js'
import {ciderWorks} from './orchard.js'
import {fairways} from './flight.js'
import {glints} from '../commons/ink.js'
import {Workshop} from '../commons/workshop.js'
import {palette as C} from './fields.js'
import {enamel,cordage} from './enamel.js'
import {scoreboards} from './boards.js'
import {courts} from './paint.js'
import {westEnd} from './west.js'
const {PI,sin,cos,abs,hypot,floor}=Math,sides=[-1,1],tau=2*PI
function basket(ctx,f,d){
 const {a,b,at}=ctx
 const u=0,v=12.425*d
 at(f,u,v,d>0?0:PI,111,6,'Varsity basket')
 a.post(0,-.19,-2.86,3.343,.097,.096,C.silver,8)
 a.box(0,.944,-2.86,.415,1.986,.421,C.sea)
 a.plate(0,1.124,-2.643,.342,.469,14,PI)
 a.box(0,.204,-2.86,.69,.324,.681,C.spruce)
 a.beam([0,2.914,-2.86],[0,3.431,-.434],.141,.118,C.silver)
 for(const k of sides){
   a.beam([0,2.449,-2.86],[k*.572,3.415,-.421],.071,.074,C.night)
   a.box(k*.782,3.42,-.431,.084,1.127,.146,C.wood)
 }
 a.box(0,3.418,-.411,1.828,1.12,.088,C.cream)
 for(const k of sides){
   a.box(k*.302,3.306,-.358,.055,.517,.023,C.port)
   a.box(0,3.299+k*.237,-.359,.65,.049,.021,C.port)
   a.box(k*.918,3.45,-.422,.049,1.147,.146,C.red)
 }
 a.box(0,3.992,-.422,1.882,.042,.121,C.port)
 a.box(0,2.869,-.422,1.899,.081,.167,C.red)
 a.box(0,3.041,-.271,.19,.082,.241,0xe44d1e)
 a.plate(0,3.45,-.468,1.413,.953,2)
 const rim=(angle,y,r)=>[r*cos(angle),y,r*sin(angle)]
 for(let i=0;i<20;i++)a.rod(rim(i*tau/20,3.05,.233),rim((i+1)*tau/20,3.05,.233),.018,.018,0xe64a24,5,false)
 for(let i=0;i<12;i++){
  const t=i*PI/6
  for(const k of [1,-1]){
    const p=rim(t,3.031,.23),q=rim(t+k*.504,2.773,.142),r=rim(t+k*.791,2.61,.142)
    b.rod(p,q,.008,.008,C.white,4,false,-3)
    b.rod(q,r,.007,.007,C.cream,4,false,-3)
  }
 }
 const point=f.xyz(0,0,v+d*2.86)
 f.g.world.disc(point.x,point.z,.24,point.y-.15,point.y+3.45,'soft')
}
function mesh(ctx,p,q,r,s,id){
 const bands=id?3:4,layers=3
 const sample=(u,v)=>p.map((c,k)=>(c*(1-u)+q[k]*u)*(1-v)+(s[k]*(1-u)+r[k]*u)*v)
 for(let j=0;j<layers;j++)for(let i=0;i<bands;i++){
   const a=i/bands,b=(i+1)/bands,d=j/layers,e=(j+1)/layers
   ctx.c.q(sample(a,d),sample(b,d),sample(b,e),sample(a,e),
    0xffffff,-3,id,[[a,d],[b,d],[b,e],[a,e]])
 }
}
function net(ctx,f){
 const {a,b,at}=ctx
 at(f,0,0,0,77,8,'North Court net')
 const h=x=>.914+.17*(x/6.48)**2
 for(let i=-3;i<3;i++){
  const u=i*2.16,v=u+2.16
  mesh(ctx,[v,h(v),0],[u,h(u),0],[u,.037,0],[v,.037,0],0)
  a.beam([u,h(u),0],[v,h(v),0],.027,.069,C.white)
  b.beam([u,.031,0],[v,.031,0],.026,.036,C.silver)
 }
 a.box(0,.466,0,.048,.906,.059,C.white)
 for(const d of sides){
  a.post(d*6.48,-.096,0,1.252,.046,.04,C.spruce)
  a.post(d*6.48,1.103,0,.071,.057,.033,C.gold)
  a.box(d*6.48,.817,0,.138,.126,.124,C.night)
  b.rod([d*6.48,.82,0],[d*6.628,.803,0],.018,.018,C.silver,6)
  b.box(d*6.627,.745,0,.056,.172,.047,C.wood)
 }
 // A high official's perch with two wooden rails. No bar along the court.
 at(f,-7.765,0,PI*.5,79,3.86,'Umpire chair')
 for(const side of sides){
   a.beam([.58*side,-.091,-.45],[side*.351,2.193,-.191],.049,.051,C.cream)
   a.beam([.58*side,-.091,.45],[side*.351,2.193,.191],.049,.051,C.cream)
   a.beam([.399*side,1.661,.343],[side*.319,2.56,.29],.051,.058,C.spruce)
 }
 for(let i=0;i<6;i++)a.box(0,.207+.277*i,-.433+.041*i,1.09-.053*i,.055,.091,C.silver)
 a.box(0,1.923,0,.791,.104,.526,C.sea)
 a.box(0,2.294,.318,.727,.473,.073,C.sea)
 a.plate(0,2.316,.275,.319,.329,3)
 a.box(0,2.213,-.274,.816,.074,.294,C.wood)
}
function goal(ctx,f,d){
 const {a,b,at}=ctx
 at(f,0,d*52.5,d>0?0:PI,152,7,'Three Post Challenge')
 const red=C.cream
 for(const sign of sides){
  const x=3.66*sign
  a.post(x,-.136,0,2.601,.067,.067,red,9)
  a.rod([x,2.438,0],[x,2.396,-.819],.038,.037,C.silver,7)
  a.rod([x,2.396,-.816],[x,.038,-1.917],.041,.041,C.silver,6)
  a.rod([x,.038,-1.917],[x,.038,0],.041,.041,C.silver,6)
  mesh(ctx,[x,2.439,0],[x,2.39,-.819],[x,.044,-1.916],[x,.043,0],1)
  const p=a.world(x,0)
  f.g.world.disc(...p,.084,a.y-.18,a.y+2.527,'soft')
 }
 a.rod([-3.68,2.44,0],[3.68,2.44,0],.069,.069,red,9)
 a.rod([-3.68,2.39,-.817],[3.68,2.39,-.817],.028,.028,C.silver,6)
 for(let i=-2;i<2;i++){
  const x=i*1.83,q=x+1.83
  mesh(ctx,[x,2.43,0],[q,2.43,0],[q,2.37,-.83],[x,2.37,-.83],1)
  mesh(ctx,[x,2.37,-.813],[q,2.37,-.813],[q,1.192,-1.389],[x,1.192,-1.389],1)
  mesh(ctx,[x,1.192,-1.389],[q,1.192,-1.389],[q,.042,-1.914],[x,.042,-1.914],1)
 }
}
function bases(ctx,f){
 const {a,b,at}=ctx
 const m=18.29/Math.sqrt(2)
 for(const [u,v] of [[0,2*m],[m,m],[-m,m],[0,0],[0,13.716]]){
  at(f,u,v,v===13.716?0:PI*.25,71,1.3,'Inlaid base')
  const size=v===13.716?.702:.464
  a.box(0,.046,0,size,.084,v===13.716?.19:size,0xfff9e1)
  b.box(0,.089,0,size-.079,.009,.028,0xe4daba)
 }
 for(const k of [-1,1]){
   const s=k*39.86
   at(f,s,39.86,0,161,9,'Foul pole')
   a.post(0,-.114,0,7.73,.084,.061,C.gold)
   for(let j=0;j<4;j++)a.post(0,5.84+j*.44,0,.205,.068,.066,C.cream)
   a.box(0,.862,0,.35,1.997,.34,C.spruce)
 }
 // The outfield has no perimeter fence. A low ribbon of sponsor signs,
 // blue distance pennants and wide grassy walk-throughs mark the arc.
 for(let i=-6;i<=6;i++){
  if(i===-3||i===3)continue
  const t=i*.113
  const x=57.29*sin(t),z=57.29*cos(t)
  at(f,x,z,t+PI,138,3.964,'Outfield advert')
  a.box(0,.584,0,5.278,.978,.174,i%2?C.sea:C.night)
  a.plate(0,.595,-.099,5.096,.841,8+(i+6)%6)
  for(const d of sides)a.box(d*2.367,.38,.069,.078,.96,.099,C.wood)
 }
}
function lights(ctx,f,u,v){
 const {a,b,at}=ctx
 at(f,u,v,Math.atan2(-u,-v),171,12.77,'Varsity light')
 a.post(0,-.25,0,1.029,.23,.144,C.ink,8)
 a.post(0,.413,0,9.221,.144,.066,C.night,7)
 a.box(0,9.474,0,2.472,.134,.138,C.silver)
 const [x,z]=a.world(0,-.268)
 ctx.lights.dot(x,a.y+9.787,z,5.3,0xbddcf6)
 ctx.lights.dot(x,a.y+9.821,z,2.71,0xfff6d6)
 for(let i=-2;i<=2;i++){
   const x=.482*i
   a.box(x,9.817,-.013,.449,.693,.18,C.night,0,-.403)
   a.box(x,9.773,-.131,.398,.595,.042,C.white,0,-.403,0,.93)
   b.box(x,9.788,-.171,.403,.019,.053,C.silver)
 }
}
const sidelines={
 hoops:[
   ['Can you film the dunk?','My camera’s full of geese.'],
   'Let your feet settle before you shoot.',
   'The gold spots? Go for those. Two extra.'
 ],
 tennis:[
   ['Dad calls it lawn tennis.','Show him the lawn.'],
   'Swing early, then run to the bounce.',
   'Try a lob if they creep up to the net.'
 ],
 soccer:[
   ['Who let the geese on?','They brought their own wall.'],
   'You’ll hear the brass bell if you hit the gold.',
   'Get the keeper moving one way and turn the ball the other.',
   'Jump for a chip. Clears the geese.'
 ],
 football:[
   ['What’s a rouge?','One point for a kick they can’t run out.'],
   'Those yellow flags are harder to grab than they look.',
   'A Canadian first down. Ten yards in three tries.',
   'Mind the crosswind from the lake.'
 ],
 baseball:[
   ['What counts as a home run?','Over the hill. Under the canoe.'],
   'Just a single? Leave room to sprint for two.',
   'There’s a gust of wind above the patch of gold.'
 ]
}
function bleacher(ctx,f,u,v,yaw,seats=7,team=C.sea){
 const {a,b,at}=ctx
 const h=at(f,u,v,yaw,103,5.6,'West Field benches')
 const w=.646*seats
 const rows=f.g.world.lifeSlots??=[]
 const offset=(f.id==='soccer'||f.id==='football')&&team===C.sea?1:0
 const section=f.id+offset
 for(let i=0;i<2;i++){
   a.box(0,.356+i*.354,i*.798,w,.147,.591,C.wood)
   for(let k=0;k<seats;k++){
     const x=.646*(k-seats*.5+.5),z=.798*i
     a.box(x,.446+i*.354,z,.561,.061,.473,team)
     b.box(x,.661+i*.354,z+.263,.549,.389,.057,team)
     b.box(x,.732+i*.354,z+.229,.079,.066,.012,C.cream)
     const spot=i?k===1?0:k===seats-2?1:-1:k===floor(seats*.6)?2:-1
     if(spot>=0){
       const [px,pz]=a.world(x,z-.037),lines=sidelines[f.id]
       rows.push({
        id:'stands-'+section+'-'+spot,x:px,y:h+i*.354,z:pz,yaw:f.yaw+yaw,
        seat:true,pose:['photo','sip',offset?'phone':'cheer'][spot],role:'Supporter',
        dialogue:lines[spot===2?1+offset:2+offset],
        banter:spot===2&&!offset?lines[0]:undefined
       })
     }
   }
   for(const d of [-1,0,1]){
     a.box(d*.429*w,.178+i*.184,i*.798,.093,.44+i*.382,.462,C.night)
     a.post(d*.429*w,.263+i*.349,i*.798+.26,.607,.041,.036,C.night)
   }
 }
}
function post(ctx,f,u,v,turn,tile){
 const {a,b,at}=ctx
 const p=f.xyz(u,0,v)
 const y=at(f,u,v,turn,80,3.19,'Rec club')
 a.box(0,1.106,0,.872,1.291,.129,C.night)
 a.plate(0,1.126,-.071,.806,1.218,tile)
 a.plate(0,1.126,.072,.803,1.217,2,PI)
 a.box(0,1.818,0,1.089,.103,.229,C.wood)
 for(const s of sides){
   a.box(.421*s,.883,.032,.049,1.874,.129,C.wood)
   b.box(.421*s,1.872,.031,.051,.04,.129,C.gold)
 }
 const t=b.world(.891,0)
 b.position(t[0],y,t[1],f.yaw+turn)
 b.box(0,.256,0,.843,.487,.581,C.sea)
 b.box(0,.409,0,.878,.073,.607,C.wood)
 b.plate(0,.229,-.297,.232,.204,3)
 for(let i=0;i<5;i++){
   if(tile===7){
    const t=-.217+.093*i
    b.rod([t,.306,0],[t+.11*sin(i*1.749),1.224+.107*sin(i*11),0],.034,.018,i%2?C.beige:C.wood,6)
   }else{
     const r=tile===5?.073:.114
     b.ball(-.233+(i%3)*.219,.523+.08*(i>2),i<3?-.108:.079,r,r,tile===5?0xc9ea44:tile===6?C.cream:0xd76626,8)
   }
 }
 f.club={x:p.x,z:p.z,y:y+1.2,yaw:f.yaw+turn}
}
// Equipment is shared by the players hanging around between matches.
export function venue(g,fields){
 const {material,U}=enamel(g)
 const lightsource=glints(g,{evening:U.nightGame,studioTime:U.leagueTime})
 const a=new Workshop(),b=new Workshop(),c=new Workshop(),ctx={a,b,c,at,lights:lightsource}
 function at(f,u,v,turn,range,radius,label){
  const p=f.xyz(u,0,v),height=g.world.height(p.x,p.z)
  const yaw=f.yaw+turn
  a.at(p.x,height,p.z,yaw,range,radius,label)
  b.at(p.x,height,p.z,yaw,range*.69,radius,label)
  c.at(p.x,height,p.z,yaw,range,radius,label)
  return height
 }
 for(const d of sides){
   basket(ctx,fields.hoops,d)
   goal(ctx,fields.soccer,d)
   for(const f of [fields.hoops,fields.tennis]){
    lights(ctx,f,-9.97,d*12.98)
    if(d<0)lights(ctx,f,10.249,d*12.98)
   }
   for(const q of sides){
    const f=fields.soccer
    lights(ctx,f,31.383*q,d*44.76)
    at(f,30.5*q,d*52.5,0,73,2.4,'Corner pennant')
    a.post(0,-.125,0,1.82,.021,.022,C.white,6)
    b.q([0,1.696,0],[.504,1.604,.08],[.442,1.313,.16],[0,1.356,0],C.red)
   }
 }
 net(ctx,fields.tennis);bases(ctx,fields.baseball)
 bleacher(ctx,fields.hoops,-8.843,4.22,PI*.5)
 bleacher(ctx,fields.tennis,8.914,7.06,-PI*.5,6,C.port)
 bleacher(ctx,fields.soccer,32.687,36.373,-PI*.5,11,C.port)
 bleacher(ctx,fields.soccer,32.66,28.2,-PI*.5,11)
 bleacher(ctx,fields.baseball,-12.43,5.19,PI*.647,9,C.port)
 lights(ctx,fields.baseball,24.82,16.923)
 lights(ctx,fields.baseball,-24.82,16.923)
 post(ctx,fields.hoops,9.536,1.175,-PI*.15,4)
 post(ctx,fields.tennis,8.828,-1.46,-PI*.5,5)
 post(ctx,fields.soccer,6.436,50.922,-PI*.72,6)
 westEnd(ctx,fields.football)
 bleacher(ctx,fields.football,-31.194,-2.41,PI*.5,10,0x113f2f)
 bleacher(ctx,fields.football,13.612,33.136,PI+.167,11)
 post(ctx,fields.baseball,-4.815,2.497,PI*.24,7)
 const holes=fairways(g)
 ciderWorks(ctx,g,holes)
 const chimes=windchimes(g,holes)
 const scores=scoreboards(ctx,fields)
 const glow=lightsource.mount(),layers=courts(fields,U)
 const runs=[a.mount(g,material,'Varsity · grounds'),b.mount(g,material,'Varsity · trim',false),
   c.mount(g,cordage(U),'Varsity · nets',false)]
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
 let activated=false
 function hit(f,u,h,v){
  const p=f.xyz(u,h,v)
  U.hit.value.set(p.x,p.y,p.z,g.time)
 }
 function rattle(basket,yaw,strength=1){
  U.rattle.value.set(basket.x,basket.y,basket.z,g.time)
  U.incoming.value.set(strength*sin(yaw),-strength*cos(yaw))
 }
 function update(){
  layers();scores();chimes()
  const eye=g.camera.position
  const close=(eye.x+285)**2+(eye.z+20)**2<(g.quality===0?249:318)**2||eye.z>86&&eye.z<349&&eye.x> -490&&eye.x< -91
  if(!close&&!activated)return
  activated=close
  U.leagueTime.value=g.time;U.nightGame.value=1-(g.light??1)
  glow(eye)
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(g.camera.projectionMatrix,g.camera.matrixWorldInverse))
  for(const draw of runs)draw(eye,frustum,[.76,1,1.31][g.quality??1],sphere)
 }
 update()
 return {update,hit,rattle,holes}
}
