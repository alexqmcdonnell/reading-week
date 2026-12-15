// Mugs & Co. has mismatched cups, medals from a place that never hands
// anything in on time. A different glaze follows each campus counter.
import {rng} from '../../shore.js'
import {coaster} from './cocoa.js'
const {PI,sin,cos}=Math,full=2*PI
const gold=0xefad42,brass=0xaf692a,peach=0xffd594,paper=0xfff4d4
const ink=0x231928,cedar=0x633222,enamel=0x054e55
function linen(c,b,x,z){
 const owl=b.venue==='owl',market=b.venue==='market'
 const R=rng('nap nap')
 c.fillStyle=owl?'#283852':market?'#9a5224':'#094747';c.fillRect(0,0,1024,800)
 function bands(){
   for(let i=0;i<9;i++){
     const p=i*136
     c.fillStyle='#120f2581';c.fillRect(p,0,66,1024)
     c.fillStyle='#ffe5b94f';c.fillRect(p+52,0,36,1024)
     c.fillStyle='#ffd5ae75';c.fillRect(p+13,0,3,1024)
     c.fillStyle='#edb75990';c.fillRect(p+102,0,5,1024)
   }
 }
 bands();c.save();c.translate(1024,0);c.rotate(PI/2);bands();c.restore()
 c.fillStyle='#ffc98b16'
 for(let i=0;i<1024;i+=4){c.fillRect(i,0,1,800);c.fillRect(0,i,1024,1)}
 for(let i=0;i<1109;i++){
   c.fillStyle=R()>.42?'#fbd8aa31':'#0e0c1528'
   c.fillRect(R()*1024,R()*800,1+5*R(),1+3*R())
 }
 c.setLineDash([17,9]);c.strokeStyle='#ffefbe';c.lineWidth=3;c.strokeRect(13,13,998,774)
 c.setLineDash([])
 const cx=512*(1+x),cz=400+z*512
 const shade=c.createRadialGradient(cx+21,cz+19,264,cx+21,cz+19,376)
 shade.addColorStop(0,'#150e1aef');shade.addColorStop(1,'#120b1600')
 c.fillStyle=shade;c.fillRect(0,0,1024,800)
}
export function china(kit,b,x,z,drink){
 const red=b.venue==='owl'?0x267891:b.venue==='market'?0xffab2c:0xb52729
 kit.make(m=>{
   m.block(0,-.071,0,2.116,.105,1.681,cedar,.038,28)
   m.block(0,-.046,0,2.103,.028,1.665,gold,.036,28)
   m.block(0,-.019,0,2.064,.038,1.621,brass,.02)
   m.section(x,.002,z,paper,[[.009,.28],[.012,.525],[.037,.673],[.046,.687],[.058,.682],[.066,.627],[.046,.452],[.041,0]],72)
   m.section(x,0,z,gold,[[.057,.692],[.063,.682],[.069,.672],[.069,.653]],68)
   m.section(x,0,z,enamel,[[.067,.646],[.072,.633],[.069,.613],[.058,.556]],68)
   for(let j=0;j<56;j++){
     const r=j*full/56
     m.oval(x+.623*sin(r),.07,z+.623*cos(r),.012,.006,.012,j%2?gold:paper,6,4)
   }
   m.section(x,.045,z,0xf2d495,[[0,.399],[.003,.406],[.005,.393],[.005,.382]],48)
 })
 kit.make(m=>{
   // Hollow ear, thumb rest and gold lip.
   m.pipe([[x+.526,.187,z+.141],[x+.711,.132,z+.174],[x+.812,.122,z+.157],
     [x+.849,.117,z+.094],[x+.839,.112,z+.02],[x+.735,.119,z-.049],[x+.548,.174,z-.06]],.046,red,10)
   m.pipe([[x+.797,.165,z+.14],[x+.833,.157,z+.089],[x+.823,.156,z+.038]],.009,peach,6)
   m.section(x,0,z,red,[[.042,0],[.044,.34],[.053,.389],[.149,.562],[.202,.602],[.228,.603],[.235,.589],[.217,.53],[.131,.392]],72)
   m.section(x,0,z,paper,[[.222,.594],[.238,.588],[.246,.575],[.247,.553],[.232,.54],[.181,.533],[.153,0]],72)
   m.section(x,0,z,gold,[[.239,.586],[.248,.577],[.25,.571],[.247,.564]],72)
   for(let j=0;j<10;j++){
     const t=.864+j*.081
     m.oval(x+.577*sin(t),.251,z+.577*cos(t),.006,.003,.006,paper,6,4)
   }
 },drink)
 const cloth=kit.face(1024,800)
 linen(cloth.ctx,b,x,z);cloth.tex.needsUpdate=true
 // An enamel coaster from the café's collection, with a suggested shape.
 const card=kit.face(296,335)
 const cx=-.769,cz=-.396
 card.item.position.set(cx,.113,cz)
 card.item.scale.setScalar(.217)
 card.item.rotation.y=.103
 coaster(card.ctx,b.shape);card.tex.needsUpdate=true
 kit.make(m=>{
   m.at(cx,.006,cz,[0,.103,0],()=>{
     m.block(0,.048,0,.458,.1,.519,cedar,.019)
     m.block(0,.095,0,.454,.019,.512,gold,.01)
   })
 })
 const teaspoon=kit.make(m=>{
   // A spoonful of maple sugar, a grain or two scattered on the linen.
   m.oval(-.842,.06,.172,.086,.031,.124,brass,17,8)
   m.oval(-.842,.071,.172,.082,.027,.12,gold,17,8)
   m.pipe([[-.836,.06,.253],[-.808,.041,.346],[-.799,.042,.589],[-.793,.047,.68]],.019,gold,8)
   m.oval(-.79,.04,.652,.048,.019,.072,gold,13)
   m.oval(-.791,.054,.654,.031,.009,.056,red,12)
   const R=rng('one lump')
   for(let j=0;j<45;j++){
     const v=R()-.5,w=R()-.5
     m.at(-.842+.115*v,.112-.046*(v*v+w*w),.172+.157*w,[v,w,v],()=>m.block(0,0,0,.02,.019,.02,j%2?paper:peach,.004,5))
   }
 })
 kit.make(m=>{
   const R=rng('sugar and beans')
   for(let j=0;j<6;j++){
     const v=R()-.5,w=R()-.5
     m.at(-.929+v*.082,.016,.423+w*.304,[v,w,v],()=>m.block(0,0,0,.02,.019,.02,j%2?paper:peach,.004,5))
   }
   for(let j=0;j<9;j++){
     const x=.71+R()*.212,z=-.639+R()*.332
     m.at(x,.047,z,[0,PI*R(),0],()=>{
       m.oval(0,0,0,.039,.032,.059,cedar,11)
       m.pipe([[-.006,.012,-.051],[.005,.033,-.017],[-.005,.033,.023],[.003,.011,.054]],.0063,ink,6)
     })
   }
 })
 return teaspoon
}
export function pitcher(kit){
 // Pivot at the spout rather than the centre of the vessel.
 return kit.make(m=>{
   m.section(.196,-.169,0,enamel,[[0,0],[0,.129],[.008,.144],[.05,.147],[.159,.129],[.221,.124],[.231,.12],[.23,.106],[.177,.113]],26)
   m.section(.196,0,0,gold,[[.042,.129],[.057,.13],[.066,.12],[.061,.108]],26)
   m.section(.196,-.029,0,paper,[[.063,.114],[.061,0]],28)
   m.pipe([[.113,.031,0,.067],[.062,.026,0,.046],[.006,.019,0,.019]],.021,enamel,10)
   m.pipe([[.139,.049,0,.05],[.061,.043,0,.034],[.006,.021,0,.014]],.021,paper,10)
   m.pipe([[.304,.026,0],[.38,.008,0],[.397,-.047,0],[.381,-.102,0],[.303,-.126,0]],.025,brass,8)
   m.pipe([[.373,.02,0],[.395,-.009,0],[.398,-.071,0],[.375,-.104,0]],.017,gold,7)
   m.oval(.148,.045,-.072,.031,.011,.021,0xfffdeb,9)
 })
}
export function pen(kit){
 return kit.make(m=>{
   m.section(0,0,0,cedar,[[0,.013],[.091,.035],[.124,.059],[.306,.059],[.36,.043],[.91,.041],[.973,.083],[1.16,.083],[1.18,.041],[1.18,0]],14)
   m.section(0,0,0,paper,[[.062,.033],[.114,.075],[.138,.075],[.144,.051]],16)
   m.section(0,0,0,gold,[[.162,.061],[.258,.061]],16)
   m.section(0,0,0,gold,[[.727,.046],[.941,.046],[.963,.089],[.992,.089]],16)
   m.rod([0,.002,0],[0,.026,0],.015,ink,10,.018,true)
   m.oval(.003,.213,.056,.019,.022,.006,cedar,7)
 })
}
