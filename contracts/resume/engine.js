const fs=require('node:fs')
const path=require('node:path')

const local=path.join(__dirname,'tools','core.js')
module.exports=fs.existsSync(local)?require('./tools/core'):require('../../lib/core')
