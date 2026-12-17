// Retain each product's login and permission state while sharing its guest navigation.
(() => {
  const source = document.currentScript.dataset.guestSource;
  const params = new URLSearchParams(location.search);
  const scenario = params.get('scenario') || 'default';
  const route = (params.get('route') || '').split('?')[0];
  const role = params.get('memberRole');
  const hasMember = role === 'mentor' || role === 'mentee';
  const publicRoutes = ['/about', '/terms', '/privacy', '/maintenance'];
  const instances = new Map();

  function guestHeaders() {
    switch (source) {
      case 'home':
        if (/^(mentee|mentor)-/.test(scenario)) return [];
        return document.querySelectorAll('#xt-home709 .hp-header:not(:has(.hp-account-button))');
      case 'mentor':
        return document.querySelectorAll('.xt-product[data-member="guest"] > header.identity-header');
      case 'chat':
        return document.querySelectorAll('#root header.site-header:has(.header-actions > button[aria-disabled="true"])');
      case 'review':
        return document.querySelectorAll('#xt740-full .xt-page:has(main.xt-login) > header.xt-header');
      case 'frontend': {
        const header = document.querySelector('#root header.bg-light.fixed');
        if (!header) return [];
        // Demo auth pages have their own guest navigation, including deep links
        // reached from an authenticated preview. Public pages inherit the caller.
        if (route.startsWith('/auth/')) return [header];
        if (publicRoutes.includes(route)) return hasMember ? [] : [header];
        return header.querySelector('a[href="/auth/signin"]') ? [header] : [];
      }
      default:
        return [];
    }
  }

  function install(header) {
    const host = document.createElement('xt-guest-header');
    host.dataset.hubHeader = 'guest';
    host.dataset.guestSource = source;
    if (source === 'chat' || source === 'review') {
      host.addEventListener('guest-navigate', event => {
        if (event.detail?.screen !== 'signin') return;
        const trigger = source === 'chat'
          ? header.querySelector('.header-actions > button.outline-button')
          : header.parentElement.querySelector('main.xt-login [data-action="login"]');
        if (trigger) {
          event.preventDefault();
          trigger.click();
        }
      });
    }
    header.before(host);
    header.setAttribute('data-hub-guest-original', '');
    instances.set(header, host);
  }

  function refresh() {
    const desired = new Set(guestHeaders());
    for (const [header, host] of instances) {
      if (!desired.has(header) || host.parentElement !== header.parentElement) {
        host.remove();
        header.removeAttribute('data-hub-guest-original');
        instances.delete(header);
      }
    }
    for (const header of desired) {
      if (!instances.has(header)) install(header);
    }
  }

  customElements.whenDefined('xt-guest-header').then(() => {
    refresh();
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => { queued = false; refresh(); });
    });
    observer.observe(document.body, {
      subtree: true, childList: true, attributes: true, attributeFilter: ['data-member'],
    });
  });
})();
