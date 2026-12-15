// The suspended order has a physical home. An ivory card is slipped
// under the brass clip. After pickup the same clip holds a thank-you.
import {group,model,canvas,flag,cs,drop,sin,cos,min,max} from '../fieldwork/art.js'
import {relative,gap} from '../friends/motion.js'
function ticket(shop,g){
 const s=shop.station,drink=s.kind==='coffee',shift=drink?-.349:-.056
 const place=relative(s.target,s.yaw,shift,drink?.526:.612)
 const height=s.y+(drink?1.018:1.452)
 const root=group(g.scene,place.x,height,place.z)
 root.rotation.y=-s.yaw
 model(root,m=>{
   m.block(0,.014,-.076,.189,.034,.172,cs.bark)
   m.block(0,.027,-.076,.121,.023,.107,cs.brass)
   m.rod([0,.024,-.076],[0,.312,-.061],.012,cs.copper)
   m.rod([0,.311,-.061],[0,.315,.009],.013,cs.brass)
   m.block(0,.315,.012,.091,.053,.026,cs.brass)
   m.oval(0,.335,.017,.018,.022,.009,cs.copper)
   m.block(0,.197,-.021,.468,.257,.013,cs.cedar)
   m.block(0,.201,-.012,.478,.234,.008,cs.paper)
 })
 const page=group(root,0,.181,-.003)
 const art=flag(page,.48,.27,null,0,.016,.002)
 const {x,z}=place
 return {root,page,art,key:'',start:0,x,z,y:height+.19}
}
function print(c,w,h,buyer,word,donor,claimed,q){
 c.fillStyle='#fff0c8';c.fillRect(0,0,w,h)
 c.fillStyle='#d4ab73';c.fillRect(0,h-18,w,18)
 for(let i=0;i<5;i++){
   c.fillStyle='#d2d4b8'
   c.fillRect(10,56+28*i,w-16,1)
 }
 c.save()
 c.fillStyle='#18664f'
 c.font='bold 23px sans-serif'
 c.textAlign='left';c.fillText('Nº '+(q%79+10),18,34)
 c.textAlign='right';c.fillText(word.toUpperCase(),w-16,34,w*.33)
 c.fillStyle='#182d49'
 c.translate(142,117);c.rotate(-.084)
 c.textAlign='center'
 c.font='italic bold 69px Georgia, serif'
 c.fillText(buyer,0,0,w*.604)
 c.restore()
 c.fillStyle='#123d36';c.textAlign='left'
 c.font='italic 33px Georgia, serif'
 c.fillText(donor,20,174,w*.651)
 c.save()
 c.translate(w-76,h*.546);c.rotate(.237)
 c.fillStyle=c.strokeStyle=claimed?'#136540':'#b52236'
 c.beginPath();c.arc(0,0,47,0,Math.PI*2);c.lineWidth=5;c.stroke()
 c.beginPath();c.arc(0,0,41,0,Math.PI*2);c.lineWidth=2;c.stroke()
 if(claimed){
   c.lineWidth=11;c.lineCap='round'
   c.beginPath();c.moveTo(-22,0);c.lineTo(-4,18);c.lineTo(19,-23);c.stroke()
 }else{
   c.beginPath();c.moveTo(0,27)
   c.bezierCurveTo(-52,-12,-16,-40,0,-19)
   c.bezierCurveTo(14,-39,51,-13,0,27)
   c.fill()
 }
 c.restore()
}
export function ledger(g,desks,orders,person,stock){
 const p=g.player,w=g.world
 const physical=new Map()
 const short=id=>person(id)?.name?.split(' ')[0]||'someone'
 function update(){
   for(const [id,shop] of desks){
     let paper=physical.get(id)
     const order=orders[id],card=order?.forward||order
     if(!card)continue
     if(g.day>card.day&&card.filled&&(!card.from||card.claimed)){
       if(paper){drop(paper.root);physical.delete(id)}
       continue
     }
     if(g.activity?.id==='kitchen'||gap(p,shop.station)>16){
       if(paper)paper.root.visible=false
       continue
     }
     if(!paper){paper=ticket(shop,g);physical.set(id,paper)}
     paper.root.visible=true
     const key=card.buyer+' '+card.filled+' '+card.claimed
     if(key!==paper.key){
       paper.start=g.time;paper.key=key
       const name=card.from&&card.filled&&!card.claimed?'For you':short(card.buyer)
       const donor=card.from&&card.filled?'From '+short(card.buyer):card.from?'From '+short(card.from):card.filled?'Thank you!':'From a friend'
       const claimed=card.from?card.claimed:card.filled
       const seed=person(card.buyer)?.index||37
       const map=canvas(384,216,(c,w,h)=>print(c,w,h,name,stock[id][1],donor,claimed,seed))
       paper.art.material.map?.dispose()
       paper.art.material.map=map
       paper.art.material.needsUpdate=true
     }
     const t=min(1,max(0,(g.time-paper.start)*1.92))
     const sway=sin(t*Math.PI)
     paper.page.rotation.z=.038+sway*.127*cos(9*t)
     paper.page.position.y=.181+.022*sway
   }
 }
 function offer(){
   if(g.activity||p.mode!=='foot'||!p.grounded||p.gliding||p.airborneRoof||g.loonlight?.riding||!g.pantry)return
   for(const [id,paper] of physical){
      if(!paper.root.visible)continue
      const f=orders[id]?.forward
      if(!f?.filled||f.claimed||gap(p,paper)>2.48||w.indoor(p.x,p.z)!==desks.get(id).b)continue
      const s=desks.get(id).station
      if((p.x-paper.x)*sin(s.yaw)-(p.z-paper.z)*cos(s.yaw)>.09)continue
      if(gap(p,s)>1&&w.boom(p.x,p.y+1.31,p.z,s.x,s.y+1.31,s.z,.06)<gap(p,s)-.12)continue
      const n=person(f.buyer)
      const {x,y,z}=paper
      g.offer({id:'thank-'+id,x,y,z,r:2.48,through:true,priority:21.1,
        label:short(f.buyer)+'’s treat',icon:f.key==='coffee'||f.key==='birch'?'cup':'food',
        run(){
          if(f.claimed||gap(p,paper)>2.72||!g.pantry.add(f.key,1))return
          f.claimed=true
          g.fx?.('stars',x,y,z)
          if(n&&n.visible&&gap(n,p)<6)g.life.say(n,'Good things come around, eh?',3.35,true)
          if(!g.profile.stamps['kindness.chain'])g.award('social',38,0,'What goes around','kindness.chain')
          g.save?.()
        }})
   }
 }
 return {update,offer,physical}
}
