(() => {
  const root = document.getElementById('home-details');
  if (!root) return;

  const testimonials = [
  {
    "name": "Carolina",
    "paragraphs": ["剛畢業時，我對下一步的方向很迷惘", "透過 XChange 與不同領域的前輩進行 Coffee Chat 後，我更了解產業的實際樣貌，也重新整理了自己的求職策略", "這些真誠的交流，讓我在職涯起步時少走了許多彎路"]
  },
  {
    "name": "Leona",
    "paragraphs": ["過去投遞履歷時，我常常收不到回覆，也不知道問題出在哪裡", "XChange 的前輩從招募者的角度給了我具體建議，幫助我重新梳理經歷與成果", "調整之後，我不只獲得更多面試機會，也更有信心說出自己的價值"]
  },
  {
    "name": "Amy",
    "paragraphs": ["想跨領域轉職時，最困難的是不知道該從哪裡開始", "透過 XChange，我認識了已經走過相似歷程的前輩，從能力準備、作品集到面試方向，都得到非常實際的分享", "原本模糊的想法，也逐漸變成可以執行的行動計畫"]
  },
  {
    "name": "Stacy",
    "paragraphs": ["在 XChange 的交流中，前輩不只分享面試技巧，也陪我釐清自己真正想追求的工作環境", "這讓我在面試時不再只是努力回答問題，而是能更有方向地呈現自己，並判斷一份工作是否真的適合我"]
  },
  {
    "name": "Tommy",
    "paragraphs": ["網路上雖然有很多職涯資訊，但真正和業界工作者對話，帶來的理解完全不同", "透過 XChange，我聽見第一線的工作經驗，也更清楚不同職位需要的能力", "每一次交流，都讓我離理想的職涯更近一步"]
  },
  {
    "name": "Roger",
    "paragraphs": ["對我來說，XChange 最珍貴的不只是提供建議，而是創造了真誠連結的機會", "一次 Coffee Chat 可能帶來新的觀點、一位願意支持你的前輩，甚至開啟意想不到的合作", "謝謝 XChange，讓職涯探索不再是一個人的旅程"]
  }
];
  const services = [
    {title:['產業洞見','線上分享'], art:'method-insight-v16.svg'},
    {title:['職涯心法','座談會'], art:'method-roundtable-v16.svg', action:'認識社群', href:'https://xtalent-explore-proposal.bonny80.chatgpt.site/about/'},
    {title:['找到適合','你的導師'], art:'method-match-v16.svg', action:'尋找導師', href:'https://xtalent-explore-proposal.bonny80.chatgpt.site/mentors/'},
    {title:['一對一','深度交流'], art:'method-conversation-v16.svg', action:'尋找導師', href:'https://xtalent-explore-proposal.bonny80.chatgpt.site/mentors/'}
  ];
  const paths = {
    next:'m10 6 6 6-6 6', previous:'m14 6-6 6 6 6', arrow:'M5 12h14M12 5l7 7-7 7'
  };
  function icon(key) {
    return '<svg'+(key==='arrow'?' class="cta-arrow"':'')+' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
  }
  const assets = '/explore/assets/';
  root.innerHTML = `
    <section class="home-section hd-services" id="exchange-methods" aria-labelledby="hd-services-title">
      <div class="wrap">
      <h2 class="home-section-title" id="hd-services-title"><span>從聽前輩分享</span><br><span>到和導師<strong>一對一聊職涯</strong></span></h2>
      <div class="hd-method-board">
        <ul class="hd-method-grid">
          ${services.map(({title,art,action,href}) => `<li>
            ${href ? `<a class="hd-method-card" href="${href}" aria-label="${title.join('')}，${action}">` : '<div class="hd-method-card">'}
              <h3><span>${title[0]}</span><span>${title[1]}</span></h3>
              <span class="hd-method-art"><img class="hd-method-object" src="${assets}${art}" alt="" width="200" height="180" loading="lazy" decoding="async"></span>
              ${href ? `<span class="hd-method-action">${action}${icon('arrow')}</span></a>` : '</div>'}
          </li>`).join('')}
        </ul>
      </div>
      </div>
    </section>
    <section id="join-roles" class="home-section hd-tracks" aria-labelledby="hd-tracks-title">
      <div class="wrap">
      <h2 class="home-section-title" id="hd-tracks-title"><span>向前輩學</span><br><span><strong>為後輩帶路</strong></span></h2>
      <div class="hd-role-links">
        <a class="hd-role-link hd-mentee-link" data-hd-role="mentee">
          <div class="hd-role-label">
            <h3>找到方向，<br>踏出下一步</h3>
            <p>找到懂你目標的導師，聊聊職涯難題。</p>
            <strong class="hd-role-action"><span>成為學員</span>${icon('arrow')}</strong>
          </div>
          <img class="hd-role-portrait" src="/explore/assets/role-v8-mentee.webp" alt="" width="640" height="640" loading="lazy" decoding="async">
        </a>
        <a class="hd-role-link hd-mentor-link" data-hd-role="mentor">
          <div class="hd-role-label">
            <h3>讓經驗成為<br>他人的起點</h3>
            <p>分享實戰經驗，陪學員探索職涯。</p>
            <strong class="hd-role-action"><span>成為導師</span>${icon('arrow')}</strong>
          </div>
          <img class="hd-role-portrait" src="/explore/assets/role-v8-mentor.webp" alt="" width="640" height="640" loading="lazy" decoding="async">
        </a>
      </div>
      </div>
    </section>
    <section class="home-section hd-section hd-voices" aria-labelledby="hd-voices-title" aria-roledescription="輪播">
      <div class="wrap">
      <div class="home-section-heading"><h2 class="home-section-title" id="hd-voices-title">聽聽<strong>學員怎麼說</strong></h2>
        <div class="home-section-tools hd-carousel-actions">
          <button type="button" data-hd-prev aria-controls="hd-quote-track" aria-label="上一則分享">${icon('previous')}</button>
          <button type="button" data-hd-next aria-controls="hd-quote-track" aria-label="下一則分享">${icon('next')}</button>
        </div>
      </div>
      <div id="hd-quote-track" class="hd-quote-track" tabindex="0" aria-label="使用者分享" role="group">${testimonials.map(({name, paragraphs}, index) => `<figure class="hd-quote"><figcaption><img src="${assets}${index === 0 ? 'slider_carolina.webp' : 'testimonial_' + (index + 1) + '.webp'}" width="48" height="48" alt="" loading="lazy"><span>${name}</span></figcaption><blockquote>${paragraphs.map(line => `<p>${line}。</p>`).join('')}</blockquote></figure>`).join('')}</div>
      <div class="hd-quote-pages" role="group" aria-label="選擇使用者分享">${testimonials.map(({name}, i) => `<button type="button" aria-label="第 ${i + 1} 則，${name}" aria-controls="hd-quote-track" data-hd-page="${i}"></button>`).join('')}</div>
      <div class="hd-voice-footer"><span role="status" data-hd-position></span><a class="button" href="https://xtalent-explore-proposal.bonny80.chatgpt.site/mentors/">尋找導師${icon('arrow')}</a></div>
      </div>
    </section>`;
  root.addEventListener('error', event => {
    const photo = event.target;
    if (photo instanceof HTMLImageElement && photo.getAttribute('src') === assets + 'slider_carolina.webp') {
      photo.src = assets + 'testimonial_1.webp';
    }
  }, true);

  const mentee = root.querySelector('[data-hd-role="mentee"]');
  const mentor = root.querySelector('[data-hd-role="mentor"]');
  function updateRoles() {
    const account = window.xtRole();
    mentee.href = account === 'guest' ? window.xtHub('signup') : 'https://xtalent-explore-proposal.bonny80.chatgpt.site/mentors/';
    mentor.href = account === 'guest' ? window.xtHub('signup') : account === 'mentor'
      ? window.xtHub('mentor-plans','plan-schedule') : window.xtHub('mentor-form');
    mentee.querySelector('.hd-role-action span').textContent = account === 'guest' ? '成為學員' : '尋找導師';
    mentor.querySelector('.hd-role-action span').textContent = account === 'mentor' ? '開放時段' : '成為導師';
  }
  updateRoles();
  window.addEventListener('xt-role-change', updateRoles);

  const track = root.querySelector('.hd-quote-track');
  const figures = [...track.children];
  const loopEnd = figures[0].cloneNode(true);
  loopEnd.classList.add('hd-quote-loop');
  loopEnd.setAttribute('aria-hidden', 'true');
  track.append(loopEnd);
  const dots = [...root.querySelectorAll('[data-hd-page]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const startOf = figure => figure.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft - parseFloat(getComputedStyle(track).paddingLeft);

  function currentPage() {
    const position = track.scrollLeft;
    return figures.reduce((nearest, item, i) => {
      return Math.abs(startOf(item) - position) < Math.abs(startOf(figures[nearest]) - position) ? i : nearest;
    }, 0);
  }

  function updateDots() {
    const active = currentPage();
    root.querySelector('[data-hd-position]').textContent = (active + 1) + ' / ' + figures.length;
    dots.forEach((dot, i) => { dot.setAttribute('aria-current', String(i === active)); });
  }

  function showQuote(index) {
    const target = (index + figures.length) % figures.length;
    const animate = !motion.matches && Math.abs(target - currentPage()) === 1;
    track.scrollTo({ left: startOf(figures[target]), behavior: animate ? 'smooth' : 'instant' });
    updateDots();
  }

  function advance(direction) {
    showQuote(currentPage() + direction);
  }

  track.addEventListener('scroll', updateDots, {passive: true});
  dots.forEach((dot, i) => dot.addEventListener('click', () => showQuote(i)));
  updateDots();

  root.querySelector('[data-hd-prev]').addEventListener('click', () => advance(-1));
  root.querySelector('[data-hd-next]').addEventListener('click', () => advance(1));
  root.querySelector('.hd-voices').addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });
})();
