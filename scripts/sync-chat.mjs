// Run against the clean, built checkout of the approved Chat Site. Deliberately
// never learn expected file hashes from Hub output or rewrite the source bundles.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {chatDocument, digest, documents} from './chat-documents.mjs';

const [source, destination='public'] = process.argv.slice(2);
assert.ok(source, 'Usage: node scripts/sync-chat.mjs <approved chat checkout> [public]');
const root = path.resolve(destination);
const git = (...args) => execFileSync('git', args, {cwd:source, encoding:'utf8'}).trim();
const release = JSON.parse(fs.readFileSync(path.join(root, 'hub-manifest.json'))).productReleases.chat;
assert.equal(git('rev-parse','HEAD'), release.commit, 'Pin the published chat commit in hub-manifest.json first');
assert.equal(git('status','--porcelain'), '', 'Chat checkout must be clean');
const dist = path.resolve(source,'dist');
const target = path.join(root,'chat');
const assets = fs.readdirSync(path.join(dist,'assets')).sort().map(name => 'assets/' + name);
const files = ['app.css','app.js',...assets,...documents];
const sourceFiles = {};
const preview = fs.readFileSync(path.join(dist,'preview.html'),'utf8');
const standaloneTag = name => {
  const prefix = name.endsWith('css') ? '<link rel="stylesheet" href="./' : '<script src="./';
  const url = name+'?v='+digest(fs.readFileSync(path.join(dist,name))).slice(0,12);
  const tag = prefix+url+(name.endsWith('css') ? '">' : '"></script>');
  assert.ok(preview.includes(tag), 'Unexpected standalone header asset '+name);
  return tag;
};
const previewHeader = preview.includes('./preview-header.js') ? {
  css:standaloneTag('preview-header.css'),
  scripts:standaloneTag('chrome.js')+standaloneTag('preview-header.js')
} : undefined;
for (const file of files) {
  const data = fs.readFileSync(path.join(dist,file));
  sourceFiles[file] = digest(data);
  if(!documents.includes(file))fs.writeFileSync(path.join(target,file),data);
}
const provenance = {
  previewHeader,
  sourceCommit:release.commit, sourceVersion:release.version, sourceFiles,
  adaptations:[
    'The shared app.js, app.css and assets are unchanged from the chat Site build.',
    'Review HTML loads the shared styles. Preview HTML loads the account, reservation, navigation and inspection adapters.',
    'scripts/chat-documents.mjs defines the exact reversible HTML changes. All local dependencies are fingerprinted.',
  ],
};
fs.writeFileSync(path.join(target,'integration.json'),JSON.stringify(provenance,null,2)+'\n');

for(const file of documents){
  const data = fs.readFileSync(path.join(dist,file),'utf8');
  fs.writeFileSync(path.join(target,file),chatDocument(root,file,data));
}

// Keep the catalog, runtime source labels and the legacy handoff link in sync
// with the same release pin. Booking scenarios can point to other products.
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const write = (file,data) => fs.writeFileSync(path.join(root,file),data);
const writeJson = (file,data) => write(file,JSON.stringify(data,null,2)+'\n');
const label = '聊聊站 v' + release.version;
const manifest = JSON.parse(read('hub-manifest.json'));
const catalog = JSON.parse(read('design-hub-kb.json'));
const delivery = manifest.screens.find(s => s.hubScreenId === 'chat');
const chat = catalog.screens.find(s => s.id === 'chat');
const description = '站內聊聊 v' + release.version + ' · ' + chat.scenarios.length + ' 個完整互動情境';
Object.assign(delivery,{updatedAt:release.date,sourceVersion:label,sourceCommit:release.commit});
catalog.productReleases.chat = release;
Object.assign(chat,{date:release.date,version:label,description});
for (const scenario of chat.scenarios) {
  if (scenario.sourceUrl?.startsWith(release.source)) scenario.sourceVersion = label;
}
for (const group of catalog.screenGroups) {
  for (const screen of group.screens) if (screen.id === 'chat') screen.version = label;
}
writeJson('hub-manifest.json',manifest);
writeJson('design-hub-kb.json',catalog);
write('chat-registry.js',read('chat-registry.js')
  .replace(/"date": "[\d-]+", "version": \d+, "source": "https:\/\/xtalent-chat-654\./,
    '"date": "'+release.date+'", "version": '+release.version+', "source": "https://xtalent-chat-654.')
  .replace(/screen\.description='[^']*'/,"screen.description='"+description+"'"));
write('screens/chat-654.html',read('screens/chat-654.html').replace(/站內聊聊 v\d+/g,'站內聊聊 v'+release.version));
let index = read('index.html');
for(const name of ['chat-registry.js','inbox985.js']) {
  const prefix = 'src="' + name + '?v=';
  const start = index.indexOf(prefix);
  assert.ok(start >= 0, 'Missing Hub script: ' + name);
  const end = index.indexOf('"',start+prefix.length);
  index = index.slice(0,start) + prefix + digest(read(name)).slice(0,12) + index.slice(end);
}
write('index.html',index);
