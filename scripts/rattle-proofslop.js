#!/usr/bin/env node
// Builds the original contract and each body mutant as separate Rattle crates in
// a Rattle checkout, classifies every Bazel result, runs the upstream crate's
// native tests, and merges everything into out/rattle.json.
const fs=require('node:fs')
const path=require('node:path')
const core=require('../lib/core')
const {verifyContract}=require('../lib/contract')
const {runBazel,compilerInfo,runCargoTest,writeVariantPackage}=require('../lib/rattle')

const root=path.resolve(__dirname,'..')
const contractDir=path.join(root,'contracts','clamp')

function main() {
  const argv=process.argv.slice(2)
  const getArg=name=>{const i=argv.indexOf(name); return i>=0?argv[i+1]:undefined}
  const rattleDir=getArg('--rattle-dir')
  if(!rattleDir) throw Error('usage: node scripts/rattle-proofslop.js --rattle-dir PATH [--contract DIR]')
  const contract=path.resolve(getArg('--contract')||contractDir)
  const rattleRoot=path.resolve(rattleDir)

  const {contract:manifest}=verifyContract(contract)
  const source=fs.readFileSync(path.join(contract,manifest.source),'utf8')
  const ast=core.parseFunction(source,{symbol:manifest.symbol})
  const spec=(low,value,high)=>Math.max(low,Math.min(value,high))
  const compileConfig={
    source:manifest.source,
    contract:manifest,
    limits:[3,4,3],
    policies:['clamp'],
    accept:(low,value,high,result)=>result===spec(low,value,high)
  }
  const compileVariant=body=>core.compileFunction({...ast,body},{...compileConfig,policy:'clamp'})

  const outDir=path.join(contract,'out')
  const variantsDir=path.join(outDir,'variants')
  fs.mkdirSync(variantsDir,{recursive:true})
  const original={id:'original',code:'original',rt:compileVariant(ast.body).rt}
  const existing=path.join(outDir,'clamp.rt')
  if(fs.existsSync(existing)&&fs.readFileSync(existing,'utf8')!==original.rt)
    throw Error('out/clamp.rt differs from the compiled original; run generate.sh first')
  const entries=[original,...core.clampVariants.map(variant=>({id:variant.id,code:variant.code,rt:compileVariant(variant.body).rt}))]
  for(const entry of entries) fs.writeFileSync(path.join(variantsDir,entry.id+'.rt'),entry.rt)

  const pkgRoot=path.join(rattleRoot,'proofslop','clamp')
  fs.rmSync(pkgRoot,{recursive:true,force:true})
  for(const entry of entries){
    const target='clamp_'+entry.id.replace(/-/g,'_')
    const dir=path.join(pkgRoot,entry.id)
    writeVariantPackage(dir,{
      target,
      rt:entry.rt,
      specsFile:path.join(contract,'specs','Lib.antt'),
      proofsFile:path.join(contract,'proofs','Lib.antt')
    })
    entry.label=`//proofslop/clamp/${entry.id}:${target}`
  }
  for(const entry of entries){
    entry.result=runBazel(rattleRoot,entry.label)
    console.log('rattle',entry.id,entry.result.status,entry.result.category)
  }

  const proofslop=JSON.parse(fs.readFileSync(path.join(outDir,'clamp.proofslop.json'),'utf8'))
  const rows=proofslop.rows||[]
  const mutationResults=core.clampVariants.map((variant,index)=>{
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
  const summary={
    killed:rows.filter(row=>row.status==='killed').length,
    survived:rows.filter(row=>row.status==='survived').length,
    equivalent:rows.filter(row=>row.status==='equivalent').length
  }
  const originalEntry=entries[0]
  const report={
    schema:'definitely-proved.verification.v1',
    contract:{
      crate:manifest.crate,
      version:manifest.version,
      license:manifest.license,
      symbol:manifest.symbol,
      source:manifest.source,
      source_sha256:manifest.source_sha256,
      crate_sha256:manifest.crate_sha256,
      scope:manifest.scope,
      requires:manifest.contract.requires,
      ensures:manifest.contract.ensures,
      adaptation:manifest.adaptation
    },
    compiler:compilerInfo(rattleRoot),
    trust_boundaries:[
      'Source-port: the Rust function is adapted to Rattle by the restricted AST parser; Rattle frontend lowering to MIR is trusted.',
      'Only clamp<T: PartialOrd> instantiated at T=u32 is covered; other instantiations and the PartialOrd bound are not verified.',
      'debug_assert!(low < high) is dropped; contract requires low <= high and describes release behavior.',
      'Rattle proofs are about MIR; the verified backend and the x86/Linux model assumptions apply.',
      'build/rattle links AnTT and is itself unverified; bootstrap self-host equality is recorded in compiler.bootstrap.'
    ],
    assumptions:[
      'Inputs are u32 with low <= high; no overflow occurs in the body.',
      'Specs.clamp is the AnTT definition in specs/Lib.antt: value clamped to [low, high].',
      'Concrete difference witnesses come from the bounded JS enumeration; Rattle rejection is a universal proof failure under the contract.'
    ],
    native_tests:runCargoTest(path.join(contract,'upstream','clamp-0.1.0'),'upstream/clamp-0.1.0 (unmodified copy)'),
    bounded_enumeration:{
      tool:'bounded-js',
      report:'out/clamp.proofslop.json',
      cases:proofslop.cases,
      mutants_total:rows.length,
      killed:summary.killed,
      survived:summary.survived,
      equivalent:summary.equivalent,
      baseline_failure:proofslop.failure||null,
      domain:'0 <= low <= high <= 3, 0 <= value <= 4 (50 triples)'
    },
    rattle_check:{
      tool:'bazel + build/rattle',
      original:{
        status:originalEntry.result.status,
        category:originalEntry.result.category,
        label:originalEntry.label,
        rt:'out/variants/original.rt',
        diagnostics:originalEntry.result.diagnostics
      },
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
  const reportPath=path.join(outDir,'rattle.json')
  fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n')
  console.log('rattle_check',JSON.stringify(report.rattle_check.summary))
  console.log('wrote',path.relative(root,reportPath))
}

if(require.main===module) main()
module.exports={}
