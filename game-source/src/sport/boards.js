// Physical scoreboards, with hand-flipped tiles at the tennis courts
// and on the diamond. The running totals remain visible from the path.
import * as T from '../vendor/three.module.js'
import {palette as C} from './fields.js'
import {lettering,mark} from './loonPress.js'
import {plot} from '../college/typecase.js'
import {yd,goal as cross} from './west.js'
import {leaf,loon,line,round,text,box,oval,fill} from '../commons/press.js'
const blue='#12363d',green='#1c5640',red='#892c30',black='#142528'
const paper='#f5edcf',gold='#ffbf3e',mint='#ccefd9',ember='#ff6640'
const digitMask=[119,36,93,109,46,107,123,37,127,111]
function digits(c,x,y,n,col){
 for(let i=0;i<2;i++){
   const mask=digitMask[i?n%10:Math.floor(n/10)%10]
   const u=x+(i?.5:-.5)*83
   for(let j=0;j<7;j++){
    const horizontal=j===0||j===3||j===6
    const v=j===0?y-47:j<=2?y-23:j===3?y:j<6?y+23:y+47
    const k=mask&(1<<j)?col:'#313831'
    if(horizontal)fill(c,k,u-25,v-6.5,50,13)
    else fill(c,k,u+(j===1||j===4?-34:21),v-19,13,38)
   }
 }
}
function flip(c,x,n,k){
 fill(c,black,x-76,71,152,138)
 fill(c,paper,x-69,76,138,128)
 text(c,String(n),x,143,142,k,127,'Graduate,serif','400')
 fill(c,'#7e7961',x-68,139,136,2)
 for(const d of [-1,1])fill(c,black,x-5+d*62,129,11,18)
}
function press(c,f,us,goal,stage,live){
 if(f.id==='football')return lettering(c,us,goal,stage,live,digits)
 const ball=f.id==='baseball',t=f.id==='tennis',kicks=f.id==='soccer'
 const deep=t?green:ball?green:kicks?red:blue
 fill(c,deep,0,0,768,240)
 box(c,paper,7,7,754,226)
 if(ball){
   plot(c,'CENTRE FIELD',383,42,441,42,paper,gold,deep,'slab',4.1)
   leaf(c,101,40,.717,gold);leaf(c,667,40,.717,gold)
   fill(c,black,12,74,744,147)
   plot(c,'AT BAT',119,110,169,32,paper,mint,black,'slab')
   plot(c,'BASES',119,178,157,37,gold,ember,black,'block')
   for(let i=0;i<4;i++){
     const x=259+88*i
     fill(c,i%2?'#1d3233':blue,x-43,83,86,129)
     text(c,String(i+1),x,109,36,mint)
     text(c,stage[i]===undefined?'·':String(stage[i]),x,175,72,[ember,paper,paper,gold,gold][stage[i]]||paper)
   }
   flip(c,664,us,red)
 }else{
   const title=t?'SINGLES':kicks?'THREE POST':'BACKBOARD'
   const left=live?t?'HOME':kicks?'POINTS':'SCORE':'BEST'
   const right=live&&t?'AWAY':'GOAL'
   plot(c,title,384,54,241,44,gold,deep,black,t?'slab':kicks?'block':'race')
   for(const d of [-1,1]){
    const x=384+249*d
    plot(c,d<0?left:right,x,44,145,34,paper,mint,black,'slab')
    if(t)flip(c,x,d<0?us:goal,blue)
    else{
      fill(c,black,x-96,75,192,136)
      digits(c,x,145,d<0?us:goal,d<0?gold:mint)
    }
   }
   if(kicks){
      for(let i=0;i<5;i++){
        const x=288+48*i
        round(c,black,x,174,19,5)
        oval(c,stage[i]!==undefined?[ember,paper,paper,gold][stage[i]]:black,x,174,17,17)
      }
      plot(c,'KICKS',384,113,139,28,paper,gold,black,'slab',6)
   }else{
     oval(c,gold,384,152,97,56)
     loon(c,384,172,.81,deep,gold)
   }
 }
}
// Champions tie bunting between the two existing stanchions. The
// little balls are appliqué so even the reverse of the flag looks right.
function champions(f,base,stick,rise){
 const g=f.g,canvas=document.createElement('canvas')
 const N=stick>3?9:5
 canvas.width=N*92;canvas.height=128
 const c=canvas.getContext('2d')
 const colour=f.id==='soccer'||f.id==='hoops'?red:green
 function triangle(x,y,k,col){
   c.beginPath();c.moveTo(x-41*k,y);c.lineTo(x+41*k,y)
   c.lineTo(x,y+107*k);c.closePath();c.fillStyle=col;c.fill()
 }
 fill(c,gold,0,1,canvas.width,4)
 for(let j=0;j<N;j++){
   const x=46+j*92
   triangle(x,3,1,gold);triangle(x,6,.91,j%2?colour:blue)
   if(j!==N>>1){
     leaf(c,x,35,.633,j%2?paper:gold)
     continue
   }
   round(c,gold,x,35,24,3)
   oval(c,paper,x,35,21)
   c.save();c.translate(x,35)
   if(f.id==='hoops'){
     oval(c,ember,0,0,22)
     c.rotate(-.57)
     line(c,blue,3,-22,0,22,0);line(c,blue,3,0,-22,0,22)
     for(const s of [-1,1])line(c,blue,3,s*14,-16,s*8,-6,s*8,6,s*14,16)
   }else if(f.id==='football')mark(c,0,0,28)
   else if(f.id==='soccer'){
     oval(c,black,0,0,8)
     for(let j=0;j<5;j++){
       line(c,black,2,0,0,19,0);oval(c,black,18,0,4,6);c.rotate(1.257)
     }
   }else{
     const t=f.id==='tennis'
     if(t)oval(c,'#cae066',0,0,21)
     c.rotate(t?.449:-.412)
     for(const a of [-1,1]){
       c.scale(-1,1)
       line(c,t?paper:red,t?5:2,15,-16,9,-6,9,6,15,16)
       if(!t)for(let k=-12;k<=12;k+=6){
          const x=9+k*k*.028
          line(c,red,1.8,x-4,k+2,x+4,k-2)
       }
     }
   }
   c.restore()
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(stick*2,.94,24,5)
 const flag=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,alphaTest:.33,side:T.DoubleSide,emissive:0x24160a}))
 flag.name='West Field · '+f.id+' · Winner'
 flag.position.copy(base.position);flag.quaternion.copy(base.quaternion)
 flag.position.y+=rise;flag.translateZ(-.12)
 g.scene.add(flag)
 const p=geo.attributes.position
 let last=-1
 return live=>{
   flag.visible=base.visible&&live
   if(!flag.visible)return
   const d=flag.position.distanceToSquared(g.camera.position)
   const t=g.time*.77
   if(d>67*67&&t-last<.411)return
   last=t
   for(let i=0;i<p.count;i++){
     const dx=p.getX(i)/stick,v=1-geo.attributes.uv.getY(i)
     const sag=(1-dx*dx)*.163
     const wave=Math.sin(dx*N*2.7+t*6.57-v*1.93)
     p.setY(i,.47-.94*v-sag+v*.048*wave)
     p.setZ(i,(sag*.157+.137*v)*wave)
   }
   p.needsUpdate=true
 }
}
function install(ctx,f,u,v,turn,width){
 const {a,b,at}=ctx,g=f.g
 const y=at(f,u,v,turn,175,11,'Scoreboard')
 const h=width*240/768,mid=2.053+h*.5
 const w=width*.5,stick=width*.411
 const icon=f.id==='soccer'||f.id==='hoops'
 for(const s of [-1,1]){
   const x=stick*s
   a.box(x,mid*.5,0,.143,mid+.546,.149,C.wood)
   a.box(x,2.316,.041,.129,2.009,.161,C.spruce)
   b.beam([s*.146*width,2.034,.05],[x,1.234,.05],.129,.135,C.wood)
   const p=a.world(x,0)
   g.world.disc(...p,.081,y-.256,y+2.124,'soft')
   const top=mid+h*.5+.131
   a.post(x,top,0,1.245,.035,.028,C.night)
   const cloth=(j,k)=>[x+(j*.326+.032)*s,top+.396+.209*k+.011*j,.018*j]
   for(let j=0;j<3;j++){
     const colour=j===1?(icon?C.gold:C.cream):(icon?C.port:C.sea)
     b.q(cloth(j,0),cloth(j+1,0),cloth(j+1,2),cloth(j,2),colour,
       [-5-j,-6-j,-6-j,-5-j])
   }
 }
 a.box(0,mid,0,width+.143,h+.139,.197,C.night)
 for(const dy of [-1,1]){
   const top=mid+dy*(h*.5+.063)
   a.box(0,top,0,width+.38,.131,.348,dy>0?C.wood:C.sea)
   b.box(0,top,-.179,width+.351,.033,.016,C.gold)
 }
 b.plate(0,mid,.102,width*.61,h*.84,12,Math.PI)
 const canvas=document.createElement('canvas'),res=g.quality===0?.5:1
 canvas.width=768*res;canvas.height=240*res
 const pen=canvas.getContext('2d')
 pen.scale(res,res)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(width,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 const [x,z]=a.world(0,-.119)
 mesh.position.set(x,y+mid,z)
 mesh.rotation.y=Math.PI-f.yaw-turn
 mesh.name='Scoreboard · '+f.name
 g.scene.add(mesh)
 let key='',pennant
 return ()=>{
  const p=g.camera.position
  mesh.visible=(p.x-x)**2+(p.z-z)**2<([139,175,211][g.quality??1])**2
  const won=g.profile?.stamps?.['sport.won.'+f.id]
  if(won&&mesh.visible&&!pennant)pennant=champions(f,mesh,stick,h*.5+.797)
  if(pennant)pennant(won)
  if(!mesh.visible)return
  const q=g.sport?.match,match=q?.f===f&&q?.game
  const n=g.profile?.records?.['sport.'+f.id]||0
  const best=f.id==='tennis'?Math.min(5,Math.floor(n/2)):n
  const us=match?(match.tally?.[0]??match.points):best
  let goal=match?.tally?.[1]??({hoops:15,tennis:5,soccer:7,baseball:8}[f.id])
  let stage=match?.sequence||[]
  if(f.id==='football'&&match?.d){
    const {d}=match
    const phase=d.convert&&d.mode==='dead'?'six':d.convert?'convert':d.points===1?'single':
        d.cutKick?'goal':d.payout===6?'six':'live'
    goal=phase==='live'?Math.max(1,Math.ceil((d.sticks-d.line)/yd-.01)):
        d.cutKick&&phase!=='six'?Math.round((cross-d.at)/yd):d.total
    stage=[d.down,phase]
  }
  const code=(match?'now':'best')+us+'-'+goal+'-'+stage.join(',')
  if(code!==key){
    key=code
    press(pen,f,us,goal,stage,!!match)
    tex.needsUpdate=true
  }
 }
}
export function scoreboards(ctx,f){
 const show=[
    install(ctx,f.hoops,-5.63,17.97,Math.PI+.257,4.213),
    install(ctx,f.tennis,5.64,17.21,Math.PI-.264,3.92),
    install(ctx,f.soccer,-8.39,56.28,Math.PI+.323,5.205),
    install(ctx,f.football,-11.48,33.02,Math.PI-.211,12.56),
    install(ctx,f.baseball,0,59.857,Math.PI,10.041)
 ]
 return ()=>{for(const fn of show)fn()}
}
