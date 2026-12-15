import {offset,clamp,mix} from '../../shore.js'
import {group,canvas,flag,model,drop,paper} from '../../fieldwork/art.js'
import {forest,tan,linen,cedar,arms} from '../../college/arms.js'
const {round,abs,PI,hypot,max,min,sin,cos}=Math
const tau=2*PI
const kitchens={
   maple:['syrup',-2.133,-.422,-.94],
   bush:['syrup',-4.056,-1.695,-1.03],
   mill:['cider',3.901,-1.515,-.962],
   market:['cider',-7.804,-4.716,-.829],
   spoon:['soup',1.336,-1.145,-1.004]
}
const stain={cider:'#ab3123',soup:'#177350',syrup:'#b65813'}

// Fire a bounded, room-specific impression of the real line through
// the obstacles, including each strike and hop. Preserve the old piece
// until its successor lands. A cancelled round leaves nothing half fired.
export function glazing(g,id,name,b){
 if(!kitchens[id]||!g.profile?.notes)return
 const {notes}=g.profile
 let trace=[],gap=.042,x,z
 function mark(note=0){
   const p=b.piece
   if(!note&&trace.length&&hypot(p.x-x,p.z-z)<gap)return
   if(trace.length>=116){
     trace=trace.filter((v,i)=>!(i%2)||v>65535)
     gap*=1.74
   }
   x=p.x;z=p.z
   const u=round(clamp(128+132*x,0,255)),v=round(clamp(128+131*z,0,255))
   trace.push(u+(v<<8)+(note<<16))
 }
 mark()
 function burn(){
   mark(5)
   if(!notes.glaze||typeof notes.glaze!=='object'||Array.isArray(notes.glaze))notes.glaze={}
   notes.glaze[id]={trace,who:String(name||'Chef').slice(0,19)}
 }
 return {mark,burn}
}

function read(record){
 if(!record||typeof record.who!=='string')return
 const a=record.trace
 if(!Array.isArray(a)||a.length<4||a.length>116||a.some(n=>!Number.isInteger(n)||n<0||n>393215))return
 let last=null,length=0
 const path=a.map(n=>{
   const x=(n&255)-128,z=(n>>8&255)-128
   if(last)length+=max(1,hypot(x-last.x,z-last.z))
   return last={x,z,note:n>>16,length}
 })
 return {path,length,who:record.who.slice(0,19),extra:path.some(p=>p.note===4)}
}

export function painting(c,route,k,complete){
 const {who,path,extra}=route
 const pigment=stain[k]
 const disc=(x,z,r,ink)=>{
   c.fillStyle=ink;c.beginPath();c.arc(x,z,r,0,tau);c.fill()
 }
 const stripe=(x,z,r,w,ink)=>{
   c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.arc(x,z,r,0,tau);c.stroke()
 }
 c.save()
 c.translate(320,320)
 disc(0,0,319,cedar);disc(0,0,311,forest)
 stripe(0,0,294,6,tan)
 disc(0,0,251,tan);disc(0,0,245,linen)
 stripe(0,0,227,3,pigment)
 // Moss, apple blossom and the woven border of a birch basket.
 for(let i=0;i<42;i++){
   c.save();c.rotate(i*tau/42)
   const glaze=complete?'#ffcc5a':tan
   if(i%3){
     for(const s of [-1,1]){
       c.beginPath();c.fillStyle=s<0?linen:glaze
       c.ellipse(3*s,-281+16*(s>0),12.5,5,-s*.37,0,tau);c.fill()
     }
   }else{
     for(let j=0;j<5;j++)disc(9*sin(tau*j/5),-273+9*cos(tau*j/5),6,linen)
     disc(0,-273,6,pigment)
   }
   c.restore()
 }
 arms(c,0,-168,100,'kitchen')
 c.fillStyle=pigment
 c.textAlign='center';c.textBaseline='middle'
 c.font='italic bold 51px Georgia,serif'
 c.fillText('You & '+who,0,157,292)
 for(const q of [-1,1]){
   disc(q*88,-162,5,pigment)
   c.fillRect(q*83-(q<0?0:31),-164,31,4)
   disc(q*18,194,3,pigment)
 }
 disc(0,194,extra?9:5,extra?'#e8ac47':pigment)
 c.scale(1.428,1.428)
 c.lineJoin='round';c.lineCap='round';c.beginPath()
 for(const p of path)c.lineTo(p.x,p.z)
 c.strokeStyle=forest;c.lineWidth=5.2;c.stroke()
 c.strokeStyle=tan;c.lineWidth=2;c.setLineDash([3,6]);c.stroke()
 for(const p of path)if(p.note>0){
   disc(p.x,p.z,8,cedar)
   disc(p.x,p.z,6,p.note===4?'#f5b426':pigment)
   disc(p.x-1,p.z-1,2,linen)
 }
 c.restore()
}

