// Check the real play-mode links, including the search page's capture listener.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)(process.env.HUB_PLAYWRIGHT_MODULE || 'playwright')
const origin = process.argv[2] || 'http://127.0.0.1:48923'
const browser = await chromium.launch(process.env.HUB_BROWSER_CHANNEL ? {channel:process.env.HUB_BROWSER_CHANNEL} : {})
try {
  for (const [device,width,height] of [['mobile',398,950],['desktop',1724,1050]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:device==='mobile'})
    const frame = page.frameLocator('iframe#product')
    const url = new URL('/',origin)
    url.search = new URLSearchParams({view:'screens',screen:'mentor-search',ticket:'839',scenario:'default',
      device,mode:'play',memberRole:'mentee',q:'Python'})
    const industries = ['設計及創意相關業','軟體及網路相關業']
    for (const item of industries) url.searchParams.append('industry',item)
    const checkSearch = async () => {
      const search = frame.locator('.p2-search:visible input:visible').first()
      await search.waitFor()
      await frame.locator('header[data-role="mentee"]:visible').first().waitFor()
      assert.equal(await search.inputValue(),'Python')
      assert.deepEqual(new URL(await search.evaluate(() => location.href)).searchParams.getAll('industry'), industries)
      assert.equal(await frame.locator('.p2-mentor-card').count(),1)
    }
    await page.goto(url.href,{waitUntil:'domcontentloaded'})
    await checkSearch()
    const entry = device==='mobile' ? '.fr-chat-fab:visible, .xt985-fab:visible, .chat-fab:visible' : '.fr-message-entry:visible'
    await frame.locator('[data-mail-entry]').first().waitFor({state:'attached'})
    await frame.locator(entry).first().click()
    await frame.locator('.conversation-list:visible').first().waitFor()
    const inbox = new URL(await page.locator('#product').getAttribute('src'),origin)
    assert.equal(inbox.searchParams.get('fromInbox'),'1')
    await frame.locator('.list-back:visible').first().click()
    await checkSearch()
    console.log('PASS #839 inbox return',device,'mentee, query and both industries restored')
    await page.close()
  }
} finally { await browser.close() }
