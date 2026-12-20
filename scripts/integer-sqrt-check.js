#!/usr/bin/env node
// Builds the pinned integer-sqrt contract and its body mutants in a Rattle
// checkout, runs the consumer binary, classifies every Bazel result and merges
// everything into contracts/integer-sqrt/out/rattle.json.
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {runBazel,compilerInfo}=require('../lib/rattle')

const root=path.resolve(__dirname,'..')
const contractDir=path.join(root,'contracts','integer-sqrt')

const variants=[
  {id:'zero',code:'zero',from:'if rest >= 2 * q + 1 { q + 1 } else { q }',to:'0'},
  {id:'value',code:'value',from:'if rest >= 2 * q + 1 { q + 1 } else { q }',to:'value'},
  {id:'off-by-one-low',code:'off-by-one-low',from:'if rest >= 2 * q + 1 { q + 1 } else { q }',to:'if rest >= 2 * q + 1 { q + 1 } else if q > 0 { q - 1 } else { 0 }'},
  {id:'off-by-one-high',code:'off-by-one-high',from:'if rest >= 2 * q + 1 { q + 1 } else { q }',to:'if rest >= 2 * q + 1 { q + 2 } else { q + 1 }'},
  {id:'gt-condition',code:'gt-condition',from:'if rest >= bit * (2 * q + 1) {',to:'if rest > bit * (2 * q + 1) {'},
  {id:'bad-q-step',code:'bad-q-step',from:'q = 2 * q + 2;',to:'q = 2 * q + 1;'},
  {id:'bit-halving',code:'bit-halving',from:'bit = bit / 4;',to:'bit = bit / 2;'},
  {id:'swap-final',code:'swap-final',from:'if rest >= 2 * q + 1 { q + 1 } else { q }',to:'if rest >= 2 * q + 1 { q } else { q + 1 }'}
]

