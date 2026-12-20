#!/usr/bin/env node
// Generic one-command Rattle check for a contract package created by add-contract.js
// or an existing package under contracts/.
// Usage: node scripts/verify-package.js --package contracts/<name> --rattle-dir PATH [--target NAME]
const fs=require('node:fs')
const path=require('node:path')
const {runBazel,compilerInfo}=require('../lib/rattle')

const root=path.resolve(__dirname,'..')

function main(){
  const argv=process.argv.slice(2)
  const get=name=>{const i=argv.indexOf(name);return i>=0?argv[i+1]:undefined}
  const packageArg=get('--package')
  const rattleDir=get('--rattle-dir')
  if(!packageArg||!rattleDir) throw Error('usage: verify-package.js --package contracts/<name> --rattle-dir PATH [--target NAME]')
  const packageDir=fs.existsSync(packageArg)?path.resolve(packageArg):path.resolve(root,packageArg)
  if(!fs.existsSync(packageDir)) throw Error(`package directory not found: ${packageDir}`)
  const rel=path.relative(root,packageDir).split(path.sep).join('/')
  if(rel.startsWith('..')||path.isAbsolute(rel)) throw Error('package must live inside the repository')
  const buildFile=fs.readFileSync(path.join(packageDir,'BUILD.bazel'),'utf8')
  const targetMatch=/rattle_library\(\s*name\s*=\s*"([^"]+)"/.exec(buildFile)
  const target=get('--target')||(targetMatch&&targetMatch[1])
  if(!target) throw Error('cannot determine rattle_library target name; pass --target')
  const contractPath=path.join(packageDir,'contract.json')
  const contract=fs.existsSync(contractPath)?JSON.parse(fs.readFileSync(contractPath,'utf8')):null

  const checkoutPackage=path.join(rattleDir,...rel.split('/'))
  fs.rmSync(checkoutPackage,{recursive:true,force:true})
  fs.mkdirSync(path.dirname(checkoutPackage),{recursive:true})
  fs.cpSync(packageDir,checkoutPackage,{recursive:true,filter:src=>!['tools','out','node_modules'].includes(path.basename(src))})

  const label=`//${rel}:${target}`
  const build=runBazel(rattleDir,label)
  console.log('build',label,build.status,build.category)

  let app=null
  const appBuildFile=path.join(packageDir,'app','BUILD.bazel')
  if(build.status==='accepted'&&fs.existsSync(appBuildFile)){
    const appMatch=/rattle_binary\(\s*name\s*=\s*"([^"]+)"/.exec(fs.readFileSync(appBuildFile,'utf8'))
    if(appMatch){
      const appLabel=`//${rel}/app:${appMatch[1]}`
      const result=runBazel(rattleDir,appLabel)
      app={target:appLabel,...result}
      console.log('app',appLabel,result.status,result.category)
    }
  }

  const report={
    schema:'definitely-proved.package-verification.v1',
    package:rel,
    target:label,
    build,
    app,
    contract:contract?{
      crate:contract.crate,
      version:contract.version,
      license:contract.license,
      symbol:contract.symbol,
      scope:contract.scope,
      requires:contract.contract&&contract.contract.requires,
      ensures:contract.contract&&contract.contract.ensures
    }:null,
    compiler:compilerInfo(rattleDir),
    trust_boundaries:[
      'Source-port adapted from the pinned upstream source; Rattle checks the generated crate and its proofs, not source equivalence.',
      'Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply.',
      'build/rattle itself is unverified; bootstrap self-host equality is recorded in compiler.bootstrap.'
    ],
    assumptions:[
      'The contract formula and scope were chosen by a human and recorded in contract.json.',
      'No axioms were added; open goals must be answered in proofs/ or reported as failure.'
    ]
  }
  const outDir=path.join(packageDir,'out')
  fs.mkdirSync(outDir,{recursive:true})
  fs.mkdirSync(path.join(checkoutPackage,'out'),{recursive:true})
  const json=JSON.stringify(report,null,2)+'\n'
  fs.writeFileSync(path.join(outDir,'verify.json'),json)
  fs.writeFileSync(path.join(checkoutPackage,'out','verify.json'),json)
  const ok=build.status==='accepted'&&(!app||app.status==='accepted')
  console.log('wrote',path.relative(root,path.join(outDir,'verify.json')))
  if(!ok) process.exit(1)
}

try { main() } catch(error) { console.error('verify-package:',error.message); process.exit(1) }
