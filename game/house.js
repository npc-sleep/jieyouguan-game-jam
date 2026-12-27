import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,200),r=new T.WebGLRenderer({alpha:true,antialias:true}),el=r.domElement
document.body.append(el)
r.setPixelRatio(Math.min(devicePixelRatio,2))
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const ctl=new OrbitControls(cam,el);ctl.enablePan=false;ctl.maxPolarAngle=1.49;ctl.minZoom=.55;ctl.maxZoom=5
scene.add(new T.HemisphereLight(0xfffaf1,0xe6cfba,1.92))
const sun=new T.DirectionalLight(0xfff1dc,1.83);sun.position.set(-10,25,12);sun.target.position.set(8,0,5);scene.add(sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:70});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadowMapAutoUpdate=false;r.shadowMap.autoUpdate=false
const levels=[0,1,2].map(()=>{let g=new T.Group;scene.add(g);return g}),zones=[],cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,1),tube=new T.CylinderGeometry(.5,.5,1,24)
let g,L=1,seed=43
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const oak=0xba8351,cream=0xffefd4,dark=0x493c32,green=0x798457,tile=0xd7c7af,white=0xfffaf0,glass=0x91b4b5
const maps={}
function texture(kind){
 if(maps[kind])return maps[kind]
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(512,512)
 const rows=Array.from({length:512},()=>rand()),noise=Array.from({length:65536},()=>rand())
 function n(x,y,k){let i=x/k|0,j=y/k|0,a=x/k-i,b=y/k-j,m=512/k,f=(u,v)=>noise[(u%m)+(v%m)*m]
 return (1-b)*((1-a)*f(i,j)+a*f(i+1,j))+b*((1-a)*f(i,j+1)+a*f(i+1,j+1))}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 let p=(y*512+x)*4,t=y+4*Math.sin(x*.02454+y*.018)+2*Math.sin(x*.06136+y*.04),v
 if(kind==='grass')v=120+65*n(x,y,64)+36*n(x,y,16)+27*n(x,y,4)+55*rand()
 else if(kind==='cloth')v=198+35*rand()+10*(x%2+y%2)
 else {v=203+28*rows[Math.floor(t+512)%512]+10*Math.sin(t*1.4)+17*rand()
 if(kind==='floor'){let row=y>>5,u=(x+Math.floor(rows[row]*490))%256;v+=28*rows[row*2+(u>x%256?1:0)]-12;if(y%32===0||u===0)v-=49}}
 data.data.set([v,v,v,255],p)
 }
 ctx.putImageData(data,0,0);let tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return maps[kind]=tex
}
const carpet=0xdac6a7,brass=0xac803c,linen=0xf9eddb
function surface(m,kind,w,d){
 let map=texture(kind).clone();map.repeat.set(w,d);map.needsUpdate=true
 m.material.map=map;m.material.bumpMap=map;m.material.bumpScale=.035
}
function local(x,z,a,fn){let p=g;g=new T.Group;g.mats=p.mats;p.add(g);g.position.set(x,0,z);g.rotation.y=a;fn();g=p}
function door(x,z,a,w=.95){
 local(x,z,a,()=>{b(w/2,0,0,w,.075,1.61);for(let side of [-1,1]){
 b(w*.5,side*.044,.12,w*.83,.017,1.39,0xc48c58);b(w*.83,side*.084,.81,.055,.09,.17,brass);b(w*.775,side*.129,.91,.16,.03,.035,dark)}
 b(0,0,0,.095,.12,1.66,dark)})
}
function sink(x,z){
 b(x,z,.952,.67,.44,.022,0x72695d);b(x,z,.976,.56,.34,.014,0xa6a097)
 b(x,z-.24,.95,.039,.039,.32,dark,tube);b(x,z-.143,1.25,.04,.22,.04,dark)
}
function rug(x,z,w,d){
 let m=b(x,z,.009,w,d,.034,carpet);surface(m,'cloth',w,d)
 for(let s of [-1,1]){b(x+s*(w/2-.09),z,.044,.022,d-.16,.004,0x987655);b(x,z+s*(d/2-.09),.044,w-.16,.022,.004,0x987655)}
}
function meal(x,z){
 for(let i of [-1,1])for(let j of [-.8,0,.8]){
 let X=x+i*.303,Z=z+j
 b(X,Z,.824,.31,.31,.026,white,tube);b(X,Z,.85,.217,.217,.008,tile,tube);b(X-i*.16,Z-.18,.83,.098,.098,.15,glass,tube)
 for(let s of [-1,1])b(X,Z+s*.185,.83,.21,.016,.016,brass)
 }
}
function decorate(){
 const use=name=>g=zones.find(q=>q.name===name)
 use('客厅')
 for(let i=0;i<4;i++){
 soft(6+i*.9,6.32,.49,.86,.26,.56,linen).rotation.x=-.18
 soft(9,7.42+i*.81,.49,.28,.77,.56,linen).rotation.z=-.18
 }
 for(let [x,z,a,c] of [[6.18,6.64,.23,green],[6.56,6.59,-.22,carpet],[8.5,6.78,.67,green],[8.61,7.3,1.2,white]]){
 let m=soft(x,z,.51,.51,.24,.49,c);m.rotation.set(-.32,a,.23)}
 for(let i=0;i<11;i++){soft(8.4+i*.071,9.66,.54,.084,.88,.048,carpet);soft(8.4+i*.071,10.075,.14,.083,.055,.45,carpet)}
 b(3.83,8.65,.05,.58,3.49,.36);plant(3.85,7.28,.42,.68)
 for(let i=0;i<3;i++)b(6.81,8.55,.53+i*.036,.39,.28,.035,[green,oak,white][i]).rotation.y=.22
 b(7.49,8.24,.52,.16,.16,.17,white,tube)
 use('开放厨房');sink(4.24,3);sink(4,.55)
 b(2.4,2.22,.96,.63,1.35,.029,0x262322)
 for(let z of [1.87,2.56])for(let x of [2.24,2.55])b(x,z,.995,.246,.246,.017,0x59514a,tube)
 for(let x of [3.75,4.44,5.12]){b(x,3.75,.08,.64,.03,.72,0xc68c56);b(x,3.78,.7,.26,.04,.027,dark)}
 for(let x of [3.78,4.44,5.1]){b(x,4.1,.61,.5,.5,.061,carpet,tube)}
 use('餐厅');meal(6.85,2.85);door(6,0,.87);door(8,0,2.27)
 use('储物间');wall(.39,3.66,.78,.15);wall(1.86,3.66,.28,.15);door(1.72,3.66,-2.03)
 use('洗衣房');door(1.12,6.4,-2.17);b(1.88,6.65,1.21,1.35,.05,.06,dark)
 for(let i=0;i<4;i++)b(1.52+i*.23,6.72,.52,.2,.14,.65,i%2?linen:carpet)
 use('门厅');for(let x of [10.11,11.92])plant(x,11.34,0,.9)
 b(11,11.44,-.28,2.61,.92,.287,tile);b(11,12,-.28,1.8,.39,.17,tile);b(11,11.41,.01,1.04,.52,.026,0x976839)
 for(let i=0;i<2;i++){
 use(i?'客卧二':'客卧一');door(12,i?2.56:8.44,i?-2.24:2.24)
 for(let j=0;j<4;j++){let z=(i? .49:7.95)+j*.49;b(12.69,z,.06,.03,.47,1.35,0xc19162);b(12.73,z+.15,.51,.036,.023,.46,brass)}
 use(i?'客卫二':'客卫一');let z=i?3.7:5.5
 wall(12,z+.39,.14,.78);door(12,z+.78,-.98)
 }
 use('主卧内卫');door(2,3.4,-.91);plant(.49,.42,0,.7)
 use('主卧');door(5.6,6.8,-.79,1.17)
 use('客卫');wall(5.84,4.5,.46,.14);wall(7.32,4.5,.46,.14);door(6.1,4.5,.86)
 use('书房内');b(12.75,2.94,.85,.66,.44,.038,0x595149);b(12.75,3.16,.87,.66,.04,.46,dark).rotation.x=.22
 plant(11.11,1.3,0,1.35);b(13.62,3,.85,.06,.06,.51,dark,tube);b(13.62,3,1.29,.32,.32,.15,dark,tube)
 for(let i=0;i<6;i++)b(10.55+i*1.06,.44,0,.055,.49,2.26)
 use('楼梯');for(let i=0;i<9;i++){b(8.55,4.4-i*.36,.17*(i+1),1,.07,.044,0xdaaa70);b(9.6,1.53+i*.36,1.53+.17*(i+1),1,.07,.044,0xdaaa70)}
 for(let i=0;i<17;i++)b(8.08+i*.125,.29,1.52,.053,.073,1.04,dark)
 b(9.08,.29,2.56,2.1,.095,.073)
 use('楼梯口');for(let x of [8,10]){for(let i=0;i<19;i++)b(x,.45+i*.21,0,.035,.035,.93,dark);b(x,2.4,.93,.1,4,.079)}
 use('通长阳台');for(let x of [.06,15.94])local(x,10.2,1.57,()=>win(0,0,1.6,1))
}

