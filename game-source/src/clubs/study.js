// A different diversion at each study desk. No timer and no cost to
// erase a move or put a sketch away while you explore the island.
import {clamp,smooth,mix,rng} from '../shore.js'
import {mat,compass,shuffle} from './boards.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {loon} from '../insignia.js'
import {relief} from './pages.js'
const {sin,cos,PI,min,max,floor,round,abs,hypot,sign}=Math
const mint='#58ceae',blue='#1f3153',slate='#25434d'
const sides=[1,2,4,8],turn=[-3,1,3,-1],turnBack=[4,8,1,2]
const nets=[
 [6,10,12,5,6,9,1,3,8],
 [6,12,4,1,7,9,2,11,8]
]
const twist=(n,k)=>((n<<k)|(n>>4-k))&15
const matches=(i,j)=>!(j===1&&i%3===2||j===3&&i%3===0)
export function flood(list){
 const linked=new Set([4])
 for(const i of linked){
   for(let j=0;j<4;j++)if((list[i]&sides[j])&&matches(i,j)){
     const hop=i+turn[j]
     if(list[hop]&turnBack[j])linked.add(hop)
   }
 }
 return linked
}
function wireRoom(ctx,kind){
 const {g,s,a,reward,finish}=ctx
 const circuit=kind==='eden'
 const pad=mat(ctx,.727,.697,circuit?ink:'#dc9865',744,.14,-.135)
 const {sheet,k}=pad
 const n=circuit?0:1,start=nets[n]
 const solution=start.slice()
 const tiles=start.map((m,i)=>twist(m,(i*(3+n)+n+1)%4))
 const art=[]
 const nav=compass(g)
 let selected=0,dirty=true,attempts=0,warm=flood(tiles),solved=false
 for(let j=0;j<9;j++){
   const x=(j%3-1)*.222,z=(floor(j/3)-1)*.209-.135
   const base=k.box(x,.16,z,.201,.036,.192,wood)
   const face=k.face(x,.18,z,.198,.188,186,186,true)
   const light=k.coin(x,.188,z,.029,.016,gold)
   const bulb=k.round(x,.207,z,.019,.023,.019,sky)
   art.push({base,face,light,bulb,x,z})
 }
 const title=circuit?'The hydro bill':'All nine taps'
 function refresh(){
   warm=flood(tiles)
   art.forEach(({base,face,light,bulb},i)=>{
    const on=warm.has(i),source=i===4
    base.material=k.paint(i===selected?gold:wood,true)
    bulb.material=k.paint(source?brick:on?circuit?oat:'#7bf4ff':ink,true)
    light.material=k.paint(on?circuit?gold:'#2c89a2':wood,true)
    face.draw(c=>{
     const tone=circuit?'#183041':'#a26546'
     c.fillStyle=i===selected?gold:tone;c.fillRect(0,0,186,186)
     c.fillStyle=tone;c.fillRect(7,7,172,172)
     for(let j=0;j<4;j++){
      if(!(tiles[i]&sides[j]))continue
      const x=93+sin(j*PI/2)*93,y=93-cos(j*PI/2)*93
      wire(c,93,93,x,y,33,ink)
      wire(c,93,93,x,y,22,on?circuit?gold:'#87cbd4':'#b88a70')
      wire(c,89,90,x-6,y-6,4,on?oat:wood)
     }
     disc(c,93,93,26,wood)
     if(source)disc(c,93,93,39,brick)
    })
   })
   dirty=false
   a.brief={title,stat:warm.size+' / 9',sub:circuit?'Power every light':'Connect the syrup pipes'}
 }
 refresh()
 function rotate(i=selected){
  if(solved)return
  attempts++
  selected=i;tiles[i]=twist(tiles[i],1)
  refresh()
  g.sound(circuit?'chain':'chink')
  if(warm.size===9){
    reward(circuit?'art':'wild',50,4,circuit?'Back on the grid':'Sugaring off',null,10)
    solved=true;finish(1.3)
  }
 }
 function next(){selected=(selected+1)%9;dirty=true;g.sound('focus')}
 return {...pad,tiles,solution,update(dt){
   const l=nav(dt,selected)
   if(l!==selected){selected=l;dirty=true}
   if(dirty)refresh()
   for(let i=0;i<9;i++)art[i].bulb.scale.y=.023+(warm.has(i)?.007*sin(g.time*5+i):0)
 },point(x,y){rotate(clamp(floor(x*3),0,2)+clamp(floor(y*3),0,2)*3)},controls:()=>[choice('Rotate','gear',()=>rotate()),choice('Next','arrow',next)]}
}

