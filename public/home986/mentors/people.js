// The directory and homepage use the same prototype profiles.
window.xtMentors = [
    {id:'zahra', portrait:'/home986/assets/portrait-v6-zahra.webp', name:'Zahra Mirzakhani', job:'Senior UX Designer', company:'CreativeUX Design Studio', level:2, years:'5–10 年', score:8.5, sessions:128, industry:'設計及創意相關業', skills:['UI Design','UX Research','Figma'], topics:['作品集檢視','履歷健檢','職涯規劃','模擬面試'], aliases:['UIUX 設計師','產品設計','設計師'], bio:'從使用者研究到產品設計，陪你梳理作品集與下一步的職涯方向'},
    {id:'alex', portrait:'/home986/assets/portrait-v6-alex.webp', name:'Alex Wang', job:'後端工程師', company:'CloudLab', level:3, years:'5–10 年', score:9.2, sessions:180, industry:'軟體及網路相關業', skills:['系統設計','Python','資料庫'], topics:['模擬面試','職涯規劃'], aliases:['軟體工程','軟體開發'], bio:'聊聊後端開發、系統設計，以及工程師的下一步'},
    {id:'sarah', portrait:'/home986/assets/portrait-v6-sarah.webp', name:'Sarah Lin', job:'Product Designer', company:'Everyday', level:4, years:'10 年以上', score:9.8, sessions:230, industry:'設計及創意相關業', skills:['UI Design','Figma','產品策略'], topics:['作品集檢視','職涯規劃'], aliases:['UIUX 設計師','產品設計師','設計師'], bio:'從職涯探索到產品設計，一起釐清真正想解的問題'},
    {id:'emily', portrait:'/home986/assets/portrait-v6-emily.webp', name:'Emily Chen', job:'UI/UX 設計師', company:'Design Matters', level:1, years:'3–5 年', score:9, sessions:24, industry:'設計及創意相關業', skills:['UX Research','Figma'], topics:['履歷健檢','作品集檢視'], aliases:['UIUX 設計師','產品設計'], bio:'一起整理設計作品的脈絡，把你的思考清楚呈現出來'},
    {id:'jamie', portrait:'/home986/assets/portrait-v6-jamie.webp', name:'Jamie Lin', job:'Lead Product Designer', company:'Product Studio', level:5, years:'10 年以上', score:9.4, sessions:360, industry:'軟體及網路相關業', skills:['UI Design','產品策略'], topics:['模擬面試','職涯規劃','作品集檢視'], aliases:['UIUX 設計師','產品設計師','設計師'], bio:'陪你練習設計面試，也聊聊跨團隊合作與設計職涯'},
  ];

// Both entry points must use the directory's actual matching rules and role-aware URLs.
window.xtDirectory = (() => {
  const mobile = matchMedia('(max-width:620px)');
  const tablet = matchMedia('(max-width:990px)');
  const favoriteKey = 'xt-hub-favorite-mentors';
  const norm = text => text.trim().toLowerCase().replaceAll('／','/').replaceAll('ui/ux','uiux');
  function matchesQuery(person, query) {
    const keywords = norm(query).split(/\s+/u).filter(Boolean);
    const fields = norm([person.name,person.job,person.company,person.bio,person.industry,...person.skills,...person.topics,...person.aliases].join(' '));
    return keywords.every(word => fields.includes(word));
  }
  function savedPeople() {
    try {
      const ids = JSON.parse(sessionStorage.getItem(favoriteKey));
      return new Set(Array.isArray(ids) ? ids : []);
    } catch { return new Set(); }
  }

  function profileURL(person, scenario) {
    const member = window.xtRole();
    const ownPage = member==='mentor' && person.id==='zahra';
    const memberScenario = savedPeople().has(person.id) ? 'saved' : 'default';
    const mode = scenario || (member==='guest' ? 'guest' : member==='mentor' ? 'public-mentor' : memberScenario);
    const url = new URL(ownPage ? window.xtHub('mentor-calendar','owner') : window.xtHub('public-profile',mode));
    url.searchParams.set('device', mobile.matches ? 'mobile' : (tablet.matches ? 'tablet' : 'desktop'));
    if (!ownPage) url.searchParams.set('person',person.id);
    return url.href;
  }

  function refreshLinks() {
    document.querySelectorAll('a[data-mentor], a[data-person]').forEach(link => {
      link.href = profileURL({id:link.dataset.mentor || link.dataset.person});
    });
  }
  [mobile, tablet].forEach(query => query.addEventListener('change', refreshLinks));
  window.addEventListener('pageshow', refreshLinks);
  return {matchesQuery, profileURL, savedPeople, favoriteKey};
})();
