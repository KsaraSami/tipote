const assert=require('node:assert/strict')
const fs=require('node:fs')
eval(fs.readFileSync('engine.js','utf8')+`
assert.deepEqual(legal([0,13,26],[{c:5}]),[0])
assert.equal(winner([{c:0},{c:25}]).c,0)
assert.equal(winner([{c:0},{c:12}]).c,12)
assert(score([12,0,1,2,3])<score([0,1,2,3,4]))
assert.equal(score([0,1,2,3,4]),score([13,14,15,16,17]))
assert.equal(best([0,1,2,3,4,26,27]).value,score([0,1,2,3,4]))
const g={goal:5,players:[{points:5},{points:5},{points:6}]}
assert.equal(finish(g),null)
assert.equal(g.goal,10)
assert.equal(g.players[2].points,0)
g.players[0].points=10
assert.equal(finish(g),g.players[0])
`)
