const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const page=read('Tipote.html').replace('<html lang="fi">','<html lang="fi" data-cloud>')
const logic=read('engine.js').split("if(typeof module")[0]
const server=read('server.cjs').split('const rooms=new Map()')[1].split('const gate=')[0]
const rules=logic+'\nfunction gameRules(rooms){\n'+server+'\nreturn {act,tick}}\n'
const worker=read('cloud/worker.js')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const page='+JSON.stringify(page)+';\n'+rules+worker)
fs.cpSync('cloud/drizzle','dist/drizzle',{recursive:true})
if(fs.existsSync('tipote-mobile/.openai/hosting.json')){
 fs.writeFileSync('tipote-mobile/game.html',page)
 fs.writeFileSync('tipote-mobile/rules.js',rules)
 fs.copyFileSync('cloud/worker.js','tipote-mobile/worker.js')
 fs.cpSync('cloud/drizzle','tipote-mobile/drizzle',{recursive:true})
}
