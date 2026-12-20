function parse(src) {
  const match = /^pub\s+fn\s+(\w+)\s*\(\s*(\w+)\s*:\s*u32\s*,\s*(\w+)\s*:\s*u32\s*\)\s*->\s*u32\s*\{\s*(\w+)\s*([+*])\s*(\w+)\s*\}$/.exec(src.trim())
  if (!match) throw Error('Expected one public binary u32 function with + or *')
  const [,name,x,y,left,op,right] = match
  if (x===y || left!==x || right!==y || [name,x,y].some(s=>!/^[_a-z]\w*$/.test(s) || s==='result')) throw Error('Unsupported identifiers or operand order')
  return {name,x,y,op}
}

function compile(model, config) {
  if (model.kind === 'fn-ast') return compileFunction(model, config)
  const {x,y,name,op} = model
  const [a,b] = config.limits
  if (![a,b].every(n=>Number.isInteger(n) && n>0) || a*b>1000000) throw Error('Expected 1..1,000,000 input pairs')
  const policies = {
    floor: [x+' ≤ result', (i,j,r)=>r>=i],
    product: ['result ≡ '+x+' * '+y, (i,j,r)=>r===i*j],
    sum: ['result ≡ '+x+' + '+y, (i,j,r)=>r===i+j],
    personal: ['result ≡ '+x, (i,j,r)=>r===i]
  }
  if (!Object.hasOwn(policies,config.policy)) throw Error('Unknown policy')
  const [claim,accept] = policies[config.policy]
  const bounds = (s,n)=>'(0 < '+s+') × ('+s+' ≤ '+n+')'
  const rt = `#[total]
pub fn ${name}(${x}: u32, ${y}: u32) -> u32
    requires { ${bounds(x,a)} × ${bounds(y,b)} }
    ensures { ${claim} }
{
    ${x} ${op} ${y}
}
`
  return {...model,a,b,claim,accept,rt,run:op==='*'?(i,j)=>i*j:(i,j)=>i+j}
}

function mutations({x,y,op}) {
  return [['0',()=>0],[x,i=>i],[y,(i,j)=>j],
    op==='*'?[x+' + '+y,(i,j)=>i+j]:[x+' * '+y,(i,j)=>i*j],
    ['max('+x+', '+y+')',Math.max],['u32::MAX',()=>4294967295]]
}

function audit(task, generate=mutations) {
  const {a,b,run,accept,claim} = task
  const variants = generate(task)
  const rows = variants.map(([code])=>({code}))
  let failure
  for(let i=1;i<=a;i++) for(let j=1;j<=b;j++) {
    const expected=run(i,j)
    if(!failure && !accept(i,j,expected)) failure={inputs:[i,j],result:expected}
    variants.forEach(([,fn],k)=>{
      const row=rows[k]
      const result=fn(i,j)
      if(result!==expected && !row.difference) row.difference={inputs:[i,j],original:expected,result}
      if(!row.rejected && !accept(i,j,result)) row.rejected={inputs:[i,j],result}
    })
  }
  if(failure) return {claim,cases:a*b,failure,rows:[]}
  for(const row of rows) row.status=row.rejected?'killed':row.difference?'survived':'equivalent'
  return {claim,cases:a*b,rows}
}

// Restricted Rust AST parser for the adapted source function (if/comparison subset).
function tokenizeRust(src) {
  const tokens=[]
  const ident=/^[A-Za-z_][A-Za-z0-9_]*/
  let i=0
  while(i<src.length){
    const c=src[i]
    if(/\s/.test(c)){i++;continue}
    if(src.startsWith('//',i)){const n=src.indexOf('\n',i); i=n<0?src.length:n+1; continue}
    if(src.startsWith('/*',i)){
      const n=src.indexOf('*/',i+2)
      if(n<0) throw Error('Unterminated block comment')
      i=n+2; continue
    }
    if(c==='"'||c==="'"){
      let j=i+1
      while(j<src.length && src[j]!==c){ if(src[j]==='\\') j++; j++ }
      if(j>=src.length) throw Error('Unterminated literal')
      tokens.push({type:'literal',value:src.slice(i,j+1)}); i=j+1; continue
    }
    const word=ident.exec(src.slice(i))
    if(word){tokens.push({type:'ident',value:word[0]}); i+=word[0].length; continue}
    if(/[0-9]/.test(c)){
      let j=i+1
      while(j<src.length && /[0-9_]/.test(src[j])) j++
      tokens.push({type:'number',value:Number(src.slice(i,j).replace(/_/g,''))}); i=j; continue
    }
    const two=src.slice(i,i+2)
    if(['<=','>=','==','!=','&&','||','->','::'].includes(two)){tokens.push({type:'punct',value:two}); i+=2; continue}
    if('(){}<>,;:+-*/%[]&!|.#=@$?^~'.includes(c)){tokens.push({type:'punct',value:c}); i++; continue}
    throw Error('Unsupported character in Rust source: '+JSON.stringify(c))
  }
  return tokens
}

