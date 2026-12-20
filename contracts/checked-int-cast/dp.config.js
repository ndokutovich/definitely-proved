const contract=require('./contract.json')

const UPSTREAM_FRAGMENTS=[
  'macro_rules! impl_unsigned_as_any',
  'if $from::MAX as f64 > $to::MAX as f64',
  'if self > $to::MAX as $from',
  'return Some(self as $to);'
]

const DOMAIN=Array.from({length:301},(_,n)=>n).concat([511,512,1000,65535,65536,4294967295])

function adapt(source){
  const missing=UPSTREAM_FRAGMENTS.filter(fragment=>!source.includes(fragment))
  if(missing.length) throw Error('Unsupported checked_int_cast source shape; missing: '+missing.join(' | '))
  const claim=contract.contract.ensures
  const rt=`#[total]
pub fn as_u8_checked(value: u32) -> Option<u8>
    ensures { ${claim} }
{
    if value > 255 {
        None
    } else {
        Some(value as u8)
    }
}
`
  return {rt,claim,run:v=>v<=255?v:null,accept:(value,result)=>value<=255?result===value:result===null}
}

function runVariant(value,mode){
  if(mode==='always-none') return null
  if(mode==='always-some') return value%256
  if(mode==='threshold-254') return value>254?null:value
  if(mode==='threshold-256') return value>256?null:value%256
  if(mode==='wrong-value') return value>255?null:0
  if(mode==='off-by-one-low') return value>255?null:(value+1)%256
  return value<=255?value:null
}

const VARIANTS=['always-none','always-some','threshold-254','threshold-256','wrong-value','off-by-one-low']

function audit(task){
  const rows=VARIANTS.map(code=>({code}))
  let failure
  for(const value of DOMAIN){
    const expected=task.run(value)
    if(!failure&&!task.accept(value,expected)) failure={inputs:[value],result:expected}
    VARIANTS.forEach((mode,index)=>{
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
  policies:['checked-int-cast'],
  transforms:[adapt],
  checks:{proofslop:audit}
}
