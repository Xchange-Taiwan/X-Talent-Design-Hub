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
