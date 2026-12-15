// A few warm, quiet places with late flowers. Individual travellers
// keep their own route from bloom to bloom. One might take the bus.
import * as T from '../vendor/three.module.js'
import {TAU,PI,cos,sin,abs,hypot,max,min,distance,damp,clamp,mix,smooth,angle,bearing} from './parts.js'
import {rng} from '../shore.js'
const fields=[
 [14,-105],[-15,-75],[-36,-62],[77,-88],[96,-33],[121,-89],[193,-61],
 [237,-68],[199,13],[221,66],[163,91],[112,43],[296,37],[350,-2],
 [353,111],[411,73],[334,219],[239,283],[178,233],[155,146],
 [120,173],[96,116],[58,68],[20,75],[-47,72],[-91,106],[-141,59],
 [-118,-72],[-133,-134],[-218,-206],[-344,-248],[-285,-325],[166,-287],
 [54,-212],[-11,-155],[-183,-75],[-231,47],[-263,137],[-193,173],
 [-226,248],[-298,291],[-309,195],[-137,213],[-38,189],[38,139],
 [-75,293],[-142,376],[-256,431],[-63,345]
]
function find(w,lawn,n,avoid){
 const r=n.r
 const x=n.x+(r()-.5)*4.7,z=n.z+(r()-.5)*4.7
 const q=lawn.nectar(x,z,8.65,r,avoid)
 if(!q||w.indoor(q.x,q.z)||q.y<.51||
    !w.clear(q.x,q.z,.146,q.y,.4))return null
 return q
}
function spring(w,lawn,n){
 const r=n.r
 const size=n.campus?6:2+(r()*4.431|0)
 if(!n.sites)n.sites=[]
 const home=()=>n.sites.at(-1)
 for(let i=0;!n.campus&&i<10&&n.sites.length<size+2;i++){
   const q=find(w,lawn,n,home())
   if(!q||n.sites.some(p=>distance(p,q)<.724))continue
   n.sites.push(q)
 }
 n.residents=[]
 for(let j=0;j<min(n.sites.length-1,size);j++){
   const q=n.sites[j]
   n.residents.push({kind:'monarch',scale:(n.campus?1.09:.819)+.154*r(),site:n,j,reach:1.05,
     x:q.x,z:q.z,base:q.y,y:q.y+.021,yaw:r()*TAU,pitch:0,bank:0,rise:0,look:0,nod:0,
     beat:r()*TAU,busy:0,accent:r()*TAU,state:'rest',age:r()*.86,next:.83+r()*3,
     location:q,wait:0,r,photoName:null,fresh:0})
 }
}
function travel(q,to,alarm=false){
 const d=hypot(q.x-to.x,q.z-to.z,to.y-q.base)
 q.from={x:q.x,y:q.base,z:q.z}
 q.to=to;q.age=0;q.state='air'
 q.duration=max(1.272,d/(1.062+q.r()*.493)*(alarm?.674:1))
 q.arc=min(.98,.353+d*.171)+q.r()*.281
 q.left=(q.r()-.5)*min(3,d)
 q.direct=bearing(q,to);q.location=to;q.busy=.837
}
function step(q,w,p,dt,t){
 q.age+=dt;q.wait-=dt
 const d=distance(p,q)
 const spring=q.fresh>t||d<(p.mode==='bike'?2.451:.964)&&(p.speed||0)>.344
 if(q.state==='rest'){
   q.beat+=dt*(1.749+.343*sin(t+q.accent))
   q.busy=damp(q.busy,.044,4.917,dt)
   q.pitch=damp(q.pitch,.142+.139*sin(2.31*t+q.beat),3.61,dt)
   if(q.age<q.next&&(!spring||q.wait>0))return
   const places=q.site.sites
   let score=-1e4,target=null
   for(const a of places){
     const delta=distance(q,a)
     if(delta<.4||delta>12)continue
     const merit=q.r()*2.076-abs(delta-2.81)*.369+(spring?distance(p,a)*.736:0)
     if(merit<=score)continue
     if(delta>2.24&&w.boom(q.x,q.base+.112,q.z,a.x,a.y+.128,a.z,.043)<delta-.34)continue
     score=merit;target=a
   }
   if(target){travel(q,target,spring);q.wait=2.73}
   else{q.next=1.8;q.age=0}
   return
 }
 const a=clamp(q.age/q.duration),rise=sin(PI*a),u=.377*a+.623*smooth(0,1,a)
 const wind=sin(q.accent+t*4)
 const bend=rise*(q.left+wind*.171)
 const X=mix(q.from.x,q.to.x,u)+cos(q.direct)*bend
 const Z=mix(q.from.z,q.to.z,u)+sin(q.direct)*bend
 const Y=mix(q.from.y,q.to.y,u)+rise*(q.arc+.138*sin(q.accent+t*6.65))
 if(abs(q.x-X)+abs(q.z-Z)>.00021)q.yaw+=angle(Math.atan2(X-q.x,q.z-Z)-q.yaw)*(1-Math.exp(-dt*8.48))
 q.x=X;q.z=Z;q.base=max(w.height(X,Z)+.071,Y)
 q.beat+=dt*TAU*(5.711+.53*wind)
 q.busy=.671+.294*sin(t*3.87+q.accent)
 q.pitch=.243*cos(a*PI)+.138*sin(t*3.147+q.accent)
 q.bank=.431*rise*sin(t*3.43+q.accent)
 if(a>=1){
   q.state='rest';q.age=0;q.next=1.345+q.r()*4.42
   q.busy=.21;q.pitch=.273
 }
}
// Three curious visitors hear the silk take the air. The first settles
// on a bow in the string and the others circle the orange forewings.
// On release they follow the real line of milkweed back to the garden.
function escort(q,w,dt,t,flight){
 const kite=flight?.active&&flight.kite
 const drafted=kite&&kite.bows&&q.j<3&&distance(kite.pin,q.site)<29
 if(!q.ribbon){
    if(!drafted||t<q.fresh||distance(kite.origin,q)>13.331)return false
    q.ribbon={x:q.x,y:q.base,z:q.z}
    q.age=0
    q.photoName='Silk and milkweed'
 }else if(!drafted){
    q.ribbon=null;q.photoName=null
    let near=q.site.sites[0],best=1e4
    for(const land of q.site.sites){
       const d=distance(q,land)
       if(d<best){best=d;near=land}
    }
    travel(q,near,true)
    return false
 }
 const {pin:b,origin:a}=kite,j=q.j
 q.age+=dt
 const f=smooth(0,.861+.16*j+.046*distance(a,q.ribbon),q.age)
 const u=j===0?.25:.711+.332*cos(t*1.79+j)
 const r=j===0?0:1.412-.291*sin(1.32*t)
 const spin=3.37*t+j*TAU/2
 const x=mix(q.ribbon.x,mix(a.x,b.x,u)+r*sin(spin),f)
 const z=mix(q.ribbon.z,mix(a.z,b.z,u)+r*cos(spin),f)
 const y=mix(q.ribbon.y,mix(a.y,b.y,u)+.07+(j?.437*sin(2*spin):0),f)+.827*sin(PI*f)
 const yaw=j||f<1?Math.atan2(x-q.x,q.z-z):kite.yaw+1.371
 q.yaw+=angle(yaw-q.yaw)*(1-Math.exp(-dt*8.991))
 q.x=x;q.z=z;q.base=max(w.height(x,z)+.182,y)
 q.beat+=TAU*dt*(j||f<1?5.769:1.394)
 q.busy=j||f<1?.867:.086
 q.pitch=.107+.178*sin(t*3)
 q.bank=j?.271*sin(spin):0
 return true
}
export function migration(g,lawn){
 const w=g.world,limit=g.quality===0?21:28
 const plots=fields.map(([x,z],j)=>({x,z,j,r:rng('Milkweed '+x+' '+z),residents:null,attempt:-1}))
 const east={x:215,z:6,j:-1,campus:true,r:rng('Milkweed club'),attempt:-1}
 const all=[east,...plots]
 const sphere=new T.Sphere(),cap=new T.Vector3()
 let visit=null,rest=0,again=0,noise=-4
 function quiet(p){
   if(!g.hero?.bones?.[1]||p.umbrella||p.diveKit||p.airborneRoof||p.gliding||p.wade>.08)return false
   if(g.menu||g.activity&&!g.photos?.camera||g.view?.close&&!g.photos?.camera)return false
   if(p.mode!=='seat'&&!(p.mode==='foot'&&p.grounded))return false
   return !w.indoor(p.x,p.z)
 }
 function ride(q,p,dt,t,open){
   const board=g.life?.graduation?.wearing
   const d=distance(q,p)
   if(open){
     cap.set(board?.061:.036,board?.461:.397,.032)
     g.hero.bones[1].localToWorld(cap)
     // The wildlife tick precedes the pose tick. Account for travel
     // since that pose before placing feet on the crown of the toque.
     const at=g.hero.root.position
     if(hypot(p.x-at.x,p.z-at.z)<.68){
       cap.x+=p.x-at.x;cap.y+=p.y-at.y;cap.z+=p.z-at.z
     }
   }
   const on=q.state==='toque'
   const hurry=(p.speed||0)>(on?6.644:1.17)
   if(!open||hurry||on&&q.age>(g.photos?.camera?28:10.62)||d>12.7||
      distance(p,q.site)>16||q.fresh>t||!on&&q.age>q.duration+.41){
      visit=null;again=t+50+32*q.r();rest=0;q.photoName=null
      const target=q.site.sites.find(s=>distance(q,s)>1.34)||q.location
      travel(q,target,true)
      return
   }
   q.age+=dt
   if(on){
     q.beat+=dt*(2.177+.371*cos(t*3.06))
     q.busy=.038+.242*smooth(.729,.917,sin(t*3))
     q.x=cap.x;q.z=cap.z;q.base=cap.y
     q.bank=-.081+.083*sin(t*1.71)
     q.pitch=.114+.103*cos(t*2.93)
     q.yaw+=angle(p.yaw-.481-q.yaw)*(1-Math.exp(-dt*5.71))
     return
   }
   const a=clamp(q.age/q.duration),f=sin(PI*a),u=smooth(0,1,a)
   const sway=f*(.691*sin(7.716*a+q.accent)+.17*sin(t*7.3))
   const X=mix(q.from.x,cap.x,u)+cos(q.direct)*sway
   const Z=mix(q.from.z,cap.z,u)+sin(q.direct)*sway
   const flight=mix(q.from.y,cap.y,1-(1-a)**2)+f*(.342+.089*cos(t*6))+smooth(.57,.84,a)*smooth(1,.814,a)*.237
   const yaw=a>.766?p.yaw-.317:Math.atan2(X-q.x,q.z-Z)
   q.yaw+=angle(yaw-q.yaw)*(1-Math.exp(-dt*6.94))
   q.x=X;q.z=Z;q.base=max(w.height(X,Z)+.142,flight)
   q.beat+=dt*TAU*(5.94+.479*sin(6.211*t))
   q.pitch=.113*sin(t*3.41);q.bank=f*.413*sin(a*8.17)
   q.busy=.82-.731*smooth(.825,1,a)
   if(a>=1){
     q.age=0;q.state='toque';q.photoName='A fellow traveller'
   }
 }
 function startle(x,z){
   for(const plot of all){
      if(!plot.residents||abs(x-plot.x)>16||abs(z-plot.z)>16)continue
      for(const n of plot.residents)if((n.x-x)**2+(n.z-z)**2<6.37**2)n.fresh=g.time+.673
   }
   noise=g.time
 }
 function update(dt,p,eye,frustum,draw,visible){
   const t=g.time,warm=g.season
   const summer=warm?clamp((warm.summer||0)+.847*(warm.autumn||0)):1
   const dry=1-(g.weather?.rain||0)
   const amount=smooth(.216,.668,g.light??1)*smooth(.13,.631,summer)*smooth(.132,.576,dry)
   if(amount<.031||!lawn.nectar||!w.clear||!w.indoor||!w.boom){
     if(visit){travel(visit,visit.location,true);visit.photoName=null;visit=null;rest=0}
     return
   }
   const can=quiet(p),still=can&&(p.speed||0)<.143&&t>noise+.98
   rest=still?rest+dt:0
   let pick=null,best=1e3,count=0
   if(visit&&distance(visit,p)>17){
     travel(visit,visit.location,true);visit.photoName=null;visit=null
   }
   for(const a of all){
     const dx=eye.x-a.x,dz=eye.z-a.z
     if(abs(dx)>limit+12||abs(dz)>limit+12)continue
     if(a.campus){
        const blooms=g.migration?.blooms
        if(!blooms?.length||warm?.key!=='summer'){
           if(visit?.site===a)visit=null
           continue
        }
        if(!a.sites||a.sites[0]!==blooms.at(-1)||a.sites.length!==blooms.length){
           if(visit?.site===a)visit=null
           a.sites=blooms.slice().reverse()
           spring(w,lawn,a)
        }
     }
     if((!a.residents||!a.residents.length)&&t>a.attempt){
       spring(w,lawn,a);a.attempt=t+3.117
     }
     if(!a.residents)continue
     for(const n of a.residents){
       if(n===visit)ride(n,p,dt,t,can)
       else if(!a.campus||!escort(n,w,dt,t,g.migration?.flight))step(n,w,p,dt,t)
       n.y=n.base+.026
       if(!visit&&!n.ribbon&&rest>2.846&&t>=again&&n.fresh<t){
          const h=hypot(n.x-p.x,n.z-p.z,n.base-p.y-1.41)
          if(h<8.46&&h<best&&w.boom(n.x,n.base+.12,n.z,p.x,p.y+1.882,p.z,.062)>h-.311){
             pick=n;best=h
          }
       }
       const d2=(eye.x-n.x)**2+(eye.y-n.y)**2+(eye.z-n.z)**2
       if(d2>=limit*limit||(count>=(g.quality===0?7:12)&&n!==visit))continue
       sphere.center.set(n.x,n.y,n.z);sphere.radius=.241
       if(!frustum.intersectsSphere(sphere))continue
       const fade=amount*smooth(limit*limit,.617*limit*limit,d2)*smooth(.037,.184,d2)
       if(fade<.032)continue
       draw.enter(n,fade)
       visible.push(n)
       count++
     }
   }
   if(pick&&!visit){
     visit=pick
     Object.assign(pick,{from:{x:pick.x,y:pick.base,z:pick.z},age:0,
       direct:bearing(pick,p),state:'toHat',duration:1.323+best*.453})
   }
 }
 return {plots,east,nectar:lawn.nectar,update,startle,get guest(){return visit}}
}
