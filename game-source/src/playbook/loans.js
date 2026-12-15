// Two more notes from the bike shed. A parked loan has both wheels on
// the paper and the chalk kick-plate shows the actual change of heading.
import {ink,lake,red,sun,sheet,snow,fern,lead,PI,tau,min,max,abs,sin,cos,part,ease,mix,here,line,oval,paint,maple,twinkle,burst} from './ink.js'
import {student,runner,rider} from './student.js'
import {wind,shadow,landing} from './campus.js'

function wall(c,t){
 const blue='#4e91a4',ochre='#b18645'
 // Shingle courses and the scarf-tied ladder on the science wing.
 paint(c,'#b0cdc3',null,0,-3,162,[24,123,64,133],[113,148,129,126],[152,108,218,134],322,125,322,191,-5,191)
 wind(c,t,82-52*t,86)
 wind(c,t,127-42*t,56)
 paint(c,'#efd5a0',null,0,0,173,322,172,322,194,-1,194)
 line(c,ink,2.16,0,174,[156,173,322,174])
 for(let j=0;j<7;j++){
    const x=j*28
    line(c,lead,1.16,x,181+j%5,x+4,181+j%5,[x+11,168],x+15,171,x+16,165)
 }
 paint(c,blue,ink,2,188,99,322,99,324,176,188,177)
 for(let j=0;j<7;j++){
    const y=106+j*10
    line(c,'#aad3c9',1.34,191,y+.87,320,y)
    line(c,'#356078',1.85,191,y,321,y-.7)
 }
 paint(c,snow,ink,2,180,96,322,95,322,104,180,104)
 for(let j=0;j<2;j++){
    const x=215+j*58
    paint(c,snow,ink,1.89,x,163,x,133,[x+17,100,x+35,133],x+34,163)
    paint(c,ink,null,0,x+4,158,x+4,134,[x+17,108,x+31,134],x+30,158)
    line(c,sheet,2.7,x+18,122,x+17,161,[x+3,136],x+32,136,[x-2,163],x+37,163)
    twinkle(c,x+10,145,3.41,sun)
 }
 // The upright brass bell, just where the ladder meets the parapet.
 const touch=sin(PI*part(t,.768,.988)),angle=.51*touch*sin(t*87)
 line(c,ink,2.67,174,93,174,70,194,70)
 here(c,182,71,angle)
 oval(c,0,17,2.4,2.4,ink)
 paint(c,sun,ink,1.6,-9,16,-6,13,[-6,-3,0,1],[6,0,6,12],9,16)
 line(c,lead,1.2,-5,11,5,11)
 c.restore()
 if(touch>0)burst(c,173,81,touch*.78,PI,red)
 for(let j=0;j<10;j++){
   const y=98+j*8
   line(c,lead,3.7,164,y,179,y-.3)
   line(c,sun,1.3,164,y-.2,179,y-.3)
 }
 line(c,ink,5.4,163,90,162,174,[179,83],178,174)
 line(c,ochre,2.13,163,91,162,173,[179,86],178,173)
 line(c,red,3,179,84,173,86,164,82,148,87)
}
export function ladder(c,t){
 wall(c,t)
 const slow=part(t,0,.298)
 const x=48+79*(1-(1-slow)**2)
 const y=174-7*sin(PI*part(t,.323,.497))
 const k=.716
 shadow(c,x,174,1.17)
 rider(c,x,y,{k,t:11*slow,pedal:13*min(t,.13),parked:t>=.415})
 if(t<.415)return
 const u=part(t,.415,.532),v=part(t,.519,.742)
 const over=ease(t,.747,.875)
 const hip=x+22*u+57*ease(t,.759,.885)+22*ease(t,.885,.936)
 const rise=146-9*u-33*v-28*over-8*sin(over*PI)
 const step=sin(v*PI*4)
 if(t>.885){
   const t0=part(t,.885,1)
   shadow(c,hip,96,.8)
   if(t0<.34)runner(c,hip,96,{t:t*42,k})
   else student(c,hip,96-25*k,{t:t*16,k,grin:1,far:[18,-24+5*sin(t*78)]})
   return
 }
 const grip=(target,d,hand=false)=>{
   const f=ease(over,.21,.6)
   return [mix(20*target,hand?15:6,f),d]
 }
 const legs=sin(PI*v)*2.3
 student(c,hip,rise,{t:t*15,k,lean:.17+.28*sin(over*PI),nod:-.1,
   near:grip(.83,-19-8*step,true),far:grip(1.14,-20+7*step,true),
   ahead:grip(.66,13+5*step+5*over-legs),behind:grip(.37,13-6*step+6*over-legs)})
}

