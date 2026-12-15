// The same bell in every hall. Only the casting on its waist changes.
export const forest='#113f2f',tan='#dfbd86',linen='#fff1cf',cedar='#092b25'
export const legacy={
 bell:['University',tan],
 archives:['Libraries',tan],
 houses:['Residence',tan],
 trade:['Commerce',tan],
 social:['Student Union',tan],
 pedal:['Design',tan],
 jump:['Engineering',tan],
 paddle:['Lake Studies',tan],
 wild:['Field Sciences',tan],
 hike:['Geography',tan],
 sky:['Astronomy',tan],
 music:['Music',tan],
 art:['Studio Arts',tan],
 photo:['Journalism',tan],
 sport:['Athletics',tan],
 kitchen:['Culinary Arts',tan]
}
const member={
 bell:'bell chapel',archives:'archives nook',trade:'union',social:'common',
 pedal:'bike fix',jump:'works kite rope',paddle:'boathouse aquatic lifeguard rescue',
 houses:'finch eden harvey gannet lark',wild:'glass orchid botany pond field apiary coops till',
 hike:'geology ropes hut ranger climber',sky:'astro stars',music:'pavilion fm',
 art:'gallery stage',photo:'press',sport:'arena rec dugout',kitchen:'spoon'
}
const directory=Object.fromEntries(Object.entries(member).flatMap(([key,ids])=>ids.split(' ').map(id=>[id,key])))
export const school=id=>directory[id]||null
const {PI,sin,cos}=Math
function draw(c){
 // The geometry uses canvas primitives throughout so it can be stamped
 // directly in a fabric atlas, without waiting for fonts or a rasterizer.
 const polygon=(ink,...points)=>{
   c.fillStyle=ink;c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fill()
 }
 const line=(ink,width,...points)=>{
   c.strokeStyle=ink;c.lineWidth=width;c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.stroke()
 }
 const disc=(ink,x,y,r)=>{
   c.beginPath();c.fillStyle=ink;c.arc(x,y,r,0,2*PI);c.fill()
 }
 const star=(x,y,s,ink=linen)=>{
   const k=.21*s
   polygon(ink,x,y-s,x+k,y-k,x+.857*s,y,x+k,y+k,x,y+s,x-k,y+k,x-.857*s,y,x-k,y-k)
 }
 return {polygon,line,disc,star}
}
export function monogram(c,x,y,h,fg=tan,bg=forest){
 c.save();c.translate(x,y);c.scale(h/100,h/100)
 const {polygon,line}=draw(c)
 const edge=[-41,-48,20,-48,38,-31,38,-11,28,-2,40,8,40,31,22,48,-41,48,-41,34,-31,30,-31,-30,-41,-34]
 c.lineJoin='round'
 line(bg,9,...edge,-41,-48);polygon(fg,...edge)
 polygon(bg,-11,-31,11,-31,19,-24,19,-17,11,-10,-11,-10)
 polygon(bg,-11,7,13,7,21,14,21,23,13,31,-11,31)
 // The two stripes from the scullers' old jerseys.
 polygon(bg,-41,12,-33,16,-14,12,-14,17,-33,21,-41,17)
 polygon(bg,-41,21,-33,25,-14,21,-14,25,-33,29,-41,25)
 c.restore()
}
function device(c,key,art){
 const {polygon:P,line:L,disc:D,star:S}=art
 const both=fn=>{for(const s of [-1,1]){c.save();c.scale(s,1);fn();c.restore()}}
 const E=forest,T=forest,F=tan
 c.lineCap='round';c.lineJoin='round'
 switch(key){
 case 'sky':
   D(T,-8,0,30);D(F,4,-10,28)
   S(17,1,21,T);S(-5,-16,7,T);S(31,-21,6,T);break
 case 'music':
   L(E,7,-18,16,-18,-19,24,-29,24,9)
   L(T,6,-18,-7,24,-17)
   for(const [x,y] of [[-27,18],[16,10]]){
     c.save();c.translate(x,y);c.rotate(-.36);c.scale(1.27,1)
     D(T,0,0,11);c.restore()
   }
   break
 case 'sport':
   monogram(c,0,0,66,T,F);break
 case 'art':
   c.save();c.rotate(.635)
   P(T,-9,1,-3,-36,3,-36,9,1)
   P(E,-10,5,10,5,12,19,16,32,-10,28,-14,17)
   L(F,2,-5,18,-3,33,1,19)
   L(E,5,-6,-3,6,-3);c.restore();S(-23,-15,10,T);break
 case 'archives':
   both(()=>{
     P(T,2,-11,19,-19,40,-19,40,21,22,21,2,28)
     P(F,3,-14,20,-21,36,-22,36,16,21,16,3,23)
     P(E,3,-13,18,-22,32,-25,32,12,19,14,3,20)
   })
   S(0,-24,11,T);break
 case 'trade':
   L(T,5,-32,24,32,24)
   for(let j=0;j<3;j++){
     const x=-22+j*22
     P(E,x-7,17,x-7,-3-j*9,x+7,-3-j*9,x+7,17)
   }
   L(T,5,-31,-12,3,-32,5,-25,27,-35);break
 case 'social':
   P(E,-37,-25,12,-25,12,7,-12,7,-31,21,-26,7,-37,7)
   P(F,-8,-9,15,-9,15,10,-8,10)
   P(T,-4,-5,37,-5,37,18,28,18,32,31,16,18,-4,18)
   for(let j=0;j<3;j++)D(F,7+j*9,6,2.6)
   break
 case 'kitchen':
   for(const [x,y] of [[-20,-7],[20,-7],[0,-16]])D(E,x,y,17)
   P(E,-24,-11,24,-11,20,15,-20,15)
   L(T,9,-20,24,20,24)
   for(const k of [-1,1])L(F,3,7*k,2,6*k,13)
   break
 case 'paddle':
   both(()=>{P(E,-34,25,-25,32,-7,11,-14,6);L(T,5,-19,16,26,-28);L(E,6,20,-32,30,-23)})
   S(0,-21,8,T);break
 case 'hike':
   D(T,14,-11,17)
   P(F,-47,29,-11,-28,7,1,19,-11,45,30)
   P(E,-39,26,-11,-20,5,6,17,-6,38,26)
   P(F,-27,27,-16,7,-10,13,-5,6,10,27)
   P(T,5,27,15,15,20,18,25,14,33,27)
   break
 case 'wild':
   L(T,6,-21,28,25,-22)
   P(E,-6,8,-4,-12,13,-24,36,-26,32,-6,17,9)
   P(T,-13,15,-31,4,-34,-20,-16,-12,-10,0)
   L(F,3,-2,6,21,-13);break
 case 'photo':
   P(E,-37,22,-37,-17,-15,-17,-11,-28,12,-28,17,-17,37,-17,37,22)
   D(F,3,2,17);D(T,3,2,13);D(F,3,2,7);D(E,0,-2,3)
   L(F,4,-30,-9,-23,-9);break
 case 'pedal':
   both(()=>{D(T,22,9,17);D(F,22,9,12)})
   L(E,4,-22,9,0,10,14,-12,-10,-10,-22,9)
   L(E,5,0,10,-14,-20,-21,-20)
   L(E,5,22,9,11,-21,20,-24);break
 case 'jump':
   D(T,0,0,28)
   for(let j=0;j<8;j++){
     c.rotate(PI/4);P(T,-6,23,-6,34,6,34,6,23)
   }
   D(F,0,0,20);S(0,0,17,T);break
 case 'houses':
   P(T,-30,22,-30,-7,0,-30,30,-7,30,22)
   P(F,-19,23,-19,-5,0,-19,19,-5,19,23)
   L(E,4,-36,-5,0,-34,36,-5);P(E,-8,25,-8,1,8,1,8,25);D(F,4,13,1.5);break
 default:
   // Head, bill and back belong to one cut. A necklace and four spots
   // are enough to read as Gavia immer on a tiny stitched badge.
   c.beginPath();c.moveTo(-43,-12);c.lineTo(-33,-16)
   c.bezierCurveTo(-30,-27,-13,-28,-10,-16)
   c.bezierCurveTo(-9,-10,-8,-6,-3,-5)
   c.bezierCurveTo(21,-10,28,7,43,5)
   c.bezierCurveTo(30,20,-13,20,-24,10)
   c.bezierCurveTo(-31,3,-24,-6,-27,-10)
   c.closePath();c.fillStyle=E;c.fill()
   P(F,-28,-7,-21,-4,-11,-9,-10,-5,-20,0,-27,-3)
   D(F,-27,-17,2.1)
   for(let j=0;j<4;j++)D(F,-10+j*7,3,1.85)
   for(let j=0;j<3;j++)D(F,-5+j*7,8,1.51)
   L(T,3,-30,20,20,20);L(T,2,-12,25,9,25)
 }
}
export function cameo(c,x,y,w,key='bell'){
 c.save();c.translate(x,y);c.scale(w/90,w/90)
 device(c,key,draw(c))
 c.restore()
}
export function bell(c,x,y,h,key='bell'){
 const {line:L,disc:D}=draw(c)
 c.save();c.translate(x,y);c.scale(h/143,h/143)
 c.lineJoin=c.lineCap='round'
 // Crown, shoulder, flaring sound bow and the striker.
 D(tan,0,-59,12.5);D(forest,0,-59,6)
 D(tan,0,58,13)
 c.beginPath();c.moveTo(-61,39)
 c.bezierCurveTo(-30,18,-57,-42,-7,-49)
 c.lineTo(7,-49)
 c.bezierCurveTo(57,-42,30,18,61,39)
 c.lineTo(61,41);c.lineTo(-61,41)
 c.closePath();c.fillStyle=tan;c.fill()
 L(tan,7,-60,49,60,49)
 cameo(c,0,0,77.13,key)
 c.restore()
}
export function arms(c,x,y,h,key='bell'){
 c.save();c.translate(x,y);c.scale(h/200,h/200)
 const {star:S}=draw(c)
 function shield(size,ink){
   c.save();c.scale(size,size);c.fillStyle=ink
   c.beginPath();c.moveTo(-79,-84);c.lineTo(0,-100);c.lineTo(79,-84)
   c.lineTo(79,6);c.bezierCurveTo(79,56,46,79,0,100)
   c.bezierCurveTo(-45,79,-79,56,-79,6);c.closePath();c.fill();c.restore()
 }
 shield(1,cedar);shield(.972,tan);shield(.913,forest);shield(.843,tan);shield(.82,forest)
 for(const s of [-1,1]){
   S(43*s,-42,8.5,tan)
   S(55*s,-52,3.1,tan)
 }
 bell(c,0,-5,125,key)
 c.restore()
}
export function lockup(c,x,y,w,key='bell'){
 c.save();c.translate(x,y);c.scale(w/1000,w/1000)
 arms(c,-379,0,273,key)
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=linen
 c.font='120px Graduate,serif'
 c.fillText('Bellwether',115,-33,754)
 const name=(legacy[key]||legacy.bell)[0].toUpperCase()
 c.fillStyle=tan;c.font='bold 49px Georgia,serif'
 c.fillText(name.split('').join(' '),115,64,702)
 c.restore()
}
