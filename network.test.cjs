const assert=require('node:assert/strict')
const {act,rooms,tick}=require('./server.cjs')
const {legal}=require('./engine')
for(let n=2;n<=6;n++){
 const host=act({action:'create',name:'Sami'})
 const code=host.state.code
 const keys=[host.key]
 for(let i=1;i<n;i++)keys.push(act({action:'join',name:'P'+i,code}).key)
 const r=rooms.get(code)
 const send=(i,action,extra={})=>act({code,key:keys[i],action,step:r.step,...extra}).state
 send(0,'start')
 for(let i=0;i<n;i++){
  const {players,board}=send(i,'poll')
  assert.equal(players[i].cards.length,7)
  assert.ok(board.every(c=>c===null))
  for(let j=0;j<n;j++)if(i!==j){
   assert.deepEqual(players[j].cards,[])
   assert.deepEqual(players[j].hold,[])
   assert.ok(players[j].hand.every(c=>c===null))
  }
  send(i,'lock',{cards:players[i].cards.slice(0,2)})
 }
 for(let k=1;k<=5;k++){
  for(let j=0;j<n;j++){
   const i=r.turn
   const c=legal(r.players[i].hand,r.table)[0]
   assert.throws(()=>send((i+1)%n,'play',{card:c}))
   send(i,'play',{card:c})
  }
  assert.equal(r.phase,'taken')
  keys.forEach((_,i)=>send(i,'ready'))
 }
 assert.equal(r.phase,'poker')
 for(let i=0;i<n;i++)assert.equal(send(i,'poll').players[(i+1)%n].hold.length,0)
 keys.forEach((_,i)=>send(i,'ready'))
 for(let i=0;i<6;i++){
  assert.equal(send(0,'poll').board.filter(c=>c!=null).length,i)
  r.next=0;tick()
 }
 assert.equal(r.phase,'hold')
 keys.forEach((_,i)=>send(i,'ready'))
 assert.equal(r.phase,'sum')
 keys.forEach((_,i)=>send(i,'ready'))
 assert.equal(r.round,2);assert.equal(r.turn,1)
 send(0,'leave')
 assert.ok(!rooms.has(code))
}
console.log('2–6 pelaajan verkkopelit OK')
