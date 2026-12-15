// The Quiet Ride, a procession of books on indefinite loan. Keep riding
// after your stop for a lift home on the far shore of Tuck Harbour.
import * as T from '../vendor/three.module.js'
import {captain} from './captain.js'
import {base} from './people.js'
import {sculpt} from './plumage.js'
import {hypot,abs,atan2,sin,cos,min,max,clamp,wrap} from './walks.js'

function circuit(w){
  const path=name=>w.paths.find(p=>p.id===name).points
  const stops=[...path('libraryWalk').slice(1,5),...path('clockWalk').slice(3,-1),
    ...path('highStreet'),...path('spillway').slice(1,-1),...path('wharf').slice(0,3).reverse(),
    ...path('rimWest').slice(0,7).reverse(),...path('alumniWay').slice(1,-1).reverse(),
    ...path('ribbon').slice(0,3),[-30,-19]]
  const edges=[]
  let last=null,len=0
  function knot(x,z){
    if(last){
      const [a,b]=last,d=hypot(x-a,z-b)
      if(d>.005){
        edges.push({a,b,start:len,dx:(x-a)/d,dz:(z-b)/d,yaw:atan2(x-a,b-z)})
        len+=d
      }
    }
    last=[x,z]
  }
  const N=stops.length
  for(let i=0;i<=N;i++){
    const [x,z]=stops[i%N],[a,b]=stops[(i+N-1)%N],[c,d]=stops[(i+1)%N]
    const up=min(.38,3.1/hypot(x-a,z-b)),down=min(.38,3.1/hypot(x-c,z-d))
    for(let j=0;j<=(i===N?0:14);j++){
      const t=j/14,k=up*(1-t)**2,h=down*t*t
      knot(x+(a-x)*k+(c-x)*h,z+(b-z)*k+(d-z)*h)
    }
  }
  function at(s,lane){
    s-=len*Math.floor(s/len)
    let i=0,k=edges.length
    while(i+1<k){
      const j=(i+k)>>1
      if(edges[j].start>s)k=j
      else i=j
    }
    const {a,b,start,yaw,dx,dz}=edges[i]
    return {x:a+dx*(s-start)-dz*lane,z:b+dz*(s-start)+dx*lane,yaw}
  }
  return {at,len}
}

