#!/usr/bin/env node
// Checks resume.html in a real headless Chrome using the Chrome DevTools
// Protocol directly. No npm packages are required; needs Node 22+ (global
// WebSocket) and a local Chrome/Chromium/Edge binary (or CHROME_PATH).
const fs=require('node:fs')
const os=require('node:os')
const net=require('node:net')
const path=require('node:path')
const {spawn}=require('node:child_process')
const {pathToFileURL}=require('node:url')

const root=path.resolve(__dirname,'..')
const htmlPath=path.join(root,'resume-demo','resume.html')
const outDir=path.join(root,'contracts','resume','out')
fs.mkdirSync(outDir,{recursive:true})
const failures=[]
const check=(condition,message)=>{ if(!condition) failures.push(message) }

function chromeCandidates(){
  const candidates=[]
  if(process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH)
  if(process.platform==='win32'){
    candidates.push(
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      path.join(process.env.LOCALAPPDATA||'','Google','Chrome','Application','chrome.exe')
    )
  }else if(process.platform==='darwin'){
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    )
  }else{
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium'
    )
  }
  return candidates
}

function findChrome(){
  for(const candidate of chromeCandidates()){
    if(candidate&&fs.existsSync(candidate)) return candidate
  }
  for(const name of ['google-chrome','google-chrome-stable','chromium','chromium-browser','msedge']){
    const dirs=(process.env.PATH||'').split(path.delimiter)
    const found=dirs.map(dir=>path.join(dir,name)).find(file=>fs.existsSync(file))
    if(found) return found
  }
  throw Error('Chrome/Chromium not found; set CHROME_PATH')
}

function freePort(){
  return new Promise((resolve,reject)=>{
    const server=net.createServer()
    server.on('error',reject)
    server.listen(0,'127.0.0.1',()=>{
      const port=server.address().port
      server.close(()=>resolve(port))
    })
  })
}

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

class Cdp {
  constructor(url){
    this.ws=new WebSocket(url)
    this.nextId=1
    this.pending=new Map()
    this.listeners=new Set()
    this.ws.addEventListener('message',event=>{
      const message=JSON.parse(event.data)
      if(message.id){
        const entry=this.pending.get(message.id)
        if(!entry) return
        this.pending.delete(message.id)
        if(message.error) entry.reject(new Error(message.error.message))
        else entry.resolve(message.result||{})
      }else{
        for(const listener of [...this.listeners]) listener(message)
      }
    })
  }
  async open(){
    if(this.ws.readyState===WebSocket.OPEN) return
    await new Promise((resolve,reject)=>{
      this.ws.addEventListener('open',resolve,{once:true})
      this.ws.addEventListener('error',()=>reject(new Error('CDP WebSocket error')),{once:true})
    })
  }
  send(method,params={}){
    const id=this.nextId++
    return new Promise((resolve,reject)=>{
      this.pending.set(id,{resolve,reject})
      this.ws.send(JSON.stringify({id,method,params}))
    })
  }
  on(listener){ this.listeners.add(listener); return ()=>this.listeners.delete(listener) }
  waitFor(method,timeout=15000){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{ off(); reject(new Error('timeout waiting for '+method)) },timeout)
      const off=this.on(message=>{
        if(message.method===method){ clearTimeout(timer); off(); resolve(message.params) }
      })
    })
  }
  close(){ try{ this.ws.close() }catch{} }
}

async function evalJs(cdp,expression){
  const result=await cdp.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
  if(result.exceptionDetails) throw Error('page evaluate failed: '+JSON.stringify(result.exceptionDetails))
  return result.result.value
}

async function metrics(cdp){
  return evalJs(cdp,`({
    viewport:[window.innerWidth,window.innerHeight],
    scrollWidth:document.documentElement.scrollWidth,
    clientWidth:document.documentElement.clientWidth,
    horizontalOverflow:document.documentElement.scrollWidth>window.innerWidth+1
  })`)
}

async function navigate(cdp,url){
  const loaded=cdp.waitFor('Page.loadEventFired')
  await cdp.send('Page.navigate',{url})
  await loaded
}

async function capturePng(cdp,file){
  const layout=await cdp.send('Page.getLayoutMetrics')
  const size=layout.cssContentSize||layout.contentSize
  const width=Math.ceil(size.width), height=Math.ceil(size.height)
  const shot=await cdp.send('Page.captureScreenshot',{
    format:'png',captureBeyondViewport:true,
    clip:{x:0,y:0,width,height,scale:1}
  })
  fs.writeFileSync(file,Buffer.from(shot.data,'base64'))
}

