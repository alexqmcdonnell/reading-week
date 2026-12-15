// Honey bees spend the winter clustered inside. In their place two
// students light beeswax lanterns, one for each bed of sleeping flowers.
import * as T from '../vendor/three.module.js'
import {group,model,paper,cs as C} from '../fieldwork/art.js'
import {PI,sin,cos,max,min} from './parts.js'
const frost=0xf0f8ff,snow=0xfff8e9,cedar=0x633926,iron=0x302c38,bronze=0x99531f
const leaves=[0xd94327,0x167365,0x345c94,0x8c3651,0xd8732f]
// Same four keys as the student tape, or the eight on the studio piano.
function phrase(g){
 const tape=g.profile?.records?.['music.single']
 if(typeof tape==='string'&&/^[1-4]{4,8}$/.test(tape))
   return Array.from(tape,n=>[55,59,62,67][Number(n)-1])
 const tune=g.profile?.notes?.single
 if(Array.isArray(tune)&&tune.length>=5&&tune.length<=12&&tune.every(k=>Number.isInteger(k)&&k>=0&&k<8))
   return tune.map(k=>[60,62,64,65,67,69,71,72][k])
 return [67,71,74,71,62,67]
}
function blanket(m,index){
 const c=leaves[index%leaves.length]
 m.block(0,.074,0,1.36,.41,.981,cedar,.056)
 m.block(0,.24,0,1.388,.076,1.014,C.birch,.036)
 m.block(0,.289,0,1.384,.082,1.009,c,.026)
 for(const s of [-1,1])for(const sign of [-1,1]){
   m.block(.563*s,.23,.508*sign,.104,.184,.025,iron)
   m.oval(.563*s,.207,.523*sign,.018,.018,.01,C.gold,5,3)
 }
 m.block(0,.376,0,1.393,.171,1.024,frost,.076)
 for(let i=0;i<7;i++){
   const a=2.41*i+index
   m.oval(.406*sin(a),.429+.034*cos(a),.274*cos(a),.309,.117,.187,i%3?snow:frost,6,3)
 }
 for(let i=0;i<5;i++){
   const a=2.741*i+index*1.071,x=.489*sin(a),z=.314*cos(a),h=.672+.21*sin(a)
   m.rod([x,.399,z],[x+.037,h,z+.019],.007,0xae773f,4)
   m.oval(x+.037,h,z+.019,.036,.067,.037,0x93522f,5,3)
   m.oval(x+.037,h+.049,z+.019,.044,.022,.043,snow,5,3)
 }
}
// The curled ends of a brass hanger leave two little antennae.
function stand(m,up,index,hive){
 if(!hive)blanket(m,index)
 const z=hive?-.337:-.261
 m.rod([0,.122,z],[0,up+.352,z],.053,cedar,7)
 m.rod([0,up+.316,z-.083],[0,up+.316,.076],.043,bronze,7)
 m.rod([0,up+.31,0],[0,up+.206,0],.024,iron,6)
 m.oval(0,up+.361,z,.069,.029,.066,snow,6,3)
 for(const s of [-1,1]){
   m.rod([s*.047,up+.16,0],[s*.101,up+.25,0],.012,bronze,5)
   m.oval(s*.101,up+.25,0,.025,.025,.026,bronze,5,3)
   m.at(.241*s,up+.104,0,[0,.311*s,.643*s],()=>{
      m.oval(0,0,0,.169,.086,.041,C.paper,10,4)
      m.oval(.017*s,.007,0,.104,.057,.047,0x91b0b4,8,4)
   })
 }
 for(const [y,r] of [[-.153,.132],[-.05,.191],[.036,.191],[.124,.164],[.187,.092]]){
   m.rod([0,up+y-.016,0],[0,up+y+.016,0],r,y<.1?iron:bronze,12)
 }
 m.oval(0,up-.209,0,.053,.068,.053,C.brass,7,3)
}
// A soft pool follows the actual slope. One patch covers both snow
// and path edges without any real-time shadow-casting lights.
function spill(g,root,points){
 const positions=[],triangles=[],colours=[]
 const seasons=new T.BufferGeometry(),N=12
 for(const {x,z,b} of points){
   const start=positions.length/3
   function vertex(dx,dz){
     positions.push(x+dx,g.world.height(b.x+dx,b.z+dz)-root.parent.position.y+.029,z+dz)
     colours.push(0,0,0)
   }
   vertex(0,0)
   for(const radius of [.747,1.731]){
     for(let i=0;i<N;i++){
       const a=2*PI*i/N
       vertex(radius*cos(a),radius*sin(a))
     }
   }
   for(let j=0;j<N;j++){
      const q=start+j+1,r=start+(j+1)%N+1
      triangles.push(start,r,q,q,r,q+N,r,r+N,q+N)
   }
 }
 seasons.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const colour=new T.Float32BufferAttribute(colours,3)
 seasons.setAttribute('color',colour);seasons.setIndex(triangles)
 const q=new T.Mesh(seasons,paper(0xffffff,{transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false}))
 q.material.forceSinglePass=true
 q.renderOrder=2;root.add(q)
 return function paint(i,v){
   const k=i*(N*2+1)
   colour.setXYZ(k,.89*v,.357*v,.028*v)
   for(let j=k+1;j<=k+N;j++)colour.setXYZ(j,.272*v,.13*v,.019*v)
   if(i===points.length-1)colour.needsUpdate=true
 }
}
function lanterns(g,root,points){
 const glowOnSnow=spill(g,root,points)
 const cap=model(root,m=>{
   m.section(0,0,0,0xffffff,[[-.18,.09,.09],[-.126,.153,.153],[0,.191,.191],
      [.094,.169,.169],[.161,.111,.111],[.189,.082,.082]],12)
 },paper(0xffffff))
 cap.removeFromParent()
 const bulbs=new T.InstancedMesh(cap.geometry,cap.material,points.length)
 const pos=[],matrix=new T.Matrix4()
 points.forEach(({x,z,y},i)=>{
   bulbs.setMatrixAt(i,matrix.makeTranslation(x,y,z))
   pos.push(x,y,z)
 })
 bulbs.frustumCulled=false;root.add(bulbs)
 const alpha=new T.BufferAttribute(new Float32Array(points.length),1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('light',alpha)
 const uniforms={res:{value:512}}
 const veil=new T.Points(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
   attribute float light;
   uniform float res;
   varying float strength;
   void main(){
     vec4 eye=modelViewMatrix*vec4(position,1.);
     float d=max(.5,-eye.z);
     strength=light*smoothstep(.43,1.41,d);
     gl_PointSize=clamp(res*projectionMatrix[1][1]*.704/d,3.,168.);
     eye.xyz*=1.-.219/d;
     gl_Position=projectionMatrix*eye;
   }`,
   fragmentShader:`
   varying float strength;
   void main(){
     vec2 p=gl_PointCoord*2.-1.;
     float fall=max(0.,1.-length(p));
     gl_FragColor=vec4(.99,.528,.131,1.)*strength*fall*fall;
   }`}))
 veil.frustumCulled=false;veil.renderOrder=72;root.add(veil)
 const glow=new T.Color(0xffcd49),wax=new T.Color(0x704733),c=new T.Color()
 return function light(i,level,heat){
    const t=g.time
    const blink=1+.054*cos(t*8+i*31)+.036*sin(t*12+i)
    c.copy(wax).lerp(glow,min(1,level)).multiplyScalar(.44+.62*(g.light??1)+level*.53*blink)
    bulbs.setColorAt(i,c)
    alpha.setX(i,heat*blink)
    glowOnSnow(i,heat*blink*(1-.71*(g.light??1)))
    if(i===points.length-1){
      bulbs.instanceColor.needsUpdate=alpha.needsUpdate=true
      uniforms.res.value=g.renderer?.domElement?.height||672
    }
 }
}
export function beeswax(ctx,root,site,beds,atHome,hive){
 const {g}=ctx
 const stage=group(root)
 stage.name='Winter in the apiary'
 const points=[...beds,atHome].map((b,i)=>{
   const terminal=b===atHome,up=(terminal?1.671:1.231+.094*cos(i*4.11))
   const y=terminal?hive.position.y:b.y-site.y
   return {x:b.x-site.x,y:y+up,z:b.z-site.z,up,b,i,terminal,a:terminal?hive.rotation.y:b.local.rotation.y}
 })
 const art=model(stage,m=>{
   for(const {x,y,z,up,terminal,a,i} of points){
     m.at(x,y-up,z,[0,a,0],()=>{
        if(terminal){
          for(const s of [-1,1])m.at(.279*s,1.098,0,[0,0,-s*.299],()=>m.block(0,0,0,.648,.127,.984,frost,.036))
          m.oval(0,1.171,0,.194,.114,.496,snow,7)
          for(const side of [-1,1]){
             m.oval(.811*side,.076,.19,.53,.244,.479,frost,7,4)
             m.oval(.546*side,.123,-.256,.44,.193,.377,snow,7,4)
          }
        }
        stand(m,up,i,terminal)
     })
   }
 })
 art.castShadow=art.receiveShadow=true
 const light=lanterns(g,stage,points)
 let score=null,beat=-1,first=0
 function ring(){
   if(score||g.time-first<2.7&&first)return
   score=phrase(g)
   beat=-1;first=g.time+.621
 }
 function update(live,lit){
   if(score&&g.time>=first+(beat+1)*.352){
     if(++beat>=score.length||live||g.time-first>5.91)score=null
     else{
       const p=points[beat%points.length].b
       if(g.radio?.musicEnabled!==false)g.sound?.('roomTape',p.x,p.z,.931,{note:score[beat],piano:true})
     }
   }
   const running=!!live?.winter
   for(const {i,b} of points){
     const done=running?live.lit.has(b):lit
     const leader=running&&live.next===b&&!done
     const accent=score&&beat%points.length===i?max(0,1-(g.time-first-beat*.352)*2.74):0
     const fire=done?(score?.39+.61*accent:1):leader?.68+.26*cos(5*g.time):.018
     light(i,fire,done?(score?.307+1.141*accent:.632):leader?.93:0)
   }
 }
 return {stage,update,ring}
}
