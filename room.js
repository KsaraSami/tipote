import * as T from 'three'
const $=id=>document.getElementById(id),playingGame=!!$('game')
const world=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.025,23)
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
const canvas=r.domElement
document.body.prepend(canvas)
world.background=new T.Color(0x171719)
world.add(new T.HemisphereLight(0xfff6e4,0xb0a292,1.48))
for(const [x,y,z,c,p,d] of [[.1,2.28,-.35,0xffefd0,13,7],[-1.56,1.8,-3.63,0xffdc90,2.4,3.8],[-3.52,1.87,.86,0xffe6be,1.65,3.55]]){
 const lamp=new T.PointLight(c,p,d,1.55);lamp.position.set(x,y,z);world.add(lamp)
}
let seed=22
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function tex(type){
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d')
 for(let y=0;y<64;y++){
 const v=type==='wood'?rand()*30:0
 for(let x=0;x<64;x++){
 const a=214+rand()*40-v-(type==='floor'&&(y%8===0||(x+Math.floor(y/8)*17)%48===0)?35:0)
 ctx.fillStyle='rgb('+[a,a,a].join()+')';ctx.fillRect(x,y,1,1)
 }}
 const m=new T.CanvasTexture(c);m.magFilter=m.minFilter=T.NearestFilter;m.colorSpace=T.SRGBColorSpace
 return m
}
const maps={wood:tex('wood'),floor:tex('floor'),cloth:tex('cloth')}
const cube=new T.BoxGeometry(),walls=[],materials={}
let parent=world
function box(x,y,z,w,h,d,color,map='',solid=false,angle=0){
 const k=color+map
 const mat=materials[k]??=new T.MeshLambertMaterial({color,map:maps[map]||null,flatShading:true})
 const o=new T.Mesh(cube,mat);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.y=angle;parent.add(o)
 if(solid)walls.push(o)
 return o
}
function cone(x,y,z,top,bottom,h,color,glow=false){
 const mesh=new T.Mesh(new T.CylinderGeometry(top,bottom,h,12),glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}))
 mesh.position.set(x,y,z);world.add(mesh);return mesh
}
function legs(x,z,w,h,d,c){
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*(w/2-.055),h/2,z+b*(d/2-.055),.06,h,.06,c,'wood')
}
const white=0xe0dcd2,dark=0x251e19,grey=0x605e58,black=0x141418
box(-1.85,-.045,0,8,.09,4.6,0xc0ad96,'floor')
box(-1.85,2.65,0,8,.1,4.6,white)
box(-1.85,1.3,2.32,8,2.6,.06,white,'cloth')
box(-1.85,.05,2.28,8,.1,.04,0xd1cdc0)
for(let x of [-5.85,2.14])box(x,1.3,0,.06,2.6,4.6,white,'cloth')
for(const [x,w] of [[-4.02,3.66],[.45,3.4]]){
 box(x,1.3,-2.32,w,2.6,.09,white,'cloth',true)
 box(x,.05,-2.25,w,.1,.04,0xd1cdc0)
}
box(-1.72,2.36,-2.32,.94,.48,.09,white)
for(const x of [-2.19,-1.25])box(x,1.06,-2.26,.055,2.13,.08,0xfffcf4)
box(-1.72,2.12,-2.26,1,.06,.08,white)
for(let i=0;i<3;i++)box(-1.06,1.02+i*.09,-2.255,.08,.08,.05,0xf6f1e7)
box(-1.51,-.045,-3.3,2.54,.09,2,0xc0ad96,'floor')
box(-1.51,2.65,-3.3,2.54,.1,2,white)
box(-1.51,1.3,-4.29,2.54,2.6,.08,white)
for(let x of [-2.78,-.24])box(x,1.3,-3.3,.08,2.6,2,white)
box(-2.01,1.03,-2.78,.05,2.06,.87,0xddd5bb,'',false,-.38)
box(-1.77,1,-3.13,.14,.04,.05,0x806641)
box(-2.01,1,-2.8,.34,2,.8,white,'',true).visible=false
box(-1.56,.04,-3.88,.36,.06,.36,0x766348,'',true)
box(-1.56,.87,-3.88,.028,1.7,.028,0x665339)
cone(-1.56,1.76,-3.88,.22,.07,.17,0xfff3c2,true)
box(.12,.009,.05,3.55,.018,3.24,0xbab1a1,'cloth')
for(let i=0;i<130;i++)box(rand()*3.4-1.6,.02,rand()*3-1.45,.035,.002,.025,0xa99f8d)
for(const [z,w,b] of [[-1.15,.88,.04],[.34,1.86,.75]]){
 box(2.093,(2.25+b)/2,z,.06,2.25-b,w,0xf8f5ed)
 box(2.05,1.52,z,.03,1.23,w-.18,0x242931)
 box(2.027,1.09,z,.012,.34,w-.19,0x3c4047)
 for(let i=0;i<6;i++)box(2.02,1.3+rand()*.45,z+(rand()-.5)*(w-.25),.01,.028,.02,0xc8bc94)
}
box(2,.41,.35,.13,.56,1.78,white)
for(let i=0;i<33;i++)box(1.92,.41,-.49+i*.052,.04,.5,.025,0xc8c6c1)
box(1.985,2.39,0,.15,.13,4.58,white)
for(let i=0;i<21;i++)box(1.91+(.03*(i%2)),1.18,i<6?-2.25+i*.106:.72+(i-6)*.106,.12,2.32,.115,i%2?0x292827:0x393735,'cloth')
box(1.68,.016,-1.16,.52,.025,.79,0x766f64,'cloth')
box(.12,.235,-2,2.34,.47,.54,dark,'wood',true)
for(let i of [-1,1])for(let y of [.14,.35]){
 box(.12+i*.81,y,-1.72,.69,.19,.04,0x382821,'wood')
 box(.12+i*.81,y+.03,-1.684,.27,.025,.04,0xb2b1ab)
}
for(let y of [.14,.35])box(.12,y,-1.72,.84,.16,.025,black)
box(.12,1.31,-2.21,1.91,1.07,.09,0x0b0b0c)
box(.12,1.31,-2.16,1.865,1.025,.012,0x19191e)
box(.14,.53,-1.78,1.2,.09,.11,black)
box(1.49,.24,-1.94,.26,.48,.32,black,'',true)
for(let i=0;i<9;i++)box(1.26+rand()*.2,.04+i*.008,-1.68,.22,.012,.018,black,'',false,rand()*3)
box(-.12,.21,1.79,3.19,.4,.96,grey,'cloth',true)
box(-1.18,.21,1.01,1.06,.4,.64,grey,'cloth',true)
for(let i=0;i<3;i++){
 const x=.88-i*1.03
 box(x,.465,i===2?1.38:1.72,1.015,.15,i===2?1.42:.78,0x817e75,'cloth')
 box(x,.74,2.12,1.01,.69,.26,grey,'cloth').rotation.x=.12
}
box(1.4,.53,1.78,.19,.52,.96,grey,'cloth')
for(let i=0;i<11;i++)box(.83+rand()*.29,.58+.028*i,1.63+rand()*.14,.55,.09,.36,i<3?0xe4ddc9:0x962321,'cloth',false,rand()*.7).rotation.z=rand()*.22
box(.31,.67,1.74,.61,.22,.51,0x55534f,'cloth',false,.22)
box(-1.34,1.58,2.26,.81,1.05,.05,dark)
box(-1.34,1.58,2.22,.74,.98,.04,0xb46940)
for(let i=0;i<8;i++)box(-1.64+i*.086,1.29,2.19,.07,.29+rand()*.48,.02,0x343338)
box(-3.61,2.35,.9,.015,.52,.015,black)
cone(-3.61,2.04,.9,.035,.23,.14,0x514b42)
box(-5.22,1.3,.82,1.26,2.6,2.97,white,'cloth',true)
box(-3.99,1.3,-.24,1.23,2.6,.84,white,'cloth',true)
function clockFace(x,y,z,r){
 for(const [dx,size,c] of [[0,r,black],[.018,r*.9,white]])cone(x+dx,y,z,size,size,.024,c).rotation.z=Math.PI/2
 box(x+.035,y+.033,z+.018,.01,.095,.009,black).rotation.x=.55
 box(x+.036,y,z-.04,.01,.01,.087,black)
}
clockFace(-3.36,1.86,-.23,.158)
clockFace(-4.52,2.37,.91,.095)
for(let i=0;i<4;i++){
 const z=.445+i*.525
 box(-4.29,.45,z,.6,.9,.518,white,'',true)
 box(-4.38,1.835,z,.41,.83,.512,white)
 box(-4.154,1.47,z,.03,.017,.14,grey)
 if(i!==1){
 box(-4.28,.92,z,.64,.04,.52,0x82796c)
 box(-3.974,.83,z,.04,.025,.18,white)
 }
}
for(let j=0;j<3;j++)for(let i=0;i<14;i++){
 box(-4.546,1.015+j*.155,.26+i*.15,.03,.151,.146,0xc9ae99)
 box(-4.5+i*.15,1.015+j*.155,2.25,.146,.151,.03,0xc9ae99)
}
for(let i=0;i<3;i++){
 const x=-3.76+i*.5
 box(x,.45,2,.495,.9,.58,white,'',true)
 box(x,1.84,2.08,.495,.84,.39,white)
 box(x,1.46,1.86,.13,.02,.03,grey)
}
box(-3.26,.92,1.99,1.54,.04,.62,0x867f70)
for(let i=0;i<5;i++){
 box(-2.76,.18+i*.16,1.69,.49,.153,.045,white)
 box(-2.76,.215+i*.16,1.657,.16,.02,.025,grey)
}
box(-3.38,.942,1.99,.64,.02,.48,0x32353a)
box(-3.38,1.065,2.15,.03,.24,.03,grey)
box(-3.38,1.18,2.07,.03,.03,.18,grey)
for(let i=0;i<3;i++)box(-2.78+i*.11,1.055,1.9+rand()*.16,.103,.23,.1,i===1?white:0x688da0)
cone(-3.97,1.12,1.85,.115,.092,.35,black)
box(-3.975,.55,.97,.06,.38,.42,black)
box(-3.97,.78,.97,.06,.035,.49,grey)
box(-4.265,.918,.97,.61,.038,.52,white)
for(let i=0;i<5;i++)cone(-3.95,.86,.78+i*.095,.025,.025,.038,white).rotation.z=1.57
for(let x of [-4.39,-4.13])for(let z of [.85,1.09])cone(x,.942,z,.1,.1,.01,black)
cone(-4.13,1.015,1.09,.103,.1,.14,grey)
box(-4.13,1.06,.91,.05,.024,.22,black)
box(-4.31,1.44,.97,.52,.105,.55,0xb7af98)
box(-4.61,2.37,-1.48,2.48,.46,1.62,white)
box(-5.78,1.04,-1.29,.1,2.08,1.01,0x948878)
for(let z of [-1.815,-.765])box(-5.71,1.04,z,.06,2.1,.04,white)
box(-5.71,2.08,-1.29,.06,.04,1.08,white)
box(-5.69,1.01,-.93,.085,.045,.18,dark)
box(-4.56,1.91,-2.02,1.68,.54,.49,white)
box(-4.56,1.55,-1.98,1.62,.035,.035,grey)
for(let i=0;i<6;i++)box(-5.14+i*.21,1.03,-2.02,.16,.97+rand()*.19,.39,i%2?black:0x29303c,'cloth',true)
box(-3.99,.35,-.918,1.08,.7,.5,0xb6a789,'wood',true)
box(-3.95,.79,-.91,.37,.18,.28,0xdb5b1d)
box(-3.95,.897,-.91,.39,.036,.3,0xe06e2e)
box(-2.12,.29,1.79,.74,.56,.77,black,'cloth',true)
box(-2.12,.76,2.1,.74,.72,.21,black,'cloth')
for(let x of [-2.45,-1.79])box(x,.47,1.78,.12,.43,.75,black)
box(-2.12,.61,1.73,.54,.14,.38,grey,'cloth',false,.25)
box(-2.69,.76,-.28,1.36,.07,.79,black,'wood',true);legs(-2.69,-.28,1.36,.73,.79,dark)
for(let z of [.36,-.91]){
 const back=z>0?.19:-.19
 box(-2.63,.45,z,.42,.05,.41,dark,'',true);legs(-2.63,z,.42,.44,.41,dark)
 box(-2.63,.73,z+back,.42,.56,.05,dark)
 box(-2.63,.79,z+back,.36,.48,.112,z>0?0xa47642:0x344354,'cloth')
}
for(let i=0;i<3;i++)cone(-2.25-i*.38,.81,-.19-i*.105,.126,.099,.032,i?white:0xe6b941)
cone(-2.55,.91,-.16,.038,.054,.23,0x663222)
cone(-2.55,.91,-.16,.055,.055,.078,0xc52314)
for(let i=0;i<5;i++)box(-2.94+rand()*.29,.8+i*.006,-.29+rand()*.25,.2,.005,.14,white,'',false,rand())
box(0,2.5,0,.34,.15,.34,0xffedc4)
const table=new T.Group();world.add(table);parent=table
table.position.set(.37,0,.45)
box(0,.47,0,1.14,.055,.65,0x936839,'wood',true)
box(0,.155,0,1.07,.04,.58,0x4c321e,'wood')
legs(0,0,1.12,.45,.64,0x432d1d)
const cardMaterials=new Map()
function face(c){
 if(!cardMaterials.has(c)){
  const map=new T.CanvasTexture(window.tipoteDeck.draw(c))
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.NearestFilter
  map.minFilter=T.LinearMipmapLinearFilter
  cardMaterials.set(c,new T.MeshBasicMaterial({map}))
 }
 return cardMaterials.get(c)
}
const heldCard=new T.PlaneGeometry(.062,.092)
if(!playingGame)for(let i=0;i<5;i++){
 const card=new T.Mesh(new T.PlaneGeometry(.068,.102),face(null))
 card.position.set((i-2)*.082,.502,0)
 card.rotation.x=-Math.PI/2
 table.add(card)
}
parent=world
const seats=[[-.28,.97],[.28,.97],[.99,0],[.28,-.94],[-.28,-.94],[-.97,0]]
// Local -Z faces the table. Heights are relative to the seat.
const floorSeat=i=>[2,4,5].includes(i)
const benchX=table.position.x+.28,benchZ=table.position.z-.94
for(const x of [-.21,.21])for(const z of [-.16,.16])
 box(benchX+x,.208,benchZ+z,.055,.416,.055,0x56391e,'wood')
