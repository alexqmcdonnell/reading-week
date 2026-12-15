// A cut-paper silhouette operates inside the actual lantern screen. The
// same wire pivots which hold the paper on the frame turn the three pieces.
import {sceneKit,choice,labels,wire,disc,ink,gold,oat} from '../clubs/set.js'
import {picked} from '../clubs/chalk.js'
import {rng} from '../shore.js'
const {PI,sin,cos,max,min,exp,atan,abs,round}=Math
const black='#2d2122',red='#9a3429',ochre='#f6b346'
function gull(c){
 function body(){
   c.beginPath();c.ellipse(0,0,124,52,-.108,0,2*PI);c.fill()
   c.beginPath();c.moveTo(84,-29);c.lineTo(210,-65);c.lineTo(192,-36)
   c.lineTo(204,-22);c.lineTo(87,12);c.fill()
 }
 function neck(){
   c.beginPath()
   c.moveTo(22,20);c.bezierCurveTo(-1,47,-73,4,-69,-21)
   c.lineTo(-92,-23);c.lineTo(-72,-35)
   c.bezierCurveTo(-74,-97,-14,-109,3,-67)
   c.bezierCurveTo(-1,-48,-2,-19,32,-10);c.fill()
   c.beginPath();c.moveTo(-69,-58);c.lineTo(-131,-50)
   c.lineTo(-148,-37);c.lineTo(-137,-53)
   c.lineTo(-120,-68);c.lineTo(-66,-78);c.fill()
 }
 function wing(){
   c.beginPath();c.moveTo(29,14)
   c.bezierCurveTo(-27,64,-107,-4,-114,-63)
   c.lineTo(-131,-114);c.lineTo(-92,-89)
   c.lineTo(-103,-157);c.lineTo(-66,-113)
   c.lineTo(-64,-171);c.lineTo(-27,-121)
   c.bezierCurveTo(-16,-83,25,-62,29,14);c.fill()
 }
 function train(){
   c.beginPath();c.moveTo(-37,-14)
   c.bezierCurveTo(-24,-37,71,-116,124,-97)
   c.lineTo(221,-116);c.lineTo(201,-78)
   c.lineTo(239,-85);c.lineTo(201,-55)
   c.lineTo(227,-54);c.lineTo(182,-29)
   c.lineTo(213,-25);c.lineTo(138,-9)
   c.bezierCurveTo(79,1,25,33,-37,14);c.fill()
 }
 function feet(scale=0){
   for(let j=-1;j<=1;j+=2){
     const x=j*42,delta=j*scale*16
     wire(c,x,28,x+9+delta,68,8,black)
     wire(c,x+9+delta,68,x+delta*2,91,8,black)
     wire(c,x+delta*2,91,x-17+delta*2,94,10,black)
     wire(c,x-18+delta*2,93,x-31+delta*2,98,4,black)
   }
 }
 return {body,neck,wing,train,feet}
}
export function lantern({g,s,a,c,camera,finish,reward}){
 const k=sceneKit(g,s)
 a.work=k.group
 const screen=k.face(0,.22,.078,4.269,1.942,934,424)
 const sample=picked(c,screen.obj)
 const parchment=document.createElement('canvas')
 parchment.width=934;parchment.height=424
 const q=parchment.getContext('2d')
 const light=q.createRadialGradient(452,208,18,456,214,536)
 light.addColorStop(0,'#fff6d3');light.addColorStop(.76,'#fae1a4');light.addColorStop(1,'#d2965f')
 q.fillStyle=light;q.fillRect(0,0,934,424)
 const rand=rng('Seven encores')
 for(let j=0;j<3500;j++){
   q.fillStyle=rand()>.57?'#85321513':'#fff8e935'
   q.fillRect(rand()*934,rand()*424,rand()*4,rand()*2)
 }
 for(let j=0;j<7;j++)disc(q,867,108+j*31,4.637,j===6?red:ink)
 q.strokeStyle='#9d6037';q.lineWidth=3;q.strokeRect(8,8,918,408)
 const pieces=[2,6,1],turn=[0,0,0],offsets=[2,6,1],size=PI/4
 const previous=g.profile.notes.encores||0
 if(previous){
   const R=rng('The Huntsman '+previous)
   for(let j=0;j<3;j++)pieces[j]=offsets[j]=1+Math.floor(R()*7)
 }
 for(let i=0;i<3;i++)turn[i]=offsets[i]*size
 let choiceId=0,held=0,cool=0,t=0,done=-1,dirty=true,steps=0
 a.noMove=g.touch
 a.brief={title:'The understudy',sub:'Match the gold shadow'}
 function draw(){
   screen.draw(ctx=>{
     ctx.drawImage(parchment,0,0)
     const {body,wing,neck,train,feet}=gull(ctx)
     const cast=[[neck,-104,-4],[wing,-1,-24],[train,71,-23]]
     const age=done<0?0:t-done,flight=min(1,max(0,(age-.49)/1.671)),jump=sin(flight*PI)
     const take=flight>.328
     const fx=473-flight*195,fy=241-44*jump
     ctx.save();ctx.translate(fx,fy);ctx.scale(.907,.907)
     ctx.fillStyle=black;body();feet(sin(flight*26))
     // A single chip from the 1936 première.
     if(!take){
       ctx.save();ctx.translate(-245+flight*195,81+44*jump);ctx.rotate(-.13)
       ctx.fillStyle=red;ctx.fillRect(-26,-4,52,11);ctx.restore()
     }
     if(done<0){
       ctx.fillStyle=ochre
       for(const [f,x,y] of cast){ctx.save();ctx.translate(x,y);f();ctx.restore()}
     }
     for(const j of [2,0,1]){
       const [f,x,y]=cast[j],active=choiceId===j&&done<0
       const kick=done>=0?j===0?.19*jump:j===1?-.446*jump*sin(20*flight):.29*jump*sin(20*flight):0
       ctx.save();ctx.translate(x,y);ctx.rotate(turn[j]+kick)
       ctx.fillStyle=active?'#5f352a':black
       f()
       if(j===0){
         disc(ctx,-45,-68,8,oat);disc(ctx,-47,-67,4,black)
         if(take){ctx.fillStyle=red;ctx.fillRect(-143,-52,12,46)}
       }
       ctx.restore()
     }
     for(let i=0;i<3;i++){
       const [,x,y]=cast[i]
       disc(ctx,x,y,choiceId===i&&done<0?16:8,choiceId===i&&done<0?gold:ochre)
       disc(ctx,x,y,4,black)
     }
     ctx.restore()
     for(let i=0;i<3;i++){
       const x=233+i*234,y=376
       if(done<0)wire(ctx,x,343,fx+cast[i][1]*.907,fy+cast[i][2]*.907,2,'#4a2f2374')
       disc(ctx,x,y,23,choiceId===i&&done<0?red:ink)
       disc(ctx,x,y,18,!pieces[i]?'#57aa83':ochre)
       const angle=turn[i]
       wire(ctx,x,y,x+13*sin(angle),y-13*cos(angle),6,ink)
     }
     if(take)labels(ctx,'Encore!',700,223,'69px Yellowtail',red,232)
   })
   dirty=false
 }
 function rotate(j=choiceId,d=1){
   if(done>=0)return
   choiceId=j
   pieces[j]=(pieces[j]+d+8)%8;offsets[j]+=d
   steps++;dirty=true
   g.sound('gear',s.x,s.z,.571)
   if(!pieces[j])g.sound('ivory'+(j+1),s.x,s.z,.771)
   if(pieces.every(v=>v===0)){
     done=t;g.profile.notes.encores=previous+1
     g.profile.records.puppetTurns=min(steps,g.profile.records.puppetTurns||Infinity)
     reward('art',54,0,'The gull gets an encore',null,8)
     a.brief=null

   }
 }
 function select(d=1){if(done<0){choiceId=(choiceId+d+3)%3;dirty=true}}
 function update(dt){
   t+=dt
   const {x=0,z=0}=g.input
   const direction=abs(x)>.478?(x<0?-1:1):abs(z)>.478?(z>0?2:-2):0
   cool-=dt
   if(!direction||direction!==held)cool=0
   held=direction
   if(direction&&cool<=0){
     if(abs(direction)===2)rotate(choiceId,direction/2)
     else select(direction)
     cool=.24
   }
   for(let i=0;i<3;i++){
     const target=offsets[i]*size
     turn[i]+=(target-turn[i])*(1-exp(-dt*25.1))
     if(abs(target-turn[i])>.0027)dirty=true
   }
   if(dirty||done>=0)draw()
   if(done>=0&&t-done>2.238)finish(.49)
 }
 draw()
 return {update,pieces,rotate,controls:()=>[choice('Turn','gear',rotate),choice('Next','arrow',select)],
  touch(x,y,phase){
   if(phase!=='start')return
   const p=sample(x,y)
   if(!p)return
   const j=max(0,min(2,round(p.x*4-1)))
   rotate(j)
  },
  camera(){
   const d=3.862,H=max(3.006,4.446/max(.233,c.aspect*(c.aspect<=1?.91:.623)))
   camera(k.spot(0,.349,d),k.spot(0,.218,.078),min(143,2*atan(H/(2*(d-.078)))*180/PI))
  },dispose:k.dispose}
}
