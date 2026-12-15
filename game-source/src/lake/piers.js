import * as T from '../vendor/three.module.js'
import {answers} from './replies.js'
import {slips} from './landings.js'
import {PI,TAU,sin,cos,max,min,abs,distance,rng,Boards,Yard,painted,label,lettering,plain,colours as C} from './kit.js'

// Pare away the intersections first. A finger pier and a crosspiece
// share neither a plank nor a face, including at the distant shoreline.
function sections(decks){
 const pieces=[]
 for(const b of decks){
   let left=[[b.x-b.w/2,b.x+b.w/2,b.z-b.d/2,b.z+b.d/2,b.w<b.d]]
   for(const [x0,x1,z0,z1] of pieces){
     const next=[]
     for(const area of left){
       const [u,v,a,b,along]=area
       if(x1<=u||x0>=v||z1<=a||z0>=b){next.push(area);continue}
       const i=max(x0,u),j=min(x1,v)
       if(u<i)next.push([u,i,a,b,along])
       if(j<v)next.push([j,v,a,b,along])
       if(a<z0)next.push([i,j,a,z0,along])
       if(z1<b)next.push([i,j,z1,b,along])
     }
     left=next
   }
   pieces.push(...left)
 }
 return pieces
}
function* stock(){
 const w=1024,h=512
 const map=painted(w,h)
 if(map){
   const c=map.image.getContext('2d')
   const rand=rng(1901)
   c.fillStyle='#efe3cb';c.fillRect(0,0,w,h)
   for(let i=0;i<8;i++){
     const y=i*64+32,k=119+rand()*786,r=5+rand()*12
     for(let j=0;j<62;j+=2){
       c.beginPath()
       const side=j-31,off=rand()*4
       for(let x=-1;x<w+29;x+=abs(x-k)<56?7:26){
         const knot=r*Math.exp(-(((x-k)/34)**2+((side-4)/11)**2))
         c.lineTo(x,y+side+Math.sin(x*.048+off)*.87+knot*Math.sign(side-4)+rand()*.56)
       }
       c.lineWidth=rand()*2.49+.67
       c.strokeStyle=rand()<.63?'rgba(68,37,20,.112)':'rgba(255,246,222,.27)'
       c.stroke()
     }
     c.fillStyle='#71412c'
     c.beginPath();c.ellipse(k,y+3,r,.47*r,.01,0,TAU);c.fill()
     c.strokeStyle='#bc916a';c.lineWidth=1.7;c.stroke()
     for(let j=0;j<54;j++){
       c.fillStyle=rand()<.28?'rgba(255,245,231,.35)':'rgba(41,23,20,.19)'
       c.fillRect(rand()*w,y-30+rand()*61,rand()*36,.3+rand())
     }
     for(const side of [-1,1]){
       c.fillStyle='rgba(45,24,12,.59)';c.fillRect(0,y+side*31-1,w,2)
       c.fillStyle='rgba(245,233,207,.84)';c.fillRect(0,y+side*29-1,w,2)
       for(let j=0;j<5;j++){
         const x=13+j*249
         c.fillStyle='#3c3c3a';c.beginPath();c.arc(x,y+side*19,2.9,0,TAU);c.fill()
         c.fillStyle='#cbae89';c.fillRect(x-2,y+side*19-2.6,4.1,1.5)
       }
     }
     yield
   }
 }
 return map
}

function planks(w){
 const dry=new Boards(),under=new Boards(),R=rng('Tuck • pressure-treated')
 const colours=[0xd6996d,0xd19062,0xdba575,0xebbf8d,0xba835c,0xdaa278,0xd4a979]
 for(const [x0,x1,z0,z1,along] of sections(w.decks)){
   const length=along?z1-z0:x1-x0,width=along?x1-x0:z1-z0
   const n=Math.ceil(length/.268),pitch=length/n
   const p=(u,v,y)=>along?[x0+u,y,z1-v]:[x0+v,y,z0+u]
   under.quad(p(0,0,1.106),p(width,0,1.106),p(width,length,1.106),p(0,length,1.106),0x473a2d)
   for(let j=0;j<n;j++){
     const a=j*pitch+.005,b=(j+1)*pitch-.005
     const y=1.134+.0016*R(),i=Math.floor(8*R())
     const low=.125*i+.001,top=.125*(i+1)-.001
     dry.quad(p(0,a,y),p(width,a,y),p(width,b,y),p(0,b,y),colours[Math.floor(R()*colours.length)],[0,low,1,top])
   }
   const l=1.13,b=.747
   for(const [s,t,u,v] of [[0,0,width,0],[width,0,width,length],[width,length,0,length],[0,length,0,0]]){
     for(const [a,h,c] of [[b,1.032,0x583629],[1.032,l,0xa5684a]]){
       // Adjacent sections can share a side. Their opposite normals face
       // the two spaces under the walk and never share a top surface.
       under.quad(p(s,t,a),p(u,v,a),p(u,v,h),p(s,t,h),c)
     }
   }
 }
 return [dry.mesh('Tuck • weathered fir',new T.MeshLambertMaterial({color:0xe4d9c6,vertexColors:true})),under.mesh('Tuck • timber joists',plain())]
}