function zone(name,x,z,w,d,c=0xe4ba89,y=0){
 g=new T.Group;levels[L].add(g);zones.push(g)
 g.name=name;g.pt=new T.Vector3(x+w/2,.6,z+d/2);g.mats=new Map;g.label=document.body.appendChild(document.createElement('span'));g.label.textContent=name
 if(w){
 let m=b(x+w/2,z+d/2,y-.32,w,d,.32,c)
 if(c===0xe4ba89||c===oak)surface(m,'floor',w/4,d/3.6)
 if(c===green||c===0x849454)surface(m,'grass',w/6,d/6)
 }
}
function b(x,z,y,w,d,h,c=oak,geo=cube){
 if(!g.mats.has(c))g.mats.set(c,new T.MeshStandardMaterial({color:c,map:c===oak?texture("wood"):[carpet,linen].includes(c)?texture("cloth"):null,roughness:c===glass?.18:.78,transparent:c===glass,opacity:c===glass?.32:1}))
 let m=new T.Mesh(geo,g.mats.get(c));m.position.set(x,y+h/2,z);m.scale.set(w,h,d);m.castShadow=c!==glass;m.receiveShadow=true;g.add(m);return m
}
function soft(x,z,y,w,d,h,c=cream){let m=b(x,z,y,1,1,1,c,new RoundedBoxGeometry(w,h,d,3,.105));m.position.set(x,y+h/2,z);return m}
function wall(x,z,w,d,h=1.52){b(x,z,0,w,d,h,cream);b(x,z,h,w,d,.045,dark)}
function win(x,z,w,h=1.48){b(x,z,0,w,.036,h,glass);b(x,z,.034,w,.23,.054,tile);for(let s of [-1,1]){b(x+s*w/2,z,0,.085,.155,h,dark);b(x+s*.064,z+.055,.69,.022,.052,.21,brass)};for(let y of [0,h])b(x,z,y,w,.09,.07,dark);for(let i=0;i<=Math.ceil(w/1.4);i++)b(x-w/2+w*i/Math.ceil(w/1.4),z,0,.05,.08,h,dark)}
function facade(a,e,z){let w=e-a,x=(a+e)/2;for(let s of [-1,1])wall(x+s*w*.41,z,w*.18,.16);win(x,z,w*.64)}
function plant(x,z,y=0,s=1){b(x,z,y,.42*s,.42*s,.45*s,tile,tube);for(let i=0;i<9;i++)b(x+Math.sin(i*7)*.21*s,z+Math.cos(i*7)*.21*s,y+.36*s,.22*s,.2*s,(.38+rand()*.5)*s,green,ball).rotation.z=Math.sin(i)*.6}
function chair(x,z,a=0,c=green){let p=g;g=new T.Group;p.add(g);g.mats=p.mats;g.position.set(x,0,z);g.rotation.y=a;soft(0,0,.1,.85,.83,.4,c);soft(0,-.36,.4,.85,.18,.56,c);for(let s of [-1,1])soft(s*.36,0,.38,.15,.76,.32,c);g=p}
function table(x,z,s=1){b(x,z,0,.43*s,.43*s,.43,oak,tube);b(x,z,.43,s,s,.09,oak,tube);b(x,z,.414,s*.97,s*.97,.021,dark,tube);plant(x,z,.52,.44)}
function dining(x,z){b(x,z,.72,1,2.4,.1);for(let s of [-1,1])for(let j of [-.8,0,.8]){soft(x+s*.75,z+j,.38,.48,.51,.1,linen);for(let a of [-1,1])for(let k of [-1,1])b(x+s*.75+a*.18,z+j+k*.18,0,.05,.05,.39);b(x+s*.97,z+j,.4,.09,.51,.48);if(j)b(x+s*.36,z+j*.95,0,.08,.08,.72)}plant(x,z,.82,.55)}
function bed(x,z,s,c){rug(x,z,3.21,2.94);for(let i of [-1,1]){soft(x+s*.61,z+i*.47,.83,.28,.73,.25,c).rotation.z=s*.32;b(x-s*.6+i*.195,z,.845,.023,2.03,.012,white)};b(x,z,.05,2.45,2,.31);soft(x,z,.36,2.45,2,.32,white);soft(x-s*.31,z,.66,1.88,2.04,.13);soft(x-s*.6,z,.78,.55,2.05,.06,c);b(x+s*1.23,z,0,.14,2.1,1.1);for(let i of [-1,1]){soft(x+s*.86,z+i*.49,.68,.53,.82,.18,white);b(x+s,z+i*1.34,0,.55,.55,.52);b(x+s,z+i*1.34,.52,.09,.09,.32,dark,tube);b(x+s,z+i*1.34,.79,.36,.36,.31,0xffdfa2,new T.CylinderGeometry(.39,.5,1,32));b(x+s,z+i*1.34,.523,.21,.21,.057,brass,tube)}}
function bath(x,z){b(x,z,0,.85,.58,.78);b(x,z,.78,.9,.6,.09,white);b(x,z,.87,.53,.38,.03,tile);soft(x+1,z,0,.53,.78,.5,white);b(x+1,z-.32,.38,.55,.2,.43,white);b(x+1.61,z,.01,.04,1.32,1.67,glass);b(x+2.23,z-.36,.02,.04,.04,1.57,dark);b(x+2.23,z-.21,1.55,.25,.36,.06,dark)}
zone('客厅',3.4,5,6.6,6);facade(3.4,10,11);wall(3.4,8.7,.16,4.6);b(3.55,8.6,.4,.12,2.6,1.13,0x292620)
rug(7,8,5,4.3)
for(let i=0;i<4;i++){soft(6+i*.92,6.55,.06,.94,1,.47);soft(8.76,7.5+i*.83,.06,1,.86,.47);soft(6+i*.92,6.1,.35,.94,.22,.62);soft(9.19,7.5+i*.83,.35,.22,.86,.62)}
chair(5,7,-.9);chair(5,9,-2.2);table(7.1,8.25,1.45);plant(4,10)
zone('门厅',10,5,2,6);wall(10.27,11,.54,.16);wall(11.8,11,.4,.16);door(10.54,11,1.79);g.children.at(-1).scale.y=1.31
zone('洗衣房',0,6.4,3.4,4.6,tile);facade(0,3.4,11);wall(0,8.7,.16,4.6);wall(2.25,6.4,2.3,.14)
for(let x of [1.45,2.32]){b(x,9,0,.84,.74,.9,white);b(x,9.4,.13,.57,.1,.57,dark,tube).rotation.x=1.57}b(1.64,9,.91,2.3,.85,.09,cream);plant(.6,8)
zone('储物间',0,0,2,6.4);b(2.7,5.7,-.32,1.4,1.4,.32,0xe4ba89);wall(0,3.2,.16,6.4);facade(0,2,0);wall(2,2.2,.15,4.4);for(let y of [.1,.64,1.18]){b(1,1,y,1.9,.55,.08);for(let x of [.4,1,1.6])b(x,1,y+.08,.34,.34,.36,tile,tube)}
zone('开放厨房',2,0,4,5);facade(2,6,0)
for(let [x,z,w,d] of [[2.4,2.5,.8,5],[4.3,.55,3,.8],[4.45,3,2,1.48]]){b(x,z,0,w,d,.85);b(x,z,.85,w,d,.1,cream)}
plant(5.1,3,.96,.55);for(let i=0;i<3;i++)b(3.78+i*.66,4.1,0,.49,.49,.62,oak,tube)
zone('餐厅',6,0,2,5);dining(6.85,2.85)
zone('楼梯',8,0,2.12,5)
wall(8.36,0,.72,.16);win(9.37,0,1.3);wall(10.07,0,.1,.16)
for(let i=0;i<9;i++){b(8.55,4.25-i*.36,0,.96,.36,.17*(i+1));b(9.6,1.37+i*.36,0,.96,.36,1.53+.17*i)}b(9.08,.68,0,2.05,1,1.53)
zone('后院通道',10.12,0,1.88,5)
g.pt.set(11.06,1.03,.27)
for(let i=0;i<4;i++)b(11.06,-.25-i*.5,-.30,1.66,.492,.30,tile)
// Full opening at the end of the hall. No sill, wall or glazing crosses the path.
wall(10.23,0,.22,.16);wall(11.89,0,.22,.16)
for(const x of [10.38,11.74])b(x,0,0,.08,.155,2.2,dark)
b(11.06,0,2.16,1.44,.155,.085,dark)
b(11.06,0,.001,1.28,.165,.012,0x957e63)
local(11.695,-.087,1.02,()=>{
 const W=1.26,H=2.13
 const pane=b(W/2,0,.112,W-.095,.032,H-.17,glass)
 pane.material.opacity=.56
 for(const x of [.028,W-.028])b(x,0,.018,.056,.071,H,dark)
 b(W/2,0,.018,W,.074,.102,dark)
 b(W/2,0,H-.04,W,.074,.058,dark)
 for(const side of [-1,1]){
  for(const y of [.81,1.21])b(W-.13,side*.065,y,.029,.10,.029,brass)
  b(W-.13,side*.113,.81,.029,.029,.43,brass,tube)
 }
})

