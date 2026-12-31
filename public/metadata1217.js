// Inspector metadata only. Load after registry1217.js and catalog1217.js, before hub.js.
// Keep product routing, state, samples, legacy deep links, and historical screen IDs intact.
(() => {
  'use strict';
  const D=window.HUB_DATA, M=window.HUB_COMPONENT_MAP;
  const mentor=window.HUB_IDENTITY_RELEASE, learner=window.HUB_MENTEE_RELEASE;
  const date=mentor.date, get=id=>D.components.find(c=>c.id===id), page=id=>D.screens.find(s=>s.id===id);
  const original=window.hubScreenSource;
  const product=(scene)=>mentor.source+'?'+new URLSearchParams({scene,mode:'play'});
  const hub=(screen,scenario)=>location.origin+'/?'+new URLSearchParams({screen,scenario,mode:'play'});
  const demo=(s,k,note)=>({...s,source:hub(s.id,k),sourceKind:'design',version:'Hub 互動情境',date,note});
  const native=(s,k,note)=>({...s,source:product(k),sourceKind:'design',version:mentor.label,date,commit:mentor.revision,note});
  const noteById={
    'mentor-plans':'套用可預約時段。免費方案至少提前 48 小時，收費方案可另設提前時間。每週上限依台灣時間週一到週日的會談日期計算。一般預約依時長分列。',
    signin:'這是登入流程示範，不會連線至帳號服務。登入失敗另有獨立情境。',
    verify:'顯示驗證信寄送提示，供註冊流程預覽。',
    verified:'驗證成功後可繼續設定個人資訊。連結失效另有獨立情境。',
    forgot:'輸入電子郵件地址，預覽申請重設密碼的流程。',
    'forgot-sent':'顯示重設密碼的寄信提示，不會實際寄信。',
    reset:'輸入新密碼並再次確認。','reset-done':'顯示重設密碼完成提示。',
    'mentor-calendar':'導師可檢視本人資料、方案與評價。設定可預約時段會開啟「方案時段」。',
    'public-profile':'問卷只提供文字題與單選題，可在文字題貼上網址。沒有上架方案時仍可瀏覽導師介紹，顯示「此導師目前尚未開放預約」。',
    'mentee-reservations':'學員預約清單含即將到來、等待回覆、歷史紀錄與空清單，使用 Hub 示範資料。',
    favorites:'預覽收藏清單、取消收藏與空清單。收藏操作與導師名錄、公開頁連動。',
    privacy:'隱私權政策保留前端內容，可切換訪客、學員和導師身分。',
    terms:'服務條款保留前端內容，可切換訪客、學員和導師身分。',
    maintenance:'沿用前端的維護提示畫面。'
  };
  for(const [id,note] of Object.entries(noteById))page(id).note=note;
  for(const id of ['mentee-edit','mentee-profile','mentor-plans','mentor-search','public-profile'])Object.assign(page(id),{version:mentor.label,date});
  // The selector includes shortcuts. Report their actual destination rather than a stale fallback.
  window.hubScreenSource=function source(s,k){
    const id=s.id;
    if((id==='onboarding'||id==='mentor-form')&&/^step-[1-6]$/.test(k)){
      const form=id==='onboarding'?window.HUB_LEARNER_FORM:window.HUB_MENTOR_FORM;
      const view={...original(s,k),version:form.label,date:form.date,note:s.note};delete view.commit;return view;
    }
    if(id==='mentee-card'){
      return {...original(s,k),version:'學員站 v39 · 完成小卡',date:window.HUB_LEARNER_FORM.date,commit:window.HUB_LEARNER_FORM.revision,note:s.note};
    }
    if(id==='mentor-welcome'&&['welcome','card-back'].includes(k)){
      return {...original(s,k),version:'導師站 v110 · 完成小卡',date:window.HUB_MENTOR_FORM.date,commit:window.HUB_MENTOR_FORM.revision,note:s.note};
    }
    const alias=window.hubScenarioDestination(id,k);
    if(alias)return source(page(alias.screen),alias.scenario);
    if(id==='mentor-calendar'&&(k==='schedule'||k==='empty'))return source(page('mentor-plans'),k==='empty'?'plan-schedule-empty':'plan-schedule');
    // A reference link must not silently open a different tab, a different person or a retired form.
    if(id==='history'&&['edit-feedback','unlisted-feedback'].includes(k))return demo(s,k,k==='edit-feedback'?'#731 編輯已送出的回饋，帶入原分數與評語。':'#731 學員仍可編輯未公開的回饋，儲存後維持未公開。');
    if(id==='history'&&['form','rating','failure'].includes(k))return demo(s,k,'#730 單場回饋示範，保留原本的表單、評分與送出失敗狀態。');
    if(id==='mentee-reservations'&&['default','pending'].includes(k))return demo(s,k,'沿用導師站的學員預約清單。獨立站沒有這個分頁的專屬網址，這裡直接開啟「'+s.scenarios.find(([v])=>v===k)[1]+'」。');
    if(id==='public-profile'&&['default','public','public-mentor'].includes(k))return {...native(s,k==='public-mentor'?k:'public-plans',s.note),source:product(k==='public-mentor'?k:'public-plans')+'&person=zahra'};
    if(id==='chat'){
      if(['list','conversation','sending','attachment-limit','attachments','attachments-1','attachments-3','attachments-10','failure','attachment-failure','drafts','history-loading','previews','empty','list-failure','invalid-link','forbidden-link','unread','empty-unread','unread-99','search','search-content','search-file','search-short','new','first-failure','deleted-mentor','deleted-mentee'].includes(k))return {...s,source:'https://xtalent-chat-654.bonny80.chatgpt.site/preview.html?scene='+encodeURIComponent(k),sourceKind:'design',date,note:'對話內容沿用聊聊獨立站。頁首、帳號選單與返回路徑使用 Hub 共用導覽。'};
      return demo(s,k,'聊聊專用示範：'+(s.scenarios.find(([v])=>v===k)?.[1]||k)+'。保留指定的操作起點與範例資料。');
    }
    if(id==='signin'&&k==='error')return demo(s,k,'Hub 保留登入失敗的示範，與一般登入表單分開檢視。');
    if(id==='verified'&&k==='failure')return demo(s,k,'Hub 保留驗證連結失效及返回重試的示範。');
    if(id==='public-profile'&&['booking-paid','booking-free','booking-no-questions','public-no-plans','public-unavailable'].includes(k))return native(s,k,s.note);
    if(id==='mentor-search'){
      if(['menu','no-ratings','favorite-login','favorite-saved'].includes(k))return demo(s,k,'使用共用導師名錄，另由 Hub 示範「'+s.scenarios.find(([v])=>v===k)[1]+'」。');
      if(k==='mentor-search-filters')return native(s,k,'技能、主題與產業都可多選。同類符合任一項，跨類須同時符合，未選的類別略過。');
      if(k==='empty'||k==='mentor-search-empty')return native(s,'mentor-search-empty','使用沒有符合結果的關鍵字，保留搜尋與清除條件的操作。');
      return native(s,k==='guest'?'auth-guest':'mentor-search',s.note);
    }
    if(id==='mentee-edit'&&k==='empty')return demo(s,k,'舊會員或首次切換的學員可先使用，編輯並儲存時才需補填地區和工作年資。');
    const r=original(s,k);
    if(id==='history'&&k==='default'&&/\bv72\b/.test(String(r.version)))return demo(s,k,'學員預約歷史紀錄；單場回饋另保留 #730 的表單、評分與失敗示範。');
    if(r.version==='Hub 互動情境'){
      const result={...r,note:id==='mentor-plans'?'Hub 示範尚未設定可預約時段的空白狀態。':s.note};
      delete result.commit;return result;
    }
    return r;
  };
  const at=(id,k)=>window.hubScreenSource(page(id),k).source;
  const scope=c=>{if(M.newDesigns[c.id])M.newDesigns[c.id].scope=c.rules.join(' ');};
  const rules=(id,...values)=>{const c=get(id);c.rules=values;scope(c);};
  // Source annotations are shown verbatim by the inspector. Preserve dates and IDs of historical records.
  for(const c of D.components){
    if(/^導師站 v72 · app\//.test(c.mapping))c.mapping=c.mapping.replace(/^導師站 v72/,mentor.label);
    if(/^導師中心 v72/.test(c.mapping))c.mapping=c.mapping.replace(/^導師中心 v72/,mentor.label);
    for(const change of c.changes||[])if(change.text==='導師站 v72 元件清單及適用情境。')change.text='導師站元件清單與適用情境（歷史版本 dbc28b1）。';
    if(c.sourceUrl===mentor.source+'?scene=plan-schedule')c.sourceUrl=product('plans-availability');
  }
  const ref=window.MENTOR_REFERENCES['mentor-components'];
  Object.assign(ref,{source:product('components'),version:mentor.label,date,commit:mentor.revision});
  get('input').rules=get('input').rules.map(x=>x==='姓名上限與字數顯示依原 v7。'?'建立導師或學員資料時，姓名必填，長度為 1 至 20 字。':x);
  get('booking').mapping=mentor.label+' · app/MentorWelcome.tsx、app/ActivationChecklist.tsx';
  rules('booking','「設定時段」開啟可預約時段設定；「前往導師頁」開啟自己的導師頁。');
  get('mentor-reviews').mapping=mentor.label+' · app/MentorReadView.tsx、app/ExpandableReview.tsx';
  get('mentor-guidelines').sourceFile='MentorOnboardingFields.tsx';
  get('mentor-guidelines').mapping=mentor.label+' · app/MentorOnboardingFields.tsx、app/onboarding/role.js';
  get('account-menu').mapping='共用帳號選單 · MentorHeader.tsx，Hub 另提供選單展開的示範。';
  get('favorites-header').mapping='共用頁首 · 收藏清單與導師名錄';
  rules('favorites-header','訪客可註冊或登入。登入後，點選頭像可展開帳號選單。','寬度不足時，次要導覽收進選單。');
  get('favorite-login').mapping='訪客收藏的登入提示 · 對照 MentorBookmarkButton 的訪客案例，登入後的返回流程由 Hub 示範。';
  get('mentor-profile').mapping='導師站的本人頁與 Hub 的公開頁示範 · #736 評價分頁';
  for(const id of ['button','booking'])for(const item of get(id).changes)if(item.date==='2026-11-03'&&item.text.includes('稍後再設定')&&!item.text.startsWith('當時'))item.text='當時的設計：'+item.text+' 現行入口為「前往導師頁」。';
  get('direction-tabs').sourceUrl=product('mentee-edit');
  get('owner-plan-manage').sourceUrl=product('owner-filled');
  // Product scene names differ from the Hub shortcuts. An unqualified /onboarding/ opens signup.
  const sources={
    'registration-role':['signup','choose'],'mentor-guidelines':['mentor-form','step-2'],
    'editable-avatar':['mentor-form','owner-edit'],checkbox:['mentor-form','step-2'],
    'onboarding-stepper':['mentor-form','step-1'],'onboarding-navigation':['mentor-form','step-1'],
    'onboarding-frame':['mentor-form','step-1'],'onboarding-fields':['onboarding','step-4'],
    'mentor-expertise':['mentor-form','step-3'],'mentee-preferences':['onboarding','step-4'],
    'completion-actions':['mentee-card','default'],'member':['mentor-welcome','welcome'],
    'booking':['mentor-welcome','welcome'],'mentor-bio':['mentor-welcome','welcome'],
    'mentor-reviews':['mentor-calendar','owner-reviews'],'expandable-review':['mentor-calendar','owner-reviews-expanded'],
    'account-menu':['mentor-search','menu'],'favorites-header':['favorites','default'],'favorite-login':['mentor-search','favorite-login'],
    'pool-filters':['mentor-search','mentor-search-filters'],'pool-applied':['mentor-search','mentor-search-empty'],
    'pool-empty':['mentor-search','mentor-search-empty'],'mentee-card-intro':['mentee-card','many']
  };
  for(const [id,target] of Object.entries(sources))get(id).sourceUrl=at(...target);
  // welcomeSample('multi') deliberately clears about. Use the filled card to inspect the two-line bio.
  get('mentee-card-intro').examples['mentee-card']='many';
  get('mentee-card-intro').selector='.xt-member-card--mentee .member-detail-scroll:has(.fr-member-about)';
  // Onboarding-only rules. Keep personal profile editing separate.
  const onboardingDate=window.HUB_MENTOR_FORM.date;
  const cardMotion='觸控滑動時小卡維持 −1.5° 傾斜，點按可翻面。桌機滑鼠移入時轉正，移開後恢復傾斜。';
  for(const id of ['mentor-welcome','mentee-card'])page(id).note=page(id).note.replace(/。?$/, '。')+cardMotion;
  for(const id of ['member','mentee-welcome-brand-card'])get(id).rules.push(cardMotion);
  const updates={
    'mentor-expertise':'第 2 步「基本資料」在上傳前顯示「預覽頭像不能代替本人照片」。未上傳時提示「請上傳本人照片」。第 3 步的服務與專業能力各選 1 至 10 項，漏選時各自提示。',
    'mentee-preferences':'第 3 步至少勾選 1 個職位。第 4 步的技能與主題各選 1 至 10 項。按「完成建立」後，漏選的欄位分別顯示「請至少選擇一項技能」「請至少選擇一項主題」。每欄預留一行，補選後只清除該欄提示。',
    'onboarding-fields':'服務、技能和主題各選 1 至 10 項。桌機和平板以對話框選取，手機從底部展開。標籤可逐項移除。'
  };
  for(const [id,text] of Object.entries(updates)){
    const c=get(id);rules(id,text);
    c.mapping='#1069 · '+(id==='mentor-expertise'?'MentorOnboardingWizard':id==='mentee-preferences'?'MenteeOnboardingWizard':'OnboardingChoice');
    c.catalogDate=onboardingDate;
    c.changes=[{date:onboardingDate,ticket:'1069',text},...c.changes.filter(x=>x.ticket!=='1069')].slice(0,8);
  }
  page('onboarding').note=updates['mentee-preferences'];page('mentor-form').note=updates['mentor-expertise'];
  const frame=get('onboarding-frame');frame.catalogDate=onboardingDate;
  frame.mapping='#1070 · 導師站 v110、學員站 v39 · 新手引導';
  rules('onboarding-frame','導師六步、學員四步。進度列與操作列固定在內容區上下，表單內容可捲動。','全站頁尾位於步驟卡外，往下捲動頁面即可看到「關於」、「相關連結」、「XChange 社群連結」與「支持開發團隊」。');
  frame.changes.unshift({ticket:'1070',date:onboardingDate,text:frame.rules[1]});
  const footer=get('home-footer');
  for(const id of ['mentor-form','onboarding']){
    if(!footer.screens.includes(id))footer.screens.push(id);
    if(!page(id).components.includes(footer.id))page(id).components.push(footer.id);
    footer.examples[id]='step-1';
  }
  get('mentor-guidelines').mapping=window.HUB_MENTOR_FORM.label+' · MentorOnboardingFields.tsx';
  get('compact-picker').selector+=',#wizardForm .ob-choice';
  // The exit dialog belongs to both wizards. It is not the discard-changes dialog in profile editing.
  frame.rules.push('區塊內不放 Notification。提示出現、更新或清除時，卡片大小與操作位置不變。');
  frame.rules.push('內容超出卡片時才顯示淺灰圓角捲軸。桌機 4px、手機 3px，拖曳區寬 24px。滑過時加深，拖曳時顯示品牌色。');scope(frame);
  const exit=get('onboarding-exit');
  Object.assign(exit,{name:'OnboardingLeaveDialog',label:'離開資料建立確認',catalogDate:date,
    selector:'#exitDialog[open],body:has(#wizardForm) [role="dialog"][data-state="open"]:has(h2)',
    mapping:'#1022 · 導師 MentorOnboarding.tsx、學員 onboarding/auth.js · OnboardingLeaveDialog',
    examples:{...exit.examples,onboarding:'step-1','mentor-form':'step-1'},
    hint:'建立資料時，點選頁首的 X-Talent 標誌即可查看離開確認視窗。',
    sourceUrl:at('onboarding','step-1')});
  for(const id of ['onboarding','mentor-form']){
    if(!exit.screens.includes(id))exit.screens.push(id);
    if(!page(id).components.includes(exit.id))page(id).components.push(exit.id);
  }
  rules(exit.id,'建立導師或學員資料時，從頁首前往其他頁面前，先顯示「離開資料建立」及「已填寫的資料會保留」。','選「繼續填寫」留在原步驟；選「離開」前往原本要去的頁面。學員示範的草稿只保留在目前分頁的工作階段。');
  if(!exit.changes.some(x=>String(x.ticket)==='1022'))exit.changes.unshift({ticket:'1022',date,text:'導師與學員引導共用離開確認規則，並補上桌機、手機及鍵盤操作案例。'});
  const story={name:'OnboardingLeaveDialog',title:'開啟（桌機）',state:'open',url:D.storybook+'?path=/story/'+encodeURIComponent('業務模組元件-新手引導-onboarding-onboardingleavedialog--open')};
  const dialog=get('leave-editor-dialog').system;
  Object.assign(exit.system,{origin:'existing',label:'有案例',story,roles:[...dialog.roles],tokens:[...dialog.tokens],parts:['button']});
  M.existing[exit.id]=story;
})();