function parseFunction(src, {symbol}) {
  const tokens=tokenizeRust(src)
  let p=0
  const peek=v=>tokens[p] && (v===undefined || tokens[p].value===v)
  const next=()=>tokens[p++]
  const expect=v=>{
    const t=tokens[p]
    if(!t || t.value!==v) throw Error(`Expected '${v}' but found ${t?JSON.stringify(t.value):'end of file'}`)
    p++; return t
  }
  const expectIdent=()=>{
    const t=tokens[p]
    if(!t || t.type!=='ident') throw Error('Expected identifier')
    p++; return t.value
  }
  const parseType=()=>{
    let type=expectIdent()
    while(peek('::')){p++; type+='::'+expectIdent()}
    if(peek('<')){
      let depth=0
      do{const t=next(); if(!t) throw Error('Unterminated generic type'); if(t.value==='<')depth++; if(t.value==='>')depth--}while(depth>0)
      type+='<...>'
    }
    return type
  }
  let found=false
  while(p+2<tokens.length){
    if(peek('pub') && tokens[p+1].value==='fn' && tokens[p+2].value===symbol){p+=3; found=true; break}
    p++
  }
  if(!found) throw Error('Function not found: '+symbol)
  const generics=[]
  if(peek('<')){
    p++
    while(!peek('>') && p<tokens.length){
      generics.push(expectIdent())
      if(peek(':')){
        p++
        let depth=0
        while(p<tokens.length){
          if(depth===0 && (peek(',')||peek('>'))) break
          if(peek('<')) depth++
          if(peek('>')) depth--
          p++
        }
      }
      if(peek(',')) p++
    }
    expect('>')
  }
  expect('(')
  const params=[]
  while(!peek(')')){
    const name=expectIdent()
    expect(':')
    params.push({name,type:parseType()})
    if(peek(',')) p++
  }
  expect(')')
  expect('->')
  const returnType=parseType()
  expect('{')
  const parts=[]
  const parseAtom=()=>{
    const t=next()
    if(!t) throw Error('Unexpected end of function body')
    if(t.type==='number' && Number.isInteger(t.value)) return {type:'number',value:t.value}
    if(t.type==='ident') return {type:'ident',name:t.value}
    throw Error('Unsupported expression: '+JSON.stringify(t.value))
  }
  const parseCondition=()=>{
    const left=parseAtom()
    const op=next()
    if(!op || !['<','<=','>','>=','==','!='].includes(op.value)) throw Error('Expected comparison operator')
    const right=parseAtom()
    return {left,op:op.value,right}
  }
  const parseValue=()=>{
    if(!peek('if')) return parseAtom()
    expect('if')
    const cond=parseCondition()
    expect('{'); const then=parseBlockValue(); expect('}')
    let otherwise=null
    if(peek('else')){
      p++
      if(peek('if')) otherwise=parseValue()
      else {expect('{'); otherwise=parseBlockValue(); expect('}')}
    }
    return {type:'if',cond,then,else:otherwise}
  }
  const skipDebugAssert=()=>{
    if(!peek('debug_assert')) return false
    p++; expect('!'); expect('(')
    let depth=1
    while(depth>0){
      const t=next()
      if(!t) throw Error('Unterminated debug_assert')
      if(t.value==='(') depth++
      else if(t.value===')') depth--
    }
    if(peek(';')) p++
    parts.push({type:'ignored',code:'debug_assert'})
    return true
  }
  const parseBlockValue=()=>{
    while(skipDebugAssert()){}
    const value=parseValue()
    if(peek(';')) p++
    if(!peek('}')) throw Error('Only a single expression is supported in a block')
    return value
  }
  while(!peek('}')){
    if(peek(';')){p++; continue}
    const before=parts.length
    skipDebugAssert()
    if(parts.length!==before) continue
    parts.push(parseValue())
    if(peek(';')) p++
    else if(!peek('}')) throw Error('Unsupported statement in function body')
  }
  expect('}')
  const exprs=parts.filter(part=>part.type!=='ignored')
  if(exprs.length!==1) throw Error('Expected a single return expression')
  return {kind:'fn-ast',name:symbol,generics,params,returnType,body:exprs[0],ignored:parts.filter(part=>part.type==='ignored')}
}

function validateExpr(expr, names) {
  if(expr.type==='ident'){
    if(!names.includes(expr.name)) throw Error('Unknown identifier: '+expr.name)
    return
  }
  if(expr.type==='number') return
  if(expr.type==='if'){
    validateExpr(expr.cond.left,names)
    validateExpr(expr.cond.right,names)
    validateExpr(expr.then,names)
    validateExpr(expr.else,names)
    return
  }
  throw Error('Unsupported expression node: '+expr.type)
}

