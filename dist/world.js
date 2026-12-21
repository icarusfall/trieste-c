import * as T from './three.js'
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,180),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)}
onresize()
scene.background=new T.Color(0xffebc3);scene.fog=new T.FogExp2(0xffebc3,.024)
scene.add(new T.HemisphereLight(0xfff4df,0xd8a4a0,1.85))
let sun=new T.DirectionalLight(0xffe2ae,2);sun.position.set(-7,12,5);scene.add(sun)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),tube=new T.CylinderGeometry(1,1,1,20),ink=0x182539,gold=0xefaa38,cream=0xffe4af,red=0xbb3424,wood=0x824036
function group(parent=scene,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
let town=group(),mats={}
function shape(g,c,x,y,z,a,b,d,geo=cube){
 let m=new T.Mesh(geo,mats[c]??=new T.MeshStandardMaterial({color:c}));g.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);return m}
const oval=(...args)=>shape(...args,ball),cyl=(...args)=>shape(...args,tube)
function sign(g,s,x,y,z,w,h,bg='#173440'){
 let canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;let c=canvas.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,768,128);c.strokeStyle=c.fillStyle='#ffdf94';c.lineWidth=5;c.strokeRect(7,7,754,114);c.textAlign='center';c.font='bold 76px Georgia';c.fillText(s,384,91,726)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));g.add(m);m.position.set(x,y,z);return m}
let ground=document.createElement('canvas');ground.width=ground.height=1024;let ctx=ground.getContext('2d')
ctx.fillStyle='#977e70';ctx.fillRect(0,0,1024,1024)
for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
 let x=i*128+j%2*64,y=j*64;ctx.fillStyle=['#c6ac94','#c1a691','#bda490','#cbb39c'][Math.floor(Math.random()*4)]
 ctx.fillRect(x,y,126,62);ctx.fillStyle='#ffffff40';ctx.fillRect(x,y,126,3)
}
let map=new T.CanvasTexture(ground);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(12,12);map.anisotropy=8
let street=new T.Mesh(new T.PlaneGeometry(96,96),new T.MeshStandardMaterial({map}));street.rotation.x=-Math.PI/2;scene.add(street)
shape(town,0x337782,0,-.25,75,260,.3,54)
export let blocks=[]
const shops=['POSTA','LIBRERIA','MONTE • PEGNI','K.K. POLIZEI','FARMACIA','BIRRA','TELEGRAFO','MODA','CAFFÈ S. MARCO','PANE','LLOYD','EDICOLA','VIAGGI','TABACCHI','PANE']
let n=0
for(let z of [-43,-15,13,40])for(let x of [-42,-21,0,21,42]){
 let g=group(town,x,0,z),h=10+n%3*2,w=13
 blocks.push([x,z])
 shape(g,[0xd28a64,0xf1c57f,0x94b5ac,0xe49d84,0xe6c799][(n+Math.floor(n/5))%5],0,h/2,0,w,h,10)
 for(let y of [.3,3.9,h-.5,h])shape(g,cream,0,y,0,w+.6,.28,10.5)
 shape(g,wood,0,h+.5,0,13.2,1,10)
 for(let i of [-5,-2.5,0,2.5,5]){
 for(let y=5.7;y<h-1;y+=2.7){
 shape(g,cream,i,y,5,1.65,2.35,.26);shape(g,ink,i,y,5.16,1.35,2,.1)
 for(let a of [-.3,.3])shape(g,0x57707a,i+a,y,5.23,.51,1.8,.05)
 shape(g,cream,i,y+.4,5.28,1.4,.09,.08);shape(g,cream,i,y-1.15,5.2,1.9,.18,.5)
 shape(g,cream,i,y+1.2,5.1,1.85,.16,.4)
 }
 shape(g,ink,i,1.32,5.05,2.14,2.65,.15)
 shape(g,i?0x446171:wood,i,1.25,5.16,1.92,2.45,.08)
 shape(g,gold,i,1.2,5.22,.06,2.35,.05)
 shape(g,cream,i+1.22,1.46,5.06,.32,2.91,.5)
 }
 for(let side of [-1,1])for(let dz of [-3,0,3])for(let y=2;y<h-1;y+=3){
 shape(g,cream,side*6.51,y,dz,.22,2.4,1.77);shape(g,ink,side*6.65,y,dz,.1,2,1.45)
 shape(g,cream,side*6.73,y,dz,.1,.1,1.45)}
 sign(g,shops[n%12],0,3.37,5.35,7,.9,n%2?'#783029':'#173440')
 for(let i=-10;i<=10;i++){
 let c=i%2?cream:n%2?red:0x24726c
 shape(g,c,i*.6,2.77,5.81,.61,.11,1.6).rotation.x=.32
 oval(g,c,i*.6,2.5,6.54,.31,.21,.07)}
 for(let i of [-6,6]){
 let l=group(g,i,0,7);cyl(l,ink,0,1.55,0,.063,3.1,.063);cyl(l,ink,0,.33,0,.17,.66,.17)
 oval(l,cream,0,3.35,0,.26,.41,.26);cyl(l,ink,0,3.72,0,.32,.12,.32);oval(l,gold,0,3.88,0,.09,.15,.09)
 oval(g,0x866e64,i,.012,7,.5,.01,.27)
 }
 n++}
