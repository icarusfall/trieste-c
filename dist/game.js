import {scene,cam,r,person,blocks,T,machine,page} from './world.js'
import {cast,homes,book} from './story.js'
const $=s=>document.querySelector(s),dlg=$('dialog'),paper=$('#print'),people=homes.map(([x,z],i)=>person(i,x,z)),me=people[0],p=me.p
let keys=JSON.parse(localStorage.keys||'null')||{north:'w',south:'s',west:'a',east:'d',talk:'e',brace:' ',menu:'Escape'},held={},bind,audio,beat=0
function tone(f,len=.12,v=.035,type='triangle'){
 if(!audio||!state.sound)return
 let o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.value=f;o.connect(a);a.connect(audio.destination);a.gain.setValueAtTime(v,audio.currentTime);a.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+len);o.start();o.stop(audio.currentTime+len)}
function sound(){audio??=new AudioContext();audio.resume()}
setInterval(()=>{if(!audio)return
 let step=beat++%24,base=[146.83,110,130.81,98][Math.floor(step/6)]
 tone(base*(step%3?1.5:1),.42,.025)
 tone(base*[2,3,3.56,4,3.56,3,2,2.38,3,4,4.75,3][step%12],.29,.016,'sine')},295)
const fresh=()=>({id:'start',x:20,z:-2,t:0,words:[],sound:true,sub:true,gossip:0,left:[],index:0})
let state=JSON.parse(localStorage.auto||'null')||fresh(),scraps=[],message='',until=0
const text=()=>book[state.id],key=k=>keys[k]===' '?'Space':keys[k].toUpperCase(),down=k=>held[keys[k]]||false
function save(slot='auto'){state.x=p.x;state.z=p.z;localStorage[slot]=JSON.stringify(state)}
function restore(s){state=s;p.set(s.x,0,s.z);dlg.close();rebuild();save()}
function rebuild(){
 scraps.forEach(m=>scene.remove(m));scraps=state.left.map(()=>page())
 paper.style.display=state.id==='type'?'block':'none'
 if(state.id==='type')typeset()
 if(ended())talk()
 hud()}
const ended=()=>['poet','mila'].includes(state.id)
function hud(){
 $('#bar').textContent=[['north','south','west','east'].map(key).join(' ')+'   Move',key('talk')+'   Talk / lift',key('brace')+'   Brace',key('menu')+'   Journal'].join('     •     ')
 $('#bar').style.whiteSpace='pre'
 if(state.id==='type')return
 $('#goal').innerHTML='<small>Trieste   ✦   February 1912</small><h2>'+text()[1]+'</h2>'+(scraps.length?scraps.length+' loose in the wind':state.drop?'Recover the typewriter':cast[text()[0]])}
function modal(who,title,line,options){
 if(cast.includes(who))for(let j=0;j<7;j++)setTimeout(()=>tone((168+cast.indexOf(who)*21)*[1,1.26,1.1,1.4,.9,1,.81][j],.105,.027,'triangle'),j*85);held={};dlg.innerHTML='<small>'+who+'</small><h2>'+title+'</h2><p>'+line+'</p>'
 for(let [s,fn] of options){let b=document.createElement('button');b.textContent=s;b.onclick=()=>{sound();tone(360);dlg.close();fn()};dlg.append(b)}
 if(!dlg.open)dlg.showModal()}
dlg.oncancel=e=>{e.preventDefault();bind=null;dlg.close();if(ended())talk()}
function journal(){
 modal('The Typewriter of Trieste','Mila’s notebook', (state.words.join('<br>')||'Slavic languages • some Italian • no German')+'<p>'+(state.gossip?rumor():'No news yet.')+'</p>Click a control, then press a new key.',[
 ...Object.keys(keys).map(k=>[k+' · '+key(k),()=>{bind=k;journal();dlg.querySelector('p').textContent='Press a key for '+k}]),
 ['Save',()=>{save('slot');journal()}],...(localStorage.slot?[['Load',()=>restore(JSON.parse(localStorage.slot))]]:[]),['Music & FX '+(state.sound?'on':'off'),()=>{state.sound=!state.sound;journal()}],['Captions '+(state.sub?'on':'off'),()=>{state.sub=!state.sub;journal()}],['New game',()=>modal('Restart','Start over?','Your manual save will remain.',[['Restart',()=>restore(fresh())],['Cancel',journal]])],['Resume',()=>{if(ended())talk()}]])}
