#!/usr/bin/env node
// Local reproducibility gate: generators, JS tests, demo rebuild, Cargo native
// tests, and both standalone exports. Does not need Rattle or Playwright.
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {spawnSync}=require('node:child_process')

const root=path.resolve(__dirname,'..')
const node=process.execPath
let failed=0

function step(name,cwd,command,args){
  process.stdout.write(`\n== ${name} ==\n`)
  const dir=path.isAbsolute(cwd)?cwd:path.join(root,cwd)
  const result=spawnSync(command,args,{cwd:dir,stdio:'inherit'})
  if(result.status!==0){
    failed++
    console.error(`FAILED (${result.status===null?'no exit code':result.status}): ${name}${result.error?' — '+result.error.message:''}`)
  }
}

step('resume-demo tests','resume-demo',node,['--test','test.js'])
step('resume-demo demo build','resume-demo',node,['demo.js'])
step('dp-demo generate','dp-demo','bash',['generate.sh'])
step('dp-demo tests','dp-demo',node,['--test','test.js'])
step('clamp generate','contracts/clamp','bash',['generate.sh'])
step('clamp tests','contracts/clamp',node,['--test','test.js'])
step('resume generate','contracts/resume','bash',['generate.sh'])
step('resume tests','contracts/resume',node,['--test','test.js'])
step('integer-sqrt generate','contracts/integer-sqrt','bash',['generate.sh'])
step('integer-sqrt tests','contracts/integer-sqrt',node,['--test','test.js'])
step('checked-int-cast generate','contracts/checked-int-cast','bash',['generate.sh'])
step('checked-int-cast tests','contracts/checked-int-cast',node,['--test','test.js'])
step('add-contract smoke test','.', node,['scripts/test-add-contract.js'])
step('index check','.', node,['scripts/build-index.js','--check'])
step('agent_days native Cargo test','.', 'cargo',['test','--offline','--manifest-path','dp-demo/rust/agent-days/Cargo.toml'])

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dp-export-'))
try {
  step('standalone export','scripts','bash',['export-standalone.sh',tmp])
  for(const dir of ['dp-demo','contracts/clamp','contracts/resume','contracts/integer-sqrt','contracts/checked-int-cast']){
    step(`exported ${dir} generate`,path.join(tmp,dir),'bash',['generate.sh'])
    step(`exported ${dir} tests`,path.join(tmp,dir),node,['--test','test.js'])
  }
} finally {
  fs.rmSync(tmp,{recursive:true,force:true})
}

console.log(failed===0?'\nTEST_ALL_PASS':`\nTEST_ALL_FAIL (${failed})`)
if(failed!==0) process.exit(1)
