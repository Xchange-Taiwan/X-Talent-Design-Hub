// Check the packaged site before upload. No browser or network required.
import {readFileSync, existsSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const base=fileURLToPath(new URL('../',import.meta.url))
const root=process.argv[2]?resolve(process.argv[2]):join(base,existsSync(join(base,'public/identity/product.js'))?'public':'dist')
const source=file=>readFileSync(join(root,file),'utf8')
const signature=text=>createHash('sha256').update(text).digest('hex')
const chrome='home986/chrome.js'
const compiled=source(chrome)
for (const file of ['mentee/explore/chrome.js','mentee/onboarding/account-header.js']) {
  assert.equal(signature(source(file)),signature(compiled),file+' was built from a different shared header')
}
const version=js=>js.match(/"data-header-version":"([^"]+)"/)?.[1]
const release=version(compiled)
assert.ok(release,'No shared header release marker')
for (const file of [chrome,'identity/product.js','identity/onboarding/native-mentor.js','pool/directory.js','mentor/app.js','shared/account-header.js']) {
  const js=source(file)
  assert.equal(version(js),release,file+' has an older header')
  for (const token of ['"data-mobile"','"identity-chevron"','identity-role-label','identity-portrait','fr-message-entry']) {
    assert.ok(js.includes(token),file+' missing '+token)
  }
}
function sharedRules(text,name) {
  // The identical stylesheet is inlined in the shell and distributed as CSS in product frames.
  const start=text.indexOf(':is(#xt742,#xtmentee,#site-header,body) header.xt-topbar.identity-header{')
  const dot=text.indexOf('header.xt-topbar.identity-header .identity-dot{',start)
  const end=dot<0?-1:text.indexOf('}',dot)+1
  assert.ok(start>=0 && end>start,'Missing shared header rules in '+name)
  const css=text.slice(start,end).replace(/\\u([\da-f]{4})/gi,(_,c)=>String.fromCharCode(parseInt(c,16))).replaceAll('\\n','\n').replaceAll('\\"','"').trim()
  assert.ok(css.includes('[data-mobile=true] .fr-message-entry')&&css.includes('.identity-chevron'),name+' missing responsive header rules')
  return signature(css)
}
const styles=sharedRules(compiled,chrome)
for (const file of ['identity/product.css','identity/onboarding/native-site.css','pool/directory.css','mentor/frame.css']) {
  assert.equal(sharedRules(source(file),file),styles,file+' diverges from '+chrome)
}
// A rendered bell is not sufficient. The Hub must also load and attach its notification handler.
const indexPage=source('index.html')
const router=source('hub.js')
for (const file of ['notification-center.js','notification-registry.js','hub.js']) {
  const url=file+'?v='+signature(source(file)).slice(0,12)
  assert.ok(indexPage.includes('src="'+url+'"'),'Missing or stale script '+file)
}
assert.ok(indexPage.indexOf('notification-center.js?')<indexPage.indexOf('src="hub.js?'),'Load the notification center before the router')
assert.match(router,/XTNotifications\.attach\(doc,options\)/)
assert.match(router,/mail\.attach\(doc\);attachNotifications\(doc\)/)
console.log('Verified shared header',release,'shell',signature(compiled).slice(0,12),'styles',styles.slice(0,12))

// The first-switch copy must also be current in secondary and portalled headers.
for(const file of [chrome,'identity/product.js','identity/onboarding/native-mentor.js','mentor/app.js','pool/directory.js','shared/account-header.js']){
  const text=source(file).replace(/\\u([\da-f]{4})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
  assert.ok(text.includes('補齊必填資料後即成為導師，並公開在導師搜尋'),file+' missing #1078 copy')
  assert.doesNotMatch(text,/補齊必填資料後即成為\s*L1|成為導師即為 L1/,file+' still advertises levels during setup')
}
for(const file of ['identity/onboarding/role.js','onboarding/mentor.js']){
  assert.doesNotMatch(source(file),/成長計畫|成為導師即為 L1/,file+' includes an unreleased guideline')
}
for(const file of [chrome,'identity/product.css','identity/onboarding/native-site.css','pool/directory.css','mentor/app.css','shared/account-header.js']){
  assert.match(source(file),/--xt-switch-version:\s*1\b/,file+' missing shared account switch styles')
}
assert.doesNotMatch(source('shared/host1217.css'),/identity-options[^{}]*button[^{}]*\{[^}]*border:\s*revert-layer/,'Chat host resets account button styles')
console.log('Verified #1078 notices, #971 guidelines and shared switch styles')
