(() => {
 const D=window.HUB_DATA,M=window.HUB_COMPONENT_MAP,$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const iconRefresh=()=>window.lucide?.createIcons({attrs:{width:18,height:18,'stroke-width':1.6}});
 const mentorVersion=document.currentScript.dataset.mentorVersion;
 const shellVersion=[new URL(document.currentScript.src).searchParams.get('v'),document.currentScript.dataset.frameVersion].filter(Boolean).join('-');
 const q=new URLSearchParams(location.search),validTicket=t=>t==='all'||D.tickets.some(x=>x.id===t);
 // Match the actual example, not the wrapper shared by every onboarding step.
 // The legacy bridge also advertises unmounted or hidden examples as available.
 const catalogTargets={
  'mentor-expertise':'.native-onboarding-fields:has([data-field="have_topic"]):has([data-field="have_skill"])',
  'mentee-preferences':'.onboarding-frame-content:has([data-testid="mentee-preference-panel"])',
  'mentor-reviews':'#profile-panel-reviews:not([hidden]) .mp-reviews:has(.mp-review)',
  profile:'#editor-basic,.xt-profile-block,.editor-section',
  avatar:'img#mt-avatar-preview,.hd-quote:not([aria-hidden="true"]) figcaption > img,.xt-member-card__rotator[data-back="false"] .xt-member-card__portrait img,img.mp-avatar,.mp-avatar img,.avatar,.fr-portrait img,.xt730-dialog-context img,.xt-person img,.feedback-person img.avatar,.thread-header img.avatar'
 };
 for(const c of D.components){
  if(catalogTargets[c.id])c.selector=catalogTargets[c.id];
  if(c.id==='profile')c.examples={...c.examples,'mentor-form':'owner-edit'};
  if(c.id==='avatar')c.examples={...c.examples,home:'quotes','mentor-form':'owner-edit'};
 }
 function useFrameLocator(id){
  if(id==='avatar')return !['home','mentor-form','mentee-card'].includes(S.screen);
  return !catalogTargets[id];
 }
 const linkedComponent=D.components.find(component=>component.id===q.get('component'));
 const S={view:(q.get('view')==='library'||linkedComponent)?'library':'screens',ticket:validTicket(q.get('ticket'))?q.get('ticket'):'all',screen:q.get('screen')||linkedComponent?.screens[0]||(q.get('scene')==='landing'?'home':'history'),device:['desktop','tablet','mobile'].includes(q.get('device'))?q.get('device'):(innerWidth<620?'mobile':'desktop'),mode:q.get('mode')==='inspect'?'inspect':'play',scenario:q.get('scenario'),component:null,available:[],ready:false};
 if(S.screen==='mentor-plans'&&S.scenario==='plan-custom')S.scenario='plan-new';
 if(S.screen==='mentor-audit'){S.screen='mentor-form';S.scenario='fresh';S.ticket='all';}
 if(S.screen==='onboarding'&&/^step[1-5]$/.test(S.scenario))S.scenario='step-'+Math.min(4,Number(S.scenario.slice(4)));
 // Old product-only links may have a scene but no Hub catalog key.
 if(!q.has('screen')&&!linkedComponent&&q.has('scene')){
  const key=q.get('scene');
  const fixed={'plan-custom':['mentor-plans','plan-new'],'public-plans':['public-profile','default'],'auth-guest':['mentor-search','guest'],'mentor-search':['mentor-search','default'],'plans-availability':['mentor-plans','plan-schedule'],'owner-filled':['mentor-calendar','owner'],'owner-edit':['mentor-form','owner-edit'],'profile':['mentee-profile','default'],'profile-edit':['mentee-edit','default'],'profile-empty':['mentee-profile','empty'],'mentee-profile':['mentee-profile','default'],'mentee-edit':['mentee-edit','default'],'mentee-profile-empty':['mentee-profile','empty'],'mentee-avatar':['mentee-edit','avatar'],'growth':['mentee-growth','growth'],'card-back':['mentor-welcome','card-back'],'landing':['home','default']};
  const found=D.screens.find(x=>x.id!=='chat'&&x.scenarios.some(([k])=>k===key));
  if(Object.hasOwn(fixed,key))[S.screen,S.scenario]=fixed[key];else if(found&&key!=='default'){S.screen=found.id;S.scenario=key}
 }
 const restoreVisit=history.state?.hubProductVisit;
 const mentorReference=window.MENTOR_REFERENCES['mentor-components'];
 const legacyGallery=S.screen===mentorReference.id;
 S.catalog=(legacyGallery || (S.view==='library' && q.get('catalog')==='mentor'))?'mentor':'screen';
 if(legacyGallery || (S.catalog==='mentor' && !q.has('screen'))){
  S.view='library'; S.screen='mentor-form'; S.scenario=null; S.mode='play';
 }
 const validRole = value => value === 'mentor' || value === 'mentee' ? value : null;
 const chatKeys=['partner','reservation','person','conversation'];
 const chatParameters=url=>new URLSearchParams(chatKeys.filter(key=>url.searchParams.has(key)).map(key=>[key,url.searchParams.get(key)]));
 let chatContext=S.screen==='chat'?chatParameters(new URL(location.href)):new URLSearchParams();
 let memberRole = validRole(q.get('memberRole')), reopenAccount = false;
 // Only enum values are shareable; never serialize user input or account data.
 let plansFixture=S.screen==='mentor-plans'&&S.scenario==='plan-schedule'&&q.get('plans')==='filled';
 let incompleteFixture=S.screen==='mentor-growth'&&q.get('mentorSetup')==='incomplete';
 let pendingGuestBooking=null, resumePlan=null;
 // The profile uses local React state for its tabs. Keep the original data fixture
 // and role when the current tab cannot be represented by a standalone scene.
 const profilePanels=new Set(['default','public','public-mentor','guest','reviews','no-reviews','public-no-plans','public-unavailable']);
 const profileDefault=k=>['reviews','no-reviews'].includes(k)?'reviews':'overview';
 const initialPanel=S.screen==='public-profile'&&profilePanels.has(S.scenario);
 let profileTab=initialPanel&&['overview','reviews'].includes(q.get('profileTab'))?q.get('profileTab'):null;
 let reviewPage=initialPanel&&q.get('reviewPage')==='2'?2:1;
 function resetPanel(){profileTab=null;reviewPage=1;}
 function panelParams(p){
   if(S.screen!=='public-profile'||!profilePanels.has(S.scenario))return;
   if(profileTab&&profileTab!==profileDefault(S.scenario))p.set('profileTab',profileTab);
   if(reviewPage===2&&(profileTab||profileDefault(S.scenario))==='reviews')p.set('reviewPage','2');
 }
 const boundProfiles=new WeakSet();
 function bindPublicPanel(doc,token){
   if(S.screen!=='public-profile'||!profilePanels.has(S.scenario)||boundProfiles.has(doc))return;
   const root=doc.querySelector('.xt-product[data-page="public-booking"]');if(!root?.querySelector('#profile-tab-reviews'))return;
   boundProfiles.add(doc);
   if(profileTab)root.querySelector('#profile-tab-'+profileTab+'[aria-selected="false"]')?.click();
   // In guest and mentor mode React commits the review tab before we can select page 2.
   let restoreSecond=reviewPage===2;
   function reflect(){
     if(token!==frameToken||S.screen!=='public-profile'||!profilePanels.has(S.scenario)||!root.isConnected||root.dataset.page!=='public-booking')return;
     const current=root.querySelector('#profile-tab-reviews[aria-selected="true"]')?'reviews':root.querySelector('#profile-tab-overview[aria-selected="true"]')?'overview':null;
     if(!current)return;
     if(restoreSecond){
       restoreSecond=false;
       const second=root.querySelector('#profile-panel-reviews [aria-label="第 2 頁評價"]');
       if(current==='reviews'&&second&&second.getAttribute('aria-current')!=='page'){second.click();return;}
     }
     const page=current==='reviews'&&root.querySelector('#profile-panel-reviews [aria-current="page"]')?.textContent.trim()==='2'?2:1;
     if((profileTab||profileDefault(S.scenario))===current&&reviewPage===page)return;
     if(['default','public','reviews'].includes(S.scenario)&&memberRole!=='mentor'){
       S.scenario=current==='reviews'?'reviews':'default';renderControls();
     }
     profileTab=current;reviewPage=page;syncURL();renderInspector();
   }
   const observer=new MutationObserver(reflect);
   observer.observe(root,{attributes:true,subtree:true,attributeFilter:['aria-selected','aria-current']});
   doc.defaultView.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
   doc.defaultView.requestAnimationFrame(reflect);
 }
// #985: one per-review inbox shared by all authenticated routes, never by different demos.
const mail=(()=>{
 const id='xt985Hub',auth=r=>r==='mentor'||r==='mentee';let v=history.state?.[id]||null;
 const save=()=>history.replaceState({...history.state,[id]:v},'');
 const reset=()=>{v=null;delete window.xt985Avatar;save()};
 function visit(){if(v)return v;let mentor=2,mentee=1,role=null;
  if(S.screen==='role-switch'){
   const k=S.scenario;if(/-clear$|^role-(own|missing-mentor|missing-mentee)$/.test(k)){mentor=0;mentee=0}
   if(k==='role-mentor-unread')mentor=0;if(k==='role-mentee-unread')mentee=0;
   // Other shared scenarios use the product's returning dual-role inbox.
  }
  if(['mentee-profile','mentee-edit'].includes(S.screen)&&!auth49.isWelcome?.())mentor=0;
  if(auth49.isWelcome?.()||['mentor-welcome','mentee-card'].includes(S.screen)){mentor=0;mentee=0}
  v={run:'review985-'+crypto.randomUUID(),counts:{mentor,mentee},role};save();return v}
 const roleOf=doc=>doc?.querySelector('.identity-trigger[data-role]')?.dataset.role||doc?.querySelector('header.identity-header')?.dataset.role||memberRole||'mentee';
 function listParams(params){const data=visit(),role=memberRole||data.role||'mentee';params.set('memberRole',role);params.set('role',role);params.set('run',data.run+'-'+role);params.set('unread',data.counts[role]);params.set('roleInbox','1');if(data.origin)params.set('fromInbox','1')}
 // #890 Pass only the active owner's portrait to shared destinations. Never
 // serialize the image or account data into a screen link or session history.
 function remember(doc){
  const image=doc?.querySelector('.identity-trigger img')?.src;
  if(!image)return;
  const data=visit(),visitState=doc.defaultView.history.state?.xtRoleVisit;
  if(visitState?.account===true||auth49.isSelf())data.personalRole=roleOf(doc);
  if(visitState?.fixture)data.fixtureRole=roleOf(doc);
  window.xt985Avatar=image;
  save();
 }
 async function resumePortrait(account,stale){
  // #828 Restore the same single-role example after reloading search or chat.
  const fixture=!account&&!v?.personalRole&&auth(v?.fixtureRole)&&v.fixtureRole===memberRole;
  if(fixture&&!window.xt985Avatar){
   try{account=JSON.parse(sessionStorage.getItem('xt-own-profile'))}catch{return}
   if(account?.identity?.role!==memberRole)return;
  }
  const role=account?.identity?.role||v?.personalRole;
  if(!auth(role)||window.xt985Avatar)return;
  if(!account)try{const lib=await import('/identity/onboarding/role-account.js');account=await lib.readRoleAccount()}catch{return}
  if(stale()||account?.identity?.role!==role)return;
  const profile=account[role],selection=profile?.avatarSelection;
  const index=selection?.defaultIndex;
  if(selection?.kind==='uploaded'&&selection.url)window.xt985Avatar=selection.url;
  else if(selection?.kind==='default'&&Number.isInteger(index)&&index>=0&&index<6)
   window.xt985Avatar='/identity/onboarding/assets/'+(role==='mentor'?'mentor':'default')+'-avatar-'+(index+1)+'.webp';
  if(window.xt985Avatar&&!fixture){visit().personalRole=role;save()}
 }
 function go(doc){const data=visit();remember(doc);memberRole=roleOf(doc);data.role=memberRole;
  if(S.screen!=='chat'||S.scenario!=='list')data.origin={screen:S.screen,scenario:S.scenario,person:publicPerson,term:searchTerm,filters:[...filters],role:memberRole,scroll:(doc.querySelector('.xt-product,.p3-product')||doc.scrollingElement)?.scrollTop||0};
  save();chatContext=new URLSearchParams();navigateScreen('chat','list');}
 function receive(m){if(m.type==='inbox-role'&&auth(m.role)){const data=visit();memberRole=data.role=m.role;save();reopenAccount=true;chatContext=new URLSearchParams();navigateScreen('chat','list');return true}
  if(m.type==='inbox-count'&&auth(m.role)&&v&&m.run===v.run+'-'+m.role&&Number.isSafeInteger(m.count)&&m.count>=0){v.counts[m.role]=m.count;v.role=m.role;save();update($('#product').contentDocument);return true}
  if(m.type==='inbox-exit'&&v?.origin){const o=v.origin;delete v.origin;v.returning=true;v.scroll=o.scroll;memberRole=v.role||o.role;publicPerson=o.person;save();filters=new URLSearchParams(o.filters);searchTerm=o.term;chatContext=new URLSearchParams();let k=o.scenario;
   if(o.screen==='home'&&k.endsWith('-cta'))k=memberRole+'-cta';if(window.hubSharedAccountPage(o.screen)&&k.startsWith('member-'))k='member-'+memberRole;
   if(memberRole!==o.role&&['mentor-growth','mentor-bookings','mentor-income','mentor-plans','mentee-reservations','mentee-growth','mentee-profile','mentor-calendar'].includes(o.screen))navigateScreen(memberRole==='mentor'?'mentor-growth':'mentee-reservations',memberRole==='mentor'?'growth-l2':'default');else navigateScreen(o.screen,k);return true}
  return false}
 const buttons='.fr-message-entry,.fr-chat-fab,.p3-chat-fab,.chat-fab,.xt-inbox-link,.identity-menu a[href*="xtalent-chat-654"],.identity-menu [aria-label^="站內聊聊"]';
 function update(doc){if(!doc||doc!==$('#product').contentDocument)return;
  const trigger=doc.querySelector('.identity-trigger');if(!trigger)return;
  const data=visit(),role=roleOf(doc);if(!auth(role))return;
  const special=S.screen==='chat'&&S.scenario!=='list';
  const count=special?Number(doc.querySelector('.fr-message-entry[data-count]')?.dataset.count||doc.querySelector('.chat-fab .unread-count')?.textContent?.replace('+','')||0):data.counts[role];
  const other=role==='mentor'?'mentee':'mentor',unread=data.counts[other]>0;
  function mark(el){
   const own='.identity-dot[data-hub-unread]',native=el.querySelector('.identity-dot:not([data-hub-unread])');
   const host=el.querySelector('.identity-portrait')||el;
   let extra=el.querySelector(own);
   if(native){extra?.remove();if(native.hidden===unread)native.hidden=!unread;return}
   if(!unread){extra?.remove();return}
   if(!extra){
    extra=doc.createElement('i');extra.className='identity-dot';extra.dataset.hubUnread='';extra.setAttribute('role','img');extra.setAttribute('aria-label','有未讀聊聊');
   }
   if(extra.parentNode!==host)host.appendChild(extra);
  }
  function label(el,text){if(el.getAttribute('aria-label')!==text)el.setAttribute('aria-label',text)}
  label(trigger,'帳號選單，目前身分 '+(role==='mentor'?'Mentor':'Mentee')+(unread?'，另一身分有未讀聊聊':''));mark(trigger);
  for(const el of doc.querySelectorAll('.identity-track')){label(el,'切換為'+(other==='mentor'?'導師':'學員')+(unread?'，有未讀聊聊':''))}
  for(const el of doc.querySelectorAll(buttons)){
   el.dataset.mailEntry='true';if(special&&el.classList.contains('chat-fab'))continue;
   label(el,'站內聊聊'+(count?'，'+count+' 則未讀訊息':''));let badge=el.querySelector('.xt-inbox-count,.unread-count,:scope > span:not(:has(svg))');if(badge&&badge.textContent&&!/^\d+\+?$/.test(badge.textContent.trim()))badge=null;
   if(!count){if(badge)badge.hidden=true;continue}
   if(!badge){badge=doc.createElement('span');badge.className='xt-inbox-count';el.appendChild(badge)}badge.hidden=false;badge.setAttribute('aria-hidden','true');badge.classList.add('xt-inbox-count');let text=count>99?'99+':String(count);if(badge.textContent!==text)badge.textContent=text;
  }
  if(data.returning){delete data.returning;save();doc.defaultView.requestAnimationFrame(()=>{const surface=doc.querySelector('.xt-product,.p3-product')||doc.scrollingElement;if(surface)surface.scrollTop=data.scroll||0;const target=Array.from(doc.querySelectorAll(buttons)).find(x=>x.getClientRects().length);(target||trigger).focus({preventScroll:true})})}
 }
 function attach(doc){if(!doc.head||!doc.defaultView||doc.URL==='about:blank')return;
  const style=doc.createElement('style');style.textContent=window.XT985_CSS;doc.head.append(style);
  doc.defaultView.addEventListener('click',e=>{if(S.mode!=='play'||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button||!doc.querySelector('.identity-trigger'))return;
   const t=e.target.closest?.(buttons);if(!t)return;
   if(S.screen==='chat'){
    if(S.scenario==='list'&&new URL(doc.URL).searchParams.get('roleInbox')==='1'){
      e.stopImmediatePropagation();e.preventDefault();doc.querySelector('.identity-trigger[aria-expanded=true]')?.click();doc.defaultView.dispatchEvent(new doc.defaultView.Event('xt985-overview'));
    }return;
   }
   if(doc.querySelector('#wizardForm,#mentor-product form,.is-editing')&&t.matches('a[href]'))return;
   e.stopImmediatePropagation();e.preventDefault();go(doc)},true);
  const ob=new MutationObserver(()=>update(doc));ob.observe(doc.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-role','data-state','data-count']});doc.defaultView.addEventListener('pagehide',()=>ob.disconnect(),{once:true});update(doc);
 }
 return {listParams,attach,receive,reset,visit,remember,resumePortrait};
})();

 // Notification receipts follow an individual Hub walkthrough, independently of mail.
 let notificationRun=history.state?.xtBellRun;
 function resetNotifications(){notificationRun=crypto.randomUUID();history.replaceState({...history.state,xtBellRun:notificationRun},'')}
 if(!notificationRun)resetNotifications();
 function attachNotifications(doc){
   if(!doc.head||!doc.defaultView||doc.URL==='about:blank')return;
   const options={scope:()=>notificationRun,onCount:(role,count)=>{
     if(doc!==$('#product').contentDocument||S.screen!=='role-switch'||!S.scenario?.startsWith('role-alerts-'))return;
     const key='role-alerts-'+role;
     if(S.scenario!==key){S.scenario=key;memberRole=role;renderControls();syncURL()}
     const selected=$('#scenario').selectedOptions[0];
     if(selected&&selected.value===key)selected.textContent='站內通知 · '+(role==='mentor'?'導師':'學員')+(count?' '+count+' 則未讀':'已全部讀取');
   },enabled:()=>S.mode==='play',navigate:({role,tab})=>{
     if(doc!==$('#product').contentDocument||activeFrameRole()!==role)return;
     memberRole=role;reopenAccount=false;chatContext=new URLSearchParams();
     if(role==='mentor')navigateScreen('mentor-bookings','bookings-'+tab);
     else navigateScreen('mentee-reservations',tab==='upcoming'?'default':tab);
   }};
   const bell=window.XTNotifications.attach(doc,options);
   if(doc.location.pathname.includes('/onboarding/'))bell?.account('',true);
 }
 function resetAccountContext(){resetNotifications();if(history.state?.contact985)contactOrigin985(null);focusAfterContact=null;mail.reset();resetPanel();plansFixture=incompleteFixture=false;auth49.clear();pendingGuestBooking=null;resumePlan=null;memberRole=null;reopenAccount=false;chatContext=new URLSearchParams();}
 function activeFrameRole(){
  const doc=$('#product').contentDocument;
  const header=doc?.querySelector('.identity-header[data-role]') || doc?.querySelector('.hub-account-host')?.shadowRoot?.querySelector('.identity-header[data-role]');
  if(doc?.querySelector('.xt-product[data-member="guest"]') || (header && !header.querySelector('.identity-trigger')))return null;
  return validRole(header?.dataset.role)||memberRole;
 }
 let filters=new URLSearchParams([...q].filter(([k])=>['skills','topics','industry','position'].includes(k)));
 let publicPerson=q.get('person')||'zahra',searchTerm=S.screen==='mentor-search'?(q.get('q')||'').trim().slice(0,160):'';
 if(S.screen==='home'&&S.scenario==='default'&&memberRole) S.scenario=memberRole+'-cta';
 if(S.screen==='home'&&['mentor-cta','mentee-cta'].includes(S.scenario))memberRole=S.scenario.split('-')[0];
 const auth49=(function createAuth49(){
 const examples=new Set(['default','multi','long','many','minimal','location','years','no-about','no-skills','long-name']);
 const scope=(id,k)=>['mentee-profile','mentee-edit','mentee-card'].includes(id)&&['default','card-back'].includes(k)?'mentee':(id==='mentor-welcome'&&['welcome','card-back'].includes(k)||id==='mentor-calendar'&&k==='owner'||id==='mentor-form'&&k==='owner-edit')?'mentor':null;
 const auth=id=>['signup','signin','verify','verified','forgot','forgot-sent','reset','reset-done'].includes(id);
 let kind=examples.has(q.get('cardExample'))?q.get('cardExample'):q.get('self')==='1'?'self':null;
 let originCard=null;
 function read(id,k){
   const current=$('#product'),doc=current.contentDocument;if(!doc||!doc.URL.startsWith(location.origin+'/'))return;
   const u=new URL(doc.URL),a=u.searchParams;
   if(id==='onboarding'||id==='mentee-card')memberRole='mentee';
   if(auth(id)){kind=null;memberRole=null;return}
   if(id==='mentee-card'&&u.pathname.startsWith('/mentee/onboarding/')&&doc.querySelector('.xt-member-card')){
      const ex=a.get('example');originCard=examples.has(ex)?ex:'default';
      const href=doc.querySelector('.xt-member-card__edit')?.href;
      kind=href&&new URL(href).searchParams.get('fromWelcome')==='1'?originCard:'self';
   }else if(id==='mentor-welcome'&&doc.querySelector('.xt-member-card')){
      kind=kind==='self'||a.get('onboarding')==='1'||a.get('account')==='1'||current.contentWindow.history.state?.xtRoleVisit?.account===true?'self':'welcome';
   }else if(scope(id,k)&&['mentee-edit','mentee-profile','mentor-calendar','mentor-form'].includes(id)){
      if(a.get('fromWelcome')==='1'&&a.get('preview')==='1')kind=originCard||'default';
      else if(current.contentWindow.history.state?.xtRoleVisit?.account===true||a.get('account')==='1')kind='self';
   }
 }
 function serialize(params){
   if(auth(S.screen))params.delete('memberRole');
   if(S.screen==='onboarding'||S.screen==='mentee-card')params.set('memberRole','mentee');
   if(!scope(S.screen,S.scenario))return;
   if(kind==='self')params.set('self','1');
   else if(examples.has(kind)&&['mentee-edit','mentee-profile','mentee-card'].includes(S.screen))params.set('cardExample',kind);
 }
 async function resolve(id,k,first,prior,stale){
   if(!first){kind=null;originCard=null}
   const role=scope(id,k);if(!role){kind=null;return null}
   const isCard=id==='mentee-card'||id==='mentor-welcome';
   if(first&&role==='mentee'&&examples.has(kind)){
     originCard=kind;
     if(isCard)return {path:'/mentee/onboarding/',params:{role:'mentee',view:'complete',entry:'register',preview:1,example:kind,face:k==='card-back'?'back':'front'}};
     try{
       const [{welcomeSample},{previewLearner},{withLearnerProfile}]=await Promise.all([import('/mentee/onboarding/welcome-samples.js'),import('/mentee/onboarding/native-controls.js'),import('/mentee/onboarding/member-account.js')]);
       if(stale())return null;
       const sample=welcomeSample(previewLearner(),kind);
       sessionStorage.setItem('xt-welcome-preview-v1',JSON.stringify(withLearnerProfile(null,sample).mentee));
       return {path:'/identity/',params:{scene:id,preview:1,fromWelcome:1}};
     }catch{return {stop:'無法載入小卡範例，請從完成卡重新開啟。'}}
   }
   if(prior&&!first)return null;
   let account;try{const lib=await import('/identity/onboarding/role-account.js');account=await lib.readRoleAccount()}catch{}
   if(stale())return null;
   if(account?.identity?.role===role&&account.identity[role+'Ready']===true){
     kind='self';memberRole=role;
     if(id==='mentor-welcome')return {path:'/identity/',params:{scene:'welcome',onboarding:1,account:1}};
     if(id==='mentee-card')return {path:'/mentee/onboarding/',params:{role:'mentee',view:'complete',entry:'register',preview:1,face:k==='card-back'?'back':'front'}};
     return {path:'/identity/profile/1/'+(['mentor-form','mentee-edit'].includes(id)?'edit/':''),params:{account:1}};
   }
   if(kind==='self')return {stop:'這是個人資料連結，請先在原瀏覽器登入對應身分。'};
   return null;
 }
 return {read,serialize,resolve,auth,clear(){kind=null;originCard=null},isWelcome(){return kind==='welcome'},isSelf(){return kind==='self'}};
})();
 let inspector,noticeTimer,frameModule='',frameToken=0;
 let requestedEntry=null,stopPresentation=null,presentingEntry=false;
 const screen=()=>D.screens.find(s=>s.id===S.screen)||D.screens[1],filtered=()=>D.screens.filter(s=>S.ticket==='all'||s.tickets.includes(S.ticket));
 function normalize(){if(S.ticket==='731'&&S.screen==='history'&&S.scenario==='rating')S.scenario='edit-feedback';if(S.ticket==='985'&&!S.scenario){S.screen='role-switch';S.scenario='role-alerts-mentor'}S.scenario=window.hubCurrentScenario(S.screen,S.scenario);if(!filtered().some(s=>s.id===S.screen))S.screen=filtered()[0]?.id||'history';if(!screen().scenarios.some(s=>s[0]===S.scenario))S.scenario=screen().scenarios[0][0];}
 // #1079 Carry only the reservation target on the original notice and its destination.
 function reservationParams(params,id,key){
  const source=q.get('scenario');
  const entry=id==='role-switch'&&key===source;
  const destination=source==='role-notice-mentor'?id==='mentor-bookings'&&key==='bookings-pending':id==='mentee-reservations'&&key==='default';
  if(q.get('screen')!=='role-switch'||!['role-notice-mentor','role-notice-mentee'].includes(source)||!(entry||destination))return;
  for(const k of ['reservation','reservationId','bookingId'])if(q.has(k))params.set(k,q.get(k));
 }
 function syncURL(){const p=new URLSearchParams({view:S.view,screen:S.screen,ticket:S.ticket,device:S.device,scenario:S.scenario,mode:S.mode});if(S.view==='library'&&S.component)p.set('component',S.component);if(S.view==='library' && S.catalog==='mentor')p.set('catalog','mentor');if(memberRole)p.set('memberRole',memberRole);if(S.screen==='mentor-search'){if(searchTerm)p.set('q',searchTerm);filters.forEach((v,k)=>p.append(k,v))}if(S.screen==='chat')chatContext.forEach((value,key)=>p.set(key,value));if(S.screen==='public-profile'&&publicPerson!=='zahra')p.set('person',publicPerson);if(S.screen==='mentor-plans'&&S.scenario==='plan-schedule'&&plansFixture)p.set('plans','filled');if(S.screen==='mentor-growth'&&incompleteFixture)p.set('mentorSetup','incomplete');panelParams(p);reservationParams(p,S.screen,S.scenario);auth49.serialize(p);history.replaceState(history.state,'','?'+p);}
 function notify(message){$('#notice').textContent=message;$('#notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').hidden=true,3200);}
 function send(type,payload={}){if(S.ready)$('#product').contentWindow.postMessage({channel:'xt-hub',type,...payload},location.origin);}

 function ticketLink(id){return 'https://github.com/Xchange-Taiwan/X-Talent-Tracker/issues/'+id;}
 function tags(ids){return ids.map(id=>`<button class="ticket-tag ${S.ticket===id?'selected':''}" data-ticket="${id}">#${id}</button>`).join('');}
 function renderNav(){const groups=[...new Set(filtered().map(s=>s.group))];$('#screen-list').innerHTML=groups.map(g=>`<div class="nav-group"><div class="nav-group-label">${g}</div>${filtered().filter(s=>s.group===g&&s.id!=='mentor-reservations').map(s=>`<button class="screen-button" data-screen="${s.id}" ${s.id===S.screen?'aria-current="page"':''}><i data-lucide="${({home:'house',history:'history','login-feedback':'messages-square','mentor-form':'user-round','mentor-welcome':'badge-check'})[s.id]||s.icon||'layout-template'}" aria-hidden="true"></i><strong>${s.name}</strong></button>`).join('')}</div>`).join('');$('#screen-count').textContent=filtered().filter(s=>s.id!=='mentor-reservations').length+' 個畫面';}
 // A desktop-only component needs a real desktop viewport even on a narrow device.
 function sizeCatalogPreview(){
  const wrap=$('#frame-wrap'), wide=S.mode==='inspect'&&S.view==='screens'&&S.device==='desktop'&&D.components.some(c=>c.id===S.component&&c.desktopOnly&&c.screens.includes(S.screen));
  wrap.toggleAttribute('data-desktop-preview',wide);
  if(!wide){wrap.scrollLeft=0;return;}
  requestAnimationFrame(()=>{
   if(!wrap.hasAttribute('data-desktop-preview'))return;
   const target=$('#product').contentDocument?.querySelector('[data-hub-highlight]');
   if(target){const r=target.getBoundingClientRect();wrap.scrollLeft=r.left+(r.width-wrap.clientWidth)/2;}
  });
 }
 function renderControls(){sizeCatalogPreview();const p=screen();$('#ticket').value=S.ticket;$('#page-group').textContent=S.view==='library'?'DESIGN SYSTEM':p.group;$('#page-title').textContent=p.name;$('#product').title=`${p.name} · ${S.device}`;$('#related-tags').innerHTML=tags(p.tickets);$('.related').hidden=!p.tickets.length;$('#scenario').innerHTML=p.scenarios.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');$('#scenario').value=S.scenario;document.querySelectorAll('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===S.device)));document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===S.mode)));document.querySelectorAll('[data-view]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.view===S.view));if(b.dataset.view===S.view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});$('#screens-view').hidden=false;$('#library-view').hidden=true;$('#source-caption').textContent=`${p.sourceKind==='confirmed-update'?'已確認更新':p.sourceKind==='design'?'設計交付':p.module==='frontend'?'前端版本':'交付快照'} · ${p.version} · ${p.date.replaceAll('-','/')} · ${S.device==='desktop'?'Desktop 自適應':S.device==='tablet'?'Tablet 768px':'Mobile 390px'}`;if(window.hubOnboardingEntry(p.id,S.scenario))$('#source-caption').textContent='設計交付 · '+window.hubScreenSource(p,S.scenario).version+' · '+S.device;else if(mentorScene(p.id,S.scenario)||window.hubFirstSwitchScene(p.id,S.scenario))$('#source-caption').textContent='導師中心 · '+window.hubScreenSource(p,S.scenario).version+' · '+S.device;if(['mentor-search','home','about'].includes(p.id)||window.hubRoleProductEntry(p.id,S.scenario)||p.module==='growth')$('#source-caption').textContent='設計交付 · '+window.hubScreenSource(p,S.scenario).version+' · '+S.device;$('#canvas-hint').textContent=S.mode==='inspect'?'點選區塊查看規格與修改紀錄 · Esc 返回操作':'可直接操作原有畫面';$('#canvas-hint').dataset.inspect=String(S.mode==='inspect');$('#frame-wrap').style.maxWidth=S.device==='mobile'?'390px':S.device==='tablet'?'768px':'1440px';}
 function mentorScene(id,scenario){return window.MENTOR_SCREENS[id]?.scenes[scenario];}
 let latestStart=0;
 async function loadFrame(present=false, reset=false,liveRoleEntry=null,initialComponent=null){
  const start=++latestStart;if(start!==1)resetPanel();
  stopPresentation?.();stopPresentation=null;requestedEntry=null;presentingEntry=false;normalize();
  if(window.hubSharedAccountPage(S.screen) && S.scenario.startsWith('member-'))memberRole=validRole(S.scenario.slice('member-'.length));
  if(S.screen==='home'&&['mentor-cta','mentee-cta'].includes(S.scenario))memberRole=S.scenario.split('-')[0];
  const alias=window.hubScenarioDestination(S.screen,S.scenario);
  if(alias){
   if(S.screen==='chat'){
    if(alias.screen==='public-profile')publicPerson=['alex','jamie','emily','sarah','zahra'].includes(chatContext.get('person'))?chatContext.get('person'):'zahra';
    memberRole=alias.screen==='mentor-bookings'?'mentor':'mentee';chatContext=new URLSearchParams();
   }
   navigateScreen(alias.screen,alias.scenario,null,present);return;
  }
  if(S.screen==='mentor-calendar'&&['schedule','empty'].includes(S.scenario)){
   navigateScreen('mentor-plans',S.scenario==='empty'?'plan-schedule-empty':'plan-schedule',null,present);return;
  }
  pendingLocate=null;inspector=null;S.ready=false;S.available=[];S.component=initialComponent;$('#loading').hidden=false;const p=screen();frameModule=p.module;frameToken++;
  if(present && S.catalog!=='mentor')requestedEntry={screen:p.id,scenario:S.scenario};
  const file=p.module==='730'&&S.device==='mobile'?'730-mobile':p.module;const params=new URLSearchParams({module:p.module,device:S.device,scenario:S.scenario,token:String(frameToken)});if(shellVersion)params.set('hubVersion',shellVersion);if(memberRole)params.set('memberRole',memberRole);if(reopenAccount)params.set('menuOpen','1');reopenAccount=false;if(p.id==='signin'&&pendingGuestBooking)params.set('bookingSignin','1');if(p.id==='public-profile'&&resumePlan)params.set('resumePlan',resumePlan);if(p.route)params.set('route',p.route+(S.scenario==='pending'?'?tab=pending':''));const approved=mentorScene(p.id,S.scenario);
  if(p.id!=='mentor-search'){searchTerm='';filters=new URLSearchParams()}else filters.forEach((v,k)=>params.append(k,v)); if(p.id==='mentor-search'&&searchTerm)params.set('q',searchTerm);
  const authRoute49=await auth49.resolve(p.id,S.scenario,start===1,liveRoleEntry,()=>start!==latestStart);
  if(start!==latestStart)return;
  if(authRoute49?.stop){navigateScreen('signin','default');notify(authRoute49.stop);return}
  if(authRoute49){liveRoleEntry=authRoute49;if(memberRole)params.set('memberRole',memberRole);syncURL()}
  if(liveRoleEntry?.params?.account==='1'){
   let saved=null;try{const {readRoleAccount}=await import('/identity/onboarding/role-account.js');saved=await readRoleAccount()}catch{}
   if(start!==latestStart)return;
   if(!saved?.identity?.role){
    const sharedOwner=p.id==='mentee-profile'&&S.scenario==='default'&&memberRole==='mentee'&&
     ['pool','chat'].includes(new URL($('#product').src,location.href).searchParams.get('module'));
    const resumeFixture=sharedOwner&&mail.visit().fixtureRole===memberRole;
    liveRoleEntry=resumeFixture?{path:'/identity/profile/1',params:{preview:'1'}}:
     sharedOwner?{path:'/identity/',params:{scene:'role-own',preview:'1'}}:null;
   }
  }
  // Explicit visitor examples must not inherit an account from a previous review.
  // A plain landing link can still resume the shared product account.
  const landingAccount=p.id==='home' && start===1 && !q.has('scenario') && S.view==='screens' && S.mode==='play';
  const accountEntry=!liveRoleEntry && S.scenario==='default' && (landingAccount || (p.id==='mentor-search'&&!memberRole) || ['mentee-profile','mentee-edit'].includes(p.id));
  let account;
  if(accountEntry){
   try{const {readRoleAccount}=await import('/identity/onboarding/role-account.js');account=await readRoleAccount();}catch{}
   if(start!==latestStart)return;
   const active=validRole(account?.identity?.role);
   if(active){
    memberRole=active;params.set('memberRole',active);params.set('account','1');
    if(p.id==='home'){
     S.scenario=active+'-cta';params.set('scenario',S.scenario);requestedEntry=null;renderControls();syncURL();
    }else if(p.id==='mentor-search'){
     liveRoleEntry={path:'/identity/',params:{account:'1',destination:'search'}};
    }else if(active==='mentee'){
     liveRoleEntry=window.hubLiveRoleEntry(p.id,S.scenario,active);
    }
   }
  }
  if((p.id==='mentor-search'&&!['guest','favorite-login'].includes(S.scenario))||(p.id==='chat'&&S.scenario==='list')){
   await mail.resumePortrait(account,()=>start!==latestStart);
   if(start!==latestStart)return;
  }
  reservationParams(params,p.id,S.scenario);
  const roleProduct=(p.id==='signin'&&pendingGuestBooking)?null:liveRoleEntry||window.hubRoleProductEntry(p.id,S.scenario);
  if(p.id==='mentor-plans'&&S.scenario==='plan-schedule'&&plansFixture&&!liveRoleEntry)params.set('plans','filled');
  if(p.id==='mentor-growth'&&incompleteFixture&&!liveRoleEntry)params.set('mentorSetup','incomplete');
  if(approved||p.module==='identity')params.set('mentorVersion',mentorVersion);
  if(p.id==='home'){
   frameModule='home';params.set('module','home');params.set('screen','home');params.set('role',memberRole||'guest');$('#product').src='home986/index.html?'+params;
  }else if(p.id==='about'){
   frameModule='home';params.set('module','home');params.set('screen','about');params.set('role',memberRole||'guest');$('#product').src='home986/about/?'+params;
  }else if(p.id==='mentor-search'){
   frameModule='pool';params.set('module','pool');params.set('screen',p.id);$('#product').src='pool/?'+params;
  }else if(roleProduct){
   frameModule='role-product';
   params.set('screen',p.id);params.set('mode','play');
   for(const [key,value] of Object.entries(roleProduct.params)) params.set(key,String(value));
   $('#product').src=roleProduct.path+'?'+params;
  }else if(window.hubMenteeProfileScene(p.id,S.scenario)){
   frameModule='mentor';
   params.set('screen',p.id);params.set('scene',window.hubMenteeProfileScene(p.id,S.scenario));params.set('mode','play');
   $('#product').src='identity/?'+params;
  }else if(p.module==='identity'){
   frameModule='mentor';params.set('screen',p.id);params.set('scene',S.scenario);
   if(window.hubFirstSwitchScene(p.id,S.scenario)){
    params.set('mode','play');
    $('#product').src='identity/?'+params;
   }else $('#product').src='mentor/?'+params;
   }else if(p.module==='growth'){
   params.set('mode','play');params.set('screen',p.id);params.set('scene',S.scenario);
   $('#product').src='growth/?'+params;
  }else if(approved){
   if(p.id==='public-profile')params.set('person',publicPerson);
   frameModule='mentor';params.set('screen',p.id);params.set('scene',p.id==='mentee-edit'&&S.scenario==='empty'?'mentee-profile-empty':approved);
   $('#product').src=window.mentorEntryPath(p.id,S.scenario)+'?'+params;
  }else if(p.module==='chat'){if(p.id==='chat')chatContext.forEach((value,key)=>params.set(key,value));params.set('scene',p.chatRole?'booking-'+p.chatRole+(S.scenario==='pending'?'-pending':S.scenario==='history'?'-history':S.scenario==='empty'?'-empty':''):S.scenario);if(p.id==='chat'&&S.scenario==='list'&&!chatContext.has('reservation')&&!chatContext.has('conversation')&&!chatContext.has('partner'))mail.listParams(params);else params.set('run','hub-'+frameToken+'-'+Date.now());$('#product').src=`chat/preview.html?${params}`}else $('#product').src=`pages/${file}.html?${params}`;$('#product').title=`${p.name} · ${S.device}`;renderInspector();}
 function changePage(id,scenario=null){searchTerm='';S.catalog='screen';if(compactShell.matches)setDirectory(false);resetAccountContext();if(id==='public-profile')publicPerson='zahra';S.screen=id;S.scenario=scenario;normalize();render();loadFrame(true);}
 function navigateScreen(id,scenario,guestBooking=null,present=false,fromProduct=false){
 if(id==='mentor-search'&&scenario!=='guest'&&memberRole)mail.remember($('#product').contentDocument);
 pendingGuestBooking=null;
 if(id==='home'&&(!scenario||scenario==='default')&&memberRole)scenario=memberRole+'-cta';
 if(['signin','signup','forgot','reset'].includes(id))resetAccountContext();
 if(window.hubSharedAccountPage(id)&&memberRole&&(!scenario||scenario==='default'))scenario='member-'+memberRole;
 if(id==='signin')pendingGuestBooking=guestBooking;
 const dest=D.screens.find(x=>x.id===id);if(!dest)return;if(S.ticket!=='all'&&!dest.tickets.includes(S.ticket))S.ticket='all';S.screen=id;S.scenario=scenario||null;normalize();render();loadFrame(present,false,fromProduct&&window.hubLiveRoleEntry(id,scenario,memberRole));}
 function syncImportedScreen(state){
  if(frameModule!=='742'||!state?.screen)return;
  if(state.screen==='slots'){navigateScreen('mentor-calendar','schedule');return;}
  if(state.screen==='profile'){navigateScreen('mentor-calendar','owner');return;}
  if(state.screen==='account'){navigateScreen('mentee-profile');return;}
  const id=state.screen==='activation'?'mentor-welcome':state.screen==='form'?'mentor-form':null;
  if(!id||id===S.screen)return;
  navigateScreen(id,id==='mentor-welcome'?'welcome':'complete');
 }
 function changeTicket(id){if(!validTicket(id))return;if(id==='985'){S.ticket=id;changePage('role-switch','role-alerts-mentor');return}const old=S.screen;S.ticket=id;normalize();render();if(S.screen!==old){resetAccountContext();loadFrame(true);syncURL();}else if(S.view==='screens'&&S.screen==='home'&&id==='710'){S.scenario='quotes';renderControls();loadFrame(true);syncURL();}}
 function render(){normalize();renderNav();renderControls();renderLibrary();renderInspector();syncURL();iconRefresh();}
 function componentURL(c){return c.code?D.repo+'/blob/'+(c.commit||D.commit)+'/'+c.code:null;}
 function componentPreview(c,primary=false){
  if(c.previewUrl)return '<a class="secondary" href="'+esc(c.previewUrl)+'" target="_blank" rel="noopener">在 Storybook 查看原版 ↗</a>';
  if(!c.screens.length)return c.demoUrl?'<a class="secondary" href="'+esc(c.demoUrl)+'" target="_blank" rel="noopener">在導師站查看元件示範 ↗</a>':'';
  return '<button'+(primary?' class="primary"':'')+' data-preview-component="'+esc(c.id)+'">'+(c.desktopOnly&&S.device!=='desktop'?'切換至桌機版查看':'在畫面查看')+'</button>';
 }
 function searchComponent(c){
  const {label,roles,tokens,story}=c.system;
  return [c.name,c.label,c.kind,label,story?.name,...roles.map(r=>window.HUB_SYSTEM_FAMILIES[r]),...tokens].filter(Boolean).join(' ').toLowerCase();
 }
 function renderLibrary(){const term=$('#component-search').value.trim().toLowerCase();const visible=D.components.filter(c=>(!term||searchComponent(c).includes(term))&&(S.ticket==='all'||c.screens.some(id=>filtered().some(s=>s.id===id))));$('#library-count').textContent=visible.length+' 個元件／區塊';$('#component-grid').innerHTML=visible.map(c=>`<article class="component-card"><div class="component-card-head"><div><h3>${c.name}</h3><p>${c.label}</p></div><small>${esc(c.system.label)}</small></div><div>${tags([...new Set(c.changes.map(h=>h.ticket))])}</div><div class="component-foot"><button data-component-detail="${c.id}">查看規格</button>${componentPreview(c)}</div></article>`).join('')||'<div class="empty">沒有符合條件的元件。</div>';}
 function reviewDecision(screen){
  const decision=screen.reviewDecision;
  if(!decision || (screen.id==='mentor-form' && S.scenario==='owner-edit'))return '';
  return '<section><h3>待更新規格</h3><p>'+esc(decision.text)+'</p><div class="inspect-links"><a target="_blank" rel="noopener" href="'+esc(decision.url)+'">PM 決議 ↗</a></div></section>';
 }
 function manifestReference(component){
  const original=component.sourceComponent;
  if(!original)return '';
  return '<p class="inspect-subtitle">元件 ID <code>'+esc(original.id)+'</code></p>';
 }
 function systemContract(c){
  const {roles,tokens,parts}=c.system;
  const style=getComputedStyle(document.documentElement);
  const labels=roles.map(role=>window.HUB_SYSTEM_FAMILIES[role]).join('、');
  const rows=tokens.map(name=>{
   const value=style.getPropertyValue(name).trim();
   return '<li><code>'+esc(name)+'</code> <span>'+esc(value)+'</span></li>';
  }).join('');
  const children=parts.map(id=>D.components.find(x=>x.id===id)).filter(Boolean);
  return '<section><h3>設計系統</h3><p class="inspect-subtitle">'+esc(labels)+'</p>'
   +'<details class="system-tokens"><summary>規格 Token（'+tokens.length+'）</summary><ul>'+rows+'</ul></details>'
   +(children.length?'<h3 class="reuse-title">組成元件</h3><div class="quick-components">'+children.map(child=>'<button data-component-detail="'+esc(child.id)+'">'+esc(child.label)+'</button>').join('')+'</div>':'')+'</section>';
 }
 function renderInspector(){sizeCatalogPreview();const panel=$('#inspector');const visible=S.view==='library'||S.mode==='inspect';panel.hidden=!visible;if(!visible)return;$('.inspector-title>span').textContent=S.view==='library'?'元件庫':'檢視畫面';const c=D.components.find(x=>x.id===S.component),original=screen();
 let p=window.hubScreenSource(original,S.scenario);
 if(S.screen==='public-profile'&&['alex','emily','jamie','sarah'].includes(publicPerson)){
  const u=new URL(p.source);if(u.hostname==='xtalent-mentor-742.bonny80.chatgpt.site'||u.origin===location.origin||u.hostname==='xtalent-design-hub.bonny80.chatgpt.site'){u.searchParams.set('person',publicPerson);p={...p,source:u.href}}
 }
 if(S.screen==='public-profile'&&profilePanels.has(S.scenario)&&(profileTab&&profileTab!==profileDefault(S.scenario)||reviewPage===2)){
  const u=new URL(location.origin+'/');u.search=new URLSearchParams({screen:S.screen,scenario:S.scenario,mode:'play',device:S.device});
  if(['alex','emily','jamie','sarah'].includes(publicPerson))u.searchParams.set('person',publicPerson);
  if(memberRole)u.searchParams.set('memberRole',memberRole);panelParams(u.searchParams);p={...p,source:u.href,sourceKind:'design',version:'Hub 互動情境'};
 }
 if(S.screen==='mentor-plans'&&S.scenario==='plan-schedule'&&plansFixture||S.screen==='mentor-growth'&&incompleteFixture){
  const u=new URL(location.origin+'/');u.search=new URLSearchParams({screen:S.screen,scenario:S.scenario,mode:'play',...(S.screen==='mentor-plans'?{plans:'filled'}:{mentorSetup:'incomplete'})});p={...p,source:u.href,sourceKind:'design',version:'Hub 互動情境'}
 }
 if(!c&&S.view==='library'){renderContextLibrary();return;}if(!c){$('#inspector-body').innerHTML=`<div class="inspect-empty"><strong>選取元件</strong>點選畫面中的區塊，或從下方選擇。</div><div class="quick-components">${[...new Set([...(inspector?.available()||[]),...S.available])].map(id=>{const a=D.components.find(c=>c.id===id);return a?`<button data-locate="${id}">${a.label}</button>`:'';}).join('')}</div><section><h3>畫面來源</h3><p class="inspect-subtitle">${esc(p.version)} · ${esc(p.date)}<br>${esc(p.note)}</p><div class="inspect-links" style="margin-top:12px"><a href="${p.source}" target="_blank" rel="noopener">${p.sourceKind==='confirmed-update'?'GitHub 最新決議':p.sourceKind==='design'?'交付紀錄':p.module==='frontend'?'GitHub 畫面來源':'原交付 Site'} ↗</a>${p.frontendCode?`<a href="${D.repo}/blob/${D.commit}/${p.frontendCode}" target="_blank" rel="noopener">前端對照 ↗</a>`:''}</div></section>${reviewDecision(original)}`;return;}
 const changes=[...c.changes].sort((a,b)=>b.date.localeCompare(a.date));$('#inspector-body').innerHTML=`<span class="eyebrow">${esc(c.system.label)} · ${esc(c.kind)}</span><h2>${c.name}</h2><p class="inspect-subtitle">${c.label}</p><div class="inspect-actions"><button class="secondary" id="inspect-back">${S.view==='library'?'所有元件':'選取其他區塊'}</button>${S.view==='library'?componentPreview(c,true):'<button class="primary" data-mode="play">繼續操作</button>'}</div>${systemContract(c)}${composition(c)}<section><h3>設計規格</h3><ul>${c.rules.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section><section><h3>${c.catalogDate?'核對紀錄':'修改紀錄'}</h3>${changes.length?changes.slice(0,8).map(h=>`<div class="history-item"><div class="when"><a href="${ticketLink(h.ticket)}" target="_blank" rel="noopener">#${h.ticket}</a><time>${h.date.replaceAll('-','/')}</time></div>${esc(h.text)}</div>`).join(''):'<p class="inspect-subtitle">元件已存在；尚無已核對的直接修改紀錄，不推測關聯 ticket。</p>'}</section><section><h3>來源與對照</h3>${manifestReference(c)}<div class="inspect-links">${componentURL(c)?`<a href="${componentURL(c)}" target="_blank" rel="noopener">前端元件 ↗</a>`:''}${c.sourceUrl?`<a href="${c.sourceUrl}" target="_blank" rel="noopener">原型情境 ↗</a>`:''}<a href="${esc(c.system.story?.url||D.storybook)}" target="_blank" rel="noopener">${c.system.story?(c.system.origin==='variant'?'延伸自 '+esc(c.system.story.name):'Storybook 案例'):'Storybook 目錄'} ↗</a></div><p class="mapping-note">${c.mapping}</p></section>${c.screens.length?`<section><h3>使用畫面</h3><div class="quick-components">${c.screens.map(id=>`<button data-screen="${id}" data-example="${c.examples?.[id]||''}" data-example-component="${c.id==='frontend-mentee-card'&&id==='mentee-card'?'mentee-welcome-brand-card':c.id}">${D.screens.find(x=>x.id===id)?.name||id}</button>`).join('')}</div></section>`:''}`;}
 function mode(next){S.mode=next;if(next==='play')inspector?.clear();send('mode',{mode:next});renderControls();renderInspector();syncURL();}
 function previewComponent(id){const c=D.components.find(x=>x.id===id);if(!c?.screens.length)return;if(c.desktopOnly&&S.device!=='desktop'){S.device='desktop';send('device',{device:'desktop'})}S.catalog='screen';S.view='screens';S.mode='inspect';S.component=id;renderControls();send('mode',{mode:'inspect'});if(inspector?.locate(id)){syncURL();return;}if(useFrameLocator(id)&&S.available.includes(id)){send('locate',{id});renderInspector();syncURL();return;}const scenes={history:{feedback:'form',rating:'rating',textarea:'rating',toast:'failure'},'login-feedback':{feedback:'default',rating:'rating',textarea:'rating',queue:'default'},'mentor-search':{'account-menu':'menu','favorite-card':'default','favorite-toggle':'default'},'favorites':{'favorites-empty':'empty-favorites','favorite-card':'default'},'public-profile':{'favorite-login':'login','favorite-toggle':'default',toast:'failure'},'mentor-form':{input:'name-edit',textarea:'partial',chip:'partial',toast:'save-error'},'mentor-welcome':{member:'welcome',booking:'welcome'}};const dest=c.screens.includes(S.screen)?S.screen:c.screens[0];
 if(id==='guest-header')resetAccountContext();
 if(dest && dest!==S.screen){navigateScreen(dest,c.examples?.[dest]||scenes[dest]?.[id],null,true);pendingLocate=id;return;}
 const next=c.examples?.[S.screen]||scenes[S.screen]?.[id];if(next&&screen().scenarios.some(x=>x[0]===next)){S.scenario=next;loadFrame(true);pendingLocate=id;S.component=id;render();}else{send('locate',{id});renderInspector();showLocateHint(id);}syncURL();}

 function composition(c){const m=M.newDesigns[c.id];if(!m||c.sourceUrl&&!m.reuse.length)return '';return `<section><h3>${m.level==='組合元件'?'整組更新':'共用元素'}</h3><p class="scope-note">${m.scope}</p>${m.reuse.length?`<h3 class="reuse-title">相關 Storybook 元件</h3><div class="inspect-links">${m.reuse.map(r=>`<a href="${r.url}" target="_blank" rel="noopener">${r.name} ↗</a>`).join('')}</div>`:''}</section>`;}
 function renderContextLibrary(){
  const reviewing=S.catalog==='mentor';
  const ids=reviewing?mentorReference.componentIds:screen().components;
  const scopeLabel=reviewing?'搜尋導師對照元件':'搜尋此畫面的元件';
  const list=ids.map(id=>D.components.find(c=>c.id===id)).filter(Boolean);const priority={pattern:0,variant:1,existing:2,reference:3,unverified:4};if(reviewing)list.sort((a,b)=>a.name.localeCompare(b.name));else list.sort((a,b)=>priority[a.system.origin]-priority[b.system.origin]||a.name.localeCompare(b.name));$('#inspector-body').innerHTML=`<div class="library-scope" role="group" aria-label="元件範圍"><button data-catalog="screen" aria-pressed="${!reviewing}">此畫面</button><button data-catalog="mentor" aria-pressed="${reviewing}">導師元件對照</button></div><div class="context-library-links"><a href="${D.storybook}" target="_blank" rel="noopener">Storybook ↗</a>${reviewing?`<a href="${esc(mentorReference.source)}" target="_blank" rel="noopener">原型對照 ↗</a>`:''}</div><label class="component-search-label"><span class="sr-only">${scopeLabel}</span><input id="context-component-search" type="search" placeholder="搜尋元件" aria-label="${scopeLabel}"></label><div class="context-component-list">${list.map(c=>`<button class="context-component" data-component-detail="${c.id}" data-search="${esc(searchComponent(c))}"><span class="component-glyph"><i data-lucide="${({member:'contact-round',booking:'calendar-days',rating:'star',toast:'bell',input:'text-cursor-input',textarea:'align-left',chip:'tag',header:'panel-top',button:'rectangle-horizontal',queue:'layers',feedback:'message-square',reservation:'calendar-check',avatar:'circle-user',hero:'layout-template',quote:'quote',profile:'user-round','mentor-profile':'contact-round','mentor-reviews':'messages-square','mentor-booking':'calendar-days','favorites-header':'panel-top','favorite-card':'contact-round','favorite-toggle':'bookmark','account-menu':'menu','favorites-empty':'bookmark','favorite-login':'log-in'})[c.id]||'messages-square'}" aria-hidden="true"></i></span><span class="component-name"><strong>${c.label}</strong><small>${M.newDesigns[c.id]?.level||c.kind}</small></span><span class="component-state ${c.system.story?'is-story':'is-new'}">${esc(c.system.label)}</span><span class="component-chevron">›</span></button>`).join('')||'<p class="library-empty">此畫面尚無元件對照</p>'}</div>`;iconRefresh();}
 document.addEventListener('input',e=>{if(e.target.id!=='context-component-search')return;const term=e.target.value.trim().toLowerCase();document.querySelectorAll('.context-component').forEach(b=>b.hidden=!b.dataset.search.includes(term));});
 let pendingLocate=null;
 $('#ticket').innerHTML+=[...D.tickets].map(t=>`<option value="${t.id}">#${t.id} · ${t.name}</option>`).join('');$('#storybook').href=D.storybook;
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.catalog){S.catalog=b.dataset.catalog;S.component=null;renderInspector();syncURL();return;}if(b.dataset.ticket){changeTicket(b.dataset.ticket);return;}if(b.dataset.screen){
  const {screen:destination,example,exampleComponent}=b.dataset;
  if(!filtered().some(s=>s.id===destination))S.ticket='all';
  if(exampleComponent){S.view='screens';S.mode='inspect';if(D.components.some(c=>c.id===exampleComponent&&c.desktopOnly))S.device='desktop';}
  changePage(destination,example);
  if(exampleComponent)pendingLocate=exampleComponent;
  return;
 }if(b.dataset.mode){mode(b.dataset.mode);return;}if(b.dataset.device){if(S.device===b.dataset.device)return;const old=S.device;S.device=b.dataset.device;renderControls();syncURL();if(frameModule==='730'&&(old==='mobile'||S.device==='mobile'))loadFrame();else send('device',{device:S.device});return;}if(b.dataset.view){S.view=b.dataset.view;if(S.view==='screens')S.catalog='screen';S.component=null;render();return;}if(b.dataset.componentDetail){S.component=b.dataset.componentDetail;renderInspector();syncURL();return;}if(b.dataset.previewComponent){previewComponent(b.dataset.previewComponent);return;}if(b.dataset.locate){previewComponent(b.dataset.locate);return;}if(b.id==='inspect-back'){inspector?.clear();S.component=null;send('clear');renderInspector();syncURL();return;}});
 $('#ticket').addEventListener('change',e=>changeTicket(e.target.value));$('#scenario').addEventListener('change',e=>{resetAccountContext();searchTerm='';filters=new URLSearchParams();S.scenario=e.target.value;S.component=null;renderControls();loadFrame(true);syncURL();});$('#component-search').addEventListener('input',renderLibrary);$('#reset').onclick=()=>{resetAccountContext();loadFrame(true,true);syncURL();notify('已重設目前情境');};$('#close-inspector').onclick=()=>{if(S.view==='library'){S.view='screens';S.catalog='screen';S.component=null;mode('play');render();}else mode('play');};$('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);notify('已複製目前的 Ticket、情境與模式連結');}catch{notify('請複製瀏覽器網址，已包含目前檢視設定');}};
 function showLocateHint(id){
  const component=D.components.find(c=>c.id===id);
  pendingLocate=null;S.view='library';S.component=id;mode('play');render();
  notify(component?.hint||'請在操作模式開啟對應選單或視窗，再點「在畫面查看」。');
 }
 function tryLocate(){
  if(!pendingLocate||presentingEntry)return;
  const id=pendingLocate;
  if(inspector?.locate(id)){pendingLocate=null;return;}
  if(useFrameLocator(id)&&S.available.includes(id)){pendingLocate=null;send('locate',{id});}
 }
 function onFrameReady(){
  const frame=$('#product'),token=frameToken;
  const loadedToken=new URL(frame.contentDocument.URL).searchParams.get('token');
  if(loadedToken && loadedToken!==String(token))return;
  if(S.screen==='mentor-welcome'&&S.scenario==='card-back'&&auth49.isSelf())frame.contentDocument.querySelector('.xt-member-card__rotator[data-back="false"] .xt-member-card__flip-area')?.click();
  connectChatLinks();S.ready=true;restoreContact985();
  send('device',{device:S.device});
  // A resumed first-switch example must leave the completion notice visible.
  const entry=frame.contentWindow.xtIdentityMount?.resumedSetup && requestedEntry?.screen==='role-switch'
    ? null : requestedEntry;
  if(!entry && presentingEntry)return;
  requestedEntry=null;
  function resumeInspection(){
   if(token!==frameToken)return;
   bindPublicPanel(frame.contentDocument,token);
   presentingEntry=false;$('#loading').hidden=true;
   send('mode',{mode:S.mode});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame.animate([{opacity:.92},{opacity:1}],{duration:160,easing:'ease-out'});
   renderInspector();
   if(!pendingLocate)return;
   requestAnimationFrame(tryLocate);
   setTimeout(()=>{if(token===frameToken&&pendingLocate){tryLocate();if(pendingLocate)showLocateHint(pendingLocate);}},450);
  }
  if(entry){
   presentingEntry=true;
   send('mode',{mode:'play'});
   stopPresentation=window.presentHubEntry(frame,frameModule,{...entry,component:pendingLocate},resumeInspection);
  }else resumeInspection();
 }
 const linkedDocuments=new WeakSet();
 // An explicit contact returns to the actual profile or reservation, not the standalone chat demo.
 let focusAfterContact=null;
 const contactScreens=['public-profile','mentor-bookings','mentee-reservations','history','feedback-tip'];
 function contactOrigin985(o){history.replaceState({...history.state,contact985:o},'')}
 function contactBack985(doc){
  const o=history.state?.contact985;if(!o||S.mode!=='play'||S.screen!=='chat'||S.scenario!==o.chat||doc!==$('#product').contentDocument||!contactScreens.includes(o.screen)||!['mentor','mentee'].includes(o.role))return false;
  const q=new URL(doc.URL).searchParams;
  if(!o.person||q.get('person')!==o.person||q.get('memberRole')!==o.role||q.get('reservation')!==o.reservation||q.get('roleInbox')==='1')return false;
  contactOrigin985(null);memberRole=o.role;reopenAccount=false;chatContext=new URLSearchParams();
  if(o.screen==='public-profile')publicPerson=o.person;
  if(validTicket(o.ticket))S.ticket=o.ticket;
  focusAfterContact=o;navigateScreen(o.screen,o.scenario);return true;
 }
 function restoreContact985(){
  const o=focusAfterContact;if(!o||S.screen!==o.screen)return;focusAfterContact=null;
  const d=$('#product').contentDocument;let n=0;const restore=()=>{
   if(d!==$('#product').contentDocument||S.screen!==o.screen)return;
   const names=Array.from(d.querySelectorAll('main a,main button')).filter(x=>x.getClientRects().length&&['聯絡導師','聯絡學員'].includes((x.getAttribute('aria-label')||x.textContent).trim()));
   const target=names[o.index];if(!target){if(++n<30)requestAnimationFrame(restore);return}
   const surface=d.querySelector('.xt-product,.p3-product')||d.scrollingElement;if(surface)surface.scrollTop=o.scroll;
   target.focus({preventScroll:true});const r=target.getBoundingClientRect();if(r.bottom<70||r.top>=d.documentElement.clientHeight)target.scrollIntoView({block:'center',behavior:'instant'});
  };requestAnimationFrame(restore);
 }
 function connectChatLinks(){try{const doc=$('#product').contentDocument;if(!doc||linkedDocuments.has(doc))return;linkedDocuments.add(doc);mail.attach(doc);attachNotifications(doc);
 if(S.screen==='chat'&&history.state?.contact985){
  doc.defaultView.addEventListener('click',e=>{if(!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.button===0&&e.target.closest?.('.list-back')&&contactBack985(doc)){e.preventDefault();e.stopImmediatePropagation()}},true);
  doc.defaultView.addEventListener('popstate',e=>{if(e.state?.chatRun===new URL(doc.URL).searchParams.get('run')&&['profile','bookings'].includes(e.state?.route?.view)&&contactBack985(doc))e.stopImmediatePropagation()},true);
 }
 if(!doc.head||doc.URL==='about:blank')return;
 const add=(name,tag,prop)=>{const node=doc.createElement(tag);node[prop]='/shared/'+name+'?v=79e30fbaa4b6';if(tag==='link')node.rel='stylesheet';doc.head.appendChild(node)};
 if(!['home','growth','pool','role-product'].includes(frameModule)&&!doc.location.pathname.startsWith('/identity/'))add('system1214.css','link','href');
 if(frameModule!=='pool'&&S.screen==='mentor-search'&&searchTerm){
  const term=searchTerm,win=doc.defaultView;let tries=0;
  function fill(){if(doc!==$('#product').contentDocument)return;
   const field=[...doc.querySelectorAll('input[aria-label="搜尋職位、公司或領域"]')].find(el=>el.getClientRects().length);
   if(!field){if(tries++<80)win.setTimeout(fill,60);return}
   const set=Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value').set;set.call(field,term);field.dispatchEvent(new win.Event('input',{bubbles:true}));
   win.setTimeout(()=>{if(field.isConnected&&field.value===term)field.form?.requestSubmit()},55);
  }win.setTimeout(fill,90);
 }

 inspector=window.attachCatalogInspector($('#product'),()=>screen().components.map(id=>D.components.find(c=>c.id===id)).filter(Boolean),()=>S.mode==='inspect' && !presentingEntry,id=>{S.component=id;renderInspector();});
 tryLocate();
 const win=doc.defaultView,originalOpen=win.open;
 function chatURL(u){
  if(u.hostname!=='xtalent-chat-654.bonny80.chatgpt.site')return false;
  memberRole=activeFrameRole();chatContext=chatParameters(u);
  let scene=u.searchParams.get('scene')||'list';
  if(scene==='booking-mentee-contact'){
   const who=chatContext.get('person');
   scene=['zahra','alex','emily','sarah'].includes(who)?'conversation':'new';
   if(scene==='conversation')chatContext.delete('partner');
   if(who)chatContext.set('conversation',who);
  }
  const person=chatContext.get('person'),reservation=chatContext.get('reservation');
  if(S.mode==='play'&&person&&contactScreens.includes(S.screen)&&(reservation||S.screen==='public-profile'&&scene==='new')){
   const links=Array.from(doc.querySelectorAll('main a,main button')).filter(x=>x.getClientRects().length&&['聯絡導師','聯絡學員'].includes((x.getAttribute('aria-label')||x.textContent).trim()));
   contactOrigin985({screen:S.screen,scenario:S.scenario,chat:scene,role:memberRole,person,reservation,ticket:S.ticket,index:Math.max(0,links.indexOf(doc.activeElement)),scroll:(doc.querySelector('.xt-product,.p3-product')||doc.scrollingElement)?.scrollTop||0});
  }else contactOrigin985(null);
  navigateScreen('chat',scene);return true;
 }
 win.open=function(url,...args){if(url&&chatURL(new URL(url,location.href)))return null;return originalOpen.call(win,url,...args);};
 const selector='a[target="_blank"][href^="https://xtalent-chat-654.bonny80.chatgpt.site/"]';
 function keepChatInHub(root){
  if(root.matches?.(selector))root.removeAttribute('target');
  root.querySelectorAll?.(selector).forEach(link=>link.removeAttribute('target'));
 }
 keepChatInHub(doc);
 const observer=new MutationObserver(changes=>changes.forEach(change=>change.addedNodes.forEach(keepChatInHub)));
 observer.observe(doc.documentElement,{subtree:true,childList:true});
 doc.defaultView.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
 // The completion CTA is a native anchor, not a hubProduct.assign() call.
 // Enter the shared pool immediately, before the identity app can render a second list.
 doc.addEventListener('click',e=>{
  if(S.screen!=='mentee-card'||S.mode!=='play'||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('.member-completion-next a[href]');if(!a)return;
  const u=new URL(a.href);
  if(u.origin!==location.origin||u.pathname!=='/identity/'||(u.searchParams.get('scene')!=='mentor-search'&&u.searchParams.get('destination')!=='search'))return;
  e.preventDefault();e.stopImmediatePropagation();memberRole='mentee';reopenAccount=false;
  searchTerm='';filters=new URLSearchParams();chatContext=new URLSearchParams();
  navigateScreen('mentor-search','default',null,true);
 },true);
 doc.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const u=new URL(a.href,location.href);if(u.hostname==='xtalent-explore-proposal.bonny80.chatgpt.site'&&!doc.querySelector('#wizardForm,#mentor-product form,.is-editing')){e.preventDefault();e.stopImmediatePropagation();memberRole=u.searchParams.get('role')==='guest'?null:validRole(u.searchParams.get('role'))||activeFrameRole();const pool=u.pathname.startsWith('/mentors');if(pool){searchTerm=(u.searchParams.get('q')||'').trim().slice(0,160);filters=new URLSearchParams([...u.searchParams].filter(([k])=>['skills','topics','industry','position'].includes(k)))}navigateScreen(u.pathname.startsWith('/about')?'about':pool?'mentor-search':'home',pool&&!memberRole?'guest':'default');return;}if(chatURL(u)){e.preventDefault();e.stopImmediatePropagation();return;}if(['xtalent.xchange.com.tw','xtalentdev.vercel.app','xtalent.vercel.app'].includes(u.hostname)){
 const dest=D.screens.find(x=>x.route===u.pathname+u.search)||D.screens.find(x=>x.route===u.pathname);
 if(dest){e.preventDefault();e.stopImmediatePropagation();memberRole=activeFrameRole();navigateScreen(dest.id,null,null,false,true);return;}
 }if(['x-talent-design-hub.x-talent.workers.dev','xtalent-design-hub.bonny80.chatgpt.site',location.hostname].includes(u.hostname)){const target=u.searchParams.get('screen')||(u.pathname==='/'?(u.searchParams.get('scene')==='landing'||!u.search?'home':null):null);if(target&&D.screens.some(s=>s.id===target)){e.preventDefault();e.stopImmediatePropagation();if(target==='mentor-search'){searchTerm=(u.searchParams.get('q')||'').trim().slice(0,160);filters=new URLSearchParams([...u.searchParams].filter(([k])=>['skills','topics','industry','position'].includes(k)))}if(target==='public-profile')publicPerson=['alex','jamie','emily','sarah','zahra'].includes(u.searchParams.get('person'))?u.searchParams.get('person'):'zahra';if(target==='chat')chatContext=chatParameters(u);const request=u.searchParams.get('scenario');memberRole=request==='guest'||u.searchParams.get('role')==='guest'?null:validRole(u.searchParams.get('memberRole'))||activeFrameRole();navigateScreen(target,request,null,false,true);}};},true)}catch{}}
 $('#product').addEventListener('load',connectChatLinks);
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('#product').contentWindow&&frameModule==='chat'&&e.data?.type==='chat-preview-view'){$('#page-title').textContent=({chat:'站內聊聊',profile:'導師公開頁 · 聊聊入口',bookings:'預約管理 · 聊聊聯絡',pool:'尋找導師 · 聊聊入口',login:'登入 · 聊聊入口'})[e.data.view]||'站內聊聊';return;}if(e.origin!==location.origin||e.source!==$('#product').contentWindow||e.data?.channel!=='xt-hub')return;const m=e.data;
 if(['mentor','role-product','pool','home'].includes(frameModule)&&m.token!==String(frameToken))return;
 if(frameModule==='chat'&&m.type?.startsWith('inbox-')&&mail.receive(m))return;
 if(frameModule==='pool'&&m.type==='pool-state'){
  searchTerm=String(m.q||'').trim().slice(0,160);memberRole=validRole(m.role);filters=new URLSearchParams();
  for(let k of ['skills','topics'])if(Array.isArray(m[k]))for(const v of m[k])filters.append(k,String(v));for(const v of [].concat(m.industry||[]))if(v)filters.append('industry',String(v));
  if(S.screen==='mentor-search'&&S.scenario!==m.scenario&&screen().scenarios.some(([v])=>v===m.scenario)){S.scenario=m.scenario;renderControls()}syncURL();return;
 }
 if(m.type==='home-account-switch'&&S.screen==='home'&&validRole(m.role)){
  S.screen='mentor-search';S.scenario='default';S.component=null;S.ticket='all';render();
  loadFrame(false,false,{path:'/identity/',params:{account:'1',destination:'search',switchTo:m.role}});return;
 }
 function publicIdentity(){const d=$('#product').contentDocument;if(!d||!d.querySelector('.xt-product[data-page="public-booking"]'))return;const who=new URL(d.URL).searchParams.get('person')||d.querySelector('.xt-product')?.dataset.person||'zahra';if(['alex','zahra','jamie','sarah','emily'].includes(who)&&publicPerson!==who){publicPerson=who;if(S.screen==='public-profile')syncURL()}}
 function rememberProductVisit(){
  const actual=new URL($('#product').contentDocument.URL);
  if(actual.origin===location.origin&&/^\/(identity|mentee)\//.test(actual.pathname)){
   // The path of an opened profile omits its fixture flag. Keep the tab's
   // navigation mode so a reload never promotes an example to a live account.
   const fixture=$('#product').contentWindow.history.state?.xtRoleVisit?.fixture===true;
   history.replaceState({...history.state,hubProductVisit:{screen:S.screen,scenario:S.scenario,path:actual.pathname+actual.search+actual.hash,fixture}},'');
  }
 }
 if(m.type==='role-product-location'&&['role-product','mentor'].includes(frameModule)){
  auth49.read(S.screen,S.scenario);syncURL();
  publicIdentity();rememberProductVisit();
  return;
 }
 if(m.type==='role-product-view'&&['role-product','mentor'].includes(frameModule)){
  if(m.screen==='mentor-search'&&m.scenario==='guest'&&auth49.auth(S.screen)){
   navigateScreen('signin','default');notify('這個瀏覽器尚未建立原型帳號，請先註冊。');return;
  }
  if(m.screen==='mentor-calendar'&&m.scenario==='owner'&&auth49.isWelcome())m.scenario='owner-empty';
  // A new real profile has no plans either. Its empty state is not the catalog's Zahra fixture.
  if(m.screen==='mentor-calendar'&&m.scenario==='owner-empty'&&(auth49.isSelf()||$('#product').contentWindow.history.state?.xtRoleVisit?.account===true))m.scenario='owner';
  const currentDoc=$('#product').contentDocument;
  plansFixture=m.screen==='mentor-plans'&&m.scenario==='plan-schedule'&&!!currentDoc?.querySelector('.xm-plans .xm-plan-row');
  incompleteFixture=m.screen==='mentor-growth'&&!!currentDoc?.querySelector('.identity-header[data-role="mentor"]')?.innerText.includes('建立導師資料');
  auth49.read(m.screen,m.scenario);
  if(m.screen==='mentor-search'){
   const d=$('#product').contentDocument,where=new URL(d.URL),guest=m.scenario==='guest'||d.querySelector('.xt-product[data-member="guest"]');
   searchTerm=where.searchParams.get('q')||'';filters=new URLSearchParams([...where.searchParams].filter(([k])=>['position','skills','topics','industry'].includes(k)));
   memberRole=guest?null:activeFrameRole()||memberRole||'mentee';navigateScreen('mentor-search',guest?'guest':m.scenario==='mentor-search-empty'?m.scenario:'default',null,true);return;
  }
  // paths51: recommendation cards must use the same public profile and review-tab bridge as the directory.
  if(m.screen==='public-profile'&&m.scenario==='default'&&['mentee-reservations','history','feedback-tip'].includes(S.screen)
     &&currentDoc?.location.pathname==='/identity/'&&currentDoc.querySelector('.xt-product[data-page="public-booking"]')
     &&['sarah','emily','jamie'].includes(m.person)&&activeFrameRole()==='mentee'){
   publicPerson=m.person;memberRole='mentee';navigateScreen('public-profile','default');return;
  }
  if(m.screen==='public-profile'&&S.screen==='booking-payment'){
   let who;try{const raw=localStorage.getItem(S.scenario==='booking-success'||S.scenario==='booking-waiting'?'xtalent-last-booking':'xtalent-checkout-840-v1');const order=JSON.parse(raw);who=(order?.selection||order)?.mentor?.id}catch{}
   publicPerson=['zahra','alex','sarah','emily','jamie'].includes(who)?who:'zahra';memberRole='mentee';navigateScreen('public-profile','default');return;
  }
  if(m.screen==='public-profile'){if(['zahra','alex','emily','jamie','sarah'].includes(m.person))publicPerson=m.person;publicIdentity();syncURL();}
  // The dual-identity own-page example opens the profile internally. Retain its own shareable fixture URL until the reviewer navigates elsewhere.
  if(S.screen==='role-switch'&&S.scenario==='role-own'&&m.screen==='mentee-profile'&&m.scenario==='default')return;
  const page=D.screens.find(item=>item.id===m.screen&&item.scenarios.some(([value])=>value===m.scenario));
  if(!page||S.screen===page.id&&S.scenario===m.scenario)return;
  if(S.ticket!=='all'&&!page.tickets.includes(S.ticket))S.ticket='all';
  S.screen=page.id;S.scenario=m.scenario;S.component=pendingLocate;S.available=[];inspector?.clear();render();rememberProductVisit();return;
 }
 if(frameModule==='growth'&&m.type==='ready')connectChatLinks();
 if(m.type==='growth-view'&&frameModule==='growth'&&D.screens.some(x=>x.module==='growth'&&x.id===m.screen&&x.scenarios.some(([k])=>k===m.scenario))){S.screen=m.screen;S.scenario=m.scenario;S.component=pendingLocate;render();return;}
 if(m.type==='reservation-view'&&frameModule==='mentor'){
  if($('#product').contentDocument?.location.pathname.startsWith('/mentor/')){memberRole='mentee';navigateScreen('mentee-reservations',m.scenario);return;}
  S.screen='mentee-reservations';S.scenario=m.scenario;S.component=null;S.available=[];
  if(!filtered().some(s=>s.id===S.screen))S.ticket='all';
  render();return;
 }
 if(m.type==='mentor-extension'&&frameModule==='mentor'){
  if(m.page===mentorReference.scene){
   S.view='library';S.catalog='mentor';S.component=null;S.mode='play';
   render();loadFrame();return;
  }
  $('#page-title').textContent=m.page==='mentee-bookings'?'我的預約':'導師中心 · 延伸流程';$('#source-caption').textContent='導師中心 · '+(frameModule==='role-product'?window.HUB_IDENTITY_RELEASE.label:'歷史版本 v'+window.MENTOR_RELEASE.version);
  $('#screen-list [aria-current]')?.removeAttribute('aria-current');S.available=[];S.component=null;return;
 }
 if(m.type==='mentor-view'&&frameModule==='mentor'){
  if(m.screen==='role-switch')return;if(!mentorScene(m.screen,m.scenario))return;
  // A changed label alone must not keep displaying the retired renderer.
  if(['booking-payment','team-support','feedback-tip','mentee-reservations'].includes(m.screen)&&$('#product').contentDocument?.location.pathname.startsWith('/mentor/')){
   memberRole=validRole(m.role)||memberRole;navigateScreen(m.screen,m.scenario);return;
  }
  if(m.screen==='mentor-search'&&$('#product').contentDocument?.location.pathname.startsWith('/mentor/')){navigateScreen('mentor-search',m.scenario==='guest'?'guest':'default',null,true,true);return;}
  if(window.hubOnboardingEntry(m.screen,m.scenario)){
   memberRole=validRole(m.role)||memberRole;navigateScreen(m.screen,m.scenario,null,true);return;
  }
  if(S.ticket!=='all'&&!D.screens.find(s=>s.id===m.screen).tickets.includes(S.ticket))S.ticket='all';
  if(m.screen==='public-profile'&&m.person)publicPerson=m.person;
  // A mount echo is not navigation: keep the shared library detail open.
  const sameDetail=S.view==='library'&&S.screen===m.screen&&S.scenario===m.scenario;
  S.screen=m.screen;S.scenario=m.scenario;S.component=pendingLocate||(sameDetail?S.component:null);render();return;
 }
 if(m.type==='identity-role' && validRole(m.role)){
  if(auth49.auth(S.screen)&&!$('#product').contentDocument?.querySelector('.identity-trigger'))return;
  memberRole=m.role;
  if(window.hubSharedAccountPage(S.screen)){S.scenario='member-'+m.role;renderControls();}
  if(S.screen==='home'&&m.homeScenario===m.role+'-cta'){S.scenario=m.homeScenario;renderControls();}
  syncURL();return;
 }
 if(m.type==='booking-signin'&&frameModule==='mentor'&&S.screen==='public-profile'&&['booking-paid','booking-free'].includes(m.scenario)&&typeof m.person==='string'&&typeof m.plan==='string'){
   navigateScreen('signin',null,{person:m.person,plan:m.plan,scenario:m.scenario});return;
 }
 if(m.type==='booking-authenticated'&&frameModule==='frontend'&&S.screen==='signin'&&pendingGuestBooking){
   const booking=pendingGuestBooking;
   memberRole='mentee'; publicPerson=booking.person; resumePlan=booking.plan;
   navigateScreen('public-profile',booking.scenario);resumePlan=null;return;
 }
 if(m.type==='navigate'){
  // paths51: reuse the displayed learner card's own preview link. A saved account never enters this branch.
  if(S.screen==='mentee-card'&&m.role==='mentee'&&m.scenario==='default'&&['mentee-profile','mentee-edit'].includes(m.screen)){
   const doc=$('#product').contentDocument;
   const link=doc?.querySelector(m.screen==='mentee-edit'?'a.xt-member-card__edit[href]':'.member-completion-next a[href*="scene=mentee-profile"]');
   if(link&&doc.location.pathname==='/mentee/onboarding/'){
    const url=new URL(link.href),params=url.searchParams;
    if(url.origin===location.origin&&url.pathname==='/identity/'&&params.get('scene')===m.screen&&params.get('preview')==='1'&&params.get('fromWelcome')==='1'&&!params.has('account')){
     doc.defaultView.location.assign(url.href);return;
    }
   }
  }
  if(!D.screens.some(s=>s.id===m.screen))return;
  if(m.screen==='mentor-search'){searchTerm=typeof m.q==='string'?m.q.trim().slice(0,160):'';filters=new URLSearchParams();for(const k of ['skills','topics'])if(Array.isArray(m[k]))for(const v of m[k])filters.append(k,String(v));for(const v of [].concat(m.industry||[]))if(v)filters.append('industry',String(v))}
  if(m.screen==='public-profile')publicPerson=['zahra','alex','sarah','emily','jamie'].includes(m.person)?m.person:'zahra';
  if(m.role==='guest'){mail.reset();resetNotifications()}
  memberRole=m.role==='guest'?null:validRole(m.role)||activeFrameRole();chatContext=new URLSearchParams();
  reopenAccount=m.keepMenu===true;
  const editingOwner=frameModule==='frontend'&&S.screen==='mentor-calendar'&&m.screen==='mentor-form'&&m.scenario==='complete';
  navigateScreen(m.screen,editingOwner?'owner-edit':m.scenario,null,true,true);return;}if(m.type==='app-state'){syncImportedScreen(m.state);return;}if(m.type==='route'){const base=m.route.split('?')[0];const dest=D.screens.find(x=>x.module==='frontend'&&x.route===m.route)||(/^\/profile\/[^/]+$/.test(base)&&base!=='/profile/100'&&base!=='/profile/card'?D.screens.find(x=>x.id==='public-profile'):null)||D.screens.find(x=>x.module==='frontend'&&x.route?.split('?')[0]===base);if(dest){
    if(dest.id==='public-profile')publicPerson=({1:'zahra',2:'alex',3:'sarah'})[base.split('/').pop()]||base.split('/').pop();
    if(dest.id!==S.screen || mentorScene(dest.id,dest.scenarios[0][0])){
     memberRole=activeFrameRole();
     navigateScreen(dest.id,dest.id==='public-profile'&&S.scenario==='guest'?'guest':dest.scenarios[0][0],null,false,true);
    }
   }else{notify('此頁尚未收錄；返回目前畫面。');loadFrame();}return;}if(m.type==='ready'){onFrameReady();return;}if(m.type==='available'){S.available=m.ids;tryLocate();if(!S.component)renderInspector();return;}if(m.type==='selected'){S.component=m.id;renderInspector();return;}if(m.type==='exit-inspect'){mode('play');return;}if(m.type==='external'){notify('這個連結前往原產品站；本次原型未加入這個銜接畫面。');return;}if(m.type==='error'){console.error('Imported screen error',JSON.stringify(m));notify('畫面載入遇到問題，可重設目前畫面後再試。');}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(S.view==='library'){S.component=null;renderInspector();syncURL();}else if(S.mode==='inspect')mode('play');}});
 const compactShell=matchMedia('(max-width:1119px)');
 function setDirectory(open){
  document.body.classList.toggle('sidebar-hidden',!open);
  const toggle=$('#toggle-sidebar');toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'隱藏畫面目錄':'顯示畫面目錄');
 }
 compactShell.addEventListener('change',()=>setDirectory(!compactShell.matches));
 setDirectory(!compactShell.matches);
 $('#toggle-sidebar').onclick=()=>setDirectory(document.body.classList.contains('sidebar-hidden'));
 let restored=null;
 if(restoreVisit?.screen===S.screen&&restoreVisit.scenario===S.scenario&&/^\/(identity|mentee)\//.test(restoreVisit.path)){
  const url=new URL(restoreVisit.path,location.origin);
  const params=Object.fromEntries(url.searchParams);
  for(const key of ['token','screen','scenario','device','module','hubVersion','mentorVersion','route'])delete params[key];
  if(restoreVisit.fixture&&!params.account&&url.pathname.startsWith('/identity/profile/1'))params.preview='1';
  restored={path:url.pathname,params};
 }
 S.component=linkedComponent?.id||null;
 render();loadFrame(true,false,restored,S.component);iconRefresh();
})();
