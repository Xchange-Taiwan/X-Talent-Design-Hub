// Load after the catalog and entry presenters, before hub.js. The product owns all UI state.
(() => {
  const data = window.HUB_DATA, previous = window.hubEntryRule;
  const component = id => data.components.find(c => c.id === id);
  const screens = new Set(['mentor-growth','mentor-bookings','mentor-plans','mentor-income','booking-payment','feedback-tip','team-support']);
  const extend = (id, selector) => {
    const c = component(id);
    if (c?.selector && !c.selector.includes(selector)) c.selector += ',' + selector;
  };
  // Keep the legacy selectors for historical renderers. Only match the equivalent controls in this release.
  extend('context-action', '.xt-product:is([data-page="bookings"],[data-page="mentee-bookings"]) .booking-actions button.contact-booking:has(svg)');
  extend('context-action', '.xt-product[data-page="plans"] .fr-plan-actions button[aria-label^="編輯"]:has(svg)');
  extend('level-roadmap', '.xm-level-dialog .xl-ladder');
  extend('status-row', '.xt-product[data-page="checkout"] .xc-hold:has(.xc-hold-icon):has([role="timer"])');
  extend('reviewed-badge', '.xt-product[data-page="mentee-bookings"] .booking-history .booking-actions .p2-reviewed');
  extend('sponsored-badge', '.xt-product[data-page="mentee-bookings"] .booking-history .booking-actions .p2-tipped');
  // The first native input on these three checkouts is an invisible radio, not a text field.
  const input = component('input');
  if (input?.selector && !input.selector.includes('main.xc-checkout input')) {
    input.selector = ':is(' + input.selector + '):not(.xt-product main.xc-checkout input),.xt-product main.xc-checkout input#checkout-email[type="email"]';
  }
  const example = (id, screen, scenario) => {
    const c = component(id), page = data.screens.find(p => p.id === screen);
    if (page?.components.includes(id) && c?.screens.includes(screen) && page.scenarios.some(([key]) => key === scenario)) {
      (c.examples ||= {})[screen] ||= scenario;
    }
  };
  example('header','mentor-growth','growth-l2');
  example('button','mentor-growth','growth-intro');
  // Once opened, inspect the calendar portal rather than the trigger beneath it.
  const picker = component('mentor-date-picker');
  if (picker?.selector === '.xm-date-trigger,.xm-date-popover') {
    picker.selector = '.xm-date-trigger:not([data-state="open"]),.xm-date-popover';
  }
  example('header','team-support','support');
  example('button','mentor-income','income-settings-missing');
  const find = (doc, selector, text) => [...doc.querySelectorAll(selector)].find(el =>
    !el.disabled && el.getClientRects().length && (!text || el.textContent.trim() === text));
  const open = (target, trigger, text) => ({target, prepare(doc) {
    if (find(doc, target)) return true;
    const button = find(doc, trigger, text);
    if (!button) return false;
    button.click();
    return true;
  }});
  const headers = new Set(['header','mentor-header','guest-header','identity-trigger','identity-switch']);
  // The first ready event can precede a Radix dialog remount. Keep the request
  // pending until the normal Hub presenter finishes, then let its inspector locate it.
  const attach = window.attachCatalogInspector;
  if (attach) window.attachCatalogInspector = function(frame, ...args) {
    const inspector = attach.call(this, frame, ...args);
    const url = new URL(frame.src, location.href);
    if (url.pathname !== '/identity/') return inspector;
    const screen = url.searchParams.get('screen'), scenario = url.searchParams.get('scenario');
    const deferred = screen === 'feedback-tip' && scenario === 'tip-feedback' ? 'feedback-attendance' :
      screen === 'team-support' && scenario === 'support' ? 'contribution-amount' : null;
    if (!deferred) return inspector;
    const locate = inspector.locate;
    inspector.locate = function(id) {
      if (id === deferred && document.querySelector('#loading')?.hidden === false) return false;
      return locate.apply(this, arguments);
    };
    return inspector;
  };
  window.hubEntryRule = function(module, entry) {
    const {screen, scenario, component:id, doc} = entry;
    const fallback = () => previous.call(this, module, entry);
    if (module !== 'role-product' || !screens.has(screen) || !id || doc?.location.pathname !== '/identity/') return fallback();
    const c = component(id);
    if (!c?.selector || c.examples?.[screen] !== scenario) return fallback();
    // On narrow screens the very same five thresholds live in the native guide.
    if (screen === 'mentor-growth' && id === 'level-roadmap' && find(doc,'.xm-level-mobile-link')) {
      return open('.xm-level-dialog .xl-ladder', '.xm-level-mobile-link', '查看等級門檻');
    }
    // A first visit may show the level guide. Never dismiss it when the guide itself was requested.
    if ((screen === 'mentor-growth' && ['growth-l2','growth-refund'].includes(scenario)) ||
        (screen === 'team-support' && headers.has(id))) {
      const guide = screen === 'mentor-growth' ? '.xm-level-dialog' : '.p2-support-dialog';
      const next = id === 'identity-switch' ? fallback() : null;
      let dismissed = false;
      return {target: next?.target || c.selector, prepare(d) {
        const modal = d.querySelector(guide);
        if (modal) {
          const close = modal.querySelector('.xl-intro-cta') || find(modal,'button','關閉');
          if (!dismissed && close) { dismissed = true; close.click(); }
          return false;
        }
        return next?.prepare ? next.prepare(d) : true;
      }};
    }
    if (screen === 'mentor-bookings') {
      if (id === 'booking-reason-input') return open(c.selector, '.booking-pending .booking-decline', '婉拒預約');
      if (id === 'booking-refund') return open(c.selector, '.booking-upcoming:has(.xc-booking-plan-line .xc-status[data-tone="teal"]) .booking-actions .danger-button', '取消預約');
      if (id === 'feedback') return open(c.selector, '.booking-history .booking-actions .primary-button', '確認會談');
    }
    if (screen === 'mentor-income' && ['money-breakdown','transaction-detail'].includes(id)) {
      return open(c.selector, '.xc-transactions tbody button[aria-label$="費用拆解"], .xm-mobile-transactions button[aria-label$="查看明細"]');
    }
    if (screen === 'mentor-plans') {
      if (id === 'bank-required' && scenario === 'plan-paid-no-bank') {
        // The missing-bank fixture guards the unpublished paid row before any change is committed.
        return open(c.selector, '.xm-plan-row:has([data-published="false"]) .fr-plan-actions .fr-switch:has(input:not(:checked))');
      }
      if (['availability-overrides','mentor-date-picker'].includes(id)) {
        const calendar = id === 'mentor-date-picker';
        return {target:calendar ? '.xm-date-popover' : c.selector, prepare(d) {
          if (!d.querySelector('.xm-date-fields')) {
            const toggle = find(d,'.xm-availability-toggle[aria-expanded="false"]');
            const tab = find(d,'.xm-availability-body button[aria-pressed="false"]','特定日期調整');
            (toggle || tab)?.click();
            return false;
          }
          if (calendar && !d.querySelector('.xm-date-popover')) {
            const trigger = find(d,'.xm-date-fields .xm-date-trigger');
            if (!trigger) return false;
            trigger.click();
          }
          return true;
        }};
      }
    }
    if (screen === 'feedback-tip' && scenario === 'tip-feedback' &&
        ['rating','rating-privacy','feedback-tip-fields','contribution-amount'].includes(id)) {
      return {target:c.selector, prepare(d) {
        const dialog = d.querySelector('.feedback-dialog');
        if (!dialog) return false;
        if (dialog.querySelector(c.selector)) return true;
        const yes = find(dialog,'.choice-row label','有進行')?.querySelector('input[name="attended"]');
        if (!yes) return false;
        if (!yes.checked) { yes.click(); return false; }
        const next = find(dialog,'.feedback-actions button','下一步');
        if (!next) return false;
        next.click();
        return true;
      }};
    }
    return fallback();
  };
})();
