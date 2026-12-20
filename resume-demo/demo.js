const fs=require('node:fs')
const config=require('./dp.config')
const read=file=>fs.readFileSync(file,'utf8')
const verifyFile='../contracts/resume/out/rattle.json'
const verification=fs.existsSync(verifyFile)?read(verifyFile).trim():'null'
fs.writeFileSync('resume.html',read('page.html')
  .replace('/*CORE*/',()=>read('../lib/core.js'))
  .replace('/*INPUT*/',()=>JSON.stringify({source:read(config.source),limits:config.limits}))
  .replace('/*VERIFY*/',()=>verification))
