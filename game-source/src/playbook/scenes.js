// These are the drawings at the bottom right of a stack of lecture notes.
// Time is slowed at the bit you want to try, the beats keep their order.
import {ink,lake,red,sun,sheet,snow,fern,lead,PI,tau,min,max,abs,sin,cos,cap,part,ease,mix,here,line,oval,paint,maple,twinkle,burst,words} from './ink.js'
import {student,runner,rider} from './student.js'
import {pines,lakefront,road,goose,geese,night,birches,campusFlags,strokes,college,shadow,landing,blossoms} from './campus.js'

const arc=(t,l,r)=>{const f=part(t,l,r);return f*(1-f)*4}
function swoop(c,x,y,w,h,colour=red){
 c.save()
 c.setLineDash([3,6])
 line(c,colour,2,x,y,[x+w*.446,y-2*h,x+w,y])
 c.restore()
}

const leaps=[[.091,.292,19],[.33,.562,32],[.603,.902,55]]
export function feet(c,t){
 college(c,t,true)
 geese(c,253-16*t,71,2,.77)
 road(c,t)
 let h=0,fly=0,loud=0
 const k=.94,x=43+t*232
 for(const [i,[a,b,top]] of leaps.entries()){
   const start=43+a*232,l=(b-a)*232
   const u=arc(t,a,b)
   h+=u*top
   fly+=min(1,u*1.31)
   if(t>a){
     c.save()
     c.globalAlpha*=.81*ease(t,a,a+.04)*(1-ease(t,b,b+.27))
     swoop(c,start,171,l,top)
     c.restore()
   }
   if(i===2)loud=u
   if(u>.65&&i===2)blossoms(c,x+28,70,(u-.65)*2.45,t*2)
   landing(c,start+l,173,part(t,b,b+.096),.67)
 }
 const phase=t*26.8
 shadow(c,x,174,1-h*.009)
 runner(c,x,173-h,{t:phase,k,fly,lean:.25-.26*fly,grin:fly,
   ...(loud>0?{near:[15,-19+22*loud],far:[11,-14-19*loud],ahead:[16+5*loud,12-loud*6,-.34]}:{})})
}

export function slide(c,t){
 birches(c,t)
 const x=44+204*t+24*ease(t,.646,.967)
 for(let i=0;i<8;i++){
   const xpos=30+38*i+23*sin(t*4+2*i)
   const y=55+(36*i+115*t)%110
   maple(c,xpos,y,.28+.081*(i%4),i+9*t,i%2?'#dd6d3b':'#d5a234')
 }
 road(c,t,true)
 const fly=arc(t,.119,.41),spring=arc(t,.644,.94)
 const slide=ease(t,.364,.453)*(1-ease(t,.593,.671))
 const h=33*fly+26*spring
 shadow(c,x,174,1+.31*slide-.015*h)
 if(slide>.16){
   for(let j=0;j<6;j++){
      const u=(t*4+j/6)%1
      const dx=x-9-54*u,dy=169-slide*abs(sin(u*3.9))*17*(.47+(j%3)*.28)
      maple(c,dx,dy,.34+.083*(j%4),t*14+j)
   }
   strokes(c,x-23,150,slide)
 }
 if(t>.644)landing(c,192,174,part(t,.644,.78))
 if(spring>.31)strokes(c,x-32,145-h,spring)
 if(!slide)runner(c,x,173-h,{t:21*t,k:.98,fly:fly+spring,lean:.23})
 else {
   const feet=(a,b)=>a.map((v,i)=>mix(v,b[i],slide))
   student(c,x,149-h+18*slide,{t:t*23,k:.98,lean:.26-.6*slide,grin:1,
     near:feet([-8,0],[-13,3]),far:feet([14,-14],[18,-6]),
     ahead:feet([10,15,0],[22,-3,-.76]),behind:feet([-10,10,.8],[13,1,-.19])})
 }
}
export function wheels(c,t,bell=false){
 const x=58+t*213
 if(!bell){
   lakefront(c,t)
   geese(c,88-36*t,70,3)
   road(c,t)
 }else{
   campusFlags(c,t)
   road(c,t)
 }
 const air=bell?arc(t,.16,.723):arc(t,.184,.476)
 const climb=bell?0:ease(t,.417,.56)*(1-ease(t,.79,.899))
 const salute=bell?ease(t,.391,.434)*(1-ease(t,.599,.7)):0
 const f=part(t,.391,.702)
 const phase=bell?part(t,.16,.723):part(t,.184,.476)
 const pitch=-.256*sin(phase*tau)
 const y=174-air*(bell?46:27)
 const load=cap(1-abs(t-(bell?.16:.184))*24)
 if(!bell){
   // The same maple lands in the basket margin on each turn of the page.
   maple(c,130-24*t,166-14*ease(t,.38,.55),.7,4*t)
   if(climb>.21)strokes(c,x-46,154,.74*climb)
 }else{
   const bird=280-150*ease(t,.623,1)
   const b=part(t,.476,.626),flap=ease(t,.57,.682)
   const gy=171-79*ease(t,.528,.773)-17*flap*sin(PI*t*5)
   const kick=5*flap
   line(c,lead,1.47,bird-2,gy-6,bird-2+kick,gy,[bird+3,gy-6],bird+2+kick,gy)
   goose(c,bird,gy-4,-1.12,.94*sin(PI*b))
   if(flap>0){
     here(c,bird,gy-12,.24+sin(t*39)*.82,flap)
     paint(c,'#a08665',ink,1.42,0,2,[8,-6,10,-18],6,-16,4,-22,2,-18,-2,-19,[-8,-11,-3,0])
     line(c,lead,1.3,6,-16,3,-9,[2,-17],0,-10)
     c.restore()
   }
   if(b>0&&b<1)burst(c,bird-13,gy-21,sin(PI*b)*.67,-2.14)
 }
 shadow(c,x,175,1.47-.63*air)
 landing(c,x-22,174,part(t,bell?.723:.476,bell?.829:.58),.95)
 rider(c,x,y,{t:17*t,pedal:bell?min(.19,t)*21:21*(min(.334,t)+max(0,t-.8)),manual:climb,pitch,salute,load})
 if(salute>0){
   if(t<.611){
     here(c,x+40,58,-.196,.8+.24*sin(f*PI))
     words(c,'DING!',0,0,15,red)
     c.restore()
   }
   burst(c,x+20,y-41,.76+.36*cos(f*6),-.48,red)
 }
}

