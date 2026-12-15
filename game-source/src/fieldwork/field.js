// Outdoor specimens come from the trees rendered by the grove, including
// Jubilee’s sugar maple and its crabapple. Sap stays in cold storage.
import * as T from '../vendor/three.module.js'
import {imprint,cs as C,group,put,model,drop,cutout,plastic,paper,canvas,flag,clip,mix,smooth,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot} from './art.js'
import {taxa,specimens,taxon,names,paints,outline,details,labels} from '../fauna/botanic.js'
export {taxa,names,paints,outline,taxon}
export function sign(parent,title,subtitle,x,y,z,yaw=0,colour=C.green,scale=1){
  const plate=flag(parent,1.54*scale,.624*scale,null,x,y,z)
  imprint(plate,'label:'+title+subtitle+colour,()=>canvas(384,155,c=>{
    c.fillStyle='#fff0c2';c.fillRect(0,0,384,155)
    const ink='#'+colour.toString(16).padStart(6,'0')
    c.strokeStyle=ink;c.lineWidth=7;c.strokeRect(7,7,370,141)
    c.fillStyle=ink;c.fillRect(8,8,368,41);c.textAlign='center'
    c.font='bold 23px sans-serif';c.fillStyle='#fff0c2';c.fillText(subtitle.toUpperCase(),192,37,351)
    c.font='italic 900 58px serif';c.fillStyle=ink;c.fillText(title,192,115,346)
  }))
  plate.rotation.y=yaw
  return plate
}
export function spotsNear(ctx,s,offsets,r=.86,path=.31){
  const {w,g}=ctx
  const spots=[]
  for(const [dx,dz] of offsets){
    const x=s.x+dx,z=s.z+dz,y=w.height(x,z)
    if(w.indoor(x,z)||w.path(x,z)<path||!w.clear(x,z,r,y)||y<.26||w.outline&&w.buildings.some(b=>w.outline(b,x,z)<r+.54))continue
    if((w.lifeSlots||[]).some(n=>hypot(x-n.x,z-n.z)<r+.54))continue
    if(spots.some(n=>hypot(x-n.x,z-n.z)<r*2.5))continue
    if(abs(w.height(x+r,z)-w.height(x-r,z))>.43||abs(w.height(x,z+r)-w.height(x,z-r))>.43)continue
    spots.push({x,y,z})
  }
  return spots
}
export function storage(g,key,n=1){
  if(g.pantry?.add)return g.pantry.add(key,n,true)
  const b=g.profile.bag??={}
  b[key]=(b[key]||0)+n
  g.save?.()
}
export function woodland(ctx){
  const {g,w,p,book,entries,spots,page,offerAt,act,collect,prize}=ctx
  const c=g.camera
  const cache=book.sap??={}
  const saveTrees=[]
  const all=g.grove?.trees||w.groveSites
  const grid=new Map(),key=(x,z)=>Math.floor(x*.1)*1024+Math.floor(z*.1)
  for(const t of all){
    const i=key(t.x,t.z)
    if(!grid.has(i))grid.set(i,[])
    grid.get(i).push(t)
  }
  let air=null,stamp=0
  const samples=[]
  specimens.forEach((id,i)=>page(id,names[i],details[i]))
  page('sap','March reserve','A sealed pail from the spring run at the Sugar Shack.','cup')
  function takeFrom(n){
    const id=taxon(n),i=specimens.indexOf(id)
    if(i<0||entries[id])return
    collect(id)
    if(air)air.m.visible=false
    const m=samples[i]??=put(g.scene,cutout(outline(i),.191),paper(paints[i]))
    m.visible=false
    const fallen=(g.season?.winter||0)>.32&&![2,3,8].includes(i)
    air={m,n,age:0,y:n.y??w.height(n.x,n.z),fall:fallen}
    g.grove?.rustle(n.x,n.z,.9)
    g.sound('rustle',n.x,n.z,.77)
    p.gesture='wave';p.gestureEnd=g.time+.68
    if(i>=taxa.length){
      prize('leaf.'+id,names[i],'wild',12)
      return
    }
    const tally=taxa.filter(k=>entries[k]).length
    if(tally===4)prize('foliage','Four corners of the wood','wild',39)
    else g.notice(names[i]+'  ·  '+tally+' / 4')
    if(tally===4&&book.pressPending){
      const b=w.byId.get('botany')
      g.navigate({x:b.x,z:b.z,name:b.name})
    }
  }
  // A few retired sap runs have been kept as a working outdoor exhibit.
  for(const id of ['bush','maple']){
    const b=w.byId.get(id)
    if(!b)continue
    let cnt=0
    const sorted=all.filter(t=>taxon(t)==='maple'&&hypot(t.x-b.x,t.z-b.z)<95)
    sorted.sort((a,m)=>hypot(a.x-b.x,a.z-b.z)-hypot(m.x-b.x,m.z-b.z))
    for(const tree of sorted){
      if(cnt>=4)break
      if(saveTrees.some(t=>hypot(tree.x-t.x,tree.z-t.z)<6.4))continue
      const yaw=atan2(b.x-tree.x,b.z-tree.z)
      const distance=(tree.breadth||1)*.212+.31
      const x=tree.x+sin(yaw)*distance,z=tree.z+cos(yaw)*distance
      const y=w.height(x,z)
      if(!w.clear(tree.x+sin(yaw)*1.48,tree.z+cos(yaw)*1.48,.58))continue
      const root=group(g.scene,x,y,z)
      root.rotation.y=yaw
      model(root,m=>{
        m.rod([0,.823,-.42],[0,.823,.094],.041,C.bark,8)
        m.rod([0,.502,0],[0,.81,0],.152,C.red,12,.178,true)
        for(const h of [.516,.753,.812])m.rod([0,h,0],[0,h+.024,0],.184,0xd3c3a2,14)
        m.rod([0,.818,0],[0,.92,0],.2,0xb1c7bd,14,.025,true)
        m.block(0,1.068,-distance+.217,.44,.181,.034,C.cedar)
      })
      sign(root,'Sap','Spring cache',0,1.068,-distance+.237,0,C.plum,.284)
      root.visible=false
      saveTrees.push({id:'pail-'+id+cnt++,root,tree,x,y,z})
    }
  }
  function collectSap(s){
    if(cache[s.id]===g.day)return
    cache[s.id]=g.day
    g.sound('pour',s.x,s.z,.61)
    p.gesture='carry';p.gestureEnd=g.time+.69
    storage(g,'sap')
    collect('sap')
    g.notice('Maple sap  ·  Sugar Shack')
  }
  function outside(){
    for(const n of saveTrees)if(cache[n.id]!==g.day&&hypot(p.x-n.x,p.z-n.z)<2.25)
      offerAt(n,act('Collect sap','cup',()=>collectSap(n)),null,10,2.28)
    if(g.time<stamp||specimens.every(k=>entries[k]))return
    const q=key(p.x,p.z)
    let near=null,dist=1.85
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const list=grid.get(q+dx*1024+dz)
      if(!list)continue
      for(const n of list){
        const id=taxon(n)
        if(entries[id]||!specimens.includes(id))continue
        const d=hypot(n.x-p.x,n.z-p.z)
        if(d<dist){near=n;dist=d}
      }
    }
    if(near){
      const n=near
      const id=taxon(n),k=specimens.indexOf(id)
      // Aim just in front of the trunk so the trunk itself never conceals the prompt.
      offerAt({id,x:n.x,z:n.z,target:{x:n.x,z:n.z,y:(n.y??p.y)+1.28}},
        act(labels[k],'leaf',()=>takeFrom(n)),null,3.2,1.9)
    }
  }
  function update(dt){
    for(const v of saveTrees)v.root.visible=hypot(c.position.x-v.x,c.position.z-v.z)<55&&cache[v.id]!==g.day
    if(!air)return
    const {n,m,y}=air
    m.visible=true
    const f=clip(air.age+=dt),t=smooth(f)
    m.position.set(mix(n.x,p.x+cos(p.yaw)*.37,t),mix(y+(air.fall?.08:2.72),p.y+1.07,t)+.37*sin(f*PI),
      mix(n.z,p.z+sin(p.yaw)*.37,t))
    m.rotation.set(.31*sin(f*2),f*9,sin(f*5))
    m.scale.setScalar(1-smooth((f-.79)*5))
    if(f===1){m.visible=false;air=null;stamp=g.time+.2}
  }
  return {outside,update,saveTrees,takeFrom}
}
