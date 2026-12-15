// Fingertip-size berries and sugar pearls on a folded tea towel.
import {pastryBag} from './icing.js'
import {splitPie} from './fruit.js'
import {apiary} from './clover.js'
const TAU=2*Math.PI
const off='#fff1cf',ochre='#e89936',butter='#ffcd5e',dark=0x113a38,amber=0xdd9d47
function kitchen(c){
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function ring(x,y,r,col,line=0){
   c.beginPath();c.arc(x,y,r,0,TAU)
   if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function words(str,x,y,size,w,col,face='sans-serif',weight='bold'){
   c.font=weight+' '+size+'px '+face
   c.fillStyle=col
   c.textAlign='center';c.textBaseline='middle'
   c.fillText(str,x,y,w)
 }
 function stroke(pts,w,col){
   c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath()
   for(const [x,y] of pts)c.lineTo(x,y)
   c.stroke()
 }
 function icing(b){
   // The shortbread rests on a folded flannel cloth.
   for(let j=0;j<16;j++)box(j*64,0,64,800,j%2?'#1d4446':'#1d4845')
   for(let j=0;j<13;j++)box(0,j*64,1024,19,'#04303856')
   for(let j=0;j<25;j++)box(j*43,0,10,800,'#69968012')
   ring(515,410,382,'#051e2e7e')
   for(let i=0;i<8;i++){
    const x=i%2?995:29
    ring(x,30+(i>>1)*246,8,ochre)
   }
   c.save();c.translate(944,400);c.rotate(-Math.PI/2)
   words(b.title,0,0,52,577,off,'serif','italic bold')
   stroke([[-321,-18],[-321,16]],5,butter)
   stroke([[321,-18],[321,16]],5,butter)
   c.restore()
 }
 return icing
}
function servingTray(kit){
 return kit.make(a=>{
   a.block(0,-.067,0,2.13,.106,1.684,0x643624,.036,20)
   a.block(0,-.035,0,2.11,.039,1.681,amber,.021,20)
   a.block(0,-.016,0,2.056,.035,1.614,dark,.019,20)
   for(let sign of [-1,1]){
     const x=1.079*sign
     for(const z of [-.201,.201])a.rod([.994*sign,-.053,z],[x,-.015,z],.025,amber,7,.028,true)
     a.rod([x,-.015,-.201],[x,-.015,.201],.028,amber,8,.028,true)
   }
 })
}
export function paintService(kit,b){
 servingTray(kit)
 if(b.type==='clover')return apiary(kit,b)
 if(b.type==='divide'){
   const render=splitPie(kit,b)
   let event=null,t=1
   return {change(e){event=e;t=0},update(dt,time){t=Math.min(1,t+dt/.416);render(event,t,time,dt)}}
 }
 const label=kit.face(1024,800)
 kitchen(label.ctx)(b)
 label.tex.needsUpdate=true
 const render=pastryBag(kit,b)
 let event=null,delay=1
 function change(what,side){event={...what,side};delay=0}
 function update(dt,time){
   delay=Math.min(1,delay+dt/.397)
   render(event,delay,time)
 }
 return {update,change}
}
