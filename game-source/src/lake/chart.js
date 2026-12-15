// A folded copy of the club's lake chart lives with each loan canoe.
// The locations and bearings are surveyed again wherever the boat lands.
import * as T from '../vendor/three.module.js'
import {Boards,PI,TAU,atan2,sin,cos,smooth,mix,blend,clamp,rng,painted,aim,distance,colours as C} from './kit.js'
import {drafting,plotCourse} from './draft.js'
import {slips} from './landings.js'
import {landings} from './boats.js'
import {polar} from '../shore.js'

const W=1024,H=1112
const sheet=0xf7e7bf,cream='#fff0c9',ink='#14363a',red='#a63422',ocean='#92c6c6',gold='#f8af2b'
const u=x=>492+.558*x,v=z=>536+.558*z
const vaneX=898,vaneY=962
const marks=[[42,256,193],[709,145,244],[49,863,309]]
function imprint(c,w,sites,p,stamps,goal){
 const rand=rng('Signals from the shipping lanes')
 function type(x,y,s,text,colour=ink,width=490,font='Graduate,serif'){
    c.font=s+'px '+font;c.fillStyle=colour;c.textAlign='center';c.fillText(text,x,y,width)
 }
 function line(colour,size,...pts){
    c.strokeStyle=colour;c.lineWidth=size;c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.stroke()
 }
 function shape(colour,...pts){
    c.fillStyle=colour;c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.fill()
 }
 function dot(x,y,r,k){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=k;c.fill()
 }
 function block(x,y,width,h,col){
    c.fillStyle=col;c.fillRect(x,y,width,h)
 }
 function star(x,y,k,col){
    const points=[]
    for(let i=0;i<8;i++){
       const a=PI*i/4,r=i%2?k*.266:k
       points.push(x+sin(a)*r,y+cos(a)*r)
    }
    shape(col,...points)
 }
 block(0,0,W,H,cream)
 block(29,111,966,838,ocean)
 // Latitude rules, deckled waves and contour soundings.
 c.save();c.beginPath();c.rect(29,111,966,838);c.clip()
 for(let i=-9;i<=9;i++){
    line('#42757660',1.67,u(i*100),110,u(i*100),952)
    line('#42757660',1.67,26,v(i*100),998,v(i*100))
 }
 for(let i=0;i<367;i++){
    const x=W*rand(),y=108+860*rand()
    line('#f8f3d67e',1+rand()*2,x,y,x+6,y-2,x+11,y,x+17,y-1)
 }
 function loop(offset){
    const pts=[]
    for(let j=0;j<=789;j++){
      const [x,z]=polar(j*TAU/789,offset)
      pts.push(u(x),v(z))
    }
    return pts
 }
 for(let i=0;i<3;i++)line(i===2?'#629f99':'#47868d83',i===2?4:1.5,...loop(-77+24*i))
 line(cream,11,...loop(0))
 shape('#94ad70',...loop(0));line(ink,4,...loop(0))
 c.save();c.clip()
 const contour=loop(35)
 shape('#5b8864',...contour)
 for(const b of w.paths||[]){
    if(b.entry||!b.points?.length)continue
    const pts=[]
    for(const [x,z] of b.points)pts.push(u(x),v(z))
    line('#e5d0a869',2.76,...pts)
 }
 for(let j=0;j<216;j++){
    const x=157+rand()*670,y=165+rand()*780
    if((x-496)**2+(y-524)**2<36700||rand()<.11)continue
    for(let t=0;t<3;t++){
      const h=8+rand()*13,a=x+t*9,b=y+rand()*10
      shape('#254f45b2',a,b-h,a-.4*h,b,a+.4*h,b)
    }
 }
 for(const b of w.buildings||[]){
    const size=Math.min(11,b.w*.43)
    if(!(size>1.24))continue
    c.save();c.translate(u(b.x),v(b.z));c.rotate(-b.rot);block(-size/2,-size/2,size,size,ink);c.restore()
 }
 c.restore()
 // Marks on the paper stay orientated north, whatever the camera does.
 c.setLineDash([5,10]);line('#61412eaa',4.25,...loop(-23));c.setLineDash([])
 c.restore()
 for(const [id,,x,z] of landings){
    const slip=slips.find(s=>s.id===id),mark=stamps['survey:'+id]
    const X=u(x),Y=v(z)
    dot(X,Y,16,cream);dot(X,Y,14,ink)
    if(slip){
       // Four copper studs to match those on the cane seat.
       dot(X,Y,11,mark?gold:'#658885')
       if(mark)dot(X,Y,7,'#'+slip.hull.toString(16))
       else star(X,Y,9,cream)
    }else dot(X,Y,7,cream)
 }
 c.save();c.translate(478,559);c.rotate(-.112)
 type(2,3,77,'Bellwether',ink,363,'Yellowtail,cursive')
 type(0,0,77,'Bellwether',cream,363,'Yellowtail,cursive')
 type(11,40,24,'LAKE SUPERIOR',cream,224)
 c.restore()
 if(goal)plotCourse(c,w,p,goal,u,v)
 for(const t of sites){
    const [x,y,width]=marks[t.i],X=u(t.rock.x),Y=v(t.rock.z)
    const bearing=(Math.round(180*atan2(t.rock.x-p.x,p.z-t.rock.z)/PI)+360)%360
    const metres=Math.round(distance(t.rock,p))
    const head=metres<11?'A S H O R E':('00'+bearing).slice(-3)+'°  /  '+metres+' m'
    const col='#'+t.ink.toString(16)
    line(cream,8,x+width*.5,y+47,X,Y)
    line(ink,3,x+width*.5,y+47,X,Y)
    block(x-4,y-4,width+8,77,ink)
    block(x,y,width,69,cream)
    type(x+width*.5,y+29,28,t.name.toUpperCase(),col,width-11,'Alfa,serif')
    type(x+width*.5,y+58,25,head,ink,width-12)
    if(stamps[t.stamp]){
       dot(x+width,y,22,ink);dot(x+width,y,18,gold)
       line(ink,5,x+width-11,y,x+width-3,y+8,x+width+11,y-8)
    }
    dot(X,Y,13,cream);dot(X,Y,9,col)
    line(ink,5,X,Y+2,X,Y-58)
    shape(col,X+2,Y-58,X+51,Y-54,X+39,Y-40,X+49,Y-28,X+2,Y-28)
    if(!t.i)shape(gold,X+21,Y-56,X+8,Y-32,X+34,Y-32)
    else if(t.i===1)star(X+21,Y-42,14,gold)
    else for(let i=0;i<3;i++)block(X+7+i*9,Y-48+i%2*8,8,8,cream)
 }
 const X=u(p.x),Y=v(p.z)
 dot(X,Y,22,cream);dot(X,Y,17,red);dot(X,Y,7,cream)
 for(const r of [29,22]){
    c.beginPath();c.arc(X,Y,r,0,TAU);c.strokeStyle=red;c.lineWidth=2.2;c.stroke()
 }
 type(483,87,54,'LAKE CHART',ink,445,'Alfa,serif')
 type(134,81,35,'Nº 3',red,104);type(766,81,25,'PADDLE CLUB',red,211)
 shape(ink,911,92,932,20,957,92,934,72)
 shape(red,932,20,934,72,911,92)
 dot(99,183,53,cream);star(99,198,32,ink);star(99,198,15,red)
 type(99,160,25,'N',ink,40)
 block(29,949,966,134,ink)
 c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(29,110,966,838)
 dot(84,985,18,cream);dot(84,985,14,red);dot(84,985,6,cream)
 type(187,999,26,'YOU',cream,106)
 type(501,1002,39,'Pick a port or a flag',cream,486,'Alfa,serif')
 type(428,1050,30,'Hoist all three flags',gold,635,'Graduate,serif')
 dot(vaneX,vaneY,92,ink);dot(vaneX,vaneY,78,cream)
 for(let i=0;i<16;i++){
    const a=i*PI/8,x=Math.sin(a),y=Math.cos(a),r=i%4?64:57
    line(ink,i%4?1.75:4,vaneX+r*x,vaneY+r*y,vaneX+76*x,vaneY+76*y)
 }
 type(vaneX,1059,23,'WIND',cream,133)
 c.strokeStyle=ink;c.lineWidth=2.2;c.strokeRect(17,17,W-34,H-34)
 for(let i=0;i<19843;i++){
   block(rand()*W,rand()*H,rand()*4+.3,.5+rand()*1.52,i%3?'#5d492411':'#fff2d131')
 }
 for(const x of [256,768]){
   block(x-5,3,6,H-6,'#3c2d181e')
   block(x+1,3,4,H-6,'#fff1d84a')
 }
}
export function marinePrint(w,sites,p,stamps={}){
 return painted(W,H,c=>imprint(c,w,sites,p,stamps))
}
const wharves={boats:'Paddle Club',field:'Outpost Eight',eastFloat:'Skipper School',hut:'Bathers Union',keeper:'Fog Signal'}
function destinations(sites){
 const goals=landings.map(([id,name,x,z])=>({x,z,id:'slip.'+id,name:wharves[id]||slips.find(s=>s.id===id)?.name||name,X:u(x),Y:v(z)}))
 for(const s of sites)goals.push({id:s.stamp,x:s.x,z:s.z,y:s.y,name:s.name,X:u(s.rock.x),Y:v(s.rock.z),box:marks[s.i]})
 return goals
}
function chartbook(g,sites,ticket){
 const w=g.world,p=g.player,root=new T.Group()
 const paper=marinePrint(w,sites,p,g.profile.stamps)
 const stock={side:T.DoubleSide,fog:false,toneMapped:false,transparent:true,depthTest:false,depthWrite:false}
 const material=new T.MeshBasicMaterial({...stock,map:paper,color:paper?0xffffff:sheet})
 const panel=(lo,hi,pivot)=>{
    const b=new Boards(),x=lo-pivot,y=H/W*.5,u=hi-pivot
    b.quad([x,-y,0],[u,-y,0],[u,y,0],[x,y,0],0xffffff,[lo,0,hi,1])
    const leaf=b.mesh('The three flags',material)
    leaf.position.x=pivot-.5
    leaf.renderOrder=2140
    root.add(leaf)
    return leaf
 }
 const mid=panel(.25,.75,.5)
 const port=panel(0,.25,.25),starboard=panel(.75,1,.75)
 // An amber weather vane sits over the printed compass, turning with
 // the real wind. Her brass spindle keeps the paper from flying away.
 const needle=new Boards()
 needle.quad([-.008,-.051,0],[.008,-.051,0],[.008,.028,0],[-.008,.028,0],0x193635)
 needle.quad([0,.06,0],[-.023,.01,0],[0,.022,0],[.023,.01,0],0xba3225)
 needle.quad([0,-.014,0],[.015,0,0],[0,.014,0],[-.015,0,0],C.honey)
 const arrow=needle.mesh('Running wind',new T.MeshBasicMaterial({...stock,vertexColors:true}))
 arrow.position.set(vaneX/W-.75,(H*.5-vaneY)/W,.004)
 arrow.renderOrder=2142
 starboard.add(arrow)
 root.name='Soundings • Paddle Club'
 g.scene.add(root)
 const compass=drafting(g,paper,stock,[port,mid,starboard],W,H,destinations(sites),u,v)
 compass.load(ticket)
 let clear=false,zoom=0,dx=0,dy=0
 function load(ticket){
    clear=false;zoom=dx=dy=0
    if(!paper)return
    const c=paper.image.getContext('2d')
    imprint(c,w,sites,p,g.profile.stamps)
    paper.needsUpdate=true
    compass.load(ticket)
 }
 function update(age,dt){
    const t=g.time,c=g.camera
    const up=smooth(0,.317,age)
    const half=smooth(.19,.456,age)
    const late=smooth(.25,.602,age)
    const aspect=c.aspect
    const high=2*.513*Math.tan(c.fov*PI/360)
    // Look closer with the walking stick. Ignore a held approach until
    // the player first lets go. Release to see the whole sheet again.
    const x=g.input.x||0,y=g.input.z||0,magnitude=Math.hypot(x,y)
    if(magnitude<.16)clear=true
    compass.update(age,dt,clear?x:0,clear?y:0)
    const inspect=clear?smooth(.45,.76,age)*smooth(.16,.81,magnitude):0
    zoom=blend(zoom,inspect,10,dt)
    dx=blend(dx,clamp((compass.x-W*.5)/316,-1,1)*inspect,10,dt)
    dy=blend(dy,clamp((H*.5-compass.y)/321,-1,1)*inspect,10,dt)
    const width=Math.min((g.touch&&aspect>1?.691:.704)*high,.899*aspect*high)*(1+zoom*(g.touch?.864:.58))
    const rise=.018+.0085*sin(2.34*t)
    const bounce=.049*sin(up*PI)
    root.position.set(.04*(1-up)-width*.227*dx,high*(rise*up+bounce-.79*(1-up))-width*.242*dy,-.513)
    root.position.applyQuaternion(c.quaternion).add(c.position)
    root.quaternion.copy(c.quaternion)
    root.scale.setScalar(width)
    root.rotateZ(.138*(1-up)-.0095+.0084*sin(1.81*t))
    root.rotateX(-.73*(1-up)-.038+.0134*cos(2.19*t))
    port.rotation.y=mix(PI-.012,.071,half)
    starboard.rotation.y=mix(-PI+.011,-.088,late)
    const wx=g.wind?.x??.72,wz=g.wind?.z??.37
    arrow.rotation.z=aim(arrow.rotation.z,-atan2(wx,-wz)+.05*sin(t*3.43),6.2,dt)
    arrow.visible=late>.713
 }
 return {root,update,load,compass,get zoom(){return zoom}}
}
export function charts(g,sites){
 const p=g.player
 let book,active
 function read(ticket){
    if(active||g.activity||distance(ticket,p)>(ticket.r||4.43)||!p.grounded||p.mode!=='foot')return
    const a={id:'lake-chart',ticket,yaw:g.view.yaw,pitch:g.view.pitch,exclusive:true,noJump:true,freeze:true,start:g.time,
      stop(){
        active=null
        if(book)book.root.visible=false
        if(p.gesture==='read')p.gesture=''
        g.sound('page',p.x,p.z,.63)
      }}
    if(!g.begin(a))return
    if(book)book.load(ticket)
    else book=chartbook(g,sites,ticket)
    a.job={touch:book.compass.touch}
    p.gesture='read';p.gestureEnd=g.time+240
    active=a
    book.root.visible=true
    g.sound('page',p.x,p.z,.82)
 }
 function ticket(o){
   if(!o||g.activity||p.mode!=='foot'||!p.grounded||!sites.length)return o
   o.secondary={label:'Lake chart',icon:'map',run:()=>read(o)}
   return o
 }
 function offer(){
    if(!active)return
    const next=active.ticket
    const goal=book.compass.goal
    g.offer({id:'chart:launch',label:goal?.name||next.label,icon:goal?'plane':next.icon,priority:98,
      run(){
         const o=book.compass.prepare()
         g.finish();next.run()
         if(o&&g.activity?.id==='embark')g.activity.castOff=()=>{
           g.navigate(o)
           if(g.nav)Object.assign(g.nav,{fromMap:true,lakeInk:o.lakeInk})
         }
      },
      secondary:{label:'Fold',icon:'book',run:()=>g.finish()}})
 }
 function update(dt){
   if(active)book.update(g.time-active.start,dt)
 }
 function before(){
   if(!active)return
   g.view.yaw=active.yaw;g.view.pitch=active.pitch
 }
 // A returning paddler already knows which flag they picked. Reuse
 // the folded guide's canvas and draw from the boat's current position.
 function reprint(c,width,height,nav){
   const goal=destinations(sites).find(q=>q.id===nav.id)
   if(!goal||distance(nav,goal)>.2)return false
   c.save()
   c.scale(width/W,height/H)
   imprint(c,g.world,sites,p,g.profile.stamps,goal)
   c.restore()
   return true
 }
 return {offer,before,update,ticket,reprint,get active(){return active},get zoom(){return active?book.zoom:0}}

}
