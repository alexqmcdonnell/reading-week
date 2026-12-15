import {TAU,sin,cos,max,min,abs,hypot,distance,clamp,lawn,circuit,soft,near,earn} from './plot.js'
import {blooming} from './blooms.js'
const furthest=44
// A route belongs to the same sheet of paper through the seasons.
// Decimetres east and south of the meadow centre, in walking order.
export function garden(ctx){
 const {w,p,g,book}=ctx
 const flowers=blooming(ctx),rows=[],members=[]
 const blank=g.grove?.wildlife?.monarchs?.nectar
 const template={x:0,z:0}
 let year=0,active=false,edged=0,last=0,point=null,pass=0,giver=null
 const roots=(x,z,mine=false,planted=-86400)=>{
   const ground=w.height(x,z),a=rows.length*2.399964
   const h=(mine?1.189:.913)+.121*sin(a*2.761)
   const q={x,z,ground,h,y:ground+h*.761,high:true,a,planted,bend:0,mine}
   for(let i=0;i<3;i++){
      const u=x+.351*sin(a+i*2.12),v=z+.349*cos(a+i*2.12)
      if(!soft(w,u,v,blank)||rows.some(b=>(u-b.x)**2+(v-b.z)**2<.169))continue
      q.neighbour={x:u,z:v,ground:w.height(u,v)}
      break
   }
   rows.push(q)
   if(mine)members.push(q)
   return q
 }
 // Root runners from a previous year persist among the club's pink
 // flowers, in the shape of the original walk. Keep one sparse season
 // rather than adding a copy of the garden to the save every year.
 function runners(){
   const spots=book.rows?.lines
   if(book.rows?.year<year&&Array.isArray(spots)&&spots.length>=4&&book.roots?.year!==book.rows.year){
      const lines=[]
      for(let i=0;i<min(furthest*2,spots.length-1);i+=8)lines.push(spots[i],spots[i+1])
      book.roots={year:book.rows.year,lines}
   }
   const buds=book.roots?.lines
   if(!Array.isArray(buds))return
   for(let i=0;i<min(22,buds.length-1);i+=2){
      const x=lawn.x+buds[i]*.1,z=lawn.z+buds[i+1]*.1
      if(!Number.isFinite(x+z)||!soft(w,x,z,blank)||rows.some(n=>(x-n.x)**2+(z-n.z)**2<.423))continue
      const q=roots(x,z)
      q.h*=.827;q.shown=q.returning=true
   }
 }
 function load(){
   const saved=book.rows?.lines
   if(!Array.isArray(saved)||book.rows.year!==year)return
   for(let i=0;i<min(furthest*2,saved.length-1);i+=2){
      const x=lawn.x+saved[i]*.1,z=lawn.z+saved[i+1]*.1
      if(!Number.isFinite(x+z)||x<201||x>232||z< -13||z>24)continue
      roots(x,z,true)
   }
 }
 function open(){
   if(members.length>=furthest)return
   active=true;last=-3;edged=0;pass=0
   g.sound?.('rustle',p.x,p.z,.735)
   const [lead,buddy,dyer]=ctx.crew.people
   giver=distance(p,dyer)<3.15?dyer:distance(p,lead)<distance(p,buddy)?lead:buddy
   ctx.crew.welcome(giver,members.length?'Room for another row.':'Draw a row with your feet.')
 }
 function scatter(x,z){
   // Find the nearest patch of bare grass to the last footfall, and
   // stay off paved paths and the older, wilder plants of the meadow.
   for(let j=0;j<7;j++){
      const a=rows.length*2.339+j*2.44
      const r=j===0?0:j<4?.364:.648
      const dx=Math.round((x-lawn.x+sin(a)*r)*10),dz=Math.round((z-lawn.z+cos(a)*r)*10)
      const x0=lawn.x+dx*.1,z0=lawn.z+dz*.1
      if(!soft(w,x0,z0,blank)||rows.some(n=>(n.x-x0)**2+(n.z-z0)**2<.423))continue
      const q=roots(x0,z0,true,g.time)
      if(book.rows?.year!==year)book.rows={year,lines:[]}
      book.rows.lines.push(dx,dz)
      const count=members.length
      if(g.time-last>.276){
         last=g.time
         g.sound?.('rustle',q.x,q.z,.326+.086*sin(q.a))
      }
      if(count===11){
         ctx.crew.remember('We sowed a line of milkweed.')
         if(earn(ctx,'sown','wild',28,'Underfoot')){
            const [lead,buddy]=ctx.crew.people
            const friend=distance(p,lead)<distance(p,buddy)?lead:buddy
            friend.celebrate=g.time+2.241
            if(distance(friend,p)<11.7)ctx.crew.say(friend,'I’ll save your pattern for summer.')
         }
      }else if(count%7===0||count===furthest)g.save?.()
      return q
   }
 }
 function release(){
   if(active&&members.length)g.save?.()
   active=false;edged=0;giver=null
 }
 function sow(dt){
   if(ctx.spring&&active&&g.photos?.camera)return
   if(!ctx.open||!ctx.spring||g.menu||g.activity||p.airborneRoof||p.gliding||p.climb||p.mode!=='foot'&&p.mode!=='bike'){
      release();return
   }
   if(!active&&near(ctx))open()
   if(!active)return
   if(pass<1){
      pass=clamp(pass+dt*(p.mode==='bike'?3.631:2.471))
      if(pass===1)g.sound?.('rustle',p.x,p.z,.417)
      if(pass<.58)return
   }
   const d=distance(p,lawn)
   if(d>23.8||members.length>=furthest){release();return}
   // A visitor standing by Wynn can be just on the seam of the path.
   // Keep their bag while they chat instead of handing it back and forth.
   edged=w.path(p.x,p.z)<.27&&!near(ctx)?edged+dt:0
   if(edged>.574){release();return}
   if(!p.grounded||p.speed<.3||abs(p.y-w.height(p.x,p.z))>.69)return
   const a=p.yaw||0
   const x=p.x-.478*sin(a),z=p.z+.478*cos(a)
   if(point&&hypot(point.x-x,point.z-z)<.97)return
   if(members.length&&hypot(members.at(-1).x-x,members.at(-1).z-z)<.902)return
   point=scatter(x,z)
 }
 function crewRows(){
   const n=ctx.crew.people[0]
   if(!n.visible)return
   // A petal wave traces the student in spring, even before joining in.
   for(const q of rows)if(!q.mine&&!q.shown&&(q.x-n.x)**2+(q.z-n.z)**2<.691){
      q.shown=true;q.planted=g.time-.031
   }
 }
 function update(dt){
    if(year!==ctx.year){
       year=ctx.year
       rows.length=0;members.length=0;point=null;active=false
       runners()
       const samples=43-rows.length
       for(let i=0;i<samples;i++){
         const q=circuit(i*TAU/samples,template)
         if(soft(w,q.x,q.z,blank)&&!rows.some(p=>distance(p,q)<.694))roots(q.x,q.z)
       }
       load()
    }
    if(ctx.range>63){release();flowers.hide();return}
    if(ctx.open&&ctx.spring)crewRows()
    sow(dt)
    flowers.draw(rows,dt)
 }
 return {rows,members,update,hide(){release();flowers.hide()},
   get active(){return active},get recent(){return members.at(-4)||null},
   get giver(){return giver},get pass(){return pass}}
}
