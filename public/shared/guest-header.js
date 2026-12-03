// Guest navigation uses real Hub URLs, including when links are opened in a new tab.
// A host with a sign-in demonstration can handle guest-navigate before the Hub router.
(() => {
  if (customElements.get('xt-guest-header')) return;
  const frameParams = new URLSearchParams(location.search);
  const productRoutes = {
    home: ['home', 'default'],
    search: ['mentor-search', 'guest'],
    register: ['signup', 'default'],
    login: ['signin', 'default'],
    about: ['about', 'default'],
  };
  const template = document.createElement('template');
  template.innerHTML = `
    <link rel="stylesheet">
    <header class="guest-bar">
      <a class="guest-logo" data-page="home" aria-label="X-Talent 首頁"><img src="/frontend/assets/753-logo.svg" width="151" height="30" alt="X-Talent"></a>
      <button class="guest-toggle" type="button" aria-label="開啟導覽選單" aria-controls="guest-nav" aria-expanded="false">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      </button>
      <nav id="guest-nav" aria-label="主要導覽">
        <a data-page="search">尋找導師</a><a data-page="register">成為導師</a><a data-page="about">關於 X-Talent</a>
        <a href="https://forms.gle/594hMVdTyoR3Pgtg9" target="_blank" rel="noopener noreferrer">提供回饋</a>
      </nav>
      <div class="guest-auth"><a class="guest-register" data-page="register">註冊</a><a class="guest-login" data-page="login">登入</a></div>
    </header>`;
  const sheet = document.querySelector('link[href*="/shared/header-layout.css"]');
  template.content.querySelector('link').href = sheet?.href || '/shared/header-layout.css';
  for (const link of template.content.querySelectorAll('a[data-page]')) {
    const [screen, scenario] = productRoutes[link.dataset.page];
    const query = new URLSearchParams({view:'screens', screen, scenario});
    if (frameParams.has('device')) query.set('device', frameParams.get('device'));
    link.href = '/?' + query;
    link.target = '_top';
  }

  class GuestHeader extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({mode:'open'});
      root.append(template.content.cloneNode(true));
      this.toggle = root.querySelector('.guest-toggle');
      this.toggle.addEventListener('click', () => this.setMenu(!this.hasAttribute('menu-open')));
      root.addEventListener('focusout', e => {
        if (!root.contains(e.relatedTarget)) this.setMenu(false);
      });
      root.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        this.setMenu(false);
        if (!link.dataset.page) return;
        const [screen, scenario] = productRoutes[link.dataset.page];
        const detail = {screen, scenario, role:'guest'};
        if (!this.dispatchEvent(new CustomEvent('guest-navigate', {detail, bubbles:true, cancelable:true}))) {
          e.preventDefault();
          return;
        }
        if (parent !== window && window.frameElement?.id === 'product') {
          e.preventDefault();
          parent.postMessage({channel:'xt-hub', type:'navigate', token:frameParams.get('token'), ...detail}, location.origin);
        }
      });
      this.dismissOutside = e => { if (!e.composedPath().includes(this)) this.setMenu(false); };
      this.escape = e => {
        if (e.key === 'Escape' && this.hasAttribute('menu-open')) {
          this.setMenu(false);
          this.toggle.focus();
        }
      };
      this.resize = new ResizeObserver(() => {
        if (this.hasAttribute('menu-open') && !this.toggle.offsetWidth) this.setMenu(false);
      });
    }
    connectedCallback() {
      this.dataset.hubHeader = 'guest';
      this.resize.observe(this);
    }
    disconnectedCallback() {
      this.resize.disconnect();
      this.setMenu(false);
    }
    setMenu(open) {
      if (open === this.hasAttribute('menu-open')) return;
      this.toggleAttribute('menu-open', open);
      this.toggle.setAttribute('aria-expanded', String(open));
      this.toggle.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
      if (open) {
        this.ownerDocument.addEventListener('pointerdown', this.dismissOutside, true);
        this.ownerDocument.addEventListener('keydown', this.escape);
      } else {
        this.ownerDocument.removeEventListener('pointerdown', this.dismissOutside, true);
        this.ownerDocument.removeEventListener('keydown', this.escape);
      }
    }
  }
  customElements.define('xt-guest-header', GuestHeader);
})();
