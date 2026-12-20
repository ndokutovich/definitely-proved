const {parse,compile,audit}=require('./engine')
module.exports={
  source:'source/resume.rs',
  limits:[5,1000],
  policies:['product'],
  transforms:[parse,compile],
  checks:{proofslop:audit}
}
