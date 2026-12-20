const core=require('./engine')
const contract=require('./contract.json')
const spec=(low,value,high)=>Math.max(low,Math.min(value,high))

module.exports={
  source:contract.source,
  contract,
  limits:[3,4,3],
  policies:['clamp'],
  transforms:[src=>core.parseFunction(src,{symbol:contract.symbol}),core.compile],
  checks:{proofslop:core.auditClamp},
  accept:(low,value,high,result)=>result===spec(low,value,high)
}
