const contract=require('./contract.json')

const UPSTREAM_FRAGMENTS=[
  'while bit != T::zero()',
  'if n >= (result + bit)',
  'n = n - (result + bit);',
  'result = result.unsigned_shr(1) + bit;',
  'result = result.unsigned_shr(1);',
  'bit = bit.unsigned_shr(2);'
]

const DOMAIN=Array.from({length:257},(_,n)=>n).concat([
  511,512,999,1000,1023,1024,4095,4096,10000,65535,65536,65535*65535,
  65536*65536-1,1073741824,2147483647,4294901760,4294967295
])

function adapt(source){
  const missing=UPSTREAM_FRAGMENTS.filter(fragment=>!source.includes(fragment))
  if(missing.length) throw Error('Unsupported integer-sqrt source shape; missing: '+missing.join(' | '))
  const claim=contract.contract.ensures
  const rt=`#[total]
pub fn integer_sqrt(value: u32) -> u32
    ensures { ${claim} }
{
    let mut rest: u32 = value;
    let mut q: u32 = 0;
    let mut bit: u32 = 1073741824;
    while bit > 1 {
        if rest >= bit * (2 * q + 1) {
            rest -= bit * (2 * q + 1);
            q = 2 * q + 2;
        } else {
            q = 2 * q;
        }
        bit = bit / 4;
    }
    if rest >= 2 * q + 1 { q + 1 } else { q }
}
`
  return {rt,claim,run:runIsqrt,accept:(value,result)=>result*result<=value&&value<(result+1)*(result+1)}
}

function runVariant(value,mode){
  let rest=value,q=0,bit=1073741824
  if(mode==='zero') return 0
  if(mode==='value') return value
  while(bit>1){
    const threshold=bit*(2*q+1)
    const taken=mode==='gt-condition'?rest>threshold:rest>=threshold
    if(taken){ rest-=threshold; q=mode==='bad-q-step'?2*q+1:2*q+2 } else { q=2*q }
    bit=mode==='bit-halving'?Math.floor(bit/2):Math.floor(bit/4)
  }
  if(mode==='swap-final') return rest>=2*q+1?q:q+1
  if(mode==='off-by-one-high') return q+2
  if(mode==='off-by-one-low') return q>0?q-1:0
  return rest>=2*q+1?q+1:q
}

function runIsqrt(value){ return runVariant(value,'base') }

const VARIANTS=[
  ['zero','zero'],
  ['value','value'],
  ['off-by-one-low','off-by-one-low'],
  ['off-by-one-high','off-by-one-high'],
  ['gt-condition','gt-condition'],
  ['bad-q-step','bad-q-step'],
  ['bit-halving','bit-halving'],
  ['swap-final','swap-final']
]

function audit(task){
  const rows=VARIANTS.map(([code])=>({code}))
  let failure
  for(const value of DOMAIN){
    const expected=task.run(value)
    if(!failure&&!task.accept(value,expected)) failure={inputs:[value],result:expected}
    VARIANTS.forEach(([,mode],index)=>{
      const row=rows[index]
      const result=runVariant(value,mode)
      if(result!==expected&&!row.difference) row.difference={inputs:[value],original:expected,result}
      if(!row.rejected&&!task.accept(value,result)) row.rejected={inputs:[value],result}
    })
  }
  if(failure) return {claim:task.claim,cases:DOMAIN.length,failure,rows:[]}
  for(const row of rows) row.status=row.rejected?'killed':row.difference?'survived':'equivalent'
  return {claim:task.claim,cases:DOMAIN.length,rows}
}

module.exports={
  source:contract.source,
  contract,
  limits:[0,4294967295],
  policies:['integer-sqrt'],
  transforms:[adapt],
  checks:{proofslop:audit}
}
