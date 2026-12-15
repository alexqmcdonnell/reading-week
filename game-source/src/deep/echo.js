// The flash travels both ways. A warm answering wave comes back along
// the bearing of the steamer or garden, in time with the helmet tap.
import * as T from '../vendor/three.module.js'
import {clamp,smooth} from '../shore.js'
const {PI,sin,cos,hypot,max,min,abs}=Math
const tau=2*PI
const vec=()=>new T.Vector3()
export function echo(g){
 const {player:p}=g
 const amount=292
 const geo=new T.BufferGeometry(),points=new T.Float32BufferAttribute(new Float32Array(amount*3),3)
 points.setUsage(T.DynamicDrawUsage)
 const ink=new T.Float32BufferAttribute(new Float32Array(amount*3),3)
 ink.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',points);geo.setAttribute('pigment',ink)
 const dots=new T.Points(geo,new T.ShaderMaterial({
   blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`
     attribute vec3 pigment;
     varying vec3 tint;
     void main(){
        vec4 eye=viewMatrix*vec4(position,1.);
        float d=length(eye.xyz);
        tint=pigment*(1.-smoothstep(14.,33.,d))*smoothstep(.7,1.3,d);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=min(33.,3.+31./d);
     }`,
   fragmentShader:`
     varying vec3 tint;
     void main(){
       vec2 p=(gl_PointCoord-.5)*2.;
       float r=dot(p,p);
       float halo=smoothstep(.0,1.,max(0.,1.-r));
       gl_FragColor=vec4(tint,halo*halo*(.36+.67*(1.-smoothstep(.03,.13,r))));
     }`
 }))
 dots.name='Call and response';dots.frustumCulled=false;dots.visible=false;dots.renderOrder=27
 g.deep.optics.root.add(dots)
 const zero=vec(),end=vec(),ray=vec(),axis=vec(),pole=vec(),up=vec().set(0,1,0)
 let age=42,run=0,delay=0,last=-1
 function call(target){
    age=0;last=g.time
    zero.set(p.x,p.y+1.23,p.z)
    end.copy(target)
    run=end.distanceTo(zero)
    delay=.196+min(.72,run*.0085)
    ray.copy(end).sub(zero).normalize()
    axis.copy(ray).cross(up).normalize();pole.copy(axis).cross(ray).normalize()
 }
 function update(){
    age=g.time-last
    if(!(dots.visible=last>=0&&age<delay+2.1&&run>1.02))return
    const n=min(run,23),speed=19
    const fade=(1-smooth(delay+1.1,delay+2.1,age))
    let count=0
    for(let j=0;j<amount;j++){
        const k=j/amount
        const meters=k*n
        const back=age-delay-(1-k)*.53
        const go=age-meters/speed
        const a=(1-smooth(.006,.56,abs(back)))*smooth(-.102,.078,back)
        const b=go<0?0:1-smooth(.0,.47,go)
        const glimmer=smooth(.0,.44,go)*(.54+.42*sin(23*k-6*g.time))
        const w=fade*(a+b*.51+.53*glimmer)
        if(w<.016)continue
        const az=j*2.39996+age*1.47
        const spread=(.071+.03*meters)*(.7+.34*cos(j*2.76))*(.62+.25*glimmer+.31*a+.6*b)
        const u=spread*cos(az),v=spread*sin(az)+sin(k*PI)*.285
        const x=zero.x+meters*ray.x+u*axis.x+v*pole.x
        const y=zero.y+meters*ray.y+u*axis.y+v*pole.y
        const z=zero.z+meters*ray.z+u*axis.z+v*pole.z
        points.setXYZ(count,x,y,z)
        ink.setXYZ(count,w*(.72+.46*a),w*(.89+.11*b),w*(.64+.63*b-.5*a))
        count++
    }
    points.needsUpdate=ink.needsUpdate=true
    geo.setDrawRange(0,count)
 }
 return {call,update}
}
