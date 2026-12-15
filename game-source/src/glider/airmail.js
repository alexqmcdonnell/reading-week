// Bellwether rooftop post. Every sender is someone else's addressee.
// The letters are little eavesdropped campus moments, in any order.
import * as T from '../vendor/three.module.js'
import {Yard,Boards,colours as C,painted,paperCanvas,sin,cos,TAU,PI,hypot,atan2,min,max,mix,smooth,rng} from '../lake/kit.js'
import {loon} from '../insignia.js'

// Flat landing patches surveyed on the existing roof meshes, local X/Z.
// The small pads are just over five metres wide. No extra collision walls.
const stops=[
 ['union',.9,1.5,5,'UNI','#1d5b4d','Students’ Union','Your request for dead air was approved. We’ve booked you the quiet room.'],
 ['fm',2.55,1.4,5,'FMV','#922936','Radio Loon','Your mic was still on. Loved your review of the arena gravy.'],
 ['press',.95,1.4,5,'PBX','#294766','The Press Box','Lost scarf, seats E7 and E8. Who knits a two-seater?'],
 ['harvey',1.5,0,6,'HVY','#67445d','Harvey House','Found your left mitten. The right one’s gone on exchange.'],
 ['lark',1.35,0,6,'LRK','#ab4024','Lark Hall','Could you turn your alarm down? It’s waking the actual larks.'],
 ['gannet',0,0,6,'GNL','#914325','Gannet Lodge','Two fresh sheets on the line. Please warn incoming flights.'],
 ['common',0,0,6,'PNE','#205266','Pine Common','Gran sent six butter tarts. How do we divide them by seven?'],
 ['till',0,0,6,'TIL','#215f56','Tillman Science','Solved the butter tart problem. We need a seventh tart.'],
 ['geology',1.4,0,6,'GNX','#503c72','Gneiss Hall','Could we borrow a fern? Our last one turned out to be a fossil.'],
 ['botany',0,-5,3,'HER','#406520','Herbarium','There’s a trout in our lily pond. Is yours called Earl?'],
 ['aquatic',0,-5.5,3,'FIN','#135680','Fisheries Lab','Please take Earl off the voters’ list. He lives off campus.']
]
function addresses(w){
 const list=[]
 for(const [id,u,v,r,mark,ink,sender,line] of stops){
    const b=w.byId?.get(id)
    if(!b?.terrace||!Number.isFinite(b.eaveY))continue
    const [x,z]=w.offset(b,u,v)
    const y=b.eaveY+.1675
    list.push({id,x,y,z,mark,name:b.name+' · Airmail',stamp:'glider:airmail:'+id,sender,ink,line,
       radius:min(3.45,r*.855),serial:list.length})
 }
 for(let j=0;j<list.length;j++)list[j].to=list[(j+1)%list.length].sender
 return list
}
function* cloth(list){
 const tile=288
 const map=painted(tile*4,tile*3)
 if(map){
   const ctx=map.image.getContext('2d')
   const rng1=rng('Tailwinds')
   const cream='#ffeed0',sun='#ffba2d',red='#ad2821',teal='#0e393c'
   const grain=paperCanvas(tile,tile)
   if(grain)for(let i=0;i<1030;i++){
      grain.fillStyle=i%3?'#ffebb026':'#27091c1b'
      const r=138*rng1(),t=TAU*rng1()
      grain.fillRect(tile/2+r*cos(t),tile/2+r*sin(t),3,1.25)
      if(i===514)yield
   }
   yield
   for(const a of list){
      ctx.save();ctx.translate(tile*(.5+(a.serial%4)),tile*(.5+(a.serial>>2)))
      function circle(x,y,r,c){
         ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
      }
      function label(y,text,size,colour,font='Graduate, serif'){
         ctx.font='bold '+size+'px '+font;ctx.fillStyle=colour;ctx.textAlign='center';ctx.fillText(text,0,y,159)
      }
      circle(0,0,141,teal)
      for(let j=0;j<72;j++){
         ctx.rotate(TAU/72)
         ctx.fillStyle=j%2?cream:j%4?teal:red
         ctx.beginPath();ctx.moveTo(-6,-141);ctx.lineTo(6.4,-141);ctx.lineTo(15,-120);ctx.lineTo(2,-120);ctx.fill()
      }
      circle(0,0,126,cream)
      circle(0,0,118,a.ink)
      for(const x of [-1,1]){
        ctx.save()
        ctx.scale(x,1)
        for(let j=0;j<3;j++){
           ctx.fillStyle=cream
           ctx.fillRect(65,j*11-22,43-j*8,5)
        }
        ctx.restore()
      }
      // The outline reads as a letter from any approach.
      ctx.fillStyle=sun;ctx.fillRect(-58,-41,116,76)
      ctx.fillStyle=cream;ctx.fillRect(-57,-41,114,65)
      ctx.strokeStyle=teal;ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath()
      ctx.moveTo(-60,-41);ctx.lineTo(0,9);ctx.lineTo(60,-41)
      ctx.moveTo(-59,27);ctx.lineTo(-19,-6);ctx.moveTo(60,27);ctx.lineTo(19,-6);ctx.stroke()
      circle(0,-3,13,red);circle(-2,-6,6,sun)
      label(82,a.mark,43,cream)
      label(-63,'AIR MAIL',26,cream,'sans-serif')
      ctx.rotate(a.serial*2.4)
      if(grain)ctx.drawImage(grain.canvas,-tile/2,-tile/2)
      ctx.restore()
      yield
   }
 }
 return new T.MeshLambertMaterial({map,alphaTest:.45,emissiveMap:map,emissive:0x451f0e,vertexColors:true})
}
function frank(map,i){
 if(!map)return
 const c=map.image.getContext('2d')
 c.save();c.translate(288*(.5+i%4),288*(.5+(i>>2)));c.rotate(-.214)
 c.fillStyle='#fff2d6';c.strokeStyle='#8f1725'
 c.beginPath();c.arc(0,-1,64,0,TAU);c.fill()
 for(const [r,w] of [[62,5],[55,2]]){
   c.lineWidth=w;c.beginPath();c.arc(0,-1,r,0,TAU);c.stroke()
 }
 c.fillStyle='#8f1725';c.font='bold 18px Graduate, serif';c.textAlign='center'
 c.fillText('POSTED',0,33,77)
 loon(c,4,-12,1,'#8f1725')
 c.restore()
 map.needsUpdate=true
}
function banner(){
 const a=new Yard()
 a.at(0,0,0,[0,0,-PI/2],()=>{
   a.ring(0,0,0,.277,.019,C.honey,24,6)
   for(let i=0;i<5;i++)a.section(0,0,0,i%2?C.milk:C.orange,[[i*.273,.271-.029*i],[(i+1)*.273,.272-.029*(i+1)]],13)
 })
 for(const s of [-1,1])a.rail([-.417,0,0],[0,.263*s,0],.009,C.rope)
 a.rail([-.417,0,0],[0,0,.263],.009,C.rope)
 a.rail([-.417,0,0],[0,0,-.263],.009,C.rope)
 return a.mesh('Reading Room windsock')
}
function card(){
 const a=new Yard()
 a.box(0,0,0,.78,.493,.054,C.milk,.022,8)
 for(const k of [-1,1]){
    for(const s of [-1,1]){
       a.rail([s*.387,.222,k*.024],[0,-.048,k*.031],.019,C.night,5)
       a.rail([s*.369,-.238,k*.026],[s*.084,.009,k*.031],.01,C.oak,5)
       for(let j=0;j<5;j++){
          const x=s*(.013+.076*j)
          a.rail([x,-.218,.032*k],[x+s*.031,-.191,.032*k],.0095,j%2?C.red:C.blue,5)
       }
    }
    a.oval(0,-.026,k*.036,.069,.072,.021,C.red,12,4)
    a.stud(0,-.026,k*.058,.029,C.honey)
    a.box(.295,.148,.031*k,.117,.123,.009,C.blue,.003)
    a.oval(.295,.152,k*.038,.036,.039,.008,C.honey,8,4)
 }
 return a.mesh('Unsent letters')
}
function* workshop(g,list){
 const fabric=yield* cloth(list)
 const plinth=new Yard(),mats=new Boards()
 for(const a of list){
    const {x,y,z,radius:r,serial:i}=a
    const u=(i%4)*.25,v=1-(i>>2)/3
    const h=y+.041
    mats.quad([x-r,h,z+r],[x+r,h,z+r],[x+r,h,z-r],[x-r,h,z-r],
       0xffffff,[u+.001,v-1/3+.001,u+.249,v-.001])
    const X=x-r*.733,Z=z-r*.658
    a.mast={x:X,y:y+2.49,z:Z}
    plinth.post(X,y,Z,.212,.071,C.coal)
    plinth.post(X,y+.062,Z,.118,.167,C.gold)
    plinth.post(X,y+.157,Z,.041,2.49,C.coal,8,.026)
    for(let j=0;j<4;j++)plinth.post(X,y+.28+j*.26,Z,.055,.126,j%2?C.ivory:C.orange)
    plinth.stud(X,y+2.67,Z,.084,C.honey)
    plinth.rail([X,y+2.49,Z],[X+.441,y+2.49,Z],.017,C.coal)
    if(i%3===2)yield
 }
 const bases=plinth.mesh('Airmail standards',undefined,false)
 const rugs=mats.mesh('Stitched landing mats',fabric)
 function seal(a){frank(rugs.material.map,a.serial)}
 for(const a of list)if(g.profile?.stamps?.[a.stamp])seal(a)
 bases.frustumCulled=rugs.frustumCulled=false
 g.scene.add(bases,rugs)
 function inst(proto){
    const result=new T.InstancedMesh(proto.geometry,proto.material,list.length)
    result.name=proto.name
    result.instanceMatrix.setUsage(T.DynamicDrawUsage)
    result.frustumCulled=false
    g.scene.add(result)
    return result
 }
 const winds=inst(banner()),mail=inst(card())
 const model=new T.Object3D()
 function add(m,x,y,z,yaw,pitch,roll,s=1){
    model.position.set(x,y,z);model.rotation.set(pitch,yaw,roll,'YXZ')
    model.scale.setScalar(s);model.updateMatrix()
    m.setMatrixAt(m.count++,model.matrix)
 }
 function update(api){
    const p=g.player,t=g.time
    const visible=api.can&&(api.flying||p.y>22||g.camera.position.y>28)&&
       p.x> -513&&p.x<422&&p.z> -400&&p.z<336
    for(const o of [bases,rugs,winds,mail])o.visible=visible
    if(!visible)return
    winds.count=mail.count=0
    const gust=g.weather?.gust||0
    for(const a of list){
       const d=hypot(a.x-p.x,a.z-p.z),s=a.mast
       if(d>171)continue
       const angle=.144*sin(t*1.91+a.serial)+.111*sin(t*.55)
       const rise=-.284+.125*cos(t*3.6)+gust*.176
       add(winds,s.x+.45,s.y+.075*cos(4.4*t),s.z,angle,.068*sin(2*t),rise)
       if(!g.profile?.stamps?.[a.stamp]){
          const r=t*2.1+a.serial
          add(mail,a.x,a.y+1.32+.114*cos(r),a.z,t*.78,.117*sin(r),.102*cos(r))
       }else if(a.flight&&a.flight>t){
          // The stamped envelope lifts into the prevailing wind, briefly
          // banks over the mast, then sails off towards its addressee.
          const other=list[(a.serial+1)%list.length]
          const f=1-(a.flight-t)/2.73
          const k=smooth(.18,1,f)*min(1,42/max(1,hypot(other.x-a.x,other.z-a.z)))
          const x=mix(a.x,other.x,k),z=mix(a.z,other.z,k)
          const y=a.y+1.31+5.2*sin(PI*.72*f)+7*k
          const yaw=atan2(a.x-other.x,other.z-a.z)
          add(mail,x,y,z,yaw,-1.43*smooth(0,.41,f),.49*sin(9*f),smooth(1,.71,f))
       }
    }
    for(const m of [mail,winds]){
       if(m.count)m.instanceMatrix.needsUpdate=true
       else m.visible=false
    }
 }
 return {update,seal}
}
export function airmail(g){
 const list=addresses(g.world),p=g.player
 let kit,stitching
 function post(a){
    a.flight=g.time+2.73
    const stamps=g.profile.stamps
    stamps[a.stamp]=1
    kit?.seal(a)
    const count=list.reduce((n,s)=>n+!!stamps[s.stamp],0)
    const milestone=count===list.length?[120,'All eleven rooftops']:count===7?[65,'Seven-letter word']:
       count===3?[45,'Special delivery']:count===1?[28,'First-class post']:null
    if(milestone)g.award?.('jump',milestone[0],0,milestone[1],'glider:airmail'+count)
    else{
       g.sound?.('stamp',p.x,p.z,.92)
       g.fx?.('stars',p.x,p.y+1.73,p.z)
       g.save?.()
    }
    g.bark?.(a.line,a.x,a.y+2.35,a.z,4.8)
    g.sound?.('page',p.x,p.z,.86)
 }
 function update(api){
    if(g.scene&&api.can&&!kit&&list.length){
       stitching??=workshop(g,list)
       do{
          const step=stitching.next()
          if(step.done){kit=step.value;stitching=null;break}
       }while(p.airborneRoof)
    }
    if(api.airmailReady&&api.flying&&p.grounded&&p.airborneRoof&&!g.activity&&g.profile?.stamps){
       for(const a of list){
          if(Math.abs(a.y-p.y)>.33||g.profile.stamps[a.stamp])continue
          if(hypot(p.x-a.x,p.z-a.z)<a.radius-.04){post(a);break}
       }
    }
    kit?.update(api)
 }
 return {list,update}
}
