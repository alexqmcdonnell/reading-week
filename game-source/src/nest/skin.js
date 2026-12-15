import * as T from '../vendor/three.module.js'
import {Paper,tau,PI,sin,cos,cream,brass} from '../festival/cane.js'

// Painted iron, enamel and polished walnut. Quieter than the firelight
// lantern material. A task light attached to the desktop warms the lower
// parts of the toys and the shop window shines in from over your shoulder.
export function enamel(g,b){
 const focus={value:new T.Vector4(0,0,0,0)},go={value:0}
 const skin=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{
     focus,go,base:{value:new T.Vector3(b.x+11,b.y+.17,b.z+.11)},
     grain:g.sky.U.rwGrain,sun:g.sky.U.rwBright,clock:g.sky.U.rwSec
   },
   vertexShader:`
     attribute vec4 pigment;
     varying vec4 colour;
     varying vec3 normalW,at,ls;
     void main(){
        colour=pigment;
        at=(modelMatrix*vec4(position,1.)).xyz;
        normalW=normalize(mat3(modelMatrix)*normal);
        ls=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
     }`,
   fragmentShader:`
     uniform vec3 base;
     uniform vec4 focus;
     uniform float go,sun,clock;
     uniform sampler2D grain;
     varying vec4 colour;
     varying vec3 normalW,at,ls;
     void main(){
        vec3 n=normalize(normalW);
        vec3 eye=normalize(cameraPosition-at);
        if(dot(eye,n)<.0)n=-n;
        vec3 r=reflect(-eye,n);
        vec3 rel=at-base;
        vec3 d=normalize(vec3(-.49,.54,-.63));
        vec3 bounce=normalize(vec3(.85,.52,-.43));
        float key=max(.0,dot(n,d))*.92;
        float soft=max(.0,dot(n,bounce));
        float rim=1.-max(0.,dot(n,eye));
        float shine=clamp(-colour.a,.0,1.);
        float bleed=clamp(colour.a,.0,3.);
        vec2 p=ls.xy+.73*ls.z;
        float tex=texture2D(grain,p*vec2(2.,5.)).x-.5;
        float scratches=texture2D(grain,p*vec2(.42,1.95)).b-.5;
        float warmth=.62+.38*sun;
        vec3 paper=colour.rgb*(1.+.158*tex+.263*scratches);
        vec3 fog=vec3(.52,.72,.93)*sun*soft*.52;
        float dark=exp(-max(0.,rel.y)*.78);
        float depth=smoothstep(-.01,.51,-rel.z);
        float shade=min(1.,.32+.81*sun);
        float q=1.-smoothstep(.21,.81,distance(focus.xyz,at));
        float spot=focus.w*q;
        vec3 light=vec3(1.,.864,.722)*(key*warmth+.53+.32*spot+.31*depth);
        light+=vec3(.16,.071,.04)*dark+fog+vec3(.42,.48,.68)*.29*sun;
        light*=1.-focus.w*.47*(1.-q);
        vec3 paint=paper*(light+.17*bleed);
        float spec=pow(clamp(dot(r,d),.0,1.),29.);
        float strip=1.-smoothstep(.038,.21,abs(r.y-.37));
        paint+=shine*(spec*.42+.12*rim*rim+.047*strip)*vec3(1.,.83,.61);
        paint+=paper*vec3(1.,.751,.45)*(bleed*(.29+.49*(1.-sun))+.407*spot+.33*spot*go);
        paint*=.98+.1*n.y;
        gl_FragColor=vec4(paint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
     }`
 })
 return skin
}
export const pad=(a,x,y,z,w,h,d,c,e=-.15)=>{
 const l=x-w*.5,r=x+w*.5,u=y+h*.5,b=y-h*.5,t=z-d*.5,f=z+d*.5
 const p=[l,b,t],q=[r,b,t],m=[l,u,t],n=[r,u,t]
 const j=[l,b,f],k=[r,b,f],v=[l,u,f],s=[r,u,f]
 a.quad(j,k,s,v,c,e).quad(q,p,m,n,c,e).quad(p,j,v,m,c,e).quad(k,q,n,s,c,e).quad(m,v,s,n,c,e).quad(p,q,k,j,c,e)
 return a
}
export function circle(a,x,y,z,r,w,c=brass,e=-.62,n=12){
 const u=i=>[x+r*sin(tau*i/n),y+r*cos(tau*i/n),z]
 for(let i=0;i<n;i++)a.rod(u(i),u(i+1),w,c,e,4)
}
export function boss(a,x,y,z,r,c=cream,e=-.56,n=12){
 a.rod([x,y,z],[x,y,z+.005],r,c,e,n,.001)
}
export function board(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return map
}
export function label(host,map,w,h,x,y,z,alpha=false){
 const sheet=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:alpha,alphaTest:alpha?.06:0,toneMapped:false}))
 sheet.position.set(x,y,z);host.add(sheet)
 return sheet
}
export function stamp(g,path,paint){
 const group=new T.Group(),shape=new Paper(g)
 paint(shape)
 shape.finish(path,group)
 return group
}
