function parse(src) {
  const match = /^pub\s+fn\s+(\w+)\s*\(\s*(\w+)\s*:\s*u32\s*,\s*(\w+)\s*:\s*u32\s*\)\s*->\s*u32\s*\{\s*(\w+)\s*([+*])\s*(\w+)\s*\}$/.exec(src.trim())
  if (!match) throw Error('Expected one public binary u32 function with + or *')
  const [,name,x,y,left,op,right] = match
  if (x===y || left!==x || right!==y || [name,x,y].some(s=>!/^[_a-z]\w*$/.test(s) || s==='result')) throw Error('Unsupported identifiers or operand order')
  return {name,x,y,op}
}

function compile(model, config) {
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

if (typeof module!=='undefined') module.exports={parse,compile,audit,mutations}
