// A phone number on a visiting card is an object, just like a book on loan.
// A brief rise toward the player and into the bag teaches the exchange.
import * as T from '../vendor/three.module.js'
import {paper,canvas,group,drop,put} from '../fieldwork/art.js'
import {relative,face,gap,wrap,clip,cos,sin,PI,max,min,abs} from './motion.js'
const calls={
  pete:'Ever seen a brook trout that lives in a lake?',
  nell:'I take requests! I can even come along.',
  amir:'Got a spare afternoon? I need a roadie.',
  maddie:'Hungry? I can get us out of here for a picnic.',
  ezra:'You’re just the face I need for the paper!',
  aicha:'Want a riding partner, bud?'
}
function cutCard(ctx,q,photo){
  const {deck,g}=ctx,n=q.n,colour=q.info.colour
  const front=canvas(338,492,c=>{
    c.fillStyle='#fff2cd';c.fillRect(0,0,338,492)
    c.fillStyle=colour;c.fillRect(16,16,306,314)
    c.fillStyle='#ffb926';c.beginPath();c.arc(169,164,119,0,2*PI);c.fill()
    if(photo)c.drawImage(photo,18,24,302,306)
    c.fillStyle=colour;c.textAlign='center'
    c.font='bold 77px Alfa,Georgia,serif';c.fillText(ctx.first(q),169,403,286)
    c.font='bold 37px Graduate,serif';c.fillText('EXT.  1'+(882+deck.indexOf(q)*17),169,461,267)
  })
  if(!front)return
  const o=put(g.scene,new T.PlaneGeometry(.32,.47),paper(0xffffff,{map:front,toneMapped:false}))
  o.name='An invitation from '+n.name
  return o
}
function dropPoint(n,h,k){
  const {x,z}=relative(n,n.yaw,.19,k)
  return {x,z,y:n.y+h}
}
export function exchange(ctx,phone){
  const {g,p,deck,motion,known}=ctx
  const flying=[]
  let wait=9.5
  function handoff(q,giver=q.n){
    const {n}=q
    const portrait=phone.photo(n.seed)
    const card=cutCard(ctx,q,portrait)
    if(card){
      card.visible=false
      flying.push({card,q,giver,at:g.time})
    }
    wait=g.time+5.27
    g.sound('page',giver.x,giver.z,.71)
  }
  function toss(entry){
    const {card,q,at}=entry,t=clip((g.time-at)/1.73)
    const n=entry.giver||q.n
    const d=gap(n,p)
    if(t>=1||d>8||g.view.close){
      drop(card);return false
    }
    card.visible=true
    const from=dropPoint(n,1.17,.16),to=dropPoint(p,1.21,-.18)
    const u=clip(t/.39),v=clip((t-.64)/.36)
    const f=.64*u*(2-u)+.36*v*v,h=sin(PI*t)
    const hand=h*.624
    card.position.set(from.x+(to.x-from.x)*f+cos(g.view.yaw)*hand,
      from.y+(to.y-from.y)*f+.821*h,from.z+(to.z-from.z)*f+sin(g.view.yaw)*hand)
    card.quaternion.copy(g.camera.quaternion)
    card.rotateY(-.5*(1-h));card.rotateZ(.12-.25*t+.67*(1-h))
    card.scale.setScalar((.32+.95*h)*(1-v*v))
    if(v>.29&&!entry.filed){
      entry.filed=true;g.sound('stamp',p.x,p.z,.37)
    }
    return true
  }
  function update(){
    for(let i=flying.length-1;i>=0;i--)if(!toss(flying[i]))flying.splice(i,1)
    if(g.time<wait||g.activity||g.lockPlayer||p.speed>5.73||g.view.close||g.life.bubbles.some(b=>b.until>g.time))return
    let chosen,best=0
    for(const q of deck){
      const n=q.n
      if(known(q)||q.phase!=='home'||!n.visible||n.speed>1.5||n.chatUntil>g.time||
        abs(n.y-p.y)>1.48||q.attention>g.time||n.club&&g.life.ride.joined)continue
      const d=gap(n,p)
      if(d>6.38||d<.64)continue
      const facing=cos(face(p,n)-g.view.yaw)
      const score=facing*3.25-d*.194
      if(facing<.54||score<best||!motion.line(p,n,.073))continue
      chosen=q;best=score
    }
    if(!chosen)return
    const {n}=chosen
    chosen.attention=g.time+145
    wait=g.time+16.83
    g.life.say(n,calls[chosen.id],3.72)
    n.response='wave';n.gestureUntil=g.time+1.42;n.interestUntil=g.time+4
    if(!n.show?.playing)g.sound('hello',n.x,n.z,.49)
  }
  return {update,handoff}
}
