const rank=c=>c%13+2, suit=c=>Math.floor(c/13)
function combinations(a,n){
 if(!n)return [[]]
 return a.flatMap((c,i)=>combinations(a.slice(i+1),n-1).map(b=>[c,...b]))
}
function score(cards){
 const r=cards.map(rank).sort((a,b)=>b-a)
 const count=x=>r.filter(y=>y===x).length
 const u=[...new Set(r)].sort((a,b)=>count(b)-count(a))
 const flush=cards.every(c=>suit(c)===suit(cards[0]))
 const straight=u.length===5&&(r[0]-r[4]===4||r.join()==='14,5,4,3,2')
 const type=straight&&flush?8:count(u[0])===4?7:u.length===2?6:flush?5:straight?4:count(u[0])===3?3:u.length===3?2:u.length===4?1:0
 return [type,...(straight?[r[0]===14&&r[1]===5?5:r[0]]:u),0,0,0,0].slice(0,6).reduce((a,b)=>a*15+b)
}
function best(cards){
 return combinations(cards,5).map(hand=>({hand,value:score(hand)})).sort((a,b)=>b.value-a.value)[0]
}
function legal(hand,table){
 const same=hand.filter(c=>table.length&&suit(c)===suit(table[0].c))
 return same.length?same:hand
}
function winner(table){
 return table.reduce((a,b)=>suit(a.c)===suit(b.c)&&rank(b.c)>rank(a.c)?b:a)
}
function finish(g){
 for(const p of g.players)if(p.points>g.goal){p.points=0;p.over=true}
 const wins=g.players.filter(p=>p.points===g.goal)
 if(wins.length>1)g.goal+=5
 return wins.length===1?wins[0]:null
}
function deal(g){
 const d=Array.from({length:52},(_,i)=>i)
 for(let i=51;i;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
 g.board=d.splice(0,5)
 for(const p of g.players){
 p.cards=d.splice(0,7).sort((a,b)=>a-b)
 p.over=false;p.start=p.points;p.hold=[];p.hand=[];p.five=[]
 if(p.bot){
 const options=combinations(p.cards,5)
 const quality=h=>Math.floor(score(h)/15**5)*8+h.reduce((s,c)=>s+rank(c),0)*0.45+Math.random()*7
 p.five=options.map(h=>[quality(h),h]).sort((a,b)=>b[0]-a[0])[0][1]
 p.hand=p.five.slice();p.hold=p.cards.filter(c=>!p.hand.includes(c))
 }
 }
 Object.assign(g,{phase:'choose',turn:g.round%g.players.length,table:[],trick:1,results:[],selected:[]})
 g.round++
}

function playMove(g,c){
 const p=g.players[g.turn]
 if(!legal(p.hand,g.table).includes(c))return
 p.hand.splice(p.hand.indexOf(c),1)
 g.table.push({c,i:g.turn})
 if(g.table.length===g.players.length){
 const w=winner(g.table);g.turn=w.i;g.phase='taken'
 if(g.trick===5){
 const pts=rank(w.c)===2?2:1
 g.players[w.i].points+=pts
 g.results.push('Tikki · '+g.players[w.i].name+' +'+pts)
 }
 }else{g.turn=(g.turn+1)%g.players.length}
}
function advancePhase(g){
 if(g.phase==='poker'){g.phase='reveal';g.open=0;return}
 if(g.phase==='reveal'&&g.open<5){g.open++;return}
 if(g.phase==='taken'&&g.trick<5){g.table=[];g.trick++;g.phase='play';return}
 if(g.phase==='hold'){
 const old=g.goal,w=finish(g)
 g.phase=w?'end':'sum';g.title=w?w.name+' voitti pelin!':old!==g.goal?'Uusi tavoite on '+g.goal:'Kierros päättyi'
 }else{
 g.phase=g.phase==='taken'?'poker':'hold'
 for(const p of g.players)p.show=best(g.phase==='hold'?p.hold.concat(g.board):p.five)
 const max=Math.max(...g.players.map(p=>p.show.value))
 const wins=g.players.filter(p=>p.win=p.show.value===max)
 wins.forEach(p=>p.points++)
 g.results.push((g.phase==='hold'?'Holdem':'Pokeri')+' · '+wins.map(p=>p.name).join(', ')+' +1')
 }
}

if(typeof module!=='undefined')module.exports={deal,playMove,advancePhase,legal}
