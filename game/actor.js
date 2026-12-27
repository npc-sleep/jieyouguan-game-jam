import * as T from 'three'
export function actor(scene){
const pi=Math.PI,{sin,cos,sqrt}=Math
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group,...a),mat=(color,roughness=.46)=>new T.MeshStandardMaterial({color,roughness})
const clay=mat(0xd8d2c9),shell=mat(0xaaaeb1),joint=mat(0x656a70),eye=mat(0x484449,.24),gold=mat(0xc79961),seat=mat(0xca917b)
const sphere=new T.SphereGeometry(1,40,28)
function ball(p,m,x,y,z,a,b=a,c=a){let o=put(p,new T.Mesh(sphere,m),x,y,z);o.scale.set(a,b,c);return o}
// Smooth elliptical cross sections [height, half-width, depth, forward offset]
function form(p,m,rows){
let g=new T.BufferGeometry,v=[],ix=[],N=48
let curves=[1,2,3].map(k=>new T.CatmullRomCurve3(rows.map(a=>new T.Vector3(a[0],a[k]||0,0))).getPoints(rows.length*5))
curves[0].forEach(({x:y,y:w},i)=>{for(let j=0;j<N;j++){
let t=j*2*pi/N,a=i*N+j,b=i*N+(j+1)%N
v.push(w*sin(t),y,curves[1][i].y*cos(t)+curves[2][i].y)
if(i)ix.push(a-N,b-N,a,b-N,b,a)
}})
g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return put(p,new T.Mesh(g,m))}
const root=group(scene),body=group(root),head=group(body,0,1.94,.04)
const ink=new T.ShaderMaterial({side:T.BackSide,vertexShader:`
void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 vec3 n=normalize(normalMatrix*normal);
 p.xy+=n.xy*.0088;
 p.z-=.017;
 gl_Position=projectionMatrix*p;
}`,fragmentShader:`void main(){gl_FragColor=vec4(.878,.655,.58,1.);}`})
function wash(kind){
return new T.ShaderMaterial({uniforms:{kind:{value:kind}},vertexShader:`
varying vec3 P,N;
void main(){P=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`
varying vec3 P,N;
uniform float kind;
float spot(vec3 v){return exp(-dot(v,v));}
void main(){
 vec3 n=normalize(N);
 float a=.07+.18*(1.-n.z)+.12*max(0.,-n.y);
 if(kind==1.)a+=.69*spot((vec3(abs(P.x),P.yz)-vec3(.71,.31,.83))/vec3(.46,.27,.49))+.16*exp(-3.*abs(P.y));
 if(kind==2.)a+=.56*exp(-9.*pow(abs(P.y+1.64),2.))+ .41*smoothstep(2.62,3.2,-P.y);
 if(kind==3.)a+=.105*exp(-7.*P.y*P.y)+.16*exp(-16.*pow(abs(P.y-1.15),2.));
 if(kind==4.)a+=.4*smoothstep(1.,1.45,-P.y);
 if(kind==5.)a+=.388;
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.545);
 vec3 col=mix(vec3(1.,1.,.932),vec3(1.,.804,.789),a);
 col+=.005*sin(P.x*8.+P.y*6.)*sin(P.z*9.-P.y*5.)+.014*(grain-.5);
 gl_FragColor=vec4(col,1.);
}`})}
const face=wash(1),leg=wash(2),skin=wash(3),sleeve=wash(4),pink=wash(5)
const bends=[]
function flex(parent,child,m,rows,span){
 let piece=form(parent,m,rows),g=piece.geometry,attr=g.attributes.position,rest=attr.clone()
 const vec=new T.Vector3(),rot=new T.Quaternion()
 bends.push(()=>{
 for(let i=0;i<attr.count;i+=48){
 let k=Math.min(1,Math.max(0,.5+(child.position.y-rest.getY(i))/span))
 rot.identity().slerp(child.quaternion,k*k*(3-2*k))
 for(let j=i;j<i+48;j++){
 vec.fromBufferAttribute(rest,j).sub(child.position).applyQuaternion(rot).add(child.position)
 attr.setXYZ(j,vec.x,vec.y,vec.z)
 }}
 attr.needsUpdate=true;g.computeVertexNormals()
 })
 piece.frustumCulled=false
}
form(body,skin,[[-.34,0,0],[-.25,.46,.31],[.02,.73,.44],[.42,.66,.421],[1.11,.434,.324],[1.56,.474,.332],[1.68,.422,.27],[1.8,.16,.157],[2.15,.126,.133],[2.18,0,0]])
form(head,face,[[-.032,0,0,.19],[.005,.465,.53,.165],[.103,.723,.768,.115],[.33,.904,.932,.076],[.68,1.185,1.095],[1.13,1.32,1.205,-.04],[1.67,1.278,1.19,-.066],[2.11,1.064,1.035,-.068],[2.45,.683,.688,-.06],[2.595,.308,.32,-.06],[2.63,0,0,-.06]])
head.scale.set(1.087,1.065,1.04)
let limbs=[]
for(let s of [-1,1]){
 let ear=group(head,s*1.158,.702,.218)
 ear.rotation.z=-s*.59;ear.rotation.y=s*.56
 ball(ear,skin,0,0,0,.219,.341,.235)
 const arc=new T.CatmullRomCurve3([new T.Vector3(-s*.107,-.059,.205),new T.Vector3(0,.011,.238),new T.Vector3(s*.092,.022,.216)])
 put(ear,new T.Mesh(new T.TubeGeometry(arc,14,.021,8,false),new T.MeshBasicMaterial({color:0xe6a590})))
 let thigh=group(root,s*.405,0,0),shin=group(thigh,0,-1.64),foot=group(shin,0,-1.69)
 flex(thigh,shin,leg,[[-3.54,0,0],[-3.45,.302,.31],[-3.29,.382,.364],[-2.91,.385,.363],[-2.28,.343,.335],[-1.64,.315,.313],[-.83,.352,.363],[-.18,.364,.38],[.15,.3,.32],[.345,0,0]],1.1)
 form(foot,pink,[[-.32,0,0,.142],[-.296,.27,.393,.142],[-.184,.37,.487,.137],[.014,.389,.462,.095],[.168,.343,.337],[.26,0,0]])
 let arm=group(body,s*.474,1.472),low=group(arm,0,-.78),hand=group(low,0,-.747)
 flex(arm,low,sleeve,[[-1.77,0,0],[-1.67,.206,.153],[-1.473,.224,.186],[-.8,.16,.16],[-.28,.175,.178],[.004,.189,.181],[.161,.119,.123],[.19,0,0]],.74)
 ball(hand,pink,0,-.154,0,.242,.272,.174)
 for(let j=0;j<3;j++)ball(hand,pink,(j-1)*.141,-.316+.041*Math.abs(j-1),.008,.103,.163,.129)
 ball(hand,pink,-s*.182,-.162,.042,.108,.151,.111)
 limbs.push({s,arm,low,hand,thigh,shin,foot})
}
const pieces=[]
root.traverse(o=>{if(o.isMesh&&o.material.isShaderMaterial)pieces.push(o)})
for(const part of pieces){
 const edge=put(part,new T.Mesh(part.geometry,ink))
 edge.frustumCulled=false;edge.renderOrder=1
}
const smooth=x=>x*x*(3-2*x),toward=(x,y,k)=>x+Math.sign(y-x)*Math.min(k,Math.abs(y-x))
// Lowest point on the actual sole for each foot pitch, sampled once.
const sole=[]
for(let i=-25;i<=30;i++){
 const angle=i/100
 let depth=0
 for(const part of limbs[0].foot.children){
  const a=part.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   let y=part.position.y+a.getY(j)*part.scale.y,z=part.position.z+a.getZ(j)*part.scale.z
   depth=Math.max(depth,z*sin(angle)-y*cos(angle))
  }
 }
 sole.push(depth)
}
return (w,q,phase)=>{
let walk=smooth(w),sit=smooth(q),bend=sit*pi/2
let c=cos(phase),u=sin(phase),lean=.115*sit+.29*sin(pi*sit)+.21*sit*sin(pi*sit)+.024*walk
body.rotation.set(lean,-.105*c*walk,.021*u*walk)
head.rotation.set(-lean*.61+.153*sit,-body.rotation.y*.75,0)
const drop=walk*(.018+.106*cos(phase-.19)**2+.023*Math.max(0,cos(2*phase+.72))**4)
root.position.set(.075*u*walk,2.01+1.64*cos(bend)-drop,-1.64*sin(bend))
for(let {s,arm,low,hand,thigh,shin,foot,shadow} of limbs){
// One stride from heel contact through toe-off and recovery.
let t=((phase/(2*pi)+(s<0?.5:0))%1+1)%1
const key=(a,b)=>smooth(Math.max(0,Math.min(1,(t-a)/(b-a))))
const forward=walk*(.89-3.56*t+3.56*key(.543,1))
const roll=walk*(-.195*(1-key(0,.105))+.225*(key(.415,.59)-key(.59,.79))-.195*key(.8,.98))
const clearance=walk*.098*(key(.54,.72)-key(.72,1))
const index=roll*100+25, n=Math.floor(index)
const height=3.33-drop-clearance-(sole[n]+(sole[n+1]-sole[n])*(index-n)-sole[25])
const knee=Math.acos(Math.min(1,(height*height+forward*forward-1.64**2-1.69**2)/(2*1.64*1.69)))
const hip=-Math.atan2(forward,height)-Math.atan2(1.69*sin(knee),1.64+1.69*cos(knee))
thigh.rotation.set(-bend+hip,0,-s*(.004*sit+.003*walk))
shin.rotation.x=bend+knee
foot.rotation.x=roll-hip-knee
let swing=s*cos(phase-.09)
arm.rotation.order='ZXY'
arm.rotation.set(-.048+(.055+.38*swing)*walk-.24*sit-lean,0,s*(.34-(.152-.075*(1-swing*swing))*walk-.38*sit))
low.rotation.set(-.064-walk*(.112-.086*swing)-.84*sit,0,s*(.048-.126*sit))
hand.rotation.set(-.11+.32*sit+.085*walk,0,s*(.08-.05*walk-.14*sit))
}
for(const deform of bends)deform();return root.position.y}
}