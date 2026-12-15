// On the bench at Tuck. Fish see the colours and movement of the actual fly
// in the water. Every bigger dressing casts a longer flash but pulls harder.
import * as T from '../vendor/three.module.js'
import {cs as C,group,model,paper,drop,sin,cos,PI,clip,mix,smooth} from '../fieldwork/art.js'
import {study,paint,script,circle} from '../fieldwork/case.js'

const material=[
  [[0x4397c7,'Blue'],[0xe44b28,'Ember'],[0x8b4159,'Merlot'],[0xeca82e,'Honey']],
  [[0xf6ead3,'ghost'],[0x60b7a5,'loon'],[0xeab337,'bee'],[0xb24533,'fox']],
  [[0x354353,'Noon'],[0xb9712c,'Sunny'],[0x83bafa,'Dusk'],[0xf21f38,'Dawn']]
]
const lambert=()=>paper(0xffffff,{vertexColors:true})
export function makeFly(picks){
  if(!Array.isArray(picks)||picks.length!==3||picks.some(i=>!Number.isInteger(i)||i<0||i>3))return null
  const [a,b,c]=picks
  const strength=(a*3+b*2+c)/18
  return {name:material[0][a][1]+' '+material[1][b][1],body:material[0][a][0],tail:material[1][b][0],head:material[2][c][0],
    range:1.73+strength*.71,drag:.117+strength*.232}
}
function eyelet(m,x,y,r){
  m.at(x,y,0,[0,PI/2,0],()=>m.ring(0,0,0,r,r*.223,0xe7b459,21,7))
}
function feather(m,x,y,z,angle,tone,len,w,fluff=10){
  m.at(x,y,z,[0,0,angle],()=>{
    const end=u=>[-u*len,(.3-.45*u)*u*len*.55,.033*u]
    let prev=end(0)
    for(let i=1;i<=fluff;i++){
      const u=i/fluff,pt=end(u)
      for(let side of [-1,1]){
        const v=u+.26*(1-u)
        const tip=end(v)
        tip[1]+=Math.pow(sin(u*PI),.65)*w*side
        tip[2]+=.029
        m.rod(prev,tip,len*.046,tone,5,.0036)
      }
      m.rod(prev,pt,.027,tone,6,.022)
      prev=pt
    }
  })
}
// Designed in tray coordinates. Also mounted in the open tin at the club.
export function dress(m,picks){
  const [a,b,c]=picks
  const {body,tail,head}=makeFly(picks)
  const steel=0xdad6bc
  const arc=[[2.19,0,0],[-.99,0,0]]
  for(let i=0;i<16;i++){
    const e=PI*(i+1)/16
    arc.push([-.99-.505*sin(e),-.505+.505*cos(e),0])
  }
  arc.push([-.43,-.959,0])
  m.pipe(arc,.056,steel,8)
  m.rod([-.613,-.991,0],[-.256,-.884,0],.068,steel,7,.014)
  eyelet(m,2.344,0,.162)
  for(let i=-1;i<=1;i++){
    feather(m,-.784,.015,.041*i,-.125+i*(.09+b*.015),tail,1.122+.144*b-.175*i,.136+b*.016)
  }
  const size=.203+.05*a
  m.oval(.32,.021,0,1.314,size,size,body,15)
  for(let i=0;i<9;i++){
    const x=i/9*2.36-1.15
    const r=size*Math.sqrt(1-(x/1.36)**2)+.008
    m.at(x+.32,.021,0,[0,0,.18],()=>m.ring(0,0,0,r,.032,i%3===0?C.birch:C.paper,10,5))
  }
  for(let i=-1;i<=1;i++){
    feather(m,1.51,.157,.108*i-.022,-.146+i*.131,tail,2.73+.114*b-.215*i,.133+b*.027,17)
  }
  for(let i=-4;i<=4;i++){
    const x=1.01+.083*i
    for(const s of [-1,1]){
      const tip=[x-.263-.1*cos(i*3),s*(.751+.13*sin(i*9)),.128+.184*sin(i*3)]
      m.rod([1.338,0,.136],tip,.057,i%3===0?0x9d653e:tail,5,.0052)
    }
  }
  const r=.217+.029*c
  m.oval(1.697,0,0,.396,r,r,head,13)
  m.oval(1.723,.052,r*.98,.121,.121,.021,C.gold,10)
  m.oval(1.741,.055,r*1.06,.084,.084,.017,C.ink,10)
  m.oval(1.765,.092,r*1.14,.026,.026,.012,C.white,8)
  for(let i=0;i<3;i++)m.rod([1.952+.054*i,0,0],[2.002+.054*i,0,0],.147-.021*i,C.plum,11)
}
function detail(root,picks){
  const sample=group(root,-.226,1.241,.583)
  const fly=makeFly(picks)
  model(sample,m=>dress(m,picks),lambert())
  const card=paint(sample,-3.41,-.047,2.08,2.05,c=>{
    script(c,fly.name,-.03,.683,.337,C.white,'italic 900','serif',1.91)
    const level=(y,title,n)=>{
      script(c,title,0,y,.184,C.gold,'900','sans-serif')
      c.fillStyle='#193232';c.fillRect(-.931,y-.353,1.862,.153)
      c.fillStyle='#fff2c7';c.fillRect(-.931,y-.343,.03+n*1.829,.133)
      c.fillStyle='#17454a'
      for(let i=1;i<5;i++)c.fillRect(-.929+i*.371,y-.363,.048,.22)
    }
    level(.173,'R E A C H',(fly.range-1.42)/1.056)
    level(-.493,'S T E E R',(1.005-fly.drag-.571)/.329)
  },-.268)
  if(card)card.rotation.z=.001
  return sample
}
const x=i=>-2.348+1.912*i,y=i=>-.764-i*1.06
function tray(root,picks){
  paint(root,0,.998,9.644,2.63,c=>{
    c.fillStyle='#124047';c.fillRect(-5,-1.71,10,3.42)
    c.strokeStyle='#276063';c.lineWidth=.043
    for(let i=-5;i<=5;i+=.284){
      c.beginPath();c.moveTo(i,-1.71);c.lineTo(i,1.71);c.stroke()
    }
    script(c,'∿',4.14,.546,.823,C.white)
    script(c,'# 7',4.14,-.14,.349,C.gold,'900','serif')
    script(c,'T U C K',4.14,-.55,.172,C.white,'900','sans-serif')
  },.112)
  paint(root,0,-1.875,9.72,3.239,c=>{
    c.fillStyle='#ead39d';c.fillRect(-4.98,-1.63,9.96,3.26)
    for(let i=0;i<3;i++){
      script(c,['Body','Tail','Bead'][i],-4.071,1.102-i*1.06,.34,C.green,'italic 900')
      c.fillStyle='#c7a677'
      c.fillRect(-3.427,.652-i*1.06,8.12,.88)
      for(let j=0;j<4;j++){
        c.fillStyle='#ffedc0';c.fillRect(x(j)-.916,.684-i*1.06,1.844,.816)
      }
    }
  },.116)
  model(root,m=>{
    m.block(.061,-.279,.107,9.481,.114,.132,C.brass)
    for(let i=0;i<3;i++){
      for(let j=0;j<4;j++){
        const tone=material[i][j][0]
        m.at(x(j),y(i),.43,[0,0,0],()=>{
          if(i===0){
            m.rod([-.46,0,0],[.46,0,0],.22,C.bark,10,.22,true)
            for(let k=0;k<9;k++)m.rod([-.43+k*.096,0,0],[-.339+k*.096,0,0],.241+.016*cos(18*k),tone,12)
            for(let s of [-1,1])m.rod([s*.433,0,0],[s*.55,0,0],.297,C.cedar,10,.308,true)
          }else if(i===1){
            for(let k=-1;k<=1;k++)feather(m,.607,-.135,k*.07,k*.161-.208,tone,1.157+.069*k,.13,8)
          }else{
            for(let k=-1;k<=1;k++){
              const u=k*.38
              m.oval(u,0,0,.201,.212,.209,tone,10)
              m.oval(u-.037,.062,.182,.067,.058,.043,C.white,7)
            }
          }
        })
      }
    }
  },lambert())
  const frames=picks.map((v,i)=>{
    const o=group(root,x(v),y(i),.793)
    model(o,m=>{
      for(let j of [-1,1]){
        m.block(0,j*.419,0,1.834,.071,.051,C.green)
        m.block(.913*j,0,0,.083,.894,.041,C.green)
      }
    },lambert())
    return o
  })
  const pointer=group(root,-4.062,y(0),.157)
  for(const sign of [-1,1]){
    const shape=new T.Shape()
    shape.moveTo(.141*sign,0);shape.lineTo(-.114*sign,.183);shape.lineTo(-.114*sign,-.183)
    const part=new T.Mesh(new T.ShapeGeometry(shape),paper(C.red))
    part.position.x=.711*sign
    pointer.add(part)
  }
  return {pointer,frames}
}

