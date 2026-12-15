// Field plates for the island's flora. Each is a small stand with a
// different shape, colour and stem. Nothing flowers out of season.
import {line,random} from './leafprint.js'
const {sin,cos,sqrt,max,min,PI,atan2}=Math
const turn=PI*2
function choose(r,p){return p[(r()*p.length)|0]}
function seed(c,x,y,l,w,a,col,vein){
  const co=cos(a),si=sin(a)
  const u=x+l*co,v=y+l*si
  c.fillStyle=col;c.beginPath();c.moveTo(x,y)
  c.quadraticCurveTo(x+l*.53*co-w*si,y+l*.53*si+w*co,u,v)
  c.quadraticCurveTo(x+l*.37*co+w*si,y+l*.37*si-w*co,x,y)
  c.fill()
  if(vein)line(c,x,y,u,v,.84,vein)
}
function bead(c,x,y,w,h,a,col){
  c.beginPath();c.ellipse(x,y,w,h,a,0,turn);c.fillStyle=col;c.fill()
}
function stem(c,x,y,bx,by,u,v,w,col){
  c.strokeStyle=col;c.lineWidth=w
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,u,v);c.stroke()
}
function fern(c,r,warm){
  const greens=warm?['#95612b','#bb7337','#c89341','#e3b654','#ffd36e']:['#394e2d','#527438','#628543','#82a149','#bccc5c']
  for(let k=0;k<13;k++){
    const spread=(k%2?-1:1)*(1-k*.053)
    const ends=k<7?17:10
    const extent=spread*101
    const x=122+(r()-.5)*49,y=243
    const u=x+extent,v=58+47*r()+78*spread*spread+(k>=7?68:0)
    const bx=x+extent*.36,by=v-54+r()*21
    const m=warm?'#a06737':'#5a6533'
    stem(c,x,y,bx,by,u,v,2.9,m)
    let qx=x,qy=y
    for(let j=1;j<=ends;j++){
      const t=.18+.82*j/ends,k=1-t
      const a=x*k*k+bx*k*t*2+u*t*t,b=y*k*k+by*k*t*2+v*t*t
      const angle=atan2(b-qy,a-qx)
      qx=a;qy=b
      for(const d of [-1,1]){
        const s=sin(t*2.67)*(.83+.34*r()),len=6+29*s
        const arc=angle+d*(.85+r()*.41)
        const col=greens[min(4,(t*3+r()*1.9)|0)]
        seed(c,a,b,len,3.2+3*s,arc,col)
        for(let i=0;i<3;i++){
          const off=.16+i*.224
          seed(c,a+len*cos(arc)*off,b+len*sin(arc)*off,len*.33,2,arc+.52*d,col)
        }
      }
    }
    stem(c,x+.93,y,bx,by,u,v,.97,warm?'#e5b351':'#889641')
  }
}
function sumac(c,r){
  const red=['#752332','#932038','#b43e21','#dd4d25','#ed7628','#d84832','#cc8131']
  c.translate(128,245);c.scale(.707,.985);c.translate(-128,-245)
  for(let i=0;i<5;i++){
    const q=(i%2?1:-1)*(.82-.187*i)
    const x=128+q*r()*63,y=244
    const u=128+q*82,v=54+q*q*91+r()*22
    line(c,x,y,u,v,4.1,'#4b342b')
    line(c,x+1,y,u+1,v,1.14,'#ad7443')
    const berry=i===2||i===1||i===4
    if(berry)for(let p=0;p<54;p++){
      const t=r()
      bead(c,u+(r()-.5)*(3+t*15),v-36+t*39,2.6,2.1,.2,choose(r,['#652635','#7a2535','#af3046','#eb654c']))
    }
    for(let j=0;j<5;j++){
      const k=(j%2?1:-1),t=.08+j*.131
      const ax=u+(x-u)*t,ay=v+(y-v)*t
      const b=52+r()*31,dx=k*b*.56,dy=-52+r()*46
      const tx=ax+k*b,ty=ay+dy+31
      stem(c,ax,ay,ax+dx,ay+dy,tx,ty,2.5,'#994638')
      let px=ax,py=ay
      for(let p=0;p<9;p++){
        const h=(p+.91)/9,z=1-h
        const xx=ax+2*z*h*dx+h*h*k*b, yy=ay+2*z*h*dy+h*h*(dy+31)
        const a=atan2(yy-py,xx-px)
        for(const side of [-1,1]){
          const len=(11+11*r())*sin(h*2.18+.56)
          seed(c,xx,yy,len,6.42+r()*3.79,a+side*(.69+r()*.39),choose(r,red),'#a8472b')
        }
        px=xx;py=yy
      }
    }
  }
}
function sedge(c,r){
  for(let i=0;i<79;i++){
    const x=129+(r()-.5)*149,y=243
    const h=75+118*r(),d=(r()-.39)*113
    const col=choose(r,['#5b633d','#73783d','#8f8549','#b6974a','#c9af56','#ae9047'])
    const a=atan2(-h,d)
    const u=x+d,v=y-h
    seed(c,x,y,sqrt(h*h+d*d),1.9+r()*4,a,col)
    if(i%4===1){
      line(c,x,y,u,v,1.25,col)
      const spread=(r()-.32)*24
      for(let k=0;k<12;k++){
        const f=r()
        seed(c,u+f*spread,v+f*18,6+r()*12,2.31,-1.12+r()*.61,choose(r,['#e6cc8f','#93613d','#bba164','#e0b26b']))
      }
    }
  }
}
function youngSpruce(c,r){
  const greens=['#1c413d','#23564a','#395e4a','#376c56','#507952','#669268']
  const x=123,y=244,st=133,h=28
  line(c,x,y,st,h,4.5,'#3d302a')
  for(let j=0;j<31;j++){
    const t=(j+.45)/32
    const m=j%2?1:-1
    const length=(32+t*86)*(.521+r()*.45)
    const a=st+(x-st)*t,b=h+(y-h-36)*t
    const u=a+length*m,v=b+length*.136-16
    const by=b+(.25+r()*.33)*length
    stem(c,a,b,a+length*m*.57,by,u,v,2.7,'#39352b')
    for(let i=0;i<13;i++){
      const f=(i+.16)/13,k=1-f
      const xx=a+(u-a)*f, yy=b*k*k+by*k*f*2+v*f*f
      for(const sign of [-1,1]){
        const d=(6+r()*14)*(.37+sin(f*2.55)),a0=(m<0?PI:0)+sign*(.47+.74*r())
        const green=greens[max(0,min(5,((1-t)*2+f*2+r()*2-.9)|0))]
        const cx=xx+d*cos(a0),cy=yy+d*sin(a0)
        line(c,xx,yy,cx,cy,3.83,green)
        for(let k=0;k<7;k++){
          const f=(k+.63)/7,a1=a0+(k%2?1:-1)*.77
          seed(c,xx+(cx-xx)*f,yy+(cy-yy)*f,8,2.3,a1,green)
        }
      }
    }
  }
}
function milkweed(c,r){
  for(let i=0;i<9;i++){
    const x=118+(r()-.5)*132,y=244
    const h=50+r()*112
    const u=x+53*(r()-.52)
    line(c,x,y,u,h,2.32,'#81713c')
    for(let j=0;j<6;j++){
      const t=.16+.67*(j+r()*.41)/6,a=u+t*(x-u),b=h+(y-h)*t
      const z=(j%2?1:-1)
      seed(c,a,b,24+r()*21,12+r()*6,-1.31+z*1.63,choose(r,['#77823d','#896e3e','#967e32','#ab9051']),'#675536')
    }
    const a=r()-.29
    bead(c,u,h,9,19,a,'#725338')
    bead(c,u+1,h-1,7,18,a,'#ddcc9e')
    bead(c,u-3,h+3,3,11,a,'#623624')
    for(let j=0;j<31;j++){
      const t=r(),d=(r()-.29)*49
      stem(c,u,h,u+6,h-21*t,u+d,h-35*t,.87,'#f3ecd2')
    }
  }
}
function aster(c,r){
  for(let i=0;i<25;i++){
    const x=127+(r()-.5)*104,y=245
    const a=.794*(r()-.5)-PI*.5,h=80+114*r()
    const u=x+h*cos(a),v=y+h*sin(a)
    const col=choose(r,['#4b763f','#4f5834','#758248','#638342'])
    line(c,x,y,u,v,2.2,col)
    for(let j=0;j<13;j++){
      const t=.21+.64*j/13
      seed(c,x+t*(u-x),y+t*(v-y),9+r()*21,3.81,a+(j%2?1:-1)*.67,col)
    }
    for(let j=0;j<3;j++){
      const xx=u+(j-1)*12,yy=v+r()*27
      line(c,u,v,xx,yy,1.25,col)
      for(let k=0;k<14;k++){
        seed(c,xx,yy,7+5*r(),2.9,k*turn/14,choose(r,['#f6ded8','#d0b3ea','#a287d6','#8567c7']))
      }
      bead(c,xx,yy,4.1,3.6,0,'#e59122');bead(c,xx-1,yy-1,2.9,1.92,0,'#f8ce47')
    }
  }
}
function flush(c,r){
  for(let i=0;i<24;i++){
    const x=129+(r()-.5)*181
    seed(c,x,241,12+r()*66,4+r()*7,-1.54+(r()-.5)*2,choose(r,['#4b5a3c','#80712e','#7f9e47']))
  }
  for(let i=0;i<7;i++){
    const xx=126+(i%2?1:-1)*i*16,yy=242-i*2
    const h=(.98-i*.092)*(107+r()*74),x=xx+(r()-.49)*16,y=yy-h
    line(c,xx,yy,x,y,11,'#a47547');line(c,xx-2,yy,x-2,y,6,'#e8c987')
    const d=h*.34
    bead(c,x,y,d,d*.18,.061,'#572e20')
    c.beginPath()
    c.moveTo(x-d-1,y)
    c.bezierCurveTo(x-d*.72,y-d*.99,x+d*.6,y-d*.93,x+d,y+2)
    c.quadraticCurveTo(x,y-d*.14,x-d-1,y)
    c.fillStyle=choose(r,['#ce6d23','#ae501d','#aa542d','#e88237']);c.fill()
    stem(c,x-d*.54,y-d*.34,x-d*.14,y-d*.72,x+d*.26,y-d*.44,2.43,'#eda850')
  }
}
export function herbarium(c,k){
  const r=random(21201+k*934)
  if(k===16)fern(c,r,false)
  if(k===17)sumac(c,r)
  if(k===18)sedge(c,r)
  if(k===19)youngSpruce(c,r)
  if(k===20)milkweed(c,r)
  if(k===21)aster(c,r)
  if(k===22)fern(c,r,true)
  if(k===23)flush(c,r)
}
