const randomUUID=()=>crypto.randomUUID()
const randomInt=(lo,hi)=>lo+crypto.getRandomValues(new Uint32Array(1))[0]%(hi-lo)
const ttl=180000
const encode=r=>JSON.stringify({...r,ready:[...r.ready]})
async function run(db,b){
 const create=b.action==='create'
 if(!create&&!(typeof b.code==='string'&&/^\d{6}$/.test(b.code)))throw Error('Anna kuusinumeroinen huonekoodi.')
 for(let attempt=0;attempt<6;attempt++){
  const now=Date.now()
  const rooms=new Map()
  const {act,tick}=gameRules(rooms)
  let prev,revision,changed=false
  if(!create){
   const row=await db.prepare('SELECT rev,state FROM rooms WHERE code=? AND expires>?').bind(b.code,now).first()
   if(!row)throw Error('Huonetta ei löydy tai se on suljettu.')
   prev=JSON.parse(row.state)
   prev.ready=new Set(prev.ready)
   revision=row.rev
   rooms.set(b.code,prev)
   const v=prev.version
   tick()
   if(!rooms.has(b.code)){
    await db.prepare('DELETE FROM rooms WHERE code=? AND rev=?').bind(b.code,revision).run()
    throw Error('Huone suljettiin yhteyskatkon vuoksi.')
   }
   const last=prev.players.find(p=>p.key===b.key)?.last||0
   changed=v!==prev.version||now-last>18000
  }
  const out=act(b,true)
  const code=create?out.state.code:b.code
  const room=rooms.get(code)
  if(create){
   const [,write]=await db.batch([
    db.prepare('DELETE FROM rooms WHERE expires<=?').bind(now),
    db.prepare('INSERT OR IGNORE INTO rooms(code,rev,expires,state) VALUES(?,1,?,?)').bind(code,now+ttl,encode(room))
   ])
   if(write.meta.changes)return out
  }else{
   if(b.action==='poll'&&!changed)return out
   const cmd=room?db.prepare('UPDATE rooms SET state=?,expires=?,rev=rev+1 WHERE code=? AND rev=?').bind(encode(room),now+ttl,code,revision):db.prepare('DELETE FROM rooms WHERE code=? AND rev=?').bind(code,revision)
   if((await cmd.run()).meta.changes)return out
  }
 }
 throw Error('Huone päivittyi. Yritä uudestaan.')
}
export default {
 async fetch(req,env){
  const u=new URL(req.url)
  const headers={'cache-control':'no-store','referrer-policy':'no-referrer'}
  if(req.method==='GET'&&(u.pathname==='/'||/^\/\d{6}$/.test(u.pathname)))return new Response(page,{headers:{...headers,'content-type':'text/html; charset=utf-8'}})
  if(req.method!=='POST'||u.pathname!=='/api')return new Response('Not found',{status:404})
  if(req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>1500)return new Response(null,{status:400})
  try{
   const body=await req.text()
   if(body.length>1500)throw Error('Liian pitkä pyyntö.')
   const result=await run(env.DB,JSON.parse(body))
   return Response.json(result,{headers})
  }catch(e){
   if(!/^[A-ZÄÖ][a-zäöA-ZÄÖ0-9 –.,]+[.]$/.test(e.message))return Response.json({retry:true},{status:503,headers})
   return Response.json({error:e.message},{status:400,headers})
  }
 }
}
