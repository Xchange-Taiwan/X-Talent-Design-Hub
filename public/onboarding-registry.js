// Design Hub entries for the current role-specific onboarding and flip cards.
(() => {
  const {screens, tickets, components} = window.HUB_DATA;
  const map = window.HUB_COMPONENT_MAP;
  const mentorSource = 'https://xtalent-mentor-742.bonny80.chatgpt.site/onboarding/';
  const menteeSource = 'https://xtalent-mentee-growth.bonny80.chatgpt.site/onboarding/';
  const date = '2026-12-17';
  const mentorSteps = ['姓名與 LinkedIn', '基本資料', '服務與專長', '工作經驗', '教育經歷', '個人連結'];
  const menteeSteps = ['個人資料', '職涯背景', '探索職位', '交流偏好'];
  const stepScenarios = steps => steps.map((name, i) => ['step-' + (i + 1), (i + 1) + ' · ' + name]);
  const screen = id => screens.find(entry => entry.id === id);
  const component = id => components.find(entry => entry.id === id);
  const addTickets = (entry, ...ids) => { entry.tickets = [...new Set([...entry.tickets, ...ids])]; };

  if (!tickets.some(t=>t.id==='827')) tickets.push({id:'827',name:'首頁與註冊 · 起始身分',date});
  tickets.push(
    {id:'992', name:'導師首次建立 · 六步引導', date},
    {id:'993', name:'學員首次建立 · 四步引導', date}
  );

  const mentorForm = screen('mentor-form');
  const mentorCard = screen('mentor-welcome');
  const menteeForm = screen('onboarding');
  const menteeCard = screen('mentee-card');
  const signup = screen('signup');
  for (const [id,name] of [['1000','學員交流偏好三份獨立清單'],['1002','學員完成頁副標與按鈕'],['1004','雙身分完成小卡']]){
    if(!tickets.some(t=>t.id===id))tickets.push({id,name,date});
  }
  for(const page of [menteeForm,screen('mentee-profile'),screen('mentee-edit')])addTickets(page,'1000');
  addTickets(menteeCard,'1000','1002','1004');
  addTickets(mentorCard,'1004');
  const flatPreferences=component('direction-tabs');
  flatPreferences.name='MenteePreferenceSection';
  flatPreferences.catalogDate=date;
  flatPreferences.changes.unshift({ticket:'1000',date,text:'職位、技能與主題各自獨立並可多選'});
  const story = (componentName, state, name) => {
    const id=window.HUB_STORY_REFERENCES[componentName].split('--')[0]+'--'+state;
    return {name,url:window.HUB_DATA.storybook+'?path=/story/'+encodeURIComponent(id)};
  };
  flatPreferences.rules.push('每項標題旁顯示自己的「已選 X / 10」','可移除的已選標籤使用 CompactCategoryPicker 的 brand-100 底色與 brand-700 文字');
  map.newDesigns[flatPreferences.id]={
    level:'既有延伸',scope:'技能和主題依職位分組，各自顯示已選數量和漏選提醒。',
    reuse:[
      story('MenteePreferenceSection','editor-counts-and-required','個人頁編輯'),
      story('MenteePreferenceSection','wizard-positions-only','引導中的職位選擇'),
      story('MenteePreferenceSection','wizard-preferences-only','引導中的技能與主題'),
      story('CompactCategoryPicker','editor-variant','可移除的已選標籤')
    ]
  };
  addTickets(signup, '827', '836', '890');
  addTickets(screen('home'),'827');
  for(const id of ['verify','verified']) addTickets(screen(id),'827','836');
  signup.scenarios=[['default','註冊帳號'],['choose','選擇起始身分']];
  signup.note='完成帳號註冊後先選學員或導師，再建立該身分的資料';
  addTickets(mentorForm, '992');
  addTickets(mentorCard, '992', '1008');
  for(const [id,name] of [['1008','新手引導欄位與年資格式'],['1069','服務、技能與主題的多選操作'],['1070','新手引導使用全站頁尾']]){
    if(!tickets.some(t=>t.id===id)) tickets.push({id,name,date:'2026-12-24'});
  }
  for (const form of [mentorForm,menteeForm]) {
    form.tickets=[...new Set(['1069','1070','1008',...form.tickets])];
  }
  addTickets(menteeForm, '993', '972');
  addTickets(menteeCard, '993');

  // Old catalog links open the matching current step, while D-5 remains a single editor
  const oldMentorStep={
    fresh:1,partial:2,complete:6,'name-edit':1,'service-open':3,
    'work-empty':4,'work-filled':4,'work-new':4,'period-error':4,
    'education-empty':5,'education-filled':5,'education-new':5,
    'links-empty':6,'link-error':6,'required-error':1,'image-error':2
  };
  window.hubCurrentScenario=(page,key)=>{
    if(page!=='mentor-form')return key;
    if(oldMentorStep[key])return 'step-'+oldMentorStep[key];
    if(['save-error','saving','leave'].includes(key))return 'owner-edit';
    return key;
  };
  mentorForm.scenarios=[...stepScenarios(mentorSteps),['owner-edit','D-5 · 編輯導師資料']];
  menteeForm.scenarios = stepScenarios(menteeSteps);
  menteeForm.name = '學員新手引導';
  menteeCard.scenarios = [['default','建立成功 · 小卡正面'], ['card-back','學員小卡背面']];
  for (const page of [mentorForm, menteeForm, menteeCard]) delete page.reviewDecision;
  mentorForm.note = '登入後首次成為導師採 D-1 六步。既有導師的 D-5 資料編輯沿用整頁表單';
  mentorCard.note = 'D-2 導師完成小卡可翻面，並提供設定時段和前往導師頁';
  menteeForm.note = '第 3 步至少選 1 個職位，第 4 步至少選 1 個技能和 1 個主題。每欄分開計數，最多 10 項。';
  menteeCard.note = '完成頁標題下方顯示「接下來，找一位導師聊聊吧」，完成卡可翻面並提供編輯入口，下方依序為「開始尋找導師」及「前往個人頁」';
  screen('mentee-profile').note='個人頁彙整各職位的技能與主題。清空職位並儲存後顯示「尚未選擇職位」。';
  screen('mentee-edit').note='編輯時地區和工作年資必填，漏填會在各欄下提示。職位可選 0–10 個，每個職位各選 1–10 項技能與主題。儲存時一併移除已刪職位的選擇。';
  screen('role-switch').note='導師資料尚未完成時顯示「補齊必填資料後即成為導師，並公開在導師搜尋」。關閉後若仍未完成，重整或登入時再次提醒。學員可略過，之後從選單編輯學員資料。';

  window.hubOnboardingEntry = (id, scenario) => {
    const match = /^step-([1-6])$/.exec(scenario);
    const step = match ? Number(match[1]) : 1;
    if (id === 'mentor-form' && (match || scenario === 'fresh')) {
      return {role:'mentor', view:'steps', step, entry:'existing'};
    }
    if (id === 'onboarding' && step <= menteeSteps.length) {
      return {role:'mentee', view:'steps', step, entry:'register'};
    }
    if (id === 'mentor-welcome' && ['welcome','card-back'].includes(scenario)) {
      return {role:'mentor', view:'complete', face:scenario === 'card-back' ? 'back' : 'front', entry:'existing'};
    }
    if (id === 'mentee-card') {
      return {role:'mentee', view:'complete', face:scenario === 'card-back' ? 'back' : 'front', entry:'register'};
    }
  };

  // Use the published products for both normal navigation and scoped catalog previews
  const mentorPath='/identity/', menteePath='/mentee/';
  window.hubRoleProductEntry=(id,scenario)=>{
    const state=window.hubOnboardingEntry(id,scenario);
    if (state) {
      if(state.view==='complete'&&state.role==='mentor') return {path:mentorPath,params:{scene:state.face==='back'?'card-back':'welcome'}};
      const path=state.role==='mentor'?mentorPath:menteePath;
      return {path:path+'onboarding/',params:{...state,preview:'1'}};
    }
    if(['verify','verified'].includes(id)&&scenario==='default')return {path:mentorPath+'onboarding/',params:{view:id}};
    if(id==='signin'&&scenario==='default')return {path:mentorPath+'onboarding/',params:{view:'login'}};
    if(id==='signup') return {path:mentorPath+'onboarding/',params:{view:scenario==='choose'?'choose':'signup',track:'dual'}};
    if(id==='mentor-calendar'&&window.MENTOR_SCREENS[id]?.scenes[scenario]) return {path:mentorPath,params:{scene:window.MENTOR_SCREENS[id].scenes[scenario]}};
    if(id==='mentor-form'&&window.MENTOR_SCREENS[id]?.scenes[scenario]) return {path:mentorPath,params:{scene:window.MENTOR_SCREENS[id].scenes[scenario]}};
    if(id==='role-switch'&&screen(id)?.scenarios.some(([key])=>key===scenario)) return {path:mentorPath,params:{scene:scenario}};
  };
  window.hubLiveRoleEntry=(id,scenario,role)=>{
    if(id==='mentor-form'&&(!scenario||scenario==='fresh'||scenario==='step-1')){
      if(!role)return {path:mentorPath+'onboarding/',params:{view:'signup'}};
      return {path:mentorPath+'onboarding/',params:{view:'steps',role:'mentor',entry:'existing',account:'1'}};
    }
    if(id==='mentee-profile'||id==='mentee-edit')return {path:mentorPath+'profile/1'+(id==='mentee-edit'?'/edit/':'/'),params:{account:'1'}};
    if(id==='mentor-calendar'&&(!scenario||scenario==='owner'))return {path:mentorPath,params:{account:'1'}};
    return null;
  };
  const priorSource = window.hubScreenSource;
  window.hubScreenSource = (page, scenario) => {
    const target=window.hubRoleProductEntry(page.id,scenario);
    if(!target) return priorSource(page,scenario);
    const isMentee=target.path.startsWith(menteePath);
    const product=isMentee?window.HUB_MENTEE_RELEASE:window.HUB_IDENTITY_RELEASE;
    const url=new URL(target.path.slice((isMentee?menteePath:mentorPath).length),isMentee?new URL('/',menteeSource):new URL('/',mentorSource));
    url.search=new URLSearchParams({...target.params,mode:'play'});
    return {...page,sourceKind:'design',source:url.href,version:product?.label||'產品站',date};
  };

  function registerComponent(id, name, label, usedIn, examples, rules, ticket, sourceUrl) {
    const record = {
      id, name, label, kind:'組合元件', screens:usedIn, examples, rules, sourceUrl,
      selector:'[data-hub-component="' + id + '"]', catalogDate:date,
      changes:[{ticket,date,text:rules[0]}], mapping:'Design Hub · 新手引導與完成卡'
    };
    components.push(record);
    for (const entry of usedIn) screen(entry).components.push(id);
    map.newDesigns[id] = {level:'組合元件', scope:rules[0], reuse:[]};
  }
  const wizardScreens = ['mentor-form','onboarding'];
  const wizardExamples = {'mentor-form':'step-1', onboarding:'step-1'};
  registerComponent('onboarding-stepper', 'OnboardingProgress', '建立資料進度', wizardScreens, wizardExamples,
    ['固定以同一中心對齊進度與步驟卡。導師六步、學員四步，進度列標示已完成及目前步驟'], '992', mentorSource);
  registerComponent('onboarding-fields', 'OnboardingStepFields', '新手引導欄位', wizardScreens,
    {'mentor-form':'step-2',onboarding:'step-4'},
    ['學員第 3 步至少選 1 個職位，第 4 步至少選 1 個技能和 1 個主題。導師第 3 步的服務和專業能力也各至少選 1 項。每欄最多 10 項。'], '993', menteeSource);
  registerComponent('onboarding-navigation', 'OnboardingStepNavigation', '上一步與下一步', wizardScreens, wizardExamples,
    ['返回前一步保留輸入。最後一步完成建立並開啟對應的完成小卡'], '992', mentorSource);
  registerComponent('completion-actions', 'OnboardingCompletionActions', '完成後的下一步', ['mentor-welcome','mentee-card'],
    {'mentor-welcome':'welcome','mentee-card':'default'},
    ['導師可設定時段或前往導師頁；學員主按鈕「開始尋找導師」、次按鈕「前往個人頁」，窄螢幕空間不足時依序上下排列'], '972', menteeSource);

  // Inspect the native control in each product instead of a lookalike in the workbench
  const selectors={
    'onboarding-stepper':'.onboarding-frame-top .onboarding-progress',
    'onboarding-fields':'.onboarding-frame-content',
    'onboarding-navigation':'.onboarding-frame-actions',
    'completion-actions':'.member-completion-next,.member-completion-actions'
  };
  for(const [id,selector] of Object.entries(selectors))component(id).selector=selector;

  const member = component('member');
  member.selector = '[data-hub-component="mentor-member-card"],.xt-member-card';
  member.rules = ['卡片正面顯示所選頭像、個人資料、服務及技能。背面顯示歡迎語', '卡片可翻面，編輯資料前往既有導師整頁編輯'];
  member.changes.unshift({ticket:'961',date,text:'套用 D-2 的導師資料建立完成卡與翻面'});
  const booking = component('booking');
  booking.selector = '[data-hub-component="completion-actions"] :is(a,button):first-child,.xt-welcome-next';
  booking.rules = ['「設定時段」前往方案時段的設定流程，「前往導師頁」開啟自己的導師頁'];
  booking.changes.unshift({ticket:'961',date,text:'核對完成頁的設定時段與導師頁入口'});
  const menteeMember = component('frontend-mentee-card');
  menteeMember.name = 'MenteeWelcomeFlipCard';
  menteeMember.label='學員完成卡・Storybook 原版';
  menteeMember.mapping='Storybook · MenteeWelcomeFlipCard';
  menteeMember.selector = '.xt-member-card--mentee';
  menteeMember.rules = ['兩面固定高 490px，資訊面顯示頭像、姓名與已填職稱和公司','職位、技能與主題各一列，放不下的標籤以 +N 收合','小卡內的「編輯資料」前往本人的編輯頁'];
  menteeMember.sourceUrl = story('MenteeWelcomeFlipCard','front-face','學員資訊面').url;
  menteeMember.previewUrl=menteeMember.sourceUrl;
  menteeMember.changes.unshift({ticket:'972',date,text:'同步 Evan 定案的學員完成翻卡'});
  map.existing[menteeMember.id]=story('MenteeWelcomeFlipCard','front-face','MenteeWelcomeFlipCard');
  delete map.newDesigns[menteeMember.id];

  const brandCard='mentee-welcome-brand-card';
  registerComponent(brandCard,'學員完成卡・品牌淺青','學員完成卡',['mentee-card'],{'mentee-card':'default'},[
    '卡高 490px、封面高 104px、頭像 84px，正面沿用導師卡的置中排列，背面顯示「歡迎成為 X-Talent 學員」',
    '個人資料下方只顯示已選的技能，最多三項，超出寬度的項目以 +N 表示，沒有選技能時直接略過整列',
    '技能共用表單的 InterestChip，使用 brand-100（#D6F5F5）與 brand-700（#1A7A7A），字級 13px、行高 22px、高 36px、圓角 30px，內距上下 7px、左右 14px，+N 使用中性細框',
    '所在地與年資放在卡片下方，編輯資料可查看完整個人資料'
  ],'1004',menteeSource);
  component(brandCard).selector='#main .xt-member-card--mentee';
  map.newDesigns[brandCard].reuse=[story('MenteeWelcomeFlipCard','many-interests','多個標籤與 +N')];
  component('mentor-guidelines').examples['mentor-form'] = 'step-2';
})();
