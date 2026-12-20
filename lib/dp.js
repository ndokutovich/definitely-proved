const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')

function sha256(data){return createHash('sha256').update(data).digest('hex')}

function markStale(dir, config, message) {
  const marked=[]
  for(const policy of config.policies){
    for(const name of Object.keys(config.checks)){
      const file=path.join(dir,'out',policy+'.'+name+'.json')
      if(!fs.existsSync(file)) continue
      const report=JSON.parse(fs.readFileSync(file,'utf8'))
      report.stale=true
      report.stale_reason=message
      fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n')
      marked.push(policy+'.'+name+'.json')
    }
  }
  return marked
}

function run(configName='dp.config.js', dir=process.cwd()) {
  const configPath=path.resolve(dir,configName)
  delete require.cache[require.resolve(configPath)]
  const config=require(configPath)
  const source=fs.readFileSync(path.resolve(dir,config.source),'utf8')
  const digest=sha256(source)
  const pin=config.contract?.source_sha256
  if(pin && digest!==pin){
    const message=`source sha256 ${digest} differs from pinned ${pin}; previous results are stale`
    const marked=markStale(dir,config,message)
    console.error(`STALE: ${config.contract.crate}@${config.contract.version}: ${message}${marked.length?` (marked ${marked.join(', ')} stale)`:''}`)
    process.exitCode=1
    return {stale:true,marked}
  }
  fs.mkdirSync(path.join(dir,'out'),{recursive:true})
  const results=[]
  for(const policy of config.policies){
    const task=config.transforms.reduce((value,stage)=>stage(value,{...config,policy}),source)
    fs.writeFileSync(path.join(dir,'out',policy+'.rt'),task.rt)
    for(const [name,check] of Object.entries(config.checks)){
      const report=check(task)
      const status=report.failure?'FAILED '+JSON.stringify(report.failure):report.rows.filter(row=>row.status==='survived').length+' survivors'
      console.log(name,policy,report.cases+' pairs',status)
      const extra=config.contract?{
        scope:config.contract.scope,
        contract:{crate:config.contract.crate,version:config.contract.version,license:config.contract.license,source_sha256:digest,crate_sha256:config.contract.crate_sha256}
      }:{}
      const full={sha256:digest,policy,limits:config.limits,backend:'bounded-js',rattle:'unchecked',...extra,...report}
      fs.writeFileSync(path.join(dir,'out',policy+'.'+name+'.json'),JSON.stringify(full,null,2)+'\n')
      results.push({policy,name,report,status})
      if(report.failure) process.exitCode=1
    }
  }
  return {stale:false,results}
}

if(require.main===module) run(process.argv[2]||'dp.config.js')
module.exports={run,markStale,sha256}
