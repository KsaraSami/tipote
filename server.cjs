const http=require('node:http'), fs=require('node:fs'), os=require('node:os')
const {randomInt,randomUUID}=require('node:crypto')
const {deal,playMove,advancePhase,legal}=require('./engine')
const rooms=new Map()
function check(condition,message='Toiminto ei ole enää mahdollinen.'){
 if(!condition)throw Error(message)
}
function newRound(r){
 deal(r)
 r.open=0;r.title='';r.ready.clear()
 for(const p of r.players){delete p.show;delete p.win}
}
function snapshot(r,viewer){
 const {phase,round,goal,turn,trick,table,results,open,title,version,code}=r
 const reveal=['hold','sum','end'].includes(phase)
 const players=r.players.map((p,i)=>{
  const self=i===viewer
  const out={name:p.name,points:p.points,start:p.start,over:p.over,ready:r.ready.has(p.key),locked:!!p.hold?.length}
  if(phase==='lobby')return out
  out.hand=self?p.hand:Array(p.hand.length).fill(null)
  out.cards=self?p.cards:[]
  out.hold=self||reveal?p.hold:[]
  if(phase==='poker'||phase==='hold'){out.win=p.win;out.show=p.show}
  return out
 })
 return {code,online:true,viewer,players,version,phase,round,goal,turn,trick,table,results,open,title,
  board:r.board?.map((c,i)=>reveal||phase==='reveal'&&i<open?c:null)}
}
function join(r,name){
 check(r.phase==='lobby','Peli on jo alkanut.')
 check(r.players.length<6,'Huone on täynnä.')
 check(typeof name==='string'&&/^[\p{L}\p{N} _-]{1,14}$/u.test(name)&&name.trim(),'Anna nimimerkki, jossa on 1–14 kirjainta tai numeroa.')
 name=name.trim()
 check(!r.players.some(p=>p.name.toLowerCase()===name.toLowerCase()),'Nimi on jo käytössä.')
 const key=randomUUID()
 r.players.push({key,name,points:0,last:Date.now()})
 r.version++
 return {key,state:snapshot(r,r.players.length-1)}
}
function act(b,local=true){
 const {action,code,key,step}=b
 if(action==='create'){
  check(local,'Huone luodaan palvelinkoneella.')
  let id
  do{id=randomInt(100000,1000000).toString()}while(rooms.has(id))
  const r={phase:'lobby',round:0,goal:5,players:[],ready:new Set(),code:id,step:0,version:0}
  const out=join(r,b.name)
  rooms.set(id,r);return out
 }
 const r=rooms.get(code)
 check(r,'Huonetta ei löydy tai se on suljettu.')
 if(action==='join')return join(r,b.name)
 const i=r.players.findIndex(p=>p.key===key)
 check(i>=0,'Pelaajapaikka ei ole enää käytössä.')
 const p=r.players[i]
 p.last=Date.now()
 if(action==='leave'){
  if(i===0||r.phase!=='lobby')rooms.delete(code)
  else{r.players.splice(i,1);r.version++}
  return {}
 }
 if(action==='poll'&&b.version===r.version)return {}
 if(action!=='poll'){
  if(step!==r.step)return {state:snapshot(r,i),step:r.step}
  if(action==='start'){
   check(i===0&&r.phase==='lobby'&&r.players.length>=2)
   newRound(r);r.step++
  }else if(action==='lock'){
   const v=b.cards
   check(r.phase==='choose'&&!p.hold.length&&Array.isArray(v)&&v.length===2&&v[0]!==v[1]&&v.every(c=>p.cards.includes(c)))
   p.hold=v;p.five=p.cards.filter(c=>!v.includes(c));p.hand=p.five.slice()
   if(r.players.every(x=>x.hold.length)){r.phase='play';r.step++}
  }else if(action==='play'){
   check(r.phase==='play'&&r.turn===i&&legal(p.hand,r.table).includes(b.card))
   playMove(r,b.card);r.step++
  }else if(action==='ready'){
   check(['taken','hold','poker','sum','end'].includes(r.phase))
   r.ready.add(key)
   if(r.ready.size===r.players.length){
    r.ready.clear()
    if(r.phase==='end'){
     r.goal=5;r.round=0;r.players.forEach(p=>p.points=0);newRound(r)
    }else if(r.phase==='sum')newRound(r)
    else advancePhase(r)
    r.step++
    if(r.phase==='reveal')r.next=Date.now()+1000
   }
  }else check(false)
  r.version++
 }
 return {state:snapshot(r,i),step:r.step}
}
function tick(){
 const now=Date.now()
 for(const [code,r] of rooms){
  if(r.players.some(p=>now-p.last>180000)){
   if(r.phase!=='lobby'||now-r.players[0].last>180000){rooms.delete(code);continue}
   r.players=r.players.filter(p=>now-p.last<=180000);r.version++
  }
  if(r.phase==='reveal'&&now>=r.next){
   advancePhase(r);r.next=now+1000;r.step++;r.version++
  }
 }
}
const gate='<!doctype html><html lang="fi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tipote</title><style>body{background:#171424;color:#ffd782;text-align:center;padding:12vh 0;font:18px monospace}input,button{padding:14px;font:inherit;width:230px;box-sizing:border-box;margin:6px;border:0}button{background:#ffc455}</style><h1>Tipote</h1><p>Anna kuusinumeroinen huonekoodi.</p><form onsubmit="location.href=location.origin+String.fromCharCode(47)+this.elements.code.value;return false"><input name="code" inputmode="numeric" pattern="[0-9]{6}" required placeholder="Huonekoodi"><br><button>Liity peliin</button></form></html>'
function server(local,invite){
 return http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','DENY')
  function send(status,data,mime='application/json'){
   res.writeHead(status,{'Content-Type':mime+'; charset=utf-8'})
   res.end(typeof data==='string'?data:JSON.stringify(data))
  }
  if(req.method==='GET'){
   if(req.url==='/'&&!local)return send(200,gate,'text/html')
   if(local&&req.url==='/'||/^\/\d{6}$/.test(req.url)&&rooms.has(req.url.slice(1)))
    return send(200,fs.readFileSync(__dirname+'/Tipote.html','utf8'),'text/html')
   return send(404,'Huonetta ei löydy. Tarkista koodi ja palaa takaisin.','text/plain')
  }
  if(req.method!=='POST'||req.url!=='/api'||req.headers['content-type']!=='application/json'||req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return send(403,{error:'Virheellinen pyyntö.'})
  try{
   let raw=''
   req.setEncoding('utf8')
   for await(const part of req){raw+=part;check(raw.length<1500)}
   const out=act(JSON.parse(raw),local)
   if(local&&out.state?.viewer===0)out.invite=invite
   send(200,out)
  }catch(e){send(400,{error:e.message})}
 })
}
if(require.main===module){
 const port=Number(process.env.PORT||3789)
 const lan=process.argv.includes('--lan')
 const ip=lan&&Object.entries(os.networkInterfaces()).filter(([k])=>!/virtual|vEthernet|vpn|tailscale/i.test(k)).flatMap(([,a])=>a).find(a=>a.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))?.address
 const invite='http://'+(ip||'127.0.0.1')+':'+port
 if(lan&&!ip){console.error('Lähiverkkoa ei löytynyt. Tarkista yhteys.');process.exit(1)}
 if(ip)server(false,invite).listen(port,ip,()=>console.log('Pelaajat: '+invite))
 server(true,invite).listen(port,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+port+'/'
  console.log('Tipote: '+url+'  |  Sulje Ctrl+C')
  if(process.platform==='win32'&&process.argv.includes('--open')){
   require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true},err=>{
    if(err)console.log('Avaa selaimessa '+url)
   })
  }
 })
 setInterval(tick,100)
}
module.exports={act,tick,server,rooms}
