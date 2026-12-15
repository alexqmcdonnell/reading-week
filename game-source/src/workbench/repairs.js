// Mel keeps an open bench. The two bench tools are always the two
// ordinary actions. On the tabletop, direct gestures replay the same moves.
import {rng} from '../shore.js'
const {min,max,abs,floor}=Math
const mod=(x,m)=>((x%m)+m)%m
const sample=(set,n)=>set[mod(n,set.length)]
const brief=(title,sub,stat,labels,icons)=>({brief:{title,sub,stat},labels,icons})

function treads(round){
 // Every flip turns two adjacent pieces. Scramble with real flips so a
 // visitor can solve the strip from the top, without an impossible tyre.
 const sets=[[0,2,3],[0,1,3,4],[0,2,4],[0,1,2,4,5],[0,1,4,5],[1,3,4,5]]
 const plan=sample(sets,round),blocks=Array(5+min(round,2)).fill(0)
 const flip=i=>{blocks[i]^=1;blocks[i+1]^=1}
 for(const i of plan)flip(i)
 const game={type:'treads',name:'Trail tyres',blocks,index:0,moves:0,done:false,
   guest:'Those chevrons go uphill. The tongs turn two at a time.'}
 game.act=side=>{
   if(game.done)return
   const at=game.index
   if(side){game.index=(at+1)%(blocks.length-1);return {sound:'peg'}}
   flip(at);game.moves++
   game.done=blocks.every(x=>x===0)
   return {at,sound:'sweep',done:game.done}
 }
 game.prompt=()=>brief('Point every tread up','Turn a pair, or move down',blocks.filter(x=>!x).length+' / '+blocks.length,
   ['Flip pair','Next pair'],['pick','arrow'])
 return game
}

// Two coupled freewheels. Each crank turns one peg on one wheel and two
// on its partner. Solve the small torus for a gentle hint on longer tries.
export const crank=(a,b,side)=>[mod(a+(side?-2:1),8),mod(b+(side?-1:2),8)]
export function turns(a,b){
 const open=[[a,b,'']],seen=new Set()
 while(open.length){
   const [x,y,path]=open.shift()
   if(!x&&!y)return path
   const key=x*8+y
   if(seen.has(key))continue
   seen.add(key)
   for(let i=0;i<2;i++)open.push([...crank(x,y,i),path+i])
 }
}
function hub(round){
 const pair=sample([[0,5],[3,0],[6,1],[7,2],[4,4],[5,6],[0,6],[6,5]],round)
 const game={type:'hub',name:'Touring hub',a:pair[0],b:pair[1],moves:0,done:false,
  guest:'Line up both arrows at twelve. Look how far each crank turns both rings.'}
 let best=turns(game.a,game.b)
 const par=best.length
 game.act=side=>{
   if(game.done)return
   const [a,b]=crank(game.a,game.b,side)
   game.moves++;game.a=a;game.b=b;game.done=!a&&!b
   best=turns(a,b)
   return {sound:'peg',side,done:game.done}
 }
 game.prompt=()=>brief('Both hands to noon',game.moves>par+3?'Try '+(best[0]==='1'?'back':'forward')+' next':'Left and right turn together',
   game.moves>par+3?best.length+' left':'', ['Forward 1 · 2','Back 2 · 1'],['bike','arrow'])
 return game
}

const halves=[
 [3,2,2,1],[2,1,2,3,2],[2,3,1,4,2],[3,2,2,1,1,3],[1,2,1,3,4,1],[2,1,4,1,2,2]
]
const sum=list=>list.reduce((a,b)=>a+b,0)
function spring(round){
 const order=sample(halves,round)
 const seat={type:'spring',name:'Sprung saddle',goal:sum(order)/2,order,choices:[],packs:[[],[]],weights:[0,0],index:0,done:false,
   guest:'Put the same number of brass rings on each spring. Keep each bundle together.'}
 // Leave room for the largest bundle. A bad drop bounces gently back
 // into the rack, without erasing the student's previous choices.
 function fits(n,room){
   if(room<0)return false
   if(!room)return true
   if(n===order.length)return false
   return fits(n+1,room)||fits(n+1,room-order[n])
 }
 seat.fits=side=>fits(seat.index+1,seat.goal-seat.weights[side]-order[seat.index])
 seat.act=side=>{
   if(seat.done)return
   const load=order[seat.index]
   if(!seat.fits(side))return {bad:true,say:seat.weights[side]+load>seat.goal?
    'Too heavy on that side.':'Leave room for the last bundles.',side}
   seat.weights[side]+=load
   seat.packs[side].push(load)
   seat.choices.push(side)
   seat.index++;seat.done=seat.index===order.length
   return {sound:'chink',side,load,done:seat.done}
 }
 seat.prompt=()=>brief('Balance the saddle',seat.goal+' rings each · next '+order[seat.index],seat.index+' / '+order.length,
   ['Left +'+order[seat.index],'Right +'+order[seat.index]],['jump','jump'])
 return seat
}

