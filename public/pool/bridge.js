// Hub adapter only. The directory, matching rules, cards, header and footer are the product components.
(() => {
  'use strict';
  const entry = new URLSearchParams(location.search), token = entry.get('token');
  const embedded = window.parent !== window && !!token;
  const send = (type, detail = {}) => {
    if (embedded) parent.postMessage({channel:'xt-hub', type, token, ...detail}, location.origin);
  };
  const scenarios = ['default','guest','menu','empty','no-ratings','favorite-login','mentor-search','mentor-search-filters','mentor-search-empty','favorite-saved'];
  const fixture = scenarios.includes(entry.get('scenario')) ? entry.get('scenario') : 'default';
  const guest = fixture==='guest' || fixture==='favorite-login';
  const initialRole = entry.get('memberRole') || entry.get('role');
  let role = guest || (initialRole==='guest' && fixture==='default') ? 'guest' : initialRole==='mentor' ? 'mentor' : 'mentee';
  const isEmpty = key => key==='empty' || key==='mentor-search-empty';
  const scene = isEmpty(fixture) ? 'mentor-search-empty' : fixture==='mentor-search-filters' ? fixture : 'mentor-search';
  const menu = role!=='guest' && (fixture==='menu' || (entry.get('menuOpen')==='1' && !['favorite-login','mentor-search-filters'].includes(fixture)));
  const viewport = () => innerWidth<600 ? 'mobile' : innerWidth<1024 ? 'tablet' : 'desktop';
  const isDevice = x => ['desktop','tablet','mobile'].includes(x);
  let device = isDevice(entry.get('device')) ? entry.get('device') : viewport();
  let inspect = entry.get('mode')==='inspect', lastSelection, lastAvailable, lastState, ready=false;
  let search = {q:(entry.get('q')||entry.get('position')||'').trim(),skills:entry.getAll('skills'),topics:entry.getAll('topics'),industry:entry.getAll('industry')};
  const state = () => ({screen:'mentor-search',scenario:new URLSearchParams(location.search).get('scenario')||fixture,role,...search});
  function sync() {
    const snapshot = state(), key=JSON.stringify(snapshot);
    if (ready && key!==lastState) { lastState=key;send('pool-state', snapshot); }
  }
  function results(q,filters) {search={q,...filters};sync();}
  function commit(url) {
    if (isEmpty(url.searchParams.get('scenario')) || url.searchParams.get('scenario')==='mentor-search-filters') url.searchParams.set('scenario',role==='guest'?'guest':'default');
    if(url.href!==location.href) history.pushState(history.state,'',url.href);
  }
  function switchRole(next) {
    if(!['mentor','mentee','guest'].includes(next))return;
    role=next;
    const url=new URL(location.href);
    url.searchParams.delete('role');
    if (role==='guest') {url.searchParams.delete('memberRole');url.searchParams.set('scenario','guest');url.searchParams.delete('menuOpen');}
    else {url.searchParams.set('memberRole',role);if(['guest','favorite-login'].includes(url.searchParams.get('scenario')))url.searchParams.set('scenario','default');}
    history.replaceState(history.state,'',url);
    if (role!=='guest')send('identity-role',{role});
    sync();
  }
  // Use the Hub's per-tab profile/favorites store. A saved-toast example stays isolated.
  const store=window.hubFavorites;
  const keys=Object.fromEntries(Object.entries(store.ids).map(([name,id])=>[id,name]));
  const readSaved=()=>new Set(store.read('default').map(id=>keys[id]||id));
  function save(ids){store.save([...ids].map(id=>store.ids[id]||id));window.dispatchEvent(new Event('hub-favorites-change'));}
  function profile(person, signedIn=false) {
    if(role==='mentor' && person.id==='zahra')return {screen:'mentor-calendar',scenario:'owner'};
    // Only the manually selected saved fixture is pre-seeded. Live cards always read session state.
    const mode=role==='guest'?'guest':role==='mentor'?'public-mentor':'default';
    return {screen:'public-profile',scenario:mode,person:person.id};
  }
  function href(screen,scenario='default',person) {
    const url=new URL('/',location.origin);
    const params=new URLSearchParams({view:'screens',screen,scenario,device,mode:'play'});
    if(person)params.set('person',person);
    if(role!=='guest')params.set('memberRole',role);
    if(screen==='mentor-search'&&search.q)params.set('q',search.q);
    url.search=params;return url.href;
  }
  function profileHref(person){const d=profile(person);return href(d.screen,d.scenario,d.person);}
  function navigate(screen,scenario='default',person) {
    if (embedded) send('navigate',{screen,scenario,person,role,...search});
    else location.assign(href(screen,scenario,person));
  }
  function open(person,signedIn=false){const d=profile(person,signedIn);navigate(d.screen,d.scenario,d.person);}
  const targets={
    'favorite-login':'[data-hub-component="favorite-login"]','toast':'.xt-toast','account-menu':'.identity-menu',
    'identity-switch':'.identity-options','identity-trigger':'.identity-trigger','notification-bell':'[aria-label="通知"]',
    'guest-header':'[data-hub-header="guest"]','mentor-header':'header.identity-header','favorites-header':'[data-hub-component="favorites-header"]',
    'favorite-toggle':'.p2-card-save','mentor-card-tag':'.p2-card-tags > span','level-badge':'.xl-pill',
    'favorite-card':'[data-hub-component="favorite-card"]','pool-card':'.p2-mentor-card',
    'pool-search':'.p2-search-bar','pool-popular-jobs':'.p2-popular','pool-empty':'.p2-empty',
    'pool-filters':'.p2-filter-dialog','mentor-filter':'.p2-search-tools button,.p2-filter-dialog',
    checkbox:'input[type="checkbox"]',input:'.p2-search-bar input',button:'button',header:'header.identity-header'
  };
  function visible(el){return el.getClientRects().length>0 && !el.closest('[hidden],[inert],[aria-hidden="true"]');}
  function find(id){return Object.hasOwn(targets,id) && [...document.querySelectorAll(targets[id])].find(visible);}
  function clear(){lastSelection?.removeAttribute('data-pool-highlight');lastSelection=null;}
  function select(id,el,scroll=false) {
    if(!el)return;
    clear();document.querySelectorAll('[data-hub-highlight]').forEach(n=>n.removeAttribute('data-hub-highlight'));
    lastSelection=el;el.setAttribute('data-pool-highlight','');
    if(scroll)el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    send('selected',{id});
  }
  function available() {
    if(!ready)return;
    const ids=Object.keys(targets).filter(find), key=ids.join();
    if(key!==lastAvailable){lastAvailable=key;send('available',{ids});}
  }
  function resize(next){
    device=isDevice(next)?next:viewport();
    const surface=document.querySelector('.xt-device-surface');
    if(surface)surface.dataset.device=device;
    available();
  }
  window.addEventListener('message',e=>{
    const m=e.data;
    if(!embedded || e.source!==parent || e.origin!==location.origin || m?.channel!=='xt-hub' || (m.token!=null && m.token!==token))return;
    if(m.type==='device')resize(m.device);
    if(m.type==='mode'){inspect=m.mode==='inspect';clear();}
    if(m.type==='locate')select(m.id,find(m.id),true);
    if(m.type==='clear')clear();
  });
  window.addEventListener('resize',()=>resize(embedded?device:viewport()));
  window.addEventListener('keydown',e=>{if(inspect&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();inspect=false;clear();send('exit-inspect');}},true);
  // Run before the legacy document link interceptor, which otherwise drops the clicked person's id.
  window.addEventListener('click',e=>{
    if(inspect){
      const path=e.composedPath().filter(el=>el.matches);
      const idFor=(el,coarse)=>Object.keys(targets).find(k=>['button','input','header'].includes(k)===coarse&&el.matches(targets[k]));
      for(const coarse of [false,true])for(const el of path){const id=idFor(el,coarse);if(!id)continue;
        e.preventDefault();e.stopImmediatePropagation();select(id,el);return;
      }
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    const link=e.target.closest?.('a[href]');if(!link)return;
    // Let the shared inbox remember this search and restore it on Back.
    if(embedded && link.matches('[data-mail-entry]'))return;
    const url=new URL(link.href);
    let dest;
    if(url.origin===location.origin && url.pathname==='/' && url.searchParams.has('screen'))dest=[url.searchParams.get('screen'),url.searchParams.get('scenario')||'default',url.searchParams.get('person')||undefined];
    if(url.hostname==='xtalent-chat-654.bonny80.chatgpt.site')dest=['chat','list'];
    if(url.hostname==='xtalent.xchange.com.tw'&&['/privacy','/terms'].includes(url.pathname))dest=[url.pathname.slice(1),'default'];
    if(!dest)return;
    e.stopImmediatePropagation();if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();navigate(...dest);
  },true);
  function mounted(){
    if(ready)return;
    let attempts=0,queued=false;
    const needs=menu?'.identity-menu[data-state="open"]':({'favorite-login':'[data-hub-component="favorite-login"]','favorite-saved':'.xt-toast','mentor-search-filters':'.p2-filter-dialog'})[fixture];
    function check(){
      if(needs && !document.querySelector(needs) && attempts++<50){requestAnimationFrame(check);return;}
      ready=true;document.documentElement.classList.add('verified');
      send('ready');sync();available();
      const target=isEmpty(fixture)?'.p2-empty':fixture==='no-ratings'?'.p2-mentor-card h2':null;
      if(target && !location.hash)document.querySelector(target)?.scrollIntoView({block:'center',behavior:'instant'});
      const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;available();});}});
      observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-state','aria-hidden','hidden','data-role']});
      addEventListener('pagehide',()=>observer.disconnect(),{once:true});
    }
    requestAnimationFrame(check);
  }
  const avatar=embedded&&!guest?parent.xt985Avatar:undefined;
  window.hubPool={avatar,fixture,scene,menu,device,role,results,commit,switchRole,readSaved,save,href,profileHref,navigate,open,mounted};
})();