for(let i=0;i<2;i++){
let z=i?0:7.3;zone(i?'客卧二':'客卧一',12,z,4,3.7);facade(12,16,i?0:11);wall(16,z+1.85,.16,3.7);wall(12,z+(i?1.28:2.42),.16,2.56);bed(14.35,z+1.85,1,i?green:0xb36541);b(12.4,z+(i?1.25:2.45),0,.55,2,1.46)
z=i?3.7:5.5;zone(i?'客卫二':'客卫一',12,z,4,1.8,tile);wall(14,z,4,.14);if(!i)wall(14,7.3,4,.14);wall(16,z+.9,.16,1.8);bath(13,z+.83)}
L=2
zone('主卧',0,3.4,5.6,6);wall(0,6.4,.16,6);wall(5.6,5.1,.14,3.4);wall(5.6,8.7,.14,1.4);facade(0,5.6,9.4);bed(1.65,6.65,-1,green);chair(4.6,8.5,2.35,cream);plant(4.55,4.35,0,1.38);b(5.22,5.1,0,.55,2.8,1.45)
zone('主卧内卫',0,0,5.6,3.4,tile);facade(0,5.6,0);wall(0,1.7,.16,3.4);wall(1,3.4,2,.14);wall(4.3,3.4,2.6,.14);bath(2.63,1.34);
zone('客卫',5.6,0,1.95,4.5,tile);facade(5.6,7.55,0);for(let x of [5.6,7.55])wall(x,2.25,.14,4.5);soft(7,3,0,.64,.8,.5,white);b(6,2.7,0,.5,.91,.82);win(6.56,1.8,1.82)
zone('楼梯口',7.55,0,2.85,4.5,dark);wall(8.98,0,2.85,.16);for(let i=0;i<10;i++)b(9,4.26-i*.38,-.02,2,.38,.025, i%2?oak:0xa37342);for(let x of [8,10])b(x,2.4,0,.08,4,.1)
// The shell blocks the picking ray but belongs to neither selectable interior.
const studyShell=new T.Group()
studyShell.mats=new Map()
levels[2].add(studyShell)
g=studyShell
wall(10.4,2.25,.24,4.5);wall(13.2,0,5.6,.17);wall(16,2.25,.16,4.5);
zone('书房内',10.4,0,5.6,4.5)
 // Solid study partition with a single closed timber door.