const calls=[
 ['Loon Lake','0010'],['Sunday ferry','10110'],['Thaw','10011'],['Evening train','011001'],['Green light','0010110']
]
function bell(round){
 const [title,tune]=sample(calls,round)
 const game={type:'bell',name:'The Big Ding',title,tune,index:0,heard:0,clock:-.31,echo:true,pulse:0,side:-1,
  mistakes:0,done:false,guest:'The big bell goes low, the little one high. Play the answer in your own time.'}
 function chime(side){
   game.side=side;game.pulse=1
   return side?'ring':'bell'
 }
 game.advance=(dt,play)=>{
   game.pulse=max(0,game.pulse-3.04*dt)
   if(!game.echo)return
   game.clock+=dt
   if(game.clock<0)return
   if(game.heard===tune.length){game.echo=false;return}
   const tone=chime(Number(tune[game.heard]))
   game.clock-=game.heard%2?.548:.415
   game.heard++
   play?.(tone)
 }
 game.act=side=>{
   if(game.done)return
   // Give the tune once. Anyone can start early by striking the first bell.
   game.echo=false
   const sound=chime(side)
   if(side!==Number(tune[game.index])){
     game.mistakes++
     return {bad:true,sound,say:'Try the '+(side?'low':'high')+' bell here.'}
   }
   game.done=++game.index===tune.length
   return {sound,done:game.done}
 }
 game.prompt=()=>brief(title,game.echo?'Listen, then play it back':'Play the notes from left to right',
   game.index+' / '+tune.length,['Low','High'],['bell','note'])
 return game
}

export const badges=['Jubilee','Port bow','Red pine','Lake wave','On air','Snow day']
function mend(round,index){
 // One little piece of the local crest is printed on each quarter.
 // Linen, button and needle stay visible whichever way it is turned.
 const R=rng('Bellwether quilt '+index+':'+round)
 const angles=Array.from({length:4},()=>floor(R()*4))
 if(angles.filter(Boolean).length<2){angles[0]=3;angles[2]=1}
 const game={type:'mend',name:badges[index],crest:index,angles,index:angles.findIndex(Boolean),done:false,moves:0,
  guest:'Match those scraps to the sample and I’ll run a seam round it.'}
 game.act=side=>{
   if(game.done)return
   const at=game.index
   if(side){game.index=(at+1)%4;return {sound:'peg'}}
   angles[at]=(angles[at]+1)%4;game.moves++
   game.done=angles.every(n=>!n)
   return {sound:'page',done:game.done,at}
 }
 game.prompt=()=>brief(game.name,'Turn to match the sample',angles.filter(i=>!i).length+' / 4',
   ['Turn','Next scrap'],['art','arrow'])
 return game
}

// Ratios are illustrated on the enamel tin lids. The co-op uses leftover
// primary paints, and the art club insists on one clean brush per tin.
export const colours=['Evergreen','Cherry','Butter tart','Blue hour','Sweet corn','Wild grape','Sea glass','Maple']
export const pigment=[0x0d736f,0xbc4140,0xe99524,0x2767a3,0xfecc58,0x563e70,0x528375,0xd66342]
export const inks=[['Red',0xd23c38],['Gold',0xffbf28],['Blue',0x2962b1],['Cream',0xffefcf]]
const dyes=['1122','0003','0111','2223','1113','0022','1223','0011']
function paint(round,index){
 const recipe=dyes[index]
 const game={type:'paint',name:colours[index],shade:index,recipe,used:[],index:0,done:false,
   guest:'Four scoops of paint. The lid shows what’s in the old batch.'}
 const left=()=>recipe.split('').filter(n=>Number(n)===game.index).length-game.used.filter(n=>n===game.index).length
 game.act=side=>{
   if(game.done)return
   if(side){game.index=(game.index+1)%4;return {sound:'peg'}}
   if(!left())return {bad:true,say:'Enough '+inks[game.index][0].toLowerCase()+' for this colour.'}
   game.used.push(game.index)
   game.done=game.used.length===recipe.length
   return {sound:'pour',done:game.done,at:game.index}
 }
 game.prompt=()=>brief(game.name,'Match the four dots on the lid',game.used.length+' / '+recipe.length,
   ['Add '+inks[game.index][0].toLowerCase(),'Next tin'],['art','arrow'])
 return game
}

const tasks={treads,hub,spring,bell,mend,paint}
// Persist only verified tool strokes, never arbitrary object state. Even
// a broken draft rolls back to the start of just this one job.
export function job(type,round=0,index=0,strokes=''){
 const game=tasks[type](round,index)
 let trace=''
 const act=game.act
 game.act=side=>{
   if(game.done||side!==0&&side!==1)return
   const event=act(side)
   if(event&&!event.bad&&trace.length<512)trace+=side
   return event
 }
 Object.defineProperty(game,'strokes',{get(){return trace}})
 if(typeof strokes==='string'&&/^[01]{1,511}$/.test(strokes)){
   for(const n of strokes){
     const event=game.act(Number(n))
     if(!event||event.bad||game.done)return job(type,round,index)
   }
 }
 return game
}
