// A small run of club crests. The mending table and the keepsake rack
// share the same cotton weave and slightly crooked chain stitch.
import {rng} from '../shore.js'
import {forest,tan} from '../college/arms.js'
const {sin,cos,PI}=Math
const navy='#193845',ink='#253044',white='#ffedbf',gold='#ffc750',red='#da5140',fir='#28594e',sea='#4c8c9b'
const palette=[
 [forest,white,tan],[navy,white,red],[white,fir,red],[sea,white,gold],[ink,gold,red],[red,white,gold]
]
export function patch(canvas,index){
 const c=canvas.getContext('2d'),R=rng('spun cotton')
 const [field,thread,contrast]=palette[index]
 c.save();c.scale(canvas.width/512,canvas.height/512)
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
 const shape=(col,...pts)=>{
   c.fillStyle=col;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.closePath();c.fill()
 }
 const stitch=(col,size,...pts)=>{
   c.lineWidth=size;c.strokeStyle=col;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.stroke()
 }
 const arc=(col,size,x,y,r,a=0,s=PI*2)=>{
   c.lineWidth=size;c.strokeStyle=col;c.beginPath();c.arc(x,y,r,a,s);c.stroke()
 }
 c.fillStyle=field;c.fillRect(0,0,512,512)
 c.lineJoin=c.lineCap='round'
 c.setLineDash([12,11]);arc(thread,6,256,256,220)
 c.setLineDash([]);arc(thread,12,256,256,202)
 // The four corner tacks orient the scraps even on a symmetric crest.
 for(let i=0;i<4;i++){
   c.save();c.translate(256,256);c.rotate(i*PI/2)
   stitch(thread,10,-110,-220,-220,-220,-220,-110)
   stitch(contrast,9,-157,-199,-199,-199,-199,-157)
   c.restore()
 }
 if(index===0){
   // Jubilee's cupola, its bell and the flag that never stays still.
   stitch(thread,12,251,135,251,80)
   shape(contrast,257,81,320,84,298,105,320,126,257,118)
   shape(thread,125,220,251,124,378,220)
   for(const x of [158,344])stitch(thread,20,x,228,x,346)
   stitch(thread,22,137,352,367,352)
   dot(252,319,14,contrast)
   shape(contrast,201,298,218,267,222,244,237,229,264,229,281,244,286,268,302,298)
   arc(thread,8,256,355,31,.06,PI-.06)
 }else if(index===1){
   stitch(thread,14,256,126,256,313)
   shape(thread,239,141,113,291,239,284)
   shape(contrast,273,157,370,288,273,284)
   shape(thread,104,303,406,303,356,347,157,347)
   for(let i=0;i<4;i++)arc(contrast,10,166+i*60,371,30,PI+.16,2*PI-.16)
   shape(contrast,266,113,325,131,266,150)
 }else if(index===2){
   dot(339,164,44,contrast)
   stitch(thread,26,251,186,251,381)
   for(let i=0;i<3;i++){
     const y=96+i*63,s=78+i*26
     shape(thread,251,y,251-s,y+111,251,y+94,251+s,y+111)
   }
   stitch(thread,12,167,376,251,366,333,381)
 }else if(index===3){
   dot(321,178,53,contrast)
   for(let k=0;k<3;k++)for(let i=0;i<3;i++){
     const y=k*40+246
     arc(thread,15,135+i*92,y,23,PI,.0)
     arc(thread,15,181+i*92,y,23,0,PI)
   }
   stitch(thread,11,126,186,152,173,178,186)
 }else if(index===4){
   // A radio microphone with an old red grille.
   arc(thread,17,256,245,92,0,PI)
   stitch(thread,16,256,335,256,380)
   stitch(thread,14,210,380,301,380)
   arc(thread,101,256,247,2);arc(thread,101,256,170,2)
   stitch(thread,104,256,170,256,248)
   for(let i=0;i<5;i++)stitch(field,10,229,161+i*20,282,161+i*20)
   for(const d of [-1,1]){
     stitch(contrast,12,256+d*157,197,256+d*101,197)
     stitch(contrast,12,256+d*144,138,256+d*96,159)
   }
 }else{
   for(let i=0;i<6;i++){
     c.save();c.translate(256,256);c.rotate(i*PI/3)
     stitch(thread,20,0,0,0,-151)
     stitch(thread,14,-49,-126,0,-84,49,-126)
     dot(0,-166,13,contrast)
     c.restore()
   }
   dot(256,256,36,contrast)
 }
 for(let j=0;j<512;j+=5){
   c.fillStyle=j%2?'#ffeeb321':'#311d371f';c.fillRect(0,j,512,2)
   c.fillStyle='#fff9e915';c.fillRect(j,0,1,512)
 }
 for(let i=0;i<2034;i++){
   c.fillStyle=R()<.5?'#1b192325':'#ffebbb30'
   c.fillRect(R()*512,R()*512,2,3+R()*5)
 }
 c.restore()
 return canvas
}

