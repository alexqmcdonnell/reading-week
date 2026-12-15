// Ground colours under the trees. Each square is a small stand of
// plants. Grass, meadow flowers, shore reeds, low brush and leaf litter.
import * as T from '../vendor/three.module.js'
import {herbarium} from './herbarium.js'
import {paintedTexture,random,line,blade} from './leafprint.js'
const {sin,cos,PI,abs,sqrt,min,max}=Math,TAU=PI*2
function from(r,colours){return colours[(r()*colours.length)|0]}
function dot(c,x,y,w,h,a,colour){
  c.fillStyle=colour;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
}
function reed(c,x,y,u,v,t,w,col){
  const b=(x+u)*.5+t,d=(v+y)*.5
  c.fillStyle=col;c.beginPath()
  c.moveTo(x-w,y);c.quadraticCurveTo(b-w,d,u,v)
  c.quadraticCurveTo(b+w,d,x+w,y)
  c.closePath();c.fill()
}
function grass(c,r,k){
  const colours=[
    ['#5e7b37','#8ca64a','#9aaa4f','#718343','#92a254','#99a153','#778739'],
    ['#908536','#b69948','#d19c37','#cdab5c','#806c2c','#9b9f47'],
    ['#99a856','#a3ae4c','#728636','#878643','#a8af55','#dad167'],
    ['#698845','#9caa4d','#6c803c','#8e9150','#6c7f2f','#799859']
  ][k%4]
  const scale=k===1?.89:k===0?.72:.96
  const n=k===3?35:72
  for(let j=0;j<n;j++){
    const x=131+(r()-.5)*(k===3?96:185)
    const length=(50+r()**1.3*174)*scale*(1-.18*abs(x-128)/96)
    const d=min(240,max(16,x+3+length*(r()-.47)*.82))
    const col=from(r,colours)
    const y=230+r()*18
    reed(c,x,y,d,y-length,(d-x)*-.47-4,r()*(k===3?9:4)+2,col)
    if(k===2&&j%6===0){
      const xx=128+(r()-.5)*138,t=24+r()*58
      const a=.11+.26*r()
      line(c,x,y,xx,t,1.4,'#c2ad47')
      dot(c,xx,t,3,15,a,from(r,['#f4ce70','#c69e53','#e1d271']))
    }
  }
}
function blossom(c,x,y,r,k){
  const s=(8+r()*9)*(k===5?.89:1),n=k===4?9:7
  const col=k===4?from(r,['#f8fbda','#ffedd4','#fffffa','#ffebc5']):from(r,['#a581d7','#8369cb','#c39fe0','#a798f1'])
  for(let i=0;i<n;i++){
    const a=i*TAU/n,l=s*(r()*.21+.33)
    dot(c,x+cos(a)*l,y+sin(a)*l*.72,s*.32,s*.18,a,col)
  }
  dot(c,x,y,s*.23,s*.185,0,'#efa727')
  dot(c,x-2,y-2,s*.135,s*.112,0,'#fff391')
}
function patch(c,r,k){
  const n=k===7?14:11
  const stem=['#808937','#697d2c','#638444','#707433']
  if(k===7){
    for(let i=0;i<29;i++){
      const x=128+(r()-.5)*152,u=min(242,max(16,x+(r()-.5)*110))
      reed(c,x,246,u,46+r()*142,(u-x)*.23+8,3+3*r(),from(r,['#afa64a','#9a9a4e','#afa047','#889448']))
    }
  }else{
    for(let i=0;i<30;i++){
      const x=128+(r()-.5)*172
      reed(c,x,245,x+42*(r()-.5),157+r()*74,14*(r()-.5),2+r()*4,from(r,stem))
    }
  }
  for(let j=0;j<n;j++){
    const x=123+(r()-.5)*142,h=48+r()*98
    const a=117+(r()-.5)*190
    const y=232+r()*14
    const u=x*.44+a*.56,v=h+(y-h)*.55
    const col=from(r,stem)
    line(c,x,y,u,v,2.6,col);line(c,u,v,a,h,2.2,col)
    if(k===7){
      dot(c,a,h+4,5,17,(a-x)/180,from(r,['#5a3427','#844630','#7c462c','#834933']))
      line(c,a,h-12,a,h-22,1.3,'#efe29d')
    }else{
      for(let i=0;i<7;i++){
        const t=.15+.74*(i+r()*.63)/7
        dot(c,a+(x-a)*t+(i%2?6:-6),h+(y-h)*t,10+r()*8,2+r()*2,i%2?-.69:.69,col)
      }
      if(k===6){
        // Goldenrod has a triangular plume of tiny ochre flowers.
        for(let i=0;i<35;i++){
          const q=r()
          dot(c,a+q*37*(r()-.5),h-22+q*45,2+r()*2,3+r()*2,r(),from(r,['#f5b735','#ffc135','#ffed73','#d68916']))
        }
      }else blossom(c,a,h,r,k)
    }
  }
}
function fronds(c,r,k){
  const shades=[
    ['#97a344','#7e9a4a','#73a143','#b1b759','#487234','#49723c'],
    ['#882729','#cb3727','#bf442b','#e26321','#ac3225','#c62b2f'],
    ['#748c36','#577038','#46603a','#71863e','#4e7d41','#78994c'],
    ['#988036','#bf8928','#a46029','#aa5d22','#bf7031','#d88f41']
  ][k-8]
  const n=k===8?14:20
  for(let j=0;j<n;j++){
    const zig=r()*2-1
    const x=127+zig*99,y=28+abs(zig)*102+r()*(k===8?65:96)
    const a=128+zig*r()*42,b=237
    const curl=zig*(k===8?46:19)
    const steps=k===8?15:6
    let prevX=a,prevY=b
    const stem=from(r,shades)
    for(let i=1;i<=steps;i++){
      const f=i/steps,xx=a+(x-a)*f+curl*f*(1-f),yy=b+(y-b)*f-(k===8?83:36)*f*(1-f)
      line(c,prevX,prevY,xx,yy,2.8,stem)
      const angle=Math.atan2(yy-prevY,xx-prevX)
      for(const side of [-1,1]){
        const A=angle+side*(.85+r()*.33)
        const size=(12+10*r())*(1-.35*f)
        dot(c,xx+.76*size*cos(A),yy+.76*size*sin(A),size,size*(k===8?.17:.42),A,from(r,shades))
      }
      prevX=xx;prevY=yy
    }
    if(k===10||k===11)for(let i=0;i<7;i++){
      const bx=x+(r()-.5)*27,by=y+(r()-.5)*18+14
      dot(c,bx,by,4,4,0,k===10?'#e44329':'#632836')
      dot(c,bx-1,by-1,1,1,0,'#ffae93')
    }
  }
}
function samara(c){
  for(const side of [-1,1]){
    c.save();c.translate(128,166);c.scale(side,1)
    c.beginPath();c.moveTo(-4,-2)
    c.bezierCurveTo(12,-24,35,-138,81,-132)
    c.bezierCurveTo(107,-129,129,-94,107,-62)
    c.bezierCurveTo(94,-43,79,-42,56,-37)
    c.quadraticCurveTo(32,-29,12,11)
    c.fillStyle='#eeb980';c.fill()
    c.lineWidth=2.3;c.strokeStyle='#aa633b';c.stroke()
    for(let i=0;i<9;i++){
      const t=i/9
      c.beginPath()
      c.moveTo(7+38*t,-16-82*t)
      c.quadraticCurveTo(45+43*t,-43-34*t,59+47*t,-38-44*t)
      c.strokeStyle='#fbe3b8';c.lineWidth=2.7;c.stroke()
    }
    dot(c,12,2,19,24,.28,'#88532d')
    dot(c,13,0,17,22,.31,'#d38a49')
    dot(c,12,-5,12,10,.04,'#f6b857')
    c.restore()
  }
  line(c,119,161,136,165,4,'#78422d')
  line(c,123,159,151,229,7,'#e9a668')
  line(c,121,159,149,229,2,'#995630')
}
export function gardenTexture(lite){
  const r=random(84211)
  const tex=paintedTexture(4,6,lite?.5:.775,(c,row,col)=>{
    const k=row*4+col
    c.beginPath();c.rect(8,9,240,239);c.clip()
    if(k<4)grass(c,r,k)
    else if(k<8)patch(c,r,k)
    else if(k<12)fronds(c,r,k)
    else if(k<14){
      blade(c,k-12,127,231,Math.PI,196,195,'#a77e5b')
      blade(c,k-12,128,229,Math.PI,188,189,'#fff3d7')
    }else if(k===14){
      const colors=['#cb832f','#ea8225','#bb461f','#a04622','#e7aa39','#765439','#9e3625','#e2b765']
      // Wrap the print at a 236px repeat. Its underlayer is an older
      // wash of darkened leaves and split twigs from the previous rain.
      for(let i=0;i<533;i++){
        const x=10+r()*236,y=10+r()*236
        const a=r()*TAU,w=8+r()*13,h=11+r()*10
        const col=i<133?from(r,['#4c3329','#713d2b','#78462a']):from(r,colors)
        const kind=i%6?0:1
        for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
          const u=x+du*236,v=y+dv*236
          if(u< -19||v< -19||u>275||v>275)continue
          if(i%9===1)line(c,u,v,u+32*cos(a),v+32*sin(a),1.3,'#6e462f')
          else blade(c,kind,u,v,a,w,h,col,i>391)
        }
      }
    }else if(k===15)samara(c)
    else herbarium(c,k)
  })
  tex.anisotropy=lite?1:3
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
