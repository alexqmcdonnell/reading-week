import * as T from '../vendor/three.module.js'
import {Yard,Boards,colours as C,PI,TAU,min,max,abs,sin,cos,hypot,smooth,mix,clamp,yawDelta,aim,nearestDry,distance,plain} from './kit.js'
import {surveyPennants} from './replies.js'
import {takeTurns} from './watch.js'
import {hulls} from './landings.js'
import {resetMotion} from '../motion.js'
import {actor} from '../actors.js'

// Local +Z is the stern. The sponson and the inside follow separate
// sections. Raising the cedar floor just above the water hides the lake
// inside the boat without punching a stencil hole in the water plane.
function shape(z){
 const t=abs(z)/2.224,w=.438*(1-t**2.18)+.017
 const top=.303+.209*t**3.45,keel=-.163+.225*t**5
 return {w,top,keel}
}
function* loft(b){
 const a=new Yard(),h=new Boards(),c=b.ink
 const zs=Array.from({length:29},(_,i)=>2.224*sin((i/28-.5)*PI))
 const bands=(z,side)=>{
   const {w,top,keel}=shape(z),q=w*side
   return [[0,keel,z],[q*.64,keel+.061,z],[q*.841,.028,z],
     [q*.965,.165+.168*(abs(z)/2.224)**3,z],[q,.232+.201*(abs(z)/2.224)**3,z],
     [q,top-.041,z],[q,top,z],[q*.944,top,z],[q*.788,.108,z],[q*.55,.059,z],[0,.059,z]]
 }
 for(const side of [-1,1]){
   const rail=[],rib=[],bead=[]
   for(let i=0;i<zs.length;i++){
     const z=zs[i],u=bands(z,side)
     rail.push(u[6]);rib.push(u[5]);bead.push(u[8])
     if(i===0)continue
     const v=bands(zs[i-1],side),paint=[C.coal,c,c,c,C.ivory,c,C.light,C.pine,C.oak,C.pine]
     for(let j=0;j<paint.length;j++){
       const points=[v[j],v[j+1],u[j+1],u[j]]
       h.quad(...(side===1?points:points.reverse()),paint[j])
     }
   }
   a.pipe(rail,.023,C.light,7)
   a.pipe(bead,.009,C.rope,5)
   a.pipe(rib,.006,C.gold,5)
   yield
 }
 for(const s of [-1,1]){
   // A brass stem band, a little breasthook and a looped painter.
   const end=2.224*s
   a.rail([0,.042,end],[0,.53,end],.024,C.gold,7)
   a.rail([-.164,.421,1.861*s],[.164,.421,1.861*s],.039,C.oak)
   a.pipe([[-.145,.43,1.87*s],[0,.522,2.25*s],[.145,.43,1.87*s]],.032,c,8)
   const v=1.92*s
   a.pipe([[-.065,.423,v],[0,.52,v+.08*s],[.065,.423,v]],.017,C.rope,5)
   for(let i=1;i<8;i++){
     const z=1.96*s*i/8,w=shape(z).w
     a.pipe([[-w*.937,.289,z],[-w*.779,.118,z],[-w*.538,.071,z],[0,.066,z],[w*.538,.071,z],[w*.779,.118,z],[w*.937,.289,z]],.014,C.light,6)
   }
   yield
 }
 for(const z of [-.061,.198]){
   a.box(0,.224,z,.826,.061,.052,C.oak,.006,12)
   for(const d of [-1,1])a.stud(.385*d,.258,z,.014,C.gold)
 }
 for(let j=0;j<10;j++)a.box((j-4.5)*.068,.241,.07,.063,.032,.337,j%3?C.rope:C.light,.009,8)
 yield
 // Woven bow seat for a second paddler. Narrower where the hull tapers,
 // with two ledgers and a few replaced strands of a different colour.
 for(const z of [-1.177,-.924]){
   a.box(0,.224,z,shape(z).w*1.894,.054,.038,C.oak,.007)
   for(const d of [-1,1])a.stud((shape(z).w-.039)*d,.249,z,.013,C.gold)
 }
 for(let i=0;i<9;i++)a.box((i-4)*.058,.241,-1.048,.052,.029,.31,i===2||i===7?C.gold:C.rope,.006)
 for(let j=0;j<4;j++)a.box(0,.257,-1.188+j*.091,.526,.006,.012,C.light,.002)
 yield
 for(const z of [.894]){
   const {w,top}=shape(z)
   a.box(0,top-.048,z,w*1.89,.042,.079,C.oak,.012)
 }
 // Cathcart transfer bell, fastened to the port gunwale.
 a.box(-.355,.298,.539,.147,.044,.111,C.pine,.01)
 a.post(-.336,.311,.539,.018,.073,C.coal)
 a.section(-.336,.373,.539,C.honey,[[0,.071],[.026,.065],[.043,.05],[.057,.031],[.061,.017]],13)
 a.stud(-.336,.437,.539,.018,C.gold)
 a.rail([-.312,.357,.529],[-.289,.377,.474],.014,C.coal,7)
 a.stud(-.284,.388,.467,.021,C.red)
 // Two contrasting prow chevrons, a rope coil and the rolled dry bag.
 for(const s of [-1,1]){
   for(let j=0;j<2;j++){
     const z=-1.297-j*.17,edge=shape(z)
     a.rail([s*(edge.w-.024),edge.top-.058,z+.043],[s*(edge.w-.006),edge.top-.135,z-.053],.018,C.honey,7)
   }
 }
 a.coil(0,.075,-.774,.072,4)
 a.rail([-.21,.207,1.279],[.21,.207,1.279],.147,b.pack,16,.147,true)
 for(const s of [-1,1]){
   a.ring(s*.132,.207,1.279,.148,.012,C.coal,18,5,0,TAU,1.77)
   a.box(s*.132,.367,1.279,.051,.027,.042,C.gold)
 }
 // A varnished pocket chart with a tiny brass compass atop the dry bag.
 a.at(0,.354,1.277,[.071,-.136,.034],()=>{
   a.box(0,0,0,.191,.022,.212,C.ivory,.004)
   a.box(0,.012,0,.168,.005,.157,0x80bfc0,.002)
   a.box(.013,.016,-.002,.112,.004,.117,C.green,.001)
   a.box(0,.014,-.093,.136,.004,.011,C.red,.001)
   a.post(.056,.017,.069,.028,.01,C.gold)
   a.post(.056,.027,.069,.021,.003,C.coal)
   a.rail([.041,.031,.078],[.067,.031,.064],.004,C.honey,5)
 })
 const root=new T.Group()
 root.name=b.name
 root.add(h.mesh('Canvas hull',plain(),true))
 yield
 root.add(a.mesh('Ash gunwales and cedar ribs'))
 return root
}
// All loan boats come from the same canoe mould. Positions, normals
// and indices are shared. Only the canvas and the dry bag are dyed in
// a different colour, preserving the shading of the original ribwork.
let mould,bench
function build(urgent=false){
 if(mould)return
 bench??=loft({name:'The mould',ink:0xff00ff,pack:0x00ffff})
 do{
   const step=bench.next()
   if(step.done){mould=step.value;bench=null;return}
 }while(urgent)
}
// The pace boat is only the hull. Personal pennants belong to this
// outing and should never find their way into a previous run's ghost.
function blank(){build(true);return mould.clone()}
function hull(b){
 const root=blank()
 root.name=b.name
 const bag=new T.Color(b.pack),paint=new T.Color(b.ink)
 for(const m of root.children){
   const source=m.geometry,geo=new T.BufferGeometry()
   geo.index=source.index
   for(const key in source.attributes)geo.setAttribute(key,source.attributes[key])
   if(!source.boundingSphere)source.computeBoundingSphere()
   geo.boundingSphere=source.boundingSphere
   const colours=source.attributes.color.clone()
   for(let j=0;j<colours.count;j++){
     const blue=colours.getZ(j)
     if(blue<.73)continue
     const target=colours.getX(j)===0?bag:colours.getY(j)===0?paint:null
     if(target)colours.setXYZ(j,target.r*blue,target.g*blue,target.b*blue)
   }
   geo.setAttribute('color',colours)
   m.geometry=geo
 }
 return root
}