wall(11.45,4.5,2.1,.16);wall(14.8,4.5,2.4,.16)
door(12.5,4.5,0,1.1);b(13.6,4.5,0,.068,.16,1.64,dark)
b(13.2,.23,0,5.4,.2,2.24,dark)
for(let j=0;j<4;j++){b(13.2,.46,j*.55,5.4,.49,.07);for(let i=0;i<39;i++)b(10.66+i*.133,.49,j*.55+.07,.12,.32,.25+rand()*.22,[tile,oak,green,cream,dark][i%5])}
b(12.8,3,.74,2.56,.95,.1);for(let x of [11.68,13.92])b(x,3,0,.16,.89,.76);chair(12.8,2,0,dark);chair(15,3,-1,cream);plant(12,3,.84,.53)
zone('楼厅',5.6,4.5,4.8,4.9);win(8,9.4,4.8)
g=studyShell
wall(16,6.95,.16,4.9);wall(13.2,9.4,5.6,.24)
// Closed entry next to the stair landing, from z=5.18 to 6.28.
wall(10.4,4.84,.24,.68);wall(10.4,7.84,.24,3.12)
door(10.4,5.18,-Math.PI/2,1.1);b(10.4,6.28,0,.24,.068,1.64,dark)
for(const m of studyShell.mats.values())m.color.multiplyScalar(.235)
zone('书房外',10.4,4.5,5.6,4.9)
zone('通长阳台',0,9.4,16,1.6,tile);win(8,11,16,1);chair(7,10.2,1.57,cream);chair(9,10.2,-1.57,cream);table(8,10.2,.76);for(let x of [1,15])plant(x,10.2)
L=0
zone('前院草坪',-2,11,12.25,8,green,-.28);zone('东侧草坪',11.75,11,6.25,8,green,-.28)
zone('步行入口',10.25,11,1.5,8,green,-.28)
for(let i=0;i<10;i++)b(11,11.5+i*.78,-.28,1.25,.61,i? .06:.28,tile)
zone('菜圃与香草园',-2,0,2,11,green,-.28)
for(let j=0;j<5;j++){b(-1.45,1+j*2,-.28,1,1.74,.27);for(let k=0;k<8;k++)b(-1.66+k%2*.43,.42+Math.floor(k/2)*.39+j*2,0,.43,.42,.49,k%3?0x659533:0x99ae38,ball)}
zone('侧院步道',16,0,2,11,green,-.28)
for(let i=0;i<14;i++){b(16.6,.42+i*.77,-.28,.65,.57,.06,tile);let side=g;g=zones.at(-2);b(-.51,.42+i*.77,-.28,.65,.57,.06,tile);g=side}
zone('后院',-2,-7,20,7,green,-.3);g.pt.set(9.6,.1,-1.05)