function rumor(){return (state.gossip===1?'Pina → Lina · ':state.gossip===2?'Lina → Kraus · ':'Kraus → Berto · ')+(state.lie?['','Mila translates for the Emperor.','Mila speaks for the Crown.','Mila is the Emperor in disguise.']:['','Mila knows three languages.','Mila knows thirty languages.','Mila invented Esperanto.'])[state.gossip]}
function say(s){message=s;until=state.t+4}
function advance(id,word){
 if(word&&!state.words.includes(word))state.words.push(word)
 if(['honest','lie'].includes(id)){state.lie=id==='lie';state.news=state.t+3}
 if(id==='scraps'||id==='proofs'){
 let a=id==='scraps'?[-31,43]:[-21,22]
 state.left=(id==='scraps'?[[4,-8],[13,-9],[-4,-11]]:[[9,-8],[11,-14],[-11,-11],[2,8]]).map(([x,z])=>[a[0]+x,a[1]+z])}
 if(id==='carry'){state.heavy=true;state.safe=state.t+5}
 state.id=id;save();rebuild()
 if(!ended()&&id!=='type'&&!scraps.length&&people[text()[0]].p.distanceTo(p)<3.2)talk()}
function talk(){
 let [i,title,line,...choices]=text()
 if(state.id==='cop'&&state.words.some(w=>w.startsWith('PFAND')))line=line.replace('PFANDSCHEIN','pawn receipt');if(state.id==='valid')line=line.replace('GÜLTIG.','GÜLTIG (valid).');if(state.id==='carry')line=(state.lie?'“Your Imperial Majesty!” Kraus salutes so hard his hat rotates. “Lina says you are travelling incognito. I’ve alerted the entire district.” ':'“Professor! Did you really invent Esperanto?” ')+line
 if(state.id==='cake')line=(state.lie?'LONG LIVE MILA I. ':'HAPPY BIRTHDAY ESPERANTO. ')+line
 modal(ended()?'The Typewriter of Trieste   ✦   Fin':cast[i],title,line,ended()?[['Play again',()=>restore(fresh())],['Journal',journal]]:choices.map(([s,id,w])=>[s,()=>advance(id,w)]))}
const lines=['THE WIND','HAS NO PASSPORT','YET ENTERS EVERY HOUSE','WITHOUT EVEN KNOCKING']
function typeset(){
 let full=lines.join(' '),i=state.index
 paper.innerHTML='ACT II &nbsp; / &nbsp; THE DEPOSITION<br><br>Type the sentence, including spaces. Errors cost a letter.<h1>'+full.slice(0,i)+'<strong>'+full.slice(i,i+1).replace(' ','␣')+'</strong><span style="opacity:.35">'+full.slice(i+1)+'</span></h1>'+i+' / '+full.length+' strikes'}
function interact(){
 if(state.drop){if(Math.hypot(p.x-state.drop[0],p.z-state.drop[1])<2.6){state.drop=null;state.safe=state.t+6;hud();tone(210)}return}
 let i=people.findIndex((o,i)=>i&&p.distanceTo(o.p)<3.2)
 if(i<1)return
 if(i===text()[0]&&!scraps.length)talk()
 else modal(cast[i],'On the street',state.gossip&&[8,5,2].slice(0,state.gossip).includes(i)?rumor():['','I’m writing a novel in instalments. The furniture went first.','A double entry is when the landlord comes back.','I once mapped the interior of a very large pocket.','Interest is the only thing I take in literature.','No loitering. Unless you have a chair.','Never spit east in February.','Evening edition! Tomorrow’s mistakes today!','I knead for a living. So does Nico.'][i],[['Continue',()=>{}]])}
