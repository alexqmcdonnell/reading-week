import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,cutout,plastic,paper,clip,mix,smooth,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot,hex} from './art.js'
import {study,paint,script,circle,stamp,mark} from './case.js'
import {taxa,names,paints,outline,taxon} from './field.js'
import {studio} from '../fauna/printshop.js'
import {workbench} from '../fauna/workbench.js'

function mount(ctx,station){
  const {book,entries,g}=ctx
  const blue=0x114b72,white=0xe8e6c9
  const have=taxa.filter(id=>entries[id]).length
  const tone=0x0d3152,crew=workbench(ctx,station,tone)
  const month={winter:'January',spring:'May',summer:'July'}[g.season?.key]||'October'
  return study(ctx,station,{title:'Pressed in '+month,no:'1891',base:blue,ink:white,tone,rim:0x895433,design:crew.card,
    hint:'Move the leaf over its print',verb:'Press',icon:'leaf'},({root,brief,win,sound,miss})=>{
    const order=[1,3,0,2]
    const placements=[[-2.79,.993],[2.79,.993],[-2.79,-1.946],[2.79,-1.946]]
    paint(root,0,-.191,9.71,6.563,c=>{
      c.translate(0,.191)
      for(let i=0;i<4;i++){
        const [x,y]=placements[i],own=!!entries[taxa[i]]
        c.strokeStyle=hex(0x7eaeb5);c.lineWidth=.036
        c.strokeRect(x-1.582,y-1.365,3.164,2.642)
        script(c,names[i],x,y-.991,.284,own?C.gold:white,'italic 900','serif',2.81)
      }
      script(c,have+' / 4',0,-1.597,.256,C.gold,'900','sans-serif')
      script(c,'FOUND',0,-1.91,.175,white,'900','sans-serif')
    },.063)
    const prints=placements.map(([x,y],i)=>{
      const geometry=cutout(outline(i),1.18)
      const shade=put(root,geometry,paper(0x7eaeb5),x,y+.141,.094)
      const leaf=put(root,geometry,paper(paints[i]),0,0,.353)
      leaf.visible=false
      const dot=circle(root,x-1.26,y+1.016,.13,.072,entries[taxa[i]]?C.gold:0x71a0a8)
      return {x,y:y+.141,leaf,shade,dot,i}
    })
    let index=0,x=0,y=-.14,nudge=0
    // The second pair of hands has the woodblock and the seal.
    const block=group(root)
    block.visible=false
    model(block,m=>{
      m.rod([0,0,.041],[0,0,.194],.287,C.cedar,11,.31)
      m.rod([0,0,.149],[0,0,.213],.316,C.brass,11)
      m.rod([0,0,.215],[0,0,.463],.17,crew.v?.coat||C.plum,11,.081)
      m.oval(0,0,.472,.219,.217,.132,crew.v?.coat||C.plum,10,5)
      m.oval(0,0,.601,.113,.113,.021,C.brass,9,4)
    })
    let landing=1,seal=null
    const cursor=circle(root,0,0,.301,1.226,C.gold,1.202)
    function next(){
      x=0;y=-.14
      if(index>=4){
        book.pressPending=have<4
        if(have===4){
          book.cyanotype??=[0,5]
          ctx.collect('pressed')
        }
        crew.finish(have===4?'Sealed the leaves I found around campus.':'Helped me run the old leaf press.')
        win(have===4?'Four leaves of my own':'Blue summer, red fall',
          have===4?'pressed-own':'pressed',have===4?'wild':'art',have===4?76:36,have===4?12:4)
      }else{
        prints[order[index]].leaf.visible=true
        brief.stat=index+' / 4'
      }
    }
    next()
    return {prints,order,get index(){return index},get x(){return x},get y(){return y},
      step(dt,u,v,t){
        x=clip(x+u*dt*5.4,-4.19,4.19);y=clip(y+v*dt*5.4,-2.73,1.76)
        const slot=prints[order[index]]
        if(!slot)return
        nudge=hypot(x-slot.x,y-slot.y)<1.14
        const toss=nudge?smooth(1-hypot(x-slot.x,y-slot.y)/1.14)*.38:0
        slot.leaf.position.set(mix(x,slot.x,toss),mix(y,slot.y,toss),.46+.072*sin(t*3.12))
        slot.leaf.rotation.set(-.19,.167*sin(t*3.2),nudge?0:.114*sin(t*1.71))
        cursor.position.set(x,y,.305)
        cursor.material.color.setHex(nudge?0xbdff8c:C.gold)
      },
      animate(dt){
        if(landing>=1)return
        landing=clip(landing+dt*2.781)
        const toss=sin(landing*PI)
        block.visible=landing<1
        block.position.set(seal.position.x+.71*(1-toss),seal.position.y+.49*(1-toss),.319+(1-toss)*.43)
        block.rotation.set(.71*(1-toss),.472*(1-toss),.265*toss)
        block.scale.setScalar(toss)
        if(landing>.411&&!seal.visible){
          seal.visible=true
          sound('stamp',.57)
        }
      },
      use(){
        const slot=prints[order[index]]
        if(!slot||!nudge){miss();return}
        slot.leaf.visible=false;slot.shade.material.color.setHex(C.paper)
        if(seal)seal.visible=true
        seal=stamp(root,slot.x+1.231,slot.y+.867,.193,.528)
        seal.visible=false;landing=0
        sound('book');index++;nudge=false
        cursor.visible=index<4
        next()
      }
    }
  })
}

