export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
export function grid(T,levels){
const W=400,N=W*520,blocked=new Uint8Array(N)
const idx=([x,z])=>Math.round(x*20)+40+W*(Math.round(z*20)+140)
const pos=i=>[(i%W-40)/20,(Math.floor(i/W)-140)/20]
for(let l of levels.slice(0,2))l.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||!o.material.isMeshStandardMaterial)return
 let g=o.geometry;g.computeBoundingBox()
 let box=g.boundingBox.clone().applyMatrix4(o.matrixWorld)
 if(box.max.y<.13||box.min.y>1.56)return
 let inv=o.matrixWorld.clone().invert(),v=new T.Vector3(),s=o.getWorldScale(new T.Vector3())
 for(let x=Math.floor(box.min.x*20)-5;x<=box.max.x*20+5;x++)for(let z=Math.floor(box.min.z*20)-5;z<=box.max.z*20+5;z++){
 v.set(x/20,(box.min.y+box.max.y)/2,z/20).applyMatrix4(inv)
 let a=g.boundingBox
 if(Math.hypot(Math.max(0,a.min.x-v.x,v.x-a.max.x)*s.x,Math.max(0,a.min.z-v.z,v.z-a.max.z)*s.z)<(x>=82&&x<=90&&z>=130&&z<=155?.12:.19))blocked[idx([x/20,z/20])]=1
 }
})
function path(a,b,people=[]){
 let mask=blocked.slice(),prev=new Int32Array(N),q=new Int32Array(N)
 for(let p of people)for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)if(i*i+j*j<100)mask[idx(p)+i+j*W]=1
 function near(p){
 let k=idx(p),best=Infinity,r
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
 let n=k+i+j*W,d=i*i+j*j
 if(!mask[n]&&d<best&&n>0&&n<N){best=d;r=n}
 }return r}
 let u=near(a),v=near(b);if(!u||!v)return
 q[0]=u;prev[u]=-1
 for(let i=0,end=1;i<end&&!prev[v];i++){
 let n=q[i]
 for(let d of [1,-1,W,-W,W+1,W-1,1-W,-1-W]){
 let j=n+d;if(j<=0||j>=N||mask[j]||prev[j]||j%W<4||j%W>395||j<4*W||j>N-4*W)continue
 if(Math.abs(d)>1&&Math.abs(d)!==W&&(mask[n+Math.sign(d)*W]||mask[j-Math.sign(d)*W]))continue
 prev[j]=n;q[end++]=j
 }}
 if(!prev[v])return
 let list=[];for(let i=v;i!==-1;i=prev[i])list.unshift(pos(i))
 let out=[list[0]]
 for(let i=0;i<list.length-1;){
 let j=list.length-1
 outer:for(;j>i+1;j--){
 let n=Math.ceil(dist(list[i],list[j])*45)
 for(let k=1;k<n;k++)if(mask[idx(mix(list[i],list[j],k/n))])continue outer
 break}
 out.push(list[j]);i=j}
 return out
}
return {path,blocked:p=>blocked[idx(p)]}
}