function stand(g,b,id,record,complete){
 const [k,u,v,side]=kitchens[id],bar=k==='soup'
 const a=bar?-PI/2:0
 const [x,z]=offset(b,u+cos(a)*side+sin(a)*.273,v-sin(a)*side+cos(a)*.273)
 const root=group(g.scene,x,b.y+(bar?1.02:1.009),z)
 root.name='Kitchen clock • '+id
 root.rotation.y=b.rot+a
 const surface=group(root,0,.34,.017)
 surface.rotation.x=-.24
 const wood=0x693821,brass=0xe4ae4d
 model(root,m=>{
   m.block(0,.014,0,.478,.032,.215,wood,.011)
   for(const s of [-1,1]){
     m.rod([s*.173,.024,-.063],[s*.139,.331,-.089],.011,brass,8)
     m.rod([s*.183,.01,.052],[s*.158,.137,.125],.013,wood,8)
     m.oval(s*.158,.128,.13,.018,.022,.018,brass)
   }
 },paper(0xffffff,{vertexColors:true}))
 model(surface,m=>{
    m.rod([0,0,-.041],[0,0,-.001],.227,0xe7ca94,38,.281,true)
    m.rod([0,0,-.017],[0,0,0],.286,brass,46,.287,true)
 },paper(0xffffff,{vertexColors:true}))
 const texture=canvas(640,640,c=>painting(c,record,k,complete))
 const porcelain=flag(surface,.563,.563,texture,0,0,.0018)
 porcelain.material.transparent=false;porcelain.material.alphaTest=.5
 const marker=model(surface,m=>{
    m.oval(0,0,0,.021,.021,.017,0xb77023,10)
    m.oval(0,.001,.011,.017,.017,.011,0xffcc36,9)
    m.oval(-.004,.007,.021,.005,.005,.005,0xfff9c1,7)
 },paper(0xffffff,{vertexColors:true}))
 const {path,length}=record
 let started=-20,last=0,beat=false
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 function update(near){
   const t=g.time
   if(near&&g.bellTap&&t-g.bellTap.time<.138&&t-started>3.91){
     started=t+.142;last=0;beat=true
   }
   const u=(t-started)/3.296
   const play=beat&&u<=1
   // On the frame that crosses the end the ticker still owes the last note.
   const f=beat?clamp(u):reduced?1:min(1,(t%10)*.142)
   const dist=f*length
   let i=1
   while(i<path.length-1&&path[i].length<dist)i++
   const p=path[i-1],q=path[i],w=clamp((dist-p.length)/(q.length-p.length))
   const s=1.428*.563/640
   marker.position.set(mix(p.x,q.x,w)*s,-mix(p.z,q.z,w)*s,.014)
   marker.scale.setScalar(play?1.22+.19*sin(u*PI*14):1)
   if(beat){
     if(!near){beat=false;return}
     while(last+1<path.length&&path[last+1].length<=dist){
       const note=path[++last].note
       if(note>0&&note<=4)g.sound('tinBell',x,z,.618,{key:note-1})
     }
     if(u>=1)beat=false
   }
 }
 return {root,update}
}
export function honours(g){
 if(!g.scene||!globalThis.document?.createElement)return
 const stalls=[]
 for(const id of Object.keys(kitchens)){
   const b=g.world.byId?.get(id)
   if(b)stalls.push({id,b,model:null})
 }
 function update(dt,active){
   const {profile:pr,camera:c,player:p}=g
   const all=pr.notes?.glaze

   const complete=!!(pr.stamps?.['pantry.cider']&&pr.stamps?.['pantry.syrup']&&pr.stamps?.['pantry.soup'])
   for(const q of stalls){
     const {id,b}=q
     if(!all?.[id]){
       if(q.model)drop(q.model.root)
       q.model=q.last=null;continue
     }
     const near=(b.x-c.position.x)**2+(b.z-c.position.z)**2<25*25&&active?.building!==id
     if(near&&(all[id]!==q.last||complete!==q.complete)){
       if(q.model)drop(q.model.root)
       const record=read(all[id])
       q.model=record?stand(g,b,id,record,complete):null
       q.last=all[id];q.complete=complete
     }
     if(!q.model)continue
     q.model.root.visible=near
     if(!near)continue
     const spot=q.model.root.position
     q.model.update(!g.activity&&!g.menu&&hypot(spot.x-p.x,spot.z-p.z)<3.8&&abs(p.y-b.y)<1.16&&g.world.indoor(p.x,p.z)?.id===id)
   }
 }
 return {update}
}
