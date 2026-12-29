const cloudGame=document.documentElement.hasAttribute('data-cloud')
async function shareInvite(){
 const url=netEl('address').textContent
 try{
  if(navigator.share)await navigator.share({title:'Tipote',text:'Tule pelaamaan Tipotea!',url})
  else{await navigator.clipboard.writeText(url);netEl('shareRoom').textContent='Linkki kopioitu'}
 }catch(e){if(e.name!=='AbortError')netEl('netError').textContent='Kopioi kutsulinkki yllä olevasta osoitteesta.'}
}
let link=null,pollTimer,requesting=false,queued=null,animating=false
const netEl=id=>document.getElementById(id)
function notice(msg){netEl('netNote').textContent=msg;netEl('netNote').hidden=!msg}
function onlineMenu(){
 if(link){lobbyView();return}
 const file=location.protocol==='file:'
 netEl('lanInfo').hidden=!file
 netEl('joinForm').hidden=file
 netEl('waiting').hidden=true
 netEl('netError').textContent=''
 netEl('shareRoom').textContent='Jaa kutsulinkki'
 if(cloudGame)netEl('networkHelp').textContent='Luo huone tai liity kaverin koodilla. Pidä välilehti auki pelin ajan.'
 netEl('createBtn').hidden=!cloudGame&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'
 if(/^\/\d{6}$/.test(location.pathname))netEl('joinCode').value=location.pathname.slice(1)
 if(!network.open)network.showModal()
}
async function request(payload){
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),6000)
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal})
  const data=await res.json()
  if(data.retry)throw Error("retry")
  if(data.error)throw Object.assign(Error(data.error),{rule:true})
  return data
 }finally{clearTimeout(timeout)}
}
async function enterRoom(action){
 if(requesting||link)return
 requesting=true
 const err=netEl('netError')
 err.textContent='Yhdistetään…'
 try{
  const data=await request({action,code:netEl('joinCode').value.trim(),name:netEl('nick').value.trim()})
  link={key:data.key,code:data.state.code,invite:data.invite,step:0,state:data.state}
  err.textContent=''
  lobbyView()
  schedulePoll()
 }catch(e){err.textContent=e.rule?e.message:'Palvelimeen ei saada yhteyttä.'}
 finally{requesting=false}
}
function lobbyView(){
 const s=link.state
 netEl('lanInfo').hidden=netEl('joinForm').hidden=true
 netEl('waiting').hidden=false
 netEl('roomNo').textContent=s.code
 const url=(link.invite||location.origin)+'/'+s.code
 netEl('address').textContent=url
 netEl('roster').textContent=s.players.map((p,i)=>p.name+(i===s.viewer?' (sinä)':'')).join(' · ')
 netEl('startOnline').hidden=s.viewer!==0||s.phase!=='lobby'
 netEl('startOnline').disabled=s.players.length<2
 netEl('waitingText').textContent=s.phase!=='lobby'?'Verkkopeli on käynnissä.':s.viewer?'Odotetaan aloittajaa.':s.players.length<2?'Jaa kutsulinkki kavereille.':'Voit aloittaa tai odottaa lisää pelaajia.'
 netEl('dismissNet').hidden=s.phase==='lobby'
 netEl('exitRoom').textContent=s.phase==='lobby'&&s.viewer!==0?'Poistu huoneesta':'Sulje huone kaikilta'
 if(!network.open)network.showModal()
}
function schedulePoll(){
 clearTimeout(pollTimer)
 if(link)pollTimer=setTimeout(()=>netAct('poll'),380)
}
function disconnect(msg){
 clearTimeout(pollTimer)
 link=null;animating=false;queued=null
 if(g?.online)g=null
 network.close()
 notice('')
 mainMenu()
 if(msg){onlineMenu();netEl('netError').textContent=msg}
}
async function leaveRoom(){
 if(!link)return
 if((link.state.phase!=='lobby'||link.state.viewer===0)&&!confirm('Suljetaanko huone kaikilta pelaajilta?'))return
 const {key,code}=link
 disconnect()
 request({action:'leave',key,code}).catch(()=>{})
}
async function netAct(action,extra={}){
 if(!link||link.pending)return
 if(link.poll&&action!=='poll'){link.poll=null}
 const session=link
 const marker={}
 if(action==='poll')session.poll=marker
 else session.pending=true
 clearTimeout(pollTimer)
 try{
  const data=await request({action,key:session.key,code:session.code,version:session.state.version,step:session.step,...extra})
  if(link!==session||action==='poll'&&marker!==session.poll)return
  notice('');netEl('netError').textContent=''
  if(!data.state)return
  const last=session.state
  session.step=data.step;session.state=data.state
  if(data.state.phase==='lobby'){lobbyView();return}
  if(last.phase==='lobby')network.close()
  if(animating||g?.online&&g.phase==='dealing'){queued=data.state;return}
  receive(data.state)
 }catch(e){
  if(link!==session||action==='poll'&&marker!==session.poll)return
  if(e.rule&&action==='poll'){disconnect(e.message);return}
  const msg=e.rule?e.message:'Yhteys katkesi. Yritetään uudelleen…'
  notice(msg);netEl('netError').textContent=msg
 }finally{
  if(action!=='poll')session.pending=false
  if(link===session)schedulePoll()
 }
}
function receive(s){
 const old=g
 const fresh=!old?.online||old.round!==s.round||old.phase==='end'&&s.phase==='choose'
 const next={...s,humans:1,firstSeat:0,hidden:false,selected:!fresh&&s.phase==='choose'?old.selected:[]}
 if(fresh&&s.phase==='choose'&&window.dealTable&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  queued=s;g={...next,phase:'dealing',dealTime:0};render();return
 }
 const apply=()=>{
  animating=false
  if(!link)return
  g=next
  render()
  if(queued){const latest=queued;queued=null;receive(latest)}
 }
 if(!fresh&&old.phase==='play'&&s.table.length===old.table.length+1&&old.trick===s.trick){
  const last=s.table.at(-1)
  const el=game.querySelector('.hand button[data-id="'+last.c+'"]')
  if(el)el.style.visibility='hidden'
  game.inert=true;animating=true
  const done=()=>{sound.play('play');apply()}
  if(window.animatePlay)window.animatePlay(old,last.c,done,el?.getBoundingClientRect())
  else done()
 }else{
  if(s.phase==='reveal'&&s.open>0)sound.play('deal')
  apply()
 }
}
function finishOnlineDeal(){
 const s=queued||link.state
 queued=null
 g={...s,humans:1,firstSeat:0,hidden:false,selected:[]}
 render()
}
network.addEventListener('cancel',e=>{if(link?.state.phase==='lobby')e.preventDefault()})
if(/^\/\d{6}$/.test(location.pathname))onlineMenu()