function tyre(c,x,y,t,out){
 here(c,x,y,-.145*out)
 const r=3.2+11*out
 oval(c,0,0,r,16.24,'#f9ecc8c9',ink,3.93)
 for(let i=0;i<4;i++){
    const a=sin(t+PI*i*.25)*(r-1.5),b=cos(t+PI*i*.25)*14
    line(c,lead,.94,-a,-b,a,b)
 }
 oval(c,0,0,r-1.47,14.36,null,snow,1.13)
 oval(c,0,0,2.72,2.68,ink)
 c.restore()
}
function back(c,t,out,speed){
 here(c,0,0,.083*out)
 const x=-4-25*out,u=2+21*out,y=-17-4*out,v=-40+14*out
 const sx=-5*out,sy=-44
 const pedal=sin(12*speed)+.1
 tyre(c,u,v,t*12,out)
 function seam(n,colour,...q){
   line(c,ink,n+3.1,...q);line(c,colour,n,...q)
 }
 seam(3,sun,x,y,sx,sy,-1,-23,x,y,[-1,-23],u-4,-45,u,v)
 seam(3,sun,sx,sy,u-4,-45)
 line(c,ink,5.1,u-19,-49,u+9,-49,[sx-6,sy],sx+3,sy)
 // Far leg, far sleeve and one striped shoe.
 seam(5.4,'#2d5370',sx+1,sy,9,-39,9,-28-pedal*7)
 seam(4.9,red,8,-29-pedal*7,13,-28-pedal*7)
 seam(4.7,snow,-9,-54,-19+14*out,-58,-15+21*out,-49)
 oval(c,-15+21*out,-49,3.47,3.59,red,ink)
 seam(4.7,snow,sx+7,-56,18+4*out,-58-6*out,u+8,-49)
 oval(c,u+8,-49,3.47,3.59,red,ink)
 tyre(c,x,y,t*12,out)
 seam(5.94,'#2d5370',sx,sy,-14,-41,-10+3*out,-25+pedal*7)
 seam(5.3,red,-11+2*out,-24+pedal*7,-5+3*out,-25+pedal*7)
 // The bike tucks to one side, the student leans the other way.
 here(c,sx+1,sy,.285*out)
 paint(c,lake,ink,2.2,-12,3,[-16,-25,-3,-23],[12,-26,13,1])
 const gust=3.5*sin(t*26)
 paint(c,red,ink,1.8,-8,-21,[-23,-20,-30,-28],[-32,-31,-43,-26+gust],-47,-31+gust,
    [-29,-39,-27,-33],[-24,-29,-7,-29])
 line(c,snow,1.97,-38,-36+gust,-37,-30+gust)
 oval(c,0,-28,12,11,ink,ink,2)
 paint(c,red,ink,2,-13,-30,[-13,-43,0,-42],[10,-44,12,-32],[-2,-29,-13,-30])
 line(c,snow,1.59,-10,-37,[-2,-34,9,-37])
 oval(c,-2,-43+gust*.234,4.24,3.92,snow,ink,1.51)
 paint(c,red,ink,2,-14,-34,[0,-31,12,-34],13,-28,[-1,-25,-14,-28])
 line(c,red,4.11,-8,-22,9,-22)
 paint(c,sun,ink,2,-11,0,-11,-14,[-11,-22,-1,-21],[11,-21,10,-12],10,0,[1,4,-11,0])
 line(c,lead,1.21,-9,-6,8,-6)
 oval(c,2,-13,5.2,5.2,snow)
 maple(c,2,-13,.383,-.16)
 c.restore()
 c.restore()
}
function ramp(c,t){
 const f=ease(t,.05,.4)
 // A low, lacquered strip, like the kickboard on Pencil Hill.
 const a=161+44*f
 paint(c,fern,null,0,-4,132,[61,86,104,115],[197,151,242,110],[285,99,320,115],322,199,-5,195)
 paint(c,'#eac594',null,0,-4,175,150,119,169,119,326,180,326,195,-4,195)
 // The little boathouse falls away to the side as the camera follows.
 here(c,85-111*t,126+29*t,-.019,.6+.49*t)
 c.globalAlpha*=.65
 paint(c,red,ink,1.68,-29,4,-28,-23,1,-38,32,-22,37,6)
 paint(c,lake,ink,1.61,-31,-20,-15,-38,9,-41,37,-27,5,-17)
 paint(c,sheet,ink,1.33,7,-19,23,-33,37,-21,38,5,6,4)
 line(c,snow,1.42,-23,-14,-5,-14,[-23,-8],-5,-8,[-23,-2],-5,-2)
 paint(c,ink,null,0,16,3,16,-14,27,-15,28,4)
 c.restore()
 here(c,214+122*t,133+33*t,0,.69+.81*t)
 c.globalAlpha*=.71
 line(c,lead,4.28,-3,14,1,-37)
 paint(c,sun,null,0,-18,-26,[-33,-31,-24,-46],[-12,-67,8,-60],[32,-59,31,-40],[26,-20,9,-20])
 line(c,lead,1.89,1,-37,7,-43,[.8,-26],-12,-39)
 maple(c,-13,-42,.65,t,'#db783e')
 c.restore()
 paint(c,sheet,ink,1.83,75,a,240,a,280,a+40,44,a+40)
 for(let i=0;i<8;i++){
   const x=76+20.5*i
   paint(c,i%2?ink:sun,null,0,x,a+1,x+20,a+1,x+21,a+9,x-1,a+9)
 }
 for(let i=0;i<17;i++){
   const u=(t*2.4+i*.456)%1,b=115+74*u,y=(i%4+1)*13
   const x=158+(i%2?1:-1)*(18+158*u+y)
   line(c,lake,.9+u,x-2,b-1,x+1,b+1,x+4,b-4)
 }
}
export function whip(c,t){
 const jump=part(t,.196,.769),h=4*jump*(1-jump)
 const out=ease(t,.283,.431)*(1-ease(t,.541,.729))
 const x=150+28*ease(t,.398,.97),y=178-43*h
 ramp(c,t)
 shadow(c,x,179,.97-.42*h)
 if(out>.05){
   here(c,x-7,y-20,0,out)
   line(c,red,2.72,-30,-17,[-63,-18,-67,3])
   line(c,red,1.69,-38,-12,[-58,-14,-61,5])
   c.restore()
   burst(c,x+34,y-56,out*.845,-.42)
 }
 landing(c,x,177,part(t,.769,.881),1.33)
 here(c,x,y)
 back(c,t,out,min(t,.207)+max(0,t-.771))
 c.restore()
}
