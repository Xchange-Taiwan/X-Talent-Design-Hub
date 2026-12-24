import {welcomeSample} from './welcome-samples.js?v=a689975bc8d4';
import {memberUrl} from './member-routes.js?v=e15a16313499';
import {learnerFromAccount,withLearnerProfile} from './member-account.js?v=917fa339359d';
import {readRoleAccount,saveRoleAccount,startRoleAccount,clearRoleAccount} from './role-account.js?v=f939149531ce';
import {previewLearner} from './native-controls.js?v=74ec6a49c8ac';
import {startWizardVisit} from './wizard-visit.mjs?v=0b57ad108084';
import {createHeader, mountCardInterests, mountStepFields, mountStepProgress, mountWizardScrollArea, openAvatarEditor} from './native-controls.js?v=74ec6a49c8ac';
import {bindMemberCard, memberCardFaces, memberNextAction} from './member-card.js?v=28fe20e74bdc';

(async () => {
  'use strict';
  const main = document.getElementById('main'), header = document.getElementById('headerMount');
  // Common guest screens and the mentor wizard are served by the identity mount.
  const requested = new URLSearchParams(location.search);
  if (!['steps','complete'].includes(requested.get('view')) || requested.get('role')==='mentor') {
    window.hubProduct.replace(memberUrl('mentor','onboarding/'+location.search+location.hash));
    return;
  }
  const updateHeader=createHeader(header);
  function ensureWelcomeFooter(){
    const node=document.querySelector('footer.auth-footer');
    if(node){
      const wrapper=document.createElement('div');wrapper.className='ob-footer';node.replaceWith(wrapper);
      window.XTChrome.mount(wrapper,{footer:true,onSupport:()=>{
        const href=memberUrl('mentor','?mode=play&scene='+(entry==='existing'?'support':'support-guest'));
        if(view==='steps')openExit(href);else window.hubProduct.assign(href);
      }});
    }
  }
  const dialog = document.getElementById('exitDialog');
  const cfg = window.XTOnboardingRole || {role:'mentor',home:'/',guestHome:'/',steps:[]};
  let reviewProfile=null;
  const student=path=>memberUrl('mentee',path);
  const mentor=path=>memberUrl('mentor',path);
  let account=await readRoleAccount();
  async function saveLearner(profile) {
    account=await saveRoleAccount({...withLearnerProfile(account,profile),identity:{role:'mentee',menteeReady:true}});
    localStorage.setItem('p3-account-migrated','yes');
  }
  function loginDestination(){return account?.identity?.role==='mentor'?mentor('?mode=play&account=1'):student('?scene=profile');}
  async function switchToMentor() {
    account=await saveRoleAccount({identity:{role:'mentor'}});
    window.hubProduct.assign(mentor('?mode=play&account=1'));
  }
  async function logout() {
    await clearRoleAccount();sessionStorage.removeItem('p3-report-login');localStorage.removeItem('p3-profile-v1');
    window.hubProduct.assign(student('?scene=landing'));
  }
  const roles = {mentor:{name:'導師',en:'Mentor',description:'分享專業經驗，陪伴下一個人的成長'},mentee:{name:'學員',en:'Mentee',description:'找到合適的導師，探索你的職涯方向'}};
  const svg = (path,attrs='') => `<svg ${attrs} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const icons = {arrow:svg('<path d="M5 12h14m-6-6 6 6-6 6"/>'),back:svg('<path d="M19 12H5m6 6-6-6 6-6"/>'),check:svg('<path d="m5 12 4 4L19 6"/>'),eye:svg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>'),noeye:svg('<path d="m3 3 18 18M9.8 9.8a3 3 0 0 0 4.4 4.4M6.4 6.4C3.7 8.1 2 12 2 12s3.5 6 10 6a11 11 0 0 0 5.5-1.5M10 6.2c.6-.1 1.3-.2 2-.2 6.5 0 10 6 10 6a15 15 0 0 1-2.2 2.8"/>'),warn:svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>'),user:svg('<circle cx="12" cy="8" r="3.3"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'),brief:svg('<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18m-12 0v2m6-2v2"/>'),list:svg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m7 9 1.5 1.5L11 8m2 1h4m-10 6 1.5 1.5L11 14m2 1h4"/>'),book:svg('<path d="M12 5c-3-2-7-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/>'),school:svg('<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c3 3 9 3 12 0v-5m4-2v7"/>'),link:svg('<path d="M10 13a4 4 0 0 0 6 .3l4-4a4 4 0 0 0-6-5.3l-2 2m2 5a4 4 0 0 0-6-.3l-4 4a4 4 0 1 0 6 5.3l2-2"/>'),mail:svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'),shield:svg('<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Z"/><path d="m8 12 3 3 5-6"/>')};
  const google = '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v8h11c-.5 2.6-1.9 4.8-4.1 6.3v5.2h6.7c3.9-3.6 6-9 6-15.5Z"/><path fill="#34A853" d="M24 44c5.6 0 10.3-1.8 13.6-5l-6.7-5.2c-1.9 1.2-4.2 1.9-6.9 1.9-5.4 0-10-3.6-11.6-8.5H5.5v5.4A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.4 27.2a12.2 12.2 0 0 1 0-6.4v-5.4H5.5a20 20 0 0 0 0 17.2l6.9-5.4Z"/><path fill="#EA4335" d="M24 12.3c3.1 0 5.8 1.1 7.9 3.1l5.9-5.9A20 20 0 0 0 5.5 15.4l6.9 5.4c1.6-4.9 6.2-8.5 11.6-8.5Z"/></svg>';
  const esc = v => String(v??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validRole = value => value === 'mentee' || value === 'mentor';
  function paramsNow(){return new URLSearchParams(location.search);}
  function cleanHome(url,fallback='/'){try {const u=new URL(url||fallback,location.origin); return u.origin===location.origin ? u.pathname+u.search+u.hash : fallback;}catch{return fallback;}}
  function safeHref(url){try{const u=new URL(url,location.origin);return (u.protocol==='https:'||u.origin===location.origin)?u.href:'#main';}catch{return '#main';}}
  const termsLink=cfg.termsUrl||'https://xtalent-design-hub.bonny80.chatgpt.site/?view=screens&screen=terms';
  const privacyLink=cfg.privacyUrl||'https://xtalent-design-hub.bonny80.chatgpt.site/?view=screens&screen=privacy';
  let params=paramsNow(), view='signup', role=cfg.role, entry='register', method='email', track='dual', currentStep=0, data={}, configured=false, completion=null, tempEmail='', submitted=false, exitDestination='';
  const steps = Array.isArray(cfg.steps) ? cfg.steps : [];
  const home=student('?scene=landing'), guestHome=home;
  function existingExitHome(){return student('?scene=profile');}
  function draftKey(){
    const base=`xtalent-onboarding-v1:${account?.id||"preview"}:${role}:${entry}`;
    if(entry==='register')return `${base}:${method}:${track}`;
    return validRole(params.get('from'))?base+':'+params.get('from'):base;
  }
  let visit=null;
  function saveDraft(){
    if (view!=='steps')return;
    const safe={};
    for (const [k,v] of Object.entries(data)){
      if (/password|passwd|passcode|verification|^email$|^otp$/i.test(k)) continue;
      if(typeof v==='function'||v===undefined||v instanceof Blob)continue;
      safe[k]=v;
    }
    const stored=visit?.save(safe,currentStep);
    const notice=document.getElementById('draft-storage-status');
    if(notice)notice.textContent=stored===false?'瀏覽器空間不足，離開後可能無法還原本次填寫的資料':'';
  }
  function setUrl(next, extras={}, replace=false){
    const u=new URL(location.href);u.searchParams.set('view',next);u.searchParams.delete('scene');
    if(next!=='steps'){for(const key of ['run','fresh','resume','signupSite'])u.searchParams.delete(key);}
    if (['steps','complete'].includes(next)){u.searchParams.set('role',role);u.searchParams.set('entry',entry);} else {u.searchParams.delete('role');u.searchParams.delete('entry');}
    if (next==='steps')u.searchParams.set('step',String(currentStep+1));else u.searchParams.delete('step');
    if(method==='google')u.searchParams.set('method','google');else u.searchParams.delete('method');
    if(entry==='register')u.searchParams.set('track',track);
    for(const [key,value] of Object.entries(extras)){if(value===null)u.searchParams.delete(key);else u.searchParams.set(key,String(value));}
    history[replace?'replaceState':'pushState'](next==='steps'?{view:next,draftKey:draftKey()}:{view:next},'',u.pathname+u.search+u.hash);params=paramsNow();view=next;
  }
  function revealIfOutside(element){
    if(!element)return;
    const rect=element.getBoundingClientRect();
    const scrollport=element.closest('.onboarding-frame-scroll');
    if(scrollport){
      const bounds=scrollport.getBoundingClientRect();
      if(rect.top<bounds.top+12)scrollport.scrollTop+=rect.top-bounds.top-12;
      else if(rect.bottom>bounds.bottom-12)scrollport.scrollTop+=rect.bottom-bounds.bottom+12;
      return;
    }
    const headerBottom=header.getBoundingClientRect().bottom;
    const height=window.visualViewport?.height||window.innerHeight;
    if(rect.top<headerBottom+12 || rect.bottom>height-12){
      element.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }
  }
  function headingFocus(){
    requestAnimationFrame(()=>{
      const heading=main.querySelector('h1');
      heading?.focus({preventScroll:true});
      if(view!=='steps')revealIfOutside(heading);
    });
  }
  function navigate(next,extras={},replace=false){
    setUrl(next,extras,replace);render();headingFocus();
  }
  function startRole(selected,existing=false){
    if(!validRole(selected))return;
    const u=new URL(memberUrl(selected,'onboarding/'));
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
    window.hubProduct.assign(u.href);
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
      window.hubProduct.replace(memberUrl(role,'onboarding/'+location.search));
      return false;
    }
    if(view==='complete'){
      const learner=learnerFromAccount(account);
      const sample=params.get('preview')==='1' && (params.has('example')||!learner?.name||account?.identity?.role!=='mentee') ? welcomeSample(previewLearner(),params.get('example')) : null;
      reviewProfile=sample;
      if(sample){
        // Session-only, same origin. No profile fields in the URL or shared store.
        try {sessionStorage.setItem('xt-welcome-preview-v1',JSON.stringify(withLearnerProfile(null,sample).mentee))}catch{}
      }
      completion=completion || cfg.completionFromProfile?.(sample || learner) || (!account && cfg.restoreCompletion?.());
      if(!completion){
        const signup=new URL(student('onboarding/'));
        signup.searchParams.set('view','signup');
        window.hubProduct.replace(signup.href);
        return false;
      }
    }
    if(view==='steps'){
      const url=new URL(location.href);
      visit=startWizardVisit({url,historyState:history.state,storage:sessionStorage,key:draftKey(),total:steps.length,createId:()=>crypto.randomUUID()});
      history.replaceState({view:'steps',draftKey:draftKey()},'',url.href);
      params=paramsNow();
      const initial=typeof cfg.initialData==='function'?cfg.initialData(params,makeCtx()):cfg.initialData;
      const identity=entry==='register'&&method==='google'?{name:'林小安'}:{};
      data={...identity,...initial,...cfg.migrateDraft(visit.data)};
      currentStep=visit.index;
      submitted=false;
      configured=true;
    }
    return true;
  }
  function actionLink(label,href,kind){return `<a class="btn btn-${kind==='secondary'?'secondary':'primary'}" href="${esc(safeHref(href))}">${esc(label)}${kind==='secondary'?'':icons.arrow}</a>`;}
  function roleChip(which){return `<span class="role-chip ${esc(which)}"><span class="dot" aria-hidden="true"></span>${roles[which].name} ${roles[which].en}</span>`;}
  function renderHeader(){
    const existing=view==='steps'&&entry==='existing';
    const member=existing||view==='complete';
    const active='mentee';
    const checkLeave=url=>view==='steps'?openExit(url):window.hubProduct.assign(url);
    const memberProfile=view==='complete'?nextLink('profile'):student('?scene=profile');
    const saved=view==='complete'?completion?.member:null;
    header.dataset.memberNav=String(member&&active==='mentee');
    updateHeader({
      auth:member,previewSession:!account||requested.get('preview')==='1',role:active,avatar:saved?.avatar||(existing&&data.avatarPhoto)||'./assets/header-'+active+(active==='mentor'?'.jpg':'.webp'),
      onNavigate:checkLeave,onHome:()=>checkLeave('https://xtalent-explore-proposal.bonny80.chatgpt.site/?role='+(member?'mentee':'guest')),
      onSearch:()=>checkLeave(view==='complete'?nextLink('search'):mentor(member?'?account=1&destination=search&mode=play':'?scene=auth-guest&mode=play')),
      onProfile:()=>checkLeave(memberProfile),onGrowth:()=>checkLeave(student('?scene=growth')),
      onRole:next=>{
        if(next==='mentee'){checkLeave(memberProfile);return;}
        if(view==='steps'){openExit(mentor('?mode=play&account=1'));return;}
        switchToMentor();
      },
      onLogout:()=>{if(view==='steps'){openExit(home,true);return;}logout();},
      onSignup:()=>view==='steps'?openExit('?view=signup&track='+track):navigate('signup'),
      onLogin:()=>view==='steps'?openExit('?view=login&track='+track):navigate('login')
    });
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
  function stepIcon(step,index){const id=(step.icon||step.id||'').toLowerCase(); if(icons[id])return icons[id];if(/basic|name|ident|profile|avatar/.test(id))return icons.user;if(/work|career|experience/.test(id))return icons.brief;if(/education|school/.test(id))return icons.school;if(/link/.test(id))return icons.link;if(/rule|guide|terms/.test(id))return icons.shield;if(/learn|skill|interest|service|topic|about/.test(id))return icons.book;return [icons.user,icons.list,icons.brief,icons.school][index%4];}
  const resolveText=(value,fallback='')=>typeof value==='function'?value(data,makeCtx()):value||fallback;
  const stepTitle=step=>String(resolveText(step.title,resolveText(step.label,'資料建立'))).replace(/[？?。！!]$/,'');
  function renderWizard(){
    if(!steps.length){
      main.innerHTML=messagePage('尚未載入新手引導','','user',`<a class="btn btn-primary" href="${esc(guestHome)}">返回首頁</a>`);
      return;
    }
    if(!formEl()){
      main.innerHTML=`<section class="wizard-wrap"><article class="wizard-card onboarding-frame">
        <form method="post" action="#" class="wizard-form onboarding-frame-form" id="wizardForm" aria-labelledby="stepTitle" novalidate>
          <div class="wizard-stepper onboarding-frame-top" data-step-progress></div>
          <div class="onboarding-frame-scroll-host"></div>
          <div class="step-actions onboarding-frame-actions"><button type="button" class="btn btn-quiet step-back" data-prev>上一步</button><div class="action-right"><button type="submit" class="btn btn-primary"></button></div></div>
        </form></article></section>`;
      unmountScrollArea=mountWizardScrollArea(formEl().querySelector('.onboarding-frame-scroll-host'));
    }
    const step=steps[currentStep], form=formEl();
    form.closest('.wizard-wrap').dataset.stepId=step.id;
    form.querySelector('button[type=submit]').textContent=currentStep===steps.length-1?'完成建立':'下一步';
    const scrollport=form.querySelector('.onboarding-frame-scroll');
    form.querySelector('[data-wizard-step-slot]').innerHTML=`<div class="onboarding-frame-content">
      <header class="step-intro"><h1 id="stepTitle" tabindex="-1" aria-describedby="stepProgressCaption">${esc(step.heading || stepTitle(step))}${step.id==='directions'?'<span class="mt-required" aria-hidden="true">*</span>':''}</h1>${step.id==='directions'?'<span data-direction-count></span>':''}</header>
      <p id="stepFeedback" class="step-feedback" aria-live="polite" aria-atomic="true"></p><div class="step-body" id="stepBody"></div><div role="status" id="draft-storage-status"></div>
      ${currentStep===0 && visit?.resumeHref ? '<a class="text-action" href="'+esc(visit.resumeHref)+'">繼續上次填寫</a>' : ''}
    </div>`;
    unmountProgress=mountStepProgress(form.querySelector('[data-step-progress]'),step.id,currentStep,steps.map(stepTitle),step.progressLabel||step.label);
    mountStep();
    if(step.id==='directions')syncStepFeedback(form);
    scrollport.scrollTop=0;
  }
  function nextLink(kind){
    if(reviewProfile){
      const scene=({edit:'mentee-edit',profile:'mentee-profile',search:'mentor-search'})[kind];
      return mentor('?mode=play&scene='+scene+'&preview=1&fromWelcome=1');
    }
    return mentor(({edit:'profile/1/edit/?mode=play&account=1',profile:'profile/1/?mode=play&account=1',search:'?account=1&destination=search&mode=play'})[kind]);
  }
  function finishPage(){
    const c=completion||{}, title=c.title||`${roles[role].name}資料建立完成`, description=c.description||'';
    if(c.variant==='member'){
      c.member={...c.member,editHref:nextLink('edit')};
      const card = `<div id="mt-member-card" class="xt-member-card xt-member-card--${esc(role)}">${memberCardFaces(c.member)}</div>`;
      return `<section class="member-completion" data-role="${esc(role)}"><div class="member-completion-heading"><span class="member-completion-check" aria-hidden="true">${icons.check}</span><h1 tabindex="-1">${esc(title)}</h1><p class="member-completion-subtitle">接下來，找一位導師聊聊吧</p></div><div class="xt-welcome-card-space">${card}</div><section class="member-completion-next" aria-label="下一步"><a class="btn btn-primary" href="${esc(nextLink('search'))}">開始尋找導師</a><a class="btn btn-secondary" href="${esc(nextLink('profile'))}">前往個人頁</a></section></section>`;
    }
    return `<section class="page-wrap complete-wrap"><article class="complete-card"><div class="complete-illustration">${icons.check}</div><h1 tabindex="-1">${esc(title)}</h1>${description?'<p class="complete-description">'+esc(description)+'</p>':''}${c.html?'<div class="completion-body">'+c.html+'</div>':''}<div class="completion-actions">${(c.actions||[{label:'前往我的頁面',href:home}]).map(a=>actionLink(a.label,a.href,a.kind)).join('')}</div></article></section>`;
  }
  let unbindMemberCard, unmountFields, unmountProgress, unmountScrollArea;
  function render(){
    unmountFields?.();
    unmountFields=undefined;
    unmountProgress?.();
    unmountProgress=undefined;
    if(view!=='steps'){
      unmountScrollArea?.();
      unmountScrollArea=undefined;
    }
    unbindMemberCard?.();
    unbindMemberCard = undefined;
    renderHeader();submitted=false;
    if(view==='steps'||view==='complete')ensureWelcomeFooter();
    document.body.dataset.authView=view==='complete'&&completion&&completion.variant==='member'?'complete-member':view;
    main.classList.toggle('onboarding-frame-stage',view==='steps');
    document.title=view==='complete'?'學員資料建立完成 · X-Talent':view==='steps'?`${roles[role].name}資料建立 · X-Talent`:view==='login'?'登入 X-Talent':view==='choose'?'選擇身分 · X-Talent':'加入 X-Talent';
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
      case 'steps':renderWizard();break;
      case 'complete':
        main.innerHTML=finishPage();
        if(completion?.variant==='member') {
          const card = main.querySelector('.xt-member-card');
          const interests = card.querySelector('[data-testid="mentee-card-interests"]');
          const unmountInterests = interests && mountCardInterests(interests, completion.member.interests);
          const unbind = bindMemberCard(card, {reveal: params.get('preview')!=='1',initialBack:params.get('preview')==='1'&&params.get('face')==='back'});
          unbindMemberCard = ()=>{ unmountInterests?.(); unbind(); };
        }
        if(typeof completion?.onMount==='function')completion.onMount(data,makeCtx());
        break;
    }
  }
  function formEl(){return document.getElementById('wizardForm');}
  function capture(form=formEl()){
    if(!form)return;
    const inputs=Array.from(form.querySelectorAll('input[name],select[name],textarea[name]')).filter(el=>!el.disabled&&!el.hasAttribute('data-no-capture')&&!['file','password','button','submit','reset'].includes(el.type));
    const groups=new Map();
    for(const el of inputs){if(!groups.has(el.name))groups.set(el.name,[]);groups.get(el.name).push(el);}
    for(const [name,els] of groups){
      const first=els[0];if(first.type==='radio'){data[name]=els.find(el=>el.checked)?.value||'';}
      else if(first.type==='checkbox'){data[name]=els.length>1||first.hasAttribute('data-array')||Array.isArray(data[name])?els.filter(el=>el.checked).map(el=>el.value):first.checked;}
      else if(first.tagName==='SELECT'&&first.multiple){data[name]=Array.from(first.selectedOptions,o=>o.value);}
      else if(els.length>1){data[name]=els.map(el=>el.value);}
      else data[name]=first.value;
    }
    saveDraft();
  }
  function makeCtx(){
    return {errors:()=>{
        const step=steps[currentStep];
        if(!['background','preferences'].includes(step?.id)||!formEl()?.querySelector('#stepBody[data-validated]'))return {};
        return step.validate(data)||{};
      },openAvatarEditor,learner:learnerFromAccount(account),saveLearner,role,entry,method,track,home,guestHome,exitHome:entry==='existing'?existingExitHome():guestHome,data,form:formEl(),stepIndex:currentStep,
      esc,attr:esc,get:key=>data[key],set:(key,value)=>{data[key]=value;saveDraft();updateSelectionError(key);return value;},error:(name,message)=>setFieldError(formEl(),name,message),
      refresh:refreshStep,render:refreshStep,go:index=>goStep(index),
      complete:opts=>completePage(typeof opts==='string'?{html:opts}:opts||{})};
  }
  function refreshStep(focusSelector){
    // Keep the page heading, progress and actions in place for an inline edit.
    const previousId=document.activeElement?.id;
    capture();
    mountStep();
    const target=focusSelector?formEl()?.querySelector(focusSelector):document.getElementById(previousId);
    if(target){
      target.focus({preventScroll:true});
      revealIfOutside(target);
    }
  }
  function mountStep(){
    const step=steps[currentStep], body=document.getElementById('stepBody');if(!step||!body)return;
    try{
      if(step.nativeFields){unmountFields?.();unmountFields=mountStepFields(body,step.id,data,makeCtx());return;}
      const content=typeof step.render==='function'?step.render(data,makeCtx()):step.render||'';
      if(content instanceof Node)body.replaceChildren(content);else body.innerHTML=String(content||'');
      // Native labels use unique ids where role fields already define them.
      if(typeof step.onMount==='function')step.onMount(data,makeCtx());
      if(typeof cfg.onMount==='function')cfg.onMount(data,makeCtx());
    }catch(err){console.error('X-Talent onboarding step error',err);body.innerHTML='<p class="form-message">此步驟暫時無法載入。</p>';}
  }
  function groupByName(form,name){if(!form)return[];return Array.from(form.elements).filter(el=>el.name===name);}
  // Keep one stable, accessible error line directly below the step title.
  function syncStepFeedback(form,errors={}){
    const step=steps[currentStep]?.id;
    if(!form||!['directions','preferences'].includes(step))return;
    const msg=form.querySelector('#stepFeedback');if(!msg)return;
    const missing=['want_skill','want_topic'].filter(key=>errors[key]);
    const message=step==='directions' ? errors.directions||''
      : missing.length===2 && missing.every(key=>errors[key].includes('至少'))
        ? '請至少選 1 個技能和 1 個主題'
        : missing.map(key=>errors[key]).join('，');
    msg.dataset.tone=message?'error':'';
    if(message!==msg.textContent)msg.textContent=message;
    if(step!=='directions')return;
    for(const el of groupByName(form,'directions')){
      if(errors.directions){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',msg.id)}
      else {el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}
    }
  }
  function updateSelectionError(name){
    const form=formEl(),step=steps[currentStep];
    if(!form?.querySelector('#stepBody[data-validated]')||!['directions','want_skill','want_topic'].includes(name))return;
    const errors=step.validate(data);
    if(!errors&&form.querySelector('#stepFeedback button'))return;
    syncStepFeedback(form,errors||{});
  }
  function clearFieldError(form,name){
    const trigger=form?.querySelector('[data-xt-native-error="'+name+'"]');
    if(trigger){trigger.removeAttribute('aria-invalid');trigger.removeAttribute('aria-describedby');delete trigger.dataset.xtNativeError;}
    for(const el of groupByName(form,name)){el.removeAttribute('aria-invalid');const prev=el.dataset['xtErrorId'];if(prev){const old=(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(x=>x&&x!==prev);if(old.length)el.setAttribute('aria-describedby',old.join(' '));else el.removeAttribute('aria-describedby');delete el.dataset.xtErrorId;}}
    form?.querySelectorAll('.field-error').forEach(el=>{if(el.dataset.field===name)el.remove();});
  }
  function clearErrors(form){if(!form)return;
    // Field-level feedback is owned by React in these two steps; do not remove its ARIA state.
    if(form.id==='wizardForm'&&['background','preferences'].includes(steps[currentStep]?.id)){form.querySelector('#stepFeedback').replaceChildren();return;}
    for(const el of form.querySelectorAll('[aria-invalid=true]')){
      if(el.dataset.xtNativeError){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');delete el.dataset.xtNativeError;}
      else clearFieldError(form,el.name);
    }
    form.querySelectorAll('[data-native-error]').forEach(el=>el.remove());
const msg=form.querySelector('#stepFeedback, .form-message');if(msg)msg.innerHTML='';}
  function setFormError(form,message){const msg=form?.querySelector('#stepFeedback, .form-message');if(msg){msg.dataset.tone='error';msg.textContent=message;}}
  function setFieldError(form,name,message){
    if(!form||!message)return;
    const els=groupByName(form,name);
    if(!els.length){
      const wrapper=Array.from(form.querySelectorAll('[data-field]')).find(el=>el.dataset.field===name);
      const trigger=wrapper?.querySelector('.p3-picker > button') || wrapper?.querySelector('button');
      if(!trigger){setFormError(form,message);return;}
      form.querySelectorAll('.field-error').forEach(el=>{if(el.dataset.field===name)el.remove()});
      const span=document.createElement('span');
      span.className='field-error';span.dataset.field=name;span.dataset.nativeError='true';span.id='error-'+name;span.textContent=message;trigger.dataset.xtNativeError=name;
      wrapper.append(span);trigger.setAttribute('aria-invalid','true');trigger.setAttribute('aria-describedby',span.id);
      return;
    }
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
    const message=form.querySelector('#stepFeedback, .form-message');if(message){message.tabIndex=-1;message.focus({preventScroll:true});revealIfOutside(message);}
  }
  function goStep(index){capture();currentStep=Math.max(0,Math.min(steps.length-1,index));saveDraft();setUrl('steps');render();headingFocus();}
  function completePage(opts){completion=opts||{};setUrl('complete');view='complete';render();headingFocus();}
  async function finishStep(){
    if(submitted)return;
    const missing=steps.findIndex((s,i)=>i!==currentStep && s.validate?.(data,null,makeCtx()));
    if(missing>=0){
      const form=formEl();
      setFormError(form,steps[missing].label+'尚未填完');
      const button=document.createElement('button');
      button.type='button';button.className='text-action';button.textContent='前往補填';
      button.addEventListener('click',()=>goStep(missing));
      form.querySelector('#stepFeedback, .form-message').append(button);
      focusError(form);
      return;
    }
    submitted=true;const completedData={...data};
    try{
      if(typeof cfg.finish==='function'){
        let result=await cfg.finish(completedData,makeCtx());
        if(typeof result==='string')completePage({html:result});
        else if(result&&typeof result==='object')completePage(result);
      }else completePage();
      visit?.finish();
    }catch(err){console.error('Completion error',err);submitted=false;setFormError(formEl(),'建立資料時發生問題，請再試一次');}
  }
  function validateStep(form){
    clearErrors(form);capture(form);let err=nativeErrors(form), result=null;
    if(['background','directions','preferences'].includes(steps[currentStep].id))form.querySelector('#stepBody').dataset.validated='';
    try{const step=steps[currentStep];if(typeof step.validate==='function')result=step.validate(data,form,makeCtx());}catch(e){console.error(e);result='請確認這個步驟的資料';}
    if(['background','preferences'].includes(steps[currentStep].id)&&!err&&(!result||typeof result==='object')){
      if(steps[currentStep].id==='preferences')syncStepFeedback(form,result||{});
      form.querySelector('#stepBody').dispatchEvent(new Event('wizard-validate'));
      if(result&&Object.values(result).some(Boolean)){
        focusError(form);
        if(steps[currentStep].id==='preferences')form.querySelector('.onboarding-frame-scroll').scrollTop=0;
        return false;
      }
      return true;
    }
    if(steps[currentStep].id==='directions'&&!err&&(!result||typeof result==='object')&&result!==false){
      syncStepFeedback(form,result||{});
      if(result&&Object.values(result).some(Boolean)){
        focusError(form);const scroll=form.querySelector('.onboarding-frame-scroll');if(scroll)scroll.scrollTop=0;
        return false;
      }
      return true;
    }
    let hasError=!!err;
    if(typeof result==='string'&&result){setFormError(form,result);hasError=true;}
    else if(result&&typeof result==='object'){for(const [name,msg] of Object.entries(result)){if(msg){setFieldError(form,name,msg);hasError=true;}}}
    else if(result===false)hasError=true;
    if(form.querySelector('[aria-invalid=true]')||form.querySelector('#stepFeedback:not(:empty), .form-message:not(:empty)'))hasError=true;
    if(hasError){focusError(form,err);return false;}
    return true;
  }
  function openExit(destination,logout=false){
    capture();exitDestination=destination|| (entry==='existing'?existingExitHome():guestHome);
    dialog.dataset.logout=String(logout);
    if(dialog.showModal)dialog.showModal();else if(confirm('離開資料建立 已填寫的資料會保留'))confirmExit();
  }
  dialog.querySelector('[data-exit-cancel]').addEventListener('click',()=>dialog.close());
  async function confirmExit(){
    if(dialog.dataset.logout==='true'){await logout();return;}
    if(exitDestination===mentor('?mode=play&account=1')){await switchToMentor();return;}
    window.hubProduct.assign(exitDestination||(entry==='existing'?existingExitHome():guestHome));
  }
  dialog.querySelector('[data-exit-confirm]').addEventListener('click',confirmExit);
  main.addEventListener('change',e=>{if(e.target.name==='role')e.target.form?.querySelector('.form-message')?.replaceChildren();});
  main.addEventListener('input',e=>{const el=e.target;if(!el.name)return;const form=el.form;if(form&&!el.hasAttribute('data-no-capture'))clearFieldError(form,el.name);if(form?.id==='wizardForm')capture(form);});
  main.addEventListener('change',e=>{if(e.target.form?.id==='wizardForm')capture(e.target.form);});
  main.addEventListener('submit', e=>{
    const form=e.target;e.preventDefault();
    if(form.id==='roleForm'){
      clearErrors(form);const selected=form.querySelector('input:checked')?.value;
      if(!validRole(selected)){setFormError(form,'請先選擇學員或導師身分');form.querySelector('input')?.focus();return;}startRole(selected);return;
    }
    if(form.id==='wizardForm'){
      if(!validateStep(form))return;
      if(currentStep>=steps.length-1)finishStep();else goStep(currentStep+1);return;
    }
    if(form.id==='accountForm'){
      clearErrors(form);let invalid=nativeErrors(form);
      if(['login','signup','reset'].includes(view)&&!invalid&&form.elements.password.value.length<8){setFieldError(form,'password','請至少輸入 8 個字元');invalid=form.elements.password;}
      if(['signup','reset'].includes(view)&&!invalid&&form.elements.password.value!==form.elements.confirm.value){setFieldError(form,'confirm','兩次輸入的密碼不一致');invalid=form.elements.confirm;}
      if(invalid){focusError(form,invalid);return;}
      if(view==='login'){for(const el of form.querySelectorAll('input[type=password]'))el.value='';window.hubProduct.assign(loginDestination());return;}
      if(view==='forgot'){tempEmail='';navigate('forgot-sent');return;}
      if(view==='reset'){for(const el of form.querySelectorAll('input[type=password]'))el.value='';navigate('reset-done');return;}
      if(view==='signup'){tempEmail=form.elements.email.value;method='email';for(const el of form.querySelectorAll('input[type=password]'))el.value='';navigate('verify');}
    }
  });
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-auth-nav],[data-view],[data-exit],[data-prev],[data-skip],[data-toggle-password],[data-google-signup],[data-google-login],[data-mock-verified],[data-resend]');if(!action)return;
    if(action.hasAttribute('data-auth-nav')){if(view==='steps'){e.preventDefault();openExit(action.href);}return;}
    if(action.hasAttribute('data-view')){e.preventDefault();const next=action.dataset.view;if(view==='steps'){openExit(action.href||('?view='+next));return;}if(next==='signup'||next==='login')method='email';navigate(next);return;}
    if(action.hasAttribute('data-exit')){openExit();return;}
    if(action.hasAttribute('data-prev')){
      if(currentStep>0)goStep(currentStep-1);
      else if(entry==='existing')openExit();
      else {
        capture();
        const source=params.get('signupSite');
        if(validRole(source)&&source!==cfg.role){
          const u=new URL(memberUrl(source,'onboarding/'));
          u.searchParams.set('view','choose');u.searchParams.set('track',track);u.searchParams.set('method',method);
          window.hubProduct.assign(u.href);
        }else window.hubProduct.assign(mentor('onboarding/?view=choose&track='+track+'&method='+method));
      }
      return;
    }
    if(action.hasAttribute('data-skip')){const step=steps[currentStep];capture();if(typeof step.onSkip==='function')step.onSkip(data,makeCtx());if(currentStep>=steps.length-1)finishStep();else goStep(currentStep+1);return;}
    if(action.hasAttribute('data-toggle-password')){const input=document.getElementById(action.dataset.togglePassword);if(!input)return;const hidden=input.type==='password';input.type=hidden?'text':'password';action.setAttribute('aria-pressed',String(hidden));action.setAttribute('aria-label',hidden?'隱藏密碼':'顯示密碼');action.innerHTML=hidden?icons.noeye:icons.eye;return;}
    if(action.hasAttribute('data-google-login')){window.hubProduct.assign(loginDestination());return;}
    if(action.hasAttribute('data-google-signup')){const form=document.getElementById('accountForm');for(const input of form.querySelectorAll('input[type=password]'))input.value='';tempEmail='';method='google';navigate('choose');return;}
    if(action.hasAttribute('data-mock-verified')){tempEmail='';navigate('verified');return;}
    if(action.hasAttribute('data-resend')){main.querySelector('.notice-live').textContent='已模擬重新寄送驗證信';return;}
  });
  main.addEventListener('toggle',event=>{
    const details=event.target;
    if(details instanceof HTMLDetailsElement && details.open){
      revealIfOutside(details.querySelector('summary'));
    }
  },true);
  window.addEventListener('popstate',()=>{if(applyRoute()){render();headingFocus();}});
  if(params.get('view')==='steps'&&params.get('entry')==='register'&&params.get('role')==='mentee'&&params.get('fresh')==='1'&&!params.has('run')){
    account=await startRoleAccount({identity:{role:'mentee',menteeReady:false,mentorReady:false}});
    localStorage.removeItem('p3-profile-v1');
  }
  if(applyRoute()){setUrl(view,{},true);render();}
})();