for(let i=0;i<3;i++)b(7,-.38-i*.69,-.3,1.25,.56,.08,tile)
for(let i=0;i<92;i++){
for(let [x,z] of [[-2+i*.218,-7],[-2+i*.218,19],[-2,-7+i*.284],[18,-7+i*.284]]){
b(x,z,-.3,.11,.11,.95,cream)
}}
zone('后院休闲区',2,-5.6,10.4,3.6,oak)
const matRound=new T.CylinderGeometry(.5,.5,1,72)
const woven=b(7.2,-3.8,.004,3.38,3.38,.033,0xd6b990,matRound)
surface(woven,'cloth',2,2)
for(let i=0;i<22;i++){
 const radius=1.64-i*.061
 b(7.2,-3.8,-.462,1,1,1,i%4?0xdabe97:0xb79670,new T.TorusGeometry(radius,.008,5,80)).rotation.x=Math.PI/2
}
function armchair(x,a){
 local(x,-4.1,a,()=>{
  b(0,0,.045,.84,.84,.17,0x886644,matRound)
  soft(0,0,.13,1.02,.97,.27,linen)
  soft(0,.089,.33,.87,.8,.234,linen)
  soft(0,-.37,.31,1,.28,.76,linen).rotation.x=-.12
  for(let s of [-1,1]){
   soft(s*.461,.005,.232,.202,.952,.449,linen)
   soft(s*.446,-.21,.524,.222,.57,.33,linen).rotation.x=.39
  }
  soft(0,-.175,.535,.623,.212,.367,green).rotation.x=-.31
 })
}
armchair(6.21,.82);armchair(8.19,-.82)
b(7.2,-3.32,.044,.85,.85,.338,0x956239,matRound)
b(7.2,-3.32,.38,1.045,1.045,.094,0xbe8751,matRound)
plant(7.04,-3.49,.474,.48)
for(let x of [7.02,7.39]){
 b(x,-3.18,.474,.178,.178,.019,white,tube)
 b(x,-3.18,.493,.116,.116,.102,cream,tube)
 b(x,-3.18,.595,.093,.093,.006,0x724424,tube)
}
plant(9.54,-4.16,.002,1.64)

zone('树荫吊床',13,-5.9,4.5,3.9,0x849454,-.27)
for(let i=0;i<24;i++)b(14+i*.12,-4,.49+.006*(i-12)**2,.14,.9,.07,cream)
function garden(){
 const sets=new Map(),dummy=new T.Object3D()
 function leaf(x,y,z,w,h,d,c){
 if(!sets.has(g))sets.set(g,[])
 dummy.position.set(x,y,z);dummy.rotation.set(rand()-.5,rand()*6,rand()-.5);dummy.scale.set(w,h,d);dummy.updateMatrix()
 sets.get(g).push([dummy.matrix.clone(),new T.Color(c).multiplyScalar(.68+rand()*.54)])
 }
 const use=name=>g=zones.find(q=>q.name===name)
 for(let side=0;side<4;side++){
 for(let i=0;i<84;i++){
 let t=i/84,x=side<2?-1.7+19.4*t:side===2?-1.82:17.58,z=side<2?side===0?18.46:-6.4:-6.4+24.8*t
 if(side===0&&Math.abs(x-11)<1.13)continue
 use(z>11?x<11?'前院草坪':'东侧草坪':z<0?'后院':side===2?'菜圃与香草园':'侧院步道')
 let size=.31+rand()*.65,flower=[0xf3dfab,0xd98093,0x9877c1,0xfff9e1,0xeaac79][Math.floor(i/6)%5]
 if(side===2&&z>0&&z<11)continue
 for(let j=0;j<13;j++){
 let X=x+rand()*.54-.27,Z=z+rand()*.59-.29
 leaf(X,-.19+size*.24,Z,.25,size,.24,j%2?0x668537:0x98a839)
 if(i%5<3)leaf(X,size*.56-.19+rand()*.21,Z,.135,.16,.13,flower)
 }
 }}
 for(let [x,z,k] of [[14,-4,0],[16.8,-4,0],[.1,16,9],[.2,-4,6]]){
 use(k===9?'前院草坪':k?'后院':'树荫吊床')
 b(x,z,-.3,.19,.19,2.8,0x79512c,tube)
 for(let i=0;i<14;i++){
 let a=i*2.4,s=.48+rand()*.87,dx=Math.cos(a)*s,dz=Math.sin(a)*s,y=2.2+rand()*1.25
 let m=b(x+dx/2,z+dz/2,0,.085,.085,Math.hypot(s,y-1),0x805939,tube);m.position.y=(y+1)/2;m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,y-1,dz).normalize())
 for(let j=0;j<63;j++){
 let u=rand()*2-1,v=rand()*2-1,h=rand()*2-1
 if(u*u+v*v+h*h>1)continue
 leaf(x+dx+u*.74,y+h*.81,z+dz+v*.73,.48,.37,.52,k===9?(j%4?0xdf8291:0xffc8ba):j%3?0x73942e:0xabb348)
 }}
 }
 use('菜圃与香草园')
 for(let i=0;i<5;i++){
 let z=1+i*2
 for(let s of [-1,1]){b(-1.45+s*.47,z,-.08,.07,1.8,.22);b(-1.45,z+s*.84,-.08,1,.08,.22)}
 for(let j=0;j<80;j++)leaf(-1.45+(rand()-.5)*.74,.23+rand()*.18,z+(rand()-.5)*1.48,.15,.31,.14,i%2?0xa8bf44:0x4b892f)
 }
 use('后院休闲区')
 const savedSeed=seed
 function pot(x,z,s,bloom){
  const h=s*.57
  b(x,z,0,s,s,h,0xcdaa87,new T.CylinderGeometry(.49,.36,1,32))
  b(x,z,h-.05,s,s,.074,0xf1dbc0,tube)
  b(x,z,h+.025,s*.88,s*.88,.012,0x503b28,tube)
  for(let i=0;i<64;i++){
   const a=i*2.4,r=Math.sqrt(rand())*.52,dx=Math.cos(a)*r,dz=Math.sin(a)*r
   const y=h+s*(.21+(.53-r)*(bloom?.6:1.47))
   leaf(x+s*dx,y,z+s*dz,.24*s,s*(bloom?.46:.85),.34*s,[0x457049,0x809446,0xabc363,0x647e37][i%4])
   if(bloom&&i%4===0){
    const X=x+s*dx,Z=z+s*dz,H=y+s*(.24+rand()*.14)
    for(let j=0;j<5;j++)leaf(X+.072*s*Math.cos(j*1.257),H,Z+.072*s*Math.sin(j*1.257),.119*s,.107*s,.132*s,bloom)
    leaf(X,H+s*.046,Z,.074*s,.078*s,.074*s,0xffc754)
   }
  }
 }
 for(const [x,z,s,c] of [[2.83,-4.68,1.11,0],[3.96,-4.69,.86,0xfff5de],[3.35,-3.69,.93,0xf08f9e],[2.62,-2.93,.69,0xb8a3ff],[4.23,-3.39,.56,0],[11.54,-4.65,1,0],[10.6,-4.48,.73,0xf4a7ad],[11.27,-3.53,.95,0xfff7db],[11.83,-2.79,.58,0],[10.43,-3.18,.72,0xb89bea]])pot(x,z,s,c)
 seed=savedSeed

 for(let [q,items] of sets){
 let mat=new T.MeshStandardMaterial({color:white}),mesh=new T.InstancedMesh(new T.IcosahedronGeometry(.5,0),mat,items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mesh.receiveShadow=true;q.add(mesh);q.mats.set(0xfffffe,mat)
 }
 use('步行入口');for(let x of [10.24,11.76])b(x,19,-.29,.17,.17,1.26,cream)
 for(let y of [0,.49])b(11,19,y,1.56,.09,.085,cream)
 for(let i=0;i<10;i++)b(10.34+i*.147,19,-.25,.09,.08,1.07-.013*(i-4.5)**2,cream)
}
decorate();garden()

