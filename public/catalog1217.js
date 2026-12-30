// X-Talent 12/17. Load after library1214 and the product registries, before hub.js.
// Catalog data only: no changes to page routes, scenarios, release metadata or product DOM.
(() => {
'use strict';
const D=window.HUB_DATA, M=window.HUB_COMPONENT_MAP, date='2026-12-17';
const titles={
 "Header:guest-state": "Guest State",
 "Header:mentor-session": "Mentor Session",
 "Header:about-active-route-state": "About Active Route State",
 "Header:mentee-session": "Mentee Session",
 "SearchBar:default": "Default",
 "MentorPoolSearchBar:default": "Default",
 "MentorPoolUI:default-success": "Default Success",
 "MentorPoolUI:empty-no-results": "Empty No Results",
 "MentorPoolUI:with-active-filter-badges": "With Active Filter Badges",
 "Footer:default": "Default",
 "MenteeWelcomeFlipCard:front-face": "Front Face",
 "MenteeWelcomeFlipCard:back-face": "Back Face",
 "MenteeWelcomeFlipCard:with-intro": "With Intro",
 "MenteeWelcomeFlipCard:many-skills": "技能很多，只放一列，其餘以 +N 表示",
 "MenteeWelcomeFlipCard:long-skill-tag": "單一標籤太長，以省略號收尾並保留 +N",
 "MenteeWelcomeFlipCard:long-name": "Long Name",
 "MenteeWelcomeFlipCard:with-about-location-years": "有自介、地區與年資（無技能）",
 "MenteeWelcomeFlipCard:only-location": "只填地區",
 "MenteeWelcomeFlipCard:only-years": "只填年資",
 "MenteeWelcomeFlipCard:minimal-name-only": "資料很少（只有姓名）",
 "ProfileCardUI:mentee-completed-view": "Mentee Completed View",
 "HomePageHero:guest-state": "Guest State",
 "HomePageSlider:default": "Default",
 "DualTrackSection:default": "預覽雙軌橫幅 (forceVisible)",
 "MentorCard:default": "Default",
 "MentorCard:bookmarked": "Bookmarked",
 "Tag:default": "Default",
 "MentorFilterDropdown:default": "Default",
 "PopularPositionChips:desktop-trimmed": "Desktop Trimmed",
 "MentorBookmarkButton:guest-unauthenticated": "Guest Unauthenticated",
 "OnboardingLeaveDialog:open": "開啟（桌機）"
};
const get=id=>D.components.find(c=>c.id===id), screen=id=>D.screens.find(s=>s.id===id);
const unique=xs=>[...new Set(xs)], words=s=>s?s.split(' '):[];
const source=(id,key)=>{
 const p=screen(id), s=window.hubScreenSource?.(p,key) || p;
 return s.source || p.source;
};
// The state names and captions are from the 785-entry Storybook snapshot. No guessed slugs.
function story(ref){
 const [name,state]=ref.split(':'), title=titles[ref];
 const prefix=window.HUB_STORY_REFERENCES[name]?.split('--')[0];
 if(!prefix||!title)throw new Error('Unindexed story: '+ref);
 return {name,state,title,url:D.storybook+'?path=/story/'+encodeURIComponent(prefix+'--'+state)};
}
function link(c,examples){
 c.examples={...c.examples};
 for(const [id,key] of Object.entries(examples)){
  const p=screen(id);
  if(!p)throw new Error('Missing screen: '+id);
  // A 12/14 registry can still be audited before the new examples are installed.
  const k=p.scenarios.some(([v])=>v===key)?key:p.scenarios[0][0];
  c.examples[id]=k;
  if(!p.components.includes(c.id))p.components.push(c.id);
  if(!c.screens.includes(id))c.screens.push(id);
 }
}
function retire(id){
 const i=D.components.findIndex(c=>c.id===id);if(i<0)return;
 D.components.splice(i,1);
 for(const p of D.screens)if(p.components.includes(id))p.components=p.components.filter(key=>key!==id);
 delete M.existing[id];delete M.newDesigns[id];
}
function note(c,ticket,text){
 c.changes=c.changes.filter(x=>x.date!==date||x.ticket!==String(ticket));
 c.changes.unshift({date,ticket:String(ticket),text});
}
function revise(id,name,label,selector,examples,ticket,rules,mapping,parts='',ref='',direct=false,extra=[]){
 let c=get(id);
 if(!c){c={id,kind:'組合元件',screens:[],changes:[],system:{}};D.components.push(c);}
 link(c,examples);
 const primary=Object.keys(examples)[0], key=c.examples[primary];
 Object.assign(c,{name,label,selector,rules:[].concat(rules),mapping,catalogDate:date,sourceUrl:source(primary,key)});
 if(c.kind==='首頁提案')c.kind='組合元件';
 if(c.scenario)c.scenario=key;
 delete c.hint;
 const a=words(parts), deps=a.map(get).filter(Boolean), s=ref?story(ref):null;
 const field=k=>unique(deps.flatMap(x=>x.system[k]||[]));
 const sys=c.system; sys.parts=a;
 if(!sys.roles?.length)sys.roles=field('roles');if(!sys.tokens?.length)sys.tokens=field('tokens');
 if(!sys.roles.length){sys.roles=['content'];sys.tokens=['--ds-fg','--ds-fg-secondary'];}
 if(s)sys.story=s;else delete sys.story;
 sys.origin=s?(direct?'existing':'variant'):'pattern';
 sys.label=s?(direct?'有案例':'延伸對照'):'無獨立案例';
 if(s&&direct)M.existing[id]=s;else delete M.existing[id];
 const reuse=[...(s?[s]:[]),...extra.map(story)];
 if(!direct||M.newDesigns[id]||extra.length)M.newDesigns[id]={level:M.newDesigns[id]?.level||'組合元件',scope:c.rules.join(' '),reuse};
 note(c,ticket,c.rules[0]);return c;
}
// Removed by #986. Neither component has a remaining screen or historical scenario.
retire('home-topics');retire('home-event-dialog');
const home=(id,name,label,selector,key,rules,parts='',ref='')=>revise(id,name,label,selector,{home:key},986,rules,'首頁 · #986 八區版',parts,ref);
home('home-search','HomeMentorSearch','首頁搜尋導師','form.hero-search[role="search"]','default',[
 '輸入職位、公司或領域，按 Enter 或「搜尋」前往導師名錄。送出前會移除頭尾空白。',
 '清除後焦點回到輸入框。搜尋列使用 16px 字級和圓角，寬版高 74px，窄版高 54px，窄版搜尋鍵為 40px 圓形圖示。'
],'input button','SearchBar:default');
home('home-portraits','MentorPortraitGallery','導師照片輪播','.people-gallery:has(.person-print)','default','五張照片標示姓名、職稱和等級。點照片開啟該位導師的個人頁，導師點自己的照片則開啟本人頁。可用方向鍵或滑動切換。','avatar level-badge');
home('home-directory','MentorAreaLinks','有搜尋結果的專業領域','.hero-areas:not([hidden]):has(a)','default','只顯示找得到導師的領域。目前「產品設計」有 4 位、「軟體開發」有 1 位。選取後帶入關鍵字並移至搜尋結果。','home-search');
home('hero','HomeDiscoveryHero','首頁首屏：搜尋與導師照片','.people-intro','default','首屏整合搜尋、專業領域捷徑與導師照片，下方直接接一對一會談流程。Storybook 舊版主視覺僅供對照。','home-search home-directory home-portraits','HomePageHero:guest-state');
home('home-booking','BookingIntro','一對一會談流程','.booking-intro','steps','依序介紹挑選導師、選擇方案與時間、完成預約。「尋找導師」開啟名錄，預約成立後可在預約管理查看會談資訊。','button');
home('home-methods','ExchangeMethods','四種交流方式','#exchange-methods','methods','第一張只介紹線上分享，不提供按鈕或報名。第二張的「認識社群」前往關於頁，後兩張的「尋找導師」前往名錄。','button');
home('dual-track-section','HomeRoleLinks','學員與導師雙身分入口','#join-roles','cta','訪客點任一卡片都先註冊並選身分。登入後，學員可尋找導師或成為導師；導師可尋找導師或開放時段。','button','DualTrackSection:default');
home('quote','HomeTestimonials','學員回饋輪播','.hd-voices','quotes','六則學員回饋保留全文與署名。寬版顯示兩張，窄版顯示一張，可用上一則、下一則、分頁、方向鍵或滑動切換，不自動換頁。','avatar button','HomePageSlider:default');
home('home-events','CommunityActivityNotice','社群活動：學員共學活動籌備中','#activities','activities','只顯示「學員共學活動籌備中」，目前不開放報名。');
get('home-events').system.roles=['content'];get('home-events').system.tokens=['--ds-fg','--ds-fg-secondary'];
const about=(id,name,label,selector,rule)=>revise(id,name,label,selector,{about:'default'},986,rule,'關於 X-Talent · about/index.html');
about('about-intro','AboutIntro','關於 X-Talent 主視覺','.about-intro','顯示「關於 X-Talent」標題，窄螢幕分行呈現。');
about('about-origin','AboutOrigin','X-Talent 的起心動念','.about-origin','介紹平台如何從 XChange 社群的職涯諮詢與交流需求發展而來。');
about('about-values','AboutValues','核心價值：交流、改變、成長','.about-values','以三個圖示和說明介紹「交流」、「改變」、「成長」。');
about('about-services','AboutServices','關於頁的四種服務介紹','.about-services','依序介紹產業洞見線上分享、職涯心法座談會、填寫問卷尋找導師及一對一深度交流。這裡是圖文說明，不是首頁的操作連結。');
const shared={home:'default',about:'default','mentor-search':'default','mentee-card':'default','mentee-growth':'growth',milestones:'growth','growth-report':'report-owner'};
revise('home-footer','SharedFooter','共用頁尾：關於、相關連結與社群','footer.xt-shared-footer',shared,984,'三站共用頁尾，分組列出隱私權政策、服務條款、相關連結和社群入口。不要把報告內的署名列當成網站頁尾。','共用版型 · SharedFooter.tsx','','Footer:default');
const guest=get('guest-header'),member=get('mentor-header');
guest.selector='[data-hub-header="guest"],header.identity-header:has(.xt-guest-action)';guest.mapping='訪客導覽 · Header / Guest State';
link(guest,{home:'default',about:'default','mentor-search':'guest'});
member.selector='header.identity-header:has(.identity-trigger)';member.label='登入後的頁首與帳號選單';member.mapping='共用導覽 · 依登入身分切換操作';
link(member,{...shared,home:'mentee-cta',about:'member-mentee','mentor-search':'default'});
link(get('header'),shared);link(get('identity-trigger'),{home:'mentee-cta',about:'member-mentee','mentor-search':'default'});
link(get('button'),{about:'default','mentee-card':'default','mentor-search':'default'});
const addSelector=(id,sel)=>{const c=get(id);if(!c.selector.includes(sel))c.selector+=','+sel;};
addSelector('button','.header-primary,.member-completion-next .btn-primary,.xt-pool-search-submit,.p3-report-login .p3-empty button');
addSelector('avatar','.xt-member-card__rotator[data-back="false"] .xt-member-card__portrait img');
link(get('avatar'),{'mentee-card':'default',home:'quotes'});
revise('about-navigation','AboutNavigation','關於頁的目前位置','header.identity-header:has([aria-current="page"])',{about:'member-mentor'},984,'進入關於頁時，主要導覽的「關於 X-Talent」標示為目前頁面。窄版收合至導覽選單。','跨站導覽 · 關於頁','header','Header:about-active-route-state');
// #839. Preserve the bookmark fixtures and links to the same cards on other screens.
const pool=(id,name,label,sel,key,rule,parts,ref,direct=false)=>revise(id,name,label,sel,{'mentor-search':key},839,rule,'三站共用導師名錄 · MentorSearch.tsx',parts,ref,direct);
pool('pool-hero','MentorPoolHero','尋找導師頁的主視覺','.p2-search-hero','default','說明如何尋找導師，下方接關鍵字搜尋與熱門職位。','','MentorPoolUI:default-success');
pool('pool-search','MentorPoolSearchBar','導師名錄搜尋列','form.p2-search-bar[role="search"]','mentor-search','輸入關鍵字後按 Enter 或搜尋鍵。以空白分隔多個關鍵字時，結果須符合每個詞；已套用的篩選條件會保留。','input button','MentorPoolSearchBar:default',true);
pool('pool-popular-jobs','PopularPositionChips','熱門職位快捷篩選','.p2-popular','mentor-search','點選熱門職位會帶入關鍵字；再點相同職位即可取消。其他篩選條件不變。','button','PopularPositionChips:desktop-trimmed');
pool('pool-results','MentorResultSummary','符合條件的導師人數與篩選入口','.p2-search-tools','default','顯示符合條件的人數。篩選按鈕顯示已選條件數量，不計關鍵字。','mentor-filter','MentorPoolUI:default-success');
pool('mentor-filter','MentorFilterDropdown','開啟導師篩選','.p2-search-tools button','default','開啟篩選時帶入目前已套用的技能、主題及產業條件。','button','MentorFilterDropdown:default');
pool('pool-filters','MentorFilterDialog','導師篩選視窗：技能、主題與產業','.p2-filter-dialog[role="dialog"]','mentor-search-filters','技能、主題與產業都可多選。同類符合任一項，跨類須同時符合，未選的類別略過。','checkbox button','MentorFilterDropdown:default');
pool('pool-applied','ActiveMentorFilters','已套用的關鍵字與篩選條件','.p2-active-filters','mentor-search-empty','可移除個別關鍵字或條件。「清除全部」會一併清空搜尋文字與篩選。','button','MentorPoolUI:with-active-filter-badges');
pool('pool-card','PoolCard','搜尋結果導師卡','.p2-mentor-card,.f753-card','mentor-search','卡片列出導師姓名、等級、職稱、公司、評分、已完成場次、自介和主題。點卡片開啟個人頁，收藏鍵獨立操作。','level-badge favorite-toggle mentor-card-tag','MentorCard:default');
pool('mentor-card-tag','MentorCardTag','導師卡的主題標籤','.p2-card-tags > span,.f753-tags > span','default','導師名錄每張卡最多列出兩個主題，其餘以 +N 顯示。這些標籤不是篩選按鈕。','','Tag:default');
pool('pool-empty','MentorPoolEmpty','沒有符合的導師','.p2-empty','mentor-search-empty','保留搜尋與篩選條件，顯示「沒有符合的導師」。點「清除篩選」回到完整清單。','button','MentorPoolUI:empty-no-results');
link(get('account-menu'),{'mentor-search':'menu'});link(get('identity-switch'),{'mentor-search':'menu'});
get('account-menu').rules=['從登入後的頭像展開選單，可前往個人頁、我的收藏或登出。依身分與裝置寬度顯示其他入口。','底部列出目前身分與切換操作。'];
get('favorites-header').selector='[data-hub-component="favorites-header"],header.identity-header:has(.identity-trigger)';
get('favorite-card').selector='[data-hub-component="favorite-card"],.p2-mentor-card:has(.p2-card-save),.f753-card';
get('favorite-card').rules=['導師卡的收藏鍵與個人頁連結分開。訪客需先登入，導師不會看到自己卡片上的收藏鍵。'];
get('favorite-card').mapping='收藏流程 · 搜尋結果與收藏清單';
for(const id of ['account-menu','favorite-card'])if(M.newDesigns[id])M.newDesigns[id].scope=get(id).rules.join(' ');
// #997. The Storybook original remains an external reference, not a second product target.
const flip='MenteeWelcomeFlipCard:', cardId='mentee-welcome-brand-card';
const card=(id,name,label,sel,key,rules,parts,state,direct=false,extra=[])=>revise(id,name,label,sel,{'mentee-card':key},997,rules,'學員資料建立完成 · #997',parts,flip+state,direct,extra.map(k=>flip+k));
const original=get('frontend-mentee-card');
original.label='學員完成卡：Storybook 原版';original.rules=['開啟 MenteeWelcomeFlipCard 的正面案例，可切換背面、多項技能、長標籤、僅有姓名及窄螢幕等狀態。','要查看原型，請選「學員資料建立完成卡」。'];
original.sourceUrl=original.previewUrl=original.system.story.url;
card('mentee-skills','MenteeWelcomeSkills','學員卡技能：單列與 +N','.xt-member-card--mentee [data-testid="mentee-card-tags"]','many',[
 '只顯示去重後的技能，不列探索職位與交流主題。單列最多三項，依實際寬度預留 +N 的空間。沒有技能就省略整列。',
 '標籤底色 #EEF8F6、文字 #236D67、圓角 20px。長標籤維持單行，+N 表示未顯示的技能數。'
],'','many-skills',false,['long-skill-tag']);
const skills=get('mentee-skills');skills.system.tokens=['--ds-border','--ds-fg-secondary'];
card('mentee-card-intro','MenteeWelcomeIntro','學員卡自介與技能區','.xt-member-card--mentee .member-detail-scroll','multi','短自介置中，最多顯示兩行。內容超出可用高度時，只有簡介與技能區可捲動，不影響卡片高度或翻面。','mentee-skills','with-intro');
card('mentee-card-identity','MenteeWelcomeIdentity','學員卡姓名、職稱與公司','.xt-member-card--mentee .xt-member-card__identity','long-name','姓名、職稱、公司各自維持單行，過長時以省略號截斷。只填姓名時不保留職稱和公司空列。','','long-name',false,['minimal-name-only']);
card('mentee-card-meta','MenteeWelcomeMeta','學員卡所在地與年資','.xt-member-card--mentee .xt-member-card__meta','location','所在地和年資固定在編輯入口上方。兩項都有值時才顯示分隔點，兩項都未填時省略整列。','','only-location',false,['only-years','with-about-location-years']);
card('mentee-card-back','MenteeWelcomeBack','歡迎成為 X-Talent 學員','.xt-member-card--mentee .xt-member-card__rotator[data-back="true"] .xt-member-card__back:not([inert])','card-back','背面顯示歡迎文字。按卡背可回到資料面，隱藏面的控制項不接受焦點。','','back-face');
card(cardId,'MenteeWelcomeFlipCard','學員資料建立完成卡','#main .xt-member-card--mentee','default',[
 '正反面同高 490px，封面高 104px、頭像 84px。正面顯示姓名與已填的職稱、公司、自介、技能、所在地及年資。',
 '點封面或身分區可翻面。「編輯資料」會開啟個人資料編輯頁，不觸發翻卡。'
],'avatar mentee-card-identity mentee-card-intro mentee-skills mentee-card-meta mentee-card-back frontend-mentee-card','front-face',true,['back-face','many-skills','long-skill-tag','minimal-name-only','long-name']);
get(cardId).system.tokens=['--ds-surface','--ds-border','--ds-fg-secondary'];
get(cardId).system.roles=['card','avatar','content'];
for(const id of ['mentee-skills',cardId])get(id).changes=get(id).changes.filter(h=>!h.text.includes('12/06 交付版'));
const next=get('completion-actions');link(next,{'mentee-card':'default'});
next.rules=['學員可「開始尋找導師」或「前往個人頁」。寬度不超過 520px 時，兩個按鈕上下排列。','導師可設定時段或前往導師頁。'];
if(M.newDesigns[next.id])M.newDesigns[next.id].scope=next.rules.join(' ');
note(next,997,next.rules[0]);
// GrowthPage and GrowthReport are product patterns. No stand-alone Storybook equivalents.
const growth=(id,name,label,sel,key,rules,parts='',also={})=>revise(id,name,label,sel,{'mentee-growth':key,...also},844,rules,'學員成長紀錄 · Growth.tsx',parts);
const timeline={milestones:'growth'};
growth('growth-identity','GrowthIdentity','學員成長摘要','.p3-growth-hero','growth','顯示頭像、姓名、主要工作、年資與目前探索的職位方向。');
growth('growth-stats','GrowthStats','成長紀錄的四項統計','.p3-growth .p3-stat-grid','growth','依序呈現完成對談數、累積對談時數、已完成與全部行動任務數，以及里程碑數。');
growth('growth-getting-started','GrowthGettingStarted','成長紀錄入門清單','.p3-getting-started','growth-empty','確認能力地圖、預約第一次對談、新增第一個里程碑。顯示已完成項數，三項都完成後隱藏。');
growth('journey-tasks','JourneyTasks','對談下的行動任務','.p3-timeline-item.session .p3-task-list','growth','在各次對談下新增或編輯行動任務，可勾選完成並查看到期日。任務僅本人可見。','checkbox',timeline);
growth('journey-timeline','JourneyTimeline','職涯旅程地圖','.p3-timeline-section .p3-timeline','growth','對談和里程碑按日期由新到舊排列。對談摘要與行動任務只供本人查看。','journey-tasks milestone-actions',timeline);
growth('milestone-privacy','MilestonePrivacy','公開里程碑開關','.p3-toggle-label:has([role="switch"])','growth','所有里程碑共用同一個開關。僅已登入的分享連結訪客能看到已公開的里程碑，能力地圖、任務與對談紀錄不會公開。','',timeline);
growth('skill-map','SkillMap','能力地圖與方向進度','.p3-skill-map','growth','每個方向分開計算：每場已結束對談加 10%、每個完成任務加 5%、每個關聯里程碑加 25%，最高顯示 100%。只在本人檢視時顯示。','',{'growth-report':'report-owner'});
growth('report-teaser','ReportTeaser','查看本人成長報告','.p3-report-teaser,.p3-growth > .p3-page-heading .p3-inline-actions > button:first-of-type','growth','點「查看成長報告」開啟本人的完整報告。手機版入口在頁首；桌機版也可以從能力地圖下方開啟。');
growth('growth-first-milestone','FirstMilestoneAction','新增第一個里程碑','.p3-getting-started li:last-child button','growth-first','從入門清單開啟新增里程碑表單。','button');
const milestone=(id,name,label,sel,rule,parts='')=>revise(id,name,label,sel,{milestones:'milestone'},845,rule,'里程碑 · Growth.tsx',parts);
milestone('milestone-types','MilestoneTypes','里程碑類型選擇','.p3-modal .p3-choice-pills','類型為選填，限選一項。再點已選類型可取消。');
milestone('milestone-editor','MilestoneEditor','新增與編輯里程碑','.p3-modal[role="dialog"]:has(input[aria-label="里程碑標題"])','標題與日期必填。可選擇類型、關聯方向，補充最多 300 字說明及一個網址。公開設定沿用成長紀錄頁的開關。','milestone-types input textarea button');
revise('milestone-actions','MilestoneActions','里程碑編輯與刪除','.p3-timeline-item.milestone .p3-entry-actions',{milestones:'growth','mentee-growth':'growth'},845,'可編輯既有里程碑。確認刪除後，該項目會從成長紀錄和報告移除。','里程碑 · Growth.tsx','remove-action');
const report=(id,name,label,sel,key,rule,parts='')=>revise(id,name,label,sel,{'growth-report':key},846,rule,'成長報告 · Growth.tsx',parts);
report('growth-report-sheet','GrowthReportSheet','本人成長報告','.p3-report-page:has(.p3-report-note) .p3-report-sheet','report-owner','本人可查看五項統計、能力地圖、里程碑、對談摘要和待完成任務。分享連結不包含這份完整報告。','skill-map report-stats');
report('report-stats','ReportStats','本人報告的五項統計','.p3-report-stats','report-owner','統計對談次數、累積時數、完成行動任務、里程碑與互動導師人數。');
report('report-sharing','ReportSharing','複製分享連結與預覽','.p3-report-page .p3-page-heading:has(.p3-inline-actions)','report-owner','「複製分享連結」提供訪客檢視網址。可從下方「預覽分享內容」確認訪客能看到的資料。','button');
report('report-identity','ReportIdentity','分享報告的姓名與頭像','.p3-report-page:not(:has(.p3-report-note)) .p3-report-identity','report-shared','分享頁僅保留姓名與頭像，不列出職稱、公司、年資與發展方向。');
report('report-public','SharedMilestones','分享報告的公開里程碑','.p3-report-page:not(:has(.p3-report-note)) .p3-report-milestones','report-shared','訪客登入後可查看已公開的里程碑，包含日期、類型、標題和已填的說明與連結。');
report('report-private','PrivateMilestones','尚未公開任何里程碑','.p3-report-page:not(:has(.p3-report-note)) .p3-report-section .p3-empty','report-private','未開放分享時僅顯示姓名、頭像和「尚未公開任何里程碑」，不列出私人紀錄。');
report('report-login','ReportLogin','分享報告登入提示','.p3-report-login','report-login','未登入時先提示登入，不顯示報告內容。「使用示範帳號登入」只供原型檢視。','button');
})();
