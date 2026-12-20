#!/usr/bin/env node
// Builds the Rattle REST controller in a Rattle checkout, proves its verified
// business-logic crate, runs an HTTP integration suite against the binary,
// checks a negative contract, and writes rest-demo/out/e2e.json.
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {spawn}=require('node:child_process')
const {runBazel,compilerInfo}=require('../lib/rattle')

const root=path.resolve(__dirname,'..')
const demoDir=path.join(root,'rest-demo')
const PORT=8097

function installPackage(rattleDir,projectRelative,targetName){
  const source=path.join(root,projectRelative)
  const target=path.join(rattleDir,targetName)
  fs.rmSync(target,{recursive:true,force:true})
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.cpSync(source,target,{recursive:true,filter:src=>!['tools','target','Cargo.lock','node_modules','out'].includes(path.basename(src))})
}

function waitForListening(child,timeoutMs=15000){
  return new Promise((resolve,reject)=>{
    let buffer=''
    const timer=setTimeout(()=>reject(new Error('server did not start: '+buffer)),timeoutMs)
    const onData=chunk=>{
      buffer+=String(chunk)
      if(/listening/.test(buffer)){ clearTimeout(timer); resolve(buffer) }
    }
    child.stdout.on('data',onData)
    child.stderr.on('data',chunk=>{buffer+=String(chunk)})
    child.on('exit',code=>{ clearTimeout(timer); reject(new Error(`server exited early (${code}): ${buffer}`)) })
  })
}

function request(method,requestPath,body){
  return new Promise((resolve,reject)=>{
    const headers={Connection:'close'}
    if(body!==undefined){
      headers['Content-Type']='application/x-www-form-urlencoded'
      headers['Content-Length']=Buffer.byteLength(body)
    }
    const req=http.request({host:'127.0.0.1',port:PORT,path:requestPath,method,headers,agent:false},res=>{
      let data=''
      res.on('data',chunk=>{data+=chunk})
      res.on('end',()=>resolve({status:res.statusCode,body:data}))
    })
    req.on('error',reject)
    req.setTimeout(5000,()=>req.destroy(new Error('request timeout')))
    if(body!==undefined) req.write(body)
    req.end()
  })
}

const cases=[
  {name:'health',method:'GET',path:'/health',body:undefined,status:200,body_expected:'ok'},
  {name:'agent-days',method:'GET',path:'/agent-days?days=2&agents=913',body:undefined,status:200,body_expected:'1826'},
  {name:'agent-days-max',method:'GET',path:'/agent-days?days=5&agents=1000',body:undefined,status:200,body_expected:'5000'},
  {name:'agent-days-bad-days',method:'GET',path:'/agent-days?days=0&agents=913',body:undefined,status:400,body_expected:'days in 1..=5 and agents in 1..=1000'},
  {name:'agent-days-bad-agents',method:'GET',path:'/agent-days?days=2&agents=1001',body:undefined,status:400,body_expected:'days in 1..=5 and agents in 1..=1000'},
  {name:'sum',method:'GET',path:'/sum?first=913&second=913',body:undefined,status:200,body_expected:'1826'},
  {name:'sum-missing',method:'GET',path:'/sum?first=913',body:undefined,status:400,body_expected:'first and second in 1..=1000'},
  {name:'clamp-low',method:'POST',path:'/clamp',body:'low=1&value=0&high=10',status:200,body_expected:'1'},
  {name:'clamp-middle',method:'POST',path:'/clamp',body:'low=1&value=5&high=10',status:200,body_expected:'5'},
  {name:'clamp-high',method:'POST',path:'/clamp',body:'low=1&value=20&high=10',status:200,body_expected:'10'},
  {name:'clamp-bad-bounds',method:'POST',path:'/clamp',body:'low=2&value=20&high=1',status:400,body_expected:'low must be <= high'},
  {name:'clamp-missing',method:'POST',path:'/clamp',body:'low=1&value=5',status:400,body_expected:'expected low, value, high'},
  {name:'not-found',method:'GET',path:'/missing',body:undefined,status:404,body_expected:'not found'},
  {name:'wrong-method',method:'POST',path:'/sum?first=1&second=2',body:'',status:404,body_expected:'not found'}
]

