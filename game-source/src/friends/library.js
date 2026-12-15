// The travelling library. Aïcha's suggested route is a straight-up contest
// to get a book to its reader. Her path is public. The player can improvise.
import * as T from '../vendor/three.module.js'
import {loanBooks} from '../clubs/pages.js'
import {cs as C,group,model,flag,canvas,drop} from '../fieldwork/art.js'
import {sin,cos,face,gap,clip,PI,abs} from './motion.js'
const colours=[0x8f1f3a,0x154437,0x244486,0x755222]
function returnSign(g,site,book){
  const root=group(g.scene,site.x,site.y,site.z)
  root.name='Travelling library • '+book.name
  const posts=model(root,m=>{
    for(const u of [-2.61,2.61]){
      m.rod([u,-.45,0],[u,4.19,0],.052,C.green,8,.042)
      for(let j=0;j<5;j++)m.rod([u,.18+.61*j,0],[u,.39+.61*j,0],.066,j%2?C.gold:C.paper,7)
      m.rod([u,3.94,0],[u,4.14,0],.116,C.gold,7,.1,true)
      m.block(u,.21,0,.28,.41,.41,C.green,.042,8)
      m.rod([u-.165,.18,-.39],[u-.165,.18,.39],.054,C.green,6)
      m.rod([u+.165,.18,-.39],[u+.165,.18,.39],.054,C.green,6)
    }
    m.block(0,3.55,0,5.26,.836,.103,C.red,.018,12)
    m.block(0,3.16,0,5.31,.093,.14,C.gold)
  })
  posts.receiveShadow=true
  const map=canvas(936,151,c=>{
    c.fillStyle='#84233b';c.fillRect(0,0,936,151)
    c.fillStyle='#fff1cf';c.textAlign='center'
    c.font='bold 76px Graduate,serif';c.fillText('BOOK RETURN',468,94,824)
    c.font='bold 27px Barlow,sans-serif';c.fillText(site.name.toUpperCase(),468,134,743)
  })
  if(map){
    flag(root,5.09,.762,map,0,3.562,.057)
    flag(root,5.09,.762,map,0,3.562,-.057).rotation.y=PI
  }
  // The reading light is visible over shrubs, even from the foot of the hill.
  const badge=model(root,m=>{
    for(let k of [-1,1]){
      m.at(.449*k,0,0,[0,0,k*.29],()=>{
        m.block(0,0,0,.946,.196,1.31,C.paper,.041,12)
        m.block(0,-.103,0,.964,.056,1.32,C.red)
        for(let i=0;i<5;i++)m.block(0,.11,-.381+.182*i,.619-i*.039,.016,.062,C.cedar,.002,5)
      })
    }
    m.rod([0,-.37,.39],[0,.23,.55],.038,C.gold,7)
  })
  function update(t){
    const d=gap(g.player,site)
    if(d>8.41)root.rotation.y=-face({x:site.x,z:site.z},g.player)+PI
    const scale=clip(d/40,.86,2.2)
    badge.scale.setScalar(scale)
    badge.position.set(0,4.78+scale*.53+.144*sin(t*2.7),0)
    badge.rotation.set(1.07,0,.062*cos(t*2.3),'XYZ')
  }
  update(g.time)
  return {root,update}
}
function load(g,i){
  const item=model(g.scene,m=>{
    m.block(0,.933,.617,.348,.097,.266,C.bark)
    for(let j=0;j<3;j++)m.at((j-1)*.008,1.003+j*.054,.624,[0,j*.17,0],()=>{
      const c=colours[(i+j)%4]
      m.block(0,0,0,.235,.045,.186,C.paper,.004)
      m.block(0,-.024,0,.243,.009,.191,c,.002,8)
      m.block(0,.024,0,.243,.009,.191,c,.002,8)
      m.block(0,0,.094,.245,.056,.021,c,.004)
      m.block(.083,0,.107,.013,.042,.004,C.gold,.002,6)
    })
    m.block(0,1.055,.752,.023,.22,.017,C.green,.003)
    m.block(0,1.139,.616,.023,.015,.291,C.green,.003)
    m.block(0,1.055,.478,.023,.22,.017,C.green,.003)
  })
  item.name='On loan'
  return item
}
export function library(ctx){
  const {g,w,p,first,action,get,guide,has,remember,pose,say,motion,begin,button,controls}=ctx
  const row=get('aicha')
  if(!row)return {}
  const land=loanBooks.map((book,i)=>{
    const site=ctx.route(book.place)
    if(!site)return
    const b=w.byId.get(book.place)
    // A chalk-finish patch sits a little out from each front threshold.
    const point={...site}
    for(let k=0;k<14;k++){
      const a=k*2.4,x=site.x+.38*k*sin(a),z=site.z+.38*k*cos(a)
      const y=w.height(x,z)
      if(w.indoor(x,z)||!w.clear(x,z,.95,y))continue
      Object.assign(point,{x,y,z})
      break
    }
    return {...point,book,name:b.name,i}
  }).filter(Boolean)
  const mem=row.memory
  const runs=mem.runs??={}
  const carried=()=>g.profile.notes?.book
  let track=null,offer=null,owed=0
  function suggest(){
    const choices=land.filter(r=>gap(p,r)>=37)
    choices.sort((a,b)=>{
      const cost=r=>abs(gap(p,r)-134)+(runs[r.book.place]?153:0)-(r.book.place===carried()?35:0)
      return cost(a)-cost(b)
    })
    return choices[0]||land[0]
  }
  function exchange(item){
    if(!ctx.is('aicha'))return
    const own=carried()===item.place
    const notes=g.profile.notes??={}
    notes.book=own?null:item.place
    g.wardrobe?.();g.save?.()
    g.sound('stamp',row.n.x,row.n.z,.86)
    if(!own){
      remember('aicha','shelf')
      g.notice(item.perk+'  ·  '+item.name)
    }
    pose(row,'share',2.12)
    offer=null
    return own?'Thank you. Somebody else gets the last chapter now.':item.line
  }
  function start(q,target){
    if(g.activity||p.mode!=='bike'||!target||q.n.lent)return false
    const {n}=q
    const origin={x:p.x,z:p.z}
    // We found Aïcha. Keep any other appointment in the satchel
    // while the return slip is doing duty as a race map.
    const previous=g.nav?.friend===q.id||g.nav?.id==='hello-'+n.id?null:g.nav
    let elapsed=0,distance=0,elapsedRival=-1,run=false,win=false,escort=false,started=0
    const threshold=2.91
    const title='Book run'
    const brief={title,stat:'',sub:'Pedal to start'}
    const close=()=>gap(target,p)<threshold&&abs(target.y-p.y)<2.45
    const before={x:p.x,z:p.z}
    let sign,parcel,returnTo
    function signal(){
      if(!run||elapsedRival>=0)return
      g.sound('bell',n.x,n.z,.76)
      n.ring=1
      if(gap(n,p)<17)say(q,'No rules about which way to go!',2.56)
    }
    function finish(){
      const place=target.book.place,record=runs[place]
      const time=Math.round(elapsed*100)
      const fresh=!record
      win=elapsedRival<0||elapsed<=elapsedRival+.063
      const best=record?.distance===Math.round(gap(origin,target))&&time<record.time
      if(!record||best||record.distance!==Math.round(gap(origin,target))){
        runs[place]={time,distance:Math.round(gap(origin,target)),steps:Math.round(distance)}
      }
      remember('aicha','parcel')
      if(win)remember('aicha','pace')
      if(land.every(d=>runs[d.book.place]))remember('aicha','round')
      pose(q,'clap')
      g.fx?.('stars',p.x,p.y+1.23,p.z)
      g.life.react?.('win',p.x,p.z)
      const label=win?'Ahead of Aïcha':'Special delivery'
      g.award('pedal',(fresh?42:9)+(win?15:4),(fresh?6:0)+(win?5:2),label+' · '+(time*.01).toFixed(1)+' s')
      offer=target
      g.finish()
      if(gap(n,p)<17)say(q,win?'You took the good shortcut! You can borrow that one if you like.':'That copy’s yours to borrow if you want it.')
    }
    function tick(dt){
      if(p.mode!=='bike'){g.cancel();return}
      const d=gap(p,before)
      if(d>dt*41+2.88){g.cancel();return}
      before.x=p.x;before.z=p.z
      if(!run){
        if(d>.001||p.speed>.68||g.input.z>.14){run=true;started=g.time}
        else return
      }
      elapsed+=dt;distance+=d
      if(close()){
        if(distance>=gap(origin,target)-4)finish()
        else g.cancel()
        return
      }
      if(elapsed>245){g.cancel();return}
      brief.stat=elapsed.toFixed(1)+' s'
      brief.sub=elapsedRival>=0?'Aïcha’s waiting at the return':gap(n,target)<gap(p,target)-3?'Aïcha leads':gap(n,target)>gap(p,target)+3?'You lead':'Side by side'
    }
    function actor(q,dt){
      if(q!==row)return false
      if(!run||g.time<started+.25){motion.pause(n,dt,target);return true}
      if(elapsedRival<0){
        // The librarian takes the formal route. Cutting through the lawn is
        // a legitimate way to beat the library, even without a tuned bike.
        const pace=8.82+1.27*sin(elapsed*.52)+.46*cos(elapsed*2.04)
        const arrived=motion.march(n,target,dt,{pace,bike:true,express:false,reach:2.36})
        if(arrived&&abs(n.y-target.y)<2.2){
          elapsedRival=elapsed
          if(gap(n,p)<18)say(row,'Here’s the return! You can keep pedalling.',2.44)
        }
      }else{
        motion.pause(n,dt,p)
        if(gap(n,p)<10)n.ring=.51+.49*sin(g.time*6)
      }
      return true
    }
    function post(){
      sign.update(g.time)
      parcel.position.set(p.x,p.y,p.z)
      parcel.rotation.set(p.pitch||0,-p.yaw,-(p.lean||0),'YXZ')
      // Existing books on a borrowed Quiet Ride rack already tell the story.
      parcel.visible=!g.loan?.owner?.startsWith?.('local-books-')
    }
    const spec=begin({
      id:'library-run',title,brief,tick,actor,post,
      init(){
        sign=returnSign(g,target,target.book);parcel=load(g,target.i)
        motion.reset(n)
        n.mode='bike';n.gesture=''
        g.navigate({id:'drop-'+target.book.place,x:target.x,z:target.z,name:target.name})
        const slip=g.nav
        if(slip){
          slip.racing=true
          returnTo=g.signs?.journey?.divert(slip,previous)||(()=>{if(g.nav===slip)g.nav=previous})
        }
        g.sound('bell',n.x,n.z,.57)
        say(q,'Meet me at '+target.name+'. Any way you like.')
      },
      controls(){controls(button('Bell','bell',signal),button('Retire','stop',()=>g.cancel()))},
      stop(){
        drop(sign?.root);drop(parcel)
        returnTo?.(true)
        track=null
      },
      target,get clock(){return elapsed},get rival(){return elapsedRival}
    })
    if(spec)track=spec
    return !!spec
  }
  function actions(q){
    if(q!==row)return
    const here=offer&&gap(p,offer)<33?offer:null
    const target=suggest()
    const item=here?.book||land.find(t=>t.book.place===carried())?.book||land[0]?.book
    const label=carried()===item.place?'Return book':carried()?'Swap book':'Borrow book'
    const line=carried()===item.place?'I can return your copy of '+item.name+'.':item.name+' by '+item.by+'. '+item.perk+' with it in your pack.'
    const books=action(label,line,()=>exchange(item),'book')
    if(p.mode!=='bike'||q.n.lent)return [books,guide(q,'archives','Library','I’m making deliveries. Meet me on a bike and we’ll race a book across campus.')]
    const relay=action('Book run','I’ve got a delivery for '+target.name+'. Bet you can beat me there.',()=>start(q,target),'bike')
    return here?[books,relay]:[relay,books]
  }
  let last=null
  function before(dt){
    if(ctx.current!==row){owed=0;last=null;offer=null;return}
    if(!ctx.is('aicha')||p.mode!=='bike'||row.n.mode!=='bike'||g.activity){last=null;return}
    if(last){
      const d=gap(p,last)
      if(d<.12+dt*22&&gap(p,row.n)<4.6)owed+=d
    }
    last={x:p.x,z:p.z}
    if(owed>=125&&!has('aicha','circuit')){
      remember('aicha','circuit')
      g.sound('bell',row.n.x,row.n.z,.72);row.n.ring=.91
      say(row,'A hundred and twenty-five metres side by side! That’s half a shelf.')
    }
  }
  return {before,actions,start,land,get active(){return track}}
}