const puzzles=[
 ['Maple', 'Underfoot in October', [4,1,3,0,2]],
 ['Canoe', 'Share one at the harbour', [1,4,3,0,2]],
 ['Goose', 'Has tenure. Hisses.',[1,3,0,4,2]],
 ['Loons', 'Tuck Harbour duet', [1,4,0,3,2]],
 ['Stars', 'Count them on the Shield',[4,2,1,0,3]]
]
function shelf(ctx){
 const {g,a,s,reward,finish}=ctx
 const id=(g.profile.records.words||0)%puzzles.length
 const [title,hint,order]=puzzles[id]
 const answer=title.toUpperCase()
 const letters=order.map(i=>answer[i])
 const pad=mat(ctx,.81,.657,ink,810,.162,-.163)
 const {sheet,k}=pad
 const turns=compass(g,5,1)
 const tiles=[]
 let selected=0,held=-1,done=false,readout=-1
 sheet.draw(c=>{
  relief(c,44,47,722,191,id+2)
  labels(c,hint,405,293,'52px Yellowtail',oat,690)
  labels(c,'WREN   •   BOOK REPAIR',405,590,'31px Graduate',gold,720)
 })
 for(let i=0;i<5;i++){
   const x=(i-2)*.14
   const f=k.face(x,.225,-.043,.114,.162,135,196,true)
   const block=k.box(x,.196,-.043,.129,.046,.179,wood)
   tiles.push({block,f})
 }
 function refresh(){
   for(let i=0;i<5;i++){
     const {block,f}=tiles[i]
     const c=held===i?gold:letters[i]===answer[i]?mint:oat
     block.material=k.paint(selected===i?gold:wood,true)
     f.draw(ctx=>{
       ctx.fillStyle=c;ctx.fillRect(0,0,135,196)
       ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(9,9,117,178)
       labels(ctx,letters[i],68,100,'88px Alfa',ink,95)
     })
   }
   readout=selected
   a.brief={title:'Loose type',stat:letters.filter((v,i)=>v===answer[i]).length+' / 5',sub:held<0?'Pick two letters':'Swap with another'}
 }
 function pick(i){
   if(done)return
   selected=i;g.sound('page')
   if(held===-1)held=i
   else{
    const q=letters[held];letters[held]=letters[i];letters[i]=q;held=-1
   }
   refresh()
   if(letters.join('')===answer){
    g.profile.records.words=(g.profile.records.words||0)+1
    reward('art',30,2,title+' · rebound',s.id+answer,3)
    done=true;finish(1.24)
   }
 }
 function update(dt){
    selected=turns(dt,selected)
    if(readout!==selected)refresh()
    for(let i=0;i<5;i++){
      const {block,f}=tiles[i],dy=i===held?.055+.01*sin(g.time*4):selected===i?.019:0
      block.position.y=.197+dy;f.obj.position.y=.223+dy
    }
 }
 return {...pad,letters,answer,update,point(x,y){if(y>.37)pick(clamp(round((x-.5)*.81/.14)+2,0,4))},controls:()=>[
   choice(held<0?'Pick up':'Swap','pick',()=>pick(selected)),choice('Next','arrow',()=>{selected=(selected+1)%5;g.sound('focus')})
 ]}
}