for(let i=-6;i<=6;i++){
oval(town,0x789994,i*14,-5,-70,20,16+6*Math.cos(i),13)
let g=group(town,i*8,0,-54);shape(g,cream,0,8,0,7,16,7);oval(g,0x387570,0,16,0,3.6,5,3.6);cyl(g,gold,0,21,0,.12,3,.12)}
// Wrought iron balconies, tram rails, enamel medallions and red pennants
for(let z of [-43,-15,13,40])for(let x of [-42,-21,0,21,42]){
 let b=group(town,x,0,z)
 shape(b,cream,0,4.5,5.63,6.84,.18,1.43)
 for(let i=-15;i<=15;i++){
 shape(b,ink,i*.215,4.98,6.3,.034,.9,.045)
 if(i%3===0)oval(b,gold,i*.215,5.4,6.3,.063,.085,.063)}
 for(let y of [4.65,5.31])shape(b,ink,0,y,6.3,6.58,.063,.074)
 for(let a of [-1,1]){
 let medal=group(b,a*5,3.4,5.33)
 oval(medal,ink,0,0,0,.49,.46,.09);oval(medal,gold,0,0,.072,.39,.37,.055)
 shape(medal,ink,0,0,.13,.33,.33,.04).rotation.z=Math.PI/4
 for(let j=0;j<12;j++)shape(b,cream,a*6.32,.32+j*.62,5.08,.53,.57,.26)
 }
 for(let i=-4;i<=4;i++)shape(b,cream,i*1.39,7.55,5.24,.32,.46,.48)
 shape(b,cream,0,7.83,5.24,13.3,.17,.6)
 shape(b,0x998378,0,.016,6.44,13.9,.03,2.88)
 shape(b,cream,0,.042,7.95,13.9,.05,.16)
}
for(let x of [-31.5,-10.5,10.5,31.5])for(let a of [-1,1]){
 shape(town,0x544742,x+a*.83,.012,0,.115,.024,94)
 shape(town,cream,x+a*.83,.029,0,.032,.014,94)}
for(let i=-9;i<=9;i++){
 let b=group(town,i*5,0,47)
 cyl(b,ink,0,.34,0,.19,.68,.19);cyl(b,ink,0,.68,0,.26,.11,.26)
 cyl(b,cream,0,.45,0,.2,.12,.2)}


// Batch the repeating architectural elements
town.updateMatrixWorld()
for(let geo of [cube,ball,tube]){
 let all=[];town.traverse(o=>{if(o.geometry===geo)all.push(o)})
 let batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial(),all.length)
 all.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);batch.setColorAt(i,o.material.color);o.removeFromParent()});scene.add(batch)}
