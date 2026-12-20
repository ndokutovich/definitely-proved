#!/usr/bin/env node
// Verifies that the curated public export contains no private paths, personal
// contacts, or non-English documentation text.
const fs=require('node:fs')
const path=require('node:path')

const root=path.resolve(process.argv[2]||'.')
const skipDirs=new Set(['.git','node_modules','target'])
const binaryExt=/\.(png|jpg|jpeg|pdf|crate|zip|woff2?|ico)$/i
const textExt=/\.(md|js|json|sh|html|rt|antt|rs|bazel|yml|yaml|txt)$/i
const forbidden=[
  [new RegExp('/ho'+'me/[^/\\s]+'), 'absolute /home path'],
  [new RegExp('[A-Za-z]:\\\\Users\\\\'), 'Windows user path'],
  [new RegExp('/mnt/[a-z]/'), 'WSL mount path'],
  [new RegExp(['ndokutovich','@','|','@','gmail','\\.','com'].join('')), 'personal email'],
  [new RegExp('[\\u0400-\\u04FF]'), 'Cyrillic text']
]
const problems=[]

function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    if(skipDirs.has(entry.name)) continue
    const full=path.join(dir,entry.name)
    if(entry.isDirectory()){ walk(full); continue }
    if(binaryExt.test(entry.name)) continue
    if(!textExt.test(entry.name)&&!['LICENSE','NOTICE','.gitignore','.gitattributes'].includes(entry.name)) continue
    const lines=fs.readFileSync(full,'utf8').split(/\r?\n/)
    lines.forEach((line,index)=>{
      for(const [pattern,label] of forbidden){
        if(pattern.test(line)) problems.push(`${path.relative(root,full)}:${index+1}: ${label}`)
      }
    })
  }
}

walk(root)
if(problems.length){
  console.error('Public tree check FAILED:')
  for(const problem of problems.slice(0,80)) console.error('  '+problem)
  if(problems.length>80) console.error(`  ... and ${problems.length-80} more`)
  process.exit(1)
}
console.log('PUBLIC_TREE_OK')
