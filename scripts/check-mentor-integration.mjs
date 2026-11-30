import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, existsSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../public/',import.meta.url);
// The imported release and cache fingerprints are committed with LF.
const read = path => {
  const data=readFileSync(new URL(path,root));
  return /\.(?:js|css|html|json|svg|txt)$/.test(path)
    ? Buffer.from(data.toString().replace(/\r\n/g,'\n'))
    : data;
};
const context = vm.createContext({window:{}});
for (const file of ['registry.js','frontend-registry.js','component-map.js','chat-registry.js']) {
  vm.runInContext(read(file).toString(),context);
}
const data = context.window.HUB_DATA;
const original = structuredClone(data.screens);
vm.runInContext(read('mentor/registry.js').toString(),context);
const routes = context.window.MENTOR_SCREENS;
const flows={'mentor-growth':'#746','mentor-bookings':'#842','mentor-plans':'#837','mentor-income':'#843','booking-payment':'#841','team-support':'#829','feedback-tip':'#834'};
assert.deepEqual(data.screens.map(s=>s.id).join(),[...original.map(s=>s.id),...Object.keys(flows)].join());
assert.equal(new Set(data.screens.map(s=>s.id)).size,data.screens.length);
// v25 retires the non-product FR audit screen while preserving old bookmarks.
assert.equal(routes['mentor-audit'],undefined);
assert.match(read('hub.js').toString(),/if\(S\.screen==='mentor-audit'\)\{S\.screen='mentor-form';S\.scenario='fresh';S\.ticket='all';\}/);
const gallery = context.window.MENTOR_REFERENCES['mentor-components'];
assert.equal(gallery.scene,'components');
assert.equal(gallery.ticket,'#742');
assert.equal(routes[gallery.id],undefined,'Design reference registered as a product route');
for (const screen of original) {
  const current = data.screens.find(s=>s.id===screen.id);
  assert.equal(current.module,screen.module);
  assert.equal(current.route,screen.route);
  for(const [key,label] of screen.scenarios)assert.equal(current.scenarios.find(([k])=>k===key)?.[1],label);
  if(!routes[screen.id])assert.deepEqual(JSON.parse(JSON.stringify(current)),screen);
}
// Links saved before #839 / #890 must open the same directory and account menu as the new scenarios.
const directory=routes['mentor-search'];
for (const [legacy,source] of Object.entries({default:'mentor-search',guest:'mentor-search',menu:'mentor-search',empty:'mentor-search-empty','no-ratings':'mentor-search'})) {
  assert.equal(directory.scenes[legacy],source,'Stale directory entry: '+legacy);
}
for(const scenario of ['default','one','empty-favorites','favorite-removed'])assert.equal(routes.favorites.scenes[scenario],'mentor-search');
assert.equal(directory.scenes['favorite-saved'],'mentor-search');
assert.equal(routes.favorites.marker,'main.p2-favorites');
const nativeTickets={favorites:'#753',history:'#834','mentor-reservations':'#842','mentee-reservations':'#834','mentor-search':'#839'};
const mentorEntries=new Set(['mentor/index.html']);
for(const [id,entry] of Object.entries(routes)){
  const screen=data.screens.find(s=>s.id===id);
  for(const key of Object.keys(entry.scenes)){
    assert.equal(screen.scenarios.filter(([v])=>v===key).length,1);
    const page=context.window.mentorEntryPath(id,key)+'index.html';
    assert.ok(existsSync(new URL(page,root)),page);
    mentorEntries.add(page);
  }
  assert.equal(entry.ticket,flows[id]??nativeTickets[id]??(id==='public-profile'?'#840':entry.role==='mentee'?'#828':'#830'));
}
// A cached iframe entry can still reference an old stylesheet after the Hub reloads.
const entryHash=createHash('sha256');
for(const page of [...mentorEntries].sort())entryHash.update(read(page));
const frameVersion=entryHash.digest('hex').slice(0,12);
assert.ok(read('index.html').includes('data-mentor-version="'+frameVersion+'"'),
  'Update the shell data-mentor-version to '+frameVersion+' when mentor entry assets change');
for (const [role,page] of [['mentor','bookings'],['mentee','mentee-bookings']]) {
  const entry=routes[role+'-reservations'];
  assert.equal(entry.bookingPage,page);
  const scenarios=original.find(s=>s.id===role+'-reservations').scenarios;
  for(const [key] of scenarios)assert.ok(entry.scenes[key],role+' booking alias missing its native state: '+key);
}
assert.equal(routes.history.scenes.default,'mentee-history');
for(const key of ['form','rating','failure'])assert.equal(routes.history.scenes[key],undefined,'Keep the specific #730 diagnostic fixture');
for(const scene of ['mentee-history','tip-feedback','tip-feedback-paid','tip-checkout','tip-success']){
  assert.equal(routes['feedback-tip'].scenes[scene],scene);
}
assert.equal(routes['mentor-form'].scenes['owner-edit'],'owner-edit');
for(const [key,source] of Object.entries({'name-edit':'owner-edit','service-open':'complete','work-filled':'complete','education-filled':'complete'})){
  assert.equal(routes['mentor-form'].scenes[key],source);
  const page=context.window.mentorEntryPath('mentor-form',key)+'index.html';
  assert.match(read(page).toString(),/legacy-states\.js/);
}
assert.equal(context.window.hubScenarioDestination('mentor-welcome','personal-profile').screen,'mentor-calendar');
assert.equal(context.window.hubScenarioDestination('mentor-welcome','booking-settings').scenario,'plan-schedule');
assert.equal(routes['mentee-edit'].scenes.default,'mentee-edit');
assert.equal(routes['mentor-calendar'].scenes.owner,'owner-filled');
assert.equal(data.screens.find(s=>s.id==='mentor-calendar').name,'我的導師頁面');
assert.equal(routes['mentor-plans'].scenes['plan-schedule'],'plan-schedule');
assert.equal(routes['mentor-calendar'].sourceScreen,'public-profile');
assert.equal(routes['public-profile'].scenes.default,'public-plans');
const {hashes} = JSON.parse(read('mentor/source.json'));
for(const [file,expected] of Object.entries(hashes))assert.equal(createHash('sha256').update(read('mentor/'+file)).digest('hex'),expected);
console.log('Mentor integration passed: unique routes, role contracts, legacy scenarios and imported assets.');

// Welcome hands off to the original calendar and its lazy-loaded modules.
const checked = new Set();
function checkImports(filename) {
  if(checked.has(filename))return;
  checked.add(filename);
  const bundle=read('frontend/'+filename).toString();
  for(const match of bundle.matchAll(/(?:from\s*|import\s*(?:\(\s*)?)["']\.\/([^"']+\.js)["']/g)){
    checkImports(match[1]);
  }
}
checkImports('app.js');
console.log('Original frontend import graph resolved ('+checked.size+' modules).');
