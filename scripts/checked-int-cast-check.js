#!/usr/bin/env node
// Builds the checked_int_cast Option contract and its body mutants in a Rattle
// checkout, runs the consumer app and writes contracts/checked-int-cast/out/rattle.json.
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {runBazel,compilerInfo}=require('../lib/rattle')

const root=path.resolve(__dirname,'..')
const contractDir=path.join(root,'contracts','checked-int-cast')

const BODY='    if value > 255 {\n        None\n    } else {\n        Some(value as u8)\n    }'
const variants=[
  {id:'always-none',code:'always-none',from:BODY,to:'    None'},
  {id:'always-some',code:'always-some',from:BODY,to:'    Some(value as u8)'},
  {id:'threshold-254',code:'threshold-254',from:'if value > 255 {',to:'if value > 254 {'},
  {id:'threshold-256',code:'threshold-256',from:'if value > 255 {',to:'if value > 256 {'},
  {id:'wrong-value',code:'wrong-value',from:'Some(value as u8)',to:'Some(0)'},
  {id:'off-by-one-low',code:'off-by-one-low',from:'Some(value as u8)',to:'Some((value + 1) as u8)'}
]

function main(){
  const argv=process.argv.slice(2)
  const i=argv.indexOf('--rattle-dir')
  if(i<0||!argv[i+1]) throw Error('usage: node scripts/checked-int-cast-check.js --rattle-dir PATH')
  const rattleDir=path.resolve(argv[i+1])

  const target=path.join(rattleDir,'contracts','checked-int-cast')
  fs.rmSync(target,{recursive:true,force:true})
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.cpSync(contractDir,target,{recursive:true,filter:src=>!['tools','out','node_modules'].includes(path.basename(src))})

  const build=runBazel(rattleDir,'//contracts/checked-int-cast:checked_int_cast')
  const appBuild=runBazel(rattleDir,'//contracts/checked-int-cast/app:checked_int_cast_app')
  console.log('build',build.status,build.category,'app',appBuild.status,appBuild.category)
  let appOutput=''
  let appExit=null
  if(appBuild.status==='accepted'){
    const run=spawnSync(path.join(rattleDir,'bazel-bin','contracts','checked-int-cast','app','checked_int_cast_app'),[],{encoding:'utf8'})
    appOutput=(run.stdout||'').trim()
    appExit=run.status
  }

  const proofslop=JSON.parse(fs.readFileSync(path.join(contractDir,'out','checked-int-cast.proofslop.json'),'utf8'))
  const original=fs.readFileSync(path.join(contractDir,'src','lib.rt'),'utf8')
  const variantsDir=path.join(contractDir,'out','variants')
  fs.mkdirSync(variantsDir,{recursive:true})
  const pkgRoot=path.join(rattleDir,'proofslop','checked-int-cast')
  fs.rmSync(pkgRoot,{recursive:true,force:true})
  const entries=variants.map(variant=>{
    if(!original.includes(variant.from)) throw Error(`variant ${variant.id}: pattern not found`)
    const rt=original.replace(variant.from,variant.to)
    const targetName='checked_int_cast_'+variant.id.replace(/-/g,'_')
    const dir=path.join(pkgRoot,variant.id)
    fs.mkdirSync(path.join(dir,'src'),{recursive:true})
    fs.mkdirSync(path.join(dir,'specs'),{recursive:true})
    fs.mkdirSync(path.join(dir,'proofs'),{recursive:true})
    fs.writeFileSync(path.join(dir,'BUILD.bazel'),
      `load("//bazel:rules.bzl", "rattle_library")\n\nrattle_library(\n    name = "${targetName}",\n    deps = ["//library/std"],\n)\n`)
    fs.writeFileSync(path.join(dir,'src','lib.rt'),rt)
    fs.copyFileSync(path.join(contractDir,'specs','Lib.antt'),path.join(dir,'specs','Lib.antt'))
    fs.copyFileSync(path.join(contractDir,'proofs','Lib.antt'),path.join(dir,'proofs','Lib.antt'))
    fs.writeFileSync(path.join(variantsDir,variant.id+'.rt'),rt)
    return {...variant,targetName,label:`//proofslop/checked-int-cast/${variant.id}:${targetName}`}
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
    schema:'definitely-proved.checked-int-cast-rattle.v1',
    contract:{
      crate:'checked_int_cast',
      version:'1.0.0',
      license:'MIT',
      symbol:'CheckedIntCast::as_u8_checked',
      instantiation:'Self = u32',
      source:'upstream/checked_int_cast-1.0.0/src/lib.rs',
      source_sha256:'7870c0c7498b3151b8a2f76c39030974d4cfdda6ff66842f6d00857a45cc8eda',
      crate_sha256:'17cc5e6b5ab06331c33589842070416baa137e8b0eb912b008cfd4a78ada7919',
      requires:'',
      ensures:'result ≡ specs.as_u8 value',
      scope:'function CheckedIntCast::as_u8_checked at Self=u32, all u32 inputs',
      adaptation:'macro specialization u32 -> u8 (see contract.json)'
    },
    compiler:compilerInfo(rattleDir),
    trust_boundaries:[
      'Source-port with macro specialization: as_u8_checked for u32 -> u8 is instantiated from impl_unsigned_as_any!; the f64 range comparison is constant true for u32 -> u8 and folded by hand.',
      'Only Self=u32 to Option<u8> is covered; other integer pairs, signed conversions and trait objects are not verified.',
      'Specs.as_u8 is the AnTT definition in specs/Lib.antt; Option is compared as an Option natural.',
      'Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply.'
    ],
    assumptions:[
      'u32 values above 255 return None; values 0..=255 return Some(value) without narrowing loss.',
      'The `value as u8` cast is proved safe only under the branch guard value <= 255.',
      'Concrete difference witnesses come from the bounded JS enumeration; Rattle rejection is a universal proof failure under the contract.'
    ],
    native_tests:{tool:'cargo test --offline',status:'not_run',note:'Upstream crate has no test target; offline native tests are not applicable.'},
    bounded_enumeration:{
      tool:'bounded-js',
      report:'out/checked-int-cast.proofslop.json',
      cases:proofslop.cases,
      mutants_total:rows.length,
      killed:rows.filter(row=>row.status==='killed').length,
      survived:rows.filter(row=>row.status==='survived').length,
      equivalent:rows.filter(row=>row.status==='equivalent').length,
      domain:'0..=300 plus 511/512/1000/65535/65536/4294967295 (307 inputs)'
    },
    rattle_check:{
      tool:'bazel + build/rattle',
      library:{target:'//contracts/checked-int-cast:checked_int_cast',...build},
      app:{target:'//contracts/checked-int-cast/app:checked_int_cast_app',...appBuild,stdout:appOutput,exit_code:appExit},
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
  fs.mkdirSync(path.join(target,'out'),{recursive:true})
  const json=JSON.stringify(report,null,2)+'\n'
  fs.writeFileSync(path.join(outDir,'rattle.json'),json)
  fs.writeFileSync(path.join(target,'out','rattle.json'),json)
  console.log('app',JSON.stringify(appOutput),appExit)
  console.log('summary',JSON.stringify(report.rattle_check.summary))
  const ok=build.status==='accepted'&&appBuild.status==='accepted'&&appOutput==='checked-int-cast: 42 true'&&report.rattle_check.summary.proof_failures===entries.length
  if(!ok) process.exit(1)
}

main()
