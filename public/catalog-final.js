(()=>{
 const D=window.HUB_DATA, c=id=>D.components.find(x=>x.id===id);
 Object.assign(c('revenue-sources'),{desktopOnly:true,label:'收入來源（僅桌機版）',rules:['依收入來源顯示金額與占比。手機版不顯示這個區塊，請切換至桌機版查看。']});
 for(let id of ['avatar-policy','gallery-question-type']){const x=c(id);x.demoUrl=x.sourceUrl;}
 const sample=(id,page,key)=>{const cmp=c(id);(cmp.examples??={})[page]=key;};
 const add=(id,selector)=>{c(id).selector+=','+selector;};
 const page=id=>D.screens.find(p=>p.id===id);
 const gallery=window.MENTOR_REFERENCES['mentor-components'],release=window.HUB_IDENTITY_RELEASE;
 Object.assign(gallery,{version:release.label,date:release.date,commit:release.revision,source:release.source+'?scene=components'});
 // Cards appear in search, saved mentors and shared search on role switch, not inside a public profile.
 for(const id of ['pool-card','favorite-card','mentor-card-tag']){
  const cmp=c(id);cmp.screens=cmp.screens.filter(p=>p!=='public-profile');delete cmp.examples['public-profile'];
  page('public-profile').components=page('public-profile').components.filter(x=>x!==id);
 }
 sample('header','login-feedback','empty');sample('favorite-login','public-profile','login');
 for(const id of ['rating','textarea'])sample(id,'login-feedback','default');
 for(const id of ['toast','leave-editor-dialog','inline-validation'])sample(id,'mentor-form','owner-edit');
 sample('avatar','onboarding','step-1');sample('chip','onboarding','step-4');
 c('checkbox').selector=c('checkbox').selector.replace('input[type="checkbox"]:not(', 'input[type="checkbox"]:not(.mt-job-option input,');
 add('checkbox','.mt-job-option input[type="checkbox"] + .mt-job-mark');
 add('chip','#wizardForm .ob-chip,#wizardForm .p3-interest-chip:has(button)');
 add('textarea','.xt-card[role="dialog"] textarea[data-field="comment"]');
 const owner='.mp-owner-actions button.mp-action[aria-label="編輯資料"],:is(.mp-owner-actions,.mp-actions) button.mp-backend-action';
 add('button',owner);add('context-action',owner+',.mp-actions .mp-action[aria-label="聯絡導師"]');
 for(const id of ['mentee-profile','mentor-calendar'])sample('button',id,id==='mentor-calendar'?'owner':'default');
 sample('account-menu','favorites','default');
 const previous=window.hubEntryRule,first=(d,selector,text)=>[...d.querySelectorAll(selector)].find(n=>n.getClientRects().length&&!n.closest('[hidden],[inert]')&&n.checkVisibility({checkVisibilityCSS:true})&&(!text||n.textContent.trim()===text));
 window.hubEntryRule=function(module,entry){
  const {screen,scenario,component:id}=entry;
  const pass=()=>previous.call(this,module,entry);
  if(screen==='favorites'&&id==='account-menu')return previous.call(this,module,{...entry,component:'identity-switch'});
  if(screen==='login-feedback'&&['rating','textarea'].includes(id)){
   const target=d=>first(d,id==='rating'?'.xt-card .xt-stars':'.xt-card textarea[data-field="comment"]');
   return {target,prepare(d){if(target(d))return true;const yes=first(d,'.xt-card input[data-field="answer"][value="yes"]');if(!yes)return false;if(!yes.checked){yes.click();return false;}first(d,'.xt-card [data-action="next"]:not(:disabled)')?.click();return false;}};
  }
  if(screen==='onboarding'&&id==='chip'&&scenario==='step-4'){
   const target=d=>first(d,'#wizardForm .ob-chip,#wizardForm .p3-interest-chip:has(button)');let started=false;
   return {target,prepare(d){const modal=first(d,'[role=dialog][data-state=open]');if(modal){const checked=first(modal,'[role=checkbox][aria-checked=true]');if(!checked)first(modal,'[role=checkbox]:not(:disabled)')?.click();else first(modal,'button','完成')?.click();return false;}
    if(first(d,'[role=dialog]'))return false;if(target(d))return true;const open=first(d,'button','新增技能');if(open&&!started){started=true;open.click();}return false;}};
  }
  if(id==='feedback'&&((screen==='mentee-reservations'&&scenario==='history')||(screen==='chat'&&scenario==='booking-mentor-history'))){
   const target=d=>first(d,c(id).selector);
   return {target,prepare(d){if(target(d))return true;const b=first(d,'.booking-card .primary-button',screen==='chat'?'確認會談':'填寫回饋');if(!b)return false;b.click();return true;}};
  }
  return pass();
 };
})();

/* catalog: verified child links */
(()=>{
 const d=window.HUB_DATA;
 function include(id,screen,key,selector){
  const c=d.components.find(o=>o.id===id),s=d.screens.find(o=>o.id===screen);
  if(!c||!s||!s.scenarios.some(([k])=>k===key))throw Error('child example invalid: '+id+' '+screen);
  if(!s.components.includes(id))s.components.push(id);
  if(!c.screens.includes(screen))c.screens.push(screen);
  (c.examples??={})[screen]??=key;
  if(selector&&!c.selector.includes(selector))c.selector+=','+selector;
 }
 include('input','home','default','form.hero-search[role="search"] input');
 include('level-badge','home','default','.people-gallery .dir-level.portrait-level');
 include('input','milestones','milestone','.p3-modal[role="dialog"] input[aria-label="里程碑標題"]');
 include('textarea','milestones','milestone','.p3-modal[role="dialog"] textarea[aria-label="里程碑說明"]');
 include('avatar','chat','conversation','.thread-header img.avatar');
 include('avatar','feedback-tip','tip-feedback','.feedback-person img.avatar');
 include('avatar','history','form','.xt730-dialog-context img');
 include('avatar','login-feedback','default','.xt-person img');
})();
