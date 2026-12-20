#!/usr/bin/env node
// Verifies the resume multiplication contract in a Rattle checkout:
// positive (ensures 1826), negative (ensures 1827), and all six body mutants
// as separate Rattle crates; writes out/rattle.json.
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {sha256}=require('../lib/contract')
const {runBazel,compilerInfo,installTools,writeVariantPackage}=require('../lib/rattle')

const root=path.resolve(__dirname,'..')
const contractDir=path.join(root,'contracts','resume')

const resumeVariants=[
  {id:'zero',code:'0',body:'0'},
  {id:'days',code:'days',body:'days'},
  {id:'agents',code:'agents',body:'agents'},
  {id:'sum',code:'days + agents',body:'days + agents'},
  {id:'max',code:'max(days, agents)',body:'if days > agents {\n        days\n    } else {\n        agents\n    }'},
  {id:'u32-max',code:'u32::MAX',body:'4294967295'}
]

function template(body) {
  return `#[total]
pub fn experience(days: u32, agents: u32) -> u32
    requires { (0 < days) × (days ≤ 5) × (0 < agents) × (agents ≤ 1000) }
    ensures { result ≡ days * agents }
{
    ${body}
}
`
}

function main() {
  const argv=process.argv.slice(2)
  const i=argv.indexOf('--rattle-dir')
  if(i<0||!argv[i+1]) throw Error('usage: node scripts/resume-rattle-check.js --rattle-dir PATH')
  const rattleDir=path.resolve(argv[i+1])

  const originalRt=fs.readFileSync(path.join(contractDir,'src','lib.rt'),'utf8')
  const variantsDir=path.join(contractDir,'out','variants')
  fs.mkdirSync(variantsDir,{recursive:true})
  const entries=[{id:'original',code:'original',rt:originalRt},
    ...resumeVariants.map(variant=>({id:variant.id,code:variant.code,rt:template(variant.body)}))]
  for(const entry of entries) fs.writeFileSync(path.join(variantsDir,entry.id+'.rt'),entry.rt)

  const proofAuto=path.join(contractDir,'proofs','Lib.antt')
  const pkgRoot=path.join(rattleDir,'proofslop','resume')
  fs.rmSync(pkgRoot,{recursive:true,force:true})
  for(const entry of entries){
    const target='experience_'+entry.id.replace(/-/g,'_')
    writeVariantPackage(path.join(pkgRoot,entry.id),{target,rt:entry.rt,proofsFile:proofAuto})
    entry.label=`//proofslop/resume/${entry.id}:${target}`
    entry.result=runBazel(rattleDir,entry.label)
    console.log('rattle',entry.id,entry.result.status,entry.result.category)
  }

  const target=path.join(rattleDir,'contracts','resume')
  fs.rmSync(target,{recursive:true,force:true})
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.cpSync(contractDir,target,{recursive:true,filter:src=>!['tools','out','node_modules'].includes(path.basename(src))})
  installTools(root,target)

  const positive=runBazel(rattleDir,'//contracts/resume/app:resume_app')
  if(positive.status==='accepted'){
    const bin=path.join(rattleDir,'bazel-bin','contracts','resume','app','resume_app')
    const run=spawnSync(bin,[],{encoding:'utf8'})
    positive.stdout=(run.stdout||'').trim()
    positive.stdout_exit_code=run.status
  }

  const negDir=path.join(target,'app_neg')
  fs.mkdirSync(path.join(negDir,'src'),{recursive:true})
  fs.mkdirSync(path.join(negDir,'proofs'),{recursive:true})
  fs.copyFileSync(path.join(target,'app','BUILD.bazel'),path.join(negDir,'BUILD.bazel'))
  const mainRt=fs.readFileSync(path.join(target,'app','src','main.rt'),'utf8')
  fs.writeFileSync(path.join(negDir,'src','main.rt'),mainRt.replace('result ≡ 1826','result ≡ 1827'))
  fs.copyFileSync(path.join(target,'app','proofs','Lib.antt'),path.join(negDir,'proofs','Lib.antt'))
  const negative=runBazel(rattleDir,'//contracts/resume/app_neg:resume_app')
  negative.change='ensures { result ≡ 1827 } instead of 1826'
  fs.rmSync(negDir,{recursive:true,force:true})

  const proofslop=JSON.parse(fs.readFileSync(path.join(contractDir,'out','product.proofslop.json'),'utf8'))
  const rows=proofslop.rows||[]
  const mutationResults=resumeVariants.map((variant,index)=>{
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
  const sourceFile=path.join(contractDir,'source','resume.rs')
  const report={
    schema:'definitely-proved.resume-rattle.v2',
    source:{
      path:'source/resume.rs',
      sha256:sha256(fs.readFileSync(sourceFile)),
      rattle_rt:'src/lib.rt',
      rattle_rt_sha256:sha256(fs.readFileSync(path.join(contractDir,'src','lib.rt')))
    },
    contract:{
      policy:'product',
      symbol:'experience',
      requires:'(0 < days) × (days ≤ 5) × (0 < agents) × (agents ≤ 1000)',
      ensures:'result ≡ days * agents',
      limits:[5,1000],
      meaning:'Agent-days = days × parallel agents; this is aggregate work, not personal tenure'
    },
    compiler:compilerInfo(rattleDir),
    trust_boundaries:[
      'Source-port: examples/resume.rs is adapted to Rattle by the restricted parser; Rattle frontend lowering to MIR is trusted.',
      'Contract is checked only on the stated domain 1<=days<=5 and 1<=agents<=1000; outside it there are no guarantees.',
      'The proof is about MIR; verified backend and x86/Linux model assumptions apply.',
      'build/rattle links AnTT and is itself unverified; bootstrap self-host equality is recorded in compiler.bootstrap.'
    ],
    assumptions:[
      'A year is 365 days and every agent works the whole interval (parody certificate).',
      'days * agents stays below 2^32 on the stated domain (max 5000).',
      'The product formula gives agent-days; it does not prove personal tenure.',
      'Concrete difference witnesses come from the bounded JS enumeration; Rattle rejection is a universal proof failure under the contract.'
    ],
    native_tests:{
      tool:'cargo test --offline',
      status:'not_applicable',
      note:'resume.rs is a two-line example without tests; native Rust test coverage is recorded in dp-demo/out/rattle.json.'
    },
    bounded_enumeration:{
      tool:'bounded-js',
      report:'out/product.proofslop.json',
      cases:proofslop.cases,
      mutants_total:rows.length,
      killed:rows.filter(row=>row.status==='killed').length,
      survived:rows.filter(row=>row.status==='survived').length,
      equivalent:rows.filter(row=>row.status==='equivalent').length,
      baseline_failure:proofslop.failure||null,
      domain:'days 1..=5, agents 1..=1000 (5000 pairs)'
    },
    rattle_check:{
      tool:'bazel + build/rattle',
      positive,
      negative,
      summary:{
        positive:positive.status,
        negative:negative.status,
        negative_category:negative.category,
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
  const reportPath=path.join(contractDir,'out','rattle.json')
  const reportJson=JSON.stringify(report,null,2)+'\n'
  fs.writeFileSync(reportPath,reportJson)
  fs.mkdirSync(path.join(target,'out'),{recursive:true})
  fs.writeFileSync(path.join(target,'out','rattle.json'),reportJson)
  console.log('resume positive',positive.status,positive.category,positive.stdout||'')
  console.log('resume negative',negative.status,negative.category)
  console.log('rattle_check',JSON.stringify(report.rattle_check.summary))
  console.log('wrote',path.relative(root,reportPath))
}

if(require.main===module) main()