// Lark House. One continuous pencil stroke, including the two feet.
// Students have marked the starting point on their copy of the sky.
const stars=[[178,494],[360,342],[560,497],[360,579],[200,221],[357,111],[539,220]]
export const flight=[0,1,2,3,0,4,5,6,2]
function starMap(ctx){
 const {g,a,s,reward,finish}=ctx
 const pad=mat(ctx,.775,.755,blue,744,.109,-.131)
 const st=stars.map(([x,y],i)=>({x,y,i}))
 const edges=flight.slice(1).map((n,j)=>[flight[j],n])
 const steps=[0],used=new Set()
 const {sheet,k}=pad
 let which=0,options=[1,3,4],hold=0
 const rngs=rng('swan')
 const milky=Array.from({length:187},()=>[rngs()*744,rngs()*725,.74+1.7*rngs()])
 const anchors=st.map(({x,y})=>k.round(.775*(x/744-.5),.139,.755*(y/725-.5)-.131,.015,.014,.015,oat))
 const aim=()=>options[which]??0
 function redraw(){
   sheet.draw(c=>{
    c.fillStyle=blue;c.fillRect(0,0,744,725)
    for(const [x,y,r] of milky)disc(c,x,y,r,'#9cb8da')
    for(let j=0;j<edges.length;j++){
      const [a,b]=edges[j].map(k=>st[k])
      const active=steps.at(-1)===a.i&&aim()===b.i||steps.at(-1)===b.i&&aim()===a.i
      if(!used.has(j)&&!active)c.setLineDash([12,11])
      wire(c,a.x,a.y,b.x,b.y,used.has(j)?13:active?10:6,used.has(j)?mint:active?gold:'#537b9f');c.setLineDash([])
    }
    for(const {x,y,i} of st){
      const v=i===steps.at(-1)?mint:i===aim()?gold:oat
      disc(c,x,y,29,v);disc(c,x,y,23,ink);anchors[i].material=k.paint(v,true)
    }
    labels(c,'LARK   •   CHART    V',372,666,'38px Graduate',oat)
   })
   a.brief={title:'Swan in flight',sub:options.length?'Trace every line once':'Back up one star',stat:used.size+' / '+edges.length}
 }
 function direct(i=steps.at(-1)){
   which=0;options=[]
   for(let j=0;j<edges.length;j++)if(!used.has(j)&&edges[j].includes(i))options.push(edges[j][+(edges[j][0]===i)])
   redraw()
 }
 function link(to){
   const from=steps.at(-1)
   return edges.findIndex(([a,b])=>a===from&&b===to||b===from&&a===to)
 }
 function undo(){
   if(steps.length===1)return
   const last=steps.pop()
   used.delete(link(last))
   direct();g.sound('page')
 }
 function select(i){
    if(!options.length||i===steps.at(-1)){undo();return}
    if(!options.includes(i))return
    used.add(link(i));steps.push(i);direct()
    g.sound('ivory'+(1+i%4))
    if(used.size===edges.length){
     reward('sky',52,3,'Swan in flight',null,11);finish(2)
    }
 }
 function update(dt){
   hold-=dt
   const {x,z}=g.input
   if(abs(x)+abs(z)<.369){hold=0;return}
   if(hold>0)return
   const from=st[steps.at(-1)]
   let best=-.99,n=0
   for(let j=0;j<options.length;j++){
     const to=st[options[j]],m=hypot(to.x-from.x,to.y-from.y)
     const dot=((to.x-from.x)*x-(to.y-from.y)*z)/m
     if(dot>best){best=dot;n=j}
   }
   if(n!==which){which=n;redraw()}
   hold=.2
 }
 direct()
 return {...pad,steps,used,options:()=>options,aim,update,point(x,y){
   const entry=st.find(p=>hypot(p.x-x*744,p.y-y*725)<65)
   if(entry)select(entry.i)
 },key(k){if(k==='KeyZ'){undo();return true}return false},
 controls:()=>[choice(options.length?'Draw':'Undo','stars',()=>select(aim())),
  choice(options.length<=1?'Undo':'Turn','arrow',()=>{if(options.length<=1){undo();return}which=(which+1)%options.length;redraw();g.sound('focus')})]}
}

