// Tipote • 80 × 112 texels, shared between the room and the card controls.
window.tipoteDeck=(()=>{
 const glyphs={
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],
  3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],
  6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,2,12],J:[15,2,2,2,2,18,12],Q:[14,17,17,17,21,18,13],
  K:[17,18,20,24,20,18,17],A:[14,17,17,31,17,17,17],
  T:[31,31,4,4,4,4,4],i:[8,0,24,8,8,8,28],p:[0,0,30,17,17,17,30,16,16],
  o:[0,0,14,17,17,17,14],t:[0,8,30,8,8,9,6],e:[0,0,14,17,31,16,15]
 }
 const shapes=[
 [28,62,62,28,238,511,511,238,16,56],
 [16,56,124,254,511,511,254,124,56,16],
 [16,56,124,254,511,511,511,238,16,56],
 [198,495,511,511,511,254,124,56,16,0]]
 const ink='#151932',paper='#fff2d6',gold='#ecac40',light='#ffe898',red='#b82135'
 // Portrait indices in rank order 2,3,...,10,J,Q,K,A.
 const portraits=[12,10,2,3,11,5,6,7,8,9,1,4,0]
 const cache=new Map()
 function draw(id){
  if(cache.has(id))return cache.get(id)
  const c=document.createElement('canvas');c.width=80;c.height=112
  const g=c.getContext('2d')
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  function pixels(rows,x,y,w,s,color,italic=false,sy=s){
   rows.forEach((v,j)=>{for(let k=0;k<w;k++)if(v&(1<<(w-1-k)))rect(x+k*s+(italic?3-Math.floor(j/2):0),y+j*sy,s,sy,color)})
  }
  function frame(n,color){
   rect(n,n,80-2*n,1,color);rect(n,111-n,80-2*n,1,color)
   rect(n,n,1,112-2*n,color);rect(79-n,n,1,112-2*n,color)
  }
  rect(0,0,80,112,paper);frame(0,'#bf9660')
  if(id==null){
   rect(2,2,76,108,ink)
   g.save();g.beginPath();g.rect(5,5,70,102);g.clip()
   // Kuokkalan silta, dusk on Jyväsjärvi
   const sky=['#171b48','#2a2863','#44367b','#755087','#ba6584','#ed886a','#ffc782']
   sky.forEach((v,i)=>rect(5,5+i*6,70,6,v))
   for(let j=0;j<20;j++)rect(8+j*31%63,8+j*13%19,1,1,light)
   for(let j=-6;j<=6;j++){
    const a=Math.round(Math.sqrt(40-j*j))
    rect(55-a,21+j,2*a,1,light)
   }
   for(let x=5;x<75;x++){
    const h=Math.round(4+2*Math.cos(x*.14)+x%3)
    rect(x,53-h,1,h,'#4c3b66')
    if(x%4===0)rect(x,52-h,1,1,light)
   }
   for(let x=5;x<75;x++){
    const y=30+Math.round((x-5)*.16)
    const span=x<30?[-13,30]:x<59?[30,59]:[59,80]
    const t=(x-span[0])/(span[1]-span[0])
    const depth=Math.round(2+7*(1-4*t*(1-t)))
    rect(x,y-2,1,1,ink)
    if(x%2===0)rect(x,y-1,1,1,ink)
    rect(x,y,1,depth+1,ink)
    rect(x,y,1,1,light)
    rect(x,y+depth,1,1,'#ff9945')
    if(x%9===0){
     rect(x,y-9,1,8,ink);rect(x-1,y-10,3,2,gold);rect(x,y-10,1,2,paper)
    }
   }
   for(const x of [30,59]){
    rect(x-2,44,5,10,ink);rect(x-2,44,1,9,gold);rect(x-4,52,9,2,ink)
   }
   for(let y=54;y<77;y++){
    rect(5,y,70,1,['#825582','#4e4683','#2d3970','#1a2a57'][Math.floor((y-54)/6)])
    for(let x=9;x<75;x+=9){
     const n=(x*3+y*5+Math.floor(y/3))%7
     if(n<5)rect(x+n-3,y,1+n%4,1,y<61?light:y<69?'#ed9366':'#ae6084')
    }
    for(const x of [30,59])rect(x-3+y%3,y,4+y%3,1,ink)
   }
   rect(5,77,70,30,ink);rect(6,77,68,1,gold)
   for(const [off,col] of [[2,'#9b4826'],[0,light]]){
    let x=5
    for(const ch of 'Tipote'){pixels(glyphs[ch],x,82+off,5,2,col,true);x+=ch==='i'?8:12}
   }
   g.restore();frame(4,gold)
   for(let x of [6,70])for(let y of [6,102])rect(x,y,4,4,light)
  }else{
   const suit=Math.floor(id/13),rank='23456789TJQKA'[id%13]
   const color=suit%2?red:ink
   const accent=['#206858','#ad3124','#2e437a','#9a2242'][suit]
   function pip(x,y,s=1,flip=false){
    pixels(flip?[...shapes[suit]].reverse():shapes[suit],x-Math.floor(4.5*s),y-5*s,9,s,color)
   }
   const bytes=atob(window.tipotePortraits[portraits[id%13]])
   const photo=g.createImageData(48,72)
   for(let j=0;j<bytes.length;j+=2){
    const value=(bytes.charCodeAt(j)<<8)|bytes.charCodeAt(j+1)
    for(let k=0;k<3;k++)photo.data[j*2+k]=((value>>(10-5*k))&31)*255/31
    photo.data[j*2+3]=255
   }
   rect(25,17,52,78,accent);rect(26,18,50,76,gold)
   g.putImageData(photo,27,20)
   for(const y of [10,102]){
    rect(26,y,50,1,accent);rect(42,y-1,18,3,paper)
    pip(51,y,1,y>56)
   }
   for(const y of [6,78]){
    if(rank==='T'){
     pixels([2,6,2,2,2,2,7],1,y,3,3,color,false,4)
     pixels([6,9,9,9,9,9,6],12,y,4,3,color,false,4)
    }else pixels(glyphs[rank],3,y,5,4,color)
   }
   pip(13,56,2)
  }
  cache.set(id,c);return c
 }
 const urls=new Map()
 function url(id){if(!urls.has(id))urls.set(id,draw(id).toDataURL());return urls.get(id)}
 return {draw,url}
})()
