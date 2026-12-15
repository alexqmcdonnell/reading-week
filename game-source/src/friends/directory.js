// The well-used address file tucked under every campus exchange.
// Portraits are photographs of the same live rigs used on the walk.
import * as T from '../vendor/three.module.js'
import {createPortrait} from '../actors/portrait-ui.js'
import {clip,sin,abs,max,min,PI} from './motion.js'
const pine='#103f3d',card='#fff1cf',berry='#902f36'
function page(w,h){
  if(typeof document==='undefined'||!document.createElement)return
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas
}
function badge(c,x,y,r,colour){
  c.fillStyle=colour
  c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function label(c,s,x,y,font,colour,maxw,align='left'){
  c.font=font;c.fillStyle=colour;c.textAlign=align
  c.fillText(s,x,y,maxw)
}
function wrap(c,text,x,y,w,step){
  let line=''
  for(const word of text.split(' ')){
    if(line&&c.measureText(line+' '+word).width>w){
      c.fillText(line,x,y,w)
      line='';y+=step
    }
    line+=(line?' ':'')+word
  }
  if(line)c.fillText(line,x,y,w)
}
function print(c,w,h,photo,person,deck,index,known,portrait,touch,controller){
  const s=person.info,m=person.memory
  const name=person.n.name
  c.clearRect(0,0,w,h)
  const colour=s.colour
  const pw=portrait?263:306,px=72,py=125
  const under=py+pw+104
  const ch=h-60
  c.save()
  c.translate(11,10)
  c.fillStyle='rgba(30,19,25,.31)'
  c.fillRect(11,13,w-25,ch-4)
  c.fillStyle=card;c.fillRect(0,0,w-29,ch)
  c.strokeStyle='#d6b778';c.lineWidth=3;c.strokeRect(11,11,w-51,ch-22)
  c.fillStyle=colour;c.fillRect(8,8,w-45,70)
  label(c,'BELLWETHER    •    FREE LINE',43,58,'bold 43px Graduate,serif',card,w*.591)
  label(c,'EXT.  1'+(882+index*17),w-69,55,'bold 34px Barlow,sans-serif',card,w*.194,'right')
  // Binding holes.
  for(const y of [145,ch-80]){
    badge(c,28,y,10,'#cda967');badge(c,28,y+2,8,'#422e33')
  }
  // A taped-in portrait from orientation day.
  c.save()
  c.translate(px+pw*.47,py+pw*.49);c.rotate(-.05)
  c.translate(-pw*.47,-pw*.49)
  c.fillStyle='#ddcba8';c.fillRect(-7,-5,pw+32,pw+66)
  c.fillStyle='#fffdfa';c.fillRect(-13,-14,pw+26,pw+65)
  c.fillStyle=colour;c.fillRect(0,0,pw,pw)
  c.save();c.beginPath();c.rect(0,0,pw,pw);c.clip()
  badge(c,pw*.5,pw*.65,pw*.461,'#fdbd3c')
  if(photo)c.drawImage(photo,0,0,pw,pw)
  else label(c,name[0],pw*.5,pw*.77,'bold 176px serif',colour,pw*.64,'center')
  c.restore()
  label(c,known?'MET   •   DAY '+(m.met||1):'CLASS PHOTO',pw*.5,pw+36,'bold 31px Graduate,serif',berry,pw*.92,'center')
  c.save();c.translate(pw*.54,-7);c.rotate(.048)
  c.fillStyle='rgba(242,211,148,.67)';c.fillRect(-69,-22,138,41);c.restore()
  c.restore()
  const x=px+pw+51,wide=w-x-77
  label(c,name,x,183,'bold 67px Alfa,Georgia,serif',pine,wide)
  label(c,s.craft,x,242,'bold 43px Barlow,sans-serif',colour,wide)
  label(c,person.place||s.place,x,300,'italic 45px Barlow,Georgia,serif',pine,wide)
  const detail=m.last&&s.memories[m.last]
  const heading=detail?.[0]||'On the record'
  const text=detail?.[1]||s.note
  const left=portrait?62:x,y=portrait?under:365,right=w-left-70
  c.strokeStyle='#d6ba8a';c.lineWidth=2
  for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(left,y+64+i*46);c.lineTo(w-65,y+64+i*46);c.stroke()
  }
  label(c,heading.toUpperCase(),left,y,'bold 31px Graduate,serif',colour,right)
  c.textAlign='left';c.font='italic 39px Barlow,Georgia,serif';c.fillStyle=pine
  wrap(c,text,left,y+53,right,46)
  label(c,touch||controller?'‹    Stick to browse    ›':'‹    A   /   D    ›',portrait?w*.5:px+pw*.5,ch-34,
    'bold 34px Barlow,sans-serif',pine,portrait?w*.76:pw,'center')
  // Six exposed paper tabs, each identified by a colour and initial.
  const tab=(w-92)/deck.length
  for(const [i,row] of deck.entries()){
    const x=tab*i+29,y=ch+(index===i?-4:1)
    c.fillStyle=row.info.colour;c.fillRect(x,y,tab-10,index===i?45:33)
    if(i===index)badge(c,x+20,y+21,7,'#ffeeae')
    label(c,row.n.name.split(' ')[0],x+tab*.51,y+(index===i?32:25),'bold 27px Barlow,sans-serif','#fff3d6',tab-33,'center')
  }
  c.restore()
}
export function directory(g,deck,known,select,labelFor){
  const {player:p}=g
  const portraits=new Map()
  let choice=0,instant=null
  function photo(seed){
    const stitch=deck.find(q=>q.n.seed===seed)?.n.stitch
    const old=portraits.get(seed)
    if(old&&old.stitch===stitch)return old.canvas
    if(!g.renderer?.getRenderTarget)return
    const canvas=page(257,257)
    const studio=createPortrait(g.renderer,seed)
    try{
      if(studio.draw(canvas,{stitch},'face')){
        portraits.set(seed,{stitch,canvas});return canvas
      }
    }finally{studio.dispose()}
  }
  function dial(s){
    if(!deck.length||g.activity||g.lockCamera)return
    const due=deck.findIndex(q=>q.n.outing?.active)
    if(due>=0)choice=due
    if(!known(deck[choice]))choice=max(0,deck.findIndex(known))
    const canvas=page(994,614),c=canvas?.getContext?.('2d')
    const map=canvas&&new T.CanvasTexture(canvas)
    if(map){
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
    }
    const mesh=map&&new T.Mesh(new T.PlaneGeometry(1,1),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false}))
    let locked=true,portrait,changed=g.time,age=0,dir=0,next=g.time+.23
    const brief={title:'',stat:'',sub:''}
    function redraw(){
      portrait=g.camera.aspect<1.12
      const row=deck[choice]
      if(!canvas||!c){brief.title=row.n.name;brief.stat=row.info.place;return}
      const w=portrait?790:1024,h=portrait?826:652
      canvas.width=w;canvas.height=h
      print(c,w,h,photo(row.n.seed),row,deck,choice,known(row),portrait,g.touch,g.pad)
      map.needsUpdate=true
    }
    function stop(){
      if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();map.dispose()}
      p.gesture='';p.gestureEnd=0
      instant=null
    }
    function call(){
      const q=deck[choice]
      g.finish()
      g.sound('ring',s.x,s.z,.8)
      select(q,s)
    }
    function before(dt){
      age+=dt
      const {x=0,z=0}=g.input
      const axis=abs(x)>=abs(z)?x:-z
      const on=abs(axis)>.47
      if(!on){locked=false;next=g.time}
      if(on&&(!locked||next<g.time)){
        dir=axis>0?1:-1
        next=g.time+(locked?.47:.731);locked=true
        choice=(choice+dir+deck.length)%deck.length
        redraw();changed=g.time
        g.sound('page',s.x,s.z,.72)
      }
    }
    function update(){
      const cam=g.camera
      if(!mesh)return
      if((cam.aspect<1.12)!==portrait)redraw()
      const pulse=clip(age/.241),flip=sin(PI*clip((g.time-changed)/.28))
      const d=.68,frame=2*d*Math.tan(cam.fov*PI/360)
      const ratio=canvas.width/canvas.height
      const body=min(cam.aspect*.863/ratio,portrait?.47:.585)
      const zoom=1-.33*(1-pulse)**2
      const h=body*frame*zoom
      mesh.scale.set(h*ratio,h,1)
      mesh.position.set(-dir*.144*h*flip,(portrait?.039:.024)*frame-.59*(1-pulse)**2*h,-d)
      mesh.position.applyQuaternion(cam.quaternion).add(cam.position)
      mesh.quaternion.copy(cam.quaternion);mesh.rotateZ(.014-dir*.03*flip);mesh.rotateY(.28*dir*flip)
      mesh.visible=true
    }
    function offer(){
      const row=deck[choice]
      g.offer({id:'friends-line',priority:99,label:labelFor(row),icon:known(row)?'call':'map',run:call,
        secondary:row.mail&&g.friends?.letter?{label:'Open letter',icon:'letter',run:()=>{g.finish();g.friends.letter(row.id)}}:
          {label:'Hang up',icon:'stop',run:()=>g.cancel()}})
    }
    if(!g.begin({id:'free-line',stop,freeze:true,noJump:true,exclusive:true,brief})){stop();return}
    if(mesh){mesh.visible=false;mesh.renderOrder=3317;mesh.frustumCulled=false;g.scene.add(mesh)}
    p.gesture='phone';p.gestureEnd=0
    p.speed=p.vx=p.vz=p.lean=0
    redraw()
    instant={before,update,offer,call,get choice(){return choice}}
    return instant
  }
  return {dial,photo,get active(){return instant}}
}
