const fs=require('fs')
if(!fs.readFileSync('room.js','utf8').includes('window.drawTable='))throw Error('Missing room renderer')
const bundle=require('esbuild').buildSync({entryPoints:['room.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('room.bundle.js',bundle)
const read=file=>file==='room.bundle.js'?bundle:fs.readFileSync(file,'utf8')
fs.writeFileSync('Tipote.html',read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="(.*?)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>'))