function evalExpr(expr, env) {
  if(expr.type==='ident') return env[expr.name]
  if(expr.type==='number') return expr.value
  if(expr.type==='if'){
    const l=evalExpr(expr.cond.left,env), r=evalExpr(expr.cond.right,env)
    const ok=({ '<':l<r, '<=':l<=r, '>':l>r, '>=':l>=r, '==':l===r, '!=':l!==r })[expr.cond.op]
    return evalExpr(ok?expr.then:expr.else,env)
  }
  throw Error('Unsupported expression node: '+expr.type)
}

function renderExpr(expr, depth=0) {
  const pad='    '.repeat(depth)
  if(expr.type==='ident') return pad+expr.name
  if(expr.type==='number') return pad+String(expr.value)
  if(expr.type==='if'){
    const c=expr.cond
    let out=`${pad}if ${renderExpr(c.left).trim()} ${c.op} ${renderExpr(c.right).trim()} {\n${renderExpr(expr.then,depth+1)}\n${pad}}`
    if(expr.else?.type==='if') out+=' else '+renderExpr(expr.else,depth).trimStart()
    else if(expr.else) out+=` else {\n${renderExpr(expr.else,depth+1)}\n${pad}}`
    return out
  }
  throw Error('Unsupported expression node: '+expr.type)
}

function compileFunction(ast, config) {
  const contract=config.contract
  if(!contract || !contract.contract) throw Error('Function AST requires config.contract')
  const inst=contract.scope?.instantiation || {}
  const resolveType=type=>type==='u32'?'u32':inst[type]
  if(ast.generics.some(g=>!Object.hasOwn(inst,g))) throw Error('Missing generic instantiation')
  const params=ast.params.map(param=>({...param,type:resolveType(param.type)}))
  if(params.length===0 || params.some(param=>param.type!=='u32')) throw Error('Only u32 parameters are supported')
  if(resolveType(ast.returnType)!=='u32') throw Error('Only u32 return is supported')
  const names=params.map(param=>param.name)
  validateExpr(ast.body,names)
  const requires=contract.contract.requires
  const ensures=contract.contract.ensures
  const header=`#[total]\npub fn ${ast.name}(${params.map(param=>`${param.name}: ${param.type}`).join(', ')}) -> u32\n`
  const clauses=(requires?`    requires { ${requires} }\n`:'')+(ensures?`    ensures { ${ensures} }\n`:'')
  const rt=`${header}${clauses}{\n${renderExpr(ast.body,1)}\n}\n`
  const run=(...args)=>{
    const env={}
    names.forEach((name,i)=>env[name]=args[i])
    return evalExpr(ast.body,env)
  }
  return {...ast,rt,claim:ensures||'none',run,accept:config.accept,limits:config.limits,policy:config.policy}
}

const clampVariants=[
  {id:'zero',code:'0',body:{type:'number',value:0},js:()=>0},
  {id:'low',code:'low',body:{type:'ident',name:'low'},js:low=>low},
  {id:'value',code:'value',body:{type:'ident',name:'value'},js:(low,value)=>value},
  {id:'high',code:'high',body:{type:'ident',name:'high'},js:(low,value,high)=>high},
  {id:'min-value-high',code:'min(value, high)',body:{type:'if',cond:{left:{type:'ident',name:'value'},op:'<',right:{type:'ident',name:'high'}},then:{type:'ident',name:'value'},else:{type:'ident',name:'high'}},js:(low,value,high)=>Math.min(value,high)},
  {id:'max-value-low',code:'max(value, low)',body:{type:'if',cond:{left:{type:'ident',name:'value'},op:'>',right:{type:'ident',name:'low'}},then:{type:'ident',name:'value'},else:{type:'ident',name:'low'}},js:(low,value,high)=>Math.max(value,low)}
]
const clampMutations=clampVariants.map(variant=>[variant.code,variant.js])

function auditClamp(task) {
  const [lowMax,valueMax,highMax]=task.limits
  const {run,accept,claim}=task
  const variants=clampMutations
  const rows=variants.map(([code])=>({code}))
  let failure, cases=0
  for(let low=0;low<=lowMax;low++) for(let high=low;high<=highMax;high++) for(let value=0;value<=valueMax;value++){
    cases++
    const expected=run(low,value,high)
    if(!failure && !accept(low,value,high,expected)) failure={inputs:[low,value,high],result:expected}
    variants.forEach(([,fn],k)=>{
      const row=rows[k], result=fn(low,value,high)
      if(result!==expected && !row.difference) row.difference={inputs:[low,value,high],original:expected,result}
      if(!row.rejected && !accept(low,value,high,result)) row.rejected={inputs:[low,value,high],result}
    })
  }
  if(failure) return {claim,cases,failure,rows:[]}
  for(const row of rows) row.status=row.rejected?'killed':row.difference?'survived':'equivalent'
  return {claim,cases,rows}
}

if (typeof module!=='undefined') module.exports={parse,compile,compileFunction,audit,mutations,parseFunction,auditClamp,clampMutations,clampVariants,renderExpr,tokenizeRust}