box(benchX,.20,benchZ,.43,.06,.045,0x6a4623,'wood')
box(benchX,.436,benchZ,.53,.064,.42,0x996c42,'wood',true)
box(benchX,.482,benchZ,.49,.032,.39,0x464e44,'cloth')
const colors=[0xb54b32,0x315e86,0x698044,0x983f49,0x376f75,0xd18d35]
const tones=[0xd69a71,0xe5ac85,0x985e41,0xe7b590,0xc58259,0xe0a47d]
const hair=[0x4a2d21,0xaa733b,0x201818,0x6b3223,0x312321,0x60412d]
const cloth=new Map()
function paint(c){
 if(!cloth.has(c))cloth.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}))
 return cloth.get(c)
}
function person(i){
 const root=new T.Group(),low=floorSeat(i),shirt=colors[i],skin=tones[i],locks=hair[i]
 const jeans=i%2?0x30374a:0x394556
 const [x,z]=seats[i]
 root.position.set(table.position.x+x,low?.023:i===3?.5:.535,table.position.z+z)
 root.rotation.y=Math.atan2(x,z)
 world.add(root)
 let group=root
 function mesh(geo,c,x,y,z){
  const m=new T.Mesh(geo,paint(c));m.position.set(x,y,z);group.add(m);return m
 }
 function block(x,y,z,w,h,d,c){
  const m=mesh(cube,c,x,y,z);m.scale.set(w,h,d);return m
 }
 function oval(x,y,z,w,h,d,c){
  const m=mesh(new T.SphereGeometry(1,8,6),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function limb(a,b,r,s,c){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u)
  const m=mesh(new T.CylinderGeometry(s,r,dir.length()+.018,8),c,...u.lerp(v,.5).toArray())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
 }
 const lift=low?.18:0
 oval(0,.085,0,.189,.09,.13,jeans)
 for(const side of [-1,1]){
  const hip=[side*.084,.09,0],knee=low?[side*.265,.153,-.212]:[side*.132,.07,-.345]
  const foot=low?[-side*.104,.06,-.323+side*.04]:[side*.15,-.408,-.39]
  limb(hip,knee,.091,.072,jeans);oval(...knee,.075,.075,.076,jeans)
  limb(knee,foot,.073,.047,jeans)
  oval(foot[0],foot[1]-.015,foot[2]-.047,.059,.044,.111,0x292526)
 }
 const top=.435+lift
 limb([0,.119,0],[0,top,-.044],.155,.205,shirt).scale.z=.65
 oval(0,top-.009,-.045,.217,.078,.115,shirt)
 limb([0,top,-.05],[0,top+.11,-.074],.066,.062,skin)
 oval(0,top+.044,-.061,.101,.028,.084,0x282626)
 const hands=low?.486:.282
 for(const side of [-1,1]){
  const shoulder=[side*.181,top-.01,-.044],elbow=[side*.224,hands-.11,-.138],wrist=[side*.078,hands,-.335]
  oval(...shoulder,.071,.071,.074,shirt)
  limb(shoulder,elbow,.072,.054,shirt)
  oval(...elbow,.056,.055,.054,shirt)
  limb(elbow,wrist,.056,.036,shirt)
  limb([side*.1,hands-.017,-.306],wrist,.044,.039,0xeee2c9)
  oval(...wrist,.044,.048,.036,skin)
  oval(side*.063,hands+.028,-.354,.016,.029,.015,skin)
 }
 const cards=new T.Group();root.add(cards);group=cards
 for(let j=-3;j<=3;j++){
  const m=block(j*.028,hands+.042-Math.abs(j)*.007,-.34+j*.002,.062,.092,.002,0xf0dfbb)
  m.rotation.z=-j*.18
  const back=new T.Mesh(heldCard,face(null))
  cards.add(back)
  back.position.copy(m.position);back.position.z-=.0015
  back.rotation.order='ZYX';back.rotation.y=Math.PI
  back.rotation.z=m.rotation.z
 }
 const head=new T.Group();root.add(head);group=head
 head.position.set(0,top+.182,-.088)
 const ink=0x291e1a
 oval(0,0,0,.115,.145,.114,skin)
 oval(0,-.045,-.025,.096,.091,.087,skin)
 for(let s of [-1,1]){
  oval(s*.107,-.009,0,.022,.035,.02,skin)
  block(s*.044,.006,-.104,.036,.018,.009,0xffeed8)
  block(s*.042,.005,-.111,.014,.019,.005,ink)
  block(s*.045,.027,-.105,.046,.009,.009,locks).rotation.z=s*.1
  if(i===1||i===4){
   for(const a of [-1,1]){
    block(s*.045,.006+a*.023,-.117,.068,.005,.006,ink)
    block(s*.045+a*.033,.006,-.117,.005,.046,.006,ink)
   }
   block(0,.009,-.117,.024,.005,.006,ink)
  }
 }
 oval(0,-.023,-.114,.016,.026,.021,skin)
 block(0,-.061,-.108,.049,.008,.008,0x773f32)
 oval(0,.081,.013,.125,.089,.125,locks)
 oval(0,.011,.061,.116,.122,.076,locks)
 if(i===0||i===5){
  oval(0,.1,0,.134,.084,.144,shirt)
  block(0,.064,-.127,.202,.015,.122,shirt)
  block(0,.112,-.139,.04,.031,.009,0xffe6aa)
 }else if(i===2){
  oval(0,.102,0,.135,.111,.135,0x31343b)
  limb([0,.053,0],[0,.092,0],.14,.14,0x454954)
 }else{
  for(let n=-2;n<=2;n++)oval(n*.04,.082+n*.009,-.077,.042,.049,.044,locks)
  if(i===3||i===1)for(let s of [-1,1])oval(.107*s,-.049,.039,.037,.178,.081,locks)
 }
 if(i===4||i===0){
  oval(0,-.097,-.037,.092,.058,.068,locks)
  block(0,-.046,-.112,.074,.013,.01,locks)
 }
 return {root,head,cards,low,hands,base:head.position.y,look:0,arms:root.children.slice(root.children.indexOf(cards)-14,root.children.indexOf(cards))}
}
const people=seats.map((_,i)=>person(i))

let dealing=null
let touring=false,tourTime=0
let yaw=0,pitch=0,walking=false,seat=0,dirty=true
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let flight=null,focus=-1,reaction=0,phase=''
const smooth=x=>T.MathUtils.smoothstep(x,0,1)
function showPeople(state){
 focus=state?window.seatOf(state.turn):-1
 reaction=performance.now()
 phase=state?.phase
 people.forEach((a,i)=>{
  const n=state?state.players.findIndex((_,j)=>window.seatOf(j)===i):i
  a.root.visible=n>=0&&(walking||i!==seat)
  if(!a.root.visible)return
  const p=state?.players[n]
  a.count=phase==='reveal'?2:phase==='choose'?7:!state?5:['play','taken'].includes(phase)?p.hand.length:0
  a.mood=0
  if(phase==='taken')a.mood=n===state.turn?1:-1
  if(phase==='poker'||phase==='hold')a.mood=p.win?1:-1
  if(phase==='end')a.mood=p.points===state.goal?1:-1
  if(phase==='sum'&&p.over)a.mood=-1
 })
 dirty=true
}
const up=new T.Vector3(0,1,0)
function segment(obj,a,b){
 const d=b.clone().sub(a)
 obj.position.copy(a).lerp(b,.5)
 obj.scale.y=(d.length()+.018)/obj.geometry.parameters.height
 obj.quaternion.setFromUnitVectors(up,d.normalize())
}
function arm(a,side,reach,cheer,drop){
 const [shoulder,upper,joint,lower,cuff,palm,thumb]=a.arms.slice(side===1?7:0)
 const w=new T.Vector3(side*.078,a.hands,-.335)
 if(side===1){
  w.lerp(new T.Vector3(.13,a.low?.565:.178,-.546),reach)
  w.x+=.107*Math.sin(Math.PI*reach)
  w.y+=.08*Math.sin(Math.PI*reach)
  w.lerp(new T.Vector3(.294,shoulder.position.y+.23,-.202),cheer)
 }
 w.y-=drop*.072
 const axis=w.clone().sub(shoulder.position),distance=axis.length()
 axis.normalize()
 const bend=new T.Vector3(.65*side,-1,.27)
 bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 const elbow=joint.position.copy(shoulder.position).lerp(w,.52)
 elbow.addScaledVector(bend,Math.sqrt(Math.max(.0005,.289**2-distance**2/4)))
 segment(upper,shoulder.position,elbow);segment(lower,elbow,w)
 segment(cuff,elbow.clone().lerp(w,.83),w)
 palm.position.copy(w);thumb.position.copy(w)
 thumb.position.x-=side*.018;thumb.position.y+=.026;thumb.position.z-=.022
 return w
}
function pose(now){
 const t=now/1000,f=flight
 const progress=f?Math.min(1,Math.max(0,(now-f.start)/720)):0
 const moving=f?f.seat:-1
 people.forEach((a,i)=>{
  if(!a.root.visible)return
  const {root,head,cards,low}=a
  const active=i===focus&&['play','choose'].includes(phase)
  const age=Math.max(0,(now-reaction)/1000-i*.026)
  const u=age/(phase==='end'?2.4:phase==='taken'?1.1:1.55)
  const wave=reduced.matches?0:smooth(u*5)*(1-smooth((u-.56)/.44))
  const win=a.mood>0?wave:0,loss=a.mood<0?wave:0
  const idle=reduced.matches?0:Math.sin(t*1.78+i*2.7)
  const target=people[moving>=0?moving:focus]
  let look=0
  if(target&&target!==a&&!a.mood){
   const d=target.root.position.clone().sub(root.position).applyAxisAngle(up,-root.rotation.y)
   look=T.MathUtils.clamp(Math.atan2(-d.x,-d.z),-.56,.56)
  }
  a.look+=(look-a.look)*.27
  head.rotation.y=a.look+idle*.056+loss*.33*Math.sin(age*12)
  head.rotation.x=(active?-.39:low?-.11:-.18)+idle*.035+win*(.23+.16*Math.cos(age*13))-loss*.34
  head.rotation.z=idle*.027+loss*.115*(i%2?1:-1)
  head.position.y=a.base+idle*.003+win*.016-loss*.014
  const reach=i===moving?smooth(progress/.48)*(1-smooth((progress-.53)/.47)):0
  const cheer=win*(.87+.13*Math.cos(age*14))
  arm(a,-1,0,0,loss)
  const hand=arm(a,1,reach,cheer,loss)
  if(i===moving)f.hand=root.localToWorld(hand)
  const count=Math.max(0,a.count-(i===moving?1:0))
  cards.visible=count>0
  cards.position.set(-.054*Math.max(reach,cheer,1-count/5),-.072*loss,0)
  cards.children.forEach((m,k)=>{
   const j=Math.floor(k/2)-(count-1)/2
   m.visible=Math.floor(k/2)<count
   m.position.x=j*.028;m.position.y=a.hands+.042-Math.abs(j)*.007;m.rotation.z=-j*.18
  })
 })
 if(f)f.move(progress)
}
function sit(i){
 seat=i;walking=false
 const [x,z]=seats[i]
 camera.position.set(table.position.x+x,floorSeat(i)?.805:1.09,table.position.z+z)
 yaw=Math.atan2(x,z);pitch=floorSeat(i)?-.25:playingGame?-.49:-.46
 dirty=true
 if(playingGame)return
 showPeople()
 $('status').textContent='Paikka '+(i+1)
 document.body.classList.remove('walk')
 document.querySelectorAll('#places button').forEach((b,j)=>b.classList.toggle('on',i===j))
}
const keys=new Set()
if(playingGame){
 const pile=new T.Group()
 table.add(pile)
 const geometry=new T.PlaneGeometry(.078,.114)
 const labels=document.createElement('div')
 labels.id='tableCards'
 document.body.append(labels)
 const anchor=new T.Vector3()
 window.projectTable=()=>{
  const visible=!touring&&['taken','play','reveal'].includes(phase)
  labels.hidden=!visible
  if(!visible)return
  camera.updateMatrixWorld()
  for(const node of labels.children){
   const mesh=pile.children[+node.dataset.mesh]
   mesh.getWorldPosition(anchor).project(camera)
   node.hidden=anchor.z>1||anchor.z<0
   const j=Number(node.dataset.mesh)-(phase==='reveal'?0:5)
   const n=phase==='reveal'?5:node.dataset.total
   const gap=(j-(n-1)/2)*Math.min(innerWidth*.038,innerHeight*.024)
   node.style.left=((anchor.x+1)*innerWidth/2+gap)+'px'
   node.style.top=(1-anchor.y)*50+'%'
   mesh.visible=false
  }
 }
 const slot=(j,n)=>(j-(n-1)/2)*.089
 window.animatePlay=(state,c,done,origin)=>{
  if(reduced.matches){done();return}
  const index=window.seatOf(state.turn)
  const actor=people[index]
  const card=new T.Mesh(geometry,face(c))
  const back=new T.Mesh(geometry,face(null))
  back.rotation.y=Math.PI
  card.add(back);world.add(card)
  const dest=pile.localToWorld(new T.Vector3(slot(state.table.length,state.players.length),.501,.091))
  const first=index===seat
  const start=actor.root.localToWorld(new T.Vector3(.078,actor.hands+.04,-.355))
  const endRotation=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,pile.rotation.y,0,'YXZ'))
  const from=actor.root.quaternion.clone()
  if(first&&origin){
   camera.updateMatrixWorld()
   const depth=.114*innerHeight/(2*origin.height*Math.tan(camera.fov*Math.PI/360))
   start.set((origin.left+origin.width/2)/innerWidth*2-1,1-(origin.top+origin.height/2)/innerHeight*2,.5)
   start.unproject(camera).sub(camera.position).normalize()
   start.multiplyScalar(depth/start.dot(camera.getWorldDirection(new T.Vector3()))).add(camera.position)
   from.copy(camera.quaternion)
  }
  const release=actor.root.localToWorld(new T.Vector3(.13,actor.low?.605:.218,-.566))
  flight={seat:index,start:performance.now(),card,move(u){
   const v=smooth((u-.48)/.52)
   if(first){
    card.position.lerpVectors(start,dest,smooth(u))
    card.position.y+=.068*Math.sin(Math.PI*u)
   }else if(u<.48){
    card.position.copy(this.hand);card.position.y+=.04
    card.position.addScaledVector(actor.root.getWorldDirection(new T.Vector3()),-.02)
   }else{
    card.position.lerpVectors(release,dest,v)
    card.position.y+=.077*Math.sin(Math.PI*v)
   }
   card.quaternion.slerpQuaternions(from,endRotation,smooth((u-.22)/.73))
   if(u===1){world.remove(card);flight=null;done()}
  }}
 }
 // One physical deck. Card backs only until the private selection starts.
 const stack=new T.Group()
 stack.scale.set(1.48,1.3,1.48)
 pile.add(stack)
 for(let j=0;j<12;j++){
  const layer=new T.Mesh(geometry,face(null))
  layer.rotation.x=-Math.PI/2
  layer.position.y=j*.0018
  stack.add(layer)
  const edge=new T.Mesh(cube,paint(j%2?0xc1aa87:0xffe6bf))
  edge.scale.set(.078,.0017,.114)
  edge.position.y=layer.position.y-.001
  stack.add(edge)
 }
 const traveling=Array.from({length:3},()=>{
  const front=new T.Mesh(geometry,face(null))
  const back=new T.Mesh(geometry,face(null))
  back.rotation.y=Math.PI
  front.add(back)
  return front
 })
 const shared=Array.from({length:5},(_,i)=>{
  const m=new T.Mesh(geometry,face(null))
  m.position.set((i-2)*.089,.502,0)
  m.rotation.x=-Math.PI/2
  return m
 })
 window.dealTable=(state,done)=>{
  seat=-1
  showPeople(state)
  labels.replaceChildren()
  pile.clear();pile.rotation.y=0
  pile.add(stack,...traveling,...shared)
  stack.position.set(0,.503,.163)
  const n=state.players.length,privateCount=7*n,total=privateCount+5
  const order=state.players.map((_,j)=>window.seatOf((state.round-1+j)%n))
  const interval=135,travel=260,delay=330
  const end=delay+(total-1)*interval+travel+380
  let sounded=Math.floor((state.dealTime-delay)/interval)
  const flat=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0))
  dealing=dt=>{
   if(reduced.matches){done();return}
   if(!document.hidden)state.dealTime+=dt*1000
   const elapsed=state.dealTime-delay
   const last=Math.min(total-1,Math.floor(elapsed/interval))
   const landed=Math.max(0,Math.min(total,Math.floor((elapsed-travel)/interval)+1))
   if(last>=0&&last>sounded){
    sounded=last
    window.cardSound('deal',.97+(last%5)*.045)
   }
   const size=Math.max(1,Math.round((52-last-1)*12/52))
   stack.children.forEach((m,j)=>m.visible=j<2*size)
   order.forEach((i,j)=>people[i].count=Math.min(7,Math.floor((landed+n-1-j)/n)))
   shared.forEach((m,j)=>m.visible=landed>privateCount+j)
   traveling.forEach((card,j)=>{
    const k=last-j
    card.visible=k>=landed
    if(!card.visible)return
    const u=Math.min(1,(elapsed-k*interval)/travel)
    const recipient=k<privateCount?people[order[k%n]]:null
    const dst=recipient?recipient.root.localToWorld(new T.Vector3(0,recipient.hands+.04,-.34)).sub(table.position):shared[k-privateCount].position
    card.scale.setScalar(1.48+.38*Math.sin(Math.PI*u)-.48*smooth(u))
    card.position.copy(stack.position).lerp(dst,smooth(u))
    card.position.y+=.0026*size*(1-u)+Math.sin(Math.PI*u)*(recipient?.176:.074)
    card.quaternion.slerpQuaternions(flat,recipient?recipient.root.quaternion:flat,smooth(u))
    card.rotateZ(.24*Math.sin(Math.PI*u))
   })
   if(state.dealTime>=end)done()
  }
  dirty=true
 }
 window.menuCamera=on=>{
  dealing=null
  touring=on
  if(flight){world.remove(flight.card);flight=null}
  if(on){
   seat=-1
   showPeople()
   pile.clear()
   pile.rotation.y=0
   for(let j=0;j<5;j++){
    const m=new T.Mesh(geometry,face(null))
    m.position.set((j-2)*.091,.502,0)
    m.rotation.x=-Math.PI/2
    pile.add(m)
   }
  }
  resize()
 }
 window.drawTable=(g,index)=>{
  dealing=null
  if(flight){world.remove(flight.card);flight=null}
  if(index!==seat||g.hidden)sit(index)
  showPeople(g)
  const trick=['play','taken'].includes(g.phase)
  const open=g.phase==='hold'?5:g.phase==='reveal'?g.open:0
  pile.clear()
  labels.replaceChildren()
  function place(c,x,z){
   const mesh=new T.Mesh(geometry,face(c))
   mesh.rotation.x=-Math.PI/2
   mesh.position.set(x,.501,z);pile.add(mesh)
  }
  g.board.forEach((c,i)=>place(i<open?c:null,(i-2)*.089,trick?-.091:0))
  if(trick)g.table.forEach(({c},j)=>place(c,slot(j,g.players.length),.091))
  pile.rotation.y=Math.atan2(...seats[index])
  const publicCards=trick?g.table:g.phase==='reveal'?g.board.map((c,j)=>({c:j<open?c:null})):[]
  publicCards.forEach(({c,i},j)=>{
   const el=document.createElement('img')
   el.src=window.tipoteDeck.url(c);el.dataset.mesh=trick?5+j:j;el.dataset.total=g.players.length
   el.alt=c==null?'Tipote':window.shortCard(c)
   if(g.phase==='taken'&&g.turn===i)el.className='wonTrick'
   if(g.phase==='reveal'&&j===open-1)el.className='flip'
   labels.append(el)
  })
  dirty=true
 }
 $('centerView').onclick=()=>sit(seat)
 document.body.classList.add('inRoom')
}else{
 seats.forEach((v,i)=>{
  const b=document.createElement('button');b.textContent=i+1;b.onclick=()=>sit(i);$('places').append(b)
 })
 function walk(){
  if(walking)return
  walking=true;showPeople();camera.position.set(.1,1.6,-1.09);yaw=0;pitch=-.2
  $('status').textContent='Kävely';document.body.classList.add('walk');dirty=true
 }
 $('walk').onclick=()=>walking?sit(seat):walk()
 $('status').onclick=()=>{
  walk()
  const views=[[-1.08,1.49,.62,1.62,-.16],[-1.35,1.5,-1.12,1.49,-.13],[-1.49,1.52,-.65,.14,-.12],[.1,1.6,-1.09,0,-.2]]
  const index=Number($('status').dataset.index||0)
  const [x,y,z,a,b]=views[index]
  camera.position.set(x,y,z);yaw=a;pitch=b;dirty=true
  $('status').textContent=['Keittiö','Eteinen','Oviaukko','Olohuone'][index]
  $('status').dataset.index=(index+1)%views.length
 }
 onkeydown=e=>{if('123456'.includes(e.key))sit(+e.key-1);else if(['KeyW','KeyS','KeyA','KeyD'].includes(e.code)){walk();keys.add(e.code)}}
 onkeyup=e=>keys.delete(e.code)
 onblur=()=>keys.clear()
 for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
}
let last
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e}
canvas.onpointermove=e=>{
 if(!canvas.hasPointerCapture(e.pointerId))return
 yaw-=(e.clientX-last.clientX)*.006
 pitch=T.MathUtils.clamp(pitch-(e.clientY-last.clientY)*.006,-1.52,1.42)
 last=e;dirty=true
}
function resize(){
 const top=0
 const height=innerHeight
 camera.fov=playingGame&&!touring?82:70
 if(playingGame){canvas.style.top=top+'px';canvas.style.height=height+'px'}
 camera.aspect=innerWidth/height;camera.updateProjectionMatrix()
 const pixels=touring?360:playingGame?480:288;r.setSize(Math.round(pixels*camera.aspect),pixels,false);dirty=true
}
onresize=resize;resize();sit(0)
if(playingGame)new ResizeObserver(resize).observe($('game'))
function free(x,z){
 if(x< -5.56||x>1.73||z>2.1||z< -4.06)return false
 if(z< -2.32&&(x< -2.56||x>-.46))return false
 if(people.some(({root})=>Math.hypot(x-root.position.x,z-root.position.z)<.34))return false
 return !walls.some(o=>Math.abs(x-o.position.x-o.parent.position.x)<o.scale.x/2+.14&&Math.abs(z-o.position.z-o.parent.position.z)<o.scale.z/2+.14)
}
let time=0,lastPose=-100
function frame(now){
 const previousTime=time
 const dt=Math.min(.05,(now-time)/1000);time=now
 if(dealing){dealing(Math.min(.11,Math.max(0,(now-previousTime)/1000)));dirty=true}
 if(touring&&!reduced.matches)tourTime+=dt
 if(walking&&keys.size){
  const f=keys.has('KeyW')-keys.has('KeyS'),s=keys.has('KeyD')-keys.has('KeyA')
  const p=camera.position,v=dt*1.65/Math.max(1,Math.hypot(f,s))
  const x=p.x+(s*Math.cos(yaw)-f*Math.sin(yaw))*v,z=p.z-(f*Math.cos(yaw)+s*Math.sin(yaw))*v
  if(free(x,p.z))p.x=x
  if(free(p.x,z))p.z=z
  dirty=true
 }
 if(dirty||(!reduced.matches||flight)&&now-lastPose>=(touring?50:flight?40:80)){
  pose(now);lastPose=now;dirty=true
 }
 if(dirty){
  if(dealing){
   const portrait=camera.aspect<.94
   camera.position.set(table.position.x+(portrait?-.8:-.19),2.46,table.position.z+(portrait?.14:.94))
   camera.lookAt(table.position.x,.58,table.position.z)
  }else if(touring){
   const t=tourTime*.127
   const wide=camera.aspect>1.12
   const angle=.62+.46*Math.sin(t)
   const distance=wide?2.16:2.28
   camera.position.set(.37-distance*Math.cos(angle),1.52+.13*Math.cos(t*2),.45-distance*Math.sin(angle))
   const shift=wide?Math.min(.94,camera.aspect*.46):0
   camera.lookAt(.37+shift*Math.sin(angle),wide?.73:.45,.45-shift*Math.cos(angle))
  }else camera.rotation.set(pitch,yaw,0,'YXZ')
  window.projectTable?.();r.render(world,camera);dirty=false
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