function rack(a,x,y,z,turn){
 a.at(x,y,z,[0,turn,0],()=>{
   for(const d of [-1,1]){
     a.box(.62*d,.688,0,.086,1.38,.123,C.spruce)
     a.box(.62*d,.062,0,.141,.107,.616,C.oak)
   }
   a.box(0,.276,0,1.29,.145,.217,C.pine)
   a.box(0,1.19,0,1.32,.115,.163,C.light)
   for(let j=0;j<5;j++){
     const x=(j-2)*.238
     a.at(x,0,.136,[.047*j-.072,0,-.042+.029*j],()=>{
       const h=1.62+.09*(j%2)
       a.rail([0,.42,0],[0,h,0],.021,C.rope)
       a.rail([-.062,h,0],[.062,h,0],.027,C.oak)
       a.section(0,.07,0,j%2?C.red:C.spruce,[[0,.026,.009],[.031,.067,.015],[.14,.081,.018],[.28,.062,.015],[.44,.02,.018]],10)
       a.box(0,.228,0,.147,.052,.039,C.ivory,.013)
     })
   }
 })
}
function signs(a,print,x,z,index,rot,w=1.9){
 a.at(x,1.13,z,[0,rot,0],()=>{
   a.post(0,0,0,.081,2.39,C.pine,9,.071)
   a.post(0,0,0,.104,.165,C.coal)
   a.post(0,2.366,0,.099,.052,C.gold)
   a.stud(0,2.453,0,.074,C.honey)
   a.box(0,2.086,0,w+.08,w*.25+.084,.164,C.oak,.016,18)
   a.box(0,2.07+w*.125,.008,w+.161,.056,.212,C.pine)
   a.rail([-.59,1.85,0],[0,1.37,0],.028,C.coal)
   a.rail([.59,1.85,0],[0,1.37,0],.028,C.coal)
   a.lifeRing(0,.933,.118,.249)
 })
 for(const side of [-1,1])label(print,index,x+.085*side*sin(rot),3.216,z+.085*side*cos(rot),w,rot+(side<0?PI:0))
}

function* dress(w,root){
 const a=new Yard(),bits=new Yard(),letter=new Boards()
 const rand=rng('Tuck • soundings')
 function post(x,z,high){
   const depth=w.land(x,z)
   if(depth>.75)return
   const bottom=max(-9,depth-.17),y=high?1.58+rand()*.25:.87
   a.post(x,bottom,z,.124,y-bottom,C.pine,8,.115)
   a.post(x,-.17,z,.132,.396,C.tar,8,.125)
   if(!high)return
   a.post(x,1.1,z,.134,.116,C.oak)
   a.post(x,y-.129,z,.127,.112,C.ivory)
   a.post(x,y-.031,z,.128,.047,C.coal)
   if(rand()>.39)bits.coil(x,y-.263,z,.129,3)
 }
 for(const b of w.decks){
   const axis=b.d>b.w
   const length=max(b.d,b.w),n=Math.ceil(length/4.7)
   for(let j=0;j<=n;j++)for(const side of [-1,1]){
     const along=(j/n-.5)*(length-.43)
     const x=b.x+(axis?side*(b.w*.5-.166):along)
     const z=b.z+(axis?along:side*(b.d*.5-.166))
     const clear=!w.insideDock(x+(axis?side*.43:0),z+(axis?0:side*.43))
     const lane=abs(x-47.5)<.46&&abs(z-325)<4.1||
       abs(x-86.5)<.54&&abs(z-309)<3.4||
       abs(z-342)<.54&&abs(x-64)<1.89||z>347
     post(x,z,clear&&!lane&&j%2===0)
     if(side===1&&j%4===3)yield
   }
   yield
 }
 signs(a,letter,42.91,321.27,0,PI+.29)
 yield
 signs(a,letter,82.13,305.43,1,PI-.15)
 yield
 signs(a,letter,43.01,339.15,2,PI+.28)
 yield
 signs(a,letter,67.85,331.14,3,PI-.27,1.74)
 yield
 const moorings=a.mesh('Moorings',plain(),false)
 yield
 root.add(moorings,letter.mesh('Copperplate',lettering()))
 yield 'moored'
 rack(bits,82.16,1.13,307.75,PI*.5)
 yield
 for(const [x,z] of [[47,321.33],[47,328.86],[64.76,318.46],[82.3,315.55],[64.97,295.05],[43.04,346.85]]){
   bits.bollard(x,1.13,z)
   bits.coil(x,1.174,z,.102)
   yield
 }
 // Boarding stripe on the ferry pier. Ladders remain clear of both
 // gangways. The old plunge ladder is polished bright on the upper rungs.
 for(const side of [-1,1]){
   for(let j=0;j<5;j++)bits.at(46.95,1.142,325+side*(.36+.29*j),[0,.31*side,0],()=>{
     bits.box(0,0,0,.821,.009,.119,j%2?C.honey:C.ivory,.002)
   })
 }
 for(const [x,z,rot] of [[66.84,342,0],[68.5,324,PI*.5],[42.5,334,-PI*.5],[84,318,0]]){
   bits.at(x,0,z,[0,rot,0],()=>{
     for(const d of [-1,1]){
       const u=.413*d
       bits.pipe([[u,1.12,-.68],[u,1.578,-.68],[u,1.716,-.573],[u,1.79,-.353],[u,1.79,.021],[u,1.698,.18],[u,1.5,.223],[u,-.53,.223]],.037,C.silver,8)
       bits.post(u,1.128,-.68,.063,.044,C.coal)
     }
     for(let j=0;j<5;j++)bits.rail([-.415,.946-j*.28,.223],[.415,.946-j*.28,.223],.036,j===0?C.honey:C.silver,8)
   })
   yield
 }
 for(let j=0;j<3;j++){
   const y=1.262+.251*j
   bits.box(46.916,y,341.25,.579,.224,.439,j%2?C.spruce:C.pine)
   bits.box(46.916,y+.115,341.25,.602,.042,.458,C.oak)
   bits.box(46.916,y+.027,341.024,.147,.06,.031,C.gold)
 }
 const small=bits.mesh('Hawser, ladder and paddles',plain(),false)
 root.add(small)
 return small
}

