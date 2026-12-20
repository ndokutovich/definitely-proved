const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')

const sha256=buffer=>createHash('sha256').update(buffer).digest('hex')

function verifyContract(dir) {
  const read=file=>fs.readFileSync(path.join(dir,file))
  const contract=JSON.parse(read('contract.json').toString('utf8'))
  const checks=[]
  const check=(label,actual,expected)=>{
    if(actual!==expected) throw Error(`${label} mismatch: expected ${expected}, got ${actual}`)
    checks.push(label)
  }
  check('crate archive sha256',sha256(read(contract.archive)),contract.crate_sha256)
  check('source sha256',sha256(read(contract.source)),contract.source_sha256)
  const base=path.dirname(contract.manifest)
  for(const [file,digest] of Object.entries(contract.files||{}))
    check(file+' sha256',sha256(read(path.join(base,file))),digest)
  const manifest=read(contract.manifest).toString('utf8')
  const field=key=>{
    const match=new RegExp('^'+key+'\\s*=\\s*"([^"]*)"','m').exec(manifest)
    return match&&match[1]
  }
  if(field('name')!==contract.crate) throw Error(`manifest name mismatch: ${field('name')}`)
  if(field('version')!==contract.version) throw Error(`manifest version mismatch: ${field('version')}`)
  if(field('license')!==contract.license) throw Error(`manifest license mismatch: ${field('license')}`)
  checks.push('manifest name/version/license')
  return {contract,checks}
}

function classifyRattleOutput(exitCode, output) {
  if (exitCode===0) return {status:'accepted',category:'theorem_verified'}
  if (/has goals that its tactic doesn't prove|has goals that proofs\/ doesn't answer|the goal does not follow|goal fails/.test(output))
    return {status:'rejected',category:'proof_failure'}
  if (/\berror\b/.test(output)) return {status:'rejected',category:'build_or_tool_error'}
  return {status:'error',category:'tool_error'}
}

function extractDiagnostics(output) {
  const lines=output.split(/\r?\n/)
  const start=lines.findIndex(line=>/^(error:|ERROR:)/.test(line))
  return lines.slice(start<0?0:start)
    .filter(line=>!/^\[|^INFO:|^Loading:|^Computing main repo mapping|^Analyzing:|^Use --sandbox_debug/.test(line))
    .slice(0,45).join('\n').slice(0,6000)
}

module.exports={verifyContract,sha256,classifyRattleOutput,extractDiagnostics}