function greenhouse(ctx,station){
  // Each tube has four possible ports, rotating one quarter turn at a time.
  const X=i=>(i-1.5)*1.68,Y=j=>(j-1)*1.826-.33
  const masks=[6,3,5,5,5,14,6,3,3,9,5,5]
  const rotations=station.building==='glass'?[2,3,1,0,0,1,1,2,0,2,0,1]:[0,1,0,1,3,2,3,0,2,1,3,0]
  const crew=workbench(ctx,station,C.green)
  return study(ctx,station,{title:'Glasshouse plumbing',no:'2004',tone:C.green,base:0xecc98f,rim:0x60351f,design:crew.card,
    hint:'Bring water to both pots',verb:'Turn pipe',icon:'leaf'},({root,brief,win,sound})=>{
    const cursor=group(root)
    model(cursor,m=>{
      for(const s of [-1,1]){
        m.block(.77*s,0,0,.093,1.52,.057,C.red)
        m.block(0,.754*s,0,1.61,.081,.058,C.red)
      }
    },paper(0xffffff,{vertexColors:true}))
    const plants=[]
    for(let i=0;i<2;i++){
      const base=group(root,4.21,Y(i*2),.123)
      model(base,m=>{
        m.block(0,-.254,0,.917,.673,.534,C.copper,.138)
        m.block(0,.041,.016,1.061,.165,.631,C.orange,.086)
        m.block(-.74,.01,-.06,.77,.306,.163,0x854e24)
      })
      const flower=group(base,0,.082,.064)
      model(flower,m=>{
        m.rod([0,-.03,0],[0,.583,0],.052,C.green,7)
        for(const s of [-1,1])m.at(.178*s,.266,0,[0,0,s*.289],()=>m.oval(0,0,0,.252,.126,.098,0x4f9b40,8))
        for(let j=0;j<5;j++){
          const a=tau*j/5
          m.oval(.171*cos(a),.579+.172*sin(a),.047,.166,.169,.085,i?C.red:C.paper,9)
        }
        m.oval(0,.58,.132,.161,.154,.055,C.gold,10)
      })
      plants.push(flower)
    }
    model(root,m=>{
      m.block(-4.22,-.36,.125,1.022,1.85,.34,C.green,.119)
      m.block(-4.22,-.36,.321,.803,1.554,.079,0x22add7)
      m.block(-3.637,-.364,.128,.71,.412,.14,C.brass)
    })
    const pipes=masks.map((mask,i)=>{
      const o=group(root,X(i%4),Y(i/4|0),.153)
      circle(o,0,0,-.061,.691,0xd5a361)
      circle(o,0,0,-.03,.574,C.cedar)
      model(o,m=>{
        for(let j=0;j<4;j++)if(mask&(1<<j)){
          const a=j*PI*.5
          m.rod([0,0,.033],[cos(a)*.841,sin(a)*.91,.033],.217,C.copper,9)
          m.rod([cos(a)*.659,sin(a)*.716,.033],[cos(a)*.788,sin(a)*.856,.033],.264,C.brass,9)
        }
        m.oval(0,0,.043,.328,.324,.229,C.brass,11)
      })
      const fill=model(o,m=>{
        for(let j=0;j<4;j++)if(mask&(1<<j)){
          const a=j*PI*.5
          m.rod([0,0,.259],[cos(a)*.806,sin(a)*.806,.259],.102,0xffffff,7)
        }
        m.oval(0,0,.279,.181,.181,.116,0xffffff,9)
      },paper(0x1caad2))
      o.rotation.z=rotations[i]*PI*.5
      return {o,fill,mask}
    })
    const rotate=i=>((masks[i]<<(rotations[i]%4))|(masks[i]>>(4-rotations[i]%4)))&15
    let x=1,y=1,wet=[false,false]
    function pour(){
      const nodes=new Set()
      if(rotate(4)&4)nodes.add(4)
      for(const i of nodes){
        const u=i%4,v=i/4|0
        for(let j=0;j<4;j++){
          if(!(rotate(i)&(1<<j)))continue
          const xx=u+[1,0,-1,0][j],yy=v+[0,1,0,-1][j]
          if(xx<0||xx>3||yy<0||yy>2)continue
          const to=xx+4*yy
          if(rotate(to)&(1<<((j+2)%4)))nodes.add(to)
        }
      }
      for(let i=0;i<12;i++)pipes[i].fill.material.color.setHex(nodes.has(i)?0x37cfea:0x69331f)
      const state=[3,11].map(i=>nodes.has(i)&&!!(rotate(i)&1))
      if(state.some((yes,i)=>yes&&!wet[i]))sound('pour')
      wet=state
      brief.stat=wet.filter(Boolean).length+' / 2'
      if(wet.every(Boolean)){
        crew.finish('Turned on the water. I fixed the pipes.')
        win('Growing season',station.id,'wild',55,7)
      }
    }
    pour()
    return {rotations,masks,get x(){return x},get y(){return y},
      select(u,v){x=clip(x+u,0,3);y=clip(y+v,0,2);sound('page',.244)},
      use(){rotations[x+4*y]++;sound('chink');pour()},
      animate(dt,t){
        cursor.position.set(X(x),Y(y),.674)
        cursor.scale.setScalar(1+.023*sin(4.31*t))
        for(const [i,q] of pipes.entries())q.o.rotation.z=mix(q.o.rotation.z,rotations[i]*PI*.5,1-exp(-dt*18))
        plants.forEach((plant,i)=>plant.scale.setScalar(mix(plant.scale.x,wet[i]?1:.213,1-exp(-dt*5))))
      }
    }
  })
}
export function botany(ctx){
  const {g,w,p,entries,act,offerAt,page}=ctx
  page('pressed','Herbarium print','Made four cyanotypes at the Herbarium.','book')
  page('pressed-own','Folio of my own','Mounted all four wild specimens.','leaf')
  page('field-print','Cyanotype','My own blue stamp from the Herbarium.','leaf')
  page('glass-plant','Glasshouse','Repaired the greenhouse irrigation.','leaf')
  page('cottage2-plant','Poplar House','Brought water to the cottage cuttings.','leaf')
  function find(){
    const trees=g.grove?.trees||w.groveSites
    let best=Infinity,site
    for(const t of trees){
      const id=taxon(t)
      if(entries[id]||!taxa.includes(id))continue
      const gap=hypot(p.x-t.x,p.z-t.z)
      if(gap<best){best=gap;site=t}
    }
    if(site)g.navigate({x:site.x,z:site.z,name:names[taxa.indexOf(taxon(site))]})
  }
  function inside(s){
    if(s.kind==='plant')offerAt(s,act('Water the pots','leaf',()=>greenhouse(ctx,s)))
    else if(s.kind==='herbarium'){
      const original=act('Press leaves','book',()=>mount(ctx,s))
      if(entries['pressed-own'])offerAt(s,act('Design a print','leaf',()=>studio(ctx,s)),original)
      else offerAt(s,original,taxa.every(k=>entries[k])?null:act('Find a leaf','map',find))
    }
  }
  return {inside}
}
