#!/usr/bin/env node
// Builds the static contract registry index (index.json) from contracts/*/contract.json
// and their Rattle verification reports. With --check it verifies the file is current.
const fs=require('node:fs')
const path=require('node:path')

const root=path.resolve(__dirname,'..')
const indexPath=path.join(root,'index.json')
const contractsDir=path.join(root,'contracts')

function readJson(file){ return JSON.parse(fs.readFileSync(file,'utf8')) }

function buildEntry(name){
  const dir=path.join(contractsDir,name)
  const contractPath=path.join(dir,'contract.json')
  if(!fs.existsSync(contractPath)) return null
  const contract=readJson(contractPath)
  const relative='contracts/'+name
  const reportPath=path.join(dir,'out','rattle.json')
  let evidence=null
  if(fs.existsSync(reportPath)){
    const report=readJson(reportPath)
    const check=report.rattle_check||{}
    const originalStatus=check.original?check.original.status:check.library?check.library.status:(check.positive?check.positive.status:null)
    evidence={
      report:relative+'/out/rattle.json',
      compiler:{
        rattle_commit:report.compiler?report.compiler.rattle_commit:null,
        rattle_binary_sha256:report.compiler?report.compiler.rattle_binary_sha256:null,
        bazel:report.compiler?report.compiler.bazel:null
      },
      rattle:{
        original_status:originalStatus,
        negative_status:check.negative?check.negative.status:null,
        negative_category:check.negative?check.negative.category:null,
        summary:check.summary||null
      },
      native_tests:report.native_tests?report.native_tests.status:null,
      bounded_enumeration:report.bounded_enumeration?{
        cases:report.bounded_enumeration.cases,
        killed:report.bounded_enumeration.killed,
        survived:report.bounded_enumeration.survived,
        equivalent:report.bounded_enumeration.equivalent
      }:null,
      mutants:(report.mutation_results||[]).map(item=>({
        id:item.id,
        bounded:item.bounded_enumeration?item.bounded_enumeration.status:null,
        rattle_status:item.rattle?item.rattle.status:null,
        rattle_category:item.rattle?item.rattle.category:null,
        witness:item.witness&&item.witness.difference?item.witness.difference:null
      }))
    }
  }
  return {
    crate:contract.crate,
    version:contract.version,
    license:contract.license,
    repository:contract.repository||null,
    symbol:contract.symbol,
    scope:contract.scope,
    contract:{
      requires:contract.contract.requires||'',
      ensures:contract.contract.ensures,
      meaning:contract.contract.meaning||null
    },
    pin:{
      crate_sha256:contract.crate_sha256,
      source_sha256:contract.source_sha256,
      source:contract.source
    },
    package:relative,
    readme:fs.existsSync(path.join(dir,'README.md'))?relative+'/README.md':null,
    evidence
  }
}

function buildIndex(){
  const entries=[]
  for(const entry of fs.readdirSync(contractsDir,{withFileTypes:true})){
    if(!entry.isDirectory()) continue
    const item=buildEntry(entry.name)
    if(item) entries.push(item)
  }
  entries.sort((a,b)=>a.crate.localeCompare(b.crate)||a.version.localeCompare(b.version))
  return {schema:'definitely-proved.index.v1',contracts:entries}
}

function main(){
  const json=JSON.stringify(buildIndex(),null,2)+'\n'
  if(process.argv.includes('--check')){
    if(!fs.existsSync(indexPath)) throw Error('index.json is missing; run node scripts/build-index.js')
    const current=fs.readFileSync(indexPath,'utf8')
    if(current!==json){ console.error('index.json is out of date; run node scripts/build-index.js'); process.exit(1) }
    console.log('INDEX_OK')
    return
  }
  fs.writeFileSync(indexPath,json)
  console.log('wrote index.json ('+buildIndex().contracts.length+' contracts)')
}

try { main() } catch(error) { console.error('build-index:',error.message); process.exit(1) }