const norm=e=>e.key.length===1?e.key.toLowerCase():e.key
onkeydown=e=>{
 let k=norm(e);if(e.repeat)return
 if(bind){e.preventDefault();let prev=Object.keys(keys).find(a=>keys[a]===k);if(prev)keys[prev]=keys[bind];keys[bind]=k;bind=null;localStorage.keys=JSON.stringify(keys);hud();journal();return}
 if(dlg.open)return
 sound()
 if(k===keys.menu&&state.id!=='type'||k==='Escape'){e.preventDefault();journal();return}
 if(state.id==='type'){
 let full=lines.join(' ');if(k.length!==1)return
 if(full[state.index]===k.toUpperCase()){state.index++;tone(480,.08,.04,'square')}else{state.index=Math.max(0,state.index-1);tone(74)}
 if(state.index===full.length){tone(980,.6);advance('release')}else typeset();return}
 held[k]=true;if(k===keys.talk)interact()}
onkeyup=e=>held[norm(e)]=false
onblur=()=>held={}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function move(v,dx,dz){
 for(let axis of ['x','z']){
 let old=v[axis];v[axis]=clamp(old+(axis==='x'?dx:dz),-46,46)
 if(blocks.some(([x,z])=>Math.abs(v.x-x)<7.14&&Math.abs(v.z-z)<5.75))v[axis]=old}}