// A painted canoe is never rented permanently. Returning to a landing
// grants access to its loaner even if it was left on the opposite shore.
export const landings=[
 ['boats','Big Tuck',88.63,308.15,PI,C.rust,C.honey],
 ['field','Otter Eight',478.35,156.58,2.1,C.spruce,C.orange],
 ['eastFloat','Lucky Gull',246.87,460.91,3.32,C.blue,C.honey],
 ['hut','Half a Loon',-315.4,547.25,-2.83,C.honey,C.red],
 ['keeper','Night Shift',45.67,-605.26,.29,C.red,C.honey],
 ...hulls
]

// The bow and the transom make contact before the seat does. Pushing
// off a wharf allows rotation in a tight berth without crossing timber.
const sections=[[-2.111,.095],[-1.44,.306],[-.67,.417],[0,.456],[.67,.417],[1.44,.306],[2.111,.095]]
function gunwale(w,p){
 if(!w.decks||!w.port?.get(p.x,p.z)?.length&&!w.decks.some(d=>abs(p.x-d.x)<2.5+d.w*.5&&abs(p.z-d.z)<2.5+d.d*.5))return
 const u=sin(p.yaw),v=-cos(p.yaw)
 for(let pass=0;pass<2;pass++){
   for(const d of w.decks){
     if(abs(p.x-d.x)>d.w*.5+2.5||abs(p.z-d.z)>d.d*.5+2.5)continue
     for(const [k,r] of sections){
       const x=p.x+k*u-d.x,z=p.z+k*v-d.z
       const a=.5*d.w+r-abs(x),b=.5*d.d+r-abs(z)
       if(a<0||b<0)continue
       if(a<b){
         p.x+=x>0?a:-a
         if(x*p.vx<0)p.vx=0
       }else{
         p.z+=z>0?b:-b
         if(z*p.vz<0)p.vz=0
       }
     }
   }
 }
 p.speed=hypot(p.vx,p.vz)
}
export function canoes(g,effects){
 const {player:p,world:w}=g
 const loan=g.profile.skiffs??={}
 const boats=landings.map(([id,name,x,z,yaw,ink,pack],i)=>{
   const b={id,name,x,z,yaw,home:{x,z,yaw},ink,pack,phase:1.86*i}
   const here=loan[id]
   if(here&&Number.isFinite(here.x+here.z+here.yaw)&&w.height(here.x,here.z)<-.12&&distance(here,{x:0,z:0})<840)
     Object.assign(b,{x:here.x,z:here.z,yaw:here.yaw})
   b.root=new T.Group();b.root.name=b.name;b.root.visible=false;g.scene.add(b.root)
   return b
 })
 const watch=new Map()
 function reserveWatch(b){watch.set(b.id,b)}
 function takeWatch(b){
   if(!b?.crew||!watch.has(b.id)||g.activity||g.lake?.guests?.active||distance(b,p)>5.89)return
   crossingTo(b,true,{x:b.x,z:b.z,y:0,yaw:b.yaw,mode:'canoe'})
 }
 let messenger=null,tow=null
 function chartboat(at){
   if(!messenger){
     const b={id:'signal',name:'Semaphore',home:{...at},ink:C.orange,pack:C.blue,phase:3.14}
     b.root=new T.Group();b.root.name=b.name;b.root.visible=false;g.scene.add(b.root);boats.push(b);messenger=b
   }
   Object.assign(messenger,at)
   return messenger
 }
 const saved=loan.signal
 if(saved&&Number.isFinite(saved.x+saved.z+saved.yaw)&&distance(saved,{x:0,z:0})<840&&w.height(saved.x,saved.z)<-.12)
    chartboat(saved)
 // The club also keeps one bright canoe on a hauling line, out beyond
 // the rocks. Unoccupied, it turns broadside just before it reaches land.
 function call(at){
    if(tow||active||crossing||boats.some(b=>distance(at,b)<6.15))return false
    const b=chartboat(at)
    tie(b)
    tow={b,t:g.time-.001,at}
    b.coming=true
    haul()
    effects.pop(b.x,b.z,.76)
    return true
 }
 function haul(){
    const {b,t,at}=tow
    const k=clamp((g.time-t)/3.47)
    const yaw=at.yaw-PI/2
    const d=13.2*(1-smooth(-.24,1,k))/(1-smooth(-.24,1,0))
    b.x=at.x-d*sin(yaw);b.z=at.z+d*cos(yaw)
    b.yaw=yaw+PI/2*smooth(.32,.86,k)
    b.speed=5.41*(1-k)
    effects.wash(b,.41,.72,1.27,.44)
    if(k>=1){
      b.coming=false;tow=null;b.speed=0
      effects.pop(b.x,b.z,.52)
      g.sound('ship',b.x,b.z,.56)
    }
 }
 let active=null,crossing=null,delay=0,splash=0,shore=null,checked=null
 const still=()=>{p.vx=p.vz=p.vy=p.speed=p.turn=p.lean=p.pitch=p.air=p.jolt=0}
 function tie(b){
   loan[b.id]={x:b.x,z:b.z,yaw:b.yaw}
 }
 function hold(b){
   b.x=p.x;b.z=p.z;b.yaw=p.yaw
   const here=loan[b.id]??={}
   here.x=b.x;here.z=b.z;here.yaw=b.yaw
   loan.current=b.id
 }
 function setDown(s){
   still()
   p.x=s.x;p.z=s.z;p.yaw=s.yaw
   p.mode=s.mode;p.grounded=p.mode==='foot';p.y=s.y
   p.wade=p.mode==='swim'?1:p.mode==='foot'?clamp(-p.y):0
   p.paddle=0;p.stride=0;p.gesture=''
   resetMotion(g)
 }
 function crossingTo(b,to,s){
   if(g.activity||crossing)return
   if(p.mode==='bike')g.dismount()
   const from={x:p.x,z:p.z,y:p.y,mode:p.mode,yaw:p.yaw}
   const prevNoPosition=g.noPosition
   const previous=active
   const q={id:'embark',freeze:true,exclusive:true,b,from,s,to,age:0,span:clamp(.246+.071*distance(from,s),.37,.61),
     stop(reason){
       crossing=null
       const arrived=reason==='finish'
       setDown(arrived?s:from)
       active=p.mode==='canoe'?(arrived?b:previous):null
       if(active)hold(active)
       if(!active)tie(b)
       g.noPosition=prevNoPosition
       delay=g.time+.49;shore=checked=null
       if(arrived){
         const wet=p.mode!=='foot'
         g.sound(wet?'splash':'pier',p.x,p.z,wet?.73:.56)
         if(wet)effects.pop(p.x,p.z,.8)
         if(active)q.castOff?.()
       }
     }}
   if(!g.begin(q))return
   g.noPosition=true;crossing=q
   if(p.mode==='canoe'&&active)hold(active)
   p.mode='foot';p.grounded=false
   still()
   g.sound('board',b.x,b.z,.69)
 }
 function board(b){
   if(g.activity||distance(b,p)>6.18||p.mode==='seat'||p.mode==='canoe')return
   crossingTo(b,true,{x:b.x,z:b.z,y:0,yaw:b.yaw,mode:'canoe'})
 }
 function recall(b){
   if(g.activity||distance(b.home,p)>6.18)return
   reserve(b.id)
   board(b)
 }
 function reserve(id){
   const b=boats.find(b=>b.id===id)
   if(!b||active===b)return null
   Object.assign(b,b.home);tie(b)
   effects.pop(b.x,b.z,.81);g.sound('splash',b.x,b.z,.73)
   return b
 }
 // No need to try hundreds of individual foot positions on open water.
 // A triangle under that search circle cannot rise higher than its three
 // samples. A wooden dock is an independent surface and always eligible.
 function couldLand(){
   const a=w.grid
   if(!a?.samples)return true
   const r=4.08
   for(const d of w.decks||[])if(abs(p.x-d.x)<r+d.w*.5&&abs(p.z-d.z)<r+d.d*.5)return true
   const u=(p.x+a.half)/a.step,v=(p.z+a.half)/a.step,h=r/a.step
   const x0=max(0,Math.floor(u-h)),x1=min(a.size,Math.ceil(u+h))
   const z0=max(0,Math.floor(v-h)),z1=min(a.size,Math.ceil(v+h))
   for(let z=z0;z<=z1;z++)for(let i=z*a.row+x0,end=z*a.row+x1;i<=end;i++)if(a.samples[i]>=-.161)return true
   return false
 }
 function edge(){
   if(!checked||distance(p,checked)>.33){
     checked={x:p.x,z:p.z}
     shore=couldLand()?nearestDry(w,p,.34,4.05,g.view.yaw):null
   }
   return shore
 }
 function leave(){
   if(!active||g.activity||p.mode!=='canoe')return
   const land=edge()
   if(land)return crossingTo(active,false,{...land,mode:'foot'})
   for(const s of [1,-1]){
     const x=p.x+s*.968*cos(p.yaw),z=p.z+s*.968*sin(p.yaw),h=w.height(x,z)
     const swimming=h<-.96,y=swimming?-1.15:h
     if(h<.14&&w.clear(x,z,.31,y)){
       crossingTo(active,false,{x,z,y,yaw:g.view.yaw,mode:swimming?'swim':'foot'});return
     }
   }
   g.notice('Paddle a little closer to land')
 }
 function nearby(){
   if(crossing||g.time<delay||p.mode==='seat'||p.mode==='canoe'||p.mode!=='swim'&&!p.grounded)return
   let close=null,best=Infinity
   for(const b of boats){
     if(b.coming)continue
     const r=p.mode==='swim'?2.82:b.id==='boats'?5.36:4.43
     const d=distance(p,b),home=distance(p,b.home)
     const parked=distance(b,b.home)>6
     if(d<r&&d<best){
       best=d
       close={x:b.x,z:b.z,y:.61,id:'canoe:'+b.id,label:'Borrow',icon:'paddle',priority:19,r,run:()=>board(b)}
     }else if(b!==messenger&&parked&&home<r&&home<best){
       best=home
       close={x:b.home.x,z:b.home.z,y:.61,id:'canoe:return:'+b.id,label:'Call',icon:'paddle',priority:19,r,run:()=>recall(b)}
     }
   }
   return g.lake?.chart?.ticket?.(close)||close
 }
 function offer(){
   if(g.activity||crossing||g.time<delay)return
   if(p.mode==='canoe'&&active){
     const dry=edge()
     const shallow=w.height(p.x,p.z)>-.91
     g.offer({id:'canoe:leave',label:dry?'Step ashore':shallow?'Wade ashore':'Go for a swim',icon:dry?'foot':'wave',priority:8,run:leave})
     return
   }
   const loaner=nearby()
   if(loaner)g.offer(loaner)
 }
 function before(dt){
   delay=min(delay,g.time+.61)
   if(tow)haul()
   if(crossing){
     const q=crossing
     q.age+=dt
     const f=clamp(q.age/q.span),k=smooth(0,1,f)
     p.boardBoat=q.to?f:1-f
     p.x=mix(q.from.x,q.s.x,k);p.z=mix(q.from.z,q.s.z,k)
     p.y=mix(q.from.y,q.s.y,k)+.47*sin(PI*f)
     p.vy=(q.s.y-q.from.y)*6*f*(1-f)/q.span+1.48*cos(PI*f)/q.span
     p.yaw=yawDelta(q.from.yaw+k*yawDelta(q.s.yaw-q.from.yaw))
     p.air=q.age
     if(q.to&&!q.look){
       if(abs(g.input.lookX||0)+abs(g.input.lookY||0)>.002)q.look=true
       else{
         g.view.yaw=aim(g.view.yaw,q.s.yaw,8.7,dt)
         g.view.pitch=aim(g.view.pitch,-.354,8.1,dt)
       }
     }
     if(f>=1)g.finish()
   }else if(p.mode==='canoe'){
     if(!active)active=watch.get(loan.current)||boats.find(b=>b.id===loan.current)||boats[0]
     gunwale(w,p)
     hold(active)
   }else if(active){
     tie(active);active=null;checked=null;shore=null
   }
 }
 function update(dt){
   const eye=g.camera.position,t=g.time
   for(const b of boats){
     const riding=active===b&&!crossing,root=b.root
     const d=distance(eye,b),range=g.quality?142:89
     if(!mould&&d<range+24)build()
     const visible=d<range
     root.visible=visible
     if(!visible)continue
     if(!b.made){root.add(...hull(b).children.slice());b.made=true}
     if(riding)(b.tags??=surveyPennants(g,b))()
     const w=t*1.74+b.phase
     const roll=riding?-p.lean:.023*cos(.71*w)
     root.position.set(b.x,.014*sin(w),b.z)
     root.rotation.set(riding?p.pitch:.009*sin(1.14*w),-b.yaw-(riding?0:.019*sin(.41*w)),roll,'YXZ')
   }
   if(active&&p.mode==='canoe'&&p.paddle>.25){
     effects.wash(p,.456,.813,1.47,.481)
     if(p.stride<splash){
       const d=p.stroke*.815
       effects.pop(p.x+d*cos(p.yaw)+.86*sin(p.yaw),p.z+d*sin(p.yaw)-.86*cos(p.yaw),.34+.19*p.paddle)
     }
     splash=p.stride
   }
 }
 function trim(){
   if(active&&!crossing&&p.mode==='canoe')hold(active)
 }
 return {before,offer,update,boats,trim,leave,reserve,reserveWatch,takeWatch,nearby,call,blank,get incoming(){return tow?.b},get active(){return active}}
}

