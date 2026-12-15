import {ink,lake,red,sun,sheet,snow,fern,lead,PI,tau,sin,cos,abs,max,cap,mix,here,line,paint,oval,maple,twinkle,words} from './ink.js'

export function head(c,txt){
 // The same little two-ink rubber stamp travels with the book.
 here(c,270,22,-.12)
 maple(c,-16,1,.87,.1)
 words(c,'LOOSE',-2,-10,8.5,red,33)
 words(c,'LEAF',-2,2,8.5,red,33)
 line(c,red,1.4,-3,14,[6,12,29,14])
 c.restore()
 here(c,19,15,-.027)
 const m=Math.min(209,txt.length*16.14)
 paint(c,'#fed05dc7',null,0,-5,15,[m*.61,10,m+6,12],m-1,18,m+8,18,[m*.7,22,-4,26])
 words(c,txt,0,0,20,ink,m,0,2.28)
 c.restore()
}
function pine(c,x,y,k,light=false){
 here(c,x,y,-.051*sin(x),k)
 const col=light?'#7ba79a':lake
 line(c,col,2.76,0,0,-.7,-43)
 paint(c,col,null,0,0,-52,9,-32,5,-33,13,-19,6,-20,16,-9,[0,-6,-15,-9],-7,-21,-12,-20,-5,-33,-8,-32)
 line(c,sheet,1,-.7,-36,0,-7,[-4,-26],0,-22,4,-27,[-7,-18],0,-14)
 c.restore()
}
const haze='#789899'
export function lakefront(c,t){
 c.save();c.globalAlpha*=.64
 const x=207-12*t,y=86+sin(t*2)
 oval(c,x,y,27,26,'#ffc240')
 for(let i=0;i<12;i++){
   const a=i*PI/6
   line(c,'#eea437',1.68,x+31*cos(a),y+31*sin(a),x+(33+i%4)*cos(a),y+(33+i%4)*sin(a))
 }
 paint(c,'#b4cac0',null,0,-4,117,[19,112,27,107],[45,91,79,106],[118,113,148,98],[178,91,207,107],[232,105,276,99],330,103,330,122,-5,122)
 line(c,haze,1.3,0,117,[19,112,27,107],[45,91,79,106],[118,113,148,98],[178,91,207,107],[232,105,276,99],330,103)
 const x0=281-26*t
 for(let i=0;i<6;i++)pine(c,x0+10*i,120,.42+.36*cos(i*.56),true)
 paint(c,'#a3c9bc',null,0,-5,116,[60,114,318,117],325,182,-4,182)
 line(c,lake,1.2,0,116,[170,115,322,117])
 for(let i=0;i<35;i++){
   const m=(991*i)%343-12-6*t,b=120+(i*7)%45
   line(c,i%3?snow:haze,1.33,m,b,m+5+(i%7)*1.86,b-.44)
 }
 // The pennant points inland, even when the book is turned around.
 here(c,261-46*t,132+sin(t*8)*.85,-.061*sin(t*8))
 line(c,ink,1.43,0,0,0,-33)
 paint(c,snow,lake,1.15,-1,-29,-12,-4,-1,-5)
 paint(c,snow,lake,1,3,-23,10,-5,3,-4)
 paint(c,red,null,0,-1,-35,-10,-33,-1,-31)
 paint(c,lake,null,0,-16,-2,15,-3,9,1,-11,2)
 c.restore()
 c.restore()
}
export function pines(c,t){
 c.save();c.globalAlpha*=.56
 paint(c,'#c4d3b6',null,0,-2,190,-4,125,[82,84,140,111],[218,155,322,97],324,195)
 for(let i=0;i<18;i++){
   const x=i*22-27*t
   const k=.52+.107*(i*5%6)
   pine(c,x,140+18*sin(i*.61),k,true)
 }
 c.restore()
 pine(c,17-14*t,177,1.61);pine(c,49-15*t,182,1.12)
 pine(c,336-35*t,182,1.84)
}
export function college(c,t,late=false){
 c.save()
 c.globalAlpha*=.56
 here(c,late?151-84*t:224-64*t,155)
 const brick='#dd9879'
 paint(c,'#efce96',haze,1.63,-175,1,-175,-31,145,-33,145,0)
 paint(c,'#588780',haze,1.32,-181,-31,-162,-45,127,-48,151,-33)
 for(let j=-7;j<=6;j++){
   const u=j*24+7
   paint(c,lake,null,0,u-4,-1,u-4,-20,[u,-31,u+5,-20],u+5,-1)
   line(c,sheet,.72,u,-22,u,-9,[u-4,-16],u+5,-16)
 }
 paint(c,brick,lead,1.56,-18,0,-21,-61,20,-62,16,0)
 paint(c,fern,haze,1.6,-21,-61,-21,-87,20,-86,20,-61)
 paint(c,lake,lake,1.66,-24,-85,-14,-96,-8,-96,-1,-107,7,-96,12,-96,23,-85)
 line(c,lake,1.4,-1,-104,-1,-116)
 paint(c,red,null,0,-1,-116,[6,-114,15,-116],12,-112,[8,-109,-1,-110])
 oval(c,-1,-73,9.4,9.5,snow,ink,1.44)
 line(c,ink,1.7,-1,-79,-1,-73,4,-70)
 for(let i=0;i<3;i++){
   const u=-12+i*12
   paint(c,lake,null,0,u-3,-50,u,-54,u+3,-50,u+3,-39,u-3,-39)
 }
 paint(c,ink,null,0,-8,0,-9,-19,[0,-39,9,-19],8,0)
 line(c,lead,2.28,-20,-61,22,-62,[-19,-34],17,-34)
 c.restore()
 for(let i=0;i<8;i++)pine(c,29+i*53-82*t,165,.5+(i*3%4)*.27,true)
 c.restore()
}
export function geese(c,x,y,count=3,k=1){
 here(c,x,y,0,k)
 for(let i=0;i<count;i++){
   const h=i*i*2,j=i*19
   line(c,lake,1.79,j,h,[j+4,h-1,j+6,h+5],[j+9,h,j+14,h-1])
 }
 c.restore()
}
export function goose(c,x,y,k=1,honk=0){
 here(c,x,y,0,k,abs(k))
 paint(c,'#a28970',ink,1.55,-17,-10,[-11,-7,-6,-10],[6,-15,10,-9],[15,-2,3,0],[-6,.5,-12,-6])
 paint(c,snow,ink,1,-6,-4,[3,-2,6,-9],10,-8,[14,-3,5,0],[0,1,-6,-4])
 line(c,lead,1,-4,-9,-8,-7,[-2,-8],-6,-6,[1,-8],-3,-5)
 here(c,8,-8,honk*.43)
 line(c,ink,4.8,1,1,[2,-2,0,-6],[0,-14,5,-14])
 oval(c,4,-14,4.1,3.3,ink)
 oval(c,2.7,-13.1,1.93,1.32,snow,null,0,-.16)
 oval(c,5.55,-14.87,.66,.66,snow)
 paint(c,ink,null,0,7,-15,12,-12.4,6,-13.5)
 line(c,ink,1.3,6,-12,11,-12.3+3*honk)
 c.restore()
 c.restore()
}
// Nobody spent much time on the constellations on the original sheet,
// except for one student who kept joining the dots into a bicycle.
export function night(c,t){
 const gradient=c.createLinearGradient(0,38,0,182)
 gradient.addColorStop(0,'#153d54')
 gradient.addColorStop(.55,'#396877')
 gradient.addColorStop(.92,'#77aa9c')
 paint(c,gradient,null,0,-6,50,40,48,31,45,144,47,204,44,198,46,284,45,274,48,324,47,328,181,62,179,54,182,-8,178)
 line(c,'#346174',1.8,85,44,157,44,[162,44],178,43.9,[254,45],312,43)
 const moon=244-t*26
 here(c,moon,77,-.1)
 paint(c,'#ffd881',null,0,6,-19,[-28,-21,-30,21,0,20],[12,20,18,9],[-6,18,-14,-11,6,-19])
 c.restore()
 for(let i=0;i<38;i++){
   const x=(i*79)%360-19*t,y=54+(i*87)%69
   if(abs(moon-x)<21&&abs(y-77)<23)continue
   if(i%6)oval(c,x,y,.92,.78,'#fffaddc1')
   else twinkle(c,x,y,2.47+1.23*cos(i+t*PI*3),'#ffe29d')
 }
 // Two wheels written into the stars above the roof.
 here(c,47-23*t,80,.22)
 line(c,'#fce9ba83',1,-18,4,-12,-10,8,-10,-5,4,-18,4,[-5,4],-12,-10,[14,4],8,-10,6,-15)
 for(const x of [-18,14]){
   oval(c,x,4,6,6,null,'#fdf5b7ab',.7)
   twinkle(c,x,4,2.7,sun)
 }
 twinkle(c,-12,-10,2,snow)
 twinkle(c,8,-10,1.6,snow)
 oval(c,-5,4,1,1,snow)
 c.restore()
 paint(c,'#2d6068',null,0,-3,117,[25,95,66,112],[89,121,125,109],[196,91,224,115],[249,132,264,112],[285,104,325,96],325,134,-6,135)
 paint(c,'#699997',null,0,0,134,322,134,322,175,0,172)
 for(let i=0;i<17;i++){
   const x=(i*67)%371-33*t,y=136+(i*83)%15
   line(c,'#fff8da8f',1.31,x,y,x+5+i%6,y-.29)
 }
 for(let i=0;i<5;i++){
   const y=137+i*3.3,r=9+.7*sin(8*t+i)*5
   line(c,'#ffe08e',1.32,moon-r,y,moon+r,y-.1)
 }
 for(let i=0;i<16;i++){
   const x=57+i*21-33*t
   const r=(45+12*cos(i*6.9)+6*sin(i*4.32))/52
   pine(c,x,182,r,i%3===1)
 }
}
export function birches(c,t){
 c.save()
 c.globalAlpha*=.82
 for(const [i,col] of ['#eab152','#d9783c','#d59333','#df9743','#e2ab42','#ea8042'].entries()){
   const x=i*92-99*t-16
   const y=54+31*(1-cos(i*.783))
   // Dry autumn crowns, each printed in one uneven dab.
   oval(c,x,y+19,40,27,col)
   oval(c,x-21,y+11,18,17,col)
   oval(c,x+11,y+1,22,18,col)
   oval(c,x-7,y-3,17,19,col)
   oval(c,x+33,y+19,18,15,col)
   for(let j=0;j<7;j++)maple(c,x+27*cos(j*3.65),y+13+16*sin(j*3.2),.51,j,j%2?'#ffe2a6':'#ce7041')
   line(c,'#ab6442',10,x,168,x-4,y+9)
   line(c,'#ffefd4',7,x,168,x-4,y+9)
   line(c,'#ad7148',2.3,x-4,y+23,x-22,y+5,[x-2,y+11],x+15,y-2)
   for(let j=1;j<=5;j++){
     const m=j%2?0:-4,h=y+26+11*j
     if(h<160)line(c,'#8c6850',1.51,x+m,h,x+m-3,h+.2)
   }
 }
 c.restore()
}
export function campusFlags(c,t){
 c.save()
 c.globalAlpha*=.68
 const x=116-84*t
 paint(c,'#d2dbaf',null,0,-2,140,[47,119,89,128],[153,145,227,129],[263,118,323,130],323,184,-4,182)
 const post=x+162
 for(let i=0;i<12;i++)pine(c,i*33-34*t,146,.43+.18*(i%3),true)
 // Old fence with student-club pennants.
 line(c,haze,2.2,-2,146,324,146,[-2,158],324,158)
 for(let j=0;j<12;j++){
   const m=j*38-41*t
   line(c,haze,4.78,m,138,m+.5,170)
 }
 for(let j=0;j<2;j++){
   const a=(j?post+73:x-60),b=a+144
   line(c,haze,2.18,a,70,a,147,[b,67],b,147)
   line(c,lake,1.13,a,73,[a+80,104,b,72])
   for(let i=0;i<8;i++){
     const u=(i+.5)/8,v=a+u*144
     const y=73+15.25*4*u*(1-u)
     paint(c,[red,lake,sun][i%3],null,0,v-6,y-.5,v+6,y-.3,v-1+3*cos(t*12+i),y+13)
   }
 }
 c.restore()
 geese(c,62-28*t,59,2,.55)
}
export function road(c,t,fall=false){
 paint(c,fall?'#edf0b6':sheet,null,0,-4,176,[118,173,322,174],330,198,-4,197)
 paint(c,fall?'#b2c084':'#95bfa1',null,0,-4,167,[113,163,322,165],330,173,-4,173)
 line(c,ink,2.23,-4,175,[114,173.6,323,174])
 for(let i=0;i<17;i++){
   const x=(i*41-96*t+247)%339-7
   const y=177+i%3*3.83
   line(c,'#698377',1.05,x,y,x+i%5+3,y-.45)
   if(i%2)line(c,lake,1.38,x-4,162,x,166,x+2,159)
   if(fall&&i%3===1)maple(c,x,165-i%4, .56-.032*(i%4),i)
 }
}
export function wind(c,t,x,y){
 here(c,x,y,.04*sin(t*8))
 line(c,lake,1.56,-20,0,[17,0,20,-2],[24,-7,19,-8],[16,-8,16,-6])
 line(c,lake,1.3,-10,4,[15,3,17,6],[21,10,15,10])
 c.restore()
}
export function shadow(c,x,y,scale=1){
 oval(c,x,y,24*scale,3.01*scale,'#596e705e')
 line(c,'#195652',1.18,x-8*scale,y+.34,x+9*scale,y-.2)
}
export function strokes(c,x,y,k=1,col=lake){
 here(c,x,y,.008,k)
 line(c,col,1.93,-16,-5,0,-5.24,[-24,1],-8,0,[-14,6],-4,5.2)
 c.restore()
}
export function landing(c,x,y,f,k=1){
 if(f<=0||f>=1)return
 here(c,x,y,0,k)
 for(const side of [-1,1]){
   const q=side*(10+16*f),d=side*(18+10*f)
   line(c,lake,2.6-2*f,q,-3*f,d,-8-6*f)
   line(c,lake,2.1-2*f,q+8*side,0,d+6*side,-1-2*f)
 }
 c.restore()
}
export function blossoms(c,x,y,k,t=0){
 here(c,x,y,-.14,k)
 for(let i=0;i<3;i++)twinkle(c,16*cos(i*tau/3+t),10*sin(i*tau/3+t),4.5-i,red)
 c.restore()
}
