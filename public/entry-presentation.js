// Each fixture may name the control, section or dialog that the Hub promises to show.
// Scroll the embedded product only. Keep the Hub toolbar and directory in place.
(() => {
  function scrollParents(target) {
    const doc = target.ownerDocument;
    const parents = [];
    const parentOf = el => el.parentElement || el.getRootNode().host;
    for (let el = parentOf(target); el; el = parentOf(el)) {
      if (el === doc.scrollingElement) break;
      const {overflowX,overflowY} = doc.defaultView.getComputedStyle(el);
      const scrollable = value => /^(auto|scroll|overlay)$/.test(value);
      if (scrollable(overflowY) && el.scrollHeight > el.clientHeight ||
          scrollable(overflowX) && el.scrollWidth > el.clientWidth) parents.push(el);
    }
    if (doc.scrollingElement.scrollHeight > doc.documentElement.clientHeight ||
        doc.scrollingElement.scrollWidth > doc.documentElement.clientWidth) parents.push(doc.scrollingElement);
    return parents;
  }

  function centerComponent(target) {
    const doc = target.ownerDocument;
    const win = doc.defaultView;
    // Header popovers are already anchored. Only scroll their inner lists.
    const popover = target.closest('.identity-menu, .xt-bell-panel');
    for (const scroller of scrollParents(target)) {
      if (popover && (popover === scroller || !popover.contains(scroller))) break;
      const box = target.getBoundingClientRect();
      const root = scroller === doc.scrollingElement;
      const edge = root ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop;
      const height = root ? win.innerHeight : scroller.clientHeight;
      // Sticky product headers can cover targets that are geometrically in view.
      let top = edge + 8;
      if (edge >= 0 && edge < win.innerHeight) {
        const x = Math.max(0, Math.min(win.innerWidth - 1, box.left + box.width / 2));
        for (let el = doc.elementFromPoint(x, edge + 1); el && el !== scroller; el = el.parentElement) {
          if (!el.contains(target) && ['fixed','sticky'].includes(win.getComputedStyle(el).position)) {
            const bottom = el.getBoundingClientRect().bottom;
            if (bottom < edge + height / 2) top = Math.max(top, bottom + 8);
          }
        }
      }
      const bottom = edge + height - 8;
      const outerLeft = root ? 0 : scroller.getBoundingClientRect().left + scroller.clientLeft;
      const width = root ? doc.documentElement.clientWidth : scroller.clientWidth;
      const topDelta = (box.top + box.bottom - top - bottom) / 2;
      const leftDelta = (box.left + box.right - 2 * outerLeft - width) / 2;
      if (Math.abs(topDelta) > 1 || Math.abs(leftDelta) > 1) {
        scroller.scrollBy({top:topDelta, left:leftDelta, behavior:'instant'});
      }
    }
  }

  window.centerHubComponent = centerComponent;
  window.hubEntryRule = function(module, entry) {
    if(entry.component==='onboarding-exit')return {target:'#exitDialog[open], body:has(#wizardForm) [role="dialog"][data-state="open"]',prepare(doc){
      const trigger=entry.screen==='mentor-form'?doc.querySelector('#wizardForm .native-step-actions button:first-child'):doc.querySelector('header.identity-header button.xt-guest-action.header-primary')||doc.querySelector('header.identity-header a[aria-label="X-Talent 首頁"]');if(!doc.querySelector('#wizardForm')||!trigger)return false;trigger.click();return true;
    }};
    if(entry.component==='identity-switch'){
      let asked=0;const visible=(d,q)=>[...d.querySelectorAll(q)].find(node=>node.getClientRects().length&&node.checkVisibility({checkVisibilityCSS:true})&&!node.closest('[hidden],[inert]'));
      return {target:d=>visible(d,'.identity-options'),prepare(doc){
        if(visible(doc,'.identity-options'))return true;
        const b=visible(doc,'.identity-trigger');if(!b)return false;
        if(b.getAttribute('aria-expanded')!=='true'&&performance.now()-asked>240){asked=performance.now();b.click()}
        return !!visible(doc,'.identity-options');
      }};
    }
    if(module==='role-product')return ['mentor-calendar','mentor-form','role-switch','mentor-welcome','mentor-plans','mentor-bookings','mentor-income','mentor-growth','booking-payment','team-support','feedback-tip'].includes(entry.screen)&&!/^step-/.test(entry.scenario)?window.hubMentorEntry(entry):null;
    if (module === 'mentor') return window.hubMentorEntry(entry);
    if (['chat','730','740'].includes(module)) return window.hubChatFeedbackEntry(entry);
    return window.hubLegacyEntry(entry);
  };

  window.presentHubEntry = function(frame, module, entry, done) {
    const doc = frame.contentDocument;
    const rule = window.hubEntryRule(module, {...entry, doc});
    if (!rule) { done(); return () => {}; }
    const controller = new AbortController();
    let timer, prepared = false;
    const deadline = performance.now() + 6500;
    function stop() {
      if (controller.signal.aborted) return;
      controller.abort();
      clearTimeout(timer);
      done();
    }
    for (const type of ['pointerdown','keydown','wheel','touchstart']) {
      doc.addEventListener(type, event => { if (event.isTrusted) stop(); },
        {capture:true, passive:true, signal:controller.signal});
    }
    function advance() {
      if (controller.signal.aborted || frame.contentDocument !== doc) { stop(); return; }
      if (!prepared) prepared = !rule.prepare || rule.prepare(doc);
      const target = prepared && (typeof rule.target === 'function' ? rule.target(doc) : doc.querySelector(rule.target));
      if (target && target.getClientRects().length && doc.defaultView.getComputedStyle(target).visibility !== 'hidden') {
        centerComponent(target);
        stop();
      } else if (performance.now() < deadline) {
        timer = setTimeout(advance, 50);
      } else {
        console.warn('Design Hub entry target unavailable:', entry.screen, entry.scenario);
        stop();
      }
    }
    // Let the product apply its requested breakpoint and mount portals first.
    timer = setTimeout(advance, 35);
    return stop;
  };
})();
