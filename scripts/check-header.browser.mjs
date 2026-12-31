// Run with Node and Playwright against a served Hub. All interactions use fresh browser sessions.
// node scripts/check-header.browser.mjs http://localhost:48923
// HUB_HEADER_ONLY='history|mentor-search' limits the run. HUB_HEADER_OUTPUT saves screenshots and geometry.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const { chromium } = createRequire(import.meta.url)(process.env.HUB_PLAYWRIGHT_MODULE || 'playwright')
const origin = process.argv[2] || 'https://x-talent-design-hub-preview.x-talent.workers.dev'
const output = process.env.HUB_HEADER_OUTPUT
const only = new RegExp(process.env.HUB_HEADER_ONLY || '.')
const widths = (process.env.HUB_HEADER_WIDTHS || '1440,768,390').split(',').map(Number)
const entries = [
  // Different routes load different builds of the same component.
  ['history', 'unlisted-feedback', 'mentee', '731', 'switch'],
  ['history', 'default', 'mentee', '731', 'chat'],
  ['mentor-search', 'default', 'mentee', '839', 'switch'],
  ['role-switch', 'role-shared', 'mentee', '890', 'switch'],
  ['home', 'mentee-cta', 'mentee', 'all', 'switch'],
  ['home', 'default', 'guest'],
  ['chat', 'list', 'mentee', 'all', 'switch'],
  ['mentor-bookings', 'bookings-history', 'mentor', 'all', 'switch'],
  ['mentor-reservations', 'history', 'mentor', '847'],
  ['mentor-plans', 'plans-filled', 'mentor'],
  ['mentee-profile', 'default', 'mentee', 'all', 'switch'],
  ['privacy', 'member-mentee', 'mentee'],
  ['terms', 'member-mentor', 'mentor'],
  ['history', 'rating', 'mentee', '730'],
  ['login-feedback', 'default', 'mentee', '740'],
  ['public-profile', 'default', 'mentee'],
  ['mentor-form', 'step-1', 'mentor'],
  ['mentee-growth', 'growth', 'mentee'],
  ['mentor-search', 'guest', 'guest', '839']
]
function geometry(header) {
  function box(node) {
    if (!node) return null
    const r = node.getBoundingClientRect(), css = getComputedStyle(node)
    if (!r.width || !r.height || css.visibility === 'hidden') return null
    return { x:r.x, y:r.y, w:r.width, h:r.height, text:node.innerText?.trim(), label:node.getAttribute('aria-label'),
      font:css.fontFamily, size:css.fontSize, weight:css.fontWeight, color:css.color, background:css.backgroundColor, transform:css.transform }
  }
  const get = selector => box(header.querySelector(selector))
  const list = selector => [...header.querySelectorAll(selector)].map(box).filter(Boolean)
  return {
    version:header.dataset.headerVersion, width:innerWidth, header:box(header), logo:get('.xt-logo'),
    nav:list(':scope > nav > :is(a,button)'), guests:list('.xt-guest-action'), hamburger:get('[aria-label="開啟導覽"]'), trigger:get('.identity-trigger'),
    bell:get('[aria-label="通知"]'), chat:get('.fr-message-entry'), role:get('.identity-role-label'),
    avatar:get('.identity-portrait'), chevron:get('.identity-chevron'), icons:list('.fr-header-actions .fr-icon > svg'),
    otherUnread:get('.identity-portrait .identity-dot'), messageCount:get('.fr-message-entry .xt-inbox-count'),
    notices:get('.xt-bell-count'), sources:[...document.scripts].map(s=>s.src).filter(Boolean)
  }
}
function validate(g, width, role) {
  const near = (a,b,what) => assert(Math.abs(a-b) <= 1, what+' expected '+b+', got '+a)
  const center = (box,name) => near(box.y+box.h/2, g.header.y+35, name+' center')
  const gap = (a,b,n,name) => near(b.x-(a.x+a.w), n, name+' gap')
  const square = (box,n,name) => {
    assert(box,name+' is missing')
    near(box.w,n,name+' width')
    near(box.h,n,name+' height')
    center(box,name)
  }
  assert.equal(g.version,'xt-v2')
  near(g.width,width,'iframe width')
  near(g.header.x,0,'header left')
  near(g.header.w,width,'header width')
  near(g.header.h,70,'header height')
  near(g.logo.x,20,'logo left')
  if (width>=390) near(g.logo.w,151,'logo width')
  center(g.logo,'logo')
  assert.equal(g.nav.length,width>=1024?4:0,'navigation visibility')
  g.nav.forEach((item,i)=>{
    center(item,'nav '+i)
    near(item.h,24,'nav height')
    gap(i?g.nav[i-1]:g.logo,item,i?28:40,'nav '+i)
    assert.equal(item.size,'16px')
    assert.match(item.font,/Open Sans/)
  })
  if (role==='guest') {
    assert.deepEqual(g.guests.map(b=>b.text),['註冊','登入'])
    assert(!g.trigger&&!g.role&&!g.bell&&!g.chat,'guest header has account controls')
    for (const item of g.guests) center(item,'guest action')
    assert.equal(!!g.hamburger,width<1024,'guest hamburger visibility')
    gap(g.guests[0],g.guests[1],width<1024?8:12,'signup to login')
    if(g.hamburger) square(g.hamburger,40,'guest menu')
    const right=g.hamburger||g.guests[1]
    near(right.x+right.w,width-20,'guest inset')
    return
  }
  square(g.bell,30,'bell')
  square(g.avatar,30,'avatar')
  assert.equal(g.role?.text.toLowerCase(),role,'active role')
  center(g.role,'role')
  near(g.role.h,24,'role height')
  assert.equal(g.role.size,'10px')
  assert.equal(g.role.weight,'600')
  assert.equal(!!g.chat,width>=768,'chat visibility')
  assert.equal(!!g.chevron,width>=1024,'chevron visibility')
  assert.equal(g.icons.length,width>=768?2:1,'header icon count')
  g.icons.forEach(i=>square(i,20,'action icon'))
  if (g.chat) {
    square(g.chat,30,'chat')
    gap(g.bell,g.chat,12,'bell to chat')
    if(g.messageCount) {
      assert.match(g.chat.label||'',/未讀/,'unread count missing from the accessible name')
      assert.match(g.messageCount.font,/^system-ui/,'unread count must use the common numeric font')
      assert.equal(g.messageCount.size,'12px')
      assert.equal(g.messageCount.weight,'600')
    }
  }
  gap(g.chat||g.bell,g.role,12,'role')
  gap(g.role,g.avatar,8,'avatar')
  if(g.chevron) {
    square(g.chevron,20,'chevron')
    gap(g.avatar,g.chevron,8,'chevron')
  }
  const last=g.chevron||g.avatar
  near(last.x+last.w,width-20,'right inset')
  if(g.otherUnread)assert.match(g.trigger.label||'',/未讀/,'avatar unread dot needs a label')
}
// Test the portalled menu after the actual host CSS and role tokens are loaded.
async function checkSwitch(track,role) {
  const result=await track.evaluate(async el=>{
    const panel=el.closest('.identity-menu')
    const transitions=panel.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity)
    await Promise.allSettled(transitions.map(a=>a.finished))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const s=getComputedStyle(el)
    const box=el.getBoundingClientRect()
    const bounds=panel.getBoundingClientRect()
    const rows=[...panel.querySelectorAll('nav :is(a,button)')]
    const visible=box.top>=Math.max(bounds.top,0)-1 && box.bottom<=Math.min(innerHeight,bounds.bottom)+1
    const title=getComputedStyle(panel.querySelector('.identity-options h3'))
    return {visible,title:[title.color,title.fontSize,title.fontWeight,title.lineHeight],rowRadii:[...new Set(rows.map(row=>getComputedStyle(row).borderRadius))],
      background:s.backgroundColor,ink:s.color,border:s.borderWidth,
      current:getComputedStyle(panel.querySelector('.identity-current')).color,
      radius:s.borderRadius,menu:getComputedStyle(panel).borderRadius,
      width:Math.round(box.width),height:Math.round(box.height),
      version:s.getPropertyValue('--xt-switch-version').trim()}
  })
  assert.ok(result.visible,'Role switch must be visible without scrolling')
  assert.deepEqual(result.rowRadii,['4px'])
  assert.deepEqual(result.title,['rgb(71, 77, 87)','12px','500','18px'],'Role title must use the shared secondary text style')
  assert.equal(result.version,'1')
  assert.equal(result.background,role==='mentor'?'rgb(235, 230, 255)':'rgb(214, 245, 245)')
  assert.equal(result.ink,result.current)
  assert.deepEqual([result.border,result.radius,result.menu,result.width,result.height],['0px','24px','16px',154,44])
  return result
}
async function test(browser, [screen, scenario, role, ticket='all', action], width) {
  const name=[screen,scenario,width].join('-')
  const device=width<=390?'mobile':width===768?'tablet':'desktop'
  const url=new URL('/',origin)
  url.search=new URLSearchParams({view:'screens',screen,scenario,ticket,device,mode:'play'})
  if(role!=='guest')url.searchParams.set('memberRole',role)
  // Account for the Hub's collapsed navigation and outer padding, outside #product.
  const outerWidth=device==='mobile'?width+8:device==='tablet'?1280:width+(width<836?24:284)
  const page=await browser.newPage({viewport:{width:outerWidth,height:device==='mobile'?844:1020},
    locale:'zh-TW',hasTouch:device!=='desktop',isMobile:device==='mobile'})
  const frame=page.frameLocator('iframe#product')
  const bar=frame.locator('header.xt-topbar.identity-header:visible').first()
  const trigger=bar.locator('.identity-trigger')
  const record={name,url:url.href}
  page.setDefaultTimeout(18000)
  try {
    await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:35000})
    await bar.waitFor()
    await bar.evaluate(async (h,target)=>{
      // Hub animates the canvas width. Measure once its viewport has reached the selected device.
      const deadline=performance.now()+5000
      while(innerWidth!==target && performance.now()<deadline) await new Promise(resolve=>requestAnimationFrame(resolve))
      await Promise.race([h.ownerDocument.fonts.ready,new Promise(resolve=>setTimeout(resolve,2000))])
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    },width)
    record.frameVersion=await page.locator('script[data-frame-version]').getAttribute('data-frame-version')
    record.geometry=await bar.evaluate(geometry)
    validate(record.geometry,width,role)
    if(output)await bar.screenshot({path:join(output,name+'.png'),animations:'disabled'})
    // These two archived demonstrations start with a blocking dialog. Their controls
    // are intentionally inert. Check their header layout without sending or skipping feedback.
    if(role==='guest'||ticket==='730'||ticket==='740')return
    const menu=frame.locator('.identity-menu:visible').first()
    // The #890 role-shared fixture opens the account menu on entry.
    if(await trigger.getAttribute('aria-expanded')!=='true'&&!await menu.isVisible()) await trigger.click()
    const track=menu.locator('.identity-track')
    await track.waitFor()
    record.menu=await checkSwitch(track,role)
    assert.match(await track.innerText(),role==='mentor'?/切換為學員/:/切換為導師/)
    assert.equal(await track.locator('.identity-dot:visible').count(),0,'duplicate unread dot on role switch')
    if(record.geometry.otherUnread)assert.match(await track.getAttribute('aria-label')||'',/未讀/)
    if(width>=1024) {
      const rotated=await bar.locator('.identity-chevron').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a)
      assert(rotated<-.98,'chevron did not rotate')
    }
    if(action==='switch') {
      await track.click()
      const next=role==='mentor'?'mentee':'mentor'
      await bar.locator('.identity-trigger[data-role="'+next+'"]').waitFor()
      await bar.locator('.identity-role-label').filter({hasText:new RegExp(next,'i')}).waitFor()
      record.switchedTo=next
      if(screen==='chat'){
        await track.evaluate(async el=>{await Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished))})
        record.switchedMenu=await checkSwitch(track,next)
      }
      const switched=await bar.evaluate(geometry)
      assert.notEqual(switched.role.background,record.geometry.role.background,'role color did not change')
    }
    if(action==='chat') {
      if(width<768) await menu.locator('.xt-inbox-link, [aria-label^="站內聊聊"]').first().click()
      else {
        await page.keyboard.press('Escape')
        await menu.waitFor({state:'hidden'})
        await bar.locator('.fr-message-entry').click()
      }
      await page.waitForURL(u=>u.searchParams.get('screen')==='chat')
      record.chat=page.url()
    }
  } catch(e) {
    record.error=e.message
    if(output) await page.screenshot({path:join(output,name+'-failed.png'),timeout:4000}).catch(()=>{})
    throw e
  } finally {
    if(output) await writeFile(join(output,name+'.json'),JSON.stringify(record,null,2))
    await page.context().close()
  }
}
if(output) await mkdir(output,{recursive:true})
const jobs=entries.filter(([s,k])=>only.test(s+'-'+k)).flatMap(entry=>widths.map(w=>[entry,w]))
assert(jobs.length,'No matching header cases')
const browser=await chromium.launch(process.env.HUB_BROWSER_CHANNEL?{channel:process.env.HUB_BROWSER_CHANNEL}:{})
let failures=0
try {
  await Promise.all(Array.from({length:Number(process.env.HUB_HEADER_WORKERS||2)},async()=>{
    while(jobs.length) {
      const [entry,width]=jobs.shift(),name=[entry[0],entry[1],width].join(' ')
      try { await test(browser,entry,width);console.log('PASS',name) }
      catch(e){ failures++;console.error('FAIL',name,e.message.slice(0,320)) }
    }
  }))
}finally{await browser.close()}
assert.equal(failures,0,'Header test failures: '+failures)
