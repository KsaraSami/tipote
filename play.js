let g,timer
const icons=['🦊','🐻','🐼','🐯','🐸','🐨'],names=['Sinä','Otso','Paju','Tiikeri','Sisu','Kajo']
const suits='♣♦♠♥',kinds=['Korkein kortti','Pari','Kaksi paria','Kolmoset','Suora','Väri','Täyskäsi','Neloset','Värisuora']
function opts(n,min=1){return Array.from({length:n-min+1},(_,i)=>'<option>'+(i+min)+'</option>').join('')}
function counts(){local.innerHTML=opts(+total.value)}
function settings(){firstSeat.value=g?.firstSeat||0;total.innerHTML=opts(6,2);total.value=g?.players.length||4;counts();local.value=g?.humans||1;replaceWarning.hidden=!g||g.phase==="end";setup.showModal()}
function start(n,h,firstSeat=0){
 g={firstSeat,viewer:0,round:0,goal:5,humans:h,players:Array.from({length:n},(_,i)=>({bot:i>=h,name:i<h&&h>1?'Pelaaja '+(i+1):names[i],points:0}))}
 nextRound()
}
function nextRound(){
 sound.unlock()
 deal(g)
 g.viewer=0;g.hidden=false;g.dealTime=0
 if(window.dealTable&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  g.phase='dealing';render()
 }else finishDeal()
}
function finishDeal(){
 if(g.online)return finishOnlineDeal()
 g.phase='choose';g.turn=0;privacy()
}
function privacy(){g.hidden=g.humans>1&&!g.players[g.turn].bot;render()}
let pick=null
function toggle(c){
 if(game.inert)return
 if(g.phase==='play')pick=pick===c?null:c
 else if(g.selected.includes(c))g.selected=g.selected.filter(x=>x!==c)
 else if(g.selected.length<2)g.selected.push(c)
 else return
 sound.play('pick',g.phase==='play'?(pick===c?1:.8):(g.selected.includes(c)?1:.8))
 refreshFan()
}
function refreshFan(){
 const choose=g.phase==='choose'
 const list=[...game.querySelectorAll('.fan .card')]
 const lifted=choose?g.selected:pick===null?[]:[pick]
 const space=list.length>5?.59:list.length>3?.72:.85
 const raisedGaps=list.slice(0,-1).filter(el=>lifted.includes(+el.dataset.id)).length
 const extra=raisedGaps*(.88-space)
 const shrink=list.length>5?extra/Math.max(1,list.length-1-raisedGaps):0
 let offset=-(space*(list.length-1)+(list.length>5?0:extra))/2
 for(const el of list){
  const c=Number(el.dataset.id)
  const on=choose?g.selected.includes(c):c===pick
  el.style.setProperty('--x',offset+'em')
  offset+=on ? .88 : space-shrink
  el.classList.toggle('raised',on)
  el.setAttribute('aria-pressed',String(on))
  if(choose)el.disabled=!on&&g.selected.length===2
 }
 const send=document.getElementById('send')
 if(!send)return
 send.disabled=choose?g.selected.length!==2:pick==null
 send.textContent=choose?(send.disabled?'Valitse holdemiin  '+g.selected.length+' / 2':'Lukitse  2 / 2'):pick==null?'Valitse kortti':'Pelaa  '+shortCard(pick)
}
function shortCard(c){return '23456789TJQKA'[c%13].replace('T','10')+suits[suit(c)]}
function fan(cards,allowed,mode){
 const n=cards.length
 if(!n)return ''
 const step=n>5?.59:n>3?.72:.85
 const width=1+step*(n-1)
 const items=cards.map((c,j)=>{
  const d=j-(n-1)/2
  const can=allowed.includes(c)
  return card(c,can?'toggle('+c+')':'',!can&&mode?'dim':'').replace('<button ', '<button data-id="'+c+'" style="--x:'+d*step+'em;--y:'+d*d*.028+'em;--angle:'+d*5+'deg" ')
 }).join('')
 return '<div class="fan hand" style="--reach:'+width/2+'em">'+grip(false)+grip(true)+items+'</div>'
}
function grip(right){
 const colors=['#c84d31','#355d91','#788533','#a13842','#3e817c','#d59127']
 const sleeve=colors[seatOf(g.viewer||0)]
 const hand=right?'right':'left'
 return '<svg aria-hidden="true" class="wrist '+hand+'" viewBox="0 0 100 110"><path fill="#392436" d="M0 110V85L35 53 49 23 73 8 94 18 98 50 81 72 60 110Z"/><path fill="#ac6045" d="M34 64L43 32 59 16 81 9 96 24 93 47 76 72 56 85Z"/><path fill="#e69a6d" d="M36 58L45 28 62 13 83 11 89 32 66 64Z"/><path fill="#ffc48b" d="M45 29L61 13 80 10 54 34 39 52Z"/><path fill="#854534" d="M50 48L85 33 67 66 51 77Z"/><path fill="#242037" d="M0 88L34 50 66 79 49 110H0Z"/><path fill="'+sleeve+'" d="M0 90L33 54 60 80 45 110H0Z"/><path fill="#ffffff38" d="M0 90L33 54 44 66 7 110H0Z"/><path fill="#110d2255" d="M19 110L52 72 60 80 45 110Z"/><path fill="#eacfa1" d="M28 59L33 54 60 80 57 86Z"/></svg>'+
 '<svg aria-hidden="true" class="thumb '+hand+'" viewBox="0 0 100 110"><path fill="#733d31" d="M41 54L47 33 65 21 78 21 84 26 82 35 68 46 61 61 49 64Z"/><path fill="#dc8964" d="M41 53L48 34 66 22 77 22 82 27 80 34 67 44 58 59 50 62Z"/><path fill="#f3ad7a" d="M41 52L48 34 66 22 77 22 53 47Z"/><path fill="#ffd1a0" d="M63 27L72 23 79 26 78 32 69 36Z"/></svg>'
}
function lock(){
 if(g.online)return netAct('lock',{cards:g.selected})
 const p=g.players[g.turn];p.hold=g.selected;p.five=p.cards.filter(c=>!p.hold.includes(c));p.hand=p.five.slice();g.selected=[]
 if(++g.turn===g.humans){g.turn=(g.round-1)%g.players.length;g.phase='play'}
 privacy()
}
function throwCard(c){
 if(game.inert||g.phase!=='play'||!legal(g.players[g.turn].hand,g.table).includes(c))return
 if(g.online)return netAct('play',{card:c})
 if(!window.animatePlay)return play(c)
 game.inert=true
 const el=game.querySelector('.hand button[data-id="'+c+'"]')
 if(el)el.style.visibility='hidden'
 window.animatePlay(g,c,()=>play(c),el?.getBoundingClientRect())
}
function play(c){
 sound.play("play",.97+Math.random()*.06)
 playMove(g,c)
 if(g.phase==='play')privacy()
 else render()
}
function advance(){
 if(g.online)return netAct('ready')
 if(g.phase==='reveal'&&g.open<5)sound.play('deal',.91)
 advancePhase(g)
 if(g.phase==='play')privacy()
 else render()
}
function card(c,action='',state=''){
 const art='<img draggable="false" alt="" src="'+tipoteDeck.url(c)+'">'
 if(c==null)return '<div class="card back" aria-label="Tipote">'+art+'</div>'
 const label='23456789TJQKA'[c%13].replace('T','10')+suits[suit(c)]
 return '<button class="card '+state+'" '+(action?'onclick="'+action+'"':'disabled')+' aria-label="'+label+'">'+art+'</button>'
}
function browseDeck(s=2,c=38){
 const names=['Risti','Ruutu','Pata','Hertta']
 preview.innerHTML=card(null)+card(c)
 suitTabs.innerHTML=names.map((name,i)=>'<button aria-pressed="'+(s===i)+'" onclick="browseDeck('+i+','+(i*13+c%13)+')">'+name+'</button>').join('')
 faces.innerHTML=Array.from({length:13},(_,j)=>card(s*13+j,'browseDeck('+s+','+(s*13+j)+')',c%13===j?'chosen':'')).join('')
 if(!pack.open)pack.showModal()
}
const row=(a,cls='')=>'<div class="cards '+cls+'">'+a.join('')+'</div>'
const btn=(label,action,off=false)=>'<button class="gold" onclick="'+action+'" '+(off?'disabled':'')+'>'+label+'</button>'
function seatOf(i){
 return ((g.firstSeat||0)+6-Math.round(i*6/g.players.length))%6
}
function render(){
 if(!home.hidden){
  home.hidden=true
  document.body.classList.remove('menuOpen')
  window.menuCamera?.(false)
 }
 game.inert=false
 clearTimeout(timer)
 if(!g.online&&!g.hidden&&['choose','play'].includes(g.phase)&&!g.players[g.turn].bot)g.viewer=g.turn
 const index=seatOf(g.viewer||0)
 if(g.phase==='dealing'){
  document.body.dataset.phase='dealing'
  game.innerHTML='<button class="skipDeal" onclick="finishDeal()">Ohita jako »</button>'
  window.dealTable(g,finishDeal)
  return
 }
 window.drawTable?.(g,index)
 pick=null
 document.body.dataset.phase=g.hidden?'pass':g.phase
 const {players:a,turn:t,phase:f,selected:sel}=g,p=a[t],choose=f==='choose',playing=f==='play',taken=f==='taken',hold=f==='hold',show=hold||f==='poker'
 let html='<div class="rivals">'+a.map((x,i)=>i===g.viewer?'':'<span class="'+(playing&&i===t?'turn':'')+'">'+x.name+' <b>'+x.points+'</b></span>').join('')+'</div><div class="dock">'
 if(!window.drawTable&&!g.hidden){
  if(playing||taken)html+=row(g.table.map(x=>card(x.c)),'fallback')
  if(f==='reveal')html+=row(g.board.map((c,i)=>card(i<g.open?c:null)),'fallback')
 }
 if(g.hidden)html+='<section><h2>Anna laite pelaajalle</h2><h1>'+icons[t]+' '+p.name+'</h1>'+btn('Näytä kortit','g.hidden=false;render()')+'</section>'
 else{
 if(f==='reveal'){
  html+=fan(a[g.viewer].hold,[],false)
  if(!g.online)timer=setTimeout(advance,1000)
 }else if(choose){
  const self=a[g.viewer]
  if(g.online&&self.locked)html+='<div class="toast">Valmiina '+a.filter(x=>x.locked).length+' / '+a.length+'</div>'
  else html+=fan(self.cards,self.cards,true)+'<button class="gold" id="send" onclick="lock()" disabled></button>'
 }else if(playing||taken){
  const me=a[g.viewer]
  if(taken){
   html+='<div class="toast">'+p.name+' voitti tikin'+(g.trick===5?' +'+(rank(winner(g.table).c)===2?2:1):'')+'</div>'+btn(g.trick===5?'Näytä pokerikädet':'Seuraava tikki','advance()')
  }else{
   const mine=!p.bot&&(!g.online||t===g.viewer)
   if(!p.bot||g.humans===1)html+=fan(me.hand,mine?legal(me.hand,g.table):[],mine)
   if(mine)html+='<button class="gold" id="send" onclick="throwCard(pick)" disabled></button>'
   if(p.bot)timer=setTimeout(()=>{const cards=legal(p.hand,g.table).sort((a,b)=>rank(a)-rank(b));throwCard(cards[g.trick>=4?cards.length-1:0])},460)
  }
 }else if(show){
 if(hold)html+=row(g.board.map(c=>card(c)),'community')
 html+='<h2>'+g.results.at(-1)+'</h2>'+a.map(x=>'<div class="result '+(x.win?'winner':'')+'"><div>'+x.name+(x.win?' +1':'')+'<br><small>'+kinds[Math.floor(x.show.value/15**5)]+'</small>'+(hold?'<br>'+x.hold.map(c=>'23456789TJQKA'[c%13].replace('T','10')+suits[suit(c)]).join(' '):'')+'</div>'+row(x.show.hand.map(c=>card(c)),'mini')+'</div>').join('')+btn(hold?'Näytä kierroksen tulos':'Aloita holdem','advance()')
 }else html+='<section><h1>'+g.title+'</h1><p>'+g.results.join('<br>')+'</p>'+a.map(x=>'<div class="result">'+x.name+'<b>'+x.start+' → '+x.points+(x.over?' (ylitys)':'')+'</b></div>').join('')+btn(f==='end'?'Uusi peli':'Seuraava jako',g.online?'advance()':f==='end'?'start(g.players.length,g.humans,g.firstSeat||0)':'nextRound()')+'</section>'
 }
 game.innerHTML=html+'</div>'
 if(g.online&&a[g.viewer].ready){
  const b=game.querySelector('.gold')
  if(b){b.disabled=true;b.textContent='Valmiina '+a.filter(x=>x.ready).length+' / '+a.length}
 }
 refreshFan()
 if(g.hidden)window.scrollTo(0,0)
}