function house(c){
 // View along the brazen gutter. The wraps and downpipe are in the same
 // places as the ones the maintenance crew put on the little store roofs.
 paint(c,'#e9b17f',ink,2,176,96,323,94,325,188,175,187)
 const mortar='#c78060'
 for(let i=0;i<8;i++){
   const y=112+i*10.2
   line(c,mortar,1.42,176,y,323,y-.9)
   for(let x=180+13*(i%2);x<=320;x+=28)line(c,mortar,1.43,x,y,x+.6,y-10)
 }
 paint(c,sheet,ink,2,237,118,283,116,284,170,237,172)
 paint(c,lake,ink,1.48,241,121,278,120,279,167,241,168)
 line(c,sheet,3,240,140,279,140,[259,120],259,169)
 line(c,fern,1.3,245,133,252,125,[245,137],255,126,[264,132],272,124)
 paint(c,fern,ink,2,232,168,290,167,290,173,231,174)
 line(c,ink,11.7,195,96,196,107,202,113,202,177,196,180)
 line(c,lake,8,195,96,196,107,202,113,202,177,196,180)
 line(c,sun,4,198,126,206,126,[198,161],206,161)
 paint(c,lake,ink,2.3,169,93,320,92,321,102,169,104)
 line(c,snow,1.56,170,96,320,95)
 for(let x=181;x<320;x+=43){
    line(c,ink,9,x,93,x+1,103)
    line(c,sun,6,x,92,x+1,103)
 }
}
export function roof(c,t){
 geese(c,53+t*21,75,2)
 c.save();c.globalAlpha*=.65
 pines(c,t*.41);c.restore()
 road(c,t)
 here(c,0,5)
 house(c)
 c.restore()
 const h=part(t,.329,.581),up=ease(t,.573,.79)
 const reach=ease(t,.182,.347)
 const x=42+112*part(t,0,.348)+59*ease(t,.631,.811)+40*part(t,.811,1)
 const tilt=sin(up*PI),u=part(t,.159,.36)
 const y=154-38*(1-(1-u)**2)+1.2*sin(h*tau)-38*up-9*tilt
 const k=.746
 if(t<.805)shadow(c,min(x,148),174,1-.58*reach)
 if(t>.712)shadow(c,x,98,.84)
 if(t<.159)runner(c,x,173,{t:30*t,k})
 else if(t<.803){
   const f=ease(t,.59,.728)
   const take=reach*(1-ease(t,.662,.744))
   const grasp=(tx,ty,side)=>{
     const handX=(tx-x)/k,handY=(ty-y)/k
     const shoulder=3-side*3,dx=mix(13,handX,take)-shoulder,dy=mix(-14+side*2,handY,take)+12
     const mag=min(1,22.5/Math.hypot(dx,dy))
     return [shoulder+mag*dx,-12+mag*dy,-1]
   }
   student(c,x,y,{k,t:t*27,lean:.206+.44*tilt,nod:-.13+.27*tilt,grin:up,headFront:t<.67,
     near:grasp(168,98,1),far:grasp(174,99,-1),
     behind:[-14+17*reach,9+8*reach-6*tilt,.27],
     ahead:[10+6*sin(f*PI),11-9*tilt+10*up,-.35+.54*f]})
 }else runner(c,x,97,{t:26*t,k})
 if(t>.34&&t<.51)burst(c,167,93,arc(t,.34,.51)*.83,-1.78)
 if(t>.726)landing(c,220,97,part(t,.775,.882),.62)
}

