const fs=require('fs')
if(!fs.readFileSync('room.js','utf8').includes('window.drawTable='))throw Error('Missing room renderer')
const code=require('esbuild').buildSync({entryPoints:['room.js'],bundle:true,minify:true,write:false,nodePaths:require.resolve.paths('three')}).outputFiles[0].text
fs.writeFileSync('Olohuone.html',fs.readFileSync('room.template.html','utf8').replace('/*DECK*/',()=>fs.readFileSync('portraits.js','utf8')+fs.readFileSync('deck.js','utf8')).replace('/*BUNDLE*/',()=>code))
