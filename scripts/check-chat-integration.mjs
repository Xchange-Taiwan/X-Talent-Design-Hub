import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {chatDocument, digest, documents} from './chat-documents.mjs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'public');
const context = vm.createContext({ window: {}, console });
for (const file of ['registry.js', 'frontend-registry.js', 'component-map.js', 'chat-registry.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context);
}
const data = context.window.HUB_DATA;
const chat = data.screens.filter(s => s.id === 'chat');
assert.equal(chat.length, 1, 'Chat must have one registered screen');
assert.equal(chat[0].scenarios.length, 60);
assert.equal(new Set(chat[0].scenarios.map(([id]) => id)).size, 60);
for (const id of chat[0].components) {
  assert.equal(data.components.filter(c => c.id === id).length, 1);
  assert.ok(context.window.HUB_COMPONENT_MAP.newDesigns[id]);
}
const provenance = JSON.parse(fs.readFileSync(path.join(root, 'chat/integration.json')));
const release = JSON.parse(fs.readFileSync(path.join(root,'hub-manifest.json'))).productReleases.chat;
assert.equal(provenance.sourceVersion, release.version, 'Wrong Chat Site version');
assert.equal(provenance.sourceCommit, release.commit, 'Wrong Chat Site commit');
const chatRoot = path.join(root,'chat');
const assets = fs.readdirSync(path.join(chatRoot,'assets')).map(f => 'assets/' + f);
const files = ['app.js','app.css', ...documents, ...assets];
assert.deepEqual(Object.keys(provenance.sourceFiles).sort(), files.sort(), 'Incomplete chat file inventory');
for (const file of files) {
  const raw = fs.readFileSync(path.join(chatRoot,file));
  let source = raw;
  if (documents.includes(file)) {
    source = chatDocument(root, file, raw.toString(), true);
    assert.equal(chatDocument(root, file, source), raw.toString(), 'Unexpected HTML adaptation in ' + file);
    for (const [,url] of raw.toString().matchAll(/(?:src|href)="([./][^"]+)"/g)) {
      const [name, query] = url.split('?');
      const target = name.startsWith('/') ? path.join(root,name) : path.resolve(chatRoot,name);
      assert.ok(fs.existsSync(target), 'Missing chat dependency: ' + name);
      if (/\.(js|css)$/.test(name)) {
        assert.equal(new URLSearchParams(query).get('v'), digest(fs.readFileSync(target)).slice(0,12), 'Stale URL: ' + name);
      }
    }
  }
  assert.equal(digest(source), provenance.sourceFiles[file], 'Approved source differs: ' + file);
  if (process.argv[3]) {
    const upstream = fs.readFileSync(path.resolve(process.argv[3],file));
    assert.ok(upstream.equals(Buffer.from(source)), 'Source build mismatch: ' + file);
  }
}
const preview = fs.readFileSync(path.join(chatRoot,'preview.html'),'utf8');
assert.equal((preview.match(/hub-bridge\.js/g) || []).length, 1);
const hub = fs.readFileSync(path.join(root, 'hub.js'), 'utf8');
assert.equal((hub.match(/if\(p\.module==='chat'\)/g) || []).length, 1);
// Another document click handler belongs to the member completion CTA.
assert.equal((hub.match(/doc\.addEventListener\('click',\s*e\s*=>\s*\{\s*const a=e\.target\.closest\?\.\('a\[href\]'\)/g) || []).length, 1, 'Expected one general link handler');
assert.equal((hub.match(/addEventListener\('load',\s*connectChatLinks\)/g) || []).length, 1);
assert.ok(hub.includes('linkedDocuments.has(doc)') && hub.includes('linkedDocuments.add(doc)'), 'Link binding must be idempotent');
console.log('Chat integration: 60 unique scenarios, component registration, approved source hashes and local entry assets verified.');

for(const role of ['mentor','mentee']){const screen=data.screens.find(s=>s.id===role+'-reservations');assert.equal(screen.module,'chat');assert.equal(screen.chatRole,role);assert.ok(screen.tickets.includes('847'));}
assert.ok(hub.includes("p.chatRole?'booking-'+p.chatRole"));
console.log('Both legacy booking entry points retain URLs and use the shared #847 role-aware cards.');

const catalog = JSON.parse(fs.readFileSync(path.join(root,'design-hub-kb.json')));
const delivery = JSON.parse(fs.readFileSync(path.join(root,'hub-manifest.json'))).screens.find(s=>s.hubScreenId==='chat');
const label = '聊聊站 v' + release.version;
assert.equal(chat[0].version,release.version);
assert.equal(chat[0].date,release.date);
assert.equal(delivery.sourceCommit,release.commit);
assert.equal(delivery.sourceVersion,label);
assert.deepEqual(catalog.productReleases.chat,release);
const page = catalog.screens.find(s=>s.id==='chat');
assert.equal(page.version,label);
assert.equal(page.description,chat[0].description);
for(const scenario of page.scenarios) {
  if(scenario.sourceUrl?.startsWith(release.source)) assert.equal(scenario.sourceVersion,label);
}
const index = fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const file of ['chat-registry.js','inbox985.js']) {
  const version = digest(fs.readFileSync(path.join(root,file))).slice(0,12);
  assert.ok(index.includes(file+'?v='+version), 'Outdated script reference: '+file);
}
console.log('Verified chat catalog and release pin:',label);
