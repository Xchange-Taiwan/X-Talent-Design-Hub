// System contracts describe the design role of each component, independently of how
// an imported prototype spells its local CSS variables. Story links point to the
// matching component, state, or parent example and retain that distinction.
(() => {
  const data = window.HUB_DATA;
  const map = window.HUB_COMPONENT_MAP;
  const stories = window.HUB_STORY_REFERENCES;
  const families = {
    action: ['主要操作', 'action-primary-bg action-primary-fg action-primary-hover action-primary-active action-primary-text-shadow action-outline-fg action-outline-border action-radius action-radius-lg action-height action-height-lg action-min-width action-padding-x action-padding-x-sm action-font-weight action-font-size action-font-size-lg action-line-height action-line-height-lg action-disabled-bg action-disabled-fg line-control focus'],
    secondary: ['輔助操作', 'action-neutral-bg action-neutral-fg action-neutral-hover action-neutral-active action-radius action-height action-font-size action-font-weight radius-pill'],
    cancellation: ['取消預約', 'action-cancel-bg action-neutral-fg action-cancel-hover action-neutral-active action-height action-radius'],
    decline: ['婉拒預約', 'action-danger-subtle-bg action-danger-subtle-fg action-danger-subtle-hover action-danger-subtle-active action-height action-radius'],
    removal: ['刪除操作', 'action-danger-subtle-bg action-danger-subtle-fg action-danger-subtle-hover action-danger-subtle-active'],
    checkbox: ['勾選框', 'checkbox-fill checkbox-mark focus'],
    reservation: ['預約卡畫布與版面', 'page-canvas booking-page-gutter booking-card-gap booking-card-padding booking-card-shadow space-8 action-radius-lg'],
    strip: ['圖示狀態列', 'status-row-bg status-row-icon status-row-fg'],
    feature: ['重點標籤', 'feature-badge-bg feature-badge-fg feature-badge-shadow feature-badge-font-size feature-badge-weight feature-badge-height feature-badge-min-width feature-badge-letter-spacing radius-pill'],
    control: ['一般操作', 'fg-secondary border radius-control focus'],
    bookmark: ['收藏書籤', 'surface fg-secondary brand-ink brand-subtle radius-card action-height space-4 mentor-card-shadow focus'],
    field: ['表單欄位', 'radius-control field-bg field-border field-label-gap field-dialog-label-gap field-group-gap space-2 fg fg-muted focus danger'],
    bookingCalendar: ['預約日期與時段', 'brand-100-hsl brand-300-hsl fg surface surface-muted border fg-disabled action-primary-bg action-primary-fg radius-control radius-pill control-height space-8 focus'],
    profileNotice: ['學員資料未完成浮動通知', 'surface fg border space-6 focus'],
    bookingNotice: ['一般預約提醒', 'surface fg border space-6'],
    choice: ['選取狀態', 'brand-ink brand-subtle border focus'],
    rating: ['評分', 'rating-on rating-off focus'],
    content: ['文字層級', 'fg fg-secondary fg-muted'],
    card: ['卡片', 'surface border radius-card'],
    mentorCard: ['導師卡', 'mentor-card-shadow radius-card radius-inset surface border fg fg-secondary mentor-card-meta-ink'],
    mentorPortrait: ['搜尋與收藏導師卡', 'mentor-card-photo-inset mentor-card-copy-gap mentor-card-body-ink space-2 space-4 space-6 action-height brand-ink'],
    list: ['清單與分隔', 'surface border fg-secondary'],
    badge: ['標籤', 'brand-ink brand-subtle radius-pill'],
    industryTag: ['產業 hashtag', 'brand-ink space-3'],
    welcomeTag: ['品牌淺青標籤', 'brand-weak brand-ink border fg-secondary'],
    directoryTag: ['導師卡主題膠囊', 'surface-hover fg radius-pill profile-tag-font-size profile-tag-line-height space-1 space-2'],
    historyStatus: ['預約歷史狀態', 'space-1 space-2 fg-secondary'],
    reviewed: ['已評價', 'space-1 space-2 surface-hover fg-secondary'],
    sponsored: ['已贊助', 'space-1 space-2 brand-50-hsl fg-secondary'],
    profileTag: ['個人頁唯讀標籤', 'profile-tag-font-size profile-tag-line-height profile-tag-min-height space-2 space-3 profile-tag-radius brand-100-hsl brand-ink surface border fg-secondary'],
    status: ['狀態回饋', 'success warning danger info'],
    dialog: ['對話視窗', 'surface radius-dialog overlay shadow-dialog focus'],
    feedback: ['會談回饋視窗', 'surface feedback-radius scrim-feedback blur-feedback shadow-feedback focus'],
    notice: ['浮動通知', 'surface fg brand-ink border radius-control shadow-toast'],
    avatar: ['頭像', 'avatar-background-hsl avatar-border-hsl avatar-overlay-hsl'],
    popover: ['浮動面板', 'surface border radius-control shadow-popover focus'],
    nav: ['導覽與分頁', 'fg-secondary border brand-ink focus'],
    siteHeader: ['網站頁首', 'header-font header-height header-height-compact header-inset header-inset-compact header-gap header-nav-gap header-nav-font-size header-logo-width header-logo-width-compact header-logo-width-small'],
    role: ['身分識別', 'role-mentee-ink role-mentee-tint role-mentee-ring role-mentor-ink role-mentor-tint role-mentor-ring'],
    unread: ['未讀訊息', 'unread'],
    chat: ['對話訊息', 'chat-bubble-own fg-secondary'],
    chart: ['圖表資料', 'chart-primary chart-secondary fg-muted border'],
    art: ['品牌圖像色階', 'brand-subtle brand-ink'],
    muted: ['載入與輔助資訊', 'surface-subtle fg-muted'],
  };
  const idsByFamily = {
    action: 'onboarding-navigation completion-actions button guest-header hero feedback queue booking booking-actions booking-setup-action booking-selection pool-search edit-header editor-save-bar contribution-checkout support-amount-dialog dual-track-section payment-fields milestone-editor bank-verification report-login growth-getting-started frontend-signin frontend-signup frontend-forgot frontend-reset frontend-verify frontend-verified frontend-reset-done',
    secondary: 'context-action owner-plan-manage booking-contact booking-actions editor-save-bar edit-header',
    cancellation: 'booking-actions booking-reason-input',
    decline: 'booking-actions booking-reason-input',
    removal: 'remove-action message-actions',
    checkbox: 'checkbox',
    reservation: 'reservation booking-actions booking-contact reservation-details reservation-plan reservation-answers',
    strip: 'status-row booking-setup-action hold-countdown',
    feature: 'plan-availability',
    control: 'context-action favorite-toggle message-actions chat-mobile-entry booking-contact feedback-edit milestone-actions experience-rows expandable-review booking-refund payment-rules plan-list-row booking-form favorite-login mentor-booking opening-suggestions composer-counter dual-track-section report-login report-teaser milestone-privacy profile-empty favorites-empty pool-empty ledger-empty growth-error growth-getting-started frontend-mentee-card',
    bookmark: 'favorite-toggle',
    field: 'onboarding-fields input textarea chip booking-form questionnaire-fields receipt-email plan-editor plan-questions bank-verification contribution-amount feedback-tip-fields edit-name links-editor conversation-search chat-composer milestone-editor payment-fields question-type question-select support-message pool-search gallery-question-type job-experience education inline-validation booking-reason-input mentor-select mentor-date-picker frontend-signin frontend-signup frontend-forgot frontend-reset',
    choice: 'chip compact-picker direction-tabs mentor-filter pool-filters pool-popular-jobs payment-method payment-consent plan-schedule availability-grid availability-overrides shared-availability-editor contribution-amount milestone-types avatar-chooser gallery-question-type mentor-guidelines watched-positions schedule-legend',
    rating: 'rating feedback',
    content: 'profile quote member avatar profile-experience mentor-profile mentor-reviews mentor-summary mentee-summary hours-ledger revenue-metrics revenue-overview transaction-list money-breakdown payout-record reservation-plan reservation-answers private-reason order-summary contribution-summary first-conversation thread-date growth-identity growth-stats growth-report-sheet report-identity edit-name editable-avatar social-links booking-setup-action frontend-verify frontend-verified frontend-forgot-sent frontend-reset-done profile-empty plan-preview chat-files attachment-draft',
    card: 'onboarding-stepper favorite-card reservation member quote booking mentor-booking pool-card booking-plan-card mentor-recommendations order-summary booking-outcome service-stats plan-preview threshold-card revenue-metrics recent-transactions bank-account-row contribution-summary watched-positions profile-empty growth-identity growth-stats skill-map growth-getting-started report-teaser dual-track-section report-login mentor-summary mentee-summary frontend-mentee-card frontend-forgot-sent frontend-reset frontend-reset-done',
    mentorCard: 'pool-card favorite-card mentor-recommendations',
    mentorPortrait: 'pool-card favorite-card',
    list: 'chat-list mentor-reviews favorites-empty hours-ledger recent-transactions transaction-list payout-record plan-list-row watched-positions social-links reservation-details reservation-plan reservation-answers private-reason profile-experience journey-timeline journey-tasks first-conversation opening-suggestions chat-history-loading chat-list-state hours-adjustment schedule-legend growth-report-sheet',
    industryTag: 'profile-industries',
    directoryTag: 'mentor-card-tag',
    badge: 'level-badge level-popover status-pill chip',
    historyStatus: 'booking-history-status',
    reviewed: 'reviewed-badge',
    sponsored: 'sponsored-badge',
    profileTag: 'profile-tags',
    welcomeTag: 'mentee-welcome-brand-card',
    status: 'toast hold-countdown processing-indicator payout-record bank-verification payment-result contribution-failure contribution-thanks account-status hours-adjustment unavailable-room status-pill auto-cancel-notice inline-validation booking-refund frontend-verified',
    dialog: 'favorite-login booking-selection level-rules bank-required contribution-thanks avatar-chooser milestone-editor transaction-detail identity-confirmation support-amount-dialog leave-editor-dialog pool-filters',
    feedback: 'feedback queue',
    notice: 'toast',
    bookingCalendar: 'calendar-slots',
    bookingNotice: 'role-booking-notice',
    profileNotice: 'profile-completion-notice',
    avatar: 'avatar avatar-policy avatar-chooser editable-avatar identity-trigger report-identity mentor-profile growth-identity',
    popover: 'account-menu chat-notification level-popover rule-hint message-actions mentor-date-picker rating-privacy',
    nav: 'header guest-header favorites-header mentor-header notification-bell editor-nav booking-tabs period-control chat-unread',
    siteHeader: 'guest-header favorites-header mentor-header',
    role: 'identity-trigger identity-switch identity-confirmation mentor-header',
    unread: 'notification-bell identity-trigger chat-unread conversation-search chat-list chat-mobile-entry',
    chat: 'chat-thread chat-files attachment-draft',
    chart: 'revenue-trend revenue-sources revenue-overview threshold-marker skill-map dashboard-stats period-bars level-progress growth-activity',
    art: 'commerce-art income-metric-art dashboard-metric-art level-badge level-roadmap level-progress threshold-card report-identity booking-outcome',
    muted: 'growth-loading growth-error ledger-empty chat-history-loading chat-list-state pool-empty avatar-policy thread-date attachment-draft composer-counter payment-rules bank-account-row rating-privacy support-message',
  };

  // Explicit comparisons to particular stories. A story for a larger container
  // is useful evidence of the subcomponent, but does not make it a separate story.
  const variants = {
    button: ['Button','primary-states'],
    toast: ['Toast','default'],
    chip: ['CompactCategoryPicker', 'selected-services'],
    'profile-tags': ['ProfileBadgeSection', 'mentor-services'],
    'account-menu': ['UserDropdown', 'mentee-session'],
    'guest-header': ['Header', 'guest-state'],
    'favorites-header': ['Header', 'mentor-session'],
    'favorites-empty': ['FavoritesPageUI', 'empty-state'],
    'mentor-card-tag': ['Tag','default'],
    'pool-card': ['MentorCard','default'],
    'favorite-card': ['MentorCard','bookmarked'],
    'pool-search': ['MentorPoolSearchBar','default'],
    'pool-popular-jobs': ['PopularPositionChips','desktop-trimmed'],
    'pool-filters': ['MentorFilterDropdown'],
    'profile-experience': ['ExperienceSection','work-section-filled'],
    'direction-tabs': ['MenteePreferenceSection','editor-counts-and-required'],
    'frontend-mentee-card': ['MenteeWelcomeFlipCard','front-face'],
    'mentee-welcome-brand-card': ['MenteeWelcomeFlipCard','many-interests'],
    'editable-avatar': ['AvatarUpload'],
    'edit-header': ['EditPageHeader'],
    'role-booking-notice': ['Toast','default'],
    'profile-completion-notice': ['Toast','default'],
    'calendar-slots': ['ScheduleSlotList','interactive-selection'],
    'question-type': ['Select'],
    'question-select': ['Select'],
    'mentor-select': ['Select'],
    'mentor-date-picker': ['Popover'],
    'rule-hint': ['Popover'],
    'leave-editor-dialog': ['ConfirmDialog'],
    'expandable-review': ['MentorFeedbackSection','with-long-expandable-reviews'],
    'feedback-edit': ['MeetingFeedbackDialog','edit-mode-prefilled-open'],
    reservation: ['ReservationCard','history-completed'],
    'booking-history-status': ['ReservationStatusBadge','reject'],
    'booking-tabs': ['ReservationDashboard','mentor-view'],
    'private-reason': ['ReservationList','cancelled-history-with-reason'],
    'auto-cancel-notice': ['ReservationList','system-auto-cancelled-history-list'],
    'period-control': ['Tabs'],
    'booking-reason-input': ['ReservationReasonDialog','cancel'],
    'pool-empty': ['MentorPoolUI','empty-no-results'],
    'mentor-profile': ['ProfilePageUI','mentor-visitor-view'],
    'inline-validation': ['Fields','text-field-validation-error'],
    'frontend-forgot': ['AuthFormInput'],
    'frontend-reset': ['AuthCard'],
    'frontend-reset-done': ['AuthMessageCard'],
    'mentor-header': ['Header','mentor-session'],
  };
  const storyCases = {
    queue:['MeetingFeedbackDialog','multi-session-queue-open'],
    feedback:['MeetingFeedbackDialog','step-attendance-open'],
    'mentor-guidelines':['MentorGuidelinesCard','default-collapsed'],
    'frontend-forgot-sent':['AuthMessageCard','email-notification-sent'],
  };
  const parts = {
    'booking-setup-action': 'status-row button',
    'hold-countdown': 'status-row',
    'mentor-booking': 'booking-plan-card owner-plan-manage',
    'owner-plan-manage': 'context-action',
    reservation: 'booking-history-status reviewed-badge sponsored-badge booking-contact booking-actions',
    'booking-contact': 'context-action',
    'pool-search': 'input button',
    'pool-card': 'level-badge favorite-toggle mentor-card-tag',
    'favorite-card': 'level-badge favorite-toggle mentor-card-tag',
    'receipt-email': 'input',
    'mentor-guidelines': 'checkbox',
    'payment-consent': 'checkbox',
    'edit-header': 'button',
    'guest-header': 'button',
    'mentor-header': 'identity-trigger identity-switch notification-bell',
    'mentor-profile': 'mentor-summary level-badge',
    'booking-plan-card': 'button',
    'booking-selection': 'calendar-slots questionnaire-fields button',
    'payment-fields': 'payment-method receipt-email',
    'contribution-checkout': 'payment-fields contribution-summary payment-consent',
    'payment-method': 'commerce-art',
    'feedback-tip-fields': 'contribution-amount support-message',
    'support-amount-dialog': 'contribution-amount support-message',
    'reservation-details': 'reservation-plan reservation-answers private-reason',
    'chat-thread': 'thread-date chat-composer',
    'chat-composer': 'attachment-draft composer-counter',
    'revenue-overview': 'threshold-card revenue-metrics revenue-trend revenue-sources',
    'threshold-card': 'threshold-marker commerce-art',
    'shared-availability-editor': 'availability-grid availability-overrides',
    'growth-activity': 'period-control period-bars',
  };
  const catalog = {
    existing: '既有元件', variant: '既有延伸', pattern: 'Hub 新設計', reference: '設計對照', unverified: '待核對',
  };
  const componentFamilies = new Map();
  for (const [family, ids] of Object.entries(idsByFamily)) {
    for (const id of ids.split(' ')) {
      if (!componentFamilies.has(id)) componentFamilies.set(id, []);
      componentFamilies.get(id).push(family);
    }
  }
  function storyEvidence(pair) {
    if (!pair) return null;
    const [name, state] = pair, base = stories[name];
    if (!base) throw Error('Unknown Storybook component '+name);
    const id = state ? base.split('--')[0]+'--'+state : base;
    return {name, url:data.storybook+'?path=/story/'+encodeURIComponent(id)};
  }
  for (const c of data.components) {
    const reference = !c.screens.length;
    const variant = storyEvidence(variants[c.id]);
    const story = variant || storyEvidence(storyCases[c.id]) || map.existing[c.id];
    let origin = 'unverified';
    if (reference) origin = 'reference';
    else if (variant) origin = 'variant';
    else if (story) origin = 'existing';
    else if (map.newDesigns[c.id] && c.screens.length && c.rules.length && (c.sourceUrl || c.code || c.changes.length)) origin = 'pattern';
    const roles = componentFamilies.get(c.id) || [];
    c.system = {
      origin, label:catalog[origin], story,
      roles,
      tokens:[...new Set(roles.flatMap(role => families[role][1].split(' ').map(name => '--ds-'+name)))],
      parts: (parts[c.id] || '').split(' ').filter(Boolean),
    };
  }
  window.HUB_SYSTEM_FAMILIES = Object.fromEntries(Object.entries(families).map(([key,[label]]) => [key,label]));
})();
