// Crokinole. Distances are in radii of the scoring surface. The physics
// uses one small fixed step so a phone and a desktop can play each other’s
// line. No reaction time, pull-back meter or cursor picking is required.
import {rng,clamp} from '../shore.js'
const {PI,atan2,min,max,cos,sin,sqrt,abs,hypot,floor}=Math
export const R=.0473,peg=.0182,rings=[.3077,.6154,.9231],hole=.0539
export const posts=Array.from({length:8},(_,i)=>{
 const a=(i+.5)*PI/4
 return {x:sin(a)*rings[0],z:cos(a)*rings[0]}
})
const STEP=1/180,drag=1.82,edges=[0,.287,-.287,.557,-.557]
const distance=q=>hypot(q.x,q.z)
const speed=q=>hypot(q.vx,q.vz)
const slot=(i,player)=>{
 const a=edges[i]
 return {x:sin(a)*.877,z:cos(a)*.877*(player===0?1:-1)}
}
const pitch=q=>atan2(-q.x,q.z)
function spot(pieces,player,requested){
 for(let j=0;j<edges.length;j++){
   const at=slot((requested+j)%edges.length,player)
   if(!pieces.some(q=>!q.gone&&hypot(at.x-q.x,at.z-q.z)<2.08*R)){
     return {...at,index:(requested+j)%edges.length}
   }
 }
 // Six discs can occupy all starting positions. Search smaller increments
 // along the legal quarter-circle in that very rare case.
 for(let i=0;i<=18;i++){
   const a=(i-9)*.075,x=.877*sin(a),z=.877*cos(a)*(player===0?1:-1)
   if(!pieces.some(q=>!q.gone&&hypot(x-q.x,z-q.z)<R*2.02))return {x,z,index:0}
 }
 return {...slot(0,player),index:0}
}
export function ringValue(pos){
 const d=distance(pos)+R
 return d<rings[0]?15:d<rings[1]?10:d<rings[2]?5:0
}
function estimate(discs,s,angle,reach){
 const ux=sin(angle),uz=-cos(angle)
 let len=reach,kind='land'
 function meet(p,r,id){
   const x=p.x-s.x,z=p.z-s.z
   const start=x*ux+z*uz
   if(start<=0)return
   const cross=x*uz-z*ux,inside=r*r-cross*cross
   if(inside<0)return
   const at=start-sqrt(inside)
   if(at<len){len=max(0,at);kind=id}
 }
 for(const p of posts)meet(p,peg+R,'peg')
 for(const d of discs)if(!d.gone)meet(d,2*R,d.owner===0?'blue':'red')
 return {x:s.x+ux*len,z:s.z+uz*len,len,kind}
}
function bounce(a,b,r,both){
 const x=a.x-b.x,z=a.z-b.z,dd=x*x+z*z
 if(dd>=r*r)return -1
 const len=sqrt(dd)
 const nx=len<1e-8?1:x/len,nz=len<1e-8?0:z/len
 const move=(r-len+.000041)*(both?.5:1)
 a.x+=move*nx;a.z+=move*nz
 if(both){b.x-=move*nx;b.z-=move*nz}
 const dv=both?(a.vx-b.vx)*nx+(a.vz-b.vz)*nz:a.vx*nx+a.vz*nz
 if(dv>=0)return 0
 const imp=(both?-.943:-1.766)*dv
 a.vx+=imp*nx;a.vz+=imp*nz
 if(both){b.vx-=imp*nx;b.vz-=imp*nz}
 return -dv
}
function advance(q){
 const v=speed(q)
 if(v<=0)return
 const k=max(0,v-drag*STEP)
 const move=.5*(1+k/v)*STEP
 q.x+=q.vx*move;q.z+=q.vz*move
 q.vx*=k/v;q.vz*=k/v
 q.turn+=(q.vx-.57*q.vz)*1.46*STEP
}
// A lightly imperfect house opponent. Choose a lane around the brass
// pegs using the exact same guide the player sees, then take one shot.
function rival(a,Rand,experience){
 const choices=[]
 const rivals=a.discs.filter(d=>d.owner===0&&!d.gone)
 for(let i=0;i<edges.length;i++){
   const from=spot(a.discs,1,i)
   for(const target of rivals.length?rivals:[{x:0,z:0}]){
     const x=target.x-from.x,z=target.z-from.z
     const distance=hypot(x,z),angle=atan2(x,-z)
     const guide=estimate(a.discs,from,angle,distance)
     const clear=rivals.length?guide.kind==='blue':guide.kind==='land'
     const score=(clear?3:0)+(rivals.length?ringValue(target)*.081:0)+Rand()*.88
     choices.push({score,from,distance,angle})
   }
 }
 choices.sort((a,b)=>b.score-a.score)
 const best=choices[0]
 const skill=min(.57,experience*.077)
 const miss=rivals.length?.095*(1-.45*skill):.207*(1-.51*skill)
 const err=(Rand()<.5?-1:1)*miss*(.51+.61*Rand())
 return {from:best.from,angle:best.angle+err,reach:rivals.length?best.distance+.62+.41*Rand():.762+Rand()*.44}
}
export function crokinole(round=0,hall='pub',emit=()=>{}){
 const Rand=rng('flick-'+hall+'-'+round)
 const a={tag:hall,type:'crokinole',name:'Crokinole',guest:'Blue’s yours. Hit red if you can see it. Otherwise go for the centre.',
   turns:0,player:0,discs:[],sunk:[0,0],scores:[0,0],phase:'aim',from:null,angle:0,reach:.969,
   cue:null,flash:'',last:'',won:false,settled:false,age:0,number:0,legal:true,hit:false}
 let carry=0,wait=0,acting=null,aimHeld=0,forceHeld=0,launched=0
 let opposed=false
 function recalc(){
  for(let j=0;j<=1;j++){
    let total=20*a.sunk[j]
    for(const d of a.discs)if(!d.gone&&d.owner===j)total+=ringValue(d)
    a.scores[j]=total
  }
 }
 function set(phase,length=0){a.phase=phase;wait=length}
 function guide(){
   a.cue=estimate(a.discs,a.from,a.angle,a.reach)
 }
 function prepare(){
   a.player=a.turns%2
   a.number=floor(a.turns/2)+1
   opposed=a.discs.some(v=>!v.gone&&v.owner!==a.player)
   if(!a.player){
     a.from=spot(a.discs,0,0)
     const side=a.number===1?1:Rand()>.5?-1:1
     a.angle=pitch(a.from)+side*(.134+Rand()*.067)
     a.reach=.93+.227*Rand()
     guide();set('aim')
   }else{
     const q=rival(a,Rand,round)
     a.from=q.from;a.angle=q.angle;a.reach=q.reach
     guide();set('windup',.867)
   }
 }
 function strike(){
   const v=sqrt(2*drag*a.reach)
   acting={x:a.from.x,z:a.from.z,vx:sin(a.angle)*v,vz:-cos(a.angle)*v,
     turn:Rand()*PI,owner:a.player,tag:a.turns,gone:false}
   for(const q of a.discs)q.touched=false
   acting.touched=true;a.hit=false
   a.discs.push(acting);launched=a.age;carry=0
   set('slide')
   emit('flick',.8)
 }
 function vanish(q,kind){
   if(q.gone)return
   q.gone=kind;q.since=a.age;q.vx=q.vz=0
   if(kind==='hole'){a.sunk[q.owner]++;emit('sink',.88)}
   else if(kind==='ditch')emit('knock',.76)
 }
 function physics(){
   let moving=false
   for(const d of a.discs)if(!d.gone){
    advance(d)
    const m=distance(d)
    if(m>=.971){vanish(d,'ditch');continue}
    if(m<hole*.845&&speed(d)<1.118){vanish(d,'hole');continue}
    for(const p of posts){
      const k=bounce(d,p,R+peg,false)
      if(k>.15)emit('peg',min(.87,k*.42))
    }
   }
   for(let i=0;i<a.discs.length;i++){
     const q=a.discs[i]
     if(q.gone)continue
     for(let j=i+1;j<a.discs.length;j++){
       const other=a.discs[j]
       if(other.gone)continue
       const k=bounce(q,other,R*2,true)
       if(k>=0&&(q.touched||other.touched)){
         q.touched=other.touched=true
         if(q.owner!==other.owner)a.hit=true
         if(k>.107)emit('knock',min(.94,k*.433))
       }
     }
     if(speed(q)>.00002)moving=true
   }
   if(!moving||a.age-launched>3.9)endShot()
 }
 function endShot(){
   a.legal=opposed?a.hit:a.discs.some(d=>d.touched&&(d.gone==='hole'||(!d.gone&&distance(d)-R<=rings[0])))
   if(!a.legal){
     for(const d of a.discs)if(d.owner===a.player&&d.touched){
       if(d.gone==='hole')a.sunk[d.owner]--
       vanish(d,'miss')
     }
     a.last=opposed?'Missed the rival':'Outside the inner ring'
   }else a.last=acting.gone==='hole'?'Centre · 20':acting.gone?'In the ditch':a.hit?'Clean contact':'In play'
   recalc()
   a.company?.react(a.legal?(acting.gone==='hole'?'grin':'nod'):'oops')
   a.turns++
   set('settling',.576)
 }
 let touch=null,hold=null
 function act(side,held=false){
   if(a.phase!=='aim')return false
   if(side===0&&held){hold={age:0,reach:a.reach};return true}
   if(side===0)strike()
   else{
     const old=pitch(a.from)
     a.from=spot(a.discs,0,(a.from.index+1)%edges.length)
     a.angle=clamp(a.angle+pitch(a.from)-old,-1.31,1.31)
     guide();emit('peg',.49)
   }
   return true
 }
 // A tug anywhere on the board sets the strength. Slip it back to
 // its resting place if you change your mind. A tap aims without firing.
 function draw(x,z,phase){
   if(a.phase!=='aim'||a.player||hold){touch=null;return}
   if(phase==='start'){
     touch={x,z,angle:a.angle,reach:a.reach}
     if(hypot(x-a.from.x,z-a.from.z)>.18&&z<a.from.z-.083){
       a.angle=clamp(atan2(x-a.from.x,a.from.z-z),-1.31,1.31)
       a.reach=clamp(hypot(a.from.x-x,a.from.z-z),.184,2.846)
       guide()
     }
   }else if(touch){
     const dx=touch.x-x,dz=z-touch.z,d=hypot(dx,dz)
     if(phase==='move'){
       if(d>.046){
         touch.live=true
         a.angle=clamp(atan2(dx,max(.016,dz)),-1.31,1.31)
         a.reach=clamp(.129+d*2.66,.184,2.846)
         guide()
       }
     }else{
       if(phase==='end'&&touch.live&&d>.071&&dz>-.03)strike()
       else if(phase==='cancel'||touch.live){
         a.angle=touch.angle;a.reach=touch.reach;guide()
       }
       touch=null
     }
   }
 }
 function update(dt,input={}){
   a.age+=dt
   if(hold&&a.phase==='aim'){
      hold.age+=dt
      if(hold.age>.16){
         a.reach=clamp(.184+(hold.age-.16)*1.915,.184,2.846)
         guide()
      }
      if(!input.actionHeld){hold=null;strike();return}
   }
   if(a.phase==='aim'){
     const x=clamp(input.x||0,-1,1),z=clamp(input.z||0,-1,1)
     aimHeld=abs(x)>.19?min(.584,aimHeld+dt):0
     forceHeld=abs(z)>.19?min(.61,forceHeld+dt):0
     const delta=x*(.468+aimHeld*1.43)*dt+(input.lookX||0)*.38
     const adjust=z*(.561+forceHeld*1.5)*dt+(input.lookY||0)*.527
     if(abs(delta)+abs(adjust)>.00001){
      a.angle=clamp(a.angle+delta,-1.31,1.31)
      a.reach=clamp(a.reach+adjust,.184,2.846)
      guide()
     }
   }else if(a.phase==='slide'){
     carry+=min(.1,dt)
     while(carry>=STEP&&a.phase==='slide'){physics();carry-=STEP}
   }else if(a.phase==='settling'||a.phase==='windup'){
     wait-=dt
     if(wait<=0){
       if(a.phase==='windup')strike()
       else if(a.turns<6)prepare()
       else {
         set('done')
         a.won=a.scores[0]>a.scores[1]
         a.last=a.won?'Blue wins':a.scores[0]===a.scores[1]?'A draw':'Red wins'
         return {done:true,won:a.won}
       }
     }
   }
 }
 function prompt(){
   const mine=a.phase==='aim',them=a.phase==='windup'||a.player===1
   const title=mine?opposed?'Hit a red disc':'Aim for centre':a.phase==='settling'||a.phase==='done'?a.last:them?'Red shoots':'Blue shoots'
   return {labels:mine?['Flick','Shift seat']:['Applaud','Leave'],icons:mine?['disc','arrow']:['heart','stop'],
     brief:{title,sub:mine?'Pull back · Release':'Shot '+a.number+' of 3',stat:a.scores[0]+'  /  '+a.scores[1]}}
 }
 prepare()
 return Object.assign(a,{act,update,prompt,touch:draw,surface:.016})
}