function main(){
  const argv=process.argv.slice(2)
  const i=argv.indexOf('--rattle-dir')
  if(i<0||!argv[i+1]) throw Error('usage: node scripts/integer-sqrt-check.js --rattle-dir PATH')
  const rattleDir=path.resolve(argv[i+1])

  const target=path.join(rattleDir,'contracts','integer-sqrt')
  fs.rmSync(target,{recursive:true,force:true})
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.cpSync(contractDir,target,{recursive:true,filter:src=>!['tools','out','node_modules'].includes(path.basename(src))})

  const build=runBazel(rattleDir,'//contracts/integer-sqrt:isqrt')
  const appBuild=runBazel(rattleDir,'//contracts/integer-sqrt/app:isqrt_app')
  console.log('build',build.status,build.category,'app',appBuild.status,appBuild.category)
  let appOutput=''
  let appExit=null
  if(appBuild.status==='accepted'){
    const bin=path.join(rattleDir,'bazel-bin','contracts','integer-sqrt','app','isqrt_app')
    const run=spawnSync(bin,[],{encoding:'utf8'})
    appOutput=(run.stdout||'').trim()
    appExit=run.status
  }

  const proofslop=JSON.parse(fs.readFileSync(path.join(contractDir,'out','integer-sqrt.proofslop.json'),'utf8'))
  const original=fs.readFileSync(path.join(contractDir,'src','lib.rt'),'utf8')
  const variantsDir=path.join(contractDir,'out','variants')
  fs.mkdirSync(variantsDir,{recursive:true})
  const pkgRoot=path.join(rattleDir,'proofslop','integer-sqrt')
  fs.rmSync(pkgRoot,{recursive:true,force:true})
  const entries=variants.map(variant=>{
    if(!original.includes(variant.from)) throw Error(`variant ${variant.id}: pattern not found`)
    const rt=original.replace(variant.from,variant.to)
    const targetName='isqrt_'+variant.id.replace(/-/g,'_')
    const dir=path.join(pkgRoot,variant.id)
    fs.mkdirSync(path.join(dir,'src'),{recursive:true})
    fs.mkdirSync(path.join(dir,'proofs'),{recursive:true})
    fs.writeFileSync(path.join(dir,'BUILD.bazel'),
      `load("//bazel:rules.bzl", "rattle_library")\n\nrattle_library(\n    name = "${targetName}",\n    deps = ["//library/std"],\n)\n`)
    fs.writeFileSync(path.join(dir,'src','lib.rt'),rt)
    fs.copyFileSync(path.join(contractDir,'proofs','Lib.antt'),path.join(dir,'proofs','Lib.antt'))
    const invariants=fs.readFileSync(path.join(contractDir,'proofs','Invariants.antt'),'utf8')
      .replace(/Rattle\.isqrt\./g,`Rattle.${targetName}.`)
    fs.writeFileSync(path.join(dir,'proofs','Invariants.antt'),invariants)
    fs.writeFileSync(path.join(variantsDir,variant.id+'.rt'),rt)
    return {...variant,targetName,label:`//proofslop/integer-sqrt/${variant.id}:${targetName}`}
  })

  for(const entry of entries){
    entry.result=runBazel(rattleDir,entry.label)
    console.log('rattle',entry.id,entry.result.status,entry.result.category)
  }

  const rows=proofslop.rows||[]
  const mutationResults=variants.map((variant,index)=>{
    const row=rows.find(item=>item.code===variant.code)||rows[index]||null
    const entry=entries.find(item=>item.id===variant.id)
    return {
      id:variant.id,
      code:variant.code,
      witness:row?{difference:row.difference||null,contract_violation:row.rejected||null}:null,
      bounded_enumeration:row?{status:row.status||null,difference:row.difference||null,rejected:row.rejected||null}:null,
      rattle:{
        status:entry.result.status,
        category:entry.result.category,
        exit_code:entry.result.exit_code,
        label:entry.label,
        rt:'out/variants/'+entry.id+'.rt',
        diagnostics:entry.result.diagnostics
      }
    }
  })
  const countStatus=status=>entries.filter(entry=>entry.result.status===status).length
  const countCategory=category=>entries.filter(entry=>entry.result.category===category).length
  const report={
    schema:'definitely-proved.integer-sqrt-rattle.v1',
    contract:{
      crate:'integer-sqrt',
      version:'0.1.5',
      license:'Apache-2.0/MIT',
      symbol:'IntegerSquareRoot::integer_sqrt',
      instantiation:'Self = u32',
      source:'upstream/integer-sqrt-0.1.5/src/lib.rs',
      source_sha256:'c050ace5e20b354ed771efe06e169ea89057556fc5b422e180c37b0b38848012',
      crate_sha256:'276ec31bcb4a9ee45f58bec6f9ec700ae4cf4f4f8f2fa7e06cb406bd5ffdd770',
      requires:'',
      ensures:'result * result ≤ value × value < (result + 1) * (result + 1)',
      scope:'function IntegerSquareRoot::integer_sqrt at Self=u32, all u32 inputs',
      adaptation:'source-port with algebraic normalization (see contract.json)'
    },
    compiler:compilerInfo(rattleDir),
    trust_boundaries:[
      'Source-port with documented algebraic normalization: original (result, bit) loop is rewritten to the equivalent q = result/(2*bit) form; equivalence of the normalizations is trusted, while the adapted program is fully checked by Rattle.',
      'Only Self=u32 is covered; signed types and other widths are not verified.',
      'Loop invariant in proofs/Invariants.antt records value = rest + q^2*bit, rest < (4q+4)*bit and the sixteen powers of four; overflow and return goals are discharged by auto.',
      'Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply.'
    ],
    assumptions:[
      'Value < 2^32 from the u32 range; intermediate products stay below 2^32 on the invariant.',
      'bit starts at 4^15; extra iterations above the highest power of four <= value are no-ops with q = 0.',
      'Concrete difference witnesses come from the bounded JS enumeration; Rattle rejection is a universal proof failure under the contract.'
    ],
    native_tests:{
      tool:'cargo test --offline',
      status:'not_run',
      note:'Upstream tests depend on num-traits, which is not vendored; native tests of this crate are not part of the local offline check.'
    },
    bounded_enumeration:{
      tool:'bounded-js',
      report:'out/integer-sqrt.proofslop.json',
      cases:proofslop.cases,
      mutants_total:rows.length,
      killed:rows.filter(row=>row.status==='killed').length,
      survived:rows.filter(row=>row.status==='survived').length,
      equivalent:rows.filter(row=>row.status==='equivalent').length,
      domain:'0..=256 plus squares, boundaries and large u32 values (274 inputs)'
    },
    rattle_check:{
      tool:'bazel + build/rattle',
      library:{target:'//contracts/integer-sqrt:isqrt',...build},
      app:{target:'//contracts/integer-sqrt/app:isqrt_app',...appBuild,stdout:appOutput,exit_code:appExit},
      summary:{
        variants_total:entries.length,
        accepted:countStatus('accepted'),
        rejected:countStatus('rejected'),
        proof_failures:countCategory('proof_failure'),
        build_or_tool_errors:countCategory('build_or_tool_error'),
        tool_errors:countCategory('tool_error')
      }
    },
    mutation_results:mutationResults
  }
  const outDir=path.join(contractDir,'out')
  fs.mkdirSync(outDir,{recursive:true})
  const json=JSON.stringify(report,null,2)+'\n'
  fs.writeFileSync(path.join(outDir,'rattle.json'),json)
  fs.mkdirSync(path.join(target,'out'),{recursive:true})
  fs.writeFileSync(path.join(target,'out','rattle.json'),json)
  console.log('app',JSON.stringify(appOutput),appExit)
  console.log('summary',JSON.stringify(report.rattle_check.summary))
  const ok=build.status==='accepted'&&appBuild.status==='accepted'&&appOutput==='isqrt: 0 1 3 10 65535'&&report.rattle_check.summary.proof_failures===entries.length
  if(!ok) process.exit(1)
}

main()
