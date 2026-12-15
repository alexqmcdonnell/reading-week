// The clay and slate courses meet the same sheet-metal seam as the
// player's hands. The roof survey above it still decides where to land.
import {Yard,atan2,cos,sin,max,min,abs,round} from '../lake/kit.js'
const green=0x3e7169,dark=0x244845,sun=0xc27335,cream=0xffedb8
const boathouses=new Set(['rescue','market','ferry','boathouse','lifeguard','bush'])
const iron=0x334442,band=0xd68239
function metalwork(m,a){
  const L=a.length/2,z=-a.edge
  m.at(a.x,a.y,a.z,[0,-a.yaw,0],()=>{
    // Rolled outward edge, dark underside and breaks in the patina.
    m.rail([-L,-.079,-.061],[L,-.079,-.061],.087,green,7,.087,true)
    m.rail([-L,-.013,.014],[L,-.013,.014],.033,dark,6,.033,true)
    const n=max(2,round(a.length/2.13))
    for(let i=0;i<=n;i++){
      const x=(L-.139)*(2*i/n-1)
      m.rail([x-.05,-.079,-.061],[x+.05,-.079,-.061],.096,i%3?dark:sun,7)
      m.rail([x,-.139,-.083],[x,-.29,-.312],.025,iron,5)
    }
    // A pair of ochre hand grips above the little chevrons offers an
    // invitation on the lawn without putting a label on every wall.
    for(const s of [-1,1]){
      m.rail([s*.121,-.013,.014],[s*.483,-.013,.014],.048,0xf8ad30,6)
      m.rail([s*.427,-.013,.014],[s*.494,-.013,.014],.05,cream,6)
    }
    if(!a.side)return
    const end=a.side*(L-.596),bottom=a.b.y-a.y+.311
    m.rail([end,-.098,-.068],[end,-.438,z+.119],.059,green)
    m.rail([end,bottom,z+.119],[end,-.408,z+.119],.058,dark)
    m.rail([end,bottom+.025,z+.119],[end,bottom-.124,z+.319],.061,green)
    for(const y of [bottom+.357,bottom+1.63,-.713]){
      m.rail([end,y,z+.119],[end,y+.086,z+.119],.074,band)
      m.rail([end,y,z-.04],[end,y,z+.122],.04,iron)
    }
    for(let i=0;i<2;i++){
      const y=bottom+1.897+i*.168
      for(const s of [-1,1])m.rail([end+.138*s,y,z+.167],[end,y+.116,z+.18],.031,i?cream:band,6)
    }
  })
}
export function gutters(g){
  const w=g.world,bank=new Map(),list=[]
  if(!w.offset||!w.roofY||!w.venues)return
  for(const b of w.buildings||[]){
    const h=b.eaveY-b.y
    if(!(h>2.62&&h<4.24))continue
    const parts=[]
    const shed=boathouses.has(b.id),glass=b.kind==='greenhouse'
    const tower=b.kind==='lighthouse',low=b.id==='apiary',pier=b.id==='pier'
    function along(side,length,edge,dy){
      const u=side*(b.w/2+edge),v=side?0:-b.d/2-edge
      const [x,z]=w.offset(b,u,v)
      const ux=side?-side*b.cs:b.sn,uz=side?side*b.sn:b.cs
      const yaw=atan2(ux,-uz),y=b.eaveY+dy
      const a={x,z,y,b,ux,uz,yaw,edge,length,side}
      parts.push(a);list.push(a)
    }
    if(!glass&&!pier){
      const edge=shed?.822:tower?.702:low?.536:.696
      for(const side of [-1,1])along(side,b.d+.744,edge,shed||tower?.204:low?.219:.245)
    }
    if(!shed)along(0,b.w+.814,tower?.712:glass||low||pier?.509:.614,glass||pier?-.027:low?.046:.219)
    const part={b,parts}
    if(g.scene){
      const m=new Yard()
      for(const a of parts)metalwork(m,a)
      part.mesh=m.mesh('Verdigris • '+b.id,undefined,false)
      g.scene.add(part.mesh)
    }
    bank.set(b,part)
  }
  function update(){
    if(!g.scene)return
    const c=g.camera.position
    for(const {b,mesh} of bank.values())
      mesh.visible=abs(c.x-b.x)<83&&abs(c.z-b.z)<83
  }
  function seek(p,yaw,close){
    for(const b of w.venues.get(p.x,p.z)){
      const entry=bank.get(b)
      if(!entry||w.outline(b,p.x,p.z)<.193)continue
      for(const a of entry.parts){
        if(cos(a.yaw-yaw)<(close?.786:.592))continue
        const dx=p.x-a.x,dz=p.z-a.z
        const d=dx*a.ux+dz*a.uz
        if(d>(close?.64:.687)||d<(close?-1.39:-1.183))continue
        const u=dz*a.ux-dx*a.uz
        if(abs(u)>a.length*.5-.386)continue
        return {a,u,d}
      }
    }
  }
  return {list,seek,update}
}
