// The tiny student who drew these has one favourite jacket, a bike
// that is never quite theirs, and a scarf with a lot of opinions.
import {ink,lake,red,sun,snow,sheet,lead,PI,tau,min,max,abs,sin,cos,cap,hypot,sqrt,mix,here,line,oval,paint} from './ink.js'

function toque(c,t,grin=0){
  paint(c,ink,ink,1.6,-10,-5,[-16,9,-6,11],3,11,6,6,6,-7)
  paint(c,sheet,ink,1.9,-2,-7,[10,-11,10,-1],12,1,10,2,[10,11,1,10],[-5,10,-5,6],[-12,5,-9,1],[-7,0,-6,2])
  line(c,ink,2.4,-6,-3,-6.7,3,[-5,-4],-2,0)
  oval(c,2.4,4,2.4,1.4,'#f4aa87')
  if(grin>.46)line(c,ink,1.6,3,.6,[4.5,-1.9,6.7,.2])
  else oval(c,5.3,-.1,1.2,1.7,ink)
  if(grin>.32)paint(c,ink,ink,1,4.5,5.5,8.5,4.4,[7,10.2,4.5,5.5])
  else line(c,ink,1.3,5,6,[6.2,7,8,5])
  // A white chalk line runs along the turned-back cuff.
  paint(c,red,ink,1.8,-12,-3,[-13,-16,-6,-16],[7,-18,10,-5])
  line(c,sheet,1.5,-11,-10,[-5,-14,6,-11])
  paint(c,red,ink,1.7,-12,-1,[-15,-1,-14,-6],[-6,-10,9,-8],[12,-8,11,-3],[.7,-4,-12,-1])
  line(c,'#92222c',.96,-10,-5,-9.8,-2.3,[-6,-6],-5.6,-3.5,[-2,-6],-1.7,-4,[2,-6.5],2.5,-4.2)
  const j=.4*sin(2*t)
  oval(c,-7+j,-16.6-j,4.25,3.8,snow,ink,1.65)
}
function tail(c,t,q){
  here(c,-5,-16,-q*.65)
  const a=3*sin(t),b=5*cos(t-.1)
  paint(c,red,ink,1.65,0,-3,[-14,a-7,-18,a-2.9],[-24,a+1,-31,b-1],-32,b+4,
    [-26,b+6,-18,a+2],[-12,a-1,0,2.2])
  line(c,snow,1.8,-25,mix(a,b,.55),-24,mix(a,b,.55)+3.1)
  line(c,red,1.4,-32,b,-36,b-1,[-32,b+3],-35,b+3.5)
  c.restore()
}
// End points are relative to the hip in the pose's local frame. The
// nearer sleeve and the further trouser ride over and under the frame.
function joint(x,y,X,Y,limit,side){
 const dx=X-x,dy=Y-y,d=max(.00001,hypot(dx,dy))
 const sag=side*sqrt(max(0,limit*limit-d*d*.25))/d
 return [(x+X)*.5+sag*dy,(y+Y)*.5-sag*dx]
}
function sleeve(c,x,y,hand,far){
 const [X,Y,bend=-1]=hand
 const elbow=joint(x,y,X,Y,10.5,bend)
 const stroke=[x,y,...elbow,X,Y]
 line(c,ink,8.5,...stroke)
 line(c,far?'#e7c799':snow,4.96,...stroke)
 const ex=mix(X,elbow[0],.26),ey=mix(Y,elbow[1],.26)
 line(c,lake,5,ex,ey,mix(ex,X,.24),mix(ey,Y,.24))
 oval(c,X,Y,3.6,3.4,red,ink,1.5)
}
function leg(c,foot,far){
 const [X,Y,a=0,bend=1]=foot
 const knee=joint(0,0,X,Y,12,bend)
 const row=[0,-1,...knee,X,Y]
 line(c,ink,8.9,...row)
 line(c,far?'#244656':'#315574',5,...row)
 line(c,snow,4.7,X,Y,mix(X,knee[0],.24),mix(Y,knee[1],.24))
 here(c,X,Y,a)
 paint(c,far?'#9b402f':red,ink,1.7,-3,-2,[.4,-.6,3,-1],[11,.6,9,3.9],-3,4.2)
 line(c,snow,1.4,-1,2.6,7.1,2.4,[3,.3],4,-.8)
 c.restore()
}
function coat(c,t,q){
 tail(c,t,q)
 // A yellow book bag and its paper luggage ticket.
 paint(c,sun,ink,1.9,-6,-17,[-16,-19,-16,-12],-15,-3,[-14,2,-5,1],-4,-8)
 line(c,lead,1.2,-16,-9,-10,-9,[-14,-13],-10,-13)
 oval(c,-13,-5.1,1.68,1.74,snow,ink,.78)
 paint(c,lake,ink,2,-7,1.5,[-11,-11,-4,-19],4,-17,[11,-11,8,2])
 line(c,'#063e46',2,-6,-.6,7,-.5)
 line(c,'#bfdcb9',1.1,-6,-1,5,-1)
 line(c,sheet,1.5,5,-9,[10,-10,6,-7],[9.5,-5.5,5,-5],5,-9)
 line(c,ink,6.5,-5,-17,6.9,-15.4)
 line(c,red,3.8,-5,-17,6.9,-15.4)
}
export function student(c,x,y,pose={}){
 const {t=0,k=1,lean=.08,angle=0,nod=0,grin=0,far=null,near=null,
    behind=[-5,21],ahead=[3,21],frame}=pose
 const dx=sin(lean)*12.6,dy=-cos(lean)*12.6
 here(c,x,y,angle,k)
 sleeve(c,dx+3,dy,far||[dx+5,4],true)
 leg(c,behind,true)
 if(frame)frame()
 leg(c,ahead,false)
 here(c,0,0,lean)
 coat(c,t,lean)
 c.restore()
 if(pose.headFront)sleeve(c,dx-2.8,dy+1.2,near||[dx-6,3],false)
 here(c,0,0,lean)
 here(c,1,-26,-.78*lean+nod)
 toque(c,t,grin)
 c.restore();c.restore()
 if(!pose.headFront)sleeve(c,dx-2.8,dy+1.2,near||[dx-6,3],false)
 else if(near)oval(c,near[0],near[1],3.6,3.4,red,ink,1.5)
 c.restore()
}
export function runner(c,x,ground,pose={}){
 const {t=0,k=1,fly=0,lean=.2,grin=0}=pose
 const reach=sin(t),turn=cos(t)
 const stride=[13.4*reach,21-8*max(0,turn)-3*abs(reach),-.14*reach+.52*max(0,turn)]
 const trailing=[-13.4*reach,21+8*min(0,turn)-3*abs(reach),.14*reach-.52*min(0,turn)]
 const foot=(a,b)=>a.map((v,i)=>mix(v,b[i],fly))
 const travel=k*(22.5+2.5*abs(turn))
 student(c,x,ground-travel,{t,k,lean,nod:-.094*fly,grin,
  behind:foot(trailing,[-20,6,1.15]),
  ahead:foot(stride,[16,12,-.24]),
  near:foot([-10*reach,-2-6*abs(reach)],[16,-20]),
  far:foot([4+10*reach,-2-5*abs(reach)],[-13,-4]),
  ...pose})
}
function wheel(c,x,t){
 here(c,x,-14)
 oval(c,0,0,12.8,12.94,'#fff4d275',ink,3.6)
 for(let i=0;i<4;i++){
   const a=t*.79+i*PI/4
   const u=11.6*sin(a),v=11.6*cos(a)
   line(c,'#687875',.94,-u,-v,u,v)
 }
 oval(c,0,0,10.93,11,null,snow,.85)
 oval(c,0,0,2.4,2.4,ink)
 c.restore()
}
export function rider(c,x,y,pose={}){
 const {t=0,k=1,pedal=t,manual=0,pitch=0,salute=0,load=0}=pose
 const hipX=-7-2.4*manual-1.5*load,hipY=-35-4*load+3*manual
 // Rotate about the rear hub. Its tyre stays on the road through a manual.
 here(c,x,y,pitch,k)
 c.translate(-21,-14)
 c.rotate(-.56*manual)
 c.translate(21,14)
 wheel(c,-21,t);wheel(c,21,t)
 const d=sin(pedal)*5.87,e=cos(pedal)*5.87
 const crank=[-2,-13]
 const frame=()=>{
   here(c,-hipX,-hipY)
   const tubes=[-21,-14,-8,-29,14,-29,...crank,-21,-14,[-9,-35],...crank,[21,-14],13,-35,17,-39]
   line(c,ink,4.4,...tubes)
   line(c,sun,1.43,...tubes)
   line(c,ink,3.8,-12,-34,-5,-34,[13,-38],21,-39)
   line(c,ink,1.2,-21,-15.3,-2,-16,[-21,-12.6],-2,-10)
   oval(c,...crank,3.45,3.45,snow,ink)
   line(c,ink,1.6,-2-d,-13-e,-2+d,-13+e)
   oval(c,14.8,-40,3.1,2.8,sun,ink)
   c.restore()
 }
 if(pose.parked){
   here(c,hipX,hipY)
   frame()
   c.restore()
 }else student(c,hipX,hipY,{
   frame,t,lean:.683-.204*manual+.1*load,nod:-.064+.41*manual-.09*salute,grin:salute+manual*.7,
   far:[20-hipX,-39-hipY],near:[16-hipX,-38-hipY],
   behind:[-3-d-hipX,-16-e-hipY,.2],
   ahead:[mix(-3+d-hipX,-22,salute),mix(-16+e-hipY,4,salute),.14+salute*1.17]
 })
 c.restore()
}