export function tie(ctx,q,equip,desk){
  const {g,p,controls,button,remember,say,motion}=ctx
  if(g.activity||g.lockCamera||g.lockPlayer||p.mode!=='foot')return
  const m=q.memory
  const ui={g,p,controls,act:button,collect(){},
    prize(id,label,skill,points,coins){
      return g.award(skill,points,coins,label,'outings.tackle')
    },
    begin(task){
      const {fov}=g.camera,close=g.view.close
      return ctx.begin({...task,freeze:true,noJump:true,init(){
        p.speed=p.vx=p.vz=0
        g.view.close=true;g.lockCamera=true
      },actor(q,dt){
        if(desk)return false
        motion.pause(q.n,dt,p)
        q.n.mode='foot';q.n.gesture='hands'
        return true
      },stop(){
        task.dispose()
        g.view.close=close;g.lockCamera=false
        g.camera.fov=fov;g.camera.updateProjectionMatrix()
        if(task.board.tied&&!desk)say(q,'Now give it a try! The tailor gets first cast.')
      }})
    },
    done(){g.finish()}
  }
  study(ui,{id:'fly-dresser',icon:'fish',target:desk||q.n},{title:'Pete’s fly-tying kit',tone:C.green,no:'1908',
    hint:'↑ ↓  part     ← →  material',verb:'Tie & equip'},({root,brief,sound,win})=>{
    const picks=makeFly(m.tied)?[...m.tied]:[1,0,1]
    const {frames,pointer}=tray(root,picks)
    let selected=0,shown=detail(root,picks),age=0,last=-10,done=-10
    brief.stat=makeFly(picks).name
    return {picks,get tied(){return done>0},
      select(x,y){
        if(y){
          selected=(selected+3-y)%3
          sound('page',.37)
          return
        }
        if(!x)return
        const value=picks[selected]=(picks[selected]+4+x)%4
        drop(shown)
        shown=detail(root,picks)
        brief.stat=makeFly(picks).name
        last=age
        sound('chink',.36+value*.081)
      },
      use(){
        done=age
        const fly=makeFly(picks)
        equip(picks)
        if(!desk||ctx.is(q.id))remember(q.id,'tailor')
        desk?.answer?.(fly.name)
        win(fly.name,'fly-dresser','art',31,0)
      },
      animate(dt,t){
        age=t
        const pulse=1-smooth((age-last)/.39)
        for(let i=0;i<3;i++){
          frames[i].position.x=mix(frames[i].position.x,x(picks[i]),clip(dt*23))
          frames[i].scale.setScalar(i===selected?1+.036*sin(t*7):.947)
        }
        pointer.position.y=mix(pointer.position.y,y(selected),clip(dt*19))
        shown.rotation.x=sin(t*2.617)*.071
        shown.rotation.y=pulse*.164
        if(done>0)shown.rotation.x=smooth((age-done)/1)*PI*2
      }
    }
  })
}
