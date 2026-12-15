// The club began with two cedar buckets and the old harbour block.
// Yellow boards reappear where later generations replaced wet timber.
import {Yard} from '../lake/kit.js'
import {sin,cos,PI,cs as C} from './art.js'
import {point} from './high-fork.js'
const boards=[0x944632,0xbe7749,0x97472b,0xd38853]
const ochre=0xffbe35,ink=0x173f40,iron=0x293637,hemp=0xe9cd99,red=0xc23627
const sides=[-1,1]
function plank(m,x,y,z,w,h,d,tone){m.block(x,y,z,w,h,d,tone,.009,6,12)}
function strut(m,x,y,z,h,tone){
  m.rail([x,y,z],[x,y+h,z],.116,tone,7,.116,true)
  for(const dy of [.213,.358,h-.262])m.rail([x,y+dy,z],[x,y+dy+.091,z],.126,dy===.358?C.paper:red)
}
function cedar(m,x,y,z,h,w=.187){
  m.rail([x,y,z],[x,y+h,z],w,C.cedar,8,w*.81,true)
  m.rail([x,y+h-.142,z],[x,y+h+.022,z],w*.881,C.green,8)
}
function tie(m,x,y,z,tone){
  m.post(x,y,z,.091,.11,tone,6)
  for(let k=0;k<2;k++)m.at(x,y+.062,z,[0,.29*k,k?.28:-.239],()=>{
    const h=k?.321:.487
    plank(m,0,-h*.5,.069,.149,h,.024,tone)
    plank(m,0,.069-h,.069,.153,.037,.026,C.paper)
  })
}
function bridgeMark(m,a,d,side,tone,dy=.02){
  m.at(a.x,a.y,a.z,[0,-a.yaw,0],()=>{
    for(const u of sides)m.rail([side+u*.183,dy,.212-d],[side,dy,-d],.044,tone,5,.045,true)
  })
}

// Canvas plans are also used for the hanging pennants. A worn stripe
// and stitched chevron help identify them from well below the course.
export function patch(tone=red){
  const m=new Yard()
  for(let n=0;n<6;n++){
    const w=.317-.027*n
    plank(m,-.007*n,-.056*n,.011*sin(n),w,.071,.026,n===4?C.paper:tone)
  }
  for(const d of sides)m.rail([d*.064,-.078,.024],[0,-.118,.023],.017,C.paper,5)
  return m.mesh('1957 • club square',undefined,false)
}

