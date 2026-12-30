// Delivery: use the released independent products for overlapping routes. Leave special Hub-only simulations addressable.
(()=>{
 const D=window.HUB_DATA,screen=id=>D.screens.find(s=>s.id===id),date='2026-12-17';
 const home=screen('home'),card=screen('mentee-card'),about=screen('about'),pool=screen('mentor-search');
 const urls={home:'https://xtalent-explore-proposal.bonny80.chatgpt.site/',mentor:window.HUB_IDENTITY_RELEASE.source,mentee:window.HUB_MENTEE_RELEASE.source};
 const addTicket=(id,name,targets)=>{let t=D.tickets.find(t=>t.id===id);if(!t)D.tickets.push(t={id});Object.assign(t,{name,date});for(const key of targets){let p=screen(key);if(!p.tickets.includes(id))p.tickets.push(id)}};
 addTicket('986','首頁改版',['home','mentor-search','about','public-profile']); addTicket('997','學員完成小卡與多職位資料',['mentee-card','mentee-profile','mentee-edit']);
 addTicket('1021','新手引導必填欄位與已選數量',['mentor-form','onboarding']);
 addTicket('1020','首次建檔的精簡頁尾',['mentor-form','onboarding']);addTicket('1022','離開引導前確認',['mentor-form','onboarding']);
 addTicket('984','共用元件規格',['home','mentor-search','about','mentee-card','mentee-growth','mentor-form','onboarding']);
 Object.assign(home,{date:'2026-12-31',version:'首頁 v30',source:urls.home,sourceKind:'design',description:'搜尋導師、預約三步驟、交流方式、加入、學員回饋及社群活動',note:'首屏捷徑帶關鍵字進導師池；照片直達該導師公開頁。活動未開放前只顯示籌備提示。姓名、圖片與引言為版型示例。'});
 home.scenarios=[['default','訪客 · 完整首頁'],['steps','一對一會談 · 預約三步驟'],['methods','交流方式'],['cta','訪客 · 加入入口'],['mentee-cta','學員 · 加入入口'],['mentor-cta','導師 · 加入入口'],['quotes','學員回饋輪播'],['activities','社群活動 · 籌備中']];
 Object.assign(about,{date:'2026-12-31',version:'首頁 v30',source:urls.home+'about/',sourceKind:'design',note:'認識社群，保留目前的使用身分。'});
 Object.assign(pool,{date,version:'三站共用 · v103',source:urls.home+'mentors/',sourceKind:'design',note:'技能、主題、產業都可多選。同類符合任一項，跨類須同時符合，未選的類別略過。等級功能上線前不顯示等級。'});
 Object.assign(card,{date,version:'學員站 v32',sourceKind:'design',note:'卡高 490px。自介最多兩行，僅摘要一列技能，顯示不下的技能合併為 +N。未填的欄位不留空列，完整資料可由「編輯資料」查看。'});
 card.scenarios.push(['multi','多職位 · 技能摘要'],['long','過長的技能標籤'],['many','多筆技能 · +N'],['minimal','僅填姓名'],['location','只填地區'],['years','只填年資'],['no-about','未填自介'],['no-skills','未填技能'],['long-name','長姓名與職稱']);
 screen('history').scenarios.push(['edit-feedback','編輯已送出的回饋'],['unlisted-feedback','評價未公開 · 查看與編輯']);
 const old=window.hubRoleProductEntry;
 const native=new Set(['mentor-growth','mentor-bookings','mentor-income','booking-payment','team-support','feedback-tip','mentor-plans']);
 const roles=window.hubRoleProductEntry=(id,k)=>{
   if(['forgot','forgot-sent','reset','reset-done'].includes(id))return {path:'/identity/onboarding/',params:{view:id}};
   if(native.has(id))return {path:'/identity/',params:{scene:['plan-schedule','plan-schedule-empty'].includes(k)?'plans-availability':k}};
   // booking49: learner aliases must mount the same build as #834.
   if(id==='mentee-reservations'&&['default','pending','history','empty'].includes(k)||id==='history'&&['default','edit-feedback','unlisted-feedback'].includes(k))
     return {path:'/identity/',params:{scene:k==='empty'?'mentee-empty':'mentee-history'}};
   const product=old(id,k);if(product&&id==='mentee-card'&&!['default','card-back'].includes(k))product.params.example=k;
   return product;
 };
 // Use the same product for a plain link, the inspector and a shared link.
 // Archived entry experiments retain their original scene and their own labels.
 const chat=screen('chat');
 const labels={'profile':'過渡版時段（聊聊專用示範）','profile-v2':'導師公開頁 · 聯絡導師','booking-mentor-history':'Mentor · 歷史紀錄','booking-mentee-history':'Mentee · 歷史紀錄','self-profile':'本人頁（聊聊專用示範）','mentor-profile':'導師無法主動聯絡（聊聊專用示範）'};
 for(const pair of chat.scenarios)if(Object.hasOwn(labels,pair[0]))pair[1]=labels[pair[0]];
 chat.note='一般預約和導師公開頁使用目前的產品畫面。過渡版、首次聯絡、權限限制及錯誤處理保留聊聊專用示範。';
 const beforeBookingAlias=window.hubScenarioDestination;
 window.hubScenarioDestination=(id,k)=>{
   const match=id==='chat'&&/^booking-(mentor|mentee)(?:-(pending|history))?$/.exec(k);
   if(id==='chat'&&(k==='profile-v2'||k==='profile-no-reviews'))return {screen:'public-profile',scenario:k==='profile-no-reviews'?'no-reviews':'default'};
   if(match){
     const tab=match[2];
     return match[1]==='mentor'?{screen:'mentor-bookings',scenario:'bookings-'+(tab||'upcoming')}:{screen:'mentee-reservations',scenario:tab||'default'};
   }
   return beforeBookingAlias(id,k);
 };
 const prev=window.hubScreenSource;
 window.hubScreenSource=(s,k)=>{
   const id=s.id;if(id==='home'||id==='about'){const role=k.startsWith('member-')?k.substring(7):k.endsWith('-cta')?k.split('-')[0]:'guest';const anchor=({methods:'#exchange-methods',steps:'#booking-intro-title',activities:'#activities',quotes:'#hd-voices-title',cta:'#join-roles','mentor-cta':'#join-roles','mentee-cta':'#join-roles'})[k]||'';return {...s,source:s.source+(role!=='guest'?'?role='+role:'')+anchor}}
   if(id==='mentor-search')return {...s,source:urls.home+'mentors/?role='+(['guest','favorite-login'].includes(k)?'guest':'mentee')};
   // The copied report is a standalone page, not the member workspace preview.
   if(id==='growth-report'&&['report-shared','report-private'].includes(k))return {...s,source:urls.mentee+'growth-report/'+(k==='report-private'?'alex-chen':'alex-journey')+'/',date,version:'學員站 v32',sourceKind:'design'};
   if(s.module==='growth')return {...s,source:urls.mentee+'?scene='+k+'&mode=play',date,version:'學員站 v32',sourceKind:'design'};
   if(id==='mentor-plans'&&k==='plan-schedule-empty')return {...s,source:location.origin+'/?screen=mentor-plans&scenario=plan-schedule-empty&mode=play',sourceKind:'design',version:'Hub 互動情境',date,note:'同一個方案時段頁，尚未設定每週或特定日期的時段。'};
   let current=roles(id,k);if(!current&&window.hubMenteeProfileScene(id,k))current={path:'/identity/',params:{scene:window.hubMenteeProfileScene(id,k)}};
   if(current){let learner=current.path.startsWith('/mentee/'),rel=learner?window.HUB_MENTEE_RELEASE:window.HUB_IDENTITY_RELEASE;return {...s,version:rel.label,sourceKind:'design',date,source:rel.source+current.path.replace(/^\/(mentee|identity)\//,'')+'?'+new URLSearchParams({...current.params,mode:'play'}),commit:rel.revision}}
   const res=prev(s,k);if(id==='public-profile'||id==='favorites'||id==='mentee-reservations'||(id==='mentor-plans'&&k==='plan-schedule-empty'))return {...res,version:'Hub 互動情境',date,sourceKind:'design',source:location.origin+'/?screen='+id+'&scenario='+k+'&mode=play'};
   return res;
 };
 for(const p of D.screens){const k=p.scenarios[0][0],s=window.hubScreenSource(p,k);if(s.date===date)Object.assign(p,{date,version:s.version,sourceKind:'design',source:s.source})}
})();
