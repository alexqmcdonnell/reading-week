// Two student apiaries grow in different terrain. Find each open
// flower by following the flights of the bees, then lead them home.
import * as T from '../vendor/three.module.js'
import {cs as C,put,model,group,clip,mix,tau,PI,sin,cos,smooth,hypot,atan2,abs,min,max} from './art.js'
import {sign,storage,spotsNear} from './field.js'
import {gardener} from '../fauna/keepers.js'
import {beeswax} from '../fauna/beeswax.js'
const shades=[0xfff4ab,0xa362ec,0xf08e25,0xc73f55,0xfcc737]
function blossom(m,x,y,z,r,tone){
  m.oval(x,y,z,r*.48,r*.47,r*.46,C.gold,8)
  for(let i=0;i<6;i++){
    const a=tau*i/6
    m.at(x+.61*r*cos(a),y,z+.61*r*sin(a),[0,-a,0],()=>{
      m.oval(0,.041,0,r*.656,.25*r,r*.41,tone,6,3)
    })
  }
}
function squash(m,x,y,z,r,i){
  for(let j=0;j<9;j++){
    const a=tau*j/9
    m.at(x+.624*r*cos(a),y,z+.624*r*sin(a),[0,-a,0],()=>m.oval(0,0,0,.41*r,.84*r,.382*r,i%2?0xe37312:0xe45213,7))
  }
  m.oval(x,y,z,r*.72,.72*r,.72*r,0xc9410d,8)
  m.rod([x,y+.59*r,z],[x-.23*r,y+1.24*r,z],.116*r,C.green,7,.21*r)
}
function planter(root,o,site,index,pumpkin,rand){
  const local=group(root,o.x-site.x,o.y-site.y,o.z-site.z)
  local.rotation.y=index*1.727
  model(local,m=>{
    m.block(0,.131,0,1.34,.24,.988,C.cedar,.074)
    m.block(0,.25,0,1.28,.057,.887,0x38231b,.023)
    for(const i of [-1,1]){
      m.block(0,.284,.46*i,1.351,.089,.077,C.birch)
      m.block(.633*i,.284,0,.083,.089,.929,C.birch)
    }
    for(let i=0;i<37;i++){
      const x=rand()*1.09-.544,z=rand()*.793-.39
      m.at(x,.32+rand()*.11,z,[rand()*.33,rand()*6.24,rand()-.51],()=>{
        m.oval(0,0,0,.223,.072,.094,i%3===0?0x507628:i%3===1?0x608f22:0x8aa72c,6,3)
      })
    }
    for(let i=0;i<6;i++){
      const x=(i%3-1)*.421,z=i>2?.184:-.184
      const y=.53+rand()*.29
      if(!pumpkin||i%2){
        m.rod([x,.31,z],[x,y,z],.018,C.green,6)
        blossom(m,x,y,z,.136,shades[index%5])
      }else squash(m,x,.548,z,.197+rand()*.086,i)
    }
  })
  const flower=group(local,0,.387,0)
  model(flower,m=>{
    m.rod([0,0,0],[0,1.12,0],.037,0x4e842f,7,.025)
    for(const sign of [-1,1])m.at(.162*sign,.614+.091*sign,0,[.22,0,.42*sign],()=>{
      m.oval(0,0,0,.241,.059,.104,0x72a72d,8)
    })
    for(let n=0;n<3;n++){
      const a=tau*n/3
      m.at(0,1.19,0,[.53*sin(a),-a,.53*cos(a)],()=>{
        blossom(m,.149,0,.08,.191,shades[index%5])
      })
    }
  })
  return {flower,local}
}
function colony(ctx,site,pumpkin){
  const {p,g,w,act,controls,offerAt,prize,begin,done,collect}=ctx
  const rnd=g.rng(pumpkin?127:575)
  const around=[]
  for(let i=0;i<29;i++){
    const angle=i*2.408,r=4.64+2.7*rnd()+.099*i
    around.push([r*cos(angle),r*sin(angle)])
  }
  const beds=spotsNear(ctx,site,around,.856,1.114).slice(0,pumpkin?4:5)
  const root=group(g.scene,site.x,site.y,site.z)
  root.name=site.name+' • Native plant society'
  for(let i=0;i<beds.length;i++)Object.assign(beds[i],planter(root,beds[i],site,i,pumpkin,rnd),{i,id:'bloom-'+site.id+i})
  const offsets=pumpkin?[[-2.586,-.862],[-2.351,.661],[-1.692,1.187]]:[[1.892,-1.391],[1.617,-1.004],[0,-1.73]]
  const offset=spotsNear(ctx,site,offsets,.83,1.311)[0]||{x:site.x,y:site.y,z:site.z+1.923}
  const hive=group(root,offset.x-site.x,offset.y-site.y,offset.z-site.z)
  hive.rotation.y=pumpkin?.921:-.673
  w.box(offset.x,offset.z,1.04,.754,hive.rotation.y,offset.y-.21,offset.y+1.071,'hive')
  const title=pumpkin?'Pumpkin Patch':'Field Gardens'
  const hiveRoof=pumpkin?0x844033:C.green
  let fruit=[]
  const house=model(hive,m=>{
    m.block(0,.033,0,1.112,.29,.827,C.cedar,.023)
    m.block(0,.157,0,1.137,.11,.819,C.bark,.021)
    m.block(0,.227,0,1.196,.109,.851,C.cedar,.024)
    for(let j=0;j<3;j++){
      m.block(0,.348+.221*j,0,1.014,.218,.751,j%2?0xf6ca64:0xeea02c,.016)
      for(const d of [-1,1]){
        m.block(.502*d,.361+.221*j,0,.032,.06,.301,C.copper,.02)
        for(const s of [-1,1])m.block(s*.503,.372+.219*j,d*.34,.041,.079,.069,C.birch)
      }
    }
    m.block(0,.271,.411,.812,.085,.071,C.dark)
    m.block(0,.224,.479,.901,.04,.239,hiveRoof)
    // Little copper pinheads. The sign now doubles as the front panel.
    m.block(0,.627,.392,.982,.416,.064,hiveRoof,.023)
    for(const s of [-1,1])for(const d of [-1,1])m.oval(.469*s,.628+.174*d,.421,.011,.011,.009,C.gold,6,3)
    m.block(0,.872,0,1.179,.068,.89,C.cedar)
    m.block(0,.908,0,1.11,.082,.868,0xde742b)
    m.rod([0,.925,.426],[0,.925,-.426],.124,C.gold,12)
    for(const s of [-1,1]){
      m.at(.279*s,1.027,0,[0,0,-s*.299],()=>{
        m.block(0,0,0,.624,.086,.958,hiveRoof,.013)
        for(let j=0;j<6;j++)m.block(0,.041,j*.167-.417,.608,.026,.013,pumpkin?0xb76733:0x236153)
      })
      if(pumpkin){
        const start=m.v.length
        squash(m,.85*s,.28,.213,.375,1)
        squash(m,1.192*s,.144,-.225,.215,2)
        fruit.push([start,m.v.length])
      }
    }
    m.rod([0,1.106,-.489],[0,1.106,.489],.043,hiveRoof,8)
  })
  house.castShadow=house.receiveShadow=true
  sign(hive,title,'Bellwether • Apiary',0,.627,.427,0,hiveRoof,.587)
  const keeper=gardener(ctx,site,beds,offset,pumpkin)
  const source=model(root,m=>{
    m.oval(0,0,.007,.072,.063,.113,C.gold,8)
    m.oval(0,0,-.073,.064,.062,.057,C.ink,8)
    m.oval(0,0,.033,.074,.068,.026,C.ink,8)
    m.oval(0,0,.092,.051,.04,.024,C.ink,8)
    for(const s of [-1,1]){
      m.at(s*.063,.073,-.016,[0,0,s*.64],()=>m.oval(0,0,0,.093,.018,.043,C.paper,7))
    }
  })
  source.removeFromParent()
  const bees=new T.InstancedMesh(source.geometry,source.material,12)
  root.add(bees);bees.frustumCulled=false
  const obj=new T.Object3D()
  const distance=n=>hypot(n.x-p.x,n.z-p.z)
  const atHome={x:offset.x,y:offset.y-.14,z:offset.z}
  let live=null,wax=null,covered=false
  const key='pollinate-'+site.id,candles='beeswax-'+site.id
  const cold=()=>live?live.winter:(g.season?.winter||0)>.48
  ctx.page(key,title,pumpkin?'Followed a pollinator trail through squash blossoms.':'Helped the field club harvest wildflower honey.','leaf')
  const puff=entry=>g.fx?.('stars',entry.x,entry.y+1.24,entry.z)
  function launch(){
    if(g.activity||!beds.length)return
    const startIndex=(g.day+(pumpkin?1:2))%beds.length
    const route=Array.from({length:beds.length},(_,i)=>beds[(startIndex+i*(pumpkin?1:2))%beds.length])
    if(new Set(route).size<beds.length)route.splice(0,route.length,...beds)
    let won=-99,age=0
    const total=route.length
    const winter=cold()
    const follow=winter?'Light the lanterns':'Follow the bees'
    function mark(){
      const next=route[0]||atHome
      if(distance(next)<1.84)touch(next)
      else{puff(next);g.sound('rustle',next.x,next.z,.48)}
    }
    function touch(n){
      if(won>=0||!live||n!==atHome&&!route.includes(n))return
      puff(n)
      g.sound('rustle',n.x,n.z,.7)
      if(n===atHome){
        keeper?.finish(true,winter)
        if(winter){
          live.lit.add(atHome)
          collect(candles)
        }
        storage(g,'honey')
        collect(key)
        if(g.friends?.is('maddie'))g.friends.remember('maddie','honey')
        prize(winter?candles:key,winter?'Beeswax lanterns':pumpkin?'Pumpkin honey':'Wildflower honey','wild',pumpkin?46:54,6,8)
        won=age;live.brief.sub='A jar of honey for the trail'
        return
      }
      if(winter)live.lit.add(n)
      g.sound(winter?'bell':'bee',n.x,n.z,winter?.36:.96)
      n.open=g.time
      route.splice(route.indexOf(n),1)
      if(n===live.pair)live.pair=null
      live.brief.stat=(total-route.length)+' / '+total
      live.brief.sub=!route.length?'Back to the hive':follow
      live.next=route[0]||atHome
    }
    live=begin({id:key,title,freeze:false,noJump:false,
      brief:{title,sub:follow,stat:'0 / '+route.length},next:route[0],winter,lit:winter?new Set():null,
      helper:keeper?.n,help:touch,
      tick(dt){
        age+=dt
        if(distance(site)>32||p.mode!=='foot'){ctx.leave();return}
        if(won>=0){if(age>won+1.33)done();return}
        if(winter&&route.length){
          // Light the wick at any unlit bed. Only the trip home is fixed.
          const beside=route.find(b=>distance(b)<1.628&&abs(b.y-p.y)<2.5)
          if(beside)touch(beside)
          return
        }
        const next=route[0]||atHome
        if(distance(next)<1.628&&abs(next.y-p.y)<2.5)touch(next)
      },
      controls(){controls(won<0?act(winter?'Find lantern':'Find swarm','leaf',mark):act('Jar honey','cup',done))},
      dispose(){if(won<0)keeper?.finish(false);live=null}
    })
    if(live){
      const b=live.pair=keeper?.partner(route)
      // The keeper takes the back row. If we reach it before they do,
      // nothing prevents us from giving them a hand to finish early.
      if(b)route.push(...route.splice(route.indexOf(b),1))
      mark()
    }
  }
  let last=g.time
  function update(){
    const dt=min(.089,g.time-last);last=g.time
    keeper?.tick(dt,live)
    const distance=hypot(g.camera.position.x-site.x,g.camera.position.z-site.z)
    if(!(root.visible=distance<117))return
    const winter=g.season?.winter||0
    const sleeping=cold()
    if(sleeping&&!wax)wax=beeswax(ctx,root,site,beds,atHome,hive)
    if(wax)wax.stage.visible=sleeping
    if(sleeping!==covered){
      covered=sleeping
      for(const b of beds)b.local.visible=!sleeping
      if(pumpkin){
        const pos=house.geometry.attributes.position
        for(const [start,end] of fruit)for(let j=start+1;j<end;j+=3)pos.array[j]+=sleeping?-.931:.931
        pos.needsUpdate=true
      }
    }
    bees.visible=!sleeping&&distance<44&&(!!live||(g.weather?.rain||0)<.71&&g.hour>5.49&&g.hour<20.38)
    if(sleeping){wax.update(live,!!ctx.entries[candles]);return}
    if(distance>=44)return
    const t=g.time
    for(const b of beds){
      const since=t-max(b.open??-100,b.watered??-100)
      const scale=since<60?1:min(.83,.6+.072*sin(b.i+t))*(1-.73*winter)
      const boost=live?.next===b?.36+.149*sin(4.1*t):live?.pair===b?.221:0
      b.flower.scale.setScalar(scale+boost)
      b.flower.rotation.z=.054*sin(t+b.i)
    }
    if(!bees.visible)return
    for(let i=0;i<12;i++){
      let x,y,z
      const wave=t*3.4+i*1.379
      if(live){
        const share=live.pair&&i>=9
        const goal=share?live.pair:live.next
        const from=share?live.helper:p
        const k=(i/(share?3:live.pair?9:12)+t*.573)%1
        x=mix(from.x,goal.x,k)-site.x+.234*sin(wave)
        z=mix(from.z,goal.z,k)-site.z+.263*cos(wave)
        y=mix(from.y+1.19,goal.y+1.4,k)-site.y+.29*sin(k*PI)+.096*sin(t*7+i)
        obj.rotation.y=atan2(from.x-goal.x,from.z-goal.z)
      }else{
        const target=i%3?beds[i%beds.length]:atHome
        if(!target)continue
        const radius=.44+.33*cos(wave*.19)
        x=target.x-site.x+radius*cos(wave)
        z=target.z-site.z+radius*sin(wave)
        y=target.y-site.y+1.14+.13*cos(wave*1.294)
        obj.rotation.y=wave
      }
      obj.position.set(x,y,z)
      obj.rotation.z=.26*sin(t*29+i)
      obj.scale.setScalar(live?1:.536)
      obj.updateMatrix();bees.setMatrixAt(i,obj.matrix)
    }
    bees.instanceMatrix.needsUpdate=true
  }
  function outside(){
    if(distance(site)>16)return
    for(const item of [site,...beds])if(distance(item)<3.17)
      offerAt(item,act(cold()?'Light lanterns':'Follow bees','leaf',launch),null,15,3.23)
  }
  function ring(x,z){
    if(!live&&cold()&&wax&&ctx.entries[candles]&&hypot(site.x-x,site.z-z)<13.7)wax.ring()
  }
  return {outside,update,launch,ring,beds,keeper,atHome,get lanterns(){return wax?.stage}}
}
export function pollen(ctx){
  const places=[colony(ctx,ctx.spots.bee,true),colony(ctx,ctx.spots.garden,false)]
  return {update(){for(const s of places)s.update()},outside(){for(const s of places)s.outside()},
    ring(x,z){for(const s of places)s.ring(x,z)},places}
}