const names=['Aïcha Park','Wilfred Wu','Maya Clearwater','Danny Bell']
const stories=[
 ['We start outside Wren at eight, noon, four and eight. Bring a bell.','This is the Quiet Ride. We keep our noise outside the library.'],
 ['The first bike was due back Wednesday. In 1973.','Nobody wrote down which Wednesday.'],
 ['We move the books to the harbour for some air.','The waves edit our poetry.'],
 ['My gran lent the co-op a puncture kit. Now it’s a whole parade.','She’d have wanted you to ring along.']
]
export function quietRide(g,locals,say){
  const w=g.world,route=circuit(w),riders=[]
  let last=0,depart=0,off=false,joined=false,progress=0,done=false,apart=0,lastCall=-100
  let px=0,pz=0,bellGap=Infinity
  let countdown=0,staged=false,edition=false
  for(let i=0;i<4;i++){
    const n=base(g,'books-'+i,'bike')
    Object.assign(n,{club:true,role:'Quiet Ride',name:names[i],start:13.8-i*2.92,section:i,
      s:0,limit:0,lane:i%2?.27:.87,targetLane:i%2?.27:.87,answer:-1})
    const a=route.at(n.start,n.lane)
    n.x=a.x;n.z=a.z;n.yaw=a.yaw;n.y=w.height(a.x,a.z)
    locals.push(n);riders.push(n)
  }
  const kits=books(g,riders),pack=captain(g,riders,route,say)
  const late=()=>g.hour>=23||g.hour<4.82
  const available=n=>!n.outing&&!n.lent&&n.s>=n.limit-.6
  function request(){
    if(off||countdown>0||!riders.some(available))return false
    staged=false
    countdown=5
    return true
  }
  function begin(t){
    countdown=0;staged=false;edition=late();lastCall=-100
    depart=t;off=true;joined=false;progress=0;done=false
    for(const n of riders){
      if(n.outing||n.lent||n.s<n.limit-.6)continue
      n.limit+=route.len
      n.answer=t+.32*n.section
    }
  }
  function ring(x,z){
    if(pack.ring())return
    // Let a rider arriving early sound the departure themselves.
    const early=!off&&countdown>0
    if(g.player.mode!=='bike'||!early&&(!off||done||joined))return
    const n=riders.find(n=>!n.outing&&!n.lent&&hypot(x-n.x,z-n.z)<17&&abs(g.player.y-n.y)<3&&(early?available(n):n.s<n.limit-1))
    if(!n||w.indoor(x,z)||g.activity?.exclusive)return
    if(w.boom&&w.boom(x,g.player.y+1,z,n.x,n.y+1,n.z,.19)<hypot(x-n.x,z-n.z)-.2)return
    if(early)begin(g.time)
    joined=true;apart=0;px=x;pz=z
    say(n,edition?'Shhh. Seventy metres, then we turn the page.':'You’re in! Tuck in for seventy metres.',3.5,true)
    for(const r of riders)r.answer=g.time+.16+r.section*.18
  }
  function chat(n,count){
    if(n.lent)return 'If a librarian asks, it’s a renewal.'
    if(staged)return 'Books strapped in? We’re rolling in a few seconds.'
    if(off&&edition&&count%2===0)return 'Midnight Loans. We lend dreams. Due back by noon.'
    if(off&&count%2)return 'On a bike? Ring once to join the Quiet Ride!'
    return stories[n.section][(count-1)%2]
  }
  function ride(n,dt,t,p,close){
    const distance=n.limit-n.s
    let goal=0
    const prev=n.section?riders[n.section-1]:null
    if(distance>0&&n.chatUntil<t&&t>depart+n.section*.18){
      const base=n.lent?1.72:6.12
      const pace=n.lent?base:base+clamp(((t-depart)*base-n.s%route.len-4)*.25,0,2.6)
      goal=min(pace,Math.sqrt(6.2*distance))
      if(!n.lent&&prev&&!prev.outing&&!prev.lent&&!pack.has(prev)&&prev.limit===n.limit)goal=min(goal,max(0,(prev.s-n.s+.8)*5.2))
    }
    const near=hypot(n.x-p.x,n.z-p.z)<28
    if(n.answer>=0&&n.answer<=t){
      if(near&&!n.lent){
        n.lastRing=t;n.ring=1;g.sound('bell',n.x,n.z,.55)
      }
      n.answer=-1
    }
    if(!distance&&n.speed===0)return
    const u=n.s+n.start
    const a=route.at(u,0),c=route.at(u+2.1,0)
    let lane=n.targetLane
    if(near&&n.chatUntil<t){
      const dx=p.x-a.x,dz=p.z-a.z,side=cos(a.yaw)*dx+sin(a.yaw)*dz
      const forward=sin(a.yaw)*dx-cos(a.yaw)*dz
      if(forward>-.85&&forward<6&&abs(side-lane)<1.02)lane=side>lane?-.58:1.41
      if(!n.lent)for(const m of close){
        if(m.club||m.room||abs(m.x-n.x)>6||abs(m.z-n.z)>6)continue
        const x=m.x-a.x,z=m.z-a.z
        const along=sin(a.yaw)*x-cos(a.yaw)*z
        const offset=cos(a.yaw)*x+sin(a.yaw)*z
        if(along>-.73&&along<6&&abs(offset-lane)<1.04&&!m.edge){
          // Waiters, tripods and people sitting on the edge of the wharf.
          lane=clamp(offset+(offset>.23?-1:1)*1.22,-1.53,1.53)
        }
        if(!m.show&&m.mode==='foot'&&!m.pose&&m.chatUntil<t&&m.lastWave<t-8){
          m.lastWave=t;m.friend=n;m.engageUntil=t+1.86
          m.response=m.index%3?'wave':'cheer';m.gestureUntil=t+1.72
        }
      }
    }
    n.speed+=clamp(goal-n.speed,-dt*6.2,dt*3.42)
    const ds=min(n.speed*dt,distance)
    n.s+=ds
    n.lane+=clamp(lane-n.lane,-dt*1.9,dt*1.9)
    let b=route.at(n.start+n.s,n.lane)
    const y=w.height(b.x,b.z)
    if(!w.clear(b.x,b.z,.29,y))b=route.at(n.start+n.s,0)
    n.pitch=n.lent?0:atan2(w.height(c.x,c.z)-y,2.1)
    n.y=w.height(b.x,b.z)
    const turn=wrap(c.yaw-n.yaw)
    n.yaw=wrap(n.yaw+clamp(wrap(b.yaw+.17*turn-n.yaw),-dt*3,dt*3))
    n.lean=n.lent?0:clamp(turn*.73,-.42,.42)
    n.steer=n.lent?0:clamp(turn*.6,-.44,.44)
    n.wheel+=ds/.345;n.pedal+=ds*.83;n.stride+=ds*4.33
    n.x=b.x;n.z=b.z
  }
  function update(dt,close){
    const p=g.player,t=g.time
    const block=Math.floor(g.hour/4)
    const slot=(g.day||1)*6+block
    if(!g.menu&&countdown>0&&dt>0&&!g.activity?.exclusive&&!p.airborneRoof&&!p.gliding&&!g.loonlight?.riding){
      const library=hypot(p.x,p.z-4)<32&&abs(p.y-w.height(0,4))<7&&!w.indoor(p.x,p.z)
      if(library||staged){
        if(!staged){
          staged=true;edition=late()
          const leader=riders.find(available)
          if(leader){
            if(hypot(leader.x-p.x,leader.z-p.z)<28){
              g.sound('page',leader.x,leader.z,.66)
              if(leader.chatUntil<t)say(leader,edition?'Midnight Loans. We lend dreams. Due back by noon.':'Special edition! Bells out. We’re nearly off.',3.37)
            }
            for(const n of riders)if(available(n))n.answer=t+.54+.21*n.section
          }
        }
        countdown=max(0,countdown-dt)
        if(countdown<1e-6)begin(t)
      }
    }
    if(!g.menu&&last!==slot){
      if(last&&slot>last&&block>=2&&!off&&!countdown)begin(t)
      last=slot
    }
    pack.update(t,dt,close)
    let gap=Infinity,who=null
    off=false
    for(const n of riders){
      if(n.outing)continue
      if(!pack.has(n))ride(n,dt,t,p,close)
      if(n.lent||n.s>=n.limit-.01)continue
      off=true
      const d=hypot(n.x-p.x,n.z-p.z)
      if(d<gap&&abs(n.y-p.y)<3){gap=d;who=n}
    }

    if(countdown&&!off)for(const n of riders){
      if(available(n)&&abs(n.y-p.y)<3)gap=min(gap,hypot(n.x-p.x,n.z-p.z))
    }
    bellGap=(off||countdown>0)&&!g.activity?.exclusive&&!(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))?gap:Infinity
    if(!off||done||g.activity?.exclusive)return
    if(joined){
      const dx=p.x-px,dz=p.z-pz
      px=p.x;pz=p.z
      const d=hypot(dx,dz)
      if(who&&gap<18&&p.mode==='bike'&&d<.12+dt*24){
        apart=0
        if(dx*sin(who.yaw)-dz*cos(who.yaw)>d*.47){
          if(progress<35&&progress+d>=35)say(who,'Halfway! Stay with us!',2.5)
          progress+=d
          if(progress>=70){
            done=true
            pack.ask(who)
            for(const n of riders)n.answer=t+n.section*.24
            say(who,'Seven thousand centimetres! Call that a literary mile.',4.2,true)
            if(!g.profile?.stamps?.quiet)g.award?.('pedal',60,0,edition?'Midnight Loans':'Borrowers’ Circle','quiet')
            else if(edition&&!g.profile.stamps['night.ride'])g.award?.('pedal',39,0,'Midnight Loans','night.ride')
          }
        }
      }else if((apart+=dt)>8){joined=false;progress=0}
    }else if(who&&gap<12.5&&t-lastCall>21&&who.chatUntil<t&&who.visible&&!(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))){
      say(who,edition?'Midnight Loans! Ring your bike bell to join us.':'The Quiet Ride! Ring your bike bell to join us.',3.8)
      lastCall=t
    }
  }
  return {riders,update,ring,chat,route,request,pack,kits:t=>kits(t,edition&&(off||staged),pack.kit(t)),
    get yourTurn(){return pack.yourTurn},
    get leading(){return pack.leading},
    get queued(){return countdown},
    get active(){return off},
    get midnight(){return edition&&(off||staged)},
    get joined(){return joined&&!done&&off},
    get progress(){return progress},
    get done(){return done},
    get near(){return bellGap}}
}