// From the quad only the long timbers cover a pixel. Keep their exact
// positions at every distance and mill the smaller pieces as you approach.
export function piers(g){
 const w=g.world,root=new T.Group(),dock={x:49,z:315}
 const main=new T.Group()
 const home={decks:w.decks.filter(d=>d.z>267&&d.z<361&&d.x>4&&d.x<95)}
 const [wood,under]=planks(home)
 const marks=[]
 const fingers=slips.map(s=>{
   const dock=w.decks.find(b=>Math.abs(b.x-s.x-s.a*s.d*.5)<.01&&Math.abs(b.z-s.z-s.b*s.d*.5)<.01)
   if(!dock)return null
   const group=new T.Group()
   group.name=s.name
   const [teak,ledge]=planks({decks:[dock]})
   const cols=[0xd4bdb4,0xe8cf9d,0xdebca3,0xd7ad81]
   teak.material.color.setHex(cols[s.i])
   group.add(teak,ledge);g.scene.add(group)
   marks.push({...s.way(0,s.d-.66),id:s.id,name:s.name,icon:'paddle',kind:'canoe',y:1.13})
   return {s,dock,group,teak}
 }).filter(Boolean)
 const reply=answers(g,fingers)
 root.name='Tuck Harbour • 1878'
 root.add(wood,under,main)
 g.scene.add(root)
 let job,moored=false,small,grain=stock()
 function update(dt=0){
   reply.update(dt)
   const d=distance(g.camera.position,dock)
   root.visible=d<(g.quality?425:318)
   let adjacent=false
   for(const f of fingers){
      const len=distance(g.camera.position,f.dock)
      f.group.visible=len<(g.quality?368:247)
      if(len<141)adjacent=true
      if(!grain&&!f.teak.material.map&&wood.material.map){
         f.teak.material.map=wood.material.map
         f.teak.material.needsUpdate=true
      }
   }
   if(!root.visible&&!adjacent)return
   // Dress a few piles per frame on approach. Resume inside the harbour
   // and the same iterator runs to completion before the first close view.
   if(!small&&d<(moored?149:279)){
     job??=dress({decks:home.decks,land:w.land,insideDock:w.insideDock},main)
     do{
       const step=job.next()
       if(step.done){small=step.value;job=null;break}
       if(step.value==='moored')moored=true
     }while(d<(moored?71:151))
   }
   main.visible=d<231
   if(grain&&(d<188||adjacent)){
     do{
       const step=grain.next()
       if(step.done){
         grain=null
         const m=wood.material
         m.map=step.value
         if(m.map){m.color.setHex(0xffffff);m.needsUpdate=true}
         break
       }
     }while(d<91)
   }
   if(small)small.visible=d<108
 }
 update()
 return {root,update,marks,fingers,offer:reply.offer,answer:reply.answer}
}