export function quarters(kit,b){
 const cloth=document.createElement('canvas')
 cloth.width=cloth.height=512
 patch(cloth,b.crest)
 const sample=kit.face(320,320)
 sample.ctx.drawImage(cloth,0,0,320,320)
 sample.tex.needsUpdate=true
 sample.item.scale.setScalar(.286)
 sample.item.position.set(.627,.038,-.303)
 sample.item.rotation.order='YXZ';sample.item.rotation.y=-.13
 const linen=0xffe8b6,oak=0x70331b,needle=0xfff9e6,honey=0xf8ae30
 const pieces=b.angles.map((turn,i)=>{
   const x=(i%2-.5)*.549,z=(Math.floor(i/2)-.5)*.549
   const part=kit.face(256,256)
   part.ctx.drawImage(cloth,i%2*256,Math.floor(i/2)*256,256,256,0,0,256,256)
   part.tex.needsUpdate=true
   part.item.scale.setScalar(.269)
   part.item.rotation.order='YXZ'
   const padding=kit.make(a=>a.block(0,0,0,.542,.054,.542,linen,.009))
   return {part,padding,x:x-.329,z,turn}
 })
 kit.make(a=>{
   a.oval(.618,.071,-.556,.034,.048,.034,0xd84332)
   // A pin cushion with brass stems and pearl heads.
   a.block(.627,.069,.291,.431,.13,.313,0xb32e32,.048)
   for(let i=0;i<9;i++){
     const n=i-4,x=.629+.034*n
     const start=.289+.042*cos(i*2.74)
     a.rod([x,.125,start],[x+.021*n,.285,start-.083],.005,needle,4)
     a.oval(x+.021*n,.285,start-.083,.022,.025,.022,[0xffca40,0x649392,0xfff4be][i%3],8)
   }
   for(let i=-1;i<=1;i++){
     const x=.625+.202*i
     a.section(x,.029,.597,oak,[[0,0],[0,.083],[.022,.086],[.029,.033],[.154,.033],[.157,.087],[.179,.084],[.179,0]],13)
     for(let j=0;j<7;j++)a.oval(x,.058+j*.016,.597,.074,.017,.073,[0x5a9187,0xf1aa2c,0xe15836][i+1],12,4)
     a.oval(x,.212,.597,.027,.018,.027,0x392423)
   }
 })
 const guide=kit.make(a=>{
   for(const side of [-1,1])for(const angle of [-1,1]){
     const x=.248*side,z=angle*.248
     a.rod([x,.005,z],[x-.103*side,.005,z],.027,honey,7,.023,true)
     a.rod([x,.005,z],[x,.005,z-.103*angle],.027,honey,7,.023,true)
   }
 })
 const hand=kit.make(a=>{
   a.rod([0,0,0],[.13,.092,-.145],.001,needle,7,.009,true)
   a.oval(.13,.092,-.145,.012,.009,.018,honey)
   a.pipe([[.131,.088,-.143],[.152,.156,-.18],[.181,.173,-.159],[.238,.083,-.168],[.27,.026,-.099]],.007,0xe64a34,5)
 })
 return (event,u,time,dt,finished)=>{
   for(const [i,p] of pieces.entries()){
     const active=i===(b.drag?.at??b.index)&&!b.done
     const held=b.drag?.at===i
     const lift=event?.at===i?.09*sin(PI*u):0
     const y=.056+lift+(held?.091:active?.044:0)
     const x=mending(p.x,-.329),z=mending(p.z,0)
     function mending(v,base){
       return base+(v-base)*(1-.017*smoothStep(finished))
     }
     p.padding.position.set(x,y,z)
     p.part.item.position.set(x,y+.029,z)
     const angle=b.angles[i]+(held?b.drag.turn:event?.at===i?-(event.snap??1)*(1-smoothStep(u)):0)
     p.padding.rotation.y=p.part.item.rotation.y=-angle*PI/2
     if(active){guide.position.set(x,y+.063,z);guide.rotation.y=p.padding.rotation.y}
   }
   guide.visible=!b.done
   hand.visible=b.done
   const way=PI*2*finished
   hand.position.set(-.329+.129*cos(way),.091+.084*Math.abs(sin(way*4)),.51-.98*finished)
 }
}
const smoothStep=x=>x*x*(3-2*x)
