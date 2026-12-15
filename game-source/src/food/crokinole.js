// One little maple board at each pub. The turned discs, peg centres,
// shooting line and centre hole are built from the simulation dimensions.
import * as T from '../vendor/three.module.js'
import {rng,smooth,clamp} from '../shore.js'
import {R,rings,posts,hole,peg} from './board.js'
const {min,max,abs,sin,cos,PI,atan2,floor}=Math,TAU=2*PI
const steel=0xddd5b5,dark=0x1e3333,box=0x61392b,amber=0xfdc560,ivory=0xfff3cb
const blue=0x166793,red=0xba322d
function maple(c,house){
 const R=rng('rings-'+house),radius=512
 const circle=(radius,width,col,fill=false)=>{
  c.beginPath();c.arc(0,0,radius,0,TAU)
  if(fill){c.fillStyle=col;c.fill()}
  else{c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 }
 const arcText=(text,y,r,h,colour)=>{
  const step=PI*r/text.length
  c.save();c.rotate(-.5*(text.length-1)*step)
  c.font='900 '+h+'px serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=colour
  for(const glyph of text){
    c.fillText(glyph,0,-y)
    c.rotate(step)
  }
  c.restore()
 }
 c.translate(radius,radius)
 const base=c.createLinearGradient(-512,0,512,0)
 base.addColorStop(0,'#d49651');base.addColorStop(.35,'#efbf79');base.addColorStop(.73,'#e4aa69');base.addColorStop(1,'#e9b577')
 c.fillStyle=base;c.fillRect(-512,-512,1024,1024)
 for(let k=0;k<1400;k++){
    c.beginPath()
    const x=R()*1044-522,z=R()*190-140
    const amp=R()*41
    c.moveTo(x,-522)
    c.bezierCurveTo(x+amp,-331,x-amp*1.46,z,x+amp*.4,531)
    c.strokeStyle=k%5?'rgba(126,45,18,.055)':'rgba(255,226,172,.16)'
    c.lineWidth=.25+R()*2;c.stroke()
 }
 const outlines='#512a1b',ink='#27443e'
 circle(508,58,'#75442d')
 circle(482,7,'#edc372');circle(479,3,ink)
 for(const r of rings){
    const x=radius*r
    circle(x,7,outlines);circle(x-6,2,'#f7d798')
    circle(x-10,1,outlines)
 }
 for(let i=0;i<4;i++){
    c.rotate(PI*.5)
    c.save();c.rotate(PI*.25)
    c.fillStyle=outlines;c.fillRect(-3,315,6,158)
    c.fillStyle='#f2d297';c.fillRect(-6,315,2,148);c.restore()
    c.font='bold 57px serif';c.textBaseline='middle';c.textAlign='center'
    c.fillStyle='#482a2094'
    c.fillText('5',0,395)
    c.fillText('10',0,234)
    c.font='bold 38px serif';c.fillText('15',0,103)
    for(let j=0;j<15;j++){
      c.save();c.rotate((j-7)*.089)
      c.fillStyle=ink;c.fillRect(-1.5,452,3,j%2?10:15)
      c.restore()
    }
    c.fillStyle=ink
    for(let j of [-1,1]){
       c.save();c.rotate(.381*j)
       c.beginPath();c.moveTo(-7,392);c.lineTo(0,367);c.lineTo(7,392);c.lineTo(0,409)
       c.closePath();c.fill();c.restore()
    }
 }
 arcText(house==='dive'?'T H E   C O M M O N   L O O N':'T H E   L A T E   F E E',433,.378,20,ink)
 c.save();c.rotate(PI)
 arcText('B E L L W E T H E R',434,.254,21,ink)
 c.restore()
 circle(radius*hole+12,5,'#ffe6a4')
 circle(radius*hole+7,3,'#8b4e25')
 circle(radius*hole+2,9,'#67381f')
 circle(radius*hole,0,'#3d231d',true)
 circle(radius*hole-4,0,'#291918',true)
 const tint=c.createRadialGradient(0,0,187,0,0,528)
 tint.addColorStop(0,'#ffe4af00');tint.addColorStop(.81,'#6f301412');tint.addColorStop(1,'#52140970')
 c.fillStyle=tint;c.fillRect(-512,-512,1024,1024)
}
function disc(a,owner){
 const paint=owner?red:blue
 a.section(0,0,0,paint,[[0,0],[0,R*.885],[.006,R],[.025,R],[.032,R*.918],[.035,R*.78],[.035,0]],22)
 a.section(0,0,0,ivory,[[.013,R+.0006],[.018,R+.0006]],19)
 a.section(0,0,0,ivory,[[.0358,.033],[.0358,.029]],20)
 // A crescent and a little four-pointed star identify the two sides
 // even when red and blue look alike in dim light.
 if(!owner){
   a.section(0,0,0,ivory,[[.036,.02],[.036,0]],17)
   a.section(.007,0,-.004,paint,[[.0364,.017],[.0364,0]],17)
 }else for(let j=0;j<4;j++){
   a.at(0,0,0,[0,.25*PI*j,0],()=>a.block(0,.036,0,.042,.003,.006,ivory,.001,5))
 }
}
function board(a){
 const ring=(r,R,y,h,col,n=72)=>a.section(0,y,0,col,[[0,R],[h,R],[h,r],[0,r]],n)
 // Octagonal ditch, wooden rail, little pins on the four seats.
 a.section(0,0,0,box,[[-.226,0],[-.223,1.208],[-.196,1.251],[-.093,1.252],[-.086,1.223],[-.086,0]],8)
 ring(1.171,1.239,-.157,.216,0x884327,8)
 ring(1.192,1.212,.043,.02,amber,8)
 ring(1.04,1.169,-.088,.006,0x0e463e,8)
 ring(.981,1.073,-.087,.008,0x0e463e)
 ring(.891,1.009,-.146,.139,0xbc6c3e)
 ring(.995,1.013,-.032,.021,0xd9995f)
 for(let i=0;i<8;i++){
  const x=cos(i*PI/4),z=sin(i*PI/4)
  a.section(x*1.204,.065,z*1.204,amber,[[0,.018],[.006,.018],[.009,0]],8)
 }
 for(const {x,z} of posts){
   a.section(x,.003,z,0x915128,[[0,.024],[.014,.023],[.02,.017],[.091,.016],[.095,0]],11)
   a.section(x,.016,z,dark,[[0,peg],[.057,peg]],9)
   a.section(x,.086,z,amber,[[0,peg],[.007,peg],[.012,.012],[.012,0]],10)
 }
}
export function matches(kit,game){
 const {geo,make,mesh,keep,face,top}=kit
 const surface=face(1024,1024,true)
 maple(surface.ctx,game.tag)
 make(board)
 const men=[geo(a=>disc(a,0)),geo(a=>disc(a,1))]
 const pieces=Array.from({length:6},(_,j)=>mesh(men[j%2]))
 const shadeMat=keep(new T.MeshBasicMaterial({color:0x230c07,transparent:true,opacity:.24,depthWrite:false}))
 const shadeGeo=keep(new T.CircleGeometry(R*1.014,18).rotateX(-PI*.5))
 const shades=pieces.map(()=>mesh(shadeGeo,shadeMat))
 const dots=16,dotGeo=keep(new T.CircleGeometry(.0145,8).rotateX(-PI*.5))
 const pale=keep(new T.MeshBasicMaterial({color:0xffefcb}))
 const tipGeo=keep(new T.RingGeometry(R*.779,R+.004,26).rotateX(-PI*.5))
 const tip=mesh(tipGeo,pale)
 const guide=Array.from({length:dots},()=>mesh(dotGeo,pale))
 const tail=make(a=>{
   for(let i of [-1,1]){
    a.rod([0,.01,-.029],[.038*i,.01,.007],.008,ivory,5,.008,true)
    a.rod([0,.012,-.003],[.029*i,.012,.021],.006,dark,5,.006,true)
   }
 })
 function update(dt,time){
   const aiming=game.phase==='aim'||game.phase==='windup',from=game.from
   for(let j=0;j<6;j++){
     const q=game.discs[j],m=pieces[j],shadow=shades[j]
     let here=false
     if(q){
       const gone=q.gone?smooth(q.since,q.since+.31,game.age):0
       m.visible=gone<1
       m.scale.setScalar(1-gone)
       m.rotation.y=q.turn
       m.position.set(q.x,.006-gone*.045,q.z)
       here=m.visible
     }else if(j===game.turns&&aiming){
       m.visible=true
       m.position.set(from.x,.006+.003*sin(time*4),from.z)
       m.rotation.y=-game.angle
       m.scale.setScalar(1)
       here=true
     }else if(game.phase!=='done'){
       const player=j%2
       m.visible=true
       m.position.set((floor(j/2)-1)*.116,-.076,(player?-1:1)*1.063)
     }else m.visible=false
     shadow.visible=here
     if(here){
      shadow.position.set(m.position.x+.007,.004,m.position.z+.006)
      shadow.scale.setScalar(m.scale.x*1.14)
     }
   }
   tip.visible=tail.visible=aiming
   for(const dot of guide)dot.visible=false
   if(!aiming)return
   const q=game.cue,n=min(dots,Math.max(1,floor(q.len/.057)))
   const dx=sin(game.angle),dz=-cos(game.angle)
   for(let j=0;j<n;j++){
     const t=q.len*((j+.5+((time*1.7)%1))/(n+2))
     const m=guide[j]
     if(t<.058||t>q.len-.055)continue
     m.position.set(from.x+t*dx,.012,from.z+t*dz)
     m.visible=true;m.scale.setScalar(.689+.335*(1-j/n))
   }
   tip.position.set(q.x,.016,q.z)
   tip.scale.setScalar(.961+.064*sin(time*5))
   pale.color.setHex(q.kind==='peg'?0xc03629:game.player===0?0x163c4f:0x943627)
   const stretch=clamp((game.reach-.184)/2.661)
   tail.position.set(from.x-dx*(.093+stretch*.057),.016,from.z-dz*(.093+stretch*.057))
   tail.rotation.y=-game.angle;tail.scale.setScalar(1+stretch*.36)
 }
 update(0,0)
 return {update}
}
// The board stays out between rounds. This quieter version needs only
// two draw calls inside each pub and shares the playfield dimensions.
export function waiting(kit,name){
 const surface=kit.face(640,640,true)
 surface.ctx.scale(.625,.625)
 maple(surface.ctx,name)
 kit.make(a=>{
  board(a)
  for(const [x,z,owner] of [[-.254,.342,0],[.244,.086,1],[.394,-.316,0],
    [-.34,-.129,1],[-.061,1.068,0],[.061,-1.068,1]]){
    a.at(x,abs(z)>1?-.079:.006,z,null,()=>disc(a,owner))
  }
 })
}
