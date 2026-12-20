#!/usr/bin/env node
// Smoke test for scripts/add-contract.js using the vendored clamp archive (offline).
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {spawnSync}=require('node:child_process')

const root=path.resolve(__dirname,'..')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dp-add-test-'))
let failed=false
try {
  fs.cpSync(path.join(root,'lib'),path.join(tmp,'lib'),{recursive:true})
  const out=path.join(tmp,'contracts')
  const result=spawnSync(process.execPath,[path.join(root,'scripts','add-contract.js'),'add','clamp@0.1.0',
    '--symbol','clamp',
    '--requires','low ≤ high',
    '--ensures','result ≡ specs.clamp low value high',
    '--instantiation','T=u32',
    '--meaning','result is value clamped to [low, high]',
    '--specs',path.join(root,'contracts','clamp','specs','Lib.antt'),
    '--archive',path.join(root,'contracts','clamp','upstream','clamp-0.1.0.crate'),
    '--out',out
  ],{encoding:'utf8'})
  console.log(result.stdout.trim())
  if(result.status!==0){ console.error(result.stderr.trim()); failed=true }
  const pkg=path.join(out,'clamp')
  if(!failed){
    const expected=fs.readFileSync(path.join(root,'contracts','clamp','src','lib.rt'),'utf8')
    const generated=fs.readFileSync(path.join(pkg,'src','lib.rt'),'utf8')
    if(expected!==generated){ console.error('generated Rattle differs from contracts/clamp/src/lib.rt'); failed=true }
    const gen=spawnSync('bash',['generate.sh'],{cwd:pkg,encoding:'utf8'})
    if(gen.status!==0){ console.error('generate.sh failed:',gen.stderr); failed=true }
    const test=spawnSync(process.execPath,['--test','test.js'],{cwd:pkg,encoding:'utf8'})
    if(test.status!==0){ console.error('generated test.js failed:',test.stdout,test.stderr); failed=true }
    const unsupported=spawnSync(process.execPath,[path.join(root,'scripts','add-contract.js'),'add','integer-sqrt@0.1.5',
      '--symbol','does_not_exist','--ensures','true','--archive',path.join(root,'contracts','integer-sqrt','upstream','integer-sqrt-0.1.5.crate'),
      '--out',out
    ],{encoding:'utf8'})
    if(unsupported.status===0){ console.error('unsupported symbol should fail'); failed=true }
    else console.log('unsupported shape rejected:',(unsupported.stderr||'').trim().split('\n')[0])
  }
} finally {
  fs.rmSync(tmp,{recursive:true,force:true})
}
console.log(failed?'ADD_CONTRACT_TEST_FAIL':'ADD_CONTRACT_TEST_PASS')
if(failed) process.exit(1)
