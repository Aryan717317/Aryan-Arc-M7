import * as T from '../vendor/three.module.min.js'
import { merge } from './merge.js'

// The parts are lathe-turned. The tangent follows the casing on end plates,
// so long highlights sweep across the brushed grain when the core spins.
const surface = {
 vertexShader:`
 varying vec3 p, n, tangent;
 void main(){
  vec4 view = modelViewMatrix * vec4(position, 1.);
  p = position;
  n = normalMatrix * normal;
  tangent = normalMatrix * vec3(-position.y, position.x, 0.);
  gl_Position = projectionMatrix * view;
 }`,
 fragmentShader:`
 varying vec3 p, n, tangent;
 uniform vec3 tint;
 uniform float polish, copper, charge;
 float strip(float x, float w) { return exp(-x*x/(w*w)); }
 void main(){
  vec3 N=normalize(n);
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  vec3 T=normalize(tangent);
  float r=length(p.xy);
  float facing=abs(N.z);
  float rim=pow(1.-facing,2.);
  float a=dot(T,normalize(vec3(-.54,.85,.2)));
  float grain=sin(1951.*r+sin(319.*r)*12.)*0.025;
  float spec=0.08 + .26*strip(a,.42) + .84*strip(a,.14)
                  + .32*strip(a+.45,.065) + .47*strip(a-.62,.2)
                  + .14*strip(a-.76,.034) + .22*strip(a+.89,.1);
  float side=pow(abs(dot(N,T)),2.);
  float bevel=abs(dot(N,normalize(vec3(-.45,.9,.32))));
  float blue=strip(R.y-.31,.08)+strip(R.y+.56,.2);
  float reflection=strip(R.y-.7,.09)+.3*strip(R.y+.82,.26)+.72*strip(R.y-.04,.025);
  float base = mix(.1+pow(bevel,3.)*.75+reflection, spec, smoothstep(.72,.98,facing));
  base += grain + .065*side + .18*max(0.,N.y);
  if(copper>.5) {
   float coil = abs(dot(N,T));
   float peak = strip(coil-.36,.12) * .82 + strip(coil-.83,.07)*.55;
   base = .2+.5*max(0.,N.z)+.46*max(0.,N.y)+peak+.4*reflection;
   base *= .76+.17*strip(a,.58);
  }
  vec3 color = tint*base;
  color += (.035+polish*.28)*vec3(.68,.86,1.)*(reflection+rim*blue);
  color += vec3(.08,.75,1.)*charge*(.08+polish*.38)*exp(-6.*abs(r-.27));
  color += vec3(.06,.45,.64)*rim*blue*polish;
  color += polish*(1.-copper*.45)*vec3(.9,.91,1.)*max(0.,base-.85);
  gl_FragColor=vec4(color,1.);
 }`
}

// A single draw call renders the three paths, moving dust and terminal nodes.
// Their origin is the live lens position after the user rotates the rig.
function makeStreams(scene,lens,spot) {
 const data=[],steps=250
 let seed=42
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=-1;i<=1;i++){
  for(let j=0;j<=steps;j++)data.push(j/steps,i,0)
  for(let j=0;j<230;j++)data.push(random(),i,random()-.5)
  data.push(1,i,1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
 const uniforms={origin:{value:new T.Vector3()},fade:{value:0},time:{value:0},size:{value:0},spot:{value:spot}}
 const shader=new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms,
  vertexShader:`
  uniform vec3 origin;
  uniform float size, time;
  varying float strength;
  void main(){
    float k=position.y;
    float noise=position.z;
    bool dotEnd=noise>.75;
    bool dust=!dotEnd && noise!=0.;
    float f=dust?fract(position.x+time*(.17+abs(noise)*.38)):position.x;
    vec2 endP=vec2(1.555-.045*abs(k),k*.29-.13);
    vec2 p=mix(origin.xy,endP,smoothstep(0.,1.,f));
    p.x=mix(origin.x,endP.x,f);
    p.y+=.085*sin(f*6.283+time*1.5+k)*sin(f*3.14159);
    if(dust) p.y+=noise*sqrt(f)*(.25+.38*sin(position.x*107.));
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.,1.);
    strength=dotEnd?1.:dust?.68*(1.-f):.57;
    gl_PointSize=max(1.6,size*(dotEnd?8.:dust?1.05:1.3));
  }`,
  fragmentShader:`
   uniform sampler2D spot;
   uniform float fade;
   varying float strength;
   void main(){
    vec4 sampleColor=texture2D(spot,gl_PointCoord);
    gl_FragColor=vec4(mix(vec3(.05,.76,1.),sampleColor.rgb,strength*strength),fade*strength*sampleColor.a);
   }`
 })
 const paths=new T.Points(geo,shader)
 paths.frustumCulled=false;paths.renderOrder=4;scene.add(paths)
 return (open,t,px)=>{
  paths.visible=open>.48
  if(!paths.visible)return
  const o=uniforms.origin.value.set(0,0,.19)
  lens.localToWorld(o)
  uniforms.fade.value=T.MathUtils.smoothstep(open,.48,.96)*T.MathUtils.smoothstep(o.z,-.5,0)
  uniforms.time.value=t;uniforms.size.value=px/330
 }
}

