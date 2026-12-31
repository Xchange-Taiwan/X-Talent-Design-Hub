// #985 — switching accounts must not carry read receipts across roles or affect chat.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)(process.env.HUB_PLAYWRIGHT_MODULE || 'playwright')
const origin = process.argv[2] || 'https://x-talent-design-hub-preview.x-talent.workers.dev'
const browser = await chromium.launch(process.env.HUB_BROWSER_CHANNEL ? {channel:process.env.HUB_BROWSER_CHANNEL} : {})
try {
  for (const [device,width] of [['mobile',398],['desktop',1724]]) {
    const page = await browser.newPage({viewport:{width,height:970},hasTouch:device==='mobile'})
    page.setDefaultTimeout(14000)
    const url = new URL('/',origin)
    url.search = new URLSearchParams({view:'screens',screen:'role-switch',ticket:'985',mode:'play',
      scenario:'role-alerts-mentor',memberRole:'mentor',device})
    const frame = page.frameLocator('#product')
    const header = frame.locator('header.xt-topbar.identity-header:visible').first()
    const bell = header.locator('.xt-bell')
    const trigger = header.locator('.identity-trigger')
    const panel = frame.locator('.xt-bell-panel:visible')
    const all = panel.locator('.xt-bell-all')
    const chat = header.locator('.fr-message-entry .xt-inbox-count')
    const badge = bell.locator('.xt-bell-count')
    async function check(role,total,unread) {
      await header.locator('.identity-trigger[data-role="'+role+'"]').waitFor()
      await bell.waitFor()
      if (!await panel.isVisible()) await bell.click()
      await panel.waitFor()
      assert.equal(await panel.locator('.xt-bell-row').count(),total)
      assert.equal(await panel.locator('.xt-bell-row[data-unread=true]').count(),unread)
      assert.equal(await panel.locator('.identity-track').count(),0)
      assert.deepEqual(await badge.allTextContents(),unread?[String(unread)]:[])
      assert.equal(await all.isDisabled(),!unread)
    }
    async function switchRole() {
      await page.keyboard.press('Escape')
      await panel.waitFor({state:'hidden'})
      await trigger.click()
      await frame.locator('.identity-menu:visible .identity-track').click()
    }
    await page.goto(url.href,{waitUntil:'domcontentloaded'})
    await check('mentor',3,3)
    const before = await chat.allTextContents()
    await all.click()
    await check('mentor',3,0)
    assert.deepEqual(await chat.allTextContents(),before)
    await switchRole()
    await check('mentee',2,2)
    await switchRole()
    await check('mentor',3,0)
    assert.deepEqual(await chat.allTextContents(),before)
    console.log('PASS #985',device,'mentor 3 → 0, mentee 2, mentor 0, inbox unchanged')
    await page.close()
  }
} finally { await browser.close() }
