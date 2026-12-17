(() => {
  const accepted = ['guest','mentee','mentor'];
  const requested = new URLSearchParams(location.search).get('role');
  const key = 'xt-explore-role';
  let role = 'guest';
  try {
    role = sessionStorage.getItem(key) || role;
    if (accepted.includes(requested)) sessionStorage.setItem(key, requested);
  } catch {}
  if (accepted.includes(requested)) role = requested;
  if (!accepted.includes(role)) role = 'guest';
  window.xtRole = () => role;
  window.xtHub = (screen, scenario) => {

    if(screen==='signup'||screen==='signin')return '/onboarding/?view='+(screen==='signup'?'signup':'login')+'&track=dual';
    if(screen==='mentee-profile')return '/?scene=profile';
    const params = new URLSearchParams({view:'screens',screen,mode:'play'});
    if (scenario) params.set('scenario',scenario);
    if (role !== 'guest') params.set('memberRole',role);
    return 'https://xtalent-design-hub.bonny80.chatgpt.site/?' + params;
  };
  const search = document.querySelector('.mentor-search-form');
  if (search) {
    const input = search.querySelector('input');
    const clear = search.querySelector('.search-clear');
    const placeholder = input.placeholder;
    const compact = matchMedia('(max-width:540px)');
    const tiny = matchMedia('(max-width:355px)');
    function syncSearch() {
      clear.hidden = !input.value;
      input.placeholder = tiny.matches ? '找職位、公司或領域' : compact.matches ? '搜尋職位、公司或領域' : placeholder;
    }
    input.addEventListener('input', syncSearch);
    [tiny,compact].forEach(m => m.addEventListener('change', syncSearch));
    window.addEventListener('pageshow', syncSearch);
    clear.addEventListener('click', () => {
      input.value = '';
      input.focus();
      syncSearch();
    });
    search.addEventListener('submit', () => { input.value = input.value.trim(); syncSearch(); });
    syncSearch();
  }
  const header=document.getElementById('site-header');
  const skip=document.createElement('a');skip.href='#main';skip.className='xt-skip';skip.textContent='跳至內容';header.append(skip);
  const go=url=>{const a=document.createElement('a');a.href=url;a.target=window.self===window.top?'_self':'_top';a.click()};
  const act=scene=>go('https://xtalent-mentor-742.bonny80.chatgpt.site/?mode=play&scene='+scene);
  const change=next=>{const url=new URL(location.href);url.searchParams.set('role',next);location.assign(url.href)};
  const node=document.createElement('div');header.append(node);
  window.XTChrome.mount(node,{role,homeHref:'/?scene=landing&role='+role,aboutHref:'https://xtalent-explore-proposal.bonny80.chatgpt.site/about/?role='+role,activePage:document.body.dataset.page==='about'?'about':undefined,
    onSearch:()=>go('https://xtalent-explore-proposal.bonny80.chatgpt.site/mentors/?role='+role),onSignup:()=>go(xtHub('signup')),onLogin:()=>go(xtHub('signin')),
    onLogout:()=>change('guest'),onSwitch:change,onProfile:()=>act(role==='mentor'?'owner-filled':'mentee-profile'),
    onComplete:()=>act(role==='mentor'?'owner-edit':'mentee-edit'),onWorkspace:()=>act(role==='mentor'?'role-mentor-only':'role-mentee-only'),
    onGrowth:()=>go('https://xtalent-mentee-growth.bonny80.chatgpt.site/?scene=growth&mode=play'),
    onNotice:()=>{if(document.querySelector('[data-header-notice]'))return;const note=document.createElement('div');note.dataset.headerNotice='';note.setAttribute('role','status');note.innerHTML='目前沒有新通知<button type="button" aria-label="關閉通知">×</button>';note.querySelector('button').onclick=()=>note.remove();header.appendChild(note);setTimeout(()=>note.remove(),4200)}
  });
  window.XTChrome.mount(document.getElementById('site-footer'),{footer:true,onSupport:()=>act(role==='guest'?'support-guest':'support')});
  document.getElementById('main').tabIndex = -1;
  function syncHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 0);
  }
  let headerFrame = 0;
  function scheduleHeader() {
    if (headerFrame) return;
    headerFrame = requestAnimationFrame(() => {
      headerFrame = 0;
      syncHeader();
    });
  }
  window.addEventListener('scroll', scheduleHeader, {passive:true});
  window.addEventListener('resize', scheduleHeader);
  window.addEventListener('pageshow', scheduleHeader);
  syncHeader();
})();
