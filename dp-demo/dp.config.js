const {parse,compile,audit}=require('./engine')
module.exports={
  source:'rust/agent-days/src/lib.rs',
  limits:[1000,1000],
  policies:['sum'],
  transforms:[parse,compile],
  checks:{proofslop:audit}
}