// Shelf ice. Plot a course over a small lake from one warm-up hut to the
// next. The skate slides until something stops it. No clocks, just par.
const lake=[
 '....#..',
 '.#.#...',
 '...#.#.',
 '..#..#.',
 '....#..',
 '.#....#',
 '...#...'
]
const directions=[[1,0],[0,1],[-1,0],[0,-1]]
const iceTile=(u,v)=>lake[v]?.[u]==='.'
const inside=(p,q)=>p.x===q.x&&p.y===q.y
const track=[{x:0,y:0},{x:3,y:5},{x:4,y:1},{x:6,y:6}]
export function skid(i,j,dir){
 const [dx,dy]=directions[dir]
 let x=i,y=j
 while(iceTile(x+dx,y+dy)){x+=dx;y+=dy}
 return {x,y}
}
function skate(ctx){
 const {g,s,a,reward,finish}=ctx
 const board=mat(ctx,.717,.717,blue,756,.122,-.178),{k,sheet}=board
 const skater=k.coin(0,.177,0,.036,.066,brick)
 const light=k.coin(0,.212,0,.034,.011,gold)
 const steps=[{x:0,y:0,target:1}]
 let last=steps[0],from=last,amount=1,dir=0,count=0,hold=false,time=.14
 const clock=(m)=>.088*(m-3)
 const coord=m=>378+(m-3)*93
 const line=[...track]
 const beacon=k.round(0,.193,0,.019,.038,.02,gold)
 function draw(){
   const to=skid(last.x,last.y,dir)
   sheet.draw(c=>{
     c.fillStyle='#183e4a';c.fillRect(0,0,756,756)
     for(let j=0;j<7;j++)for(let i=0;i<7;i++){
       const x=coord(i),y=coord(j)
       const ice=iceTile(i,j)
       c.fillStyle=ice?(i+j)%2?'#91cdd5':'#b1e2de':'#42666b';c.fillRect(x-45,y-45,90,90)
       if(ice){
         wire(c,x-37,y-5,x-3,y-39,3,oat);wire(c,x-34,y+4,x-18,y-12,2,oat)
       }else{
         disc(c,x,y,32,ink);disc(c,x-5,y-11,22,'#738e92')
       }
     }
     for(let j=1;j<steps.length;j++){
       const a=steps[j-1],b=steps[j]
       wire(c,coord(a.x),coord(a.y),coord(b.x),coord(b.y),7,'#36879a')
     }
     for(let j=1;j<track.length;j++){
       const p=track[j],x=coord(p.x),y=coord(p.y)
       disc(c,x,y,33,j<last.target?mint:j===last.target?gold:oat);labels(c,String(j),x,y,'47px Graduate',ink)
     }
     const x=coord(to.x),y=coord(to.y)
     c.setLineDash([14,9]);wire(c,coord(last.x),coord(last.y),x,y,8,brick);c.setLineDash([])
     c.lineWidth=6;c.strokeStyle=brick;c.beginPath();c.arc(x,y,39,0,PI*2);c.stroke()
     labels(c,'THE LONG SKATE',378,730,'26px Graduate',oat)
   })
   a.brief={title:'Lake physics',stat:last.target-1+' / 3',sub:'Slide to each hut in order'}
 }
 function push(chosen){
   if(last.target>=track.length||amount<1)return
   dir=chosen;from=last
   const end=skid(last.x,last.y,chosen)
   if(!inside(last,end)){
     last={...end,target:last.target+(inside(end,track[last.target])?1:0)}
     steps.push(last)
     amount=0;g.sound('page')
   }
   draw()
 }
 function undo(){
   if(steps.length<=1)return
   from=steps.pop();last=steps.at(-1);amount=0;g.sound('focus');draw()
 }
 function update(dt){
   if(amount<1){
     amount=min(1,amount+dt*2.72)
     if(amount===1){
       if(last.target===4){
         const n=steps.length-1
         const best=g.profile.records.longSkate||Infinity
         g.profile.records.longSkate=min(n,best)
         reward('sport',53,4,'Shore to shore · '+n+' moves',null,n<best?15:4)
         finish(1.51)
       }else g.sound(last.target>from.target?'ring':'chink')
     }
   }
   const f=smooth(0,1,amount)
   const x=clock(mix(from.x,last.x,f)),z=clock(mix(from.y,last.y,f))-.178
   for(const obj of [skater,light]){obj.position.x=x;obj.position.z=z}
   beacon.visible=last.target<4
   if(beacon.visible){
     beacon.position.set(clock(track[last.target].x),.221+.018*sin(g.time*6),clock(track[last.target].y)-.178)
   }
   const {x:u,z:v}=g.input
   if(max(abs(u),abs(v))<.35)hold=false
   else if(!hold&&amount>=1){push(abs(u)>abs(v)?u>=0?0:2:v>=0?3:1);hold=true}
 }
 draw()
 return {...board,update,state:()=>({last,steps,amount,dir}),point(x,y){
   const u=x*8.13-4.065-(last.x-3),v=y*8.13-4.065-(last.y-3)
   push(abs(u)>abs(v)?u>=0?0:2:v>=0?1:3)
 },key(k){if(k==='KeyZ'){undo();return true}return false},
 controls:()=>[choice('Glide','arrow',()=>push(dir)),choice('Undo','stop',undo)]}
}

