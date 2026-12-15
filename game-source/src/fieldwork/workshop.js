// Four peg looms. The rope belongs to the path, not the cursor, so each
// diagonal actually crosses over the last. Backtracking unravels one span.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,line,drop,paper,plastic,clip,mix,smooth,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot,sqrt,canvas} from './art.js'
import {study,paint,script,circle,mark} from './case.js'
const patterns={
  rope:['Boat loop',[[-3.48,-.48],[-1.86,1.628],[1.79,1.628],[3.48,-.48],[1.76,-2.23],[-1.87,-2.23]],
    [0,1,2,3,4,5,0,3]],
  cottage7:['Juniper braid',[[-3,1.66],[-3,-2.6],[0,-.52],[3,1.66],[3,-2.6],[0,1.64]],
    [0,1,2,3,4,2,0,5,3]],
  climber:['Ridge line',[[-3.73,-1.84],[-2.38,1.35],[-1,-1.84],[.08,1.941],[1.22,-1.84],[2.501,.965],[3.784,-1.84]],
    [0,1,2,3,4,5,6,4,2,0]],
  ropes:['North Star',[[0,1.83],[3.216,.043],[1.77,-2.52],[-1.77,-2.52],[-3.216,.043]],
    [0,2,4,1,3,0,1,2,3,4,0]]
}
const pair=(a,b)=>a<b?a*10+b:b*10+a
function loom(ctx,s){
  const [title,pegs,sequence]=patterns[s.building]||patterns.rope
  return study(ctx,s,{title,tone:C.ink,base:0x1c5e64,ink:0x94bd99,rim:C.cedar,no:'KNOTS',
    hint:'Follow every chalk line once',verb:'Loop rope',icon:'accept'},({root,brief,win,sound,miss})=>{
    const history=[sequence[0]],edges=new Map(),lines=[],pins=[]
    for(let i=1;i<sequence.length;i++)edges.set(pair(sequence[i-1],sequence[i]),false)
    let x=pegs[0][0],y=pegs[0][1],tip=0,dead=false,progress=0
    const marker=circle(root,x,y,.671,.443,C.gold,.375)
    paint(root,0,-.3,9.613,5.991,c=>{
      c.translate(0,.3)
      c.strokeStyle='#a9d6b8';c.lineWidth=.072;c.setLineDash([.165,.108])
      for(let i=1;i<sequence.length;i++){
        c.beginPath();c.moveTo(...pegs[sequence[i-1]]);c.lineTo(...pegs[sequence[i]]);c.stroke()
      }
    },.082)
    model(root,m=>{
      pegs.forEach(([u,v],i)=>{
        m.rod([u,v,.073],[u,v,.676],.143,C.birch,11)
        m.rod([u,v,.591],[u,v,.751],.217,i?C.paper:C.red,12,.184,true)
      })
    })
    for(const [u,v] of pegs)pins.push(circle(root,u,v,.078,.531,C.mint,.492))
    const lead=line(root,13,C.paper)
    function change(){
      const here=history.at(-1)
      for(let i=0;i<pins.length;i++)pins[i].visible=edges.get(pair(here,i))===false
      progress=history.length-1
      dead=!pins.some(p=>p.visible)&&progress<sequence.length-1
      brief.stat=progress+' / '+(sequence.length-1)
      brief.sub=dead?'A dead end. Undo one span.':'Follow every chalk line once'
      if(progress===sequence.length-1){
        lead.part.visible=marker.visible=false
        win(title,s.id,'hike',58,7)
      }
    }
    function undo(){
      if(history.length<=1)return
      const prev=history.pop()
      edges.set(pair(history.at(-1),prev),false)
      drop(lines.pop())
      sound('page')
      change()
    }
    change()
    return {history,pegs,sequence,get x(){return x},get y(){return y},
      get verb(){return dead||tip===history.at(-2)?'Undo':'Loop rope'},
      step(dt,u,v,t){
        x=clip(x+u*dt*6.62,-4.374,4.374)
        y=clip(y+v*dt*6.62,-2.81,2.219)
        tip=-1
        let near=1.07
        for(const [j,[a,b]] of pegs.entries()){
          const d=hypot(x-a,y-b)
          if(d<near){near=d;tip=j}
          pins[j].scale.setScalar(.974+.133*sin(t*4.7+j*.4))
        }
        const [sx,sy]=pegs[history.at(-1)]
        const [gx,gy]=tip>=0?pegs[tip]:[x,y]
        marker.position.set(gx,gy,.79)
        marker.material.color.setHex(tip<0||pins[tip].visible?C.gold:0xff7656)
        lead.show(f=>[mix(sx,gx,f),mix(sy,gy,f)-.14*sin(f*PI),.442+.15*f])
      },
      use(){
        const here=history.at(-1),k=pair(here,tip)
        if(dead||tip===history.at(-2)){undo();return}
        if(tip<0||edges.get(k)!==false){miss();return}
        const [a,b]=pegs[here],[u,v]=pegs[tip]
        const z=.181+lines.length*.026
        const segment=model(root,m=>{
          m.rod([a,b,z],[u,v,z],.115,C.gold,9)
          m.rod([a,b,z+.094],[u,v,z+.094],.028,C.paper,6)
          const length=hypot(u-a,v-b)
          for(let f=.21;f<length-.12;f+=.187){
            const x=a+(u-a)*f/length,y=b+(v-b)*f/length
            m.rod([x-.065,y-.056,z+.095],[x+.025,y+.058,z+.106],.025,0xb44e22,5)
          }
        })
        lines.push(segment)
        history.push(tip);edges.set(k,true)
        x=u;y=v
        sound('sweep',.83);change()
      }
    }
  })
}
function grain(){
  return canvas(768,448,(c,w,h)=>{
    c.fillStyle='#efac65';c.fillRect(0,0,w,h)
    for(let j=-23;j<51;j++){
      c.beginPath()
      for(let i=0;i<=w;i+=6){
        const d=hypot(i-417,j*12-217)
        const y=j*12+17*sin(i*.012+j*.041)+3.7*cos(i*.046+j*.34)+34*exp(-d*.015)*sin(j*.122)
        if(i)c.lineTo(i,y);else c.moveTo(i,y)
      }
      c.strokeStyle=j%3?'#d9823891':'#ffe8a88f'
      c.lineWidth=j%2?2.7:5.23;c.stroke()
    }
  })
}
const half=x=>{
  const bowl=(x+2.18)/1.821
  const tip=(x-3.36)/.68
  return max(sqrt(max(0,1-bowl*bowl))*1.732,sqrt(max(0,1-tip*tip))*.527,
    x<-.43||x>3.38?0:.276+.046*(1+cos(x*1.58)))
}
function hone(ctx,s){
  return study(ctx,s,{title:'The maple spoon',tone:C.plum,base:0x113739,ink:0xdde6ad,no:'WOOD',
    hint:'Guide the plane along the grain',verb:'Turn over',icon:'pick'},({root,brief,win,miss,sound})=>{
    const columns=36,rows=18
    const pos=i=>8*i/columns-4
    const shape=new T.PlaneGeometry(8,4.41,columns,rows)
    const points=shape.attributes.position
    const wood=put(root,shape,plastic(0xffffef,{map:grain(),side:T.DoubleSide,roughness:.63}),0,-.46,.284)
    const cuts=[new Set(),new Set()],trims=cuts.map(()=>Array(columns+1).fill(2.16))
    let side=0,x=-3.861,y=1.04,done=false,stamp=-1,last=-5
    const stroke=group(root)
    const fragments=Array.from({length:9},(_,i)=>{
      const flake=put(root,new T.BoxGeometry(.224,.086,.012),paper(i%3?C.birch:C.paper))
      flake.visible=false
      return {flake,birth:-100,i}
    })
    for(const a of [-1,1]){
      const sketch=line(root,columns+1,C.cedar)
      sketch.show((f,i)=>[pos(i),-.46+a*half(pos(i)),.683])
    }
    model(stroke,m=>{
      m.block(0,0,.126,.993,.473,.193,C.cedar,.065)
      m.block(.113,0,.243,.48,.368,.087,0xd6c7a6)
      m.block(.295,0,.311,.104,.38,.064,C.ink)
      m.oval(-.212,0,.335,.179,.173,.158,C.red,10)
      m.rod([-.438,0,.194],[-.521,0,.49],.095,C.birch,8)
    })
    const cursor=circle(root,0,0,.737,.531,C.gold,.467)
    function toggle(){side=1-side;y=half(x);sound('page')}
    function cut(t){
      const row=cuts[side]
      let hit=false
      for(let i=0;i<=columns;i++){
        const a=pos(i)
        if(row.has(i)||abs(x-a)>.521||abs(y-half(a))>.677)continue
        row.add(i);hit=true
      }
      if(hit){
        if(t-last>.11){sound('sweep',.445);last=t}
        const f=fragments[(cuts[0].size+cuts[1].size)%fragments.length]
        f.x=x;f.y=y*(side?-1:1);f.birth=t
        f.flake.visible=true
      }
      const n=cuts[0].size+cuts[1].size
      brief.stat=Math.round(100*n/(2*columns+2))+'%'
      if(n===2*(columns+1)){
        done=true
        cursor.visible=stroke.visible=false
        win('A maple spoon',s.id,'art',64,8)
      }else if(row.size===columns+1){
        toggle()
        brief.sub='Shape the second edge'
      }
    }
    return {cuts,columns,pos,half,get side(){return side},get x(){return x},get y(){return y},
      step(dt,u,v,t){
        x=clip(x+dt*5.12*u,-4,4)
        y=clip(y+dt*3.91*(side?-v:v),.082,1.991)
        if(abs(v)<.12)y=mix(y,half(x),clip(dt*2.05))
        const Y=-.46+(side?-y:y)
        cursor.position.set(x,Y,.636);stroke.position.set(x-.089,Y+.219*(side?-1:1),.731)
        stroke.rotation.z=-.218+u*.157
        if(abs(u)+abs(v)>.1)cut(t)
      },
      animate(dt,t){
        for(let i=0;i<=columns;i++){
          const q=pos(i),r=half(q)
          for(let a=0;a<2;a++)if(cuts[a].has(i))trims[a][i]=mix(trims[a][i],r,clip(dt*11))
          for(let j=0;j<=rows;j++){
            const k=i+(columns+1)*j,f=j/rows
            const yy=mix(trims[0][i],-trims[1][i],f)
            const dish=clip(1-((q+2.18)/1.768)**2-(yy/1.57)**2)
            points.setXYZ(k,q,yy,.226-.34*dish+.032*sin(PI*f))
          }
        }
        points.needsUpdate=true
        shape.computeVertexNormals()
        if(done){wood.position.z=.511;wood.rotation.x=.207*sin(t*3.6)}
        for(const f of fragments){
          const d=t-f.birth
          if(d>.54){f.flake.visible=false;continue}
          f.flake.position.set(f.x-.84*d,f.y-.46+Math.sign(f.y)*d*1.71,1.13)
          f.flake.rotation.set(t,f.i,9*d+f.i)
          f.flake.scale.setScalar(1-d/.54)
        }
      },
      use:toggle
    }
  })
}
export function workshop(ctx){
  for(const [id,[name]] of Object.entries(patterns))ctx.page(id+'-knots',name,'Laced the peg loom at '+ctx.w.byId.get(id).name+ '.','foot')
  ctx.page('corral-carve','Handmade spoon','A maple spoon shaped at the Woodshop.','pick')
  return {inside(s){
    if(s.kind==='knots')ctx.offerAt(s,ctx.act('Try the peg loom','pick',()=>loom(ctx,s)))
    if(s.kind==='carve')ctx.offerAt(s,ctx.act('Shape a spoon','pick',()=>hone(ctx,s)))
  }}
}