// A brass clamp and waxed thread hold the two overstuffed books in place.
// The library card on the aerial ripples as its owner's cadence picks up.
function books(g,riders){
  const m=sculpt(),claret=0x871539,green=0x13454a,brass=0xeca541,ink=0x36273a
  const {box,oval}=m
  for(let i=0;i<3;i++){
    const color=[claret,green,0xe38a19][i]
    const y=.794+.071*i,w=.235+i*.012,d=.317-i*.012
    box(0xffdfae,0,y,.621,w,.061,d)
    for(const k of [-1,1])box(color,0,y+k*.031,.62,w+.014,.008,d+.011)
    box(color,-w*.5,y,.62,.026,.067,d+.014)
    for(let k=0;k<3;k++)box(brass,-w*.5-.011,y,.516+k*.017,.01,.054,.006)
  }
  for(const x of [-.082,.082]){
    for(const z of [.447,.79])box(ink,x,.86,z,.026,.218,.013)
    box(ink,x,.971,.616,.026,.012,.352)
  }
  box(ink,0,.761,.8,.332,.021,.023)
  box(0x6b4d39,.151,1.532,.794,.02,1.61,.02,-.045)
  oval(brass,.15,2.329,.758,.031,.038,.031)
  box(brass,.15,.822,.826,.034,.052,.036)
  const rack=new T.InstancedMesh(m.finish(),new T.MeshStandardMaterial({vertexColors:true}),5)
  let map=null,moon=null
  if(typeof document!=='undefined'&&document.createElement){
    const paper=document.createElement('canvas')
    paper.width=512;paper.height=320
    const c=paper.getContext('2d')
    if(c){
      c.fillStyle='#ffc33e';c.fillRect(0,0,512,320)
      c.strokeStyle='#921631';c.lineWidth=18;c.strokeRect(12,12,488,296)
      c.lineWidth=4;c.strokeRect(31,31,450,258)
      c.textAlign='center';c.fillStyle='#534052';c.font='900 39px serif';c.fillText('WREN    •    1973',256,77)
      c.fillStyle='#981539';c.font='bold 64px sans-serif';c.fillText('DUE BACK',256,149)
      c.font='900 127px sans-serif';c.fillText('WED',256,267)
      map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    }
  }
  const cloth=new T.BufferGeometry()
  const uv=[],indices=[],stitches=12
  for(const side of [-1,1])for(let j=0;j<=stitches;j++){
    const index=uv.length/2
    const u=side>0?j/stitches:1-j/stitches
    uv.push(u,0,u,1)
    if(j<stitches)for(const a of (side>0?[0,3,1,0,2,3]:[0,1,3,0,3,2]))indices.push(index+a)
  }
  const pos=new T.Float32BufferAttribute(new Float32Array(uv.length*1.5),3)
  pos.setUsage(T.DynamicDrawUsage)
  cloth.setAttribute('position',pos)
  cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  cloth.setIndex(indices)
  const flag=new T.InstancedMesh(cloth,new T.MeshBasicMaterial({map,color:map?0xfff4df:brass}),5)
  for(const part of [rack,flag]){
    part.name='Quiet Ride • Due Wednesday'
    part.frustumCulled=false;part.visible=false
    g.scene.add(part)
  }
  const dummy=new T.Object3D()
  function nightFlag(){
    const page=document.createElement('canvas')
    page.width=512;page.height=320
    const c=page.getContext('2d')
    c.fillStyle='#13295c';c.fillRect(0,0,512,320)
    c.strokeStyle='#ffc344';c.lineWidth=18;c.strokeRect(12,12,488,296)
    c.fillStyle='#ffdf87'
    c.beginPath();c.arc(240,80,46,0,Math.PI*2);c.fill()
    c.fillStyle='#13295c'
    c.beginPath();c.arc(264,66,43,0,Math.PI*2);c.fill()
    c.textAlign='center';c.fillStyle='#fff4c1';c.font='900 45px serif'
    for(const x of [125,325,375])c.fillText('✦',x,x===325?107:83)
    c.font='bold 70px serif';c.fillText('MIDNIGHT',256,201)
    c.fillStyle='#ffc344';c.font='900 87px serif';c.fillText('LOANS',256,276)
    moon=new T.CanvasTexture(page);moon.colorSpace=T.SRGBColorSpace;moon.anisotropy=4
  }
  return function update(t,midnight,lead){
    let count=0,speed=0,carries=false
    for(const n of riders){
      let item
      if(n.mode==='bike'&&n.visible){
        dummy.rotation.set(n.pitch,-n.yaw,-n.lean,'YXZ')
        dummy.position.set(n.x,n.y,n.z)
        dummy.updateMatrix()
        item=dummy
        speed=max(speed,n.speed)
      }else if(n.lent&&g.loan?.owner===n.id&&g.bike?.root.visible){
        item=g.bike.root;item.updateMatrix();carries=true
        speed=max(speed,g.player.speed)
      }else continue
      rack.setMatrixAt(count,item.matrix)
      flag.setMatrixAt(count++,item.matrix)
    }
    if(lead&&!carries){
      const item=g.bike.root
      item.updateMatrix()
      dummy.matrix.copy(item.matrix)
      if(lead<1){
        const a=dummy.matrix.elements
        for(let i=0;i<12;i++)a[i]*=lead
        a[13]+=.797*(1-lead)
      }
      rack.setMatrixAt(count,dummy.matrix)
      flag.setMatrixAt(count++,dummy.matrix)
      speed=max(speed,g.player.speed)
    }
    rack.visible=flag.visible=count>0
    if(!count)return
    if(map){
      if(midnight&&!moon)nightFlag()
      flag.material.map=midnight?moon:map
    }
    rack.count=flag.count=count
    rack.instanceMatrix.needsUpdate=flag.instanceMatrix.needsUpdate=true
    let j=0
    const f=min(1,speed/7)
    for(let i=0;i<2;i++)for(let k=0;k<=stitches;k++){
      const u=k/stitches,s=sin(u*6-t*(5+f*4))
      const x=.15+u*.056*s
      const y=1.958+u*((f-1)*.11+.034*s)
      const z=.763+u*.532
      pos.setXYZ(j++,x,y,z+.015)
      pos.setXYZ(j++,x,y+.33,z)
    }
    pos.needsUpdate=true
  }
}
