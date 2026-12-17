// The React mentor screen and the standalone onboarding shell share this card.
const roles = {
  mentor: { title: '導師', english: 'Mentor', next: '開放可預約時段', action: '設定時段', symbol: 'calendar' },
  mentee: { title: '學員', english: 'Mentee', next: '接下來找一位導師聊聊吧', action: '開始尋找導師', symbol: 'search' }
};

const shapes = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  flip: '<path d="M3 11a9 9 0 1 1 2.7 7M3 4v7h7"/>'
};

function icon(name, size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}

function escape(value = '') {
  return String(value).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
}

export function memberCardFaces(data) {
  const role = roles[data.role];
  const edit = data.role === 'mentee' ? '<span class="member-flip-help">點卡片翻面</span>' : data.editHref
    ? `<a href="${escape(data.editHref)}" class="xt-member-card__edit">編輯資料</a>`
    : '<button type="button" class="xt-member-card__edit">編輯資料</button>';
  const meta = [data.location && icon('pin', 14) + escape(data.location), data.experience && escape(data.experience)].filter(Boolean);
  return `<div class="xt-member-card__rotator" data-back="false">
    <div class="xt-member-card__face xt-member-card__front">
      <button type="button" class="xt-member-card__flip-area" aria-label="翻至${role.title}卡背面">
        <span class="xt-member-card__cover">
          <img class="xt-member-card__logo" src="${escape(data.logo)}" alt="X-Talent">
          <span class="xt-member-card__badge">${role.english.toUpperCase()}</span>
          <span class="xt-member-card__flip-hint" aria-hidden="true">${icon('flip', 16)}</span>
        </span>
        <span class="xt-member-card__portrait"><img src="${escape(data.avatar)}" alt=""></span>
        <span class="xt-member-card__identity"><strong>${escape(data.name)}</strong>${data.job ? `<span>${escape(data.job)}</span>` : ''}${data.company ? `<small>at ${escape(data.company)}</small>` : ''}</span>
        ${data.about ? `<span class="fr-member-about">${escape(data.about)}</span>` : ''}
        ${data.services?.length ? `<span class="fr-member-services">${data.services.slice(0, 3).map(escape).join(' · ')}</span>` : ''}
        ${data.skills?.length ? `<span class="xt-member-card__skills">${data.skills.slice(0, 3).map(skill => `<span>${escape(skill)}</span>`).join('')}</span>` : ''}
        ${meta.length ? `<span class="xt-member-card__meta">${meta.join('<span>·</span>')}</span>` : ''}
      </button>
      <div class="xt-member-card__actions">${edit}</div>
    </div>
    <button type="button" class="xt-member-card__face xt-member-card__back" aria-label="翻至${role.title}卡正面" aria-hidden="true" disabled>
      <span class="xt-member-card__orbit" aria-hidden="true"></span><img src="${escape(data.logo)}" alt="X-Talent">
      <span class="xt-member-card__back-copy">${data.role === 'mentor' ? '<span class="member-back-kicker">WELCOME TO X-TALENT</span><strong>很高興，有你一起</strong><span class="member-back-note">讓經驗成為連結，陪伴下一段成長</span>' : '<strong>歡迎成為<br>X-Talent 學員</strong>'}</span>
      <span class="xt-member-card__back-footer">X-Talent ${role.english}${icon('flip', 16)}</span>
    </button>
  </div>`;
}

export function bindMemberCard(card, { preview = true, initialBack = false, onEdit, onFaceChange } = {}) {
  const rotator = card.querySelector('.xt-member-card__rotator');
  const front = card.querySelector('.xt-member-card__front');
  const frontButton = card.querySelector('.xt-member-card__flip-area');
  const edit = card.querySelector('.xt-member-card__edit');
  const back = card.querySelector('.xt-member-card__back');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let timer;

  function showFace(showBack, moveFocus = false) {
    // Release focus before making the old face inert; native controls retain
    // their own edit/navigation actions independently of the flip target.
    const target = showBack ? back : frontButton;
    rotator.dataset.back = String(showBack);
    target.disabled = false;
    (showBack ? back : front).inert = false;
    (showBack ? back : front).removeAttribute('aria-hidden');
    if (moveFocus) target.focus({ preventScroll: true });
    front.inert = showBack;
    back.inert = !showBack;
    front.setAttribute('aria-hidden', String(showBack));
    back.setAttribute('aria-hidden', String(!showBack));
    frontButton.disabled = showBack;
    back.disabled = !showBack;
    onFaceChange?.(showBack ? 'back' : 'front');
  }

  const showcase = preview && !initialBack && !motion.matches;
  showFace(initialBack || showcase);
  if (showcase) {
    timer = setTimeout(() => {
      timer = undefined;
      if (card.isConnected) showFace(false);
    }, 720);
  }
  const cancelPreview = () => { clearTimeout(timer); timer = undefined; };
  card.addEventListener('pointerdown', cancelPreview, options);
  card.addEventListener('focusin', cancelPreview, options);
  motion.addEventListener('change', () => {
    if (motion.matches && timer) { cancelPreview(); showFace(false); }
  }, options);
  frontButton.addEventListener('click', () => showFace(true, true), options);
  back.addEventListener('click', () => showFace(false, true), options);
  if (onEdit && edit) edit.addEventListener('click', onEdit, options);
  return () => { clearTimeout(timer); controller.abort(); };
}

export function memberNextAction(role, href) {
  const { next, action, symbol } = roles[role];
  const control = href
    ? `<a class="member-next-button" href="${escape(href)}">${action}</a>`
    : `<button class="member-next-button" type="button">${action}</button>`;
  return `<div class="xt-status-row member-next-row">
    <span class="xt-status-row__icon member-next-icon" aria-hidden="true">${icon(symbol, 20)}</span>
    <div class="xt-status-row__body"><h2 class="xt-status-row__title member-next-title">${next}</h2></div>
    <div class="xt-status-row__end">${control}</div>
  </div>`;
}
