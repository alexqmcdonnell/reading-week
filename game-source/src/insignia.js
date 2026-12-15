// A hand-set campus athletics wordmark. Its silhouette, the loon and
// gold sun are repeated on the borrowed equipment and first crew jacket.
export function loon(c,x,y,s=1,ink='#123a3a'){
 c.save();c.translate(x,y);c.scale(s,s)
 c.fillStyle='#ffbb36'
 c.beginPath();c.arc(10,-6,18.2,0,6.29);c.fill()
 c.fillStyle=ink
 c.beginPath()
 c.moveTo(-45,-3);c.quadraticCurveTo(-38,-6,-31,-6);c.bezierCurveTo(-31,-22,-11,-23,-10,-9)
 c.bezierCurveTo(-9,-6,-10,2,-6,2);c.bezierCurveTo(11,-4,22,6,39,5)
 c.bezierCurveTo(28,17,-17,18,-22,7);c.quadraticCurveTo(-25,4,-24,-1);c.closePath();c.fill()
 c.fillStyle='#fff1cf'
 c.beginPath();c.moveTo(-23,-5);c.quadraticCurveTo(-18,0,-10,-4);c.lineTo(-10,-1);c.quadraticCurveTo(-14,2,-22,-1);c.fill()
 c.strokeStyle=ink;c.lineWidth=2.8;c.lineCap='round';c.beginPath();c.moveTo(-33,13);c.lineTo(-21,13)
 c.moveTo(-23,18);c.lineTo(23,18);c.moveTo(27,13);c.lineTo(34,13);c.stroke()
 c.fillStyle='#c54532';c.beginPath();c.arc(-24,-11,2,0,6.29);c.fill()
 c.fillStyle='#fff1cf'
 for(let k=0;k<3;k++)for(let j=0;j<2;j++){c.beginPath();c.arc(-6+k*5+j*1.5,6.3+j*3.47,1.06,0,6.29);c.fill()}
 c.restore()
}
export function titleArt(c){
 const S=c.canvas.width/600
 c.save();c.scale(S,S)
 const cream='#fff3d6',gold='#ffca48',teal='#0c3436',red='#b13229'
 c.clearRect(0,0,600,417)
 c.lineJoin='round';c.lineCap='round'
 c.translate(300,189)
 c.rotate(-.069)
 c.scale(.996,1)
 c.textBaseline='alphabetic'
 function word(text,x,y,w,h,font,ink,edging=[]){
  c.save();c.font='120px '+font;c.textAlign='center'
  const m=c.measureText(text)
  const W=m.actualBoundingBoxRight+m.actualBoundingBoxLeft
  const H=m.actualBoundingBoxAscent
  c.translate(x,y);c.scale(w/(W||m.width),h/(H||118))
  for(const [color,p] of edging){c.strokeStyle=color;c.lineWidth=p;c.strokeText(text,0,0)}
  c.fillStyle=ink;c.fillText(text,0,0);c.restore()
 }
 const bold='"Alfa"',hand='"Yellowtail"'
 word('WEEK',0,136,515,119,bold,teal,[[teal,15]])
 word('WEEK',0,128,515,119,bold,red,[[teal,15],[red,8]])
 word('WEEK',0,123,515,119,bold,cream,[[teal,4]])
 word('Reading',-15,-7,469,131,hand,teal,[[teal,19]])
 word('Reading',-15,-14,469,131,hand,gold,[[teal,15],[red,6]])
 // The script tail doubles as the centre line in the trail emblem.
 c.strokeStyle=cream;c.lineWidth=3.1;c.beginPath()
 c.moveTo(-201,165);c.lineTo(-118,165);c.moveTo(118,165);c.lineTo(201,165);c.stroke()
 c.font='18px Graduate';c.fillStyle=cream;c.textAlign='center';c.fillText('BELLWETHER  U.',0,171)
 c.restore()
}

