// A quiet line of type under the map: the name of the part of campus
// you've just walked into, or the place you set out for. Up for a few
// seconds, then gone. No counter and no list of places still to find.
export function placeCue(g){
 const hud=globalThis.document?.getElementById('hud')
 if(!hud)return {update(){},arrive(){}}
 const el=document.createElement('div')
 el.id='placeCue';el.setAttribute('aria-live','polite')
 hud.appendChild(el)
 let shown=null,cand=null,since=0,until=-1,check=0,placed=0
 function show(text){
   if(!text)return
   el.textContent=text
   el.classList.add('on')
   until=g.time+4
 }
 function place(){
   const mini=document.getElementById('mini')
   if(!mini?.offsetParent)return
   el.style.left=mini.offsetLeft+'px'
   el.style.top=(mini.offsetTop+mini.offsetHeight+8)+'px'
 }
 function update(){
   const p=g.player,w=g.world
   if(until>0&&g.time>until){el.classList.remove('on');until=-1}
   if(g.time<check)return
   check=g.time+.25
   if(g.time>placed){placed=g.time+1;place()}
   if(g.cinema||g.activity?.exclusive||g.loonlight?.riding||g.orbit?.riding)return
   const room=w.indoor?.(p.x,p.z)
   const name=room?.name||w.district?.(p.x,p.z)||null
   if(name!==cand){cand=name;since=g.time;return}
   // Edges of an area are fuzzy on foot. Wait until you're properly in.
   if(name&&name!==shown&&g.time-since>(room?.35:1.3)){
     const first=shown===null
     shown=name
     if(!first||g.time>3)show(name)
   }
 }
 return {update,arrive(name){shown=cand;show(name)}}
}