const flakes=Array.from({length:32},()=>{let m=page();m.scale.setScalar(.4);return m})
let prev=performance.now(),stride=0,vel=new T.Vector3()
r.clippingPlanes=[new T.Plane(new T.Vector3(0,-.48,-1),0)]
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.075,(now-prev)/1000);prev=now
 if(dlg.open||state.id==='type')dt=0
 let t=state.t+=dt,gust=Math.pow((1+Math.sin(t*.82))/2,3),force=.31+gust*2.65,heavy=state.heavy&&!state.drop,brace=down('brace')
 if(state.news&&t>state.news&&state.gossip<3){state.gossip++;state.news=t+16;say(rumor())}
 let dx=+down('east')-down('west'),dz=+down('south')-down('north'),walking=dx||dz,speed=(heavy?3.1:5.7)*(brace?.46:1)/Math.max(1,Math.hypot(dx,dz))
 vel.lerp(new T.Vector3(dx*speed+(brace||!walking&&!heavy?0:force*(heavy?1:.56)),0,dz*speed),1-Math.exp(-dt*(heavy?4:13)))
 move(p,vel.x*dt,vel.z*dt);if(walking){me.g.rotation.y=Math.atan2(dx,dz);stride+=dt*(heavy?6:10)}
 if(heavy&&gust>.94&&!brace&&t>state.safe&&dt){state.drop=[p.x,p.z];say('Clang! Lift the machine with '+key('talk'));tone(83,.6,'0.12');hud()}
 people.forEach(({g,hat,head,arms,legs,scarf,p:v,x,z},i)=>{
 let a=t*(.65+i*.115)+i,walk=i?Math.cos(a*.53):walking?1:0
 if(i){v.x=x+Math.sin(a*.53)*2+gust*.58;v.z=z+Math.cos(a*.53)*.74;g.rotation.y=p.distanceTo(v)<4?Math.atan2(p.x-v.x,p.z-v.z):walk*1.45}
 g.rotation.z=(i?.045*Math.sin(a):0)+force*.048;g.position.y=Math.abs(Math.sin(i?a*4:stride))*Math.abs(walk)*(.045+i*.008)
 head.rotation.z=.09*Math.sin(a*2);hat.position.x=gust*.24;hat.position.y=.31+gust*(i%3)*.16;hat.rotation.z=-gust*.32
 scarf.rotation.z=.19*Math.sin(t*12);scarf.rotation.y=-g.rotation.y
 legs.forEach((l,j)=>{l.rotation.x=(j?1:-1)*walk*.55*Math.sin(i?a*4:stride);arms[j].rotation.x=!i&&heavy?-1.39:-l.rotation.x+(i?.24*Math.sin(a*3+j):0)})})
 machine.visible=!!state.heavy
 if(state.drop){let v=new T.Vector3(state.drop[0],.18,state.drop[1]);move(v,force*dt*.58,0);state.drop=[v.x,v.z];machine.position.copy(v);machine.rotation.set(0,t*.2,0)}
 else if(heavy){machine.position.set(0,1.18,.69).applyMatrix4(me.g.matrixWorld);machine.rotation.set(0,me.g.rotation.y,.12*gust)}
 flakes.forEach((m,i)=>{m.position.set(p.x+((t*2.6+i*7+force*.65)%34)-17,1.6+Math.sin(t*2+i)*1.4,p.z-((i*13)%26)+6);m.rotation.set(t*3+i,t+i,i)})
 scraps.forEach((m,i)=>{let [x,z]=state.left[i];m.position.set(x+gust*1.7,.94+.35*Math.sin(t*3),z);m.rotation.y=Math.sin(t*3)})
 let j=scraps.findIndex(m=>m.position.distanceTo(p)<2)
 if(j>=0&&dt){state.left.splice(j,1);tone(720);rebuild();save()}
 cam.position.set(p.x,6.3,p.z+8.8);cam.lookAt(p.x,1,p.z-1.7);cam.updateMatrixWorld();r.clippingPlanes[0].constant=p.z+4.2
 let target=state.drop?machine:scraps.length?scraps.reduce((a,b)=>a.position.distanceTo(p)<b.position.distanceTo(p)?a:b):people[text()?.[0]||1].root
 drawMap(target.position);let d=target.position.distanceTo(p),u=target.position.clone();u.y=scraps.length?1.7:3.1;u.project(cam)
 let pin=$('#pin');pin.hidden=state.id==='type'||ended()
 pin.style.left=clamp((u.x+1)*50,8,92)+'%';pin.style.top=clamp((1-u.y)*50,23,84)+'%'
 pin.textContent=(target.position.z>p.z+3?'↓ ':target.position.x>p.x+5?'→ ':target.position.x<p.x-5?'← ':'↑ ')+Math.ceil(d)+' m'
 let hint=$('#hint'),near=people.find((o,i)=>i&&p.distanceTo(o.p)<3.2)
 hint.hidden=state.id==='type'||dlg.open||!(near||state.drop&&d<2.6||until>t&&state.sub)
 hint.textContent=state.drop&&d<2.6?key('talk')+'  Lift':near?key('talk')+'  '+cast[people.indexOf(near)]:message
 $('#wind').innerHTML='<small>Bora   →</small><h2>'+('▰'.repeat(Math.ceil(force*2)))+'</h2>'+(brace?'Braced':gust>.55?'Brace now!':heavy?'Carrying · 14 kg':'Eastward')
 r.render(scene,cam)}
restore(state);requestAnimationFrame(frame);setInterval(()=>save(),2500);onpagehide=()=>save()
const chart=$('#map').getContext('2d')
function drawMap(v){
 chart.canvas.hidden=state.id==='type'
 chart.fillStyle='#182b3ae6';chart.fillRect(0,0,196,196)
 chart.fillStyle='#977962'
 for(let [x,z] of blocks)chart.fillRect(98+x*2-14,98+z*2-11,28,22)
 for(let [a,c,b] of [[v,'#ffbc30',9],[p,'white',5]]){
 chart.beginPath();chart.arc(98+a.x*2,98+a.z*2,b,0,7);chart.fillStyle=c;chart.fill();chart.stroke()}
}



