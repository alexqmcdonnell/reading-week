import * as T from '../vendor/three.module.js'
import {group,put,model,paper,canvas,sin,cos,tau,PI} from '../fieldwork/art.js'
import {random} from '../actors/sculpt.js'
import {tan,forest,linen,arms} from '../college/arms.js'
import {pad,world} from './edge.js'
import {spare,loans} from './boots.js'
import {sheet} from './ice.js'
import {smooth} from '../shore.js'
const fir=0x113f2f,dark=0x132738,juniper=0x236f63,brass=0xe4a858,cream=0xfff1cd
const red=0xba3750,oak=0xb2754d,bark=0x683b35,ice=0xf0fcff
const cord=[-.903,-1.422,-1.986,-2.581,-PI,-3.772,-4.478,-5.169]
const {r,l}=pad
export function soft(){
 const n=48,pixels=new Uint8Array(n*n*4)
 for(let x=0;x<n;x++)for(let y=0;y<n;y++){
   const i=(x+y*n)*4
   const u=2*(x+.5)/n-1,v=2*(y+.5)/n-1,d=Math.sqrt(u*u+v*v)
   pixels[i]=pixels[i+1]=pixels[i+2]=255
   pixels[i+3]=Math.round(255*Math.max(0,1-d)**2.42)
 }
 const map=new T.DataTexture(pixels,n,n)
 map.needsUpdate=true;map.magFilter=map.minFilter=T.LinearFilter
 return map
}
function halo(root,xyz,map,aim){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const mat=new T.PointsMaterial({size:1.254,color:0xffce85,map,blending:T.AdditiveBlending,
   transparent:true,depthWrite:false,opacity:.807})
 const points=new T.Points(geo,aperture(mat,aim))
 points.renderOrder=6;root.add(points)
 return mat
}
function drift(m){
 const rand=random(6117)
 // Two uneven banks over the downhill lip. Leave the flood side open
 // by the fire so even an unshod player can walk straight through.
 const cols=114
 for(let j=0;j<=cols;j++){
   const t=tau*j/cols,ox=sin(t),oz=cos(t)
   const weight=smooth(-.51,.61,ox-oz*.681)
   const depth=.124+.114*rand()+weight*.19
   const height=.042+weight*(rand()*.156+.12)
   const n=m.v.length/3
   for(const [i,[d,y]] of [[-.078,-.013],[.006,.47],[.328,1],[.928,.66],[1.11,-.27],[1.14,-3.08]].entries()){
     m.pt(ox*(r+depth*d),y*height,oz*(l+depth*d),ox*(d-.29),i<3?1:.53,oz*(d-.31),
        [0xbfdfea,ice,0xfcffff,0xdcf1fb,0xb1cfe3,0x8bb8ce][i])
     if(j&&i){
       const a=n+i,b=a-6
       m.index.push(a-1,b-1,b,a-1,b,a)
     }
   }
 }
 for(let i=0;i<67;i++){
   const a=-1.55+rand()*5.24,x=sin(a),z=cos(a)
   const d=.05+.14*rand(),f=.065+.124*rand()
   m.oval(x*(r+d),.021,z*(l+d),f,f*.651,f*.81,i%3?ice:0xc5deec,6,4)
 }
}
function lightPost(m,x,z,y){
 m.rod([x,-.478,z],[x,y,z],.067,bark,7,.047)
 m.rod([x,.178,z],[x,y-.274,z],.057,fir,7,.048)
 for(const h of [.273,.348,y-.322,y-.1])m.rod([x,h,z],[x,h+.067,z],.077,brass,7)
 m.block(x,y+.217,z,.285,.493,.285,dark,.032,8)
 for(let i=0;i<4;i++)m.at(x,y+.215,z,[0,i*PI/2,0],()=>{
   m.block(0,0,.146,.213,.362,.009,0xffcf75,.003,6)
   m.block(0,0,.154,.022,.36,.018,bronze,.001,5)
 })
 m.section(x,y+.414,z,fir,[[0,.284],[.089,.221],[.19,.07],[.237,0]],8)
 m.section(x,y+.45,z,ice,[[0,.254],[.095,.18],[.191,.072],[.211,0]],8)
 m.oval(x,y+.706,z,.069,.102,.069,brass,7)
}
const bronze=0xaf6442
function garland(m,bulbs){
 let prev
 for(const [j,a] of cord.entries()){
   const x=sin(a)*(r+.161),z=cos(a)*(l+.181)
   const h=2.858+.124*sin(j*3.36)+.096*(j%3)
   lightPost(m,x,z,h)
   bulbs.push([x,h+.188,z,1])
   if(prev){
     let last
     for(let i=0;i<=12;i++){
       const t=i/12
       const pos=[x*t+prev[0]*(1-t),h*t+prev[1]*(1-t)-.539*sin(t*PI),z*t+prev[2]*(1-t)]
       if(i){
         m.rod(last,pos,.014,dark,5)
         if(i<12&&i%2){
           m.rod(pos,[pos[0],pos[1]-.083,pos[2]],.023,fir,6)
           bulbs.push([pos[0],pos[1]-.129,pos[2],0])
         }
       }
       last=pos
     }
   }
   prev=[x,h,z]
 }
 // Little swallowtail wool flags stitched to the high north edge.
 for(const j of [2,3,4,5]){
   const a=cord[j],x=sin(a)*(r+.161),z=cos(a)*(l+.181)
   const y=1.986,colour=j%2?fir:0xa7353d
   const turn=-.11+.12*sin(j*2.64)
   m.at(x,y,z,[0,turn,.088],()=>{
     m.rod([-.078,0,0],[.719,0,0],.021,brass,6)
     for(const [i,c] of [[0,colour],[1,cream],[2,colour]]){
       const width=[.423,.069,.094][i],offset=[.254,.495,.571][i]
       m.block(offset,-.39,-.013,width,.774,.023,c,.008,6)
       m.at(offset,-.79,-.012,[0,0,.104],()=>m.block(0,0,0,width,.127,.023,c,.007,6))
     }
     for(const k of [0,1])m.at(.257,-.344,.01,[0,0,k*PI/2],()=>{
       m.block(0,0,0,.052,.314,.027,brass,.012,7)
     })
   })
 }
}
function clubSign(c,w,h){
 c.fillStyle=forest;c.fillRect(0,0,w,h)
 c.lineWidth=5;c.strokeStyle=tan;c.strokeRect(12,12,w-24,h-24)
 c.lineWidth=1.8;c.strokeRect(22,22,w-44,h-44)
 arms(c,106,108,157,'sky')
 c.fillStyle=linen;c.textAlign='center';c.textBaseline='middle'
 c.font='italic bold 76px Georgia,serif'
 c.fillText('MacLeod Ice',418,89,421)
 c.fillStyle=tan;c.font='bold 26px Georgia,serif'
 c.fillText('S K A T E   L O A N S',418,152,391)
}
function cupboard(m){
 for(const i of [-1,1]){
   m.block(i*1.046,.682,0,.095,1.65,.105,bark,.019,8)
   for(const z of [-.128,.128])m.block(i*.677,.209,z,.11,.53,.106,fir,.014,6)
   m.block(i*1.046,1.81,0,.075,.812,.087,brass,.012,8)
 }
 for(const [y,depth] of [[.176,.389],[.567,.421],[1.023,.351]]){
   m.block(0,y,0,2.112,.069,depth,oak,.011,8)
   m.block(0,y-.018,.093+depth*.27,2.143,.077,.041,brass,.012,8)
 }
 m.block(0,.661,-.171,2.042,.926,.045,fir,.013,8)
 for(let j=0;j<2;j++)for(let k=0;k<4;k++){
   const col=[red,0xf8dcb6,fir,0x427489][(k+j+1)%4]
   if(k===2&&j)continue
   const x=(k-1.5)*.495
   for(const s of [-1,1]){
     spare(m,x+.085*s,.358+j*.391,.049,3.01+.183*s+sin(k)*.196,col)
   }
 }
 m.block(0,1.623,0,2.223,.738,.111,bark,.034,8)
 m.block(0,2.043,.014,2.421,.164,.513,fir,.023,8)
 m.block(0,2.124,.014,2.467,.098,.558,ice,.048,10,4)
 for(let j=0;j<8;j++)m.oval(.303*j-1.054,2.143,.267,.202,.056+.033*sin(j*2.341),.069,ice,7)
 m.rod([-.96,1.106,.061],[.959,1.106,.076],.024,dark,9)
 for(const i of [-1,0,1]){
   const x=i*.226-.657
   m.block(x,1.072,.106,.143,.091,.161,i===0?cream:fir,.024,8)
 }
}
function bench(m){
 for(const s of [-1,1]){
   m.block(s*.704,.202,.074,.158,.467,.117,fir,.025,6)
   m.block(s*.704,.394,-.139,.093,.838,.125,bark,.015,7)
   m.block(s*.704,.372,.062,.107,.086,.606,oak,.016,6)
 }
 for(const i of [-1,0,1]){
   m.block(0,.397,i*.157+.083,1.948,.092,.146,oak,.013,8)
   m.block(0,.602+i*.118,-.171,1.972,.107,.079,i?fir:juniper,.01,7)
 }
 m.block(0,.797,-.171,1.927,.048,.097,ice,.022,9)
 for(let j=0;j<3;j++){
   m.oval(.64,.445+j*.067,.121,.217,.068,.178,[fir,red,cream][j],8,5,4)
 }
 // Two spare thermoses, one empty cup and a single mitten.
 for(const s of [-1,1]){
   const x=-.737+s*.121,h=.24+.034*s,col=s<0?fir:red
   m.section(x,.433,.106,col,[[0,.07],[h,.07],[h+.042,.053],[h+.095,.053],[h+.096,0]],9)
   m.section(x,.433+h,.106,silver,[[.016,.066],[.026,.065],[.048,.055],[.051,.056]],9)
 }
 m.oval(-.598,.465,.241,.146,.049,.061,cream,8)
 m.oval(-.643,.479,.183,.057,.031,.047,cream,7)
}
const silver=0xc1d9da
export const booth={x:-2.86,z:8.289,yaw:-.672}
export const seat={x:.108,z:9.529,yaw:.058}
// Close lamps, pennants and the hanging cable can otherwise sit in
// front of a skater's face on a tight mobile orbit. Open only the
// narrow line between the viewer and the person behind the cable.
function aperture(mat,aim,tone=false){
 mat.customProgramCacheKey=()=>tone?'macleod-pine-5':'macleod-post-5'
 mat.onBeforeCompile=s=>{
   s.uniforms.skater=aim.player
   s.uniforms.partner=aim.partner
   s.vertexShader='varying vec3 cordAt;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     cordAt=(modelMatrix*vec4(transformed,1.)).xyz;
   `)
   s.fragmentShader='uniform vec4 skater,partner;varying vec3 cordAt;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 point=cordAt-cameraPosition;
     float opening=0.;
     for(int k=0;k<2;k++){
       if(k==1&&partner.w<.5)break;
       vec3 ray=(k==0?skater.xyz:partner.xyz)-cameraPosition;
       float d=max(.01,length(ray));
       vec3 axis=ray/d;
       float along=dot(point,axis);
       float u=clamp(along/d,0.,1.);
       vec3 offset=point-axis*along;
       float h=clamp(offset.y/max(.001,1.-axis.y*axis.y),-.604*u,.523*u);
       float radius=length(offset-(vec3(0.,h,0.)-axis*h*axis.y));
       float gap=smoothstep(.073+.267*u,.134+.456*u,radius);
       opening=max(opening,(1.-gap)*smoothstep(.13,.827,d-along));
     }
     float grain=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837))));
     if(grain<opening)discard;
     ${tone?'outgoingLight+=diffuseColor.rgb*skater.w*vec3(.549,.384,.247);':''}
     #include <opaque_fragment>
   `)
 }
 return mat
}
export function buildRink(g){
 const root=group(g.scene,pad.x,pad.y,pad.z)
 root.rotation.y=pad.yaw
 root.name='MacLeod Ice · Winter flood'
 const bulbs=[],pins=[],lights=[],map=soft()
 const animator=sheet(g,root)
 const aim={player:{value:new T.Vector4()},partner:{value:new T.Vector4()}}
 const wood=aperture(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),aim,true)
 const art=model(root,m=>{
   drift(m);garland(m,bulbs)
   m.at(booth.x,-.041,booth.z,[0,booth.yaw,0],()=>cupboard(m))
   m.at(seat.x,-.041,seat.z,[0,seat.yaw+PI,0],()=>bench(m))
 },wood)
 art.receiveShadow=art.castShadow=true
 const loan=model(root,m=>m.at(booth.x,-.041,booth.z,[0,booth.yaw,0],()=>loans(m)),wood)
 const panel=canvas(672,219,clubSign)
 for(const i of [-1,1]){
   const t=booth.yaw+(i===-1?PI:0)
   const flag=put(root,new T.PlaneGeometry(2.11,.681),aperture(paper(0xffffff,{map:panel}),aim),booth.x+.061*sin(t),1.586,booth.z+.061*cos(t))
   flag.rotation.y=t
 }
 const sheetGlow=aperture(new T.MeshBasicMaterial({vertexColors:true}),aim)
 model(root,m=>{
   for(const [x,y,z,lamp] of bulbs){
     const tone=lamp?0xffeda3:0xffd079
     if(lamp){
       for(let i=0;i<4;i++)m.at(x,y+.026,z,[0,i*PI/2,0],()=>{
         for(const s of [-1,1])m.block(.056*s,0,.153,.075,.281,.013,tone,.004,7)
       })
       const a=world(x,z);a.y=pad.y+y
       lights.push(a)
     }else m.oval(x,y,z,.047,.084,.047,tone,7,4)
     pins.push(x,y,z)
   }
 },sheetGlow)
 const bloom=halo(root,pins,map,aim)
 function update(light,mate){
   const night=1-light
   animator(night)
   const p=g.player
   aim.player.value.set(p.x,p.y+1.113,p.z,night)
   if(mate)aim.partner.value.set(mate.x,mate.y+1.113,mate.z,1)
   else aim.partner.value.w=0
   loan.visible=!mate
   wood.emissive.setRGB(night*.008,night*.005,night*.003)
   sheetGlow.color.setRGB(.82+.36*night,.756+.29*night,.631+.266*night)
   bloom.opacity=.213+.714*night+.061*sin(g.time*2.643)
 }
 function light(x,y,z,out){
   if(!root.visible||g.light>.996||Math.abs(z-pad.z)>14||Math.abs(x-pad.x)>13)return
   for(const q of lights){
     const d=(x-q.x)**2+(z-q.z)**2+.58*(y+1.21-q.y)**2
     const glow=smooth(94,1,d)*.834
     if(glow>out.amount){
       out.x=q.x;out.y=q.y;out.z=q.z;out.amount=glow
     }
   }
 }
 return {root,update,light,map}
}
