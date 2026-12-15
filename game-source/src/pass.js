// Luggage labels for the four flying privileges in the field guide.
// Lettering stays live for translation and large-type sizing.
import {rng} from './shore.js'
const {PI,sin,cos}=Math
export function flightLabel(c,level){
 const ink='#122e3a',spruce='#113d3d',milk='#fff2cc',gold='#ffc44b',red='#da4a33'
 const W=c.canvas.width,H=c.canvas.height
 const night=level>0
 const R=rng('Higher education')
 const stroke=(d,col,w=4)=>{
    c.beginPath();c.strokeStyle=col;c.lineWidth=w
    for(let j=0;j<d.length;j+=2)c.lineTo(d[j],d[j+1])
    c.stroke()
 }
 const shape=(pts,k)=>{
    c.beginPath();c.fillStyle=k
    for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    c.closePath();c.fill()
 }
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
 const star=(x,y,r,k)=>{
    shape([x-r*.8,y,x-r*.15,y-1,x,y-r,x+r*.15,y-1,x+r*.8,y,x+r*.15,y+1,x,y+r,x-r*.15,y+1],k)
 }
 c.save();c.scale(W/400,H/230);c.lineCap=c.lineJoin='round'
 const top=night?'#142843':'#175661'
 const sky=c.createLinearGradient(0,0,0,220)
 sky.addColorStop(0,top)
 sky.addColorStop(.6,night?'#704066':'#438779')
 sky.addColorStop(.82,night?'#df6b41':'#edb35c')
 sky.addColorStop(1,'#ffee9f')
 box(0,0,400,230,sky)
 // A striped dusk over the lights of the Canadian shore.
 const sun=night?292:244
 dot(sun,110,88,night?'#ffd268':'#ffbe39')
 if(level===2)dot(sun-35,75,68,'#482e58')
 for(let j=0;j<6;j++)box(sun-90,131+j*11,186,1.5+j*.88,night?'#9e4b54':'#948260')
 for(let i=0;i<35;i++){
    const x=R()*400,y=R()*139
    if((x-sun)**2+(y-110)**2>8200){
      if(night)star(x,y,R()*5+2,milk)
      else stroke([x,y,x+R()*55,y],'#90c1aa',.7+R()*2.4)
    }
 }
 for(let n=0;n<3;n++){
    const k=['#245e5c','#193e45',ink][n]
    for(let x=0;x<=424;x+=8){
      const y=187+16*n+15*sin(.032*x+n)+R()*7
      box(x,y,8.2,230-y,k)
      if(n===2)continue
      shape([x-7,y+2,x,y-R()*29-7,x+7,y+2],k)
    }
 }
 for(const [x,y,k] of [[30,100,.96],[122,178,.75],[343,128,1.02]]){
    c.save();c.translate(x,y);c.scale(k,k)
    box(-13,24,26,106,ink)
    shape([-15,24,0,-7,15,24],ink)
    stroke([0,7,0,-24],ink,3);shape([1,-25,23,-21,1,-16],red)
    dot(0,42,8,milk);stroke([0,36,0,42,4,44],ink,1.72)
    for(let x=-8;x<=8;x+=8)box(x-1,63,3,9,gold)
    c.restore()
 }
 if(!night){
    // A copy of the Loon, opened wide above the clock tower.
    c.save();c.translate(217,79);c.rotate(-.144)
    const cord=[-83,23,-19,80,69,34]
    stroke(cord,ink,5)
    stroke([-20,45,-17,77,5,88,30,79],ink,6)
    shape([-27,74,-10,74,-4,106,-31,111],gold)
    stroke([-28,107,-54,118,-81,113],ink,11)
    stroke([-6,101,-25,127,-59,129],ink,10)
    dot(-18,69,11,ink);dot(-19,64,10,red);box(-31,64,23,6,red)
    shape([-164,-39,-2,-5,149,-4,75,40,-12,42,-71,34],milk)
    shape([-164,-39,-15,22,149,-4,-7,9],gold)
    shape([-164,-39,-16,16,-7,50,-38,27],ink)
    shape([149,-4,-16,16,-7,50,14,19],'#ce9946')
    shape([-147,-33,-131,-31,-57,33,-70,33],red)
    shape([117,-4,136,-4,65,39,49,39],red)
    for(let i=0;i<3;i++)stroke([12+i*3,26+i*4,49-i*3,21+i*5],spruce,1.8)
    c.restore()
    star(125,82,11,milk);star(98,123,7,gold)
 }else{
    // The brass-beaked paper bird from the lantern society.
    c.save();c.translate(212,94);c.rotate(-.128)
    shape([19,28,128,-76,115,-17,88,23,110,44],spruce)
    shape([3,7,-109,-94,-63,-11,-106,-39,-57,26,-88,14,-46,47],ink)
    stroke([-102,-87,-39,-2,29,19,120,-66],milk,3)
    stroke([-92,-30,-44,9],gold,3)
    shape([-134,-17,-81,-28,-87,-9],gold)
    dot(-69,-15,23,ink);dot(-80,-21,5,red)
    shape([-91,-18,-48,-21,-31,6,74,11,134,37,88,60,-22,54,-65,41,-82,12],ink)
    shape([-75,10,-60,6,-36,35,116,43,88,59,-22,55,-63,43],milk)
    for(let j=0;j<2;j++)for(let i=0;i<9;i++)dot(i*13-36+j*3,j*10+16,3.1,milk)
    for(let n=0;n<4;n++)stroke([-83+n*6,-3,-80+n*6,6],milk,2.7)
    if(level>1){
       box(-13,-10,18,24,gold)
       stroke([-8,12,-22,20,-18,35],ink,7)
       dot(-4,-17,11,red);box(-19,-18,27,7,red)
       stroke([-8,0,-21,-6,-28,-18],gold,5)
    }
    c.restore()
    if(level>=3)for(const [x,y,s] of [[79,48,47],[174,33,35],[355,58,56]]){
       for(let n=0;n<16;n++){
         const a=n*PI/8,r=(n%2?.95:.67)*s
         stroke([x+.29*r*sin(a),y+.29*r*cos(a),x+r*sin(a),y+r*cos(a)],n%2?gold:milk,2.66)
       }
    }
 }
 const fade=c.createLinearGradient(0,0,100,0)
 const ground=night?'#182b41':'#12484a'
 fade.addColorStop(0,ground);fade.addColorStop(1,ground+'00')
 box(0,0,100,230,fade)
 c.globalAlpha=.22
 for(let i=0;i<520;i++)box(R()*400,R()*230,1.8*R(),R()*2.4,R()>.5?milk:ink)
 c.restore()
}
