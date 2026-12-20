const {parse,compile,audit} = require('../lib/core')
module.exports = {
  source:'examples/resume.rs',
  limits:[5,1000],
  policies:['floor','product','personal'],
  transforms:[parse,compile],
  checks:{proofslop: audit}
}
