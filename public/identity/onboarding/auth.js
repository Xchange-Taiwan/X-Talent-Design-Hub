

(() => {
  'use strict';
  const main = document.getElementById('main');
  const cfg = window.XTOnboardingRole || {role:'mentor',home:'/',guestHome:'/',steps:[]};
  const origins = {mentor:'https://xtalent-mentor-742.bonny80.chatgpt.site',mentee:'https://xtalent-mentee-growth.bonny80.chatgpt.site'};
  // Shared prototypes keep personal data in the account store, never in a navigation URL
  if(['localhost','127.0.0.1'].includes(location.hostname)){
    origins.mentee=location.protocol+'//'+location.hostname+':48922';
  }
  const roles = {mentor:{name:'導師',en:'Mentor',description:'分享專業經驗，陪伴下一個人的成長'},mentee:{name:'學員',en:'Mentee',description:'找到合適的導師，探索你的職涯方向'}};
  const svg = (path,attrs='') => `<svg ${attrs} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const icons = {arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),back:svg('<path d="M19 12H5m6 6-6-6 6-6"/>'),check:svg('<path d="m5 12 4 4L19 6"/>'),eye:svg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>'),noeye:svg('<path d="m3 3 18 18M9.8 9.8a3 3 0 0 0 4.4 4.4M6.4 6.4C3.7 8.1 2 12 2 12s3.5 6 10 6a11 11 0 0 0 5.5-1.5M10 6.2c.6-.1 1.3-.2 2-.2 6.5 0 10 6 10 6a15 15 0 0 1-2.2 2.8"/>'),warn:svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>'),user:svg('<circle cx="12" cy="8" r="3.3"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'),brief:svg('<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18m-12 0v2m6-2v2"/>'),list:svg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m7 9 1.5 1.5L11 8m2 1h4m-10 6 1.5 1.5L11 14m2 1h4"/>'),book:svg('<path d="M12 5c-3-2-7-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/>'),school:svg('<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c3 3 9 3 12 0v-5m4-2v7"/>'),link:svg('<path d="M10 13a4 4 0 0 0 6 .3l4-4a4 4 0 0 0-6-5.3l-2 2m2 5a4 4 0 0 0-6-.3l-4 4a4 4 0 1 0 6 5.3l2-2"/>'),mail:svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'),shield:svg('<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Z"/><path d="m8 12 3 3 5-6"/>')};
  const google = '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v8h11c-.5 2.6-1.9 4.8-4.1 6.3v5.2h6.7c3.9-3.6 6-9 6-15.5Z"/><path fill="#34A853" d="M24 44c5.6 0 10.3-1.8 13.6-5l-6.7-5.2c-1.9 1.2-4.2 1.9-6.9 1.9-5.4 0-10-3.6-11.6-8.5H5.5v5.4A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.4 27.2a12.2 12.2 0 0 1 0-6.4v-5.4H5.5a20 20 0 0 0 0 17.2l6.9-5.4Z"/><path fill="#EA4335" d="M24 12.3c3.1 0 5.8 1.1 7.9 3.1l5.9-5.9A20 20 0 0 0 5.5 15.4l6.9 5.4c1.6-4.9 6.2-8.5 11.6-8.5Z"/></svg>';
  const esc = v => String(v??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validRole = value => value === 'mentee' || value === 'mentor';
  function paramsNow(){return new URLSearchParams(location.search);}
  function cleanHome(url,fallback='/'){try {const u=new URL(url||fallback,location.origin); return u.origin===location.origin ? u.pathname+u.search+u.hash : fallback;}catch{return fallback;}}
  const termsLink=cfg.termsUrl||'https://xtalent.xchange.com.tw/terms';
  const privacyLink=cfg.privacyUrl||'https://xtalent.xchange.com.tw/privacy';
  let params=paramsNow(), view='signup', role=cfg.role, entry='register', method='email', track='dual';
  const guestHome='https://xtalent-explore-proposal.bonny80.chatgpt.site/?role=guest', loginHome='/?account=1'+(paramsNow().get('mode')==='play'?'&mode=play':'');
  function setUrl(next, extras={}, replace=false){
    const u=new URL(location.href);u.searchParams.set('view',next);u.searchParams.delete('scene');
    for(const key of ['role','entry','step','run','fresh','resume','signupSite'])u.searchParams.delete(key);
    if(method==='google')u.searchParams.set('method','google');else u.searchParams.delete('method');
    if(entry==='register')u.searchParams.set('track',track);
    for(const [key,value] of Object.entries(extras)){if(value===null)u.searchParams.delete(key);else u.searchParams.set(key,String(value));}
    history[replace?'replaceState':'pushState']({view:next},'',u.pathname+u.search+u.hash);params=paramsNow();view=next;
  }
  function revealIfOutside(element){
    if(!element)return;
    const rect=element.getBoundingClientRect();
    const headerBottom=document.querySelector('.xt-topbar')?.getBoundingClientRect().bottom||0;
    const height=window.visualViewport?.height||window.innerHeight;
    if(rect.top<headerBottom+12 || rect.bottom>height-12){
      element.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }
  }
  function headingFocus(){
    requestAnimationFrame(()=>{
      const heading=main.querySelector('h1');
      heading?.focus({preventScroll:true});
      revealIfOutside(heading);
    });
  }
  function navigate(next,extras={},replace=false){
    setUrl(next,extras,replace);render();headingFocus();
  }
  function startRole(selected,existing=false){
    if(!validRole(selected))return;
    const local=selected===cfg.role;
    const base=local?location.origin:origins[selected];
    const u=new URL('/onboarding/',base);
    if(paramsNow().get('mode')==='play')u.searchParams.set('mode','play');
    u.searchParams.set('view','steps');
    u.searchParams.set('role',selected);
    u.searchParams.set('entry',existing?'existing':'register');
    u.searchParams.set('step','1');
    if(existing){u.searchParams.set('from',cfg.role);}
    else {
      u.searchParams.set('fresh','1');
      u.searchParams.set('signupSite',cfg.role);
      if(selected==='mentee')u.searchParams.set('track','current');
    }
    if(method==='google')u.searchParams.set('method','google');
    window.xtIdentityMount.assign(u.href);
  }
  function applyRoute(){
    params=paramsNow();
    view=params.get('view')||'signup';
    const mappings={signin:'login',register:'signup',role:'choose','verify-email':'verify','verify-success':'verified'};
    if(mappings[view])view=mappings[view];
    if(!['signup','login','verify','verified','choose','steps','complete','forgot','forgot-sent','reset','reset-done'].includes(view))view='signup';
    role=validRole(params.get('role'))?params.get('role'):cfg.role;
    if(!validRole(role))role='mentor';
    entry=params.get('entry')==='existing'?'existing':'register';
    method=params.get('method')==='google'?'google':'email';
    const defaultMenteeSignup=cfg.role==='mentee'&&['signup','login','verify','verified'].includes(view)&&!params.has('track');
    track=entry==='register'&&(params.get('track')==='current'||defaultMenteeSignup)?'current':'dual';
    if(view==='steps' && cfg.role!==role){
      window.xtIdentityMount.replace(new URL('/onboarding/'+location.search,origins[role]).href);
      return false;
    }
    if(view==='steps'){location.reload();return false;}
    if(view==='complete'){window.xtIdentityMount.replace('/?scene=welcome&onboarding=1'+(paramsNow().get('mode')==='play'?'&mode=play':''));return false;}
    return true;
  }
  function authArt(){
    return '<aside class="auth-visual" aria-hidden="true"><img class="auth-brand-logo" src="./assets/logo.svg" alt="" width="151" height="30"></aside>';
  }
  function authFrame(content,kind='dual'){return `<section class="page-wrap auth-wrap"><div class="auth-frame">${authArt(kind)}<div class="auth-panel">${content}</div></div></section>`;}
  function field(label,name,options={}){
    const type=options.type||'text', id='auth-'+name, required=options.required!==false;
    const extra=[options.autocomplete?`autocomplete="${esc(options.autocomplete)}"`:'',type==='email'?'inputmode="email" autocapitalize="none" spellcheck="false" autocorrect="off"':'',options.minlength?`minlength="${options.minlength}"`:'',options.placeholder?`placeholder="${esc(options.placeholder)}"`:'',required?'required':'',type==='password'?'enterkeyhint="done"':'enterkeyhint="next"'].join(' ');
    const input=`<input type="${type}" id="${id}" name="${name}" ${extra}>`;
    return `<div class="field"><label for="${id}">${esc(label)}${required?'<span class="required" aria-hidden="true">*</span>':''}</label>${type==='password'?'<div class="password-wrap">'+input+`<button type="button" class="password-toggle" aria-label="顯示密碼" aria-pressed="false" data-toggle-password="${id}">${icons.eye}</button></div>`:input}${options.hint?`<span class="field-hint">${esc(options.hint)}</span>`:''}</div>`;
  }
  function signin(){
    return authFrame(`<div class="auth-heading"><h1 tabindex="-1">登入 X-Talent</h1></div>
    <span id="auth-simulation" class="sr-only">互動原型 不會連線至帳號服務</span><form method="post" action="#" class="auth-form" id="accountForm" aria-label="登入帳號" aria-describedby="auth-simulation" novalidate>
      ${field('Email','email',{type:'email',autocomplete:'username',placeholder:'name@example.com'})}
      ${field('登入密碼','password',{type:'password',autocomplete:'current-password',minlength:8,placeholder:'請輸入密碼'})}
      <a href="?view=forgot" data-view="forgot" class="forgot-link">忘記密碼</a>
      <div class="form-message" aria-live="polite"></div>
      <button type="submit" class="btn btn-primary btn-block">登入</button>
    </form>
    <div class="auth-or">或</div><button type="button" class="btn google-action btn-block" data-google-login>${google} 使用 Google 帳號登入</button>
    `);
  }
  function signup(){
    return authFrame(`<div class="auth-heading"><h1 tabindex="-1">註冊 X-Talent 帳戶</h1></div>
    <span id="auth-simulation" class="sr-only">互動原型 不會建立真實帳號</span><form method="post" action="#" class="auth-form" id="accountForm" aria-label="註冊帳號" aria-describedby="auth-simulation" novalidate>
      ${field('Email','email',{type:'email',autocomplete:'username',placeholder:'name@example.com'})}
      ${field('設定密碼','password',{type:'password',autocomplete:'new-password',minlength:8,placeholder:'至少 8 個字元'})}
      ${field('再次輸入密碼','confirm',{type:'password',autocomplete:'new-password',minlength:8,placeholder:'再次輸入密碼'})}
      <div class="agreement field"><label class="agreement-label" for="auth-terms"><input type="checkbox" name="terms" id="auth-terms" required><span>我同意 X-Talent 的 <a href="${esc(privacyLink)}" target="_blank" rel="noopener">隱私權政策</a> 和 <a href="${esc(termsLink)}" target="_blank" rel="noopener">服務條款</a><span class="required" aria-hidden="true">*</span></span></label></div>
      <div class="form-message" aria-live="polite"></div>
      <button type="submit" class="btn btn-primary btn-block">註冊</button>
    </form>
    <div class="auth-or">或</div><button type="button" class="btn google-action btn-block" data-google-signup>${google} 使用 Google 帳號註冊</button>
    `);
  }
  function messagePage(title,description,icon,body){
    return `<section class="page-wrap complete-wrap"><div class="complete-card"><div class="complete-illustration">${icons[icon]||icons.check}</div><h1 tabindex="-1">${esc(title)}</h1>${description?'<p class="complete-description">'+esc(description)+'</p>':''}${body}</div></section>`;
  }
  function choose(){
    const order=['mentee','mentor'];
    return `<section class="page-wrap role-wrap"><header class="page-head"><h1 tabindex="-1">選擇你的身分</h1></header>
      <form class="role-form" id="roleForm" aria-label="選擇起始身分" novalidate><fieldset class="role-grid"><legend class="sr-only">選擇起始身分</legend>
      ${order.map(key=>`<label class="role-option ${key}-option"><input type="radio" name="role" value="${key}" required><span class="role-card"><span class="role-art ${key}"><img src="./assets/role-${key}.svg" alt="" width="640" height="640"></span><span class="role-mark">${icons.check}</span><span class="role-copy"><span class="role-title">我是${roles[key].name}</span></span></span></label>`).join('')}
      </fieldset><div class="role-submit"><div class="form-message" aria-live="polite"></div><button type="submit" class="btn btn-primary">開始建立資料</button></div></form></section>`;
  }
  function render(){
    document.body.dataset.authView=view;
    document.title=view==='steps'?`${roles[role].name}資料建立 · X-Talent`:view==='login'?'登入 X-Talent':view==='choose'?'選擇身分 · X-Talent':'加入 X-Talent';
    switch(view){
      case 'login':main.innerHTML=signin();break;
      case 'signup':main.innerHTML=signup();break;
      case 'verify':main.innerHTML=messagePage('驗證信箱','請至信箱點選驗證連結','mail',`<div class="completion-actions"><a class="btn btn-secondary" href="${esc(guestHome)}">回首頁</a><button class="btn btn-primary" type="button" data-mock-verified>模擬驗證成功 ${icons.arrow}</button></div><p class="verify-help">沒收到信<button type="button" class="text-action" data-resend>點擊重新寄送</button></p><div class="notice-live" aria-live="polite"></div>`);break;
      case 'verified':main.innerHTML=messagePage('驗證成功','','check',`<div class="completion-actions"><button type="button" class="btn btn-primary" data-view="choose">設定個人資訊 ${icons.arrow}</button></div>`);break;
      case 'forgot':main.innerHTML=authFrame(`<div class="auth-heading"><h1 tabindex="-1">忘記密碼</h1></div><form id="accountForm" class="auth-form" method="post" action="#" novalidate>${field('Email','email',{type:'email',autocomplete:'username',placeholder:'name@example.com'})}<div class="form-message" aria-live="polite"></div><button class="btn btn-primary btn-block" type="submit">寄送重設連結</button></form><div class="auth-secondary-links"><a href="?view=login" data-view="login">返回登入</a></div>`);break;
      case 'forgot-sent':main.innerHTML=messagePage('檢查你的信箱','請至信箱點選重設連結','mail','<div class="completion-actions"><a class="btn btn-secondary" href="?view=login" data-view="login">返回登入</a><button class="btn btn-primary" type="button" data-view="reset">模擬開啟重設連結</button></div>');break;
      case 'reset':main.innerHTML=authFrame(`<div class="auth-heading"><h1 tabindex="-1">重設密碼</h1></div><form id="accountForm" class="auth-form" method="post" action="#" novalidate>${field('設定新密碼','password',{type:'password',autocomplete:'new-password',minlength:8,placeholder:'至少 8 個字元'})}${field('再次輸入密碼','confirm',{type:'password',autocomplete:'new-password',minlength:8,placeholder:'再次輸入密碼'})}<div class="form-message" aria-live="polite"></div><button class="btn btn-primary btn-block" type="submit">重設密碼</button></form>`);break;
      case 'reset-done':main.innerHTML=messagePage('密碼已重設','','check','<div class="completion-actions"><button class="btn btn-primary" type="button" data-view="login">返回登入</button></div>');break;
      case 'choose':main.innerHTML=choose();break;
    }
  }
  function groupByName(form,name){if(!form)return[];return Array.from(form.elements).filter(el=>el.name===name);}
  function clearFieldError(form,name){
    for(const el of groupByName(form,name)){el.removeAttribute('aria-invalid');const prev=el.dataset['xtErrorId'];if(prev){const old=(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(x=>x&&x!==prev);if(old.length)el.setAttribute('aria-describedby',old.join(' '));else el.removeAttribute('aria-describedby');delete el.dataset.xtErrorId;}}
    form?.querySelectorAll('.field-error').forEach(el=>{if(el.dataset.field===name)el.remove();});
  }
  function clearErrors(form){if(!form)return;for(const el of form.querySelectorAll('[aria-invalid=true]'))clearFieldError(form,el.name);const msg=form.querySelector('.form-message');if(msg)msg.innerHTML='';}
  function setFormError(form,message){const msg=form?.querySelector('.form-message');if(msg)msg.innerHTML=`${icons.warn}<span>${esc(message)}</span>`;}
  function setFieldError(form,name,message){
    if(!form||!message)return;
    const els=groupByName(form,name);if(!els.length){setFormError(form,message);return;}
    clearFieldError(form,name);
    const id='error-'+String(name).replace(/[^\p{L}\p{N}_-]/gu,'-')+'-'+Math.random().toString(36).slice(2,6);
    const span=document.createElement('span');span.className='field-error';span.id=id;span.dataset.field=name;span.textContent=String(message);
    const anchor=els[0], wrapper=anchor.closest('.field,.xt-field,[data-field],fieldset');
    if(wrapper)wrapper.append(span);else anchor.insertAdjacentElement('afterend',span);
    for(const el of els){el.setAttribute('aria-invalid','true');el.dataset.xtErrorId=id;el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),id].filter(Boolean).join(' '));}
  }
  function validityMessage(el){
    const v=el.validity;if(v.valueMissing)return el.type==='checkbox'?'請勾選同意後再繼續':el.type==='radio'?'請選擇一個選項':'請填寫此欄位';
    if(v.typeMismatch)return el.type==='email'?'請輸入有效的 Email':el.type==='url'?'請輸入有效的網址':'請確認輸入格式';
    if(v.tooShort)return `請至少輸入 ${el.minLength} 個字元。`;
    if(v.tooLong)return `請勿超過 ${el.maxLength} 個字元。`;
    if(v.patternMismatch)return el.title||'請確認輸入格式';
    if(v.rangeUnderflow||v.rangeOverflow)return '請輸入指定範圍內的數值';
    return el.validationMessage||'請確認欄位內容';
  }
  function nativeErrors(form){
    const checked=new Set();let invalid=null;
    for(const el of Array.from(form.elements)){
      if(!el.name||!el.willValidate||el.validity.valid||checked.has(el.name))continue;
      checked.add(el.name);if(!invalid)invalid=el;
      setFieldError(form,el.name,validityMessage(el));
    }
    return invalid;
  }
  function focusError(form,invalid){
    const first=invalid||form.querySelector('[aria-invalid=true]');if(first){first.focus({preventScroll:true});revealIfOutside(first);return;}
    const message=form.querySelector('.form-message');if(message){message.tabIndex=-1;message.focus({preventScroll:true});revealIfOutside(message);}
  }
  main.addEventListener('input',e=>{const el=e.target;if(el.name&&el.form)clearFieldError(el.form,el.name);});
  main.addEventListener('submit', e=>{
    const form=e.target;e.preventDefault();
    if(form.id==='roleForm'){
      clearErrors(form);const selected=form.querySelector('input:checked')?.value;
      if(!validRole(selected)){setFormError(form,'請先選擇學員或導師身分');form.querySelector('input')?.focus();return;}startRole(selected);return;
    }
    if(form.id==='accountForm'){
      clearErrors(form);let invalid=nativeErrors(form);
      if(['login','signup','reset'].includes(view)&&!invalid&&form.elements.password.value.length<8){setFieldError(form,'password','請至少輸入 8 個字元');invalid=form.elements.password;}
      if(['signup','reset'].includes(view)&&!invalid&&form.elements.password.value!==form.elements.confirm.value){setFieldError(form,'confirm','兩次輸入的密碼不一致');invalid=form.elements.confirm;}
      if(invalid){focusError(form,invalid);return;}
      if(view==='login'){for(const el of form.querySelectorAll('input[type=password]'))el.value='';window.xtIdentityMount.assign(loginHome);return;}
      if(view==='forgot'){navigate('forgot-sent');return;}
      if(view==='reset'){for(const el of form.querySelectorAll('input[type=password]'))el.value='';navigate('reset-done');return;}
      if(view==='signup'){method='email';for(const el of form.querySelectorAll('input[type=password]'))el.value='';navigate('verify');}
    }
  });
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-auth-nav],[data-view],[data-exit],[data-prev],[data-skip],[data-toggle-password],[data-google-signup],[data-google-login],[data-mock-verified],[data-resend]');if(!action)return;
    if(action.hasAttribute('data-view')){e.preventDefault();const next=action.dataset.view;if(next==='signup'||next==='login')method='email';navigate(next);return;}
    if(action.hasAttribute('data-toggle-password')){const input=document.getElementById(action.dataset.togglePassword);if(!input)return;const hidden=input.type==='password';input.type=hidden?'text':'password';action.setAttribute('aria-pressed',String(hidden));action.setAttribute('aria-label',hidden?'隱藏密碼':'顯示密碼');action.innerHTML=hidden?icons.noeye:icons.eye;return;}
    if(action.hasAttribute('data-google-login')){window.xtIdentityMount.assign(loginHome);return;}
    if(action.hasAttribute('data-google-signup')){const form=document.getElementById('accountForm');for(const input of form.querySelectorAll('input[type=password]'))input.value='';method='google';navigate('choose');return;}
    if(action.hasAttribute('data-mock-verified')){navigate('verified');return;}
    if(action.hasAttribute('data-resend')){main.querySelector('.notice-live').textContent='已模擬重新寄送驗證信';return;}
  });
  main.addEventListener('toggle',event=>{
    const details=event.target;
    if(details instanceof HTMLDetailsElement && details.open){
      revealIfOutside(details.querySelector('summary'));
    }
  },true);
  window.addEventListener('popstate',()=>{if(applyRoute()){render();headingFocus();}});

  if(applyRoute()){setUrl(view,{},true);render();}
})();

