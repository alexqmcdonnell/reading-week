import {ink,lake,red,sun,snow,sheet,fern,lead,here,words,paint,line,oval,twinkle,paper,maple} from '../playbook/ink.js'
import {outfits} from '../actors/outfits.js'
const {PI,sin,cos,floor,max,min,sqrt,atan2,hypot}=Math
const hex=v=>'#'+v.toString(16).padStart(6,'0')
const colours=outfits.map(o=>Object.fromEntries(Object.entries(o).filter(q=>typeof q[1]==='number').map(([k,v])=>[k,hex(v)])))
// Trace the actor after the mounting pose, IK and suspension. All the
// contact points are in the plate, so a wave of the hand is yours.
function trace(c,f,outfit,scale,angle){
 const a=f.points.map(([x,y])=>[scale*x,-y*scale]),t=colours[outfit]||colours[0]
 const [waist,face,neck,,pack]=a
 const [rear,front,axle]=a.slice(-3)
 function seam(colour,w,...pts){
   line(c,ink,w+2.8,...pts)
   line(c,colour,w,...pts)
 }
 function leg(j){
    const boot=a[j+5],knee=a[j+4]
    seam(t.pants,5,...waist,...a[j+3],...knee,...boot)
    const [x,y]=boot
    paint(c,t.shoes,ink,1.8,x-4,y-2,x+1,y-2,[x+10,y-2,x+8,y+3],x-4,y+3)
    line(c,snow,1.2,x-3,y+1.4,x+6,y+1.4)
 }
 function sleeve(j){
   const hand=a[j+2]
   seam(t.sleeve,4.4,...a[j],...a[j+1],...hand)
   oval(c,...hand,3.2,3.5,t.wool,ink,1.45)
   if(hand[1]<neck[1]-5){
     twinkle(c,hand[0]+7,hand[1]-5.5,3.6,red,sun)
     twinkle(c,hand[0]+2,hand[1]-10,2.2,red,sun)
   }
 }
 const W=scale*.34
 for(const [x,y] of [rear,front]){
   oval(c,x,y,W,W,null,ink,3.4)
   oval(c,x,y,W-1,W-1,null,snow,1.4)
   for(let j=0;j<3;j++){
     const d=j*PI/3+angle,U=cos(d)*(W-2),V=sin(d)*(W-2)
     line(c,'#4d6868',.8,x-U,y-V,x+U,y+V)
   }
   oval(c,x,y,2,2.2,red,ink,1)
 }
 const wave=a[7][1]<a[13][1]
 leg(11);sleeve(wave?11:5)
 const [u,v]=front,[x,y]=rear
 const z0=(u-x)*.59,z1=(v-y)*.59
 const bar=[u-.2*z0+z1,v-.2*z1-z0]
 const seat=[waist[0]-2,waist[1]+3]
 seam(red,1.45,...axle,...rear,...seat,...bar,...front)
 seam(lake,1.65,...seat,...axle,...bar)
 line(c,ink,3,...bar,...a[13])
 oval(c,...axle,4,4,ink,sheet,1)
 line(c,ink,1.65,...a[10],...axle,...a[16])
 leg(5)
 const [h,b]=face
 const ar=atan2(h-waist[0],waist[1]-b)
 const shoulder=[waist[0]*.29+h*.71,waist[1]*.29+b*.71]
 here(c,...pack,ar)
 paint(c,t.bag,ink,1.6,-10,-7,[-10,-10,3,-9],5,8,[-10,9,-10,7])
 line(c,lead,1.5,-10,-3,-3,-3,[0,5],-9,5)
 oval(c,-7,1.5,2,2,snow,ink,1.1)
 c.restore()
 seam(t.coat,13,...waist,...shoulder)
 const [ix,iy]=waist
 line(c,sheet,1.35,ix-6,iy-2.8,ix+4,iy+1)
 line(c,ink,6,...neck,...shoulder)
 line(c,t.wool,4,...neck,...shoulder)
 const scarfx=neck[0]-6,scarfy=neck[1]+3
 line(c,ink,5.5,scarfx,scarfy,[scarfx-17,scarfy-7,scarfx-22,scarfy-3-2*sin(angle)])
 line(c,t.wool,2.8,scarfx,scarfy,[scarfx-17,scarfy-7,scarfx-22,scarfy-3-2*sin(angle)])
 here(c,h,b-5,ar*.39-.19)
 oval(c,0,0,11.6,11.4,ink)
 oval(c,3,2,8,8.6,'#f8c897',ink,1.4)
 paint(c,ink,null,0,-8,-5,0,-2,-1,3,-5,3,-4,8,-10,6)
 oval(c,0,4,2.2,2.1,'#f8c897',ink,1.2)
 oval(c,7,2,1.1,1.6,ink)
 line(c,ink,1.1,6,6,[8,7,9,5.8])
 paint(c,t.hat,ink,1.6,-11,-2,[-12,-17,9,-18,10,-4],-3,-1)
 oval(c,-2.5,-13,3.6,3.6,t.hat,ink,1.25)
 line(c,ink,5.8,-11,-1.2,[.5,-5,10,-2.2])
 line(c,t.hat,3.3,-11,-1.2,[.5,-5,10,-2.2])
 line(c,snow,1.1,-10,-2,[-3,-3.6,4,-3.5])
 c.restore()
 sleeve(wave?5:11)
}
function director(c,x,y,k,hop,angle){
 here(c,x,y,0,k)
 for(const r of [-1,1])line(c,ink,2,4*r-1,0,4*r,-11)
 c.translate(0,-hop)
 oval(c,0,-11,10,6,lead,ink,1.5)
 line(c,ink,4,5,-13,5,-23)
 here(c,5,-23,angle+.23)
 paint(c,ink,ink,.9,0,0,12,-1,12,.9,0,1.5)
 oval(c,0,-1,5.6,4.7,ink)
 oval(c,1,1,3.7,1.9,snow)
 oval(c,2.2,-2.8,1,1,snow)
 c.restore();c.restore()
}
export function drawing(c,fraction,w,h,clip){
 if(!clip)return
 const {d,frames,coat,high}=clip
 const u=max(0,min(.99999,fraction)),i=floor(u*frames.length)
 const f=frames[i],z=high>0?sqrt(f.h/high):0
 const x=55+207*(i+.5)/frames.length
 const lift=z*min(61,19+high*11)
 const ground=166,angle=i*1.923
 c.save();c.scale(w/320,h/194)
 c.lineJoin=c.lineCap='round'
 c.beginPath();c.rect(0,0,320,194);c.clip()
 paper(c,320,194)
 // The grandstand, in the opinion of the film society.
 line(c,lake,1.9,8,166,[200,165,312,167])
 for(let j=0;j<20;j++){
   const X=10+j*15
   line(c,'#bb977a',1.04,X+4,169,X,172)
 }
 c.save()
 c.globalAlpha=.74
 for(const side of [0,1]){
   const a=side*315+(side?-17:14)
   line(c,ink,1.6,a,166,a,96)
   paint(c,red,ink,1.3,a,96,a+21-42*side,102,a,106)
 }
 for(let j=0;j<9;j++){
   const U=81+j*19.5
   const a=atan2(-26-lift,x-U)
   director(c,U,163,.58+.12*cos(j*42),max(0,8-0.7*Math.abs(U-x+17)),a)
 }
 c.restore()
 oval(c,x,165,(1-z*.65)*27,1.96,'#18344469')
 const y=ground-2-lift
 for(let j=0;j<3;j++)line(c,lake,.94,x-47+j*8,y-34+j*4,x-30+j*5,y-34+j*4)
 here(c,x,y)
 trace(c,f,coat,36,angle)
 c.restore()
 here(c,14,9,-.035)
 maple(c,10,10,.82,-.41)
 words(c,'YOUR LONG JUMP',25,4,10.2,ink,157)
 c.restore()
 here(c,256,17,.039)
 words(c,(d/10).toFixed(1)+' M',0,-7,12.4,red,87,.5)
 line(c,red,1.7,-29,11,34,10)
 c.restore()
 for(let j=0;j<frames.length;j++){
   const X=16+292*(j+.5)/frames.length
   line(c,j===i?red:lake,j===i?3.3:1.29,X,182,X,j===i?175:179)
 }
 c.restore()
}
