import * as T from '../vendor/three.module.js'
import {painted,sin,cos,abs,mix,max,smooth} from '../lake/kit.js'

// The floating shadow gives a landing reference even on a low graphics
// preset without sun shadows. Re-fit the surface below each vertex near
// a roof edge, so a shadow never stretches down an entire building.
export function contact(g){
 const tex=painted(192,152,(c,w,h)=>{
    c.fillStyle='#30182e'
    c.shadowColor='#28142a';c.shadowBlur=8
    c.beginPath()
    for(const [x,y] of [[96,7],[173,93],[181,139],[96,84],[11,139],[19,93]])c.lineTo(x,y)
    c.closePath();c.fill()
    c.beginPath();c.ellipse(96,79,29,50,0,0,6.29);c.fill()
 })
 const mat=new T.MeshBasicMaterial({color:0x312134,transparent:true,map:tex,vertexColors:true,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false})
 const geo=new T.PlaneGeometry(1,1,6,4).rotateX(-Math.PI/2)
 const pos=geo.attributes.position,original=pos.array.slice()
 const colours=new T.BufferAttribute(new Float32Array(pos.count*4).fill(1),4)
 geo.setAttribute('color',colours)
 const pad=new T.Mesh(geo,mat)
 pad.name='Shadow of a passing thought'
 pad.renderOrder=3;pad.frustumCulled=false;pad.visible=false
 g.scene.add(pad)
 function update(api){
    const p=g.player
    pad.visible=api.flying&&api.height<8
    if(!pad.visible)return
    const a=sin(p.yaw),b=cos(p.yaw),k=p.glide
    const fade=smooth(8,0,api.height),h=p.y-api.height
    const span=mix(.86,4.98*cos(p.glideRoll),k)+.12*api.height
    const length=mix(.82,3.23,k)+.09*api.height
    mat.opacity=(.077+.166*fade)*smooth(8,4.39,api.height)
    for(let i=0;i<pos.count;i++){
      const u=original[i*3]*span,v=original[i*3+2]*length-.196*k
      const x=p.x+u*b-v*a,z=p.z+u*a+v*b
      const y=api.ground(p,x,z),ok=smooth(.68,.11,abs(y-h))*smooth(-.09,.01,y)
      pos.setXYZ(i,x,(ok>0?y:h)+.047,z)
      colours.setW(i,ok)
    }
    colours.needsUpdate=true;pos.needsUpdate=true
 }
 return {update,reset(){pad.visible=false}}
}
