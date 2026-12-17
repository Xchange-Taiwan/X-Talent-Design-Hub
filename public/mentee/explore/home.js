(() => {
  const gallery = document.querySelector('.people-gallery');
  const strip = gallery.querySelector('.people-strip');
  const areas = document.querySelector('.hero-areas');
  const { matchesQuery, profileURL } = window.xtDirectory;
  const previewAll = new URLSearchParams(location.search).get('previewAreas') === 'all';
  for (const term of ['產品設計','軟體開發','產品管理','行銷企劃','資料科學','商務開發','行銷科技']) {
    if (!previewAll && !window.xtMentors.some(person => matchesQuery(person, term))) continue;
    const link = document.createElement('a');
    link.href = 'https://xtalent-explore-proposal.bonny80.chatgpt.site/mentors/?' + new URLSearchParams({q:term}) + '#results';
    link.textContent = term;
    areas.append(link);
  }
  areas.hidden = !areas.childElementCount;
  const people = ['sarah', 'alex', 'zahra', 'jamie', 'emily'].map(id =>
    window.xtMentors.find(person => person.id === id)
  );
  const cards = people.map(person => {
    const card = document.createElement('li');
    card.className = 'portrait-card';
    const link = document.createElement('a');
    link.className = 'person-print';
    link.dataset.mentor = person.id;
    link.href = profileURL(person);
    const photo = new Image();
    photo.width = 780;
    photo.height = 975;
    if (person.id === 'zahra') photo.fetchPriority = 'high';
    photo.src = person.portrait;
    photo.alt = '';
    photo.draggable = false;
    const name = document.createElement('span');
    name.className = 'print-name';
    name.textContent = person.name;
    const meta = document.createElement('span');
    meta.className = 'print-job';
    meta.textContent = person.job;
    name.append(meta);
    const level = document.createElement('span');
    level.className = 'dir-level portrait-level';
    level.dataset.level = person.level;
    level.setAttribute('aria-label', '導師等級 L' + person.level);
    const emblem = new Image();
    emblem.src = '/explore/mentors/level-' + person.level + '.svg';
    emblem.alt = '';
    emblem.width = 20;
    emblem.height = 20;
    level.append(emblem, 'L' + person.level);
    link.append(photo, name, level);
    link.setAttribute('aria-label', '查看 ' + person.name + ' 的導師頁面，' + person.job + '，導師等級 L' + person.level);
    card.append(link);
    strip.append(card);
    return card;
  });

  const compact = matchMedia('(max-width:640px)');
  let active = 2;
  function turn(step) {
    active = (active + step + cards.length) % cards.length;
    const half = Math.floor(cards.length / 2);
    cards.forEach((card, i) => {
      const position = (i - active + cards.length + half) % cards.length - half;
      card.dataset.position = position;
      card.firstElementChild.tabIndex = compact.matches && position !== 0 ? -1 : 0;
      card.inert = compact.matches && Math.abs(position) > 1;
    });
    gallery.querySelector('.people-status').textContent = people[active].name;
  }
  turn(0);
  compact.addEventListener('change', () => turn(0));
  for (const button of gallery.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => turn(Number(button.dataset.step)));
  }
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const focused = event.target.closest('.portrait-card');
    if (focused) active = cards.indexOf(focused);
    turn(event.key === 'ArrowLeft' ? -1 : 1);
    if (focused) cards[active].firstElementChild.focus({preventScroll:true});
  });
  let touch;
  let ignoreActivation = false;
  strip.addEventListener('pointerdown', event => {
    ignoreActivation = false;
    if (event.pointerType !== 'mouse' && event.isPrimary) touch = {x:event.clientX, y:event.clientY};
  });
  strip.addEventListener('pointercancel', () => { touch = null });
  strip.addEventListener('pointerup', event => {
    if (!touch) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      ignoreActivation = true;
      turn(dx < 0 ? 1 : -1);
    }
  });
  strip.addEventListener('click', event => {
    if (ignoreActivation && event.detail) event.preventDefault();
    ignoreActivation = false;
  }, true);

})();
