// Beyond the heavy soil the trees flatten into flags. Each fork runs
// over the rock following the lake wind, then the new tips turn upright.
// All foliage uses the same painted leaf plates as the inland canopy.
import * as T from '../vendor/three.module.js'
import {vertexIO,fragmentIO,finish} from '../grove/light.js'
import {random} from '../grove/leafprint.js'
const {sin,cos,PI,max,min,floor,abs}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
const offset=(o,a,d,h)=>V(o.x+d*cos(a),o.y+h,o.z+d*sin(a))
const tau=PI*2
// Position along the edge, setback, height, species, prevailing wind.
// P white pine, T tamarack, R rowan, C cedar, X old pine struck by lightning.
const stands={
 redwing:[[-38,6,4.4,'R',.41],[-24,3.26,11.1,'P',.57],[-20,5.4,6.2,'P',.62],[-6,8,4.7,'X',.43],
    [8,3.4,9.3,'P',.8],[31,5,5.3,'C',.5]],
 mantle:[[-28,5.3,6.3,'P',.4],[-24,7.7,10.8,'P',.67],[-12,5.2,4.1,'C',.33],[6,4.9,7.9,'T',.46],
    [23,6.7,6.2,'X',.23],[41,8,5.9,'R',.61]],
 east:[[-26,4.4,3.6,'C',1.77],[-15,6.3,6.8,'T',1.47],[-8,7.5,3.4,'R',1.78],[7,4.9,5.7,'C',1.8],
    [13,8.1,7.1,'P',1.67],[23,3.8,3.1,'C',1.57]],
 west:[[-22,5.3,5.1,'P',1.26],[-18,5.9,6.6,'P',1.53],[-6,4.7,7.8,'X',1.73],
    [6.43,4.8,6.1,'C',1.6],[16,7.4,4.7,'T',1.5],[24,5.4,4.8,'R',1.64]],
 cirrus:[[-31,6.2,5.4,'X',1.79],[-18,3.12,8.3,'P',2.03],[-4,5.1,5.1,'C',2.18],[8,3.6,8.9,'P',2.18],
    [21,4.1,3.7,'R',2.24],[24,7.7,4.3,'C',2.21]],
 pencil:[[-21,4.2,4.1,'R',1.52],[-14,4.5,7.2,'T',1.09],[-6,5.1,4.7,'C',1.39],
    [12,5.4,6.8,'P',1.17],[16,6.8,4.1,'T',.87],[23,4.6,3.4,'R',1.04]]
}
const foliage={
 P:[2,0x366451],C:[3,0x456630],T:[4,0xddac33],R:[0,0xc63320],X:[2,0x435c4e]
}
const vert=vertexIO+`
 void main(){
    vec3 p=position;
    float style=traits.x;
    float bark=step(style,-.1);
    float deciduous=1.-step(1.5,style);
    float gold=step(3.9,style);
    float w=1.-bark;
    tile=uv;
    float spring=groveYear.z;
    float winter=groveYear.y;
    float d=clamp(groveYear.w+spring,0.,1.);
    float amount=deciduous+gold;
    vec3 leaf=mix(color,vec3(.119,.376,.043),d*amount*w);
    vec3 n=normal;
    float moving=sin(time*1.96+p.x*.914+p.y*.71+p.z*.68);
    float breezePulse=sin(time*2.89+p.z*.287);
    float wave=traits.w*.033*(.68+.4*cloud)*moving+.026*breezePulse;
    p+=vec3(breeze.x,.35,breeze.y)*wave*w*(1.-fract(tile.y))*(1.+.41*cloud);
    worldPt=p;
    vec3 sky=mix(vec3(.056,.111,.137),vec3(.51,.597,.731),daylight);
    vec3 direct=daylight*(1.-.691*cloud)*glow;
    float lighting=dot(n,sun)*.61+.417;
    float back=max(0.,dot(sun,-normalize(cameraPosition-p)));
    vec3 light=sky*(.688+.421*max(0.,n.y))+direct*(max(0.,lighting)+w*.3*back);
    vec3 snow=vec3(.776,.816,.934)*smoothstep(.59,.927,n.y);
    leaf=mix(leaf,snow,w*winter*(1.-amount)*(.14+.52*max(0.,n.y)));
    paint=vec4(leaf,1.);
    signal=vec4(style,bark,traits.y*winter,traits.z);
    lightRGB=light;
    vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
 }
`
const frag=fragmentIO+`
 void main(){
    vec2 uv=tile;
    vec2 dx=clamp(dFdx(uv)*.25,-.0075,.0075),dy=clamp(dFdy(uv)*.25,-.0075,.0075);
    if(signal.y>.5)uv=vec2(2.,2.)+.03+.94*fract(tile);
    vec4 plate=textureGrad(atlas,uv*.25,dx,dy);
    float noise=paper();
    float op=plate.a*(1.-signal.z);
    if(signal.y>.5)op=1.;
    if(op<.172+.18*noise||opening()<noise)discard;
    vec3 ink=plate.rgb/max(.03,plate.a);
    vec3 col=paint.rgb;
    float vein=.788+.494*ink.r;
    if(signal.y<.5){
      vein=.287+1.04*ink.r+.431*ink.g;
      col+=vec3(.061,.034,.011)*pow(ink.g,3.);
      if(signal.x>=1.5&&signal.x<3.5)col+=.028*(1.-groveYear.y)*vec3(.83,1.,.161)*ink.g;
    }
    gl_FragColor=vec4(col*vein*lightRGB*signal.w,1.);
    `+finish+`
 }
`
const ink=new T.Color()
function stand(w,f,shadow){
 const r=random(1913+f.nx)
 const position=[],normal=[],uv=[],colour=[],traits=[],index=[]
 function point(p,n,x,y,c,s,frost,lit,wind){
   ink.set(c)
   position.push(p.x,p.y,p.z)
   normal.push(Math.round(n.x*127),Math.round(n.y*127),Math.round(n.z*127))
   uv.push(x,y);colour.push(Math.round(ink.r*255),Math.round(ink.g*255),Math.round(ink.b*255))
   traits.push(s,frost,lit,wind)
 }
 function trunk(p,q,from,to,c=0x754930){
   const k=from>.093?6:4
   const dir=q.clone().sub(p),L=dir.length()
   if(L<.002)return
   dir.normalize()
   const east=(abs(dir.y)>.78?V(1,0,0):V(0,1,0)).cross(dir).normalize()
   const up=dir.clone().cross(east)
   const start=position.length/3
   for(let i=0;i<=k;i++){
     const a=tau*i/k
     const n=east.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))
     const lit=1+.137*n.y+.087*r()
     point(p.clone().addScaledVector(n,from),n,i/k,0,c,-1,0,lit,0)
     point(q.clone().addScaledVector(n,to),n,i/k,L*.513,c,-1,0,lit,0)
     const j=start+2*i
     if(i>0)index.push(j-2,j,j-1,j-1,j,j+1)
   }
 }
 function plume(p,a,lean,len,w,kind,tone,sh=1){
   const t=position.length/3
   const variant=[0,1,3][floor(r()*3)]
   const m=kind===4?2:kind
   const y=sin(lean),d=cos(lean)
   const side=V(sin(a),0,-cos(a)).multiplyScalar(w*.5)
   const n=V(cos(a)*.79,.37+.62*y,sin(a)*.79).normalize()
   const tip=offset(p,a,d*len,y*len)
   const frost=kind<2||kind===4?.97:.07
   function v(o,k,u,z){
     const lit=sh*(.552+.61*(1-z))
     point(o.clone().addScaledVector(side,k),n,variant+.063+.874*u,m+.053+.883*z,tone,kind,frost,lit,w)
   }
   v(p,-1,0,1);v(p,1,1,1);v(tip,1,1,0);v(tip,-1,0,0)
   index.push(t,t+1,t+2,t+2,t+3,t)
 }
 function spray(p,d,h,kind,tone,n,lit){
   const next=r()*tau
   for(let i=0;i<n;i++){
     const a=next+i*2.4
     const len=d*(.83+r()*.27)
     plume(p,a,h+(r()-.5)*.67,len,len*(1.06+.23*r()),kind,tone,lit)
   }
 }
 function root(u,v){
    const o=f.toWorld(u,v)
    return V(o.x,w.height(o.x,o.z),o.z)
 }
 function tree(u,set,H,s,a){
    const v=f.edge(u).v+set
    const base=root(u,v),radius=H*.021
    const [kind,tone]=foliage[s]
    const snag=s==='X',oak=s==='R',lean=oak?.067:s==='C'?.088:.188
    const bark=snag?0xae9583:oak?0x875540:s==='P'?0x633a2e:0x684331
    shadow.push(new T.Vector4(base.x,base.y,base.z,H))
    w.disc?.(base.x,base.z,radius*.831,base.y-.31,base.y+.56*H,'tree')
    for(let j=0;j<7;j++){
      const t=j*.897
      const q=offset(base,t,radius*(2.71+r()*1.39),0)
      q.y=w.height(q.x,q.z)+.03
      const o=offset(q,t+.39,radius*2.4,0)
      o.y=w.height(o.x,o.z)-.087
      trunk(offset(base,t,.39*radius,.234),q,radius*.59,radius*.264,bark)
      trunk(q,o,radius*.311,.011,bark)
    }
    const parts=[]
    let p=offset(base,a,0,-.133)
    for(let j=0;j<8;j++){
      const t=(j+1)/8
      const q=offset(base,a+.29*sin(9*t),H*lean*(t*t+.36*t+.23*sin(6*t+.428)),H*t)
      const b=radius*max(.079,1.-t)
      trunk(p,q,b+radius*.193,b,bark)
      parts.push(q);p=q
    }
    const N=snag?7:oak?12:17
    const phase=r()*tau
    for(let j=0;j<N;j++){
      const t=j/(N-1),k=min(7,2+floor(t*6))
      const b=k===7?1:0
      const q=parts[k].clone().lerp(parts[max(0,k-1)],r()*.871)
      const d=phase+j*2.4
      const h=sin(d-a)*.43+cos(d-a)*.73
      const extent=.236+.117*h-.092*t
      const len=H*(oak?.299-t*.073:extent)*(.73+r()*.441)
      const dir=d+(s==='P'?.317:0)*sin(a-d)
      const m=offset(q,dir,len*.62,H*(oak?.078:.034)*(r()-.46))
      const end=offset(m,dir+.41*(r()-.5),len*.56,H*(.031+r()*.085))
      const a0=.557*radius*(1.13-.91*t)
      trunk(q,m,a0,a0*.516,bark);trunk(m,end,a0*.628,.011,bark)
      const dry=snag||!b&&j<(oak?1:3)
      if(dry)continue
      const width=H*(oak?.269:.179)*(1.+r()*.27-.17*t)
      spray(end,width,oak?.546:.408,kind,tone,6,.836+.269*t)
      if(!b&&j%2===0)spray(m,width*.957,.593,kind,tone,4,.713)
    }
    if(!snag)spray(p,H*.183,.815,kind,tone,9,1.17)
 }
 for(const stand of stands[f.key])tree(...stand)
 const nearStart=index.length
 // Blueberry and bearberry mats get a little deeper each time a crack
 // catches enough soil. Tiny cedar fans appear down the wettest joints.
 const moist=f.key==='east'||f.key==='west'
 for(let i=5;i<f.nx-5;i+=3+floor(5*r())){
    const a=f.ridges[i]
    const scarlet=r()>.528
    const kind=scarlet?0:3
    const tone=scarlet?0xb63e16:0x668136
    const u=a.u
    const n=3+floor(4*r())
    for(let j=0;j<n;j++){
      const q=u+(r()-.5)*2.61
      const base=root(q,f.edge(q).v+.19+1.63*r())
      spray(base,.168+.391*r(),.921,kind,tone,5,.95)
    }
    if(r()>.18){
      const n=3+floor(4*r())
      for(let j=0;j<n;j++){
        const a=f.edge(u+(r()-.5)*.79)
        const p=f.toWorld(a.u,a.v-.179)
        const o=V(p.x,a.top-.076,p.z)
        const branch=V(a.x,a.top+.053,a.z)
        trunk(V(a.x+.254*f.s,a.top-.103,a.z-.254*f.c),branch,.026,.022,0x634434)
        trunk(branch,o,.023,.014,0x60461f)
        const len=.212+r()*(moist?1.16:.682)
        plume(o,f.yaw+PI*.5,-1.37+r()*.33,len,.192+len*.48,kind,tone,.914)
      }
    }
    if(r()>.34){
      const tone=r()>.54?0x937320:0x869532
      const n=4+floor(5*r())
      for(let j=0;j<n;j++){
        const q=u+(r()-.5)*2.1
        const base=root(q,f.edge(q).v-.39-1.43*r())
        if(w.path(base.x,base.z)>1.13)spray(base,.29+.48*r(),1.071,1,tone,5,.92)
      }
    }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geo.setAttribute('normal',new T.Int8BufferAttribute(normal,3,true))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Uint8BufferAttribute(colour,3,true))
 geo.setAttribute('traits',new T.Float32BufferAttribute(traits,4))
 geo.setIndex(index);geo.computeBoundingSphere()
 geo.userData.ranges=[nearStart,index.length]
 return geo
}

export function pines(g,U,atlas){
 const matt=new T.ShaderMaterial({uniforms:{...U,atlas:{value:atlas}},fog:true,side:T.DoubleSide,
      vertexShader:vert,fragmentShader:frag,vertexColors:true})
 const trees=[]
 function populate(f,shade){
   const geo=stand(g.world,f,shade)
   const mesh=new T.Mesh(geo,matt)
   mesh.name='Shield • windfalls '+f.key
   mesh.matrixAutoUpdate=false
   mesh.castShadow=false
   g.scene.add(mesh)
   trees.push(mesh)
 }
 function update(){
   const q=g.quality??1
   for(const tree of trees){
     const geo=tree.geometry,d=geo.boundingSphere.center.distanceTo(g.camera.position)-geo.boundingSphere.radius
     tree.visible=d<296+q*206
     geo.setDrawRange(0,geo.userData.ranges[d<66+q*47?1:0])
   }
 }
 return {populate,update}
}