export function person(i,x,z){
 let root=group(scene,x,0,z),g=group(root),coat=[0x1d7280,wood,0x68557e,0x89304b,0x345044,ink,0x305589,red,0xcc7023][i],skin=i===0?0xca7849:0xe89969
 let width=[.36,.28,.53,.39,.51,.34,.56,.29,.4][i]
 oval(root,0x82665a,0,.026,0,.61,.018,.39)
 let legs=[],arms=[]
 for(let a of [-1,1]){
 let leg=group(g,a*.155,.66,0);legs.push(leg);cyl(leg,ink,0,-.29,0,.111,.54,.111);oval(leg,0x281f29,0,-.54,.062,.133,.115,.218)
 let arm=group(g,a*width,1.27,0);arms.push(arm);oval(arm,coat,0,-.24,0,.125,.37,.14);oval(arm,skin,0,-.56,0,.107,.135,.11)}
 oval(g,coat,0,1,0,width,.56,.32)
 cyl(g,coat,0,.78,0,width,i===3?.85:.36,.31)
 for(let y of [.77,.96,1.15])oval(g,gold,0,y,.32,.036,.036,.028)
 let head=group(g,0,1.77,0)
 oval(head,skin,0,0,0,.394,.45,.365)
 oval(head,ink,0,.135,-.09,.43,.4,.355)
 for(let a of [-1,1]){
 oval(head,skin,.389*a,0,0,.09,.12,.08)
 oval(head,cream,.143*a,.025,.33,.111,.137,.06)
 oval(head,ink,.129*a,.023,.386,.048,.077,.029)
 oval(head,ink,.153*a,.174,.335,.119,.033,.03).rotation.z=a*.18}
 oval(head,skin,0,-.063,.4,.092,.088,.11+i*.01)
 oval(head,ink,0,-.221,.31,.087,.021,.019)
 if([1,2,4,5,6].includes(i))for(let a of [-1,1])oval(head,i===2?cream:ink,a*.123,-.16,.37,.16,.056,.06).rotation.z=a*(i-3)*.21
 let hat=group(head,0,.31,0),hc=i===0?red:i===3?0x652447:i===6?gold:ink
 cyl(hat,hc,0,0,i===0?.08:0,[.43,.48,.53,.75,.45,.44,.41,.5,.42][i],.07,.46)
 oval(hat,hc,0,.068,0,.408,.23,.39)
 if(i===1||i===5)cyl(hat,hc,0,.2,0,.35,i===1?.65:.41,.34)
 if(i===3||i===7)oval(hat,red,.32,.31,0,.085,.41,.09).rotation.z=-.45
 if(i===8)for(let a of [-1,0,1])oval(hat,cream,a*.22,.24,0,.23,.26,.29)
 cyl(hat,i===0?red:gold,0,.06,0,.415,.063,.405)
 let scarf=group(g,0,1.404,0);cyl(g,i?cream:gold,0,1.39,0,.32,.166,.318)
 if(!i)shape(scarf,gold,.54,0,-.21,1.12,.16,.068)
 g.scale.y=[1,1.15,.91,1.06,.85,1.13,1,.87,.96][i]
 return {root,g,hat,head,arms,legs,scarf,p:root.position,x,z}}
export let machine=group()
shape(machine,ink,0,0,0,1.1,.22,.7);shape(machine,ink,0,.17,-.17,.97,.36,.36)
cyl(machine,0x39282a,0,.39,-.19,.1,1.35,.1).rotation.z=Math.PI/2
shape(machine,cream,0,.58,-.23,.78,.47,.02)
for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)cyl(machine,gold,.108*i,.133,.318-j*.115,.043,.056,.043)
export function page(){let g=group();shape(g,cream,0,0,0,.62,.84,.035);for(let i=-2;i<=2;i++)shape(g,ink,0,i*.1,.022,.48,.022,.01);return g}
export {T}