function finishing(){
 const use=name=>g=zones.find(q=>q.name===name)
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const ct=cv.getContext('2d'),grad=ct.createRadialGradient(64,64,4,64,64,64)
 grad.addColorStop(0,'rgba(53,28,12,.55)');grad.addColorStop(.59,'rgba(53,28,12,.31)');grad.addColorStop(1,'rgba(53,28,12,0)')
 ct.fillStyle=grad;ct.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false})
 function shadow(x,z,w,d,y=.052){
 let m=new T.Mesh(new T.PlaneGeometry(w,d),shade);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);g.add(m)
 }
 use('客厅');shadow(7.1,8.25,2.2,2.2);shadow(7.4,6.55,5.6,1.85);shadow(8.75,8.31,1.85,5.4);for(let z of [7,9])shadow(5,z,1.65,1.65)
 use('餐厅');shadow(6.85,2.85,3.8,3.9,.012)
 use('开放厨房');shadow(4.45,3.17,3.72,3.36,.013)
 use('主卧');shadow(1.8,6.65,4.1,3.76);shadow(4.6,8.5,1.5,1.5,.01)
 use('后院休闲区');shadow(6.21,-4.1,1.67,1.64);shadow(8.19,-4.1,1.67,1.64);shadow(7.2,-3.32,1.42,1.42);shadow(9.54,-4.16,1.19,1.19,.009)
 use('书房内');shadow(12.8,2.8,4,2.75,.01);shadow(15,3,1.87,1.87,.01)
 for(let i=0;i<2;i++){use(i?'客卧二':'客卧一');shadow(14.3,i?1.85:9.15,4.08,3.57)}
 use('主卧内卫')
 b(1.1,1.44,.02,1.74,.94,.59,white,new T.CylinderGeometry(.5,.43,1,48));b(1.1,1.44,.61,1.49,.71,.024,0xcbbfb1,tube)
 b(1.1,.88,.05,.05,.05,.84,brass,tube);b(1.1,.96,.87,.06,.22,.04,brass)
 for(let [name,x,z] of [['主卧内卫',2.63,1.34],['客卫一',13,6.33],['客卫二',13,4.53]]){
 use(name);b(x,z-.23,.87,.04,.04,.23,brass,tube);b(x,z-.16,1.08,.04,.16,.04,brass)
 b(x+1,z,.5,.48,.6,.058,white,tube);b(x+1,z,.558,.321,.408,.013,tile,tube)
 b(x+1.61,z,.03,.025,.025,1.68,dark);b(x+1.61,z,1.68,.033,1.32,.025,dark)
 }
 use('洗衣房');for(let x of [1.45,2.32]){
 for(let [sz,c,z] of [[.62,0x99948c,9.41],[.52,0x242525,9.445],[.38,0x505155,9.47]]){
 let m=b(x,z,0,sz,.05,sz,c,tube);m.scale.set(sz,.05,sz);m.rotation.x=1.57;m.position.y=.408}
 b(x,9.38,.75,.59,.047,.108,dark)}
 use('通长阳台');for(let x of [1.68,14.31]){plant(x,10.5,0,.72);plant(x+.38,10.29,0,.49)}
 use('楼梯口');for(let i=0;i<15;i++)b(8.04+i*.136,.46,0,.036,.036,1.1,dark)
 b(9,.46,1.09,2.05,.08,.08)
}
finishing()

