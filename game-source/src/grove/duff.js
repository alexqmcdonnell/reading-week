// Ground contact follows the *actual* terrain triangles, even on a
// switchback. Each collar is a soft pool of shade plus the leaf bed.
import * as T from '../vendor/three.module.js'
import {finish} from './light.js'
const {min,max,floor,ceil,abs,sqrt}=Math
const vert=`
  uniform float reach;
  attribute vec4 print;
  varying vec4 impression;
  varying vec2 patchUV;
  varying vec2 bed;
  varying float fade;
  varying vec3 surface;
  #include <fog_pars_vertex>
  void main(){
    impression=print;surface=position;
    patchUV=uv;
    bed=mat2(.251,.103,-.103,.251)*position.xz;
    vec4 mvPosition=viewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
    fade=1.-smoothstep(reach*.65,reach,length(mvPosition.xyz));
    #include <fog_vertex>
  }
`
const frag=`
  varying vec3 surface;
  uniform float daylight;
  uniform vec4 groveYear;
  uniform sampler2D atlas;
  varying vec2 bed;
  varying vec4 impression;
  varying vec2 patchUV;
  varying float fade;
  #include <fog_pars_fragment>
  void main(){
    vec2 p=patchUV*2.-1.;
    float d=dot(p,p);
    if(d>1.||fade<.02)discard;
    float ed=1.-sqrt(d);
    float shelter=ed*ed*.44+ed*.14+exp(-d*42.)*.31;
    float alpha=0.;
    vec3 rgb=vec3(.021,.013,.030);
    #ifdef FOLIAGE
      // Two scales of print. The mulched leaves on the ground share
      // real metre units, independent of the tree's shadow radius.
      vec2 cell=fract(bed);
      vec2 fine=(vec2(2.,3.)+.039+.922*cell)*vec2(.25,.1666667);
      vec2 pitch=vec2(.23,.15333);
      vec2 dx=clamp(dFdx(bed)*pitch,-.014,.014),dy=clamp(dFdy(bed)*pitch,-.014,.014);
      vec4 fallen=textureGrad(atlas,fine,dx,dy);
      vec2 large=(vec2(2.,3.)+.074+.852*patchUV)*vec2(.25,.1666667);
      vec4 stain=texture2D(atlas,large);
      float feather=ed+.15*(stain.a-.41);
      vec3 normal=normalize(cross(dFdx(surface),dFdy(surface)));
      bool pine=impression.w<0.;
      float blanket=abs(impression.w)*smoothstep(.04,.47,feather)*smoothstep(.66,.85,abs(normal.y));
      blanket*=pine?1.-.76*groveYear.y:groveYear.x+.103*groveYear.y+.157*groveYear.z+.066*groveYear.w;
      float scraps=fallen.a*.81+.16*stain.a;
      alpha=blanket*(.163+.603*scraps);
      vec3 colour=fallen.rgb/max(.31,fallen.a*fallen.a);
      vec3 umber=vec3(.096,.048,.029);
      vec3 maple=mix(umber,colour,clamp(1.28*fallen.a,0.,1.));
      maple*=impression.rgb*(.591+.27*stain.r);
      if(pine){
        // The rusty layer below the pines survives last year's snow.
        float tuft=clamp(.21+fallen.r*.82+stain.g*.39,0.,1.);
        maple=mix(vec3(.081,.025,.018),vec3(.438,.153,.046),tuft);
      }
      rgb=mix(rgb,maple,smoothstep(.017,.59,alpha));
    #endif
    rgb*=mix(vec3(.14,.21,.36),vec3(1.),daylight);
    gl_FragColor=vec4(rgb,fade*min(.89,shelter+.68*alpha));
    `+finish+`
  }
`
export function duff(g,U,atlas,trees,stones){
  const w=g.world
  const grid=w.grid
  const step=grid?.step||1.375,origin=grid?.half||0
  const n=g.quality===0?13920:32256
  const pos=new T.BufferAttribute(new Float32Array(n*3),3)
  const st=new T.BufferAttribute(new Float32Array(n*2),2)
  const col=new T.BufferAttribute(new Float32Array(n*4),4)
  const indices=new T.BufferAttribute(new Uint16Array(n*6),1)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',pos);geom.setAttribute('uv',st);geom.setAttribute('print',col)
  geom.setIndex(indices)
  const reach=[43,65,77][g.quality??1]
  const mat=new T.ShaderMaterial({
    uniforms:{...U,atlas:{value:atlas},reach:{value:reach}},
    defines:trees.length?{FOLIAGE:1}:{},vertexShader:vert,fragmentShader:frag,
    transparent:true,fog:true,polygonOffset:true,polygonOffsetFactor:-1.03,
    polygonOffsetUnits:-1.5,depthWrite:false
  })
  const mesh=new T.Mesh(geom,mat)
  mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.name='Pine shadows'
  mesh.renderOrder=-4
  g.scene.add(mesh)
  let lastX=1e6,lastZ=1e6,N=0,K=0
  const land=w.land??w.height
  function patch(x,z,r,c,leaf){
    const minX=floor((x+origin-r)/step),minZ=floor((z+origin-r)/step)
    const maxX=ceil((x+origin+r)/step),maxZ=ceil((z+origin+r)/step)
    const width=maxX-minX+1
    if(N+width*(maxZ-minZ+1)>=n)return
    for(let i=minZ;i<=maxZ;i++)for(let j=minX;j<=maxX;j++){
      const u=j*step-origin,v=i*step-origin
      pos.setXYZ(N,u,land(u,v)+.007,v)
      st.setXY(N,.5+.5*(u-x)/r,.5+.5*(v-z)/r)
      col.setXYZW(N,c?.r*.45+.68||.8,c?.g*.6+.68||.8,c?.b*.3+.55||.8,leaf)
      if(i<maxZ&&j<maxX){
        indices.setXYZ(K,N,N+width,N+1)
        indices.setXYZ(K+3,N+1,N+width,N+width+1)
        K+=6
      }
      N++
    }
  }
  // BufferAttribute.setXYZ interprets index in itemSize multiples. The
  // index stream has itemSize 1, so consecutive triples start 3 apart.
  function upload(attr,len){
    attr.clearUpdateRanges();attr.addUpdateRange(0,len*attr.itemSize);attr.needsUpdate=true
  }
  function update(){
    const {x,z}=g.camera.position
    if((lastX-x)**2+(lastZ-z)**2<9.8**2)return
    lastX=x;lastZ=z;N=0;K=0
    for(const t of trees){
      if((x-t.x)**2+(z-t.z)**2>(reach+17)**2)continue
      const d=t.k===0?.91:t.k===1?.927:.78
      patch(t.x,t.z,max(1.74,t.radius*d),t.paint,t.k===0?.96:t.k===1?.67:t.k===2?-.779:-.573)
    }
    if(stones)for(const t of stones){
      if(t.y<-.21||t.radius<.36||(x-t.x)**2+(z-t.z)**2>(reach+15)**2)continue
      patch(t.x,t.z,t.radius*1.48,null,0)
    }
    mesh.visible=K>0
    geom.setDrawRange(0,K)
    if(!K)return
    upload(pos,N);upload(st,N);upload(col,N);upload(indices,K)
  }
  return update
}