async function launchChrome(chrome,headlessFlag){
  const port=await freePort()
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'dp-ui-'))
  const args=[
    headlessFlag,'--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',
    '--no-first-run','--no-default-browser-check',
    '--hide-scrollbars','--allow-file-access-from-files',
    `--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,
    '--window-size=1280,900','about:blank'
  ]
  if(process.platform==='linux') args.push('--no-sandbox')
  const child=spawn(chrome,args,{stdio:['ignore','ignore','pipe']})
  let stderr=''
  child.stderr.on('data',chunk=>{ if(stderr.length<8000) stderr+=chunk.toString() })
  try{
    let target
    for(let attempt=0;attempt<300;attempt++){
      if(child.exitCode!==null) break
      try{
        const response=await fetch(`http://127.0.0.1:${port}/json/list`)
        const targets=await response.json()
        target=targets.find(item=>item.type==='page'&&item.webSocketDebuggerUrl)
        if(target) break
      }catch{}
      await sleep(100)
    }
    if(!target){
      const tail=stderr.trim().split('\n').filter(Boolean).slice(-4).join(' | ')
      const state=child.exitCode!==null?` (exit ${child.exitCode})`:''
      throw Error('Chrome DevTools endpoint did not start'+state+(tail?': '+tail:''))
    }
    return {child,profile,target}
  }catch(error){
    try{ child.kill() }catch{}
    try{ fs.rmSync(profile,{recursive:true,force:true}) }catch{}
    throw error
  }
}