function wing(c,x,y,t,k,open){
 const spread=.076+.924*open
 here(c,x,y,-.054+.054*sin(t*12),k)
 line(c,ink,1.7,-12,-24,-41*spread,-56,[9,-20],43*spread,-60)
 student(c,0,0,{t:t*14,k:.89,lean:.14,nod:-.13,grin:1,
   behind:[-19,10,.77],ahead:[-10,18,.52],far:[16,-33,1],near:[-10,-30,-1]})
 here(c,0,-54,-.07*sin(t*12),spread,spread)
 paint(c,snow,ink,2,-78,-18,63,-6,12,8,-9,17)
 paint(c,red,ink,1.8,-78,-18,-15,6,63,-6,-3,-5)
 paint(c,'#dabd86',ink,1.35,-15,6,-9,17,63,-6)
 paint(c,snow,ink,1.66,63,-6,-18,5,-62,-2,-24,-18)
 line(c,ink,1.37,-45,-3,-29,-10,[-37,-1],-20,-10,[-28,-.5],-12,-11)
 maple(c,2,-5, .49,.09)
 c.restore()
 c.restore()
}
export function air(c,t){
 night(c,t)
 const x=37+226*t
 const y=110-22*arc(t,.095,.469)+45*part(t,.4,1)
 const f=ease(t,.347,.48)
 const k=.82
 // The slate ends in open air, well above a little tree on the shore.
 paint(c,'#d6916c',ink,1.66,-5,135,87,134,87,199,-2,196)
 paint(c,lake,ink,1.71,-4,128,95,128,95,138,-5,141)
 line(c,sun,4,79,128,79,137)
 line(c,'#fff6d9',2,1,150,78,149,[5,161],78,161,[1,172],78,172)
 if(t<.34){
   runner(c,x,y+18,{t:t*25,k,fly:min(1,arc(t,.095,.565)*1.54)})
 }else{
   wing(c,x,y,t,k,f)
   if(t>.49)strokes(c,x-34,y-6,.8,snow)
 }
 const jump=arc(t,.33,.477)
 if(jump>0)blossoms(c,143,57,jump)
}
function knotted(c,t){
 const sink=12*arc(t,.451,.58)
 const y=x=>154+12*sin(x*PI)+sink*max(0,1-2.8*abs(.421-x))
 for(let i=0;i<20;i++){
   const x=48+i*12
   line(c,lake,1.27,x,y(i/20),x-9,y((i-.75)/20)+11)
   line(c,lake,1.25,x,y(i/20),x+8,y((i+.66)/20)+11)
 }
 for(let j=0;j<2;j++){
   for(let i=0;i<20;i++)line(c,j?lake:ink,j?1.72:2.48,
     48+i*12,y(i/20)+j*11,60+i*12,y((i+1)/20)+j*11)
 }
}
export function rope(c,t){
 pines(c,t)
 const turn=part(t,.282,.453),angle=ease(t,.584,.877)
 const x=36+46*ease(t,0,.283)+62*turn+127*part(t,.58,.91)
 const swingX=82+68*ease(t,.283,.52)-32*ease(t,.52,.808)+27*ease(t,.816,1)
 const swingY=56+26*sin(part(t,.18,.79)*PI)
 for(const j of [0,1]){
    const side=j?284:20
    line(c,lead,9,side,112,side,193)
    paint(c,'#d59c5b',ink,1.73,side-33,112,side+33,112,side+32,122,side-33,122)
    line(c,ink,1.6,side-19,122,side,137,side+19,122)
    for(let v=0;v<6;v++)line(c,ink,1.2,side-10+v*6,119,side-5+v*6,113.7)
 }
 knotted(c,t)
 const hx=t<.283?x+5:swingX+5
 line(c,lead,1.78,105,42,hx-11,swingY,[125,42],hx+10,swingY)
 line(c,ink,5,hx-13,swingY,hx+12,swingY)
 line(c,sun,2,hx-11,swingY,hx+11,swingY)
 const bounce=arc(t,.576,.913)
 const k=.772
 if(t<.11)runner(c,x,111,{k,t:t*23})
 else if(t<.283){
   student(c,x,swingY+32,{t:t*16,k,lean:.14,near:[-7,-41,-1],far:[19,-41,1],ahead:[13,15,-.32],behind:[-12,17,.48]})
 }else if(t<.58){
   const dip=arc(t,.454,.58)
   const y=101+46*turn**1.99+12*dip
   student(c,x,y,{t:t*14,k,lean:.18,near:[-13,-15+13*turn],far:[17,-26+21*turn],behind:[-9,18,.54],ahead:[11,19,-.1]})
 }else {
   const rise=part(t,.58,.913)
   const y=147-54*rise-38*bounce
   const curl=sin(angle*PI),out=1-curl
   student(c,x,y,{k,t:t*11,lean:.06+.34*curl,grin:1,angle:angle*tau,
     near:[12,-21*out+curl*3],far:[14,-22*out+curl],behind:[-10*out,19-15*curl,.5],
     ahead:[11,19-17*curl,-.1]})
   if(bounce>.7)blossoms(c,x-29,y-4,(bounce-.7)*3,t)
 }
 if(t>.58)landing(c,142,163,part(t,.58,.677))
}
