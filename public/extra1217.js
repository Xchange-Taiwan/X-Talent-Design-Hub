// Load after the catalog and entry rules, before hub.js. No changes to the product fixtures.
(() => {
  const previous = window.hubEntryRule;
  const component = id => window.HUB_DATA.components.find(c => c.id === id);
  const visible = (doc, selector) => [...doc.querySelectorAll(selector)].find(el =>
    el.getClientRects().length && !el.closest('[hidden],[inert]') && doc.defaultView.getComputedStyle(el).visibility !== 'hidden');
  const welcome = '.xt-member-card__rotator[data-back="false"] .xt-member-card__front button.xt-member-card__edit';
  const toast = '.xc-booking-role-toast[data-state="open"]';
  const dialog = '[role="dialog"][data-state="open"]:has(button.bg-status-error-default)';
  const validation = '#mentor-name-error .xt-inline-error[role="alert"]';
  const failed = '.message-actions.is-failed .message-action-trigger[data-message-action="failed"]';
  const menu = '.message-menu[role="menu"][data-state="open"]:not(.role-menu)';
  const draft = '.composer-area .attachment-drafts';
  const chatEntry = '.chat-fab,body:has(.chat-fab) .hub-chat-account header.identity-header .fr-message-entry';

  const action = component('context-action');
  action.selector += ',' + welcome;
  action.rules = ['導師歡迎頁的「編輯資料」位於名片正面，使用純文字按鈕。其他畫面的圖示文字按鈕採中性膠囊底色，游標移入時加深。'];
  Object.assign(component('role-booking-notice'), {selector:toast, hint:'以導師身分點「選擇方案」，即可查看切換身分的提醒。'});
  for (const id of ['leave-editor-dialog','inline-validation']) {
    const c = component(id);
    // From the full catalog, open the registered example, not mentor onboarding step 1.
    if (c.screens.includes('mentee-edit')) c.screens = ['mentee-edit', ...c.screens.filter(s => s !== 'mentee-edit')];
  }
  Object.assign(component('leave-editor-dialog'), {selector:dialog, hint:'修改姓名後點「取消」，即可查看離開前的確認視窗。'});
  Object.assign(component('inline-validation'), {selector:'.xt-inline-error,[aria-invalid="true"]:not(#mentor-display-name)', hint:'清空姓名後點「儲存變更」，即可查看必填提示。'});
  Object.assign(component('message-actions'), {selector:menu, rules:['開啟傳送失敗的訊息選單，可選擇「重新傳送」或「刪除」。']});
  const attachment = component('attachment-draft');
  attachment.selector = draft;
  attachment.examples.chat = 'drafts'; // attachments-3 shows files already sent.
  if (attachment.sourceUrl) attachment.sourceUrl = attachment.sourceUrl.replace('scene=attachments-3','scene=drafts');
  Object.assign(component('chat-mobile-entry'), {selector:chatEntry, rules:['手機版從右下角的浮動按鈕進入聊聊；桌機版從頁首的聊聊圖示進入。']});

  // These actions run only on a fresh preview requested for this component. The original
  // presenter owns retries, cancellation on user input, scrolling and inspection mode.
  function reveal(target, trigger, activate = button => button.click()) {
    return {target, prepare(doc) {
      if (visible(doc, target)) return true;
      const button = visible(doc, trigger);
      if (!button || button.disabled) return false;
      activate(button, doc.defaultView);
      return true;
    }};
  }
  function editExample(leave) {
    const target = leave ? dialog : validation;
    let changed = false;
    return {target, prepare(doc) {
      if (visible(doc, target)) return true;
      const field = visible(doc, '#mentor-editor-form #mentor-display-name');
      if (!field || field.disabled) return false;
      if (!changed) {
        const win = doc.defaultView;
        const value = leave ? (field.value === '小安' ? '小涵' : '小安') : '';
        Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(field, value);
        field.dispatchEvent(new win.Event('input', {bubbles:true}));
        changed = true;
        return false; // let the editor update its dirty state before clicking Cancel
      }
      if (!leave && field.value !== '') return false;
      const button = visible(doc, leave ? '#mentor-editor-form [data-role-profile-action="ghost"]' : 'button[type="submit"][form="mentor-editor-form"]');
      if (!button || button.disabled) return false;
      button.click();
      return true;
    }};
  }
  window.hubEntryRule = function(module, entry) {
    const {screen,scenario,component:id} = entry;
    if (screen === 'mentor-welcome' && scenario === 'welcome' && id === 'context-action') return {target:welcome};
    if (screen === 'public-profile' && scenario === 'public-mentor' && id === 'role-booking-notice')
      return reveal(toast, '.xc-plan-rail .xc-plan-card button:not(:disabled)');
    if ((screen === 'mentee-edit' && scenario === 'default') || (screen === 'mentor-form' && scenario === 'owner-edit')) {
      if (id === 'leave-editor-dialog') return editExample(true);
      if (id === 'inline-validation') return editExample(false);
      if (id === 'toast' && screen === 'mentor-form') return {...editExample(false),target:'.xt-toast.xt-toast-error'};
    }
    if (screen === 'chat') {
      if (id === 'message-actions' && scenario === 'failure')
        return reveal(menu, failed, (button, win) => button.dispatchEvent(new win.PointerEvent('pointerdown',
          {bubbles:true, cancelable:true, button:0, pointerType:'mouse'})));
      if (id === 'attachment-draft' && scenario === 'drafts') return {target:draft};
      if (id === 'chat-mobile-entry' && scenario === 'mobile-entry') return {target:doc => visible(doc, chatEntry)};
    }
    return previous.apply(this, arguments);
  };
})();
