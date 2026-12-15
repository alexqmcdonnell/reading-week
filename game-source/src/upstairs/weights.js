// Rebalance four cast bells. A column has exactly two interchangeable
// weights. The next commission is made by shuffling real pairs first,
// so even the harder requests always have at least one solution.
import {sceneKit,choice,labels,wire,disc,ink,gold,oat,brick,wood} from '../clubs/set.js'
import {picked} from '../clubs/chalk.js'
import {rng} from '../shore.js'
const {PI,sin,abs,max,min,exp,atan,floor}=Math
export function commission(no=0){
 const R=rng('Mint '+no)
 function mix(items){
   for(let j=items.length-1;j>0;j--){
     const k=floor(R()*(j+1))
     ;[items[k],items[j]]=[items[j],items[k]]
   }
   return items
 }
 const weights=[1,2,3,4,5,6,7,8]
 const proof=no?mix(weights.slice()):[7,8,5,6,2,1,4,3]
 const expected=proof.slice(0,4).map((v,i)=>v+proof[i+4])
 const cards=no?weights.slice():[7,8,5,6,4,3,2,1]
 const matched=i=>cards[i]+cards[i+4]===expected[i]
 const count=()=>[0,1,2,3].filter(matched).length
 if(no)for(let n=0;n<32;n++){
   mix(cards)
   if(!count())break
 }
 if(count()===4)[cards[0],cards[1]]=[cards[1],cards[0]]
 return {cards,expected,matched,count}
}
export function castBells({s,g,a,c,camera,finish,reward}){
 const k=sceneKit(g,s),{box,face,paint}=k
 a.work=k.group
 const no=Number(g.profile.notes.foundry)||0
 const {cards,expected,count,matched}=commission(no)
 const offset=.531,width=2.368,height=1.097
 const back=face(0,.381,offset,width,height,928,430)
 const planks=['#963e40','#c37934','#317f72','#325778']
 const touch=picked(c,back.obj)
 const goldRim=paint('#ffc444',true),light=paint('#f8f8d4',true),mint=paint('#6ce1a3',true)
 a.noMove=g.touch
 a.brief={title:'Bell weights',sub:no?'Match each pair to its bell':'Each pair makes nine'}
 box(0,.381,offset-.056,width+.077,height+.087,.087,wood)
 box(0,.377,offset-.033,width+.034,height+.033,.042,gold)
 // Warm gilded weights sit in pairs below four lacquered bells. The
 // indicator's pendulum points to the heavy side of each pair.
 const mesh=[],needles=[],badges=[]
 let cursor=0,held=-1,done=-1,delay=0,dir=0,t=0
 const undo=[]
 const left=i=>((i%4)-1.5)*.587
 const shelf=i=>i<4?.352:.029
 for(let i=0;i<4;i++){
   const x=left(i)
   const needle=box(x,.548,offset+.025,.108,.017,.019,light)
   const bead=k.round(x,.548,offset+.023,.014,.014,.022,goldRim)
   needles.push({needle,bead})
   badges.push(k.round(x,.54,offset+.028,.033,.033,.027,mint))
 }
 for(let i=0;i<8;i++){
   const x=left(i),y=shelf(i)
   const rim=box(x,y,offset+.057,.372,.239,.062,wood)
   const plate=face(x,y,offset+.094,.351,.216,190,118,false)
   const glyph=cards[i]
   // A small filled notch for every unit. The weight is still legible
   // to players who can't see the colour or hear a tuning chime.
   plate.draw((ctx,w,h)=>{
     ctx.fillStyle=oat;ctx.fillRect(0,0,w,h)
     labels(ctx,String(glyph),w*.56,h*.406,'76px Graduate',ink)
     for(let j=0;j<glyph;j++)disc(ctx,w*.5+(j-(glyph-1)*.5)*16,99,5,j%2?brick:wood)
     for(const u of [15,175])disc(ctx,u,14,5,wood)
   })
   mesh[glyph]={rim,plate:plate.obj,x,y,z:0}
 }
 function board(){
   back.draw((ctx,w,h)=>{
     ctx.fillStyle=ink;ctx.fillRect(0,0,w,h)
     for(let i=0;i<4;i++){
       const x=116+i*232
       ctx.fillStyle=planks[i]
       ctx.beginPath();ctx.moveTo(x-71,121)
       ctx.bezierCurveTo(x-36,90,x-67,19,x,19)
       ctx.bezierCurveTo(x+67,19,x+36,90,x+71,121)
       ctx.fill()
       wire(ctx,x-72,121,x+72,121,8,matched(i)?'#78eeae':gold)
       labels(ctx,String(expected[i]),x,74,'54px Graduate',oat)
       for(const y of [226,355]){
         ctx.fillStyle='#152322';ctx.fillRect(x-77,y-49,154,98)
       }
       if(i>0)wire(ctx,x-116,21,x-116,409,3,'#587461')
     }
   })
 }
 board()
 const ring=(i,amp=.81)=>{
   g.rooms.gallery.impulses[i%4]=g.time
   g.sound('tinBell',s.x,s.z,amp,{key:i%4,chorus:true})
 }
 function swap(i,j){
   const n=cards[i]
   cards[i]=cards[j];cards[j]=n
   board()
 }
 function choose(j=cursor){
   if(done>=0||j<0||j>7)return
   cursor=j
   if(held<0){held=j;g.sound('page');return}
   const i=held;held=-1
   if(j===i){g.sound('gear');return}
   swap(i,j);undo.push([i,j])
   if(matched(j%4)||matched(i%4))ring(matched(j%4)?j:i)
   else g.sound('gear')
   if(count()===4){
     done=t
     g.rooms.gallery.ring=g.time+.14
     g.profile.notes.foundry=no+1
     reward('music',52,0,'Four bells, one peal',null,8)
     a.brief=null
   }
 }
 function backOne(){
   if(done>=0)return
   if(held>=0){held=-1;g.sound('page');return}
   if(undo.length){swap(...undo.pop());g.sound('page');return}
   for(let i=0;i<4;i++)if(matched(i)){ring(i,.66);return}
   ring(cursor,.73)
 }
 let song=0
 function update(dt){
   t+=dt
   if(done>=0){
     if(t-done>1.578)finish(.602)
     if(song<4&&t-done>.147+song*.342)ring(song++,1.14)
   }else{
     const {x=0,z=0}=g.input,move=abs(x)>.5?(x>0?1:-1):abs(z)>.5?4:0
     delay-=dt
     if(move!==dir||!move)delay=0
     dir=move
     if(move&&delay<=0){
       cursor=move===4?(cursor+4)%8:(cursor+move+4)%4+(cursor<4?0:4)
       delay=.263;g.sound('select',s.x,s.z,.364)
     }
   }
   for(let i=0;i<8;i++){
     const q=mesh[cards[i]],lift=i===held,focus=cursor===i
     const gain=1-exp(-dt*17),z=lift?.187:focus?.073:0
     q.x+=(left(i)-q.x)*gain;q.y+=(shelf(i)+(lift?.036:0)-q.y)*gain;q.z+=(z-q.z)*gain
     q.rim.position.set(q.x,q.y,offset+.057+q.z)
     q.plate.position.set(q.x,q.y,offset+.094+q.z)
     q.rim.material=lift?mint:focus?goldRim:matched(i%4)?mint:k.paint(wood)
     if(i>=4)continue
     const {needle,bead}=needles[i]
     const ang=max(-1,min(1,(cards[i]+cards[i+4]-expected[i])*.22))
     needle.rotation.z+=(-ang-needle.rotation.z)*gain
     bead.position.x=left(i)+sin(ang)*.094
     badges[i].visible=matched(i)
   }
 }
 const mark=box(left(0),shelf(0),offset+.016,.451,.292,.018,goldRim)
 function angle(){
   mark.position.x=left(cursor)
   mark.position.y=shelf(cursor)
   mark.visible=done<0
   const d=2.84,H=max(2.24,2.468/max(.133,c.aspect*(c.aspect<1?.894:.615)))
   camera(k.spot(0,.706,offset+d),k.spot(0,.739,offset+.088),min(118,2*atan(H/(2*(d-.096)))*180/PI))
 }
 return {cards,expected,choose,backOne,camera:angle,update,
  touch(x,y,phase){
   if(phase!=='start')return
   const p=touch(x,y)
   if(p)choose(min(3,floor(p.x*4))+(p.y>.682?4:0))
  },
  controls:()=>[choice(held<0?'Lift':held===cursor?'Set down':'Swap','pick',choose),
    choice(held>=0?'Put back':undo.length?'Undo':'Listen',undo.length?'arrow':'bell',backOne)],
  dispose:k.dispose}
}
