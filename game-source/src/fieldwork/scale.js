// Borrow a brass balance from Tillman Science and weigh the whole island.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,plastic,paper,clip,mix,PI,sin,cos,exp,abs,max,min} from './art.js'
import {study,paint,script,circle} from './case.js'
function play(ctx,station){
  return study(ctx,station,{title:'Equal Measures',no:'MASS',tone:0x84233c,ink:0x713121,rim:C.bark,base:0xf3deac,
    verb:'Move weight',icon:'pick',hint:'Balance all six on the pans'},({root,brief,win,miss,sound})=>{
    const shade=0x833714
    const brass=0xd6852c
    model(root,m=>{
      m.block(0,-1.524,.137,1.575,.183,.083,shade,.061)
      m.rod([0,-1.36,.18],[0,1.33,.18],.157,brass,14,.074)
      m.oval(0,1.32,.23,.211,.211,.121,C.green)
      for(let i=-5;i<=5;i++){
        const a=i*.108
        m.rod([sin(a)*.681,1.32+.681*cos(a),.163],[sin(a)*.97,1.32+.97*cos(a),.163],.03,i?shade:C.red,6)
      }
    })
    const arm=group(root,0,1.34,.384)
    model(arm,m=>{
      m.block(0,0,0,5.49,.182,.151,C.green,.051)
      m.rod([0,-.03,0],[0,.826,0],.058,C.red,6,.019)
      m.oval(0,0,.091,.153,.149,.101,C.gold,9)
    })
    const pans=[-1,1].map(side=>{
      const deck=group(root)
      model(deck,m=>{
        m.block(0,-1.524,0,3.13,.112,.204,C.copper)
        for(const sign of [-1,1])m.rod([0,0,0],[1.487*sign,-1.51,0],.024,C.cedar)
        m.oval(0,0,0,.119,.119,.11,C.gold)
      })
      return deck
    })
    const mass=[6,2,3,8,1,4]
    const pieces=mass.map((weight,i)=>{
      const part=group(root)
      const tone=i%2?C.sea:0xa32928
      model(part,m=>{
        m.rod([0,-.383,0],[0,.198,0],.391,tone,12,.336,true)
        m.rod([0,.08,0],[0,.403,0],.171,brass,8,.157,true)
        m.rod([0,.383,0],[0,.465,0],.221,brass,9,.21,true)
      })
      circle(part,0,-.074,.397,.29,C.paper)
      paint(part,0,-.066,.51,.442,c=>script(c,weight,0,0,.384,C.ink),.423)
      part.position.set((i-2.5)*1.353,-2.44,.771)
      return {part,weight,zone:0}
    })
    const cursor=circle(root,0,0,1.29,.614,C.red,.535)
    let selected=0,tilt=0,angular=0,desired=0
    function count(){
      const load=[0,0,0]
      for(const piece of pieces)load[piece.zone]+=piece.weight
      desired=clip((load[1]-load[2])*.041,-.328,.328)
      brief.stat=load[1]+'   /   '+load[2]
      if(!load[0]&&load[1]===load[2])win('A fine balance',station.id,'wild',62,8)
    }
    count()
    return {pieces,get selected(){return selected},
      select(u,v){selected=(selected+(u||v)+pieces.length)%pieces.length;sound('page',.35)},
      use(){
        const q=pieces[selected]
        q.zone=(q.zone+1)%3
        sound('chink',.84);count()
      },
      animate(dt,t){
        angular+=((desired-tilt)*76-angular*8)*dt
        tilt+=angular*dt
        arm.rotation.z=tilt
        for(const [j,pan] of pans.entries()){
          const sign=2*j-1
          pan.position.set(2.621*cos(tilt)*sign,1.34+2.621*sin(tilt)*sign,.31)
        }
        for(const [i,q] of pieces.entries()){
          const deck=pans[q.zone-1]
          const others=pieces.filter(item=>item.zone===q.zone)
          const n=others.indexOf(q),row=n<3?0:1
          const left=Math.min(3,others.length-row*3)
          const x=deck?deck.position.x+(.817*(n%3-(left-1)/2)):(i-2.5)*1.353
          const y=deck?deck.position.y-1.101+.83*row:-2.44
          q.part.position.lerp(new T.Vector3(x,y,.722),1-exp(-14*dt))
        }
        const a=pieces[selected].part.position
        cursor.position.x=a.x;cursor.position.y=a.y;cursor.scale.setScalar(1+.047*sin(t*5.51))
      }
    }
  })
}
export function balance(ctx){
  ctx.page('till-experiment','Balance','Balanced all six brass masses at Tillman Science.','pick')
  return {inside(s){if(s.kind==='experiment')ctx.offerAt(s,ctx.act('Try the balance','pick',()=>play(ctx,s)))}}
}