async function main(){
  if(typeof WebSocket==='undefined') throw Error('Node 22+ is required (global WebSocket missing)')
  const chrome=findChrome()
  let launched,lastLaunchError
  for(const headlessFlag of ['--headless=new','--headless']){
    try{ launched=await launchChrome(chrome,headlessFlag); break }
    catch(error){ lastLaunchError=error }
  }
  if(!launched) throw lastLaunchError
  const {child,profile,target}=launched
  let cdp
  try{
    cdp=new Cdp(target.webSocketDebuggerUrl)
    await cdp.open()
    const consoleErrors=[]
    cdp.on(message=>{
      if(message.method==='Runtime.exceptionThrown'){
        consoleErrors.push(message.params.exceptionDetails.text||'exception')
      }
      if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error'){
        consoleErrors.push(message.params.args.map(arg=>arg.value??arg.description).join(' '))
      }
    })
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')
    const url=pathToFileURL(htmlPath).href

    await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
    await navigate(cdp,url)
    const content=await evalJs(cdp,`({
      title:document.title,
      source:document.getElementById('source-code').textContent,
      rattle:document.getElementById('rattle-code').textContent,
      output:document.getElementById('rattle-output').textContent,
      meta:document.getElementById('rattle-meta').textContent,
      downloadName:document.getElementById('source-download').download,
      downloadHref:document.getElementById('source-download').getAttribute('href')||'',
      rattleDownloadName:document.getElementById('rattle-download').download
    })`)
    check(content.title.includes('five years of Rattle experience in two days'),'title headline')
    check(content.source.includes('days * agents'),'source is shown')
    check(/ensures \{ result ≡ days \* agents \}/.test(content.rattle),'contract is shown')
    check(content.output.includes('Agent-days: 1826'),'reproducible output is shown')
    check(/accepted/.test(content.output)&&/rejected \(proof_failure\)/.test(content.output),'verification status is shown')
    check(content.meta.includes('Rattle 3237c1496bb7'),'compiler revision is shown')
    check(content.downloadName==='resume.rs'&&content.downloadHref.startsWith('data:text/plain'),'source download link')
    check(content.rattleDownloadName==='experience.rt','rattle download link')
    const desktopMetrics=await metrics(cdp)
    check(!desktopMetrics.horizontalOverflow,'desktop horizontal overflow: '+JSON.stringify(desktopMetrics))
    await evalJs(cdp,`document.querySelector('button[data-p="product"]').click()`)
    const verdictProduct=await evalJs(cdp,`document.getElementById('verdict').textContent`)
    check(/Passed 5000 pairs/.test(verdictProduct)&&/0 of 6 mutants/.test(verdictProduct),'product verdict: '+verdictProduct)
    await evalJs(cdp,`document.querySelector('button[data-p="personal"]').click()`)
    const verdictPersonal=await evalJs(cdp,`document.getElementById('verdict').textContent`)
    check(/Failed at \(1, 2\) → 2/.test(verdictPersonal),'personal verdict: '+verdictPersonal)
    await evalJs(cdp,`document.querySelector('button[data-p="floor"]').click()`)
    await capturePng(cdp,path.join(outDir,'ui-desktop.png'))
    const report={tool:'chrome devtools protocol',file:'resume-demo/resume.html',failures}
    report.desktop={...desktopMetrics,screenshot:'out/ui-desktop.png',verdict_product:verdictProduct,verdict_personal:verdictPersonal}

    await cdp.send('Emulation.setDeviceMetricsOverride',{width:375,height:812,deviceScaleFactor:2,mobile:true})
    await navigate(cdp,url)
    const mobileMetrics=await metrics(cdp)
    const columns=await evalJs(cdp,`(()=>{
      const boxes=[...document.querySelectorAll('.proof-grid > div')].map(node=>node.getBoundingClientRect())
      const article=document.querySelector('article').getBoundingClientRect()
      const header=document.querySelector('header').getBoundingClientRect()
      return {
        count:boxes.length,
        stacked:boxes.length===2&&boxes[1].top>=boxes[0].bottom-1,
        articleWidth:Math.round(article.width),
        headerWidth:Math.round(header.width),
        proofGridColumns:getComputedStyle(document.querySelector('.proof-grid')).gridTemplateColumns
      }
    })()`)
    check(!mobileMetrics.horizontalOverflow,'mobile horizontal overflow: '+JSON.stringify(mobileMetrics))
    check(columns.stacked,'proof columns are not stacked on mobile: '+JSON.stringify(columns))
    check(columns.articleWidth<=375&&columns.headerWidth<=375,'mobile element wider than viewport: '+JSON.stringify(columns))
    await capturePng(cdp,path.join(outDir,'ui-mobile.png'))
    report.mobile={...mobileMetrics,columns,screenshot:'out/ui-mobile.png'}

    await cdp.send('Emulation.setDeviceMetricsOverride',{width:794,height:1123,deviceScaleFactor:1,mobile:false})
    await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
    await navigate(cdp,url)
    const printMetrics=await metrics(cdp)
    const printStyles=await evalJs(cdp,`(()=>{
      const display=selector=>{const node=document.querySelector(selector); return node?getComputedStyle(node).display:null}
      const article=document.querySelector('article').getBoundingClientRect()
      return {
        hidden:['header','aside','section'],
        computed:{header:display('header'),aside:display('aside'),section:display('section'),article:display('article'),articleBefore:getComputedStyle(document.querySelector('article'),'::before').display},
        articleVisible:article.width>0&&article.height>0,
        articleWidth:Math.round(article.width)
      }
    })()`)
    check(printStyles.computed.header==='none'&&printStyles.computed.aside==='none'&&printStyles.computed.section==='none','print hides navigation')
    check(printStyles.articleVisible&&printStyles.computed.article!=='none','print shows certificate')
    check(!printMetrics.horizontalOverflow,'print horizontal overflow: '+JSON.stringify(printMetrics))
    check(printStyles.articleWidth<=794,'print article wider than A4 viewport: '+printStyles.articleWidth)
    await capturePng(cdp,path.join(outDir,'ui-print.png'))
    const pdf=await cdp.send('Page.printToPDF',{format:'A4',printBackground:true})
    const pdfBytes=Buffer.from(pdf.data,'base64')
    fs.writeFileSync(path.join(outDir,'ui-print.pdf'),pdfBytes)
    const pdfHeaderOk=pdfBytes.subarray(0,5).toString()==='%PDF-'
    check(pdfHeaderOk,'pdf header')
    report.print={...printStyles,metrics:printMetrics,screenshot:'out/ui-print.png',pdf:'out/ui-print.pdf',pdf_bytes:pdfBytes.length,pdf_header_ok:pdfHeaderOk}
    report.console_errors=consoleErrors
    check(consoleErrors.length===0,'console errors: '+consoleErrors.join('; '))
    report.ok=failures.length===0
    fs.writeFileSync(path.join(outDir,'ui.json'),JSON.stringify(report,null,2)+'\n')
    console.log(report.ok?'UI_CHECK_PASS':'UI_CHECK_FAIL')
    if(!report.ok){ console.error(failures.join('\n')); process.exitCode=1 }
  } finally {
    try{ cdp&&cdp.close() }catch{}
    child.kill()
    await sleep(100)
    try{ fs.rmSync(profile,{recursive:true,force:true}) }catch{}
  }
}

main().catch(error=>{console.error(error.message||error);process.exit(1)})
