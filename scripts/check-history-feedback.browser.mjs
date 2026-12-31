// Test the isolated Hub examples in a clean browser context for each viewport.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium} = createRequire(import.meta.url)(process.env.HUB_PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'https://x-talent-design-hub-preview.x-talent.workers.dev'
const browser = await chromium.launch(process.env.HUB_BROWSER_CHANNEL ? {channel:process.env.HUB_BROWSER_CHANNEL} : {})
try {
  for (const [device,width] of [['mobile',398],['desktop',1564]]) {
    const page = await browser.newPage({viewport:{width,height:1000},hasTouch:device==='mobile'})
    const visit = async (scenario,ticket='731') => {
      const url = new URL('/',base)
      url.search = new URLSearchParams({view:'screens',screen:'history',ticket,scenario,device,mode:'play'})
      await page.goto(url.href,{waitUntil:'domcontentloaded'})
    }
    const frame = page.frameLocator('#product')
    const dialog = frame.getByRole('dialog').first()
    const input = dialog.locator('textarea')
    const card = frame.locator('.booking-history').first()
    const hidden = frame.locator('#rv731-private-detail')
    const badge = frame.locator('.rv731-badge')
    async function checkEditor(score) {
      await input.waitFor()
      assert((await dialog.innerText()).replace(/\s+/g,' ').includes('評分 '+score+' / 10'))
      assert((await input.inputValue()).length>0)
    }
    await visit('rating')
    await checkEditor(8)
    assert.equal(new URL(page.url()).searchParams.get('scenario'),'edit-feedback')
    const original = await input.inputValue()
    await input.fill('取消後不覆蓋原評語')
    await dialog.getByRole('button',{name:'取消',exact:true}).click()
    await card.locator('.booking-edit-review').click()
    await checkEditor(8)
    assert.equal(await input.inputValue(),original)
    await visit('unlisted-feedback')
    await hidden.waitFor()
    await hidden.locator('.booking-edit-review').click()
    await checkEditor(7)
    await dialog.locator('[aria-label="9 分"]').click()
    const comment = '這筆回饋儲存後維持未公開。'
    await input.fill(comment)
    await dialog.getByRole('button',{name:'儲存',exact:true}).click()
    await hidden.getByText(comment,{exact:true}).waitFor()
    await page.reload({waitUntil:'domcontentloaded'})
    await hidden.getByText(comment,{exact:true}).waitFor()
    assert.equal(await hidden.locator('.booking-review-score strong').innerText(),'9')
    assert.equal(await badge.innerText(),'評價未公開')
    assert.equal(await card.locator('.booking-actions .text-action').isVisible(),false)
    await page.locator('#scenario').selectOption('edit-feedback')
    await checkEditor(8)
    assert.equal(await input.inputValue(),original)
    assert.equal(await badge.count(),0)
    await visit('rating','730')
    await input.waitFor()
    assert.equal(await input.inputValue(),'')
    console.log('PASS #730 and #731',device)
    await page.close()
  }
} finally {
  await browser.close()
}
