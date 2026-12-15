// The library prints on both sides. An over-the-shoulder view and a
// face-on view should both show the actual island, correctly handed.
import * as T from '../../vendor/three.module.js'
import {canvas,put,group,model,drop} from '../../fieldwork/art.js'
import {medal} from './filmstock.js'
import {smooth} from '../../shore.js'
const {PI,sin,cos,exp,min,abs}=Math
const paper='#fff1ce',midnight='#132831',red='#ad3138',honey='#ffd156',mint='#72e3c0'
function box(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function text(c,str,x,y,size,col,width,italic=false){
 c.fillStyle=col;c.font=(italic?'italic ':'')+'bold '+size+'px serif';c.textAlign='center'
 c.fillText(str,x,y,width)
}
function badge(c,choice,x,y,size){
 c.save()
 c.translate(x,y);c.scale(size/100,size/100)
 dot(c,0,0,50,honey)
 dot(c,0,0,46,midnight)
 dot(c,0,0,43,paper)
 c.lineCap=c.lineJoin='round'
 if(choice===1){
   c.rotate(-.41)
   const string=(w,d,col)=>{
     c.lineWidth=w;c.strokeStyle=col
     c.beginPath();c.moveTo(-5+d,-6);c.lineTo(12+d,-24);c.stroke()
   }
   string(13,2,midnight)
   string(10,0,red)
   c.fillStyle=red
   c.beginPath();c.arc(-7,-10,19,PI,0);c.lineTo(9,17);c.lineTo(-22,17);c.fill()
   box(c,-7-16,14,34,9,midnight);box(c,-7-16,13,34,6,mint)
   box(c,-19,22,26,4,red)
   for(let i=-2;i<=2;i++)dot(c,-7+6.5*i,3-abs(i)*3,2,paper)
   dot(c,-7,-5,4,paper)
 }else{
   const neck=(w,col)=>{
     c.beginPath();c.moveTo(-21,13);c.bezierCurveTo(-5,-7,-3,21,7,8)
     c.bezierCurveTo(14,-3,-3,-20,18,-20);c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   neck(16,midnight);neck(11,'#319987')
   dot(c,17,-19,11,midnight);dot(c,17,-19,8,mint)
   dot(c,17,-22,3,midnight)
   box(c,-32,13,61,4,'#15708a');box(c,-22,21,36,4,'#15708a')
 }
 c.restore()
}
function plaque(q){
 const s=q.station
 const art=group(q.g.scene,s.x,s.y,s.z)
 art.rotation.y=-s.yaw
 const mark=group(art,-.538,.039,1.374)
 // A little flush exhibition label at the edge of the chalk. The brass
 // never sits over a stroke and is level enough to skate across.
 model(mark,m=>{
   m.block(0,.007,0,1.039,.027,.337,0x624226,.009,6)
   m.block(0,.022,0,1.021,.013,.329,0xe9a240,.005,6)
   for(const side of [-1,1]){
     m.oval(.463*side,.031,0,.018,.008,.018,0xb06823,7)
     m.block(.463*side,.038,0,.023,.005,.003,0x4c2d24,.001,4)
   }
 })
 const image=canvas(612,196,c=>{
   box(c,0,0,612,196,midnight)
   box(c,4,4,604,188,paper)
   box(c,10,10,592,176,midnight)
   badge(c,q.record.answer,113,98,132)
   text(c,'S I D E W A L K   S A L O N',371,69,24,honey,337)
   text(c,q.script.choices[q.record.answer-1],369,131,59,paper,339,true)
 })
 const label=put(mark,new T.PlaneGeometry(.962,.299),new T.MeshBasicMaterial({map:image}),0,.031,0)
 label.rotation.x=-PI/2
 return {art,mark}
}
function film(c,q){
 const a=q.record.answer
 const colour=a===1?red:a===2?'#284a58':'#217974'
 box(c,0,0,640,480,midnight)
 box(c,8,9,624,462,colour)
 for(let i=0;i<15;i++)for(const j of [14,442])box(c,14+42*i,j,26,23,paper)
 text(c,'P O C K E T   C I N E M A',320,76,30,honey,525)
 q.g.pantry.gallery.print(c,304,226,283,midnight)
 if(a===1){
   for(const [x,y,r] of [[106,161,15],[141,202,21],[487,292,16],[533,233,22]]){
     dot(c,x-r/2,y,r,paper);dot(c,x+r/2,y,r,paper)
     c.beginPath();c.moveTo(x-1.44*r,y+.35*r);c.lineTo(x,y+1.7*r)
     c.lineTo(x+1.44*r,y+.35*r);c.fill()
   }
 }else if(a===2){
   for(const side of [-1,1]){
     c.save();c.translate(320+202*side,207);c.rotate(.31*side)
     for(let i=-2;i<=2;i++){
       const shift=i*17
       box(c,shift*.47,shift*2,58,26,honey);dot(c,shift*.47+9,shift*2+12,6,midnight)
     }
     c.restore()
   }
 }
 text(c,a===1?'Two Sugars':a===2?'The Great Bean Robbery':'Coming soon',320,422,a===2?50:68,paper,570,true)
}
function imprint(c,q){
 if(q.key==='steam'){film(c,q);return}
 if(q.key==='wren'){
   if(!q.g.wren.print(c))box(c,0,0,640,480,paper)
   for(let x=0;x<640;x+=160){
     box(c,x,0,160,480,x%320?'#04203818':'#ffdc8934')
     box(c,x,0,2,480,'#57442258')
     box(c,x+2,0,2,480,'#fffcda83')
   }
   return
 }
 const chalk=q.key==='chalk'
 box(c,0,0,640,480,paper)
 box(c,9,9,622,462,chalk?'#292c34':'#b68341')
 const source=q.g.clubs.art.boards[chalk?0:1].sheet.pic
 c.drawImage(source,14,14,612,452)
 if(chalk&&q.record.answer)badge(c,q.record.answer,558,405,104)
 for(let i=0;i<2;i++){
   c.save()
   c.translate(i?589:50,42);c.rotate((i?1:-1)*.62)
   box(c,-61,-17,122,34,'#f6c060bd')
   c.restore()
 }
}
function folding(map,fold,depth=fold?.034:.012){
 const vertices=[],uv=[],indices=[]
 const n=fold?4:2
 for(const side of [-1,1]){
   const start=vertices.length/3
   for(let i=0;i<=n;i++){
      for(let j=0;j<=1;j++){
        vertices.push((i/n-.5)*side,j-.5,(i%2?1:-1)*depth)
        uv.push(i/n,j)
      }
      if(i){
        const a=start+2*i-2
        indices.push(a,a+2,a+3,a,a+3,a+1)
      }
   }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shape.setIndex(indices)
 return new T.Mesh(shape,new T.MeshBasicMaterial({map}))
}
function ruler(root,huge){
 const stripes=canvas(1024,80,c=>{
   box(c,0,0,1024,80,honey)
   for(let i=0;i<101;i++){
     const x=12+i*10
     box(c,x,0,3,i%5?16:41,midnight)
     if(!(i%10))text(c,String(i*(huge?1.5:.5)),x,73,32,midnight,64)
   }
 })
 const r=folding(stripes,false,0)
 r.scale.y=.087;r.position.set(0,-.127,-.023);root.add(r)
 return r
}
function fresh(q,parent){
 const {answer}=q.record,art=group(parent)
 const sheet=folding(canvas(640,480,c=>imprint(c,q)),q.key==='wren')
 art.add(sheet)
 const tape=q.key==='paint'&&answer?ruler(art,answer===2):null
 const sign=q.key==='chalk'&&answer?plaque(q):null
 art.name='Two sides to the story • '+q.key
 return {art,sheet,tape,sign}
}
export function removeCopy(q){
 if(q.copy){
   drop(q.copy.art)
   drop(q.copy.sign?.art)
   q.copy=null
 }
}
export function present(q,n,dt){
 const {art,sheet,sign,tape}=q.copy??=fresh(q,n.rig.root)
 const {key}=q,{answer}=q.record
 const t=q.g.time,tick=t+n.index
 const age=t-q.foldTime,cheer=t-q.cheer,reading=q.display
 const map=key==='wren'
 const turn=map?(answer===1?0:answer===2?PI/2:PI):0
 // Slide hands around the edges on the way through each quarter turn.
 q.roll+=(turn-q.roll)*(1-exp(-dt*5.18))
 const roll=q.roll+.025*sin(2.04*tick)
 const shrunk=smooth(.05,.4,age)
 const wow=sin(PI*smooth(0,1.08,cheer))
 const width=(map?.632:key==='steam'?.439:.514)+reading*.039+.042*wow
 const h=.75*width
 sheet.scale.set(width,h,width)
 const spin=exp(-4.31*age)*sin(9.04*age)
 art.position.set(-.026+.017*sin(1.53*tick),(map?1.006:1.098)+.034*reading+.015*cos(1.79*tick)+wow*.054,
  -.396-.083*reading+.022*cos(2.03*tick)+.12*spin)
 art.rotation.set(-.773+.941*reading+.044*sin(tick*1.31)-.19*spin,.068*sin(tick*.715),roll,'YXZ')
 if(q.record.sound){
   const ribbon=q.copy.ribbon??=put(art,new T.PlaneGeometry(.141,.141),new T.MeshBasicMaterial({
      map:canvas(256,256,c=>medal(c,128,121,204)),alphaTest:.32,side:T.DoubleSide
   }))
   ribbon.position.set(.48*width,.395*h,-.041)
   ribbon.rotation.z=.073*sin(t*3.23)
 }
 let reach=min(width/(abs(cos(roll))+.001),h/(abs(sin(roll))+.001))*.482
 let low=-.047
 if(tape){
   const wide=answer===2
   const span=.324+(wide?.79:.189)*shrunk+.021*sin(t*2.1)+.053*wow
   tape.scale.x=span;reach=span*.5;low=-.123
 }
 for(const hand of [-1,1]){
   const p=q.grip.set(hand*reach,low,.014)
   // Grip the edge of the paper in the horizontal plane of the hands.
   p.applyEuler(q.incline.set(art.rotation.x,art.rotation.y,0,'YXZ')).add(art.position)
   const hold=hand<0?n.holdLeft:n.holdRight
   hold[0]=p.x;hold[1]=p.y;hold[2]=p.z
   hold[3]=1.27;hold[4]=hand*.21;hold[5]=hand*.69
 }
 if(sign){
   sign.art.visible=n.visible
   const lift=smooth(.027,.43,age)
   sign.mark.scale.set(lift,.923,lift)
 }
}

