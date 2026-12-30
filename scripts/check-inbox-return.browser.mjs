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

    // This profile has its own portrait, so a fallback to the directory's demo
    // user is observable even when the account role has not changed.
    const owner = await browser.newPage({viewport:{width,height},hasTouch:device==='mobile'})
    const app = owner.frameLocator('iframe#product')
    const trigger = app.locator('header .identity-trigger[data-role="mentee"]:visible').first()
    const menu = app.locator('.identity-menu:visible').first()
    const portrait = () => trigger.locator('img').first().evaluate(async image=>{
      await image.decode()
      // Reload can change an inline data URL into a path to the same WebP.
      const response=await fetch(image.currentSrc)
      if(!response.ok) throw new Error('Could not load the selected portrait')
      const hash=await crypto.subtle.digest('SHA-256',await response.arrayBuffer())
      return Array.from(new Uint8Array(hash)).join(',')
    })
    const start = new URL('/',origin)
    start.search = new URLSearchParams({view:'screens',screen:'mentee-profile',ticket:'828',
      scenario:'default',device,mode:'play',memberRole:'mentee'})
    await owner.goto(start.href,{waitUntil:'domcontentloaded'})
    const selected = await portrait()
    assert.ok(selected)
    const sameOwner = async step => assert.ok(await portrait()===selected,step+' changed the account portrait')
    await trigger.click()
    await menu.getByText('尋找導師',{exact:true}).first().click()
    const directory = app.locator('.p2-search:visible input:visible').first()
    await directory.waitFor()
    await sameOwner('Search')
    await owner.reload({waitUntil:'domcontentloaded'})
    await directory.waitFor()
    await sameOwner('Search reload')
    await app.locator(entry).first().click()
    await app.locator('.conversation-list:visible').first().waitFor()
    await sameOwner('Inbox')
    await owner.reload({waitUntil:'domcontentloaded'})
    await app.locator('.conversation-list:visible').first().waitFor()
    await sameOwner('Inbox reload')
    await app.locator('.list-back:visible').first().click()
    await directory.waitFor()
    await sameOwner('Inbox return')
    await trigger.click()
    await menu.getByText('我的個人頁',{exact:true}).first().click()
    await directory.waitFor({state:'hidden'})
    await sameOwner('Profile')
    await owner.waitForURL(u=>u.searchParams.get('screen')==='mentee-profile')
    await owner.reload({waitUntil:'domcontentloaded'})
    await sameOwner('Profile reload')
    await owner.close()
    console.log('PASS #828 / #890 owner portrait', device, 'search, inbox, return and reload')
  }
} finally { await browser.close() }
