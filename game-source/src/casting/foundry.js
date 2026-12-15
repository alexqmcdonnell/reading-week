// The students at the Steam Plant all know this alloy. The little brass
// thumb bells, on the other hand, are invariably somebody else's doing.
import * as T from '../vendor/three.module.js'
import {Sculpt,hash} from '../actors/sculpt.js'
import {clamp,mix,smooth} from '../shore.js'
import {arms,linen,tan,forest} from '../college/arms.js'
export {T,Sculpt,clamp,mix,smooth}
export const {PI,sin,cos,max,min,abs,hypot,atan2}=Math,tau=2*PI
export const coal=0x163237,pine=0x24554d,salt=0x557e6d,foam=0x92bfa4,
 rust=0x8c4b29,brown=0x563321,ochre=0xb47938,gilt=0xe7a94a,glow=0xffdf83,ivory=0xffedc6,
 granite=0x575963,shade=0x3d3e41,sandstone=0x9c8270
export const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const angle=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export const wrap=a=>atan2(sin(a),cos(a))
export const turn=(current,to,fraction)=>current+wrap(to-current)*clamp(fraction)
export function group(parent,x=0,y=0,z=0,rotation=0){
 const q=new T.Group()
 q.position.set(x,y,z);q.rotation.y=rotation
 parent.add(q)
 return q
}
export const earth=(w,x,z)=>({x,y:w.height(x,z),z})
let soft
function shadePool(){
 if(soft)return soft
 const paper=document.createElement('canvas')
 paper.width=paper.height=72
 const c=paper.getContext('2d'),halo=c.createRadialGradient(36,36,0,36,36,36)
 halo.addColorStop(0,'#fff')
 halo.addColorStop(.48,'#ffffffcf')
 halo.addColorStop(1,'#ffffff00')
 c.fillStyle=halo
 c.fillRect(0,0,72,72)
 return soft=new T.CanvasTexture(paper)
}
export function mould(g,name){
 const root=group(g.scene)
 root.name='Bellwether Foundry · '+name
 root.updateMatrixWorld=function(force){
   if(this.visible)T.Group.prototype.updateMatrixWorld.call(this,force)
 }
 const warmth={value:0}
 const bronze=new T.MeshStandardMaterial({vertexColors:true,roughness:.407,metalness:.252,side:T.DoubleSide,emissive:0xb87518})
 bronze.onBeforeCompile=shader=>{
   shader.uniforms.castLight=warmth
   shader.vertexShader='varying vec3 castPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     castPoint=position;
   `)
   shader.fragmentShader='uniform float castLight;\nvarying vec3 castPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     // A pale powder-blue bloom under each rain track. Warm polished
     // edges and cooler reflected sky roll over the surface as we move.
     vec3 peen=castPoint*vec3(37.,21.,37.);
     float blot=dot(sin(peen+cos(2.64*peen.zyx)),vec3(.31,.23,.24))+.32;
     float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
     float copper=smoothstep(-.08,.08,diffuseColor.g-diffuseColor.r);
     float mineral=smoothstep(.74,.97,blot)*copper;
     outgoingLight+=vec3(.028,.079,.063)*mineral;
     float bounce=clamp(.827-.366*normal.y+.318*normal.z-.262*normal.x,.27,1.29);
     outgoingLight+=castLight*bounce*diffuseColor.rgb*vec3(1.24,.896,.519);
     outgoingLight*=.932+.143*blot;
     vec3 reflected=mix(vec3(.279,.131,.048),vec3(.38,.434,.391),normal.y*.36+.38);
     outgoingLight+=reflected*(.694+blot*.127)*edge;
     #include <opaque_fragment>
   `)
 }
 bronze.customProgramCacheKey=()=> 'bellwether-lost-wax'
 const base=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const lights=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const flat=new T.MeshBasicMaterial({color:0x172929,map:shadePool(),transparent:true,depthWrite:false,opacity:.43,polygonOffset:true,polygonOffsetFactor:-1})
 function mesh(parent,a,kind=bronze){
   const geo=a.finish()
   const attrs=geo.attributes
   const c=attrs.color.array,v=attrs.position.array,n=attrs.normal.array
   // Hammered metal. Vertical streaks gather in the dark of folds and
   // a polished upper edge catches more of the warm alloy underneath.
   if(kind!==lights)for(let i=0;i<v.length;i+=3){
     const x=v[i],y=v[i+1],z=v[i+2]
     const patina=.5+.5*sin(x*27+z*19+sin(y*39)*.68)
     const k=hash(i)>>>24
     const light=.893+k*.00061+patina*.109+(n[i+1]/32767)*.074
     for(let j=0;j<3;j++)c[i+j]=min(65535,c[i+j]*light|0)
   }
   geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.deleteAttribute('uv')
   const m=new T.Mesh(geo,kind)
   m.receiveShadow=!kind.isMeshBasicMaterial
   m.castShadow=(kind===bronze||kind===base)&&geo.index.count>(g.quality===0?1842:761)
   parent.add(m)
   return m
 }
 function shadow(parent,x,y,z,w,d,rotation=0){
   const q=new T.Mesh(new T.CircleGeometry(1,18),flat)
   q.rotation.set(-PI*.5,rotation,0,'YXZ')
   q.position.set(x,y,z)
   q.scale.set(1.21*w,1.18*d,1)
   parent.add(q)
   return q
 }
 function sheen(value){
   const dusk=1-clamp(g.light)
   warmth.value=.034+.296*dusk+(.312+.341*dusk)*value
   bronze.emissiveIntensity=.018+value*.041+dusk*.016
 }
 sheen(0)
 return {mesh,root,base,bronze,lights,shadow,sheen,get evening(){return 1-clamp(g.light)}}
}
// Burnished plate. There is very little text. A polished bell on the
// casting and the marked bell on your bike do the rest of the work.
export function plaque(parent,x,y,z,width,line,year,skill){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=206
 const c=canvas.getContext('2d')
 const rim=(ink,pad)=>{c.fillStyle=ink;c.fillRect(pad,pad,640-2*pad,206-2*pad)}
 rim('#773815',0);rim(tan,6);rim(forest,11);rim(tan,19);rim('#163c36',22)
 for(const u of [36,604])for(const v of [36,170]){
   c.fillStyle=tan;c.beginPath();c.arc(u,v,6,0,tau);c.fill()
 }
 c.fillStyle=tan;c.textAlign='center';c.font='40px Graduate'
 c.fillText(year,388,79,403)
 c.fillStyle=linen;c.font='56px Alfa';c.fillText(line,388,146,408)
 arms(c,115,104,131,skill)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const plate=new T.Mesh(new T.PlaneGeometry(width,width*.322),new T.MeshBasicMaterial({map}))
 plate.position.set(x,y,z)
 parent.add(plate)
 return plate
}
export function touchBell(shop,parent,x,y,z){
 const pivot=group(parent,x,y,z)
 const a=new Sculpt()
 a.section(0,0,0,gilt,[
   [-.219,0],[-.219,.129],[-.211,.143],[-.193,.138],
   [-.173,.117],[-.135,.095],[-.083,.089],[-.044,.063],[-.027,.03],[-.021,.001]
 ],16)
 a.rod([0,-.192,0],[0,-.182,0],.139,glow,16,.128)
 a.oval(0,-.226,0,.043,.047,.044,ochre)
 a.oval(0,-.014,0,.027,.042,.028,glow)
 a.oval(-.03,-.091,.079,.008,.025,.009,ivory,8)
 shop.mesh(pivot,a)
 return pivot
}
export function motion(q,t){
 return t<0||t>1.562?0:sin(t*16.45)*smooth(1.562,.047,t)*q
}
export function witnessed(g,place,text){
 if(g.speech?.length||g.life?.bubbles?.length)return
 let closest=7.5,who
 for(const n of g.life?.nearby||[]){
   if(!n.visible||n.mode!=='foot'||n.room||n.speaking>g.time||n.gesture||n.action)continue
   const d=gap(place,n)
   if(d<closest&&abs(n.y-place.y)<1.68){closest=d;who=n}
 }
 if(who)g.life.say(who,text,2.63)
}
export function gratitude(g,home,key,skill,title,first,again){
 const pr=g.profile
 const record='casting.'+key
 const old=!!pr.stamps[record],visit=old&&pr.notes[record]!==g.day
 if(!old||visit){
   pr.notes[record]=g.day
   g.award(skill,old?9:54,0,title,old?undefined:record)
 }
 witnessed(g,home,old?again:first)
 g.life?.react('score',home.x,home.z)
}
export function wake(g,q,site,height,reach=6.7){
 let near=false,cool=-60,peal=-20,show=-20
 return {
  get since(){return g.time-peal},
  call(){
   peal=g.time
   g.sound('ring',site.x,site.z,.68)
   g.fx?.('ring',site.x,site.y+height,site.z)
  },
  listen(d,open,tap,available){
   const t=g.time
   q.ready=false
   if(d>reach+2.5||!available||!open){near=false;show=-20;return false}
   if(d>reach)return false
   const p=g.player
   if(g.world.indoor(p.x,p.z)||abs(p.y-site.y)>3.1)return false
   if(!near){
    near=true
     if(t-cool>22)show=t+.49
   }
   if(tap){
     show=-20
     cool=t
     return true
   }
   if(show>0&&t>=show&&p.speed<7.4){
     show=-20
     cool=t
     this.call()
   }
   q.ready=t-peal<1.52||show>0&&p.speed>=7.4
   return false
  }
 }
}
