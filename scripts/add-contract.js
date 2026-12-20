#!/usr/bin/env node
// One-command onboarding for the restricted AST subset.
// Usage:
//   node scripts/add-contract.js add crate@version --symbol fn \
//     --ensures "<AnTT>" [--requires "<AnTT>"] [--instantiation T=u32] \
//     [--specs path/to/Lib.antt] [--meaning "..."] [--archive file.crate] \
//     [--out contracts] [--force]
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {createHash}=require('node:crypto')
const core=require('../lib/core')

const root=path.resolve(__dirname,'..')
const sha256=data=>createHash('sha256').update(data).digest('hex')

function parseArgs(argv){
  const args={_:[],instantiation:{}}
  for(let i=0;i<argv.length;i++){
    const arg=argv[i]
    if(arg==='--force'){args.force=true;continue}
    if(arg.startsWith('--')){
      const key=arg.slice(2)
      const value=argv[++i]
      if(value===undefined) throw Error(`Missing value for ${arg}`)
      if(key==='instantiation'){
        for(const pair of value.split(',')){
          const [name,type]=pair.split('=').map(part=>part&&part.trim())
          if(!name||!type) throw Error(`Bad --instantiation entry: ${pair}`)
          args.instantiation[name]=type
        }
      }else args[key]=value
    }else args._.push(arg)
  }
  return args
}

function tomlField(text,key){
  const match=new RegExp('^'+key+'\\s*=\\s*"([^"]*)"','m').exec(text)
  return match?match[1]:null
}

function walk(dir,out=[]){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,entry.name)
    if(entry.isDirectory()) walk(full,out)
    else if(entry.name.endsWith('.rs')) out.push(full)
  }
  return out
}

async function fetchMetadata(crate,version){
  const headers={'User-Agent':'definitely-proved (contract onboarding)'}
  const versionResponse=await fetch(`https://crates.io/api/v1/crates/${encodeURIComponent(crate)}/${encodeURIComponent(version)}`,{headers})
  if(!versionResponse.ok) throw Error(`crates.io metadata request failed: HTTP ${versionResponse.status}`)
  const versionData=await versionResponse.json()
  const crateResponse=await fetch(`https://crates.io/api/v1/crates/${encodeURIComponent(crate)}`,{headers})
  const crateData=crateResponse.ok?await crateResponse.json():null
  const v=versionData.version
  if(!v) throw Error('crates.io response has no version')
  return {
    num:v.num,
    license:v.license,
    checksum:v.checksum,
    repository:crateData&&crateData.crate?crateData.crate.repository||null:null
  }
}

async function downloadArchive(crate,version,metadata,destination){
  const headers={'User-Agent':'definitely-proved (contract onboarding)'}
  const response=await fetch(`https://static.crates.io/crates/${encodeURIComponent(crate)}/${encodeURIComponent(crate)}-${encodeURIComponent(version)}.crate`,{headers})
  if(!response.ok) throw Error(`crate download failed: HTTP ${response.status}`)
  const buffer=Buffer.from(await response.arrayBuffer())
  const digest=sha256(buffer)
  if(metadata.checksum&&digest!==metadata.checksum) throw Error(`checksum mismatch: crates.io says ${metadata.checksum}, downloaded ${digest}`)
  fs.writeFileSync(destination,buffer)
  return digest
}

