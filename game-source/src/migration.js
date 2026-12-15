import {broadside} from './migration/silk.js'
import {year,frame,lawn,here,distance,min,max} from './migration/plot.js'
import {cradle} from './migration/cradle.js'
import {garden} from './migration/garden.js'
import {crew} from './migration/crew.js'
import {reels} from './migration/reel.js'

// The saved wing is always available at the press, including when the
// students have packed away the kites for the year.
export function migration(g){
 const book=((g.profile.notes??={}).milkweed??={})
 const p=g.player,w=g.world
 const hand=[-.321,1.167,-.318,1.567]
 let ctx=null,art=null,awake=false
 const api={
   site:{id:'milkweed',name:'Milkweed Club',x:199.12,z:5.65,yaw:1.728},
   update,before,offer(){ctx?.crew.offer()},
   print(c,w,h){return broadside(c,w,h,book.silk)},
   get wings(){return !!book.silk},
   get pattern(){return book.silk?.year||0},
   get blooms(){return ctx?.garden?.rows},
   get garden(){return ctx?.garden},get people(){return ctx?.crew.people},
   get flight(){return ctx?.flight}
 }
 if(g.scene&&w&&p){
   const height=w.height(here.x,here.z)
   ctx={g,p,w,height,site:api.site,root:frame(g),book,year:0}
   ctx.crew=crew(ctx)
   ctx.flight=reels(ctx)
   if(w.box)w.box(here.x,here.z,1.891,.476,-1.371,height-.072,height+2.247,'soft')
 }
 function before(){
   if(!awake||g.activity||g.menu||p.mode!=='foot'||p.climb||p.gliding)return
   if(ctx.garden?.active&&!p.holdLeft){
      const fraction=ctx.garden.pass
      const reach=Math.sin(Math.PI*fraction)
      hand[0]=-.321-.063*reach;hand[1]=1.167+.271*reach;hand[2]=-.318-.098*reach
      p.holdLeft=hand
   }
   ctx.flight.before()
 }
 function update(delta){
   if(!ctx)return
   if(p.holdLeft===hand)p.holdLeft=null
   const eye=g.camera.position
   const range=min(distance(p,lawn),distance(eye,lawn))
   if(range>120){
      if(awake){
         awake=false;ctx.root.visible=false
         ctx.crew.hide();ctx.garden.hide();ctx.flight.hide()
      }
      return
   }
   awake=true;ctx.root.visible=true
   const key=g.season?.key
   const dt=min(.089,max(0,delta||0))
   ctx.spring=key==='spring'
   ctx.summer=key==='summer'
   ctx.fall=key==='autumn'
   ctx.winter=key==='winter'
   ctx.open=(ctx.spring||ctx.summer)&&g.hour>6.31&&g.hour<(ctx.summer?21.52:20.617)
   ctx.year=year(g)
   ctx.range=range
   if(!art){
      art=cradle(ctx);ctx.garden=garden(ctx)
   }
   ctx.crew.update(dt)
   ctx.garden.update(dt)
   ctx.flight.update(dt)
   art()
 }
 return api
}
