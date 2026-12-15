import {introductions,greetings} from './common-room.js'
import {lanes,placeOn,sin,cos,PI,min,max,hypot} from './walks.js'

// Keep the name, look and acquaintances of a resident stable when an
// unrelated district gets its own path or a new bench is installed.
const given='Rory Alejandra Bea Claude Idris Zofia Aya Adèle Jesse Linden Priya Marius Basil Nova Clarence Safiya Emmett Tessa Leila Marcel Theo Asha Gillian Russ Meng Soo-jin Mina Sierra Morgan Drew Iain Cassia Ginette Harriet Dara Win Bryn Ari Rohan Hadi Bell Tao Mishka Robyn Fran Guy Margo Finley Louis Sam Céline Sanjay Poppy Bruno Kelsey Nell Jay Zoë Jules Rachid Camille Kit Amal Bianca Tobi Oona Dominique Jamie Lina Ayoola Maika Louisette Talia Hugo Kai Mara Winnie Rowan Dennis Shirley Tenzin Marie Noa Sasha Max Harjit Inès Al Gita Summer Anwar Jun Samira Nik Hélène Cooper Nia Matt River Margot Felix Roslyn Noémie Ian June Madeleine Sophie Zak Tim Yara Bea Kirsten Connor Cordelia Jules Yumi Jasper Sal Jayden Esi Harry Viv Lola Tiffany Kofi Lee Kat Pete Aidan Scott April Anjali Rachel Jonah Katia Chase Remi Rae Hal Bea Finn Mélanie Hazel Neve Les Chelsea Keisha Nico Henri Ahmed Malia Sachi Joy Zach Luc Isaac Taj Ariane Liam Rosa Griffin Rory Izzy Marlowe Darryl Charlie Hazel Rhea Kim André Mei Tegan Dawit Bo Terry Quinn Jake Ezra Meg Emery Glen Kiran Kit Shreya'.split(' ')
const family='Lee Scott Smith Patel Campbell Leblanc Singh Garcia Chen Brown Wong Chen Thomas Grey Girard Tang Wu Jones Lopez Evans Kaur Fraser Hassan McKay Duval West Greene Young Murray Ford Taylor Chen Parker Ko Caron Flores Dubois Park Burns Choi Anderson Conte Dubé Lund Lee Hill Cho White Patel Nasser Boyle Wong Fraser Bell Roy Roy Kim Dorval Miller Hall Mohammed Ellis Moore Li Ghosh Zhang James Gagnon Ng Boucher Ali Bailey McLeod Chan Walker Roy Ahmed Chandra Wilson Bergeron Clark Cardinal Gill MacDonald Fong Brown Cheng Cohen Okafor Knight Lavigne Sato Zhao Hsu Liu Davis Fitzpatrick Martin Elder Johnston Brooks Porter Ali Harvey Anderson Adams Cooper Tran Suzuki Bouchard Roux Ma Beaulieu Masson Kennedy Wei White Roy Reid Wilson Hart'.split(' ')
const pursuits=['Chemistry','Architecture','Freshwater ecology','Creative writing','Field biology','Philosophy','Fine arts','Music','Drama','Physics','Life sciences','Marine engineering','Sports medicine','Anthropology','History','Library science','Film','Geography','Botany','Applied maths','Kinesiology','Economics','Art history','Physics','Structural engineering']
const jobs={hall:'Porter',library:'Librarian',dorm:'Floor rep',arts:'Stage hand',boathouse:'Paddler',shop:'Clerk',cafe:'Barista',greenhouse:'Gardener',science:'Researcher',bakery:'Baker',sports:'Coach',pub:'Server',barn:'Volunteer',bike:'Mechanic'}
const props={play:'Guitarist',fish:'Angler',carry:'Courier',photo:'Photographer',read:'Reader',cheer:'Supporter',garden:'Gardener'}
const casts={gig:'Amir Hill',keeper:'Louis Lane',high:'Dr. Angie Bay',clover:'Nell Desai',catch:'Pete Nguyen',bellboard:'Ezra Bruce',lido:'Jo Choudhury',garden:'Oli Watson',gardenRack:'Anya Gagnon',sprint:'Chip Ryan',liner:'Sailor Lee',chalk:'Alex Firth',boats:'Hadley Lam'}
function hash(s){
  let h=23
  for(let i=0;i<s.length;i++)h=Math.imul(37,h)^s.charCodeAt(i)
  return h>>>0
}
// A retired post can leave an illustration in a returning player's album.
export const originalIndex=(id,fallback)=>id.startsWith('local-')?hash(id.slice(6)):fallback
export function base(g,key,mode){
  const token=hash(key),rand=g.rng(token),phase=rand()*PI*2
  return {id:'local-'+key,seed:token%48,index:token,rand,mode,role:'',
    name:given[token%given.length]+' '+family[(Math.imul(token^(token>>>13),0x7feb352d)>>>0)%family.length],
    x:0,y:0,z:0,vx:0,vz:0,pitch:0,yaw:0,lean:0,lookYaw:0,speed:0,steer:0,stride:phase,
    pedal:phase,wheel:phase,ring:0,phase,gesture:'',pose:'',gestureUntil:-1,response:'',responseAt:-1,
    canBorrow:mode==='bike',action:null,inviting:null,chatUntil:-1,interestUntil:-1,freeze:-1,
    passUntil:-1,warned:-25,passGoal:0,sweep:0,sweepRate:0,aside:null,asideAfter:-1,saluteAt:-10,asides:0,voicing:null,
    jumpAside:-1,stepDir:0,yieldTo:-1,lastWave:-15,lastRing:-15,bump:-33,distance:Infinity,now:0,
    visible:false,period:'',rank:0,active:false,fresh:true,
    // Keep walkers, staff and loan bikes in one stable record layout.
    // They change roles at runtime without rebuilding this record.
    homeYaw:undefined,slot:null,room:null,building:null,onBoard:false,show:null,
    edge:null,cursor:0,dir:0,lane:0,lateral:0,line:0,sidestep:0,avoid:0,stuck:0,
    stopFor:0,dwell:'',stroll:0,nextRest:0,grad:0,goalX:0,goalZ:0,homeRoad:'',
    patchX:0,patchZ:0,patchY:0,patchUntil:0,patchNext:0,patchMode:'',
    homeX:0,homeZ:0,shadeX:1e6,shadeZ:1e6,shadeU:0,shadeV:0,walkAt:0,lag:0,poseLag:0,lookPitch:0,run:undefined,umbrella:0,speaking:-1,
    intro:'',hint:null,outing:null,errand:null,gift:null,friendID:null,actor:null,
    engageUntil:-1,friend:null,pointUntil:-1,suggest:null,lastOffer:-6,nextLine:-1,
    gossip:null,pauseMusic:-10,pealUntil:-1,tower:null,musicUntil:-1,musicPoint:null,musicFirst:-1,
    lent:false,beforeLoan:null,loanedAt:-1,turnBack:-1,carryAs:undefined,nextErrand:-1,
    streetlight:0,night:0,lanternLight:false,bookPage:undefined,jive:false,club:false,
    start:0,section:0,s:0,limit:0,targetLane:0,answer:-1,highFive:null,stitch:null}
}
function jobFor(n,b){
  const job=n.slot?.role
  if(job)return job[0].toUpperCase()+job.slice(1)
  if(n.slot?.home&&b)return jobs[b.kind]||'Staff'
  return props[n.pose]||pursuits[n.index%pursuits.length]
}
function duty(g,slot,id,locals){
  const w=g.world
  if(!Number.isFinite(slot.x+slot.z)||slot.pose===false)return null
  const y=slot.y??w.height(slot.x,slot.z)
  if(y<-.03)return null
  if(!slot.seat&&!w.clear(slot.x,slot.z,.265,y))return null
  if(hypot(slot.x-1,slot.z-18.5)<2.02||hypot(slot.x-1.8,slot.z-21)<2.05)return null
  if(locals.some(n=>hypot(n.x-slot.x,n.z-slot.z)<.81&&abs(n.y-y)<1.6))return null
  const n=base(g,id,slot.seat?'seat':'foot')
  Object.assign(n,{x:slot.x,y,z:slot.z,yaw:slot.yaw||0,homeYaw:slot.yaw||0,slot,pose:slot.pose||'talk',gesture:slot.pose||'talk'})
  if(slot.name)n.name=slot.name
  if(Number.isInteger(slot.seed))n.seed=slot.seed
  if(id==='host-bellboard')n.seed=43
  if(slot.onBoard)n.onBoard=true
  n.building=w.buildings.find(b=>b.id===slot.home)||null
  n.role=jobFor(n,n.building)
  n.room=w.indoor(n.x,n.z)
  locals.push(n)
  return n
}
const {atan2,abs}=Math
export function neighbourhood(g){
  const w=g.world,locals=[],programmes=[],keys=new Set()
  const fixedSlots=w.lifeSlots||(w.lifeSlots=[])
  let last=0
  function refresh(){
    for(;last<fixedSlots.length;last++){
      const s=fixedSlots[last]
      const key=s.id||'slot-'+Math.round(s.x*100)+'-'+Math.round(s.z*100)
      if(keys.has(key))continue
      keys.add(key)
      duty(g,s,key,locals)
    }
  }
  refresh()
  // Encounters are anchored beside real facilities. A crescent of listeners,
  // with the front open for the player, helps a performance read at speed.
  function welcome(id,role,pose,dx,dz,yaw,group=0){
    const spot=w.spots.find(s=>s.id===id)
    if(!spot)return
    const x=spot.x+dx,z=spot.z+dz
    const host=duty(g,{name:casts[id],role,yaw,pose,x,z,landmark:spot},'host-'+id,locals)
    if(!host||!group)return
    const people=[]
    const show={id,host,people,playing:pose==='play',start:0,last:-10,reply:0,applause:-4}
    host.show=show
    for(let j=0;j<group;j++){
      const a=yaw-.85+j*1.72/max(1,group-1)
      const d=2.38+.37*(j%2)
      const x=host.x+d*sin(a),z=host.z-d*cos(a)
      const head=atan2(host.x-x,z-host.z)
      const pose=['talk','phone','sip','think'][j%4]
      const n=duty(g,{pose,x,z,yaw:head},'crowd-'+id+'-'+j,locals)
      if(n){people.push(n);n.show=show}
    }
    programmes.push(show)
  }
  // Tuesday has a regular at the bakery window. Leave the entrance clear.
  const gate=w.paths.find(r=>r.entry==='butter')
  if(gate){
    const [[a,b],[u,v]]=gate.points
    const az=atan2(u-a,b-v)
    for(const [r,k] of [[2.38,-2.4],[3,-2.8],[1.7,-2.9],[3.07,-1.5],[4.3,-2.8],[3.2,2.91]]){
      const x=a+sin(az)*r+cos(az)*k,z=b-cos(az)*r+sin(az)*k
      if(w.indoor(x,z))continue
      if(duty(g,{x,z,yaw:az+1.05,role:'Cake decorator',name:'Maddie Roy',seed:21,pose:'sip',
        dialogue:'I’m waiting for that little dog to tell me it’s break time.'},'maddie',locals))break
    }
  }
  welcome('eastern','Ropes instructor','cheer',1.46,-2.94,-2.59)
  welcome('clover','Campus radio','play',-1.51,-.15,1.43,3)
  welcome('chalk','Mural club','photo',-1,2.9,.25,1)
  welcome('bellboard','Editor','phone',.92,.94,-.73)
  welcome('catch','Angler','fish',.88,-1.36,2.9)
  welcome('boats','Canoe club','hands',1.17,.51,-2.41)
  welcome('liner','Ferry crew','carry',-1.09,-.82,.43)
  welcome('lido','Cold plunge coach','cheer',1.55,-1.09,-2.48)
  welcome('gardenRack','Garden club','garden',-.68,-1.98,.06)
  welcome('sprint','Cycling club','phone',-3.69,2.1,1.05)
  welcome('bee','Pumpkin judge','garden',1.89,-1.49,2.87)
  welcome('garden','Allotment keeper','garden',-2,1,1.07)
  welcome('stone','Skipping club','photo',-2.7,1.4,1.44)
  welcome('foul','Trainer','cheer',4.2,1.32,-1.1,1)
  welcome('serve','Umpire','hands',5.19,1.56,-1.3)
  welcome('net','Keeper','cheer',-2.81,-6.29,2.28,1)
  welcome('home','Scout','think',1.4,6.78,.25)
  welcome('apple','Cider maker','carry',3.1,-1,-1.7,1)
  welcome('beach','Lake swimmer','read',4.56,1,2.74)
  welcome('timer','Hill club','wave',2.19,-2.71,2.77)
  welcome('ropeWay','Mountaineer','photo',2.1,-1.26,-1.45)
  welcome('owlWatch','Acoustician','think',1.77,-1.83,.24)
  welcome('gig','Songwriter','play',-2.42,1.78,1.68,4)
  welcome('bowl','Kite maker','photo',-5,-4.4,2.55)
  welcome('eastFloat','Angler','fish',-.75,-1.1,2.1)
  welcome('keeper','Retired keeper','sip',1.94,.41,-.3)
  welcome('sunset','Watercolourist','think',.93,1.61,-1.11)
  welcome('islet','Poet','read',1.8,1.72,-1.84)
  welcome('high','Retired dean','photo',1.82,-1.25,2.32)
  welcome('appleSeat','Orchard volunteer','sip',-1.87,-.58,2.96)
  welcome('breakwater','Archivist','read',-1.65,-.6,2.04)
  // The regulars by the listening windows have a standing invitation to
  // dance, even if they happen to be out of shot when the needle drops.
  const radio=[
    ['Babs Tovey',32.31,36.71,1.59,'sip','Record collector','I can mix a tune out of three handclaps and a squeaky door.'],
    ['Mars Lane',33.73,36.58,-1.54,'listen','Music history','Drop your new record on Nell’s player. We’ll get the floor started.'],
    ['Edie Gagné',54.59,36.71,-1.17,'listen','Radio engineer','The sleeve in the window? Put it on. We’re here to test the bass.'],
    ['Lin Pearson',56.35,36.78,-1.43,'phone','Campus radio','My folks tune in from Thunder Bay every morning. So I mind my language.'],
    ['Mira Clarke',7.89,82.26,2.93,'offer','Baker','An icing design on an album cover? Show me how it sounds!'],
    ['Arman Dube',7.62,81.1,2.92,'sip','Bakery regular','I’m outside for quality control. Two tarts have passed so far.'],
    ['Dot Reyes',130.31,51,.88,'photo','Art historian','I came for paintings. Stayed for the dance floor.'],
    ['Bert Pye',-3.56,79.64,-.37,'read','Side B clerk','I can hear Radio Loon from the record shop. We play along on the counter.']
  ]
  for(const [i,[name,x,z,yaw,pose,role,dialogue]] of radio.entries()){
    const n=duty(g,{name,x,z,yaw,pose,role,dialogue},'radio-dance-'+i,locals)
    if(n)n.jive=true
  }
  // A path is also a population strip. Walkers favour the wider parts of
  // the quad. Riders concentrate on hard paths and the downhill loops.
  const roads=lanes(g)
  for(const path of roads)for(let i=0;i<path.slots;i++){
    const id='walk-'+path.name+'-'+i
    const r=hash(id)
    const rider=path.w>=3.1&&(path.surface==='asphalt'?i%3===0:
      path.name==='ribbonSouth'?i===2:r%7===1)
    const n=base(g,id,rider?'bike':'foot')
    n.role=rider?(r%3?'Cycling club':'Bike courier'):pursuits[r%pursuits.length]
    if(!placeOn(n,path,i,g))continue
    n.homeRoad=path.name
    n.gesture=rider?'':(/Botany|Library science|History|Creative writing/.test(n.role)&&r%2?'carry':
      r%11===0?'sip':r%8===2?'carry':r%7===1?'phone':'')
    n.pose=n.gesture
    locals.push(n)
  }
  introductions(locals)
  greetings(locals,w)
  return {locals,programmes,refresh}
}
