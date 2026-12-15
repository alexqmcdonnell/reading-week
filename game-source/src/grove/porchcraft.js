// Campus gardeners keep the old street planters alive. Their supports
// are made out of what the people working inside might have to spare.
import {rng} from '../shore.js'
import {colours as C} from '../commons/workshop.js'
const {sin,cos,PI}=Math,tau=PI*2
const cream=0xe8cf9e, iron=0x324243, cap=0x997e5d, stone=0xaf987e,
 slate=0x516168, copper=0x7a9b81, brass=0xe5b252, pale=0xc2af8d,
 kiln=0x9b4335, elm=0x90542d, green=0x2e5940, sky=0x448395
const pair=[-1,1]
// Use the same material, daylight, wind, bell and passing-footstep
// response as the rest of the garden.
export function posy(ctx,b,v,x,y,z,seeds,spread,height,R){
 const [X,Z]=v.world(x,z),Y=y+v.y
 const sprays=[]
 for(let i=0;i<seeds.length;i++){
   const a=i*2.39996,breadth=spread*(.72+.3*R()),d=i?.16:0
   const h=height*(i?(.671+.38*R()):1.16)
   sprays.push(X+d*cos(a),Y,Z+d*sin(a),seeds[i],1.14+R()*.24,cos(a)*breadth,sin(a)*breadth,h)
 }
 ctx.w.borders.push({x:X,y:Y,z:Z,length:spread,id:b.id,sprays:new Float32Array(sprays)})
}
function here(ctx,b,u,d,range,span,label){
 const [x,z]=ctx.w.offset(b,u,b.d*.5+d)
 return ctx.v.at(x,b.y,z,-b.rot,range,span,label)
}
// The hanging flower baskets are in the outer corner opposite the blade
// sign. On Pencil Hill the doors open right out onto brick pavement.
function baskets(ctx,b){
 const R=rng('mason'+b.id)
 const style=Math.floor(R()*4),side=R()>.5?-1:1
 const cafe=b.kind==='cafe',record=b.id==='discs'
 const v=here(ctx,b,side*(b.w*.5-.564),.81,41,2.97,'Hanging basket')
 const y=style===3&&!cafe?2.12:1.93
 v.turn(0,y-.064,0,[[-.221,.045],[-.211,.144],[-.05,.28],[0,.289],[.06,.295]],record?C.ink:cafe?C.cream:C.teal,8)
 v.post(0,y-.005,0,.027,.308,.313,record?C.honey:C.cedar,8,true)
 v.limit(32)
 for(const d of pair){
  v.rod([0,y+.439,.006],[.253*d,y,.004],.012,.012,iron,3,false)
 }
 v.beam([0,2.652,-.486],[0,2.652,.102],.052,.057,iron)
 v.beam([0,2.652,0],[0,y+.423,0],.017,.017,iron)
 if(cafe){
   // This coffee cup has been on its second life since spring.
   for(let i=-2;i<3;i++){
     const a=i*PI/5,q=(i+1)*PI/5
     const p=t=>[-(.23+.134*cos(t))*side,y-.119+.094*sin(t),0]
     v.rod(p(a),p(q),.022,.023,cream,4,false)
   }
 }
 const k=cafe?[17,4,6,17]:record?[6,5,6,10]:[10,21,4,6]
 posy(ctx,b,v,0,y+.014,0,k,.64,.482,R)
}
function vessel(ctx,b,x,colour,R){
 const v=here(ctx,b,x,.992,69,2.55,'Foundry urn')
 const stoneware=b.id==='bell'||b.id==='archives'
 const rim=stoneware?stone:iron
 const glaze=stoneware?cream:colour
 v.turn(0,0,0,[[.133,.27],[.262,.27],[.316,.132],[.513,.118],[.628,.299],[.925,.392],[.974,.426]],rim,8)
 v.post(0,.944,0,.085,.431,.406,glaze,8)
 v.limit(39)
 for(const d of pair){
   const x=d*.392
   v.rod([x,.881,.018],[d*.533,.917,.018],.027,.034,glaze,4,false)
   v.rod([d*.533,.917,.018],[d*.526,.786,.018],.034,.032,glaze,4,false)
   v.rod([d*.526,.786,.018],[d*.281,.69,.018],.032,.021,glaze,4,false)
 }
 v.post(0,.487,0,.044,.178,.195,C.bright,8,false,-.318)
 v.post(0,.327,0,.036,.165,.151,glaze,8,false)
 posy(ctx,b,v,0,1.001,0,b.id==='archives'?[19,6,21,4,11]:[19,17,6,17,4],.748,1.04,R)
}
function loom(ctx,b,side,R){
 const x=side*(b.w*.5-.564),v=here(ctx,b,x,.727,48,2.74,'Bower')
 const tint=b.id==='lark'?C.port:b.id==='finch'?C.spruce:C.teal
 for(const d of pair){
   v.box(.22*d,1.33,0,.039,2.42,.057,tint)
 }
 for(let j=0;j<4;j++){
   const s=j%2?1:-1
   const y=.464+j*.46
   v.beam([s*.216,y,-.024],[-s*.216,y+.431,-.024],.044,.032,C.oak)
   v.box(0,y,0,.67,.035,.045,tint)
 }
 // Let the climbers cross the woodwork at slow irregular intervals.
 for(let i=0;i<27;i++){
   const t=i*.082+.296,a=i*1.516
   const x=.205*sin(6*t),u=x+cos(a)*.181,y=t+sin(a)*.14
   const colour=i>16?i%2?0xd77d2a:0x9e4125:i%3?0x6d872c:0x4f6635
   v.q([x,t,.03],[x-.117,t+.138,.118],[u,y,.214],[x+.084,t+.038,.088],colour,-12-.04*R())
 }
}
const urns={bell:3.83,archives:4.27,stage:4.17,glass:3.52,chapel:3.87}
const traders=new Set(['shop','pub','bike','bakery','cafe'])
export function porchcraft(ctx,b){
 const R=rng('foundry '+b.id)
 if(traders.has(b.kind)&&b.id!=='union')baskets(ctx,b)
 if(urns[b.id]){
   for(const d of pair)vessel(ctx,b,urns[b.id]*d,b.id==='stage'?kiln:copper,R)
 }
 if(b.id.startsWith('cottage')&&(b.year<1950||b.id==='cottage11')||b.id==='retreat'||b.id==='pond'){
   loom(ctx,b,R()<.5?-1:1,R)
 }
}
