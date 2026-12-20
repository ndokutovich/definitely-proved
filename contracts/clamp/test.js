const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const core=require('./engine')
const config=require('./dp.config')
const libDir=fs.existsSync('./tools/core.js')?'./tools':'../../lib'
const {verifyContract,classifyRattleOutput}=require(path.resolve(libDir,'contract.js'))

const source=fs.readFileSync(config.source,'utf8')
const compileOnce=src=>config.transforms.reduce((value,stage)=>stage(value,{...config,policy:'clamp'}),src)

test('pinned crate archive, source and metadata match contract.json',()=>{
  const {checks}=verifyContract('.')
  assert.ok(checks.includes('crate archive sha256'))
  assert.ok(checks.includes('manifest name/version/license'))
  assert.equal(config.contract.crate,'clamp')
  assert.equal(config.contract.version,'0.1.0')
  assert.equal(config.contract.license,'MIT/Apache-2.0')
})

test('generated Rattle matches the adapted AST and report',()=>{
  const task=compileOnce(source)
  assert.equal(fs.readFileSync('src/lib.rt','utf8'),task.rt)
  assert.equal(fs.readFileSync('out/clamp.rt','utf8'),task.rt)
  const report=JSON.parse(fs.readFileSync('out/clamp.proofslop.json','utf8'))
  assert.equal(report.sha256,config.contract.source_sha256)
  assert.equal(report.scope.kind,'function')
  assert.equal(report.scope.whole_crate,false)
  assert.deepEqual(report.scope.instantiation,{T:'u32'})
  assert.equal(report.cases,50)
  assert.equal(report.rows.length,6)
  assert.ok(report.rows.every(row=>row.status==='killed'))
})

test('rattle report separates native, bounded, rattle and mutation evidence',()=>{
  const report=JSON.parse(fs.readFileSync('out/rattle.json','utf8'))
  assert.match(report.compiler.rattle_commit,/^[0-9a-f]{40}$/)
  assert.match(report.compiler.rattle_binary_sha256,/^[0-9a-f]{64}$/)
  assert.match(report.compiler.bootstrap,/stages 0-5/)
  assert.equal(report.native_tests.status,'passed')
  assert.ok(report.native_tests.summaries.some(line=>/1 passed/.test(line)))
  assert.equal(report.bounded_enumeration.cases,50)
  assert.equal(report.bounded_enumeration.killed,6)
  assert.equal(report.rattle_check.original.status,'accepted')
  assert.equal(report.rattle_check.summary.proof_failures,6)
  assert.equal(report.mutation_results.length,6)
  assert.ok(report.mutation_results.every(m=>m.rattle.status==='rejected'&&m.rattle.category==='proof_failure'))
  assert.ok(report.mutation_results.every(m=>m.bounded_enumeration.status==='killed'))
  assert.ok(report.mutation_results.every(m=>m.witness&&m.witness.difference&&m.witness.contract_violation))
})

test('parser rejects unsupported syntax and a broken body fails the baseline',()=>{
  assert.throws(()=>core.parseFunction('pub fn f(a: u32, b: u32) -> u32 { a + b }',{symbol:'f'}))
  assert.throws(()=>core.parseFunction('pub fn clamp(low: u32) -> u32 { low }',{symbol:'missing'}))
  const broken=compileOnce(source.replace('if value < low {\n        low','if value < low {\n        value'))
  const report=core.auditClamp(broken)
  assert.deepEqual(report.failure,{inputs:[1,0,1],result:0})
  assert.equal(report.rows.length,0)
})

test('rattle log classifier separates proof failures from tool errors',()=>{
  assert.deepEqual(classifyRattleOutput(0,'INFO: Build completed successfully'),
    {status:'accepted',category:'theorem_verified'})
  assert.deepEqual(classifyRattleOutput(1,"error: `clamp` has goals that its tactic doesn't prove\n      -- grind_qf: the goal does not follow."),
    {status:'rejected',category:'proof_failure'})
  assert.deepEqual(classifyRattleOutput(1,'error: expected `;`, found `}`\nfound 1 error'),
    {status:'rejected',category:'build_or_tool_error'})
  assert.deepEqual(classifyRattleOutput(2,''),
    {status:'error',category:'tool_error'})
})

test('a changed source marks previous results stale',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dp-clamp-stale-'))
  fs.mkdirSync(path.join(dir,'out'))
  fs.writeFileSync(path.join(dir,'lib.rs'),source.replace('if value < low {\n        low','if value < low {\n        value'))
  const corePath=path.resolve(libDir,'core.js')
  const dpPath=path.resolve(libDir,'dp.js')
  const contractPath=path.resolve('contract.json')
  fs.writeFileSync(path.join(dir,'dp.config.js'),
    `const core=require(${JSON.stringify(corePath)})\n`+
    `const contract=require(${JSON.stringify(contractPath)})\n`+
    `const spec=(low,value,high)=>Math.max(low,Math.min(value,high))\n`+
    `module.exports={source:'lib.rs',contract,limits:[3,4,3],policies:['clamp'],transforms:[src=>core.parseFunction(src,{symbol:'clamp'}),core.compile],checks:{proofslop:core.auditClamp},accept:(low,value,high,result)=>result===spec(low,value,high)}\n`)
  const previous={sha256:config.contract.source_sha256,policy:'clamp',stale:false,rows:[]}
  fs.writeFileSync(path.join(dir,'out','clamp.proofslop.json'),JSON.stringify(previous,null,2)+'\n')
  const result=spawnSync(process.execPath,[dpPath],{cwd:dir,encoding:'utf8'})
  assert.notEqual(result.status,0)
  assert.match(result.stderr,/stale/i)
  const marked=JSON.parse(fs.readFileSync(path.join(dir,'out','clamp.proofslop.json'),'utf8'))
  assert.equal(marked.stale,true)
  assert.match(marked.stale_reason,/differs from pinned/)
})
