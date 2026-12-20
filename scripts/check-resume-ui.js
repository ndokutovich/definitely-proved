#!/usr/bin/env node
// Checks resume.html in a real headless Chromium: desktop, mobile layout, print
// media + PDF, and interactive policy switching. Requires the `playwright` module
// (set NODE_PATH if it is installed outside this project).
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
let chromium
try { ({chromium}=require('playwright')) } catch (error) {
  console.error('playwright module not found; set NODE_PATH to a directory containing playwright')
  process.exit(2)
}

const root=path.resolve(__dirname,'..')
const htmlPath=path.join(root,'resume-demo','resume.html')
const outDir=path.join(root,'contracts','resume','out')
fs.mkdirSync(outDir,{recursive:true})
const url=pathToFileURL(htmlPath).href
const failures=[]

function check(condition,message){
  if(!condition) failures.push(message)
}

async function metrics(page) {
  return page.evaluate(()=>({
    viewport:[window.innerWidth,window.innerHeight],
    scrollWidth:document.documentElement.scrollWidth,
    clientWidth:document.documentElement.clientWidth,
    horizontalOverflow:document.documentElement.scrollWidth>window.innerWidth+1
  }))
}

async function main() {
  const browser=await chromium.launch({headless:true})
  const report={tool:'playwright chromium '+browser.version(),file:'resume-demo/resume.html',failures}
  try {
    const desktop=await browser.newContext({viewport:{width:1280,height:900}})
    const page=await desktop.newPage()
    const consoleErrors=[]
    page.on('console',message=>{if(message.type()==='error') consoleErrors.push(message.text())})
    page.on('pageerror',error=>consoleErrors.push(String(error)))
    await page.goto(url)
    await page.waitForLoadState('load')

    const content=await page.evaluate(()=>({
      title:document.title,
      source:document.getElementById('source-code').textContent,
      rattle:document.getElementById('rattle-code').textContent,
      output:document.getElementById('rattle-output').textContent,
      meta:document.getElementById('rattle-meta').textContent,
      downloadName:document.getElementById('source-download').download,
      downloadHref:document.getElementById('source-download').getAttribute('href')||'',
      rattleDownloadName:document.getElementById('rattle-download').download
    }))
    check(content.title.includes('five years of Rattle experience in two days'),'title headline')
    check(content.source.includes('days * agents'),'source is shown')
    check(/ensures \{ result ≡ days \* agents \}/.test(content.rattle),'contract is shown')
    check(content.output.includes('Agent-days: 1826'),'reproducible output is shown')
    check(/accepted/.test(content.output)&&/rejected \(proof_failure\)/.test(content.output),'verification status is shown')
    check(content.meta.includes('Rattle 3237c1496bb7'),'compiler revision is shown')
    check(content.downloadName==='resume.rs'&&content.downloadHref.startsWith('data:text/plain'),'source download link')
    check(content.rattleDownloadName==='experience.rt','rattle download link')

    const desktopMetrics=await metrics(page)
    check(!desktopMetrics.horizontalOverflow,'desktop horizontal overflow: '+JSON.stringify(desktopMetrics))
    await page.click('button[data-p="product"]')
    const verdictProduct=await page.textContent('#verdict')
    check(/Passed 5000 pairs/.test(verdictProduct)&&/0 of 6 mutants/.test(verdictProduct),'product verdict: '+verdictProduct)
    await page.click('button[data-p="personal"]')
    const verdictPersonal=await page.textContent('#verdict')
    check(/Failed at \(1, 2\) → 2/.test(verdictPersonal),'personal verdict: '+verdictPersonal)
    await page.click('button[data-p="floor"]')
    await page.screenshot({path:path.join(outDir,'ui-desktop.png'),fullPage:true})
    report.desktop={...desktopMetrics,screenshot:'out/ui-desktop.png',verdict_product:verdictProduct,verdict_personal:verdictPersonal}

    const mobile=await browser.newContext({viewport:{width:375,height:812},isMobile:true,deviceScaleFactor:2})
    const mobilePage=await mobile.newPage()
    await mobilePage.goto(url)
    await mobilePage.waitForLoadState('load')
    const mobileMetrics=await metrics(mobilePage)
    const columns=await mobilePage.evaluate(()=>{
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
    })
    check(!mobileMetrics.horizontalOverflow,'mobile horizontal overflow: '+JSON.stringify(mobileMetrics))
    check(columns.stacked,'proof columns are not stacked on mobile: '+JSON.stringify(columns))
    check(columns.articleWidth<=375&&columns.headerWidth<=375,'mobile element wider than viewport: '+JSON.stringify(columns))
    await mobilePage.screenshot({path:path.join(outDir,'ui-mobile.png'),fullPage:true})
    report.mobile={...mobileMetrics,columns,screenshot:'out/ui-mobile.png'}

    await page.setViewportSize({width:794,height:1123})
    await page.emulateMedia({media:'print'})
    const printMetrics=await metrics(page)
    const printStyles=await page.evaluate(()=>{
      const display=selector=>{
        const node=document.querySelector(selector)
        return node?getComputedStyle(node).display:null
      }
      const article=document.querySelector('article').getBoundingClientRect()
      const hiddenSelectors=['header','aside','section']
      return {
        hidden:hiddenSelectors,
        computed:{header:display('header'),aside:display('aside'),section:display('section'),article:display('article'),articleBefore:getComputedStyle(document.querySelector('article'),'::before').display},
        articleVisible:article.width>0&&article.height>0,
        articleWidth:Math.round(article.width)
      }
    })
    check(printStyles.computed.header==='none'&&printStyles.computed.aside==='none'&&printStyles.computed.section==='none','print hides navigation')
    check(printStyles.articleVisible&&printStyles.computed.article!=='none','print shows certificate')
    check(!printMetrics.horizontalOverflow,'print horizontal overflow: '+JSON.stringify(printMetrics))
    check(printStyles.articleWidth<=794,'print article wider than A4 viewport: '+printStyles.articleWidth)
    await page.screenshot({path:path.join(outDir,'ui-print.png'),fullPage:true})
    const pdf=await page.pdf({format:'A4',printBackground:true})
    const pdfPath=path.join(outDir,'ui-print.pdf')
    fs.writeFileSync(pdfPath,pdf)
    const pdfHeaderOk=pdf.slice(0,5).toString()==='%PDF-'
    check(pdfHeaderOk,'pdf header')
    report.print={...printStyles,metrics:printMetrics,screenshot:'out/ui-print.png',pdf:'out/ui-print.pdf',pdf_bytes:pdf.length,pdf_header_ok:pdfHeaderOk}

    report.console_errors=consoleErrors
    check(consoleErrors.length===0,'console errors: '+consoleErrors.join('; '))
    report.ok=failures.length===0
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(outDir,'ui.json'),JSON.stringify(report,null,2)+'\n')
  console.log(report.ok?'UI_CHECK_PASS':'UI_CHECK_FAIL')
  if(!report.ok){ console.error(failures.join('\n')); process.exit(1) }
}

main().catch(error=>{console.error(error); process.exit(1)})
