// The defender under the net is the person you watched warming up.
// A signature belongs to that person and follows them out of the match.
const clubs={
 hoops:['West Field courts','Backboard club','Amélie Gagnon','North Wright'],
 tennis:['North Court','Racquet club','Farah Fahim','Gill Doyle'],
 soccer:['West Field','Three Post','Luc Leblanc','Ro Chen'],
 football:['West Field','Flag football','Rae St-Pierre','Sam Pawluk','Lou Fraser','Jo Amankwah'],
 baseball:['West Field diamond','Island Series','Erin MacLeod','Jay Singh'],
 hockey:['The Barn','Floor hockey','Devin Lau','Hugo Arsenault']
}
const yearbook={
 hoops:['Our first game together.','The day we put up fifteen.'],
 tennis:['A rally at North Court.','Game, set, loon.'],
 soccer:['Took on a wall of geese.','Seven points against the geese.'],
 football:['First snap on West Field.','Put six on the board together.'],
 baseball:['Made the island team.','Brought two runs home.'],
 hockey:['Played the Barn together.','A win on the Barn floor.']
}
export function visitor(g,id,name,seed,home,role,place){
 const n={id:'varsity-'+id,name,role,seed,index:900+seed,visiting:true,
   x:home.x,y:home.y,z:home.z,mode:'foot',visible:false,grounded:true,
   interestUntil:-1,speaking:-1,slot:{landmark:{name:place}}}
 g.life?.visitors?.push(n)
 return n
}
export function register(g,f,club,home){
 const [place,role,...names]=clubs[f.id]
 f.peers=new Map(club.seeds.map((seed,i)=>{
   const n=visitor(g,f.id+'-'+seed,names[i],seed,home,role,place)
   return [seed,n]
 }))
}
export function signed(g,n,line,detail=''){
 if(!n||!g.life?.signed)return
 g.life.signed(n,line)
 if(detail)g.life.remember?.(n,'field',detail)
}
export function teammate(g,f,others,win){
 if(f.id==='football'){
    for(const n of f.peers?.values()||[]){
       const prior=g.profile.life?.encounters?.[n.id]
       if(!prior||!win&&prior.notes?.field?.[1]===yearbook.football[1])continue
       signed(g,n,'',yearbook.football[win?1:0])
    }
    return
 }
 const rival=others.find(q=>f.peers?.has(q.seed))
 const n=f.peers?.get(rival?.seed)
 if(!n)return
 // Keep the first inscription in the book. A later win adds a note.
 const prior=g.profile.life?.encounters?.[n.id]
 const memory=yearbook[f.id]
 if(!win&&prior?.notes?.field?.[1]===memory[1])return
 // Only take someone's signature after an actual conversation.
 if(prior)signed(g,n,'',memory[win?1:0])
}
// The pair has more to say to each other than to a stranger on the path.
const bench={
 football:[
   ['Three downs?','We’ve both got class at nine.'],
   ['A rouge is still a point.','It was a very good miss.'],
   ['Can you run a post?','Yeah. Move the post.']
 ],
 hoops:[
   ['How do I get in on this?','Ring. We’ll pass you one.'],
   ['That’s three off the glass.','Tell the window fund I’m sorry.'],
   ['Lunch after this one?','Two minutes ago, you said supper.']
 ],
 tennis:[
   ['Is that my good ball?','It was the loon’s for a bit.'],
   ['A bell means pass, yeah?','Even if it’s a bike bell!'],
   ['Your serve.','Physicists get more spin. It’s a fact.']
 ],
 soccer:[
   ['I thought we had subs.','They all flew south.'],
   ['You rang?','Yeah. Pass me one.'],
   ['Goose on the left?','Decoy. Excellent form though.']
 ],
 baseball:[
   ['Did that hit the canoe?','Right in the stern. Two bases.'],
   ['How do I call for one?','Ring the bell!'],
   ['There goes the wind again.','My notes just made third base.']
 ],
 hockey:[
   ['Ice time tonight?','Floor time. Bring your runners.'],
   ['Do assists count?','Ask the boards.'],
   ['Hear a bell, make a pass.','Just like the path, eh?']
 ]
}
export function sideline(g){
 let on=null,settle=0,due=0,last=-17,turn=0
 function quiet(){settle=0;on=null}
 function listen(s,near,dt){
   if(!g.life?.say||g.player.speed>3.34||near>14.2||g.activity||g.menu){
     quiet();return
   }
   const now=g.time
   if(on&&on!==s)quiet()
   if(!on){
     if(now<last+36)return
     settle+=dt
     if(settle<2.69||g.life.bubbles?.length||g.speech?.length)return
     const pair=bench[s.id]
     const n=s.f.peers.get(s.a.seed),m=s.f.peers.get(s.c.seed)
     if(!n?.visible||!m?.visible)return
     if(Math.max(Math.hypot(n.x-g.player.x,n.z-g.player.z),Math.hypot(m.x-g.player.x,m.z-g.player.z))>16.3)return
     const [ask,answer]=pair[((turn++)+Math.floor(g.day||1)-1)%pair.length]
     if(g.life.say(n,ask,2.012,false)){
       on=s;last=now;due=now+1.756;s.answer=answer
     }
     settle=0
   }else if(now>=due){
     const m=s.f.peers.get(s.c.seed)
     if(m?.visible)g.life.say(m,s.answer,2.304,false)
     quiet()
   }
 }
 return {listen,quiet}
}