async function main(){
  const argv=process.argv.slice(2)
  const i=argv.indexOf('--rattle-dir')
  if(i<0||!argv[i+1]) throw Error('usage: node scripts/rest-demo-check.js --rattle-dir PATH')
  const rattleDir=path.resolve(argv[i+1])

  installPackage(rattleDir,'dp-demo','dp-demo')
  installPackage(rattleDir,'contracts/clamp','contracts/clamp')
  installPackage(rattleDir,'contracts/resume','contracts/resume')
  installPackage(rattleDir,'rest-demo','rest-demo')

  const build=runBazel(rattleDir,'//rest-demo/server:server')
  console.log('build',build.status,build.category)
  if(build.status!=='accepted'){
    const report={schema:'definitely-proved.rest-demo-e2e.v1',compiler:compilerInfo(rattleDir),build,summary:{all_passed:false}}
    fs.mkdirSync(path.join(demoDir,'out'),{recursive:true})
    fs.writeFileSync(path.join(demoDir,'out','e2e.json'),JSON.stringify(report,null,2)+'\n')
    console.error(build.diagnostics)
    process.exit(1)
  }

  // Negative contract: wrong postcondition on agent_days must be rejected by the prover.
  const negDir=path.join(rattleDir,'rest-demo','api-neg')
  fs.rmSync(negDir,{recursive:true,force:true})
  fs.cpSync(path.join(rattleDir,'rest-demo','api'),negDir,{recursive:true})
  const negBuild=fs.readFileSync(path.join(negDir,'BUILD.bazel'),'utf8').replace('name = "api"','name = "api_neg"')
  fs.writeFileSync(path.join(negDir,'BUILD.bazel'),negBuild)
  const negLib=fs.readFileSync(path.join(negDir,'src','lib.rt'),'utf8')
    .replace('ensures { result ≡ days * agents }','ensures { result ≡ days }')
  fs.writeFileSync(path.join(negDir,'src','lib.rt'),negLib)
  const negative=runBazel(rattleDir,'//rest-demo/api-neg:api_neg')
  negative.change='agent_days ensures result ≡ days instead of result ≡ days * agents'
  fs.rmSync(negDir,{recursive:true,force:true})
  console.log('negative',negative.status,negative.category)

  const serverPath=path.join(rattleDir,'bazel-bin','rest-demo','server','server')
  const child=spawn(serverPath,[],{stdio:['ignore','pipe','pipe']})
  let listening=''
  const results=[]
  try {
    listening=(await waitForListening(child)).trim()
    for(const testCase of cases){
      const actual=await request(testCase.method,testCase.path,testCase.body)
      const passed=actual.status===testCase.status&&actual.body===testCase.body_expected
      results.push({
        name:testCase.name,
        request:{method:testCase.method,path:testCase.path,body:testCase.body??null},
        expected:{status:testCase.status,body:testCase.body_expected},
        actual,
        passed
      })
      console.log('case',testCase.name,passed?'PASS':'FAIL',JSON.stringify(actual))
    }
  } finally {
    child.kill('SIGTERM')
  }

  const passed=results.filter(item=>item.passed).length
  const report={
    schema:'definitely-proved.rest-demo-e2e.v1',
    compiler:compilerInfo(rattleDir),
    build:{
      target:'//rest-demo/server:server',
      status:build.status,
      category:build.category,
      exit_code:build.exit_code
    },
    negative_contract:{
      target:'//rest-demo/api-neg:api_neg',
      change:negative.change,
      status:negative.status,
      category:negative.category,
      diagnostics:negative.diagnostics
    },
    contracts_used:[
      '//contracts/resume:experience (experience ≡ days * agents, domain 1..=5 x 1..=1000)',
      '//contracts/clamp:clamp (clamp<T> at T=u32, requires low <= high)',
      '//dp-demo/bridge:agent_days (combine ≡ first + second, domain 1..=1000 x 1..=1000)'
    ],
    server:{address:'127.0.0.1:'+PORT,listening},
    cases:results,
    summary:{cases_total:results.length,passed,failed:results.length-passed,all_passed:passed===results.length&&build.status==='accepted'&&negative.status==='rejected'&&negative.category==='proof_failure'},
    trust_boundaries:[
      'HTTP/1.1 parsing, socket IO and response formatting live in #![dialect(Rust)]; Rattle proves memory safety of the whole binary, not HTTP RFC compliance.',
      'Business logic is in rest-demo/api with requires/ensures and calls verified external contracts; caller range guards are proved by the Rattle prover.',
      'std has no functional contracts for net/IO; x86/Linux model, trusted frontend and linked AnTT apply.',
      'build/rattle itself is unverified; bootstrap self-host equality is recorded in compiler.bootstrap.'
    ],
    assumptions:[
      'Requests fit in a single 4096-byte read and use plain HTTP/1.1 with Content-Length bodies; no TLS, keep-alive or chunked encoding.',
      'The server handles one request per connection and serves sequentially on loopback 127.0.0.1:8097.',
      'Domain bounds are enforced by explicit guards in the dialect layer before calls into verified functions.'
    ]
  }
  const outDir=path.join(demoDir,'out')
  fs.mkdirSync(outDir,{recursive:true})
  fs.mkdirSync(path.join(rattleDir,'rest-demo','out'),{recursive:true})
  fs.writeFileSync(path.join(outDir,'e2e.json'),JSON.stringify(report,null,2)+'\n')
  fs.writeFileSync(path.join(rattleDir,'rest-demo','out','e2e.json'),JSON.stringify(report,null,2)+'\n')
  console.log('summary',JSON.stringify(report.summary))
  if(!report.summary.all_passed) process.exit(1)
}

main().catch(error=>{console.error(error); process.exit(1)})