// Orthographic stage. One unit is the housing radius. Axial offsets are in local z.
export function createCore(canvas) {
 const compact=matchMedia('(pointer: coarse)').matches
 const gl = canvas.getContext('webgl2',{antialias:!compact,alpha:true,powerPreference:'low-power'})
 if (!gl) return null
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:!compact})
 const scene=new T.Scene(), cam=new T.OrthographicCamera(-2,2,2,-2,.01,22)
 cam.position.z=8
 const rig=new T.Group(); scene.add(rig)
 const tau=2*Math.PI
 const charge={value:1}
 const metal=(color,polish,copper=0)=>new T.ShaderMaterial({...surface,uniforms:{
  tint:{value:new T.Color(color).convertLinearToSRGB()},polish:{value:polish},copper:{value:copper},charge
 }})
 const steel=metal(0xaebaca,.8),dark=metal(0x4d5a6b,.43),black=metal(0x1b2432,.12),silver=metal(0xfcf9ef,1),gold=metal(0xff8530,.75,1),bronze=metal(0xda541e,.6,1)
 const unlit=color=>new T.MeshBasicMaterial({color})
 const cyan=unlit(0x34f6ff),white=unlit(0xf4ffff)
 const layers=[]
 function layer(start,end,spin=0){
  const group=new T.Group();rig.add(group);layers.push({group,start,end,spin});return group
 }
 function mesh(group,geo,mat,z,x=0,y=0,rot=0){
   const m=new T.Mesh(geo,mat); m.position.set(x,y,z);m.rotation.z=rot;group.add(m);return m
 }
 function band(g,r,inside,h,z,m,n=1,portion=1,phase=0){
   const s=new T.Shape(),angle=tau*portion/n
   s.absarc(0,0,r,0,angle,false);s.absarc(0,0,inside,angle,0,true);s.closePath()
   const geo=new T.ExtrudeGeometry(s,{depth:h,curveSegments:Math.max(3,Math.ceil(60/n)),bevelThickness:.005,bevelSize:.004,bevelSegments:2})
   for(let i=0;i<n;i++) mesh(g,geo,m,z-h/2,0,0,tau*i/n+phase-angle/2)
 }
 function ring(g,r,t,z,m){mesh(g,new T.TorusGeometry(r,t,10,104),m,z)}
 function repeat(n,cb){for(let i=0;i<n;i++)cb(tau*i/n,i)}
 function box(g,a,r,w,h,d,z,m){return mesh(g,new T.BoxGeometry(w,h,d),m,z,Math.cos(a)*r,Math.sin(a)*r,a)}
 function bolts(g,n,r,z){
  const socket=new T.CylinderGeometry(.024,.024,.014,6).rotateX(Math.PI/2)
  repeat(n,a=>{mesh(g,socket,silver,z,r*Math.cos(a),r*Math.sin(a),a);box(g,a,r,.028,.007,.01,z+.007,black)})
 }
 const back=layer(-.17,-.92)
 band(back,.99,.19,.21,0,black);ring(back,.983,.019,.08,steel)
 ring(back,.991,.008,-.064,dark);ring(back,.991,.012,.022,steel)
 band(back,1,.965,.024,-.011,cyan,9,.52)
 band(back,.982,.39,.05,.13,dark,24,.95);band(back,.94,.84,.03,.162,steel,12,.84)
 ring(back,.78,.017,.18,cyan);ring(back,.44,.02,.17,silver)
 const rim=layer(.018,-.64)
 band(rim,1,.855,.21,0,dark,12,.963);band(rim,.987,.884,.042,.108,steel,12,.92)
 ring(rim,1,.01,.045,silver);ring(rim,1,.01,-.08,cyan);ring(rim,.85,.018,.12,black)
 band(rim,.965,.909,.025,.139,black,6,.37);band(rim,.958,.918,.014,.154,cyan,6,.31)
 bolts(rim,6,.88,.149)
 repeat(72,a=>box(rim,a,1.006,.014,.016,.093,-.023,black))
 const magnets=layer(.02,-.31)
 band(magnets,.779,.45,.11,-.059,black)
 ring(magnets,.705,.014,0,cyan);ring(magnets,.596,.01,.01,cyan)
 band(magnets,.793,.503,.10,.012,black,10,.64,Math.PI/10)
 // Each copper turn has its own raised profile, including the return at the sides.
 const wire=new T.TorusGeometry(.139,.014,8,26).rotateY(Math.PI/2)
 const spool=new T.CylinderGeometry(.122,.122,.354,26).rotateZ(Math.PI/2)
 const contact=new T.CylinderGeometry(.089,.089,.037,24).rotateZ(Math.PI/2)
 const collar=new T.TorusGeometry(.106,.009,6,26).rotateY(Math.PI/2)
 repeat(10,a=>{
   a+=Math.PI/10
   const piece=(shape,material,r)=>mesh(magnets,shape,material,.023,r*Math.cos(a),r*Math.sin(a),a)
   piece(spool,dark,.657)
   piece(collar,steel,.834)
   piece(contact,steel,.841)
   for(let j=-5;j<=5;j++){
    const r=.657+j*.031
    mesh(magnets,wire,j%3===0?bronze:gold,.023,r*Math.cos(a),r*Math.sin(a),a)
   }
   const b=a-Math.PI/10
   box(magnets,b,.661,.33,.078,.245,.02,dark)
   box(magnets,b,.66,.212,.022,.015,.147,cyan)
 })
 const shield=layer(.178,.19)
 band(shield,.895,.807,.09,0,dark);ring(shield,.838,.009,.052,silver)
 band(shield,.93,.778,.064,.048,steel,10,.38);bolts(shield,10,.849,.104)
 band(shield,.858,.844,.012,.089,dark,10,.27)
 ring(shield,.895,.008,.022,steel);ring(shield,.893,.009,-.026,steel)
 band(shield,.52,.36,.13,0,dark);ring(shield,.49,.017,.07,silver);ring(shield,.42,.017,.07,cyan)
 repeat(10,a=>{box(shield,a,.654,.315,.065,.055,.025,steel);box(shield,a,.642,.233,.026,.02,.056,dark)})
 const rotor=layer(.25,.54,.21)
 band(rotor,.499,.34,.085,0,steel,48,.82)
 band(rotor,.449,.348,.1,.017,black,8,.89)
 band(rotor,.421,.39,.028,.065,cyan,8,.78)
 ring(rotor,.354,.015,.07,silver)
 const lens=layer(.3,.93)
 band(lens,.337,.22,.115,0,dark)
 ring(lens,.337,.009,-.04,steel);ring(lens,.337,.008,.027,silver)
 band(lens,.34,.32,.024,-.01,cyan,8,.6)
 ring(lens,.323,.011,.056,steel);ring(lens,.26,.024,.063,cyan)
 band(lens,.29,.207,.042,.075,silver,12,.88)
 mesh(lens,new T.SphereGeometry(.218,40,30),cyan,.07).scale.z=.6
 const heart=mesh(lens,new T.SphereGeometry(.162,40,30),white,.137);heart.scale.z=.58
 const halo=document.createElement('canvas');halo.width=halo.height=256
 const ctx=halo.getContext('2d'),rad=ctx.createRadialGradient(128,128,0,128,128,128)
 for(const [s,col] of [[0,'#ffffff'],[.16,'#aeffff'],[.3,'#25e5ff9c'],[.56,'#00bfff44'],[1,'#00aeff00']])rad.addColorStop(s,col)
 ctx.fillStyle=rad;ctx.fillRect(0,0,256,256)
 const haloMap=new T.CanvasTexture(halo)
 const glow=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}))
 glow.position.z=.184;lens.add(glow)
 const streams=makeStreams(scene,lens,haloMap)
 layers.forEach(({group})=>merge(group))
 let resolution=0
 return function paint(t,open,rx,ry,twist,pulse,pixels){
  // The viewport still sizes the element. Cap only the internal pixel count.
  const px=compact?480:pixels<280?480:768
  if(resolution!==px){renderer.setSize(px,px,false);resolution=px}
  rig.rotation.set(rx+.112*open,ry+1.08*open,twist,'YXZ')
  rig.position.x=.034*open
  rig.scale.setScalar(1.-.095*open)
  for(const {group,start,end,spin} of layers){
   group.position.z=start+(end-start)*open
   group.rotation.z=t*spin+open*end*.45+pulse*spin*3
  }
  glow.scale.setScalar(1.03+.085*Math.sin(t*2.25)+pulse*.95)
  charge.value=1.06+.21*Math.sin(t*2.25)+pulse*3
  streams(open,t,px)
  renderer.render(scene,cam)
 }
}
