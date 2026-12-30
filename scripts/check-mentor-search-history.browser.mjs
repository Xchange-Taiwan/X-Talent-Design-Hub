// Run against a Hub origin served over HTTP. No stored account or network writes required.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium} = createRequire(import.meta.url)(process.env.HUB_PLAYWRIGHT_MODULE || 'playwright')
const origin = process.argv[2] || 'https://x-talent-design-hub-preview.x-talent.workers.dev'
const browser = await chromium.launch(process.env.HUB_BROWSER_CHANNEL ? {channel:process.env.HUB_BROWSER_CHANNEL} : {})
try {
  for (const [device,width] of [['mobile',398],['desktop',1564]]) {
    const page = await browser.newPage({viewport:{width,height:900},hasTouch:device==='mobile'})
    const pool = page.frameLocator('iframe#product')
    async function expectResults(count, query, industries) {
      await pool.locator('#results [role=status]').filter({hasText:'找到 '+count+' 位導師'}).waitFor()
      assert.equal(await pool.locator('.p2-mentor-card').count(),count)
      assert.equal(await pool.locator('.p2-search input').first().inputValue(),query)
      const url = await pool.locator('.p2-search').evaluate(() => location.href)
      assert.deepEqual(new URL(url).searchParams.getAll('industry'),industries)
    }
    for (const scenario of ['empty','mentor-search-empty','default']) {
      const filtered = scenario === 'default'
      const industries = filtered ? ['設計及創意相關業','軟體及網路相關業'] : []
      const url = new URL('/',origin)
      url.search = new URLSearchParams({view:'screens',screen:'mentor-search',scenario,mode:'play',device})
      if (filtered) url.searchParams.set('q','Python')
      for (const value of industries) url.searchParams.append('industry',value)
      const original = () => expectResults(filtered ? 1 : 0,filtered ? 'Python' : '天文學',industries)
      await page.goto(url.href,{waitUntil:'domcontentloaded'})
      await original()
      await pool.getByRole('button',{name:'清除全部',exact:true}).first().click()
      await expectResults(5,'',[])
      await page.goBack({waitUntil:'commit'})
      await original()
      await page.goForward({waitUntil:'commit'})
      await expectResults(5,'',[])
      console.log('PASS #839',device,scenario)
    }
    await page.close()
  }
} finally {
  await browser.close()
}
