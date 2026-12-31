import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const documents = ['index.html', 'audit.html', 'preview.html'];

// Attach the Hub chrome to HTML only. The app bundle and styles stay byte-identical
// across releases. This mapping is reversible so CI can verify the originals offline.
export function chatDocument(root, file, html, reverse = false) {
  const local = url => path.resolve(root, 'chat', url.startsWith('/') ? '..' + url : url);
  const version = url => digest(fs.readFileSync(local(url))).slice(0,12);
  const url = name => name + '?v=' + version(name);
  const css = name => '<link rel="stylesheet" href="' + url(name) + '">';
  const script = name => '<script src="' + url(name) + '"></script>';
  const design = css('/shared/design-system.css');
  const end = css('/shared/context-actions.css') + '\n' + css('/shared/control-shapes.css');
  // The standalone preview ships the same navigation with different callbacks.
  // Retain its exact entry tags in the import record for lossless verification.
  const original = JSON.parse(fs.readFileSync(path.join(root,'chat/integration.json'),'utf8'));
  const standalone = original.previewHeader;
  const slot = '<div id="guest-chrome"></div>';
  const scriptSlot = '<script type="module"';
  let edits;
  if (file === 'preview.html') {
    const key = createHash('sha256');
    for (const name of ['app.js','app.css']) key.update(fs.readFileSync(local(name)));
    const build = key.digest('hex').slice(0,12);
    const pre = script('/home986/chrome.js') + script('/shared/host1217.js') + css('/shared/host1217.css');
    const styles = ['./account-adapter.css','./chat-system.css','/shared/header-layout.css','/shared/guest-host.css','/shared/mentor-cards.css'].map(css).join('');
    const guest = '<script defer src="' + url('/shared/guest-host.js') + '" data-guest-source="chat"></script>';
    edits = [
      ['<head>', '<head>' + pre],
      ['</title>', '</title>' + design],
      ['./app.css?v=' + build + '">', url('./app.css') + '">' + styles],
      ['<script type="module"', script('./account-adapter.js') + script('/shared/booking-layout.js') + '<script type="module"'],
      ['./app.js?v=' + build, url('./app.js')],
      ['</body>', script('./hub-bridge.js') + end + guest + '</body>'],
    ];
  } else {
    assert.ok(['index.html','audit.html'].includes(file));
    edits = [
      ['</title>', '</title>' + design],
      ['</style>', '</style>' + css('/chat/review-system.css')],
      ['</body>', end + '</body>'],
    ];
  }
  if (file==='preview.html' && standalone) {
    const {css, scripts} = standalone;
    const remove = [[css+'</head>', '</head>'],[slot+'<div id="root">','<div id="root">'],[scripts+scriptSlot, scriptSlot]];
    edits = remove.concat(edits);
  }
  if(reverse) edits.reverse();
  for (const [source, adapted] of edits) {
    const [from, to] = reverse ? [adapted, source] : [source, adapted];
    assert.equal(html.split(from).length, 2, file + ': expected exactly one ' + from.slice(0,64));
    html = html.replace(from, () => to);
  }
  return html;
}
