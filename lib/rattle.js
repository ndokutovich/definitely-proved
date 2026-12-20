const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {sha256,classifyRattleOutput,extractDiagnostics}=require('./contract')

const BOOTSTRAP_NOTE='full bootstrap stages 0-5: Cargo-built AnTT -> reference stage1 -> stage2 full compiler -> dev stage3 -> O3 stage4 and stage5; stage4 and stage5 matched byte for byte and build/rattle is stage5'

const outputOf=result=>(result.stdout||'')+(result.stderr||'')

function toolVersion(command,args,cwd){
  const result=spawnSync(command,args,{encoding:'utf8',cwd})
  return result.status===0?(result.stdout||result.stderr||'').trim():null
}

function sanitizeDiagnostics(text,rattleDir){
  if(!text) return text
  const root=path.resolve(rattleDir).replace(/\\/g,'/')
  const prefix=root.endsWith('/')?root:root+'/'
  return text.split(prefix).join('').split(root).join('.').replace(/\/home\/[^/\s]+\/rattle-repo\/rattle\//g,'')
}

function runBazel(rattleDir,label){
  const result=spawnSync('bazel',['build',label],{cwd:rattleDir,encoding:'utf8',maxBuffer:64*1024*1024,timeout:2400000})
  const output=outputOf(result)
  const classified=classifyRattleOutput(result.status,output)
  const entry={...classified,exit_code:result.status,label,diagnostics:result.status===0?'':sanitizeDiagnostics(extractDiagnostics(output),rattleDir)}
  if(result.error) entry.error=String(result.error.message||result.error)
  return entry
}

function compilerInfo(rattleDir){
  const gitCommit=(()=>{
    const result=spawnSync('git',['-C',rattleDir,'rev-parse','HEAD'],{encoding:'utf8'})
    return result.status===0?(result.stdout||'').trim():null
  })()
  const binaryPath=path.join(rattleDir,'build','rattle')
  return {
    rattle_repo:'https://github.com/anthropics/rattle',
    rattle_commit:gitCommit,
    rattle_binary:'build/rattle',
    rattle_binary_sha256:fs.existsSync(binaryPath)?sha256(fs.readFileSync(binaryPath)):null,
    bootstrap:BOOTSTRAP_NOTE,
    bazel:toolVersion('bazel',['--version'],rattleDir),
    rustc:toolVersion('rustc',['--version']),
    cargo:toolVersion('cargo',['--version']),
    node:process.version
  }
}

function installTools(projectRoot,target){
  fs.mkdirSync(path.join(target,'tools'),{recursive:true})
  for(const file of ['core.js','dp.js','contract.js'])
    fs.copyFileSync(path.join(projectRoot,'lib',file),path.join(target,'tools',file))
}

function writeVariantPackage(pkgDir,{target,rt,specsFile,proofsFile}){
  fs.rmSync(pkgDir,{recursive:true,force:true})
  fs.mkdirSync(path.join(pkgDir,'src'),{recursive:true})
  fs.mkdirSync(path.join(pkgDir,'proofs'),{recursive:true})
  if(specsFile) fs.mkdirSync(path.join(pkgDir,'specs'),{recursive:true})
  fs.writeFileSync(path.join(pkgDir,'BUILD.bazel'),
    `load("//bazel:rules.bzl", "rattle_library")\n\nrattle_library(\n    name = "${target}",\n    deps = ["//library/std"],\n)\n`)
  fs.writeFileSync(path.join(pkgDir,'src','lib.rt'),rt)
  if(specsFile) fs.copyFileSync(specsFile,path.join(pkgDir,'specs','Lib.antt'))
  if(proofsFile) fs.copyFileSync(proofsFile,path.join(pkgDir,'proofs','Lib.antt'))
}

function runCargoTest(sourceDir,label){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dp-native-'))
  try {
    const crateDir=path.join(tmp,path.basename(sourceDir))
    fs.cpSync(sourceDir,crateDir,{recursive:true,filter:src=>!['target','Cargo.lock'].includes(path.basename(src))})
    const result=spawnSync('cargo',['test','--offline','--manifest-path',path.join(crateDir,'Cargo.toml')],{
      encoding:'utf8',
      maxBuffer:64*1024*1024,
      env:{...process.env,CARGO_TARGET_DIR:path.join(tmp,'target')}
    })
    const summaries=outputOf(result).split(/\r?\n/).filter(line=>/^test result:/.test(line))
    return {
      tool:'cargo test --offline',
      toolchain:toolVersion('rustc',['--version']),
      source:label,
      status:result.status===0?'passed':result.status===null?'tool_error':'failed',
      exit_code:result.status,
      summaries,
      note:'Native tests exercise the unmodified Rust crate only; body mutants exist as separate Rattle .rt variants.'
    }
  } finally {
    fs.rmSync(tmp,{recursive:true,force:true})
  }
}

module.exports={BOOTSTRAP_NOTE,outputOf,toolVersion,runBazel,compilerInfo,installTools,writeVariantPackage,runCargoTest,sanitizeDiagnostics}
