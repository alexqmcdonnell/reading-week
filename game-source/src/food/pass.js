// Same-scale butcher's block below the service board. A slip of paper
// stamped by your partner after the last pass, under the crockery.
import {rng} from '../shore.js'
const {PI}=Math
const schemes={
 coffee:[0x245756,0xa62a20,'#b74128'],
 supper:[0x2c5355,0xb3362a,'#3f6146'],
 crokinole:[0x6a3421,0x3e584e,'#19423d'],
 clover:[0x346040,0x9d4027,'#516e35'],
 divide:[0x7d3530,0x215048,'#a0382c'],
 icing:[0x204658,0xaf5934,'#983937']
}
export function counterTop(kit,game,height){
 if(game.workshop)return game.workshop(kit,height,game)
 const board=game.type==='crokinole'
 const {company:q}=game
 const [leaf,rim,dye]=schemes[game.type]||schemes.coffee
 const random=rng(game.type+'.grain')
 const bottom=board?-.102:-.119,post=1.486
 kit.make(m=>{
   const brass=0xe49b49,wood=0x713624
   m.block(0,bottom-.134,.036,3.926,.251,2.718,wood,.035)
   m.block(0,bottom-.169,.037,3.93,.038,2.73,brass,.013)
   m.block(0,bottom-.071,.037,3.964,.135,2.76,leaf,.025)
   for(let i=0;i<13;i++){
     const z=.222*(i-6)+.067,x=i*.11
     const color=[0xa04d28,0x9b4c26,0x874125,0xb25d32,0xa65c39][(i*17)%5]
     m.block(0,bottom-.021,z,3.98,.065,.222,color,.012)
     for(let j=0;j<11;j++){
       const x=random()*3.2-1.59
       m.block(x,bottom+.012,z+(random()-.5)*.171,.08+random()*.592,.0022,.0018+.004*random(),j%4?0x93401f:0xcc7844)
     }
   }
   for(const sign of [-1,1]){
     for(let j=0;j<4;j++)m.oval(sign*1.879,bottom+.012,1.271-.813*j,.023,.004,.023,brass)
     for(const side of [-1,1])m.block(sign*post,-height*.5,.99*side,.194,height,.18,wood,.024)
   }
   m.block(0,-height*.51-.092,1.113,3.656,height-.225,.197,leaf,.079)
   m.block(0,-height*.51-.092,1.221,3.492,height-.446,.101,wood,.042)
   m.block(0,-height*.51-.092,1.263,3.4,height-.534,.084,brass,.033)
   m.block(0,-height*.51-.092,1.298,3.312,height-.629,.049,leaf,.024)
   for(let i=-3;i<=3;i++){
     const r=i===0?.148:.06,x=i*.391
     m.at(x,-height*.51-.092,1.332,[0,0,.785],()=>{
       m.block(0,0,0,r*2,r*2,.022,brass,.017)
       m.block(0,0,.021,r*1.13,r*1.13,.022,rim,.012)
     })
   }
   // Angle the towel away from the playing field.
   for(const side of [-1,1])m.at(side*1.563,bottom+.025,.086,[0,side*.146,0],()=>{
     m.block(0,0,0,.44,.021,2.368,0xe7d6a6,.011)
     for(const u of [-1,1]){
       m.block(.167*u,.012,0,.033,.005,2.368,rim)
       m.block(.134*u,.012,0,.014,.005,2.368,rim)
     }
     for(let i=-8;i<9;i++)m.block(0,.013,.136*i,.435,.004,.012,0xd5b988)
   })
   // Brass places in the league. Coffee rings elsewhere.
   for(const sign of [-1,1]){
     const x=sign*1.58,z=-.64
     m.section(x,bottom+.031,z,wood,[[0,0],[0,.239],[.032,.241],[.044,.225],[.044,0]],32)
     m.section(x,bottom+.08,z,sign===1?leaf:rim,[[0,0],[0,.132],[.28,.173],[.286,.148],[.23,.129],[.23,0]],28)
     m.section(x,bottom+.32,z,0x6c321e,[[0,0],[0,.134],[.011,.136],[.011,0]],28)
     m.at(x,bottom+.364,z,[0,0,PI/2],()=>m.ring(0,0,0,.166,.014,0xffde93,24))
     m.ring(x+.179*sign,bottom+.225,z,.091,.021,sign===1?leaf:rim,16)
     for(let i=0;i<5;i++)m.oval(x-.04+random()*.08,bottom+.332,z-.04+random()*.08,.009,.003,.013,0xd39162)
   }
 })
 if(!q.mate?.id||board)return
 // Order book on the counter, with the name from this person's album.
 const {item,tex,ctx:c}=kit.face(512,194)
 c.fillStyle='#ffedcc';c.fillRect(0,0,512,194)
 c.strokeStyle=dye;c.lineWidth=4;c.strokeRect(10,10,492,174)
 c.fillStyle=dye;c.textAlign='center';c.textBaseline='middle'
 c.font='bold 37px serif';c.fillText('★   O N   D U T Y   ★',256,50,421)
 c.font='bold italic 88px serif';c.fillText(q.mate.first,256,116,439)
 tex.needsUpdate=true
 item.position.set(game.type==='batch'?0:.583,bottom+.021,1.065)
 item.scale.setScalar(.357)
 item.rotation.y=-.164
}
