// A honeybee learns a route from flower to flower. Every arrangement
// has at least one walk visiting every bloom once, then reaching home.
import {rng,smooth,mix} from '../shore.js'
const {sin,cos,PI,hypot,min,max,abs}=Math
const next=(a,b)=>abs(a.q-b.q)+abs(a.r-b.r)===1
export function pollinate(round=0){
 const random=rng('The clover club, week '+round)
 const cols=round<2?3:4,rows=round===0?2:3
 const sep=rows===2?.546:.467
 const cells=Array.from({length:cols*rows},(_,n)=>{
   const q=n%cols,r=Math.floor(n/cols)
   return {q,r,x:(q-(cols-1)/2)*sep,z:(r-(rows-1)/2)*sep,n}
 })
 const adjacent=cells.map(a=>cells.filter(b=>next(a,b)).map(b=>b.n))
 function layout(path){
   if(path.length===cells.length)return path
   const candidates=adjacent[path.at(-1)].filter(i=>!path.includes(i))
   while(candidates.length){
     const i=candidates.splice(Math.floor(random()*candidates.length),1)[0]
     const solution=layout([...path,i])
     if(solution)return solution
   }
 }
 const walk=round===0?[0,3,4,1,2,5]:layout([random()<.5?0:cols-1])
 const home=walk.at(-1),path=[walk[0]]
 const bee={type:'clover',name:'Clover trail',path,cells,home,adjacent,done:false,back:0,target:null,
   guest:'Every bloom once, then home. You can retrace the trail if you get stuck.'}
 const undo=()=>path.length>1&&bee.target===path.at(-2)
 const here=()=>path.at(-1)
 function candidates(){
   // A line can be undone all the way to the first bloom. The hive
   // stays shut until the final trip, so it never traps the bee.
   const spare=adjacent[here()].filter(n=>!path.includes(n)&&(n!==home||path.length===cells.length-1))
   if(path.length>1)spare.push(path.at(-2))
   return spare
 }
 function choose(dir=0){
   const list=candidates()
   let i=0
   if(dir&&list.length>1)i=(list.indexOf(bee.target)+1)%list.length
   bee.target=list[i]
 }
 function act(side){
   if(bee.done)return
   if(side){
     if(candidates().length===1)return {bad:true,say:undo()?'Back up one bloom.':'Follow the golden arrow.'}
     choose(1)
     return {sound:'peg'}
   }
   const from=here(),back=undo()
   if(back){path.pop();bee.back++}
   else path.push(bee.target)
   if(here()===home){bee.done=true;bee.target=null}
   else choose()
   return {from,to:here(),back,sound:bee.done?'bell':back?'rustle':'chink',done:bee.done,best:!bee.back}
 }
 function prompt(){
   const done=path.length===cells.length-1
   const pick=bee.target===home
   const stuck=undo()&&candidates().length===1
   return {labels:[undo()?'Backtrack':pick?'Fly home':'Fly','Turn'],icons:[undo()?'arrow':'leaf','arrow'],
    brief:{title:pick?'Home with the pollen':stuck?'A dead end':'Clover trail',
     sub:pick?'Last stop, the hive':stuck?'Backtrack to try another path':done?'Find the way back to the hive':'Touch each flower once',
     stat:min(path.length,cells.length-1)+' / '+(cells.length-1)}}
 }
 // Guide the bee directly. Fingers can draw an entire trip in one
 // stroke and double back over the last bloom to mend it.
 let previous=-1,axis=0
 function touch(x,z,phase){
   if(phase==='cancel'||phase==='end'){previous=-1;return}
   if(bee.done)return
   let d=.237,hit=-1
   for(const q of cells){
     const offset=hypot(q.x-x,q.z-z)
     if(offset<d){d=offset;hit=q.n}
   }
   if(hit<0||hit===previous)return
   previous=hit
   if(!candidates().includes(hit))return
   bee.target=hit
   bee.focusX=cells[hit].x
   return act(0)
 }
 function update(dt,input={}){
   if(bee.done)return
   const x=input.x||0,z=-(input.z||0)
   if(hypot(x,z)<.42){axis=0;return}
   const key=abs(x)>abs(z)?Math.sign(x):2*Math.sign(z)
   if(key===axis)return
   axis=key
   const p=cells[here()]
   const to=candidates().find(i=>{
     const q=cells[i]
     return (q.q-p.q)+2*(q.r-p.r)===axis
   })
   if(to==null)return
   bee.target=to
   return act(0)
 }
 choose()
 return Object.assign(bee,{act,prompt,candidates,touch,update,surface:.09})
}

const hive=0xdd8624,straw=0xffc959,honey=0xffbd21,leaf=0x4a9a61,meadow=0x225e47,
   pine=0x174634,cocoa=0x34232c,cream=0xfff5d8