let mode=0,lock=null,hover=null,show=false,start,dirty=true
const nav=document.querySelector('nav'),info=document.querySelector('aside'),ray=new T.Raycaster
const lightPoint={value:new T.Vector3()},lightRadius={value:0},lightLevel={value:-1},pointer=new T.Vector2()
let queued=false,outline=null
// Only shaded fragments on the picked storey can receive the pointer light.
for(const zone of zones){
 zone.blackout=zone.name==='书房内'||zone.name==='书房外'
 const roomLit=zone.roomLit={value:zone.blackout?-1:0}
 if(zone.blackout)zone.shades=zone.children.filter(m=>m.material?.isMeshBasicMaterial)
 const storey={value:levels.indexOf(zone.parent)}
 for(const m of zone.mats.values()){
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{lightPoint,lightRadius,lightLevel,storey,roomLit})
   shader.fragmentShader='uniform vec3 lightPoint; uniform float lightRadius,lightLevel,storey,roomLit;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float glow=0.0;
    if(lightRadius>0.0 && lightLevel==storey){
      vec3 delta=-vViewPosition-lightPoint;
      float lateral=length(delta.xy)/lightRadius;
      float depth=abs(delta.z)/min(0.54,lightRadius*1.12);
      glow=(1.0-smoothstep(0.05,1.0,length(vec2(lateral,depth))));
    }
    if(roomLit<0.0){
      vec3 p=cameraPosition+vec3(-vViewPosition*mat3(viewMatrix));
      float wash=0.965+0.035*sin(p.x*.47+p.z*.31);
      float relief=dot(clamp(outgoingLight,0.0,1.0),vec3(.3,.6,.1));
      outgoingLight=vec3(.130,.102,.070)*(wash+.055*relief);
    }else{
      outgoingLight=outgoingLight*(mix(0.235+0.95*glow,1.0+0.32*glow,roomLit))+vec3(0.062,0.041,0.015)*glow;
    }
    #include <opaque_fragment>
   `)
  }
 }
}
function select(q){
 if(outline){outline.removeFromParent();outline.geometry.dispose();outline.material.dispose();outline=null}

 lock=q

 if(q){
  const slab=q.children[0],w=slab.scale.x/2,d=slab.scale.z/2
  const points=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>new T.Vector3(x,.18,z).add(slab.position))
  outline=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffdc8b,depthTest:false,depthWrite:false,transparent:true,opacity:.94}))
  outline.renderOrder=20;outline.raycast=()=>{};q.add(outline)
 }
 paint()
}
function paint(){
 for(const q of zones){
  q.roomLit.value=q===lock?1:q===hover?.74:q.blackout?-1:0
  if(q.blackout)for(const shade of q.shades)shade.visible=q.roomLit.value>=0
 }
 const state=[]
 if(lock)state.push('已锁定　'+lock.name)
 if(hover&&hover!==lock)state.push('预览　'+hover.name)
 info.textContent=state.join('　·　')||'自由浏览'
 dirty=true
}
function clearLight(release=true){if(release&&lock)select(null);queued=false;hover=null;lightRadius.value=0;lightLevel.value=-1;paint()}
const roof=new T.Group()
scene.add(roof)
function buildRoof(){
 const material=(color,map=null)=>new T.MeshStandardMaterial({color,map,side:T.DoubleSide,roughness:.78})
 const edge=material(0x262a2d),cap=material(0x44494e),plaster=material(cream),wood=material(0xc08a56,texture('wood'))
 // Match the unselected walls including indirect light and specular highlights.
 plaster.roughness=.9
 plaster.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=0.235;\n#include <opaque_fragment>')
 }
 function add(geo,mat){
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;roof.add(mesh);return mesh
 }
 function block(x,y,z,w,h,d,mat=plaster){
  const m=add(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 function strip(a,b,width,mat=edge,h=width){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5)
  const m=block(mid.x,mid.y,mid.z,u.distanceTo(v),h,width,mat)
  m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.sub(u).normalize())
 }
 function tileMap(soffit){
  const c=document.createElement('canvas');c.width=c.height=512
  const ctx=c.getContext('2d')
  for(let i=0;i<8;i++){
   let grad=ctx.createLinearGradient(0,i*64,0,i*64+64)
   for(let [t,col] of (soffit?[[0,'#785133'],[.05,'#c39262'],[.99,'#edbd84']]:[[0,'#25292f'],[.06,'#444950'],[.92,'#555b62'],[.98,'#74787e'],[1,'#22262a']]))grad.addColorStop(t,col)
   ctx.fillStyle=grad;ctx.fillRect(0,i*64,512,64)
   for(let j=0;j<8;j++){let x=j*64+(i%2)*32
    ctx.fillStyle='rgba(20,16,12,.055)';ctx.fillRect(x,i*64,64,64)
    if(!soffit){ctx.fillStyle='#33373d';ctx.fillRect(x,i*64,2,64)}
   }
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=12;return t
 }
 const tile=material(0xffffff,tileMap(false)),soffit=material(0xffffff,tileMap(true))
 tile.bumpMap=tile.map;tile.bumpScale=.038
 function panel(points,mat,axis=2,factor=1){
  const geo=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)))
  const uv=points.flatMap(p=>[p[axis]/3.2,p[2-axis]*factor/(mat===soffit?1.28:1.96)])
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(points.length===3?[0,1,2]:[0,1,2,0,2,3]);geo.computeVertexNormals();add(geo,mat)
 }
 function slope(p,axis,pitch){
  const under=p.map(([x,y,z])=>[x,y-.17,z])
  panel(p,tile,axis,Math.hypot(1,pitch));panel(under,soffit,axis)
  for(let i=0;i<p.length;i++){
   let j=(i+1)%p.length
   panel([p[i],p[j],under[j],under[i]],edge)
   strip(p[i],p[j],.058,cap)
  }
 }
 const back=-1.02,front=11.38,ridge=5.57,valley=9.15,high=8.91,eave=6.15
 const A=[-.97,eave,back],B=[ridge,high,back],C=[valley,eave,back],D=[16.97,eave,back]
 const F=([x,y])=>[x,y,front],U=[13.06,7.34,back+3.91],V=[13.06,7.34,front-3.91]
 slope([A,B,F(B),F(A)],2,.422);slope([B,C,F(C),F(B)],2,.771)
 slope([C,D,U],0,.304);slope([D,F(D),V,U],2,.304)
 slope([F(D),F(C),V],0,.304);slope([F(C),C,U,V],2,.304)
 for(const [a,b] of [[B,F(B)],[U,V],[C,U],[D,U],[F(C),V],[F(D),V]])strip(a,b,.145,edge,.12)
 strip(C,F(C),.18,edge,.07)
 // The visible upper facade closes the cutaway walls while the roof is shown.
 for(let [z,w] of [[0,16],[9.4,16]]){
  block(8,5.24,z,w,1.48,.172)
  const y=x=>high-.17-(x<ridge?(ridge-x)*(high-eave)/(ridge+.97):(x-ridge)*(high-eave)/(valley-ridge))
  for(let zz of [z-.08,z+.08])panel([[0,5.98,zz],[0,y(0),zz],[ridge,y(ridge),zz],[valley,5.98,zz]],plaster)
  for(let i=0;i<31;i++){
   let x=3.55+i*.102,h=y(x)-6.14
   block(x,6.04+h/2,z+(z?.117:-.117),.048,h,.072,wood)
  }
  for(let x of [1.05,5.63,10.4,15.3])block(x,5.18,z+(z?.097:-.097),.12,1.55,.05,wood)
 }
 for(let x of [0,16]){
  block(x,4.52,4.7,.17,2.92,9.4)
  block(x,1.525,5.5,.17,3.05,11)
  if(!x)block(x,6.185,4.7,.17,.41,9.4)
 }
 // Split both fascia bands at the door jambs, including the full-house view.
 for(const [z,left,right] of [[0,10.34,11.78],[11,10.54,11.6]]){
  block(left/2,2.275,z,left,1.55,.172)
  block((right+16)/2,2.275,z,16-right,1.55,.172)
  block((left+right)/2,2.6475,z,right-left,.805,.172)
 }
  // Short posts carry the sloped soffit over the balcony beam.
 for(let x of [.06,5.57,9.15,15.94]){
  const rise=x<9.15?2.76*(x<=5.57?(x+.97)/6.54:(9.15-x)/3.58):.48*1.19/3.91
  if(rise>0)block(x,5.98+rise/2,10.9,.116,rise,.115,wood)
 }
 block(16,6.124,4.7,.17,.29,9.4)
 const pane=material(0x66655d)
 function transom(x,z,w,y){
  block(x,y,z,w,.79,.055,edge)
  const n=Math.ceil(w/1.4)
  for(let i=0;i<n;i++)block(x-w/2+(i+.5)*w/n,y,z,w/n-.054,.681,.064,pane)
  block(x,y+.425,z,w+.13,.075,.15,wood)
 }
 for(let [x,w] of [[1.7,2.18],[6.7,4.22],[14,2.56]])transom(x,11.1,w,1.906)
 for(let [x,w] of [[2.8,3.58],[8,4.8]])transom(x,9.51,w,4.967)
 for(let [x,w] of [[1,1.28],[4,2.56],[7,2],[9.37,1.30],[14,2.56]])transom(x,-.106,w,1.906)
 for(let [x,w] of [[2.8,3.58],[6.57,1.25]])transom(x,-.106,w,4.967)
 block(8,2.82,11.08,16.22,.106,.23,edge)
 block(8,2.71,11.08,16.19,.107,.19,wood)
 for(let x of [0,16])block(x,2.82,5.5,.2,.106,11.16,edge)
 block(8,5.955,4.7,16,.05,9.4,wood)
 for(let x of [.06,9.15,15.94])block(x,4.52,10.9,.135,2.92,.135,wood)
 block(8,5.89,10.9,16,.18,.14,wood)
 for(let x of [0,5.6,10.4,16])block(x,3.84,9.4,.16,1.56,.18,plaster)
}
buildRoof()
let roofEnabled=true
const toggleRoof=document.createElement('button')
function syncRoof(){
 roof.visible=mode===0&&roofEnabled
 toggleRoof.hidden=mode!==0
 toggleRoof.textContent=roof.visible?'隐藏屋顶':'显示屋顶'
 toggleRoof.setAttribute('aria-pressed',String(roof.visible))
 r.shadowMap.needsUpdate=true;dirty=true
}
toggleRoof.onclick=()=>{roofEnabled=!roofEnabled;select(null);clearLight();syncRoof()}


function view(i){
 start=null;if(i===0)roofEnabled=true;mode=i;syncRoof();select(null);clearLight();levels[0].visible=i===0||i===6;levels[1].visible=i!==2;levels[2].visible=i!==1&&i!==6;levels[2].position.y=[3.06,0,0,14][i]||0
 scene.updateMatrixWorld(true);r.shadowMap.needsUpdate=true;ctl.target.set(8,[2.7,0,0,7][i]||0,5.5);cam.position.copy(ctl.target).add(new T.Vector3(i===6?0:i===0?13:2,i===0?23:i===3?28:50,i===0?41:i===3?37:27));cam.zoom=1;ctl.update()
 ;[...nav.children].forEach((n,j)=>n.classList.toggle('on',j===i||j===4&&show));resize();paint()
}
function resize(){
 let a=innerWidth/innerHeight,h=Math.max(mode===6?30:[26,17,17,29][mode],(mode===6?23:mode?20:30)/a)*(innerWidth<700?1.13:1)
 Object.assign(cam,{left:-h*a/2,right:h*a/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight);dirty=true
}
;['整体','一层','二层','分解','标签','复位','庭院'].forEach((t,i)=>{let n=nav.appendChild(document.createElement('button'));n.textContent=t;n.onclick=()=>{if(i===4){show=!show;n.classList.toggle('on',show);dirty=true}else view(i===5?mode:i)}})
nav.lastChild.style.order='-1';nav.style.display='flex';nav.append(toggleRoof);el.onpointerdown=e=>{if(start){start.drag=true;return}start={x:e.clientX,y:e.clientY,drag:e.button!==0}}
import {play} from './play.js'
view(6);for(const q of zones)if(!q.blackout)q.roomLit.value=.48;const step=play({T,scene,levels,zones,el,cam,ray,pointer,select,paint,view,roof,info,drag:()=>start,end:()=>start=null});ctl.addEventListener('change',()=>dirty=true);onresize=resize;
r.setAnimationLoop(()=>{if(!step())return;dirty=true;

 if(!dirty)return;if(queued){queued=false;locate()}dirty=false;r.render(scene,cam)
 for(let q of zones){
 let v=q.pt.clone().add(q.parent.position).project(cam),s=q.label.style
 q.label.textContent=q===lock?"已锁定 · "+q.name:q.name;s.background=q===lock?"#795522":"#23392edb";s.display=q.parent.visible&&!(roof.visible&&q.parent!==levels[0])&&(q===lock||show&&(mode||q.parent!==levels[1]))?'block':'none';s.left=(v.x+1)*50+'%';s.top=(1-v.y)*50+'%'
 }
})


















