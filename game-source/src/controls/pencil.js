// A china pencil, a broken ring and a tiny brass A. Work in paper
// pixels so the mark never grows or shrinks with the survey underneath.
const ink='#103938',wax='#b4342c',paper='#fff7d9',brass='#ffcb44'
const {PI,min,max}=Math
function trace(c,width,color){
  c.strokeStyle=paper;c.lineWidth=width+3.4;c.stroke()
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
export function shallows(c,u,v){
  c.save();c.translate(u,v)
  c.lineJoin=c.lineCap='round'
  c.beginPath()
  for(const h of [-3,3]){
    c.moveTo(-11,h)
    c.bezierCurveTo(-7,h+5,-4,h-4,.5,h)
    c.bezierCurveTo(6,h+4,7,h-4,11,h)
  }
  trace(c,2.1,ink)
  c.beginPath();c.moveTo(-9,11);c.lineTo(8,-11)
  trace(c,2.7,wax)
  c.restore()
}
export function pencil(c,u,v,r,name,W){
  c.save();c.translate(u,v)
  c.lineCap=c.lineJoin='round'
  c.beginPath()
  if(r){
    c.ellipse(-.5,.69,r+1,r,-.4,-.54,PI*1.75)
    c.moveTo(r*.27,-r-2)
    c.quadraticCurveTo(-r*.53,-r-5,-r*.88,-r*.37)
    trace(c,2.1,wax)
  }else{
    c.arc(-.5,.9,6.2,.38,PI*1.39)
    trace(c,1.9,wax)
    c.save();c.rotate(-.735)
    c.beginPath()
    c.moveTo(.1,0);c.lineTo(8,-4.3);c.lineTo(20,-4.3);c.lineTo(20,4)
    c.lineTo(8,4);c.closePath()
    c.strokeStyle=paper;c.lineWidth=4.62;c.stroke()
    c.fillStyle='#ffdf9a';c.fill()
    c.fillStyle=wax;c.fillRect(8,-4,11,8)
    c.fillStyle=ink;c.fillRect(3.7,-1.9,1.4,3.8)
    c.strokeStyle=ink;c.lineWidth=1.78;c.stroke()
    c.restore()
  }
  const x=r?r*.773:18,y=r?-r*.78:-16
  c.beginPath();c.arc(x,y,9.3,0,2*PI)
  c.fillStyle=brass;c.fill()
  c.lineWidth=2;c.strokeStyle=ink;c.stroke()
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=ink;c.font='bold 13px Barlow,sans-serif'
  c.fillText('A',x,y-.2)
  if(name){
    c.font='600 15px Barlow,sans-serif'
    const w=min(W-24,c.measureText(name).width),d=w/2+7
    c.translate(max(w/2+12,min(W-12-w/2,u))-u,(r||10)+14)
    c.rotate(-.023)
    c.beginPath()
    c.moveTo(-d+1,-10);c.lineTo(d,-11);c.lineTo(d-2,-3);c.lineTo(d+.5,9)
    c.lineTo(-d,10);c.lineTo(-d+2,4);c.lineTo(-d-1,-6);c.closePath()
    c.fillStyle=paper;c.fill()
    c.fillStyle=ink;c.fillText(name,0,.46,w+.5)
  }
  c.restore()
}