// A shallow diorama with clover rosettes, dancing wings and a striped
// skep. The embossed pollen trail, arrow and shrinking petals still
// distinguish choices with colour removed.
export function apiary(kit,b){
 const {cells,path,home,adjacent}=b
 const random=rng('garden border')
 const bead=(a,x,z,r,c)=>a.oval(x,.027,z,r,r*.56,r,c,8,4)
 kit.make(a=>{
   a.block(0,.001,0,2,.027,1.562,meadow,.024)
   for(let j=0;j<160;j++){
     const x=(random()-.5)*1.888,z=(random()-.5)*1.47
     if(cells.some(c=>hypot(c.x-x,c.z-z)<.185))continue
     const tint=j%2?0x215441:0x35835b
     for(let k=0;k<3;k++)bead(a,x+.025*cos(k*2.1+j),z+.025*sin(k*2.1+j),.025,tint)
     if(j%5===0)bead(a,x,z,.014,j%3?cream:straw)
   }
   for(const c of cells)for(const j of adjacent[c.n]){
     if(j<c.n)continue
     const other=cells[j]
     for(let i=3;i<=5;i++)bead(a,mix(c.x,other.x,i/8),mix(c.z,other.z,i/8),.014,0xb4cb83)
   }
   for(const c of cells){
     const {x,z}=c
     a.oval(x,.024,z,.191,.019,.166,pine,14,4)
     if(c.n===home){
       a.block(x,.048,z,.36,.07,.314,cocoa,.014)
       for(let j=0;j<5;j++)a.oval(x,.096+j*.044,z,.157-j*j*.0048,.063,.135-j*j*.0039,j%2?straw:hive,15,5)
       a.oval(x,.193,z+.099,.052,.066,.057,cocoa,9,5)
       a.block(x,.102,z+.139,.145,.022,.082,cream,.008)
     }else{
       for(let j=0;j<3;j++)a.oval(x+.119*sin(j*2.095+c.n),.043,z+.114*cos(j*2.095+c.n),.067,.035,.067,j===1?0x83b562:leaf,8,4)
       a.oval(x,.048,z,.077,.048,.077,honey,10,4)
     }
   }
 })
 const petals=kit.geo(a=>{
   for(let j=0;j<8;j++){
     const w=j*PI/4
     a.oval(.076*cos(w),.019,.076*sin(w),.052,.047,.049,j%2?0xffdbc8:cream,10,5)
   }
   a.oval(0,.05,0,.062,.051,.062,straw)
 })
 const heads=cells.map(c=>c.n===home?null:kit.mesh(petals))
 const trail=kit.geo(a=>{
   for(let j=-1;j<=1;j++)a.oval(.069*j,0,.001,.036,.032,.034,honey)
 })
 const pollen=cells.map(()=>kit.mesh(trail))
 const bee=kit.make(a=>{
   a.oval(0,0,.012,.069,.068,.099,cocoa,14,7)
   for(const i of [-1,1])a.oval(0,.004,.014+i*.037,.073,.069,.022,honey,12,6)
   a.oval(0,-.002,-.073,.075,.068,.066,honey,11,7)
   for(const i of [-1,1]){
     a.oval(i*.036,.023,-.127,.012,.014,.013,cocoa)
     a.rod([.031*i,.036,-.084],[.063*i,.107,-.114],.006,cocoa)
     a.oval(.063*i,.107,-.114,.014,.015,.014,cocoa)
   }
 })
 const wing=kit.geo(a=>a.oval(.071,0,0,.078,.012,.053,0xd8faf0,12,5))
 const wings=[kit.mesh(wing,kit.mat,bee),kit.mesh(wing,kit.mat,bee)]
 const arrow=kit.make(a=>{
   for(let i of [-1,1]){
     a.rod([-.068*i,0,.024],[0,0,-.053],.024,cream,7,.022,true)
     a.rod([-.068*i,0,.15],[0,0,.073],.024,honey,7,.022,true)
   }
 })
 const halo=kit.make(a=>a.at(0,0,0,[0,0,PI/2],()=>a.ring(0,0,0,.2,.015,cream,28)))
 let t=1,from
 function change(e){
   if(e?.from!=null){from=cells[e.from];t=0}
 }
 function update(dt,time){
   t=min(1,t+dt/.33)
   const dest=cells[path.at(-1)],target=cells[b.target]
   const u=smooth(0,1,t),origin=from||dest
   const flight=sin(PI*t)
   for(const [j,c] of cells.entries()){
     const head=heads[j]
     if(head){
       const folded=path.includes(j)
       head.position.set(c.x,.091,c.z)
       head.scale.setScalar(folded?.24:1+.032*sin(3*time+j))
     }
     const node=pollen[j]
     node.visible=j<path.length-1
     if(!node.visible)continue
     const prev=cells[path[j]],next=cells[path[j+1]]
     node.position.set((prev.x+next.x)/2,.066,(prev.z+next.z)/2)
     node.rotation.y=prev.x===next.x?PI/2:0
   }
   const finish=b.done?.136:0
   bee.position.set(mix(origin.x,dest.x,u),.224+finish+.02*sin(time*8)+.182*flight,mix(origin.z,dest.z,u))
   wings[0].rotation.z=sin(time*34)*.58+.31
   wings[1].rotation.z=PI-wings[0].rotation.z
   arrow.visible=halo.visible=!!target
   if(!target){bee.rotation.y=time*4;return}
   const direction=Math.atan2(dest.x-target.x,dest.z-target.z)
   bee.rotation.y=arrow.rotation.y=direction
   const p=.57+.068*sin(time*6)
   arrow.position.set(mix(dest.x,target.x,p),.179,mix(dest.z,target.z,p))
   halo.position.set(target.x,.127+.008*sin(time*5),target.z)
 }
 return {change,update}
}