// A frog in a milk carton, originally entered in the residence fair. Turn
// the fold of each paper ramp to give the frog enough speed to cross a gap.
const path=[4,10,15,21,27,31]
const score=[0,0,1,0,2,0]
const labelsFor=['Flat','Steep','Spring']
const value=[1,2,3]
// The card key is consulted by the simulation as well as the paint.
export function landing(start,count){
 return start+[4,5,6][count]
}
function frogs(ctx){
 const {g,s,a,reward,finish}=ctx
 const pad=mat(ctx,.884,.633,ink,884,.108,-.186)
 const {k,sheet}=pad
 const pictures=['Loam','Fern','Shore']
 const sequence=[0,0,0,0,0,0]
 const fix=[2,1,2,2,0,0]
 let j=0,t=0,air=false,won=false,trial=0,sink=false,jump=0,last=0
 const frog=k.round(-.25,.226,0,.049,.036,.031,'#8bce56')
 const parts=[[-.024,.018,.018],[.02,.021,.017]].flatMap(([x,y,z])=>[
   [k.round(0,0,0,.012,.013,.014,oat),x,y,z+.005],
   [k.round(0,0,0,.006,.008,.005,ink),x+.004,y+.004,z+.018]
 ])
 const legs=[-1,1].map(d=>[k.round(0,0,0,.029,.011,.022,'#4f992e'),-.017,-.025,.026*d])
 const bx=k.box(0,0,.05,.014,.014,.024,gold)
 const flags=path.map((v,i)=>k.coin(0,0,0,.043,.013,i===5?gold:'#70acc4'))
 const point=(v)=>61+(v-4)*28
 const row=i=>[183,426,214,401,182,416][i]
 const pts=path.map((v,i)=>[point(v),row(i)])
 function refresh(){
   sheet.draw(c=>{
    c.fillStyle='#275964';c.fillRect(0,0,884,633)
    const r=rng(71)
    for(let i=0;i<385;i++){
      const x=r()*862,y=75+r()*440
      wire(c,x,y,x+r()*25,y,3,i%2?'#347580':'#548587')
    }
    for(let i=0;i<6;i++){
      const [x,y]=pts[i]
      if(i<5){
        c.setLineDash([5,9]);wire(c,x,y,pts[i+1][0],pts[i+1][1],4,oat);c.setLineDash([])
        const X=(x+pts[i+1][0])*.5,Y=(y+pts[i+1][1])*.5
        const n=path[i+1]-path[i]
        disc(c,X,Y,23,ink);labels(c,String(n),X,Y,'29px Graduate',gold)
      }
      disc(c,x,y,56,i===j?oat:'#336b59')
      disc(c,x,y,49,i===j?gold:'#43905f')
      if(i<5)labels(c,String(4+sequence[i])+' m',x,y+83,'33px Graduate',i===j?gold:oat)
    }
    labels(c,'CEDAR   •   FIELD ENGINEERING',442,44,'29px Graduate',oat)
    labels(c,'FOLD DISTANCE',440,575,'37px Graduate',oat)
   })
   a.brief={title:'Paper frog',sub:air?'A leap of faith':'Set the jump distance',stat:min(j,5)+' / 5'}
 }
 function spring(){
    if(air||won)return
    air=true;t=0;jump=landing(path[j],sequence[j]);g.sound('page')
 }
 function fold(){
    if(air||won)return
    sequence[j]=(sequence[j]+1)%3;g.sound('sketch');refresh()
 }
 function update(dt){
   if(air){
     t=min(1,t+dt*1.42)
     if(t>=1){
       if(jump===path[j+1]){
         j++;trial++;g.sound('ivory'+(j%4+1))
         if(j===5){
          won=true;reward('hike',42,4,'The frog made it',null,9);finish(1.46)
         }
       }else {g.sound('sink');g.notice(jump<path[j+1]?'A bit short':'A bit far',1.21)}
       air=false;t=0;refresh()
     }
   }
   const [x,y]=pts[j]
   const n=min(5,j+1),xx=mix(x,air?point(jump):pts[n][0],t),yy=mix(y,pts[n][1],t)
   const u=(xx-442)*.001,v=(yy-316.5)*.001-.186,h=.168+.274*sin(PI*t)+.005*sin(5*g.time)
   frog.position.set(u,h,v)
   for(const [ob,dx,dy,dz] of [...legs,...parts])ob.position.set(u+dx,h+dy,v+dz)
   flags.forEach((ob,i)=>{
     ob.position.set((pts[i][0]-442)*.001,.118,(pts[i][1]-316.5)*.001-.186)
     ob.material=k.paint(i<=j?'#78ad53':'#4d8350')
   })
   bx.position.set(u+.054,h+.006,v+.006)
 }
 refresh()
 return {...pad,sequence,state:()=>({j,air}),update,controls:()=>[choice('Leap','jump',spring),choice('Fold','book',fold)]}
}
export function study(ctx){
 const home=ctx.s.building
 if(home==='archives')return shelf(ctx)
 if(home==='reef')return skate(ctx)
 if(home==='cottage3')return frogs(ctx)
 if(home==='lark')return starMap(ctx)
 return wireRoom(ctx,home)
}