// The students who spot signals from North Light are already paddling
// when the player arrives. A raised kerosene lamp answers the keeper.
export function patrol(g,effects,boats){
 const data=[
   ['marigold','Ida','Marigold',61,-618,12,7,.167,27,C.orange,'If you see a light, it means they put the kettle on.'],
   ['blue','Aksel','Deep Blue',112,-598,13,8,-.146,13,C.blue,'On shore, I steer the library cart. Same principle.'],
   ['clover','Rina','Clover',111.83,354.8,6.41,8.22,.205,34,C.green,'Leave the gold flags on either side of your boat.']
 ]
 const sailors=data.map(([id,name,title,x,z,rx,rz,f,seed,ink,line])=>{
   return {id,name,hull:title,signalUntil:0,ink,seed,x,y:0,z,px:x,pz:z,rx,rz,f,phase:seed,line,
     mode:'canoe',stride:0,lean:0,turn:0,pitch:0,stroke:1,paddle:.73,grounded:false,yaw:0,speed:2,next:0}
 })
 const turns=takeTurns(g,effects,boats,sailors)
 function outfit(n){
   const root=hull({name:n.hull,ink:n.ink,pack:C.rope}),student=actor(n.seed)
   const brass=new Yard()
   brass.post(-.227,.158,.934,.02,1.35,C.gold)
   brass.post(-.227,1.388,.934,.109,.032,C.coal)
   brass.post(-.227,1.591,.934,.138,.113,C.tar,9,.022)
   const lamp=new T.Mesh(new T.CylinderGeometry(.077,.077,.17,9),
     new T.MeshBasicMaterial({color:C.honey}))
   lamp.position.set(-.227,1.506,.934)
   const signal=new T.Mesh(new T.SphereGeometry(.623,11,8),new T.MeshBasicMaterial(
     {color:C.honey,transparent:true,opacity:.26,depthWrite:false}))
   signal.position.copy(lamp.position)
   root.add(brass.mesh('Signal pole',plain(),false),lamp,signal)
   g.scene.add(root,student.root)
   Object.assign(n,{root,student,signal,lamp})
 }
 function update(dt){
   for(const n of sailors){
     const t=g.time,person=turns.run(n,dt)
     const lit=n.signalUntil>t
     n.distance=distance(g.camera.position,n)
     if(!mould&&n.distance<(g.quality?206:164))build()
     const visible=n.distance<(g.quality?181:139)||lit
     if(!n.root){
       if(!visible)continue
       outfit(n)
     }
     n.visible=n.root.visible=n.student.root.visible=visible
     if(!visible)continue
     n.root.position.set(n.x,.013*cos(t*1.63),n.z)
     n.root.rotation.set(n.pitch,-n.yaw,-n.lean,'YXZ')
     n.student.update(person,dt,t)
     effects.wash(n,.471,.91,1.93,.57)
     n.signal.visible=lit
     n.lamp.material.color.setHex(lit?0xfffce4:C.honey)
     n.signal.scale.setScalar(.721+.241*sin(t*12))
     if(lit&&!n.lit&&g.activity?.id?.startsWith?.('north-'))g.bark?.('Cheers, keeper!',n.x,1.63,n.z)
     n.lit=lit
     if(n.next<t){
       n.next=t+.44
       effects.ring(n.x,n.z,1.14,-n.yaw-.986,1.972,.53,1.33)
     }
   }
 }
 update(0)
 return {update,offer:turns.offer,sailors}
}
