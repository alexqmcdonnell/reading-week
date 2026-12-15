// A seven-by-seven motif is small enough to keep in a save. The friend
// gets a copy of this pattern, even after its maker tries another design.
import {signature,threads} from '../actors/embroidery.js'
import {group,model,drop,cs,clip,smooth,sin,cos,PI,mix} from '../fieldwork/art.js'
import {face,gap} from './motion.js'
const replies={
  nell:'I’ll wear it for every encore. Even the one the geese ask for.',
  amir:'This goes with my good guitar. They’re both hand made.',
  maddie:'That stitch looks good enough to eat. I promise I won’t.',
  ezra:'There’s my new portrait sorted. Mind if I wear this for the paper?',
  pete:'Oh, that’s warm. That’s another hour on the water easy.',
  aicha:'Mine to keep? No due date? What a concept!'
}
const gift=q=>'gift.scarf.'+q.id
function parcel(g,word){
  const root=group(g.scene)
  root.name='From my needles'
  model(root,m=>{
    for(let i=0;i<3;i++)m.block(.005*i,-.013*i,-.033*i,.272,.295,.034,threads[0],.011)
    for(let i=0;i<49;i++){
      const x=(i%7-3)*.033,y=(3-(i/7|0))*.033
      if(+word[i])m.oval(x,y,.021,.018,.018,.007,threads[+word[i]],6,4)
    }
    for(const side of [-1,1]){
      m.block(0,side*.128,.018,.232,.009,.009,threads[1],.003)
      m.block(0,side*.142,.019,.236,.009,.011,cs.red,.003)
    }
    for(let i=-4;i<=4;i++){
      m.rod([i*.027,-.147,0],[i*.027+.007,-.201,.011],.009,i%2?threads[1]:cs.red)
    }
  })
  return root
}
export function wool(ctx){
  const {g,p,deck,action,say,pose,motion}=ctx
  const notes=g.profile.notes??={}
  let packet=null
  for(const q of deck)q.n.stitch=signature(notes[gift(q)])
  function spring(a){
    if(a.n.stitch===a.word)return
    a.n.stitch=a.word
    pose(a.q,'cheese',2.85)
    say(a.q,replies[a.q.id],4.29,false)
    g.fx?.('stars',a.n.x,a.n.y+1.38,a.n.z)
    g.sound('chink',a.n.x,a.n.z,.42)
    if(!g.profile.stamps['social.wool'])g.award('social',39,0,'Hand me down','social.wool')
  }
  function stop(){
    if(!packet)return
    spring(packet);drop(packet.root);packet=null
  }
  function present(q,word){
    if(!q.active||q.phase!=='walk'||g.activity||packet||gap(p,q.n)>3.6||q.n.stitch===word)return
    const n=q.n
    notes[gift(q)]=word
    g.save?.()
    g.sound('page',p.x,p.z,.74)
    p.gesture='hands';p.gestureEnd=g.time+1.27
    pose(q,'hands',1.14)
    packet={q,n,word,root:parcel(g,word),at:g.time}
    q.recheck=-1
  }
  function actions(q){
    if(packet||!q.memory.last||p.mode!=='foot'||q.n.mode!=='foot')return
    const word=signature(notes.stitch)
    if(!word||q.n.stitch===word)return
    return [action('Give scarf','Could you knit a matching scarf for me?',()=>present(q,word),'heart')]
  }
  function actor(q,dt){
    if(!packet||packet.q!==q)return
    if(g.activity||p.mode!=='foot'||gap(p,q.n)>3.91){stop();return}
    motion.pause(q.n,dt,p)
    q.n.gesture='hands'
    return true
  }
  function update(){
    if(!packet)return
    const a=packet,n=a.n,root=a.root
    const t=clip((g.time-a.at)/1.26)
    const phi=face(p,n)
    const k=smooth(t),h=sin(t*PI),side=.412*h
    root.position.set(mix(p.x,n.x,k)+cos(phi)*side,mix(p.y,n.y,k)+1.026+.32*k+.716*h,
      mix(p.z,n.z,k)+sin(phi)*side)
    root.quaternion.copy(g.camera.quaternion)
    root.rotateY(.47-h*.47)
    root.rotateZ(.26-.391*k)
    root.scale.setScalar(.38+h*.947)
    if(t>=1)stop()
  }
  return {actions,actor,update,release(q){if(packet?.q===q)stop()}}
}