export function highWorks(ctx,base,route,plan){
  const {w}=ctx,{swings,air,low,high}=plan
  const m=new Yard()
  function ground(x,z,yaw,side,along){
    const u=x+side*cos(yaw)+along*sin(yaw),v=z+side*sin(yaw)-along*cos(yaw)
    return [u,w.height(u,v),v]
  }
  m.at(swings[1].x,swings[1].y,swings[1].z,null,()=>{
    const s=swings[1],floor=w.height(s.x,s.z)-s.y-.247
    w.disc(s.x,s.z,.258,s.y+floor,s.y-.134,'knot-spar')
    cedar(m,0,floor,0,-floor-.031,.278)
    for(let i=0;i<8;i++){
      const t=i*PI/4
      m.rail([0,-1.748,0],[1.25*sin(t),-.137,1.25*cos(t)],.09,boards[(i+1)%4])
    }
    m.rail([0,-.204,0],[0,-.076,0],1.544,C.bark,16,1.544,true)
    for(let j=-5;j<=5;j++){
      const x=j*.276
      plank(m,x,-.059,0,.266,.123,2*Math.sqrt(2.443-x*x),j===1?ochre:boards[(j+5)%4])
    }
  })
  for(const [i,s] of swings.entries()){
    m.at(s.x,s.y,s.z,[0,-s.yaw,0],()=>{
      // The trunnion is fixed between two splayed trestles. Outside
      // braces leave the front and back of both swings entirely open.
      for(const k of sides){
        const [x,groundY,z]=ground(s.x,s.z,s.yaw,k*1.911,s.mid)
        w.disc(x,z,.161,groundY-.184,s.eye+.47,'knot-spar')
        cedar(m,k*1.911,groundY-s.y-.184,-s.mid,s.eye-groundY+.47,.16)
        m.rail([k*1.911,6.604,-s.mid],[k*.773,7.84,-s.mid],.078,iron)
        m.rail([k*1.911,7.41,-s.mid],[k*1.911,7.59,-s.mid],.151,red)
        m.rail([k*1.46,s.net-s.y,-.518],[k*1.46,s.net-s.y,.518-s.length],.041,hemp,6)
        m.rail([k*1.46,s.net-s.y,-.518],[k*.825,-.19,-.607],.031,hemp,5)
        m.rail([k*1.46,s.net-s.y,.518-s.length],[k*.825,-.19,.607-s.length],.031,hemp,5)
      }
      m.rail([-2.047,7.86,-s.mid],[2.047,7.86,-s.mid],.125,ink,8,.125,true)
      m.rail([-.47,7.86,-s.mid],[.47,7.86,-s.mid],.153,ochre,8)
      if(i===0){
        // A bucket club paddle, carved like the repaired canopy. Its
        // direction and gold paint agree with the mark underfoot.
        strut(m,1.343,-.186,-.428,2.131,ink)
        tie(m,1.343,1.816,-.428,red)
        m.at(1.337,1.362,-.337,[0,-.546,.052],()=>{
          plank(m,.01,0,0,1.226,.561,.064,ink)
          for(const side of sides)m.rail([.368,.186*side,.049],[.559,0,.049],.048,ochre,6,.05,true)
          for(let k=0;k<7;k++){
            const q=(k-3)*.389
            m.rail([-.179,.015,.049],[-.179+.276*sin(q),.018+.204*cos(q),.049],
              .031,k%2?C.paper:red,6,.061,true)
          }
          for(const k of sides)m.rail([-.179+.262*k,.047,.049],[-.179,-.187,.049],.018,hemp,6)
          m.stud(-.179,-.144,.056,.046,ochre)
        })
      }else{
        strut(m,1.147,-.207,-.88,1.557,C.cedar)
        tie(m,1.147,1.19,-.88,red)
      }
    })
    bridgeMark(m,s,.728,0,ochre)
    bridgeMark(m,s,1.107,0,C.paper)
  }
  // Counterweight gangway at ground level. A narrow tower grown out of
  // the original watch platform, open in all four directions.
  m.at(low.x,low.y,low.z,[0,-air.yaw,0],()=>{
    const H=high.y-low.y
    for(const k of [-1.021,2.833])for(const d of [-.977,.977]){
      const [x,y,z]=ground(low.x,low.z,air.yaw,k,-d)
      const bottom=y-low.y-.23
      const opening=k<0&&d>0
      if(opening){
        // The timber stops at the deck and restarts above a cantilever
        // so the second swing can enter from the side of the lookout.
        w.disc(x,z,.154,y-.19,low.y-.246,'knot-spar')
        cedar(m,k,bottom,d,-bottom-.246,.158)
        m.rail([k,5.06,-.977],[k,3.245,.977],.106,ink)
        m.rail([k,3.245,.977],[2.833,3.245,.977],.132,C.cedar)
      }
      const base=opening?3.18:bottom
      w.disc(x,z,.154,low.y+base,high.y+3.664,'knot-spar')
      cedar(m,k,base,d,H+3.654-base,.158)
      for(let i=0;i<7;i++){
        if(opening&&i===0)continue
        const h=3.19*i
        m.rail([k,h,d],[k,h+.184,d],.164,i===5?C.red:ink,6)
        m.rail([k,h+.211,d],[k,h+.282,d],.161,ochre,6)
      }
      m.rail([k,H+2.686,d],[k,H+3.417,0],.083,iron,6)
    }
    for(const x of [-1.021,2.833]){
      for(let j=x<0?1:0;j<7;j++){
        const v=j%2?.977:-.977
        m.rail([x,3.18*j,v],[x,3.18*(j+1),-v],.069,j===3?ochre:boards[j%4])
        m.rail([x,3.18*j,-v],[x,3.18*j,v],.061,iron)
      }
    }
    // Recessed upper and lower stops keep the lift from reading as a
    // free-floating floor. Two cream bands identify the passing point.
    for(const d of sides){
      m.rail([-1.132,-.379,d],[2.95,-.379,d],.143,ink)
      m.rail([-1.132,H+3.4,d],[2.95,H+3.4,d],.143,ink)
      for(const x of [-1.021,2.833])m.rail([x,H*.5+1.33,d],[x,H*.5+1.52,d],.174,C.paper)
    }
    for(let j=-4;j<=4;j++)plank(m,1.87,H-.119,-2.09+j*.197,2.2,.179,.192,j%3?boards[(j+4)%4]:ochre)
    for(const x of [.924,2.801]){
      strut(m,x,H-.31,-2.87,1.69,C.cedar)
      m.rail([x,H-.137,-2.77],[x,H-1.89,-.974],.095,boards[2])
      m.rail([x,H+1.203,-2.87],[x,H+1.203,-.976],.043,C.paper)
    }
    m.rail([.924,H+1.203,-2.87],[2.801,H+1.203,-2.87],.056,C.paper)
    m.post(2.833,H+3.229,-.977,.053,2.711,ink,7)
    for(let k=0;k<6;k++){
      const n=k+.5
      plank(m,2.833+.197*n,H+5.334+.024*sin(k*1.5),-.977-.036*k,.222,.634-k*.091,.057,k<2?C.paper:red)
    }
    // Yellow tally of repairs, including one unmatched board.
    for(let j=0;j<13;j++)plank(m,1.891,.011,-1.32-j*.139,1.77,.099,.138,j%6?boards[j%4]:ochre)
    m.rail([2.69,.45,-1.08],[2.69,.45,1.04],.029,iron)
  })
  // A zip rider swinging underneath can brush each little sleeve.
  const cable=route[4]
  const chimes=[]
  m.at(cable.x,cable.y,cable.z,[0,-cable.yaw,0],()=>{
    for(const [i,u] of [.27,.506,.762].entries()){
      const d=1.24+u*(cable.length-2.48),side=i===1?-1:1
      const y=(cable.end.y-cable.y)*u-sin(PI*u)*cable.slack
      const x=side*1.12
      m.rail([0,y+2.35,-d],[x,y+2.35,-d],.026,iron,6)
      m.rail([x,y+2.35,-d],[x,y+1.537,-d],.019,hemp,6)
      chimes.push({...point(cable,d,cable.y+y+1.55,x),side,d})
    }
    for(const d of sides){
      const x=2.21*d
      strut(m,x,cable.end.y-cable.y-.234,-cable.length-.84,3.88,C.cedar)
      tie(m,x,cable.end.y-cable.y+3.42,-cable.length-.84,red)
    }
    const h=cable.end.y-cable.y+3.41,z=-cable.length-.84
    let last
    for(let n=0;n<=16;n++){
      const pt=[2.21*(n/8-1),h-.37*sin(PI*n/16),z]
      if(n)m.rail(last,pt,.019,hemp,6)
      last=pt
    }
  })
  const shop=m.mesh('High Knots • watch bucket and repairs',undefined,false)
  base.add(shop)
  return chimes
}
