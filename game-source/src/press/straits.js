// Sailing directions, engraved using the same wharves, shoals, clifftops,
// and running vessels as the game. On the water each moving boat is drawn
// where the player left it as they opened the sheet.
const {min,max,round,abs,PI,sin,cos,hypot}=Math
const deep='#164957',sea='#57969e',paper='#fff0ce',reed='#cb965d',hull='#894632',gilt='#ffd37d',bone='#e6e2cc'
function path(c,ink,size,...a){
 c.beginPath()
 for(const p of a)c.lineTo(...p)
 if(size){c.strokeStyle=ink;c.lineWidth=size;c.stroke()}
 else{c.closePath();c.fillStyle=ink;c.fill()}
}
function disk(c,x,y,r,ink){
 c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
const cuts=new WeakMap()
function engrave(w){
 // Convex edges mark the scrub-side rim. The hachures point down into
 // the valley. Leave notches where there's a walkable ramp.
 const plates=[]
 for(const f of w.shield.faces){
   let last
   const face=[]
   for(let j=0;j<=f.A;j++){
     const u=f.A-j*2,r=f.edge(u)
     if(r.exposure<2.44||r.slope<.48){last=null;continue}
     const L=f.toWorld(u,r.v),q=f.toWorld(u,r.v-min(5.4,r.exposure*.28))
     const top=[L.x,L.z],bottom=[q.x,q.z]
     if(last)face.push([top,last.top,last.bottom,bottom])
     last={top,bottom}
   }
   plates.push({x:f.x,z:f.z,face})
 }
 return plates
}
function rock(c,w,x,z,r){
 if(!w.shield?.faces)return
 let stamp=cuts.get(w)
 if(!stamp)cuts.set(w,stamp=engrave(w))
 for(const s of stamp)if(abs(x-s.x)<r+68&&abs(z-s.z)<r+68){
   let i=0
   for(const [a,b,c0,d] of s.face){
     path(c,i%4===2?'#8c736faa':'#80686388',0,a,b,c0,d)
     path(c,'#624535',.41,a,b,c0)
     path(c,bone,.187,a,d)
     i++
   }
 }
 const bridge=w.shield?.bridge
 if(!bridge||abs(x-bridge.a.x)>r+28||abs(z-bridge.a.z)>r+28)return
 const {a,b,az,ax,length}=bridge
 const n=round(length/.78)
 path(c,deep,2.11,[a.x,a.z],[b.x,b.z])
 for(let i=0;i<=n;i++){
   const u=a.x+(b.x-a.x)*i/n,v=a.z+(b.z-a.z)*i/n
   path(c,i%3?reed:gilt,.602,[u-az,v+ax],[u+az,v-ax])
 }
}
function buoy(c,s){
 c.save();c.translate(s.x,s.z)
 const r=s.r
 for(let i=0;i<4;i++){
   const col=['#90c6be','#97d0cd','#87706b','#c9a17d'][i]
   c.fillStyle=col;c.beginPath()
   const size=[1.66,1.42,1,.78][i]
   for(let j=0;j<9;j++){
     const k=2*PI*j/9,t=size*(1+.19*sin(23*s.x+j))
     c.lineTo(t*r*cos(k)+(i>2?-.31:0),t*r*sin(k)+(i>2?-.37:0))
   }
   c.closePath();c.fill();c.strokeStyle=i<2?'#c2e5d3':deep
   c.lineWidth=.24;c.stroke()
 }
 path(c,'#e6ebc8',.42,[-r*.74,0],[-r*.23,-r*.57],[r*.44,-r*.51])
 c.restore()
}
function wharf(c,a,k){
 c.save()
 c.translate(a.x,a.z)
 c.rotate(a.w>a.d?PI*.5+(a.rot||0):-(a.rot||0))
 const w=min(a.w,a.d)*.5,d=max(a.w,a.d)*.5
 c.fillStyle='#b18154'
 c.fillRect(-w,-d,w*2,d*2)
 const n=round(d*2/(k>4?1:2))
 for(let i=0;i<n;i++){
    const z=(i*2/n-1)*d
    c.fillStyle=i%7===0?'#e6b77b':i%5===0?'#b4834c':'#d49f66'
    c.fillRect(-w+.1,z,w*2-.2,d*2/n-.14)
 }
 for(const side of [-1,1]){
   const x=side*(w-.22)
   path(c,'#634530',.22,[x,-d],[x,d])
   for(let j=d-.47;j>-d;j-=4.78)disk(c,x,j,.3,deep)
 }
 c.restore()
}
function ship(c,b,k,ferry,canoe){
 if(!b||!Number.isFinite(b.yaw+b.x+b.z))return
 const a=b.yaw
 const l=ferry?7.44:canoe?2.71:5.32
 c.save()
 c.translate(b.x,b.z)
 // Hull shadows lie south-east, independently of the course.
 c.translate(.736,.747)
 c.rotate(a)
 const w=ferry?2.7:canoe?.724:1.78
 const wake=b.speed>1.16?max(1,min(2.4,b.speed*.5)):1
 if(wake>1)for(const v of [-1,1]){
    path(c,'#ddf0d879',.71,[0,-l],[v*w,l*.38],[v*w*2,l*wake])
    path(c,'#c1e5cd',.4,[0,-l],[v*w*1.17,l*.23],[v*w*2.4,l*(wake+.37)])
 }
 const points=[[0,-l],[w,-l*.43],[w,l*.71],[0,l],[-w,l*.71],[-w,-l*.43],[0,-l]]
 path(c,'#2c696ead',0,...points)
 c.rotate(-a);c.translate(-.736,-.747);c.rotate(a)
 path(c,canoe?'#d96d45':paper,0,...points)
 path(c,deep,.34,...points)
 if(ferry){
   c.fillStyle=hull;c.fillRect(-w*.91,-l*.38,w*1.82,l*.95)
   c.fillStyle=paper;c.fillRect(-w*.83,-l*.31,w*1.66,l*.78)
   c.fillStyle=sea
   for(let z=-1;z<=3;z++)c.fillRect(-2,z,4,.52)
   disk(c,.1,2.22,1,hull)
   disk(c,0,2,.67,deep)
 }else{
   c.fillStyle=canoe?paper:'#cc9349'
   c.fillRect(-w*.7,-l*.38,1.4*w,l*.86)
   for(const z of [-l*.32,l*.27]){
     c.fillStyle=hull
     c.fillRect(-w*.92,z,w*1.84,.4)
   }
 }
 c.restore()
 if(!canoe&&!ferry){
    const sheet=b.i%2?gilt:paper
    path(c,sheet,0,[b.x-2,b.z-9],[b.x+5.3,b.z-3.6],[b.x,b.z-1.2])
    path(c,'#a53e34',0,[b.x-1.89,b.z-8.59],[b.x+1.23,b.z-6.36],[b.x-1.21,b.z-5.72])
    path(c,deep,.411,[b.x,b.z],[b.x-2,b.z-9])
 }
}
export function banks(c,w,x,z,r,k=1){
 c.save();c.lineCap=c.lineJoin='round'
 if(k>.95)rock(c,w,x,z,r)
 for(const b of w.skerries||[])if(abs(x-b.x)<r+30&&abs(z-b.z)<r+30)buoy(c,b)
 for(const a of w.decks)if(abs(x-a.x)<r+50&&abs(z-a.z)<r+50)wharf(c,a,k)
 c.restore()
}
export function crossing(c,g,x,z,span,k){
 const a=g.lake
 if(!a)return
 c.save()
 c.lineJoin=c.lineCap='round'
 if(k>1.34)for(const o of a.boats?.boats||[]){
    if(abs(x-o.x)<span&&abs(z-o.z)<span)ship(c,o,k,false,true)
 }
 const f=a.ferry
 if(f&&abs(x-f.x)<span+8&&abs(z-f.z)<span+8)ship(c,f,k,true,false)
 for(const b of a.sails?.boats||[]){
    if(abs(x-b.x)<span+8&&abs(z-b.z)<span+8)ship(c,b,k,false,false)
 }
 c.restore()
}