async function add(args){
  const spec=args._[1]
  if(!spec||!spec.includes('@')) throw Error('usage: add crate@version --symbol NAME --ensures "..."')
  const [crate,version]=spec.split('@')
  const symbol=args.symbol
  const ensures=args.ensures
  if(!symbol) throw Error('--symbol is required')
  if(!ensures) throw Error('--ensures is required: state the property in AnTT')
  const requires=args.requires||''
  const meaning=args.meaning||''
  const outDir=path.resolve(args.out||path.join(root,'contracts'))
  const targetDir=path.join(outDir,crate)
  if(fs.existsSync(targetDir)&&!args.force) throw Error(`package already exists: ${targetDir} (use --force to replace)`)

  const staging=fs.mkdtempSync(path.join(os.tmpdir(),'dp-add-'))
  try {
    const upstreamDir=path.join(staging,'upstream')
    fs.mkdirSync(upstreamDir,{recursive:true})
    const archiveName=`${crate}-${version}.crate`
    const archivePath=path.join(upstreamDir,archiveName)
    let metadata
    if(args.archive){
      fs.copyFileSync(path.resolve(args.archive),archivePath)
      metadata={checksum:null,license:null,repository:null}
    }else{
      metadata=await fetchMetadata(crate,version)
      metadata.checksum=await downloadArchive(crate,version,metadata,archivePath)
    }
    const crateDigest=sha256(fs.readFileSync(archivePath))
    if(metadata.checksum&&crateDigest!==metadata.checksum) throw Error('archive checksum mismatch')

    const extract=spawnSync('tar',['-xzf',archiveName],{cwd:upstreamDir,encoding:'utf8'})
    if(extract.status!==0) throw Error('tar extraction failed: '+(extract.stderr||extract.stdout))
    const roots=fs.readdirSync(upstreamDir,{withFileTypes:true}).filter(entry=>entry.isDirectory()).map(entry=>entry.name)
    const crateRoot=roots.find(name=>name===`${crate}-${version}`)||roots[0]
    if(!crateRoot) throw Error('archive contains no crate directory')
    const manifestPath=path.join(upstreamDir,crateRoot,'Cargo.toml')
    if(!fs.existsSync(manifestPath)) throw Error('archive contains no Cargo.toml')
    const manifestText=fs.readFileSync(manifestPath,'utf8')
    const manifestName=tomlField(manifestText,'name')
    const manifestVersion=tomlField(manifestText,'version')
    const license=tomlField(manifestText,'license')||metadata.license
    if(manifestName!==crate) throw Error(`manifest name mismatch: expected ${crate}, got ${manifestName}`)
    if(manifestVersion!==version) throw Error(`manifest version mismatch: expected ${version}, got ${manifestVersion}`)
    if(!license) throw Error('license is missing in Cargo.toml and crates.io metadata')
    const repository=tomlField(manifestText,'repository')||metadata.repository||null

    const sourceCandidates=walk(path.join(upstreamDir,crateRoot,'src'),[])
    const symbolPattern=new RegExp(`\\bpub\\s+fn\\s+${symbol}\\b`)
    const sourcePath=sourceCandidates.find(file=>symbolPattern.test(fs.readFileSync(file,'utf8')))
    if(!sourcePath) throw Error(`public function ${symbol} not found in src/**/*.rs`)
    const sourceText=fs.readFileSync(sourcePath,'utf8')
    let ast
    try { ast=core.parseFunction(sourceText,{symbol}) }
    catch(error){
      throw Error(`Unsupported function shape for one-command onboarding: ${error.message}. `+
        'Only the restricted AST subset (public fn, optional generics, if/else if/else, comparisons) is supported.')
    }
    const relativeSource=path.relative(staging,sourcePath).split(path.sep).join('/')
    const relativeManifest=path.relative(staging,manifestPath).split(path.sep).join('/')
    const missingGenerics=ast.generics.filter(name=>!Object.hasOwn(args.instantiation,name))
    if(missingGenerics.length) throw Error(`Missing --instantiation for: ${missingGenerics.join(', ')}`)
    const contract={
      schema:'definitely-proved.contract.v1',
      crate,
      version,
      license,
      license_note:'License declared in Cargo.toml and/or crates.io metadata; check whether the crate archive ships license files.',
      repository,
      crate_sha256:crateDigest,
      archive:`upstream/${archiveName}`,
      manifest:relativeManifest,
      source:relativeSource,
      source_sha256:sha256(sourceText),
      files:{
        'Cargo.toml':sha256(fs.readFileSync(manifestPath)),
        [path.relative(path.join(upstreamDir,crateRoot),sourcePath).split(path.sep).join('/')]:sha256(sourceText)
      },
      symbol,
      scope:{
        kind:'function',
        symbol,
        instantiation:args.instantiation,
        whole_crate:false,
        note:`Checked: ${symbol} instantiated at ${Object.entries(args.instantiation).map(([k,v])=>`${k}=${v}`).join(', ')||'the concrete parameter types'}. Other instantiations are not verified.`
      },
      contract:{requires,ensures,meaning},
      adaptation:{
        kind:'source-port',
        rules:[
          'The function body is parsed by the restricted AST parser and copied verbatim.',
          ast.ignored.length?'debug_assert statements were dropped as debug-only preconditions.':'No debug_assert statements were present.',
          ...(Object.keys(args.instantiation).length?['Generic parameters are specialized according to scope.instantiation.']:[])
        ]
      }
    }
    const task=core.compileFunction(ast,{contract,accept:()=>true})
    fs.mkdirSync(path.join(staging,'src'),{recursive:true})
    fs.writeFileSync(path.join(staging,'src','lib.rt'),task.rt)
    fs.mkdirSync(path.join(staging,'proofs'),{recursive:true})
    fs.writeFileSync(path.join(staging,'proofs','Lib.antt'),'pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n')
    fs.writeFileSync(path.join(staging,'contract.json'),JSON.stringify(contract,null,2)+'\n')
    fs.writeFileSync(path.join(staging,'engine.js'),
      "const fs=require('node:fs')\nconst path=require('node:path')\nconst local=path.join(__dirname,'tools','core.js')\nmodule.exports=fs.existsSync(local)?require('./tools/core'):require('../../lib/core')\n")
    fs.writeFileSync(path.join(staging,'dp.config.js'),
      "const core=require('./engine')\nconst contract=require('./contract.json')\nmodule.exports={\n"+
      "  source:contract.source,\n  contract,\n  limits:[0,4294967295],\n  policies:['contract'],\n"+
      "  transforms:[src=>core.parseFunction(src,{symbol:contract.symbol}),core.compileFunction],\n  checks:{}\n}\n")
    fs.writeFileSync(path.join(staging,'generate.sh'),
      '#!/usr/bin/env bash\nset -euo pipefail\ncd "$(dirname "$0")"\nif [ -f tools/dp.js ]; then\n    dp=tools/dp.js\nelse\n    dp=../../lib/dp.js\nfi\nnode "$dp"\nmkdir -p src\ncp out/contract.rt src/lib.rt\n')
    fs.chmodSync(path.join(staging,'generate.sh'),0o755)
    const targetName=crate.replace(/[^A-Za-z0-9_]/g,'_')
    fs.writeFileSync(path.join(staging,'BUILD.bazel'),
      `load("//bazel:rules.bzl", "rattle_library")\n\nrattle_library(\n    name = "${targetName}",\n    deps = ["//library/std"],\n)\n`)
    if(args.specs){
      fs.mkdirSync(path.join(staging,'specs'),{recursive:true})
      fs.copyFileSync(path.resolve(args.specs),path.join(staging,'specs','Lib.antt'))
    }else if(/specs\./.test(ensures+requires)){
      throw Error('Contract mentions specs.*; pass --specs path/to/Lib.antt')
    }
    fs.writeFileSync(path.join(staging,'test.js'),
      "const test=require('node:test')\nconst assert=require('node:assert/strict')\nconst fs=require('node:fs')\nconst path=require('node:path')\n"+
      "const libDir=fs.existsSync('./tools/core.js')?'./tools':'../../lib'\n"+
      "const {verifyContract}=require(path.resolve(libDir,'contract.js'))\n"+
      "const core=require('./engine')\nconst contract=require('./contract.json')\n"+
      "test('pinned archive, source and metadata match contract.json',()=>{verifyContract('.')})\n"+
      "test('generated Rattle matches the adapted AST',()=>{\n"+
      "  const source=fs.readFileSync(contract.source,'utf8')\n"+
      "  const task=core.compileFunction(core.parseFunction(source,{symbol:contract.symbol}),{contract,accept:()=>true})\n"+
      "  assert.equal(fs.readFileSync('src/lib.rt','utf8'),task.rt)\n"+
      "  assert.equal(fs.readFileSync('out/contract.rt','utf8'),task.rt)\n"+
      "})\n")
    fs.writeFileSync(path.join(staging,'README.md'),
      `# ${crate} ${version} · external contract\n\n`+
      `- Symbol: \`${symbol}\`\n- License: ${license}\n- Contract: \`${requires?requires+' ; ':''}${ensures}\`\n- Upstream source: \`${relativeSource}\`\n\n`+
      '## Checks\n\n```sh\nbash generate.sh\nnode --test test.js\nnode scripts/verify-package.js --package contracts/'+crate+' --rattle-dir /path/to/rattle\n```\n')

    fs.rmSync(targetDir,{recursive:true,force:true})
    fs.mkdirSync(targetDir,{recursive:true})
    fs.cpSync(staging,targetDir,{recursive:true})
    console.log(`created contracts/${crate}: ${symbol}@${version}, license ${license}`)
    console.log(`next: cd ${path.relative(process.cwd(),targetDir)||'.'} && bash generate.sh && node --test test.js`)
  } finally {
    fs.rmSync(staging,{recursive:true,force:true})
  }
}

async function main(){
  const args=parseArgs(process.argv.slice(2))
  const command=args._[0]
  if(command!=='add') throw Error('usage: node scripts/add-contract.js add crate@version --symbol NAME --ensures "..." [options]')
  await add(args)
}

main().catch(error=>{console.error('add-contract:',error.message);process.exit(1)})