function mainMenu(){
 if(g?.online){lobbyView();return}
 clearTimeout(timer)
 document.body.classList.add('menuOpen')
 game.replaceChildren()
 home.hidden=false
 resume.hidden=!g||g.phase==='end'
 window.menuCamera?.(true)
 home.querySelector('button:not([hidden])').focus({preventScroll:true})
}
function resumeGame(){
 if(g.humans>1&&['choose','play'].includes(g.phase))privacy()
 else render()
}
function makeLogo(){
 const logo=document.createElement('canvas')
 logo.width=68;logo.height=20
 const ctx=logo.getContext('2d')
 ctx.drawImage(tipoteDeck.draw(null),-6,-82)
 const img=ctx.getImageData(0,0,68,20)
 for(let i=0;i<img.data.length;i+=4)if(img.data[i]<100)img.data[i+3]=0
 ctx.putImageData(img,0,0)
 wordmark.src=logo.toDataURL()
}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return
 if(home.hidden){
  if(e.key==='Escape')mainMenu()
  return
 }
 const list=[...home.querySelectorAll('button:not([hidden])')]
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault()
  const step=e.key==='ArrowDown'?1:-1
  list[(list.indexOf(document.activeElement)+step+list.length)%list.length].focus()
 }
})
makeLogo()
mainMenu()