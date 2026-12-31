// The embedded product owns its routes and state. Only their public mount point changes.
(() => {
  const mount = '/identity';
  const pathname = () => location.pathname.slice(mount.length) || '/';
  function mounted(target) {
    if (target == null) return target;
    const url = new URL(target, location.href);
    const productHost={'xtalent-mentor-742.bonny80.chatgpt.site':'/identity','xtalent-mentee-growth.bonny80.chatgpt.site':'/mentee'}[url.hostname];
    const developmentHost=['localhost','127.0.0.1'].includes(location.hostname)&&url.hostname===location.hostname&&url.origin!==location.origin?({'48921':'/identity','48922':'/mentee'})[url.port]:null;
    if(productHost||developmentHost)return location.origin+(productHost||developmentHost)+url.pathname+url.search+url.hash;
    if (url.origin !== location.origin || ['/mentee','/identity'].some(prefix=>url.pathname===prefix||url.pathname.startsWith(prefix+'/'))) return url.href;
    url.pathname = mount + url.pathname;
    return url.href;
  }
  window.xtIdentityMount = {
    get pathname() { return pathname(); },
    assign(target) { if(!window.hubHandleRoute(target))location.assign(mounted(target)); },
    replace(target) { if(!window.hubHandleRoute(target))location.replace(mounted(target)); },
    pushState(state, title, target) { history.pushState(state, title, mounted(target)); },
    replaceState(state, title, target) { history.replaceState(state, title, mounted(target)); }
  };
  window.XTalentProductRoutes={mentee:'/mentee/',mentor:'/identity/'};
  if (!pathname().startsWith('/onboarding/')) {
    const url = new URL(location.href);
    if (url.searchParams.get('mode') !== 'play') {
      url.searchParams.set('mode', 'play');
      history.replaceState(history.state, '', url);
    }
  }
  const frame = window.frameElement;
  if (!frame) return;
  const entry = new URL(frame.src).searchParams;
  const token = entry.get('token');
  // #1078 A reload of the workbench recreates its iframe. Preserve only the
  // originating preview and page in this tab. The product still owns its data.
  const screen=entry.get('screen'), example=entry.get('scenario');
  const initial=screen==='role-switch'&&/^role-missing-(mentor|mentee)$/.test(example);
  const pages={'mentor-plans':'plans','mentor-growth':'growth','mentor-bookings':'bookings','mentor-income':'income'};
  const stored=parent.history.state?.xtSetupVisit;
  const replay=parent.performance.getEntriesByType('navigation')[0]?.type==='reload'&&
    !entry.has('account')&&stored?.fixture===true&&(
      (initial&&stored.example===example&&stored.page==='mentor-search')||
      (Object.hasOwn(pages,screen)&&stored.page===pages[screen]&&stored.example==='role-missing-mentor'));
  let origin=initial?example:replay?stored.example:null;
  if(replay&&!history.state?.xtRoleVisit){
    let owner;
    try{owner=JSON.parse(sessionStorage.getItem('xt-own-profile')||'null')?.identity}catch{}
    const expected=stored.example.slice('role-missing-'.length);
    if(owner?.role===expected&&!owner[expected+'Ready']){
      window.xtIdentityMount.resumedSetup=true;
      const xtRoleVisit={page:stored.page,scenario:stored.scenario,fixture:true,account:false,own:false};
      history.replaceState({...history.state,xtInboxRole:owner.role,xtRoleVisit},'');
    }
  }
  if(origin){
    const replace=window.xtIdentityMount.replaceState;
    window.xtIdentityMount.replaceState=(state,title,target)=>{
      replace(state,title,target);
      const visit=state?.xtRoleVisit;
      if(!visit||!visit.fixture)return;
      const xtSetupVisit={example:origin,page:visit.page,scenario:visit.scenario,fixture:true};
      parent.history.replaceState({...parent.history.state,xtSetupVisit},'');
    };
  }else if(stored&&!replay){
    const state={...parent.history.state};delete state.xtSetupVisit;parent.history.replaceState(state,'');
  }
  // Persist neither the reviewer's onboarding flags nor the contents of their plan list.
  window.xtIdentityMount.filledSchedule=entry.get('screen')==='mentor-plans'&&entry.get('scenario')==='plan-schedule'&&entry.get('plans')==='filled';
  window.xtIdentityMount.incompleteMentor=entry.get('screen')==='mentor-growth'&&entry.get('mentorSetup')==='incomplete'&&!entry.has('account');
  const profileCatalog = ['mentee-profile','mentee-edit'].includes(entry.get('screen'));
  let openEmptyEditor = entry.get('screen')==='mentee-edit' && entry.get('scenario')==='empty';
  let lastScreen;
  const send = (type, detail = {}) => parent.postMessage({channel:'xt-hub', type, token, ...detail}, location.origin);
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent || event.data?.channel !== 'xt-hub') return;
    if (event.data.type === 'device') {
      const button = [...document.querySelectorAll('.fr-device-controls button')]
        .find(el => el.textContent.toLowerCase() === event.data.device && el.getAttribute('aria-pressed') !== 'true');
      button?.click();
    }
  });
  let ready = false;
  let lastRole;
  function refresh() {
    const role = document.querySelector('.identity-header[data-role]')?.dataset.role;
    if (role && role !== lastRole) {
      lastRole = role;
      send('identity-role', {role});
    }
    if (profileCatalog) {
      const screen = document.querySelector('main[data-hub-screen]')?.dataset.hubScreen;
      if (!['mentee-profile','mentee-edit'].includes(screen)) return;
      if (openEmptyEditor && screen==='mentee-profile') {
        const edit=document.querySelector('main.mentee-read-view .mp-backend-action');
        if (edit) {openEmptyEditor=false;edit.click();}
        return;
      }
      if (screen!==lastScreen) {
        const scenario=lastScreen||screen!==entry.get('screen')?'default':entry.get('scenario');
        lastScreen=screen;
        send('mentor-view',{screen,scenario,role});
      }
    }
    if (!ready && (role || document.querySelector('#mentor-product form, #main form, .xt-member-card'))) {
      ready = true;
      send('ready');
    }
  }
  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:['data-role']});
  window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
  window.addEventListener('DOMContentLoaded', refresh, {once:true});
})();
