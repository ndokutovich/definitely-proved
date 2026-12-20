const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')

const sha256=buffer=>createHash('sha256').update(buffer).digest('hex')

function validateContract(contract) {
  const fail=message=>{throw Error('contract.json: '+message)}
  const hex=value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value)
  if(contract.schema!=='definitely-proved.contract.v1') fail('unsupported schema '+JSON.stringify(contract.schema))
  for(const key of ['crate','version','license','archive','manifest','source','symbol'])
    if(typeof contract[key]!=='string'||!contract[key]) fail(key+' must be a non-empty string')
  if(!hex(contract.crate_sha256)) fail('crate_sha256 must be 64 lowercase hex')
  if(!hex(contract.source_sha256)) fail('source_sha256 must be 64 lowercase hex')
  if(!contract.files||typeof contract.files!=='object') fail('files must be an object')
  for(const [file,digest] of Object.entries(contract.files))
    if(!hex(digest)) fail(`files[${file}] must be 64 lowercase hex`)
  if(!contract.scope||typeof contract.scope!=='object') fail('scope must be an object')
  if(contract.scope.kind!=='function'&&contract.scope.kind!=='crate') fail('scope.kind must be function or crate')
  if(typeof contract.scope.symbol!=='string'||!contract.scope.symbol) fail('scope.symbol is required')
  if(contract.scope.instantiation!==undefined&&(typeof contract.scope.instantiation!=='object'||Array.isArray(contract.scope.instantiation))) fail('scope.instantiation must be an object')
  if(typeof contract.scope.whole_crate!=='boolean') fail('scope.whole_crate must be boolean')
  if(!contract.contract||typeof contract.contract!=='object') fail('contract must be an object')
  if(typeof contract.contract.ensures!=='string'||!contract.contract.ensures) fail('contract.ensures is required')
  if(contract.contract.requires!==undefined&&typeof contract.contract.requires!=='string') fail('contract.requires must be a string')
  if(!contract.adaptation||typeof contract.adaptation!=='object') fail('adaptation must be an object')
  if(!Array.isArray(contract.adaptation.rules)||contract.adaptation.rules.length===0) fail('adaptation.rules must be a non-empty array')
  return contract
}

function verifyContract(dir) {
  const read=file=>fs.readFileSync(path.join(dir,file))
  const contract=validateContract(JSON.parse(read('contract.json').toString('utf8')))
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

module.exports={validateContract,verifyContract,sha256,classifyRattleOutput,extractDiagnostics}
