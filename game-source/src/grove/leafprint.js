// The four trees of the north shore. Branchlets drawn once with a pen;
// red is leaf value, green is local colour, blue is light through veins.
import * as T from '../vendor/three.module.js'
const {sin,cos,PI,round,min,max,floor,sqrt} = Math
const tiles=4,U=256
export function random(seed) {
  let n=seed|0
  return ()=>((n=(Math.imul(n,1664525)+1013904223)|0)>>>0)/4294967296
}
const ink=(v,t=.5,l=.7)=>'rgb('+round(v*255)+','+round(t*255)+','+round(l*255)+')'
export function line(c,x,y,u,v,w,style){
  c.strokeStyle=style;c.lineWidth=w;c.beginPath()
  c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function maple(c){
  c.moveTo(.02,.02);c.lineTo(.085,.19)
  c.lineTo(.4,.165);c.lineTo(.34,.27)
  c.lineTo(.57,.48);c.lineTo(.45,.51);c.lineTo(.48,.72)
  c.lineTo(.33,.66);c.lineTo(.29,.74);c.lineTo(.2,.57)
  c.lineTo(.24,.93);c.lineTo(.11,.875);c.lineTo(0,1.13)
  c.lineTo(-.104,.88);c.lineTo(-.235,.945);c.lineTo(-.18,.57)
  c.lineTo(-.29,.742);c.lineTo(-.33,.64);c.lineTo(-.47,.718)
  c.lineTo(-.43,.49);c.lineTo(-.555,.45);c.lineTo(-.333,.27)
  c.lineTo(-.395,.15);c.lineTo(-.03,.19);c.lineTo(-.01,.02)
}
function birch(c){
  c.moveTo(.02,.05);c.lineTo(.03,.2)
  c.lineTo(.19,.22);c.lineTo(.34,.36)
  c.lineTo(.30,.58);c.lineTo(.34,.57)
  c.lineTo(.21,.74);c.lineTo(.26,.76)
  c.lineTo(.12,.86);c.lineTo(.00,1.1)
  c.lineTo(-.19,.77);c.lineTo(-.17,.765)
  c.lineTo(-.31,.59);c.lineTo(-.27,.58)
  c.lineTo(-.35,.38);c.lineTo(-.175,.23);c.lineTo(-.018,.21)
}
const dies=[]
function outline(kind){
  const i=kind===0?0:1
  if(dies[i])return dies[i]
  if(typeof Path2D==='undefined')return null
  const path=new Path2D()
  if(i===0)maple(path)
  else birch(path)
  path.closePath()
  return dies[i]=path
}
export function blade(c,kind,x,y,a,w,h,color,veins=true){
  c.save()
  c.translate(x,y);c.rotate(a);c.scale(w,h)
  const path=outline(kind)
  c.fillStyle=color
  if(path)c.fill(path)
  else{
    c.beginPath()
    if(kind===0)maple(c)
    else birch(c)
    c.closePath();c.fill()
  }
  if(veins){
    c.save()
    if(path)c.clip(path)
    else c.clip()
    c.fillStyle='rgba(38,90,88,.185)';c.fillRect(.01,.15,.63,1)
    c.restore()
    c.beginPath();c.moveTo(.00,.03);c.lineTo(.00,.93);c.moveTo(0,.23)
    c.lineTo(.38,.58);c.moveTo(0,.235);c.lineTo(-.38,.58)
    c.strokeStyle='rgba(125,113,65,.61)';c.lineWidth=.021;c.stroke()
  }
  c.restore()
}
function spray(c,r,kind,variation){
  const bir=kind===1
  const base=[111,102,88,104][variation],h0=[115,88,120,95][variation]
  const fan=variation===3
  const count=bir?22:17
  const branches=[]
  for(let i=0;i<count;i++){
    const a=i*2.399963+r()*.25
    const wave=sin(a*5)*.09
    const d=(.27+.72*sqrt(i/count))+wave+.13*(r()-.5)
    let x=127+cos(a)*base*d,y=126+sin(a)*h0*d
    if(fan)y=130+(y-130)*.86-abs(cos(a))*18
    x=max(28,min(228,x));y=min(213,max(29,y))
    const dx=x-123,dy=y-231
    const m=122+dx*.36+r()*8,n=207+dy*.51+r()*14
    const shade=.48+r()*.24+(.5-y/U)*.23
    branches.push({x,y,m,n,dx,dy,shade,t:r()})
    line(c,126,222,m,n,1.7,ink(.22,.13,.18))
    line(c,m,n,x,y,1,ink(.26,.15,.26))
  }
  for(let k=0;k<3;k++)for(const b of branches){
    const a0=Math.atan2(-b.dx,b.dy),num=bir?6:4
    for(let i=0;i<num;i++){
      const angle=a0+(i%2?1:-1)*r()*1.84
      const v=(i+r())/num+.12
      const len=(bir?10:15)+r()*(bir?11:12)
      const x=max(22,min(232,b.m+(b.x-b.m)*v+24*(r()-.5)))
      const y=max(21,min(232,b.n+(b.y-b.n)*v+24*(r()-.5)))
      const lum=b.shade+(r()-.47)*.38+(k-1)*.055
      blade(c,kind,x,y,bir?angle+.7*sin(angle):angle,len*(.46+.6*r()),len,
        ink(lum,b.t*.66+r()*.34,r()*.4+.5),k===2)
    }
  }
}
const {abs}=Math
function needled(c,r,cedar,variant){
  // The pine is a brush of long needles. Cedar fronds hang in fans.
  const tone=r()*.42+.36
  const branch=(x,y,angle,d,lit,step)=>{
    const u=x+cos(angle)*d,v=y+sin(angle)*d
    line(c,x,y,u,v,step===1?1.85:1,ink(.33,.2,.22))
    if(step<2){
      const n=step===0?7:5
      for(let i=0;i<n;i++){
        const t=.13+.86*(i+r()*.55)/n,sign=i%2?1:-1
        const a=angle+sign*(.29+r()*.7)
        const len=(step===0?64:32)*(.76+r()*.42)*(1-t*.26)
        branch(x+(u-x)*t,y+(v-y)*t,a,len,lit+r()*.19,step+1)
      }
      return
    }
    for(let j=0;j<2;j++){
      c.beginPath()
      for(let i=0;i<9;i++){
        const w=(i+r())/9,z=x+(u-x)*w,a=y+(v-y)*w
        const b=angle+(i%2===0?-1:1)*(.28+r()*.85)
        const s=(cedar?4:7)+r()*(cedar?6:10)
        c.moveTo(z,a);c.lineTo(z+cos(b)*s,a+sin(b)*s)
      }
      c.lineWidth=cedar?3.55:1.6
      c.strokeStyle=ink(lit+.09*j+r()*.15,tone+r()*.18,.54);c.stroke()
    }
  }
  const count=cedar?8:6
  for(let j=0;j<count;j++){
    let a=-PI/2+(j/(count-1)-.5)*(cedar?1.04:1.79)
    if(variant===3)a+=.11
    const k=abs(a+PI/2)
    branch(129,210,a,(cedar?154:142)*(1-k*.3)*(r()*.27+.82),.33+.09*r()+j*.015,0)
  }
}
function findings(c,kind){
  const r=random(165413+470*kind)
  const pale=kind===1
  // Blunt, uneven shelves of old paper growing out of the bark. Keep
  // the grain at a readable scale; a full atlas square spans ~1.4 m.
  for(let j=0;j<(pale?14:7);j++){
    c.save()
    c.translate(12+r()*228,12+r()*228)
    c.rotate((r()-.5)*.3+(pale?-.061:-.12))
    if(pale&&j%3){
      const len=16+r()*35
      c.fillStyle=ink(.407)
      c.beginPath()
      c.moveTo(-len*.74,-3);c.lineTo(-len*.38,-7)
      c.lineTo(len*.74,-7.5);c.lineTo(len*.47,-2)
      c.lineTo(len,-1);c.lineTo(len-1,1)
      c.lineTo(-len*.65,2);c.closePath();c.fill()
      c.fillStyle=ink(.922)
      c.beginPath()
      c.moveTo(-len*.77,0);c.lineTo(-len*.34,-6)
      c.lineTo(len*.83,-6.5);c.lineTo(len*.47,-2.65)
      c.closePath();c.fill()
      line(c,-len*.7,.64,len*.77,-1.4,.84,ink(.129))
      line(c,-len*.53,1.75,len*.52,.37,1.3,ink(.98))
    }else{
      const k=.47+.79*r()
      c.scale(k*(pale?2.9:.76),k*(pale?.6:1.64))
      const x0=(pale?1.6:1.17)
      for(let i=0;i<4;i++){
        c.beginPath()
        c.moveTo(-x0*(7-i),-1)
        c.quadraticCurveTo(-x0*(3-i),-3-i,1,-13+i*3)
        c.quadraticCurveTo(x0*(6-i),-2,x0*(6-i),2)
        c.quadraticCurveTo(x0*(5-i),7-i,3,10-i)
        c.quadraticCurveTo(-x0*(5-i),7-i,-x0*(7-i),-1)
        c.strokeStyle=ink(i%2?.68:.248)
        c.lineWidth=1.4;c.stroke()
      }
      c.beginPath();c.ellipse(1,1,2.6,6.5,0,0,2*PI)
      c.fillStyle=ink(.119,.4,.22);c.fill()
      line(c,-3,3,1,8,1,ink(.941))
    }
    c.restore()
  }
  for(let i=0;i<13;i++){
    const a=r()*U,b=r()*U,scale=6+r()*17
    for(let j=0;j<39;j++){
      const x=a+(r()-.52)*scale*1.1,y=b+(r()-.46)*scale
      const radius=.76+3*r()**2
      c.beginPath();c.ellipse(x,y,radius,radius*(.5+r()*.57),r(),0,2*PI)
      c.fillStyle=ink(.28+.53*r(),.67,.57+.32*r())
      c.fill()
      if(j%3===0)line(c,x-1,y,x+radius*.62,y-1,.76,ink(.92,.67,.81))
    }
  }
}
function bark(c,r,kind){
  // Visible fissures and scuffs are intentionally quite large. The lighter
  // paper-birch marks follow the horizontal seams of peeling lenticels.
  const pale=kind===1
  c.fillStyle=ink(pale?.86:.58,.43,.35)
  c.fillRect(0,0,U,U)
  if(!pale)for(let i=0;i<620;i++){
    const x=r()*U,y=r()*U,len=6+r()*72
    const v=r()*.5
    const a=(r()-.5)*.19
    c.strokeStyle=ink(.31+v,.36+.6*v,.25)
    c.lineWidth=.6+6*r()*r()
    c.beginPath();c.moveTo(x,y)
    c.lineTo(x+len*a*.3+1,y+.42*len)
    c.lineTo(x+len*a-2,y+len)
    c.stroke()
    if(i%4===0)line(c,x+1,y,x+1+len*a,y+len*.53,.81,ink(.92,.58,.25))
  }
  for(let i=0;i<(pale?420:270);i++){
    const x=r()*U,y=r()*U,w=2+r()**3*23
    const lum=pale?(i%12?.51+r()*.42:.17):.39+r()*.41
    line(c,x,y,x+(pale?w:1),y+(pale?-w*.095:w),.9+r()**2*3,ink(lum,.52,.39))
  }
  if(pale)for(let k=0;k<9;k++){
    const x=r()*U,y=r()*U
    for(let i=0;i<20;i++){
      const a=x+r()*12-5,b=y+r()*9
      line(c,a,b,a+r()*19,b-1,1.6,ink(r()*.54,.54,.37))
    }
  }
  findings(c,kind)
}
function leafTile(c,r,kind,variant){
  if(variant===2){bark(c,r,kind);return}
  c.beginPath();c.rect(4,4,248,248);c.clip()
  if(kind<2)spray(c,r,kind,variant)
  else needled(c,r,kind===3,variant)
}
export function paintedTexture(cols,rows,scale,painter){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.width=round(U*cols*scale);canvas.height=round(U*rows*scale)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    c.save();c.scale(scale,scale);c.translate(U*i,U*j)
    c.beginPath();c.rect(0,0,U,U);c.clip()
    c.lineJoin='round';c.lineCap='round'
    painter(c,j,i)
    c.restore()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.flipY=false;tex.premultiplyAlpha=true
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export function leaves(lite){
  const r=random(8143)
  return paintedTexture(tiles,tiles,lite?.625:1,(c,k,v)=>leafTile(c,r,k,v))
}
