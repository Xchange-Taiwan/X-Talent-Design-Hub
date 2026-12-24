(() => {
  'use strict';
  // D-1 form fields follow #830/#961 and the existing Mentor profile contract.
  // The wizard stores mock profile records only in this browser; no account or API is connected.
  const resultKey = 'xtalent-onboarding-mentor-result-v1';
  const seedKey = 'xtalent-onboarding-mentor-seed-v1';
  const industries = [['software','軟體及網路相關業'],['design','設計及創意相關業']];
  const locations = [['TWN','台灣']];
  const seniority = [['BELOW_ONE_YEAR','1 年以下'],['ONE_TO_THREE','1–3 年'],['THREE_TO_FIVE','3–5 年'],['FIVE_TO_TEN','5–10 年'],['OVER_TEN_YEAR','10 年以上']];
  const topics = [['resume','履歷健檢'],['portfolio','作品集檢視'],['career','職涯規劃'],['interview','模擬面試'],['architecture','前端架構設計']];
  const skills = [['ui','UI Design'],['ux','UX Research'],['design','設計系統'],['figma','Figma'],['strategy','產品策略'],['collaboration','跨部門協作'],['react','React'],['typescript','TypeScript'],['next','Next.js'],['javascript','JavaScript'],['testing','軟體測試'],['system-design','系統設計']];
  const social = [
    ['facebook','Facebook','https://www.facebook.com/yourname',['facebook.com','fb.com']],
    ['instagram','Instagram','https://www.instagram.com/yourname',['instagram.com']],
    ['twitter','X (Twitter)','https://x.com/yourname',['x.com','twitter.com']],
    ['youtube','YouTube','https://www.youtube.com/@yourchannel',['youtube.com','youtu.be']],
    ['github','GitHub','github.com/yourname',['github.com']],
    ['website','個人網站','https://example.com',[]]
  ];
  const rules = [['真實身分','請填寫真實的個人資料與經歷。'],['準時出席','無法出席時，請於開始前 24 小時取消。'],['尊重隱私','未經學員許可，不公開對談細節到社群媒體。'],['成長計畫','成為導師即為 L1，累積服務時數可升級至 L5。']];
  const text = v => typeof v === 'string' ? v.trim() : '';
  const list = v => Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [];
  const linkOk = (value, domains) => {
    try { const url = new URL(value);return ['https:','http:'].includes(url.protocol) && !url.username && !url.password && (!domains.length || domains.some(domain => url.hostname.toLowerCase()===domain || url.hostname.toLowerCase().endsWith('.'+domain))); }
    catch { return false; }
  };
  const linkedinOk=value=>{if(!linkOk(value,['linkedin.com']))return false;try{return /^\/(in|pub)\/[^/]+/i.test(new URL(value).pathname)}catch{return false;}};
  const githubOk = value => {try { const url=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);return url.protocol==='https:'&&url.hostname==='github.com'&&!url.username&&!url.password&&!url.port; }catch{return false;}};
  const requireFields = (d, entries) => Object.fromEntries(entries.filter(([key]) => !text(d[key])).map(([key,msg])=>[key,msg]));
  const rootIds=(d,key)=>Array.isArray(d[key])?d[key]:['first'];
  function validateRecords(d,kind) {
    const work=kind==='work', key=work?'workIds':'educationIds', ids=rootIds(d,key), errors={};
    if(!ids.length){errors[key]=work?'請填寫至少一項工作經歷':'請填寫至少一項學歷';return errors;}
    for(const id of ids){
      const n=fieldName=>kind+'_'+id+'_'+fieldName;
      Object.assign(errors,requireFields(d,work?[[n('job'),'請輸入職稱'],[n('company'),'請輸入公司名稱'],[n('start'),'請選擇開始年份'],[n('end'),'請選擇結束年份'],[n('industry'),'請輸入產業類別'],[n('location'),'請輸入工作地點'],[n('description'),'請輸入工作內容']]:[[n('school'),'請選擇學校'],[n('subject'),'請輸入主修'],[n('start'),'請選擇開始年份'],[n('end'),'請選擇結束年份']]));
      if(text(d[n('start')])&&text(d[n('end')])&&d[n('end')]!=='now'&&Number(d[n('start')])>Number(d[n('end')]))errors[n('end')]='結束年份不可早於開始年份';
    }
    return Object.keys(errors).length?errors:null;
  }
  function draftAvatar(d) {
    if(d.photo==='google-existing')return {kind:'uploaded',url:new URL('/identity/onboarding/assets/mentor-google-demo.jpg',location.href).href};
    if(typeof d.photo==='string' && /^(?:data:image\/|https?:\/\/)/i.test(d.photo))return {kind:'uploaded',url:d.photo};
    const index=d.photoPreset;
    return {kind:'default',defaultIndex:Number.isInteger(index)&&index>=0&&index<6?index:0};
  }
  // Only a photo accepted by the onboarding upload/crop control can be
  // used for a new mentor. Social account pictures and presets are previews.
  function uploadedPhoto(d){
    if(d.photoUploaded!==true||typeof d.photo!=='string'||d.photo==='google-existing')return false;
    if(/(?:mentor-google-demo|known-mentor\.jpg|default-avatar-|mentor-avatar-|avatars\/default_|googleusercontent\.com)/i.test(d.photo.slice(0,256)))return false;
    return /^(?:data:image\/(?:jpeg|png|webp);base64,.+|https?:\/\/[^\s]+)$/i.test(d.photo);
  }
  const steps=[
    {
      id:'identity',cue:'姓名與 LinkedIn',label:'歡迎註冊成為導師',title:'歡迎註冊成為導師',
      validate:d=>{const errs={};if(!text(d.name))errs.name='請輸入姓名';else if(Array.from(text(d.name)).length>20)errs.name='姓名最多 20 字';if(!text(d.linkedin))errs.linkedin='請輸入 LinkedIn 連結';else if(!linkedinOk(text(d.linkedin)))errs.linkedin='請輸入 LinkedIn 個人頁連結';return Object.keys(errs).length?errs:null;}
    },
    {
      id:'profile',cue:'頭像與個人簡介',label:'基本資料',title:'基本資料',
      validate:d=>{const errs=requireFields(d,[['location','請選擇地區'],['years_of_experience','請選擇工作年資'],['industry','請選擇產業'],['about','請填寫關於我']]);if(!uploadedPhoto(d))errs.photo='請上傳本人照片';if(!d.guidelinesAccepted)errs.guidelinesAccepted='請閱讀並勾選同意導師規範';return Object.keys(errs).length?errs:null;}
    },
    {
      id:'expertise',cue:'交流主題與技能',label:'服務與專長',title:'服務與專長',
      validate:d=>{const errs={};if(list(d.have_topic).length<1)errs.have_topic='請至少選擇一項服務';if(list(d.have_topic).length>10)errs.have_topic='最多選擇 10 項服務';if(list(d.have_skill).length<1)errs.have_skill='請至少選擇一項技能';if(list(d.have_skill).length>10)errs.have_skill='最多選擇 10 項技能';return Object.keys(errs).length?errs:null;}
    },
    {id:'work',cue:'職稱與公司',label:'工作經驗',title:'工作經驗',validate:d=>validateRecords(d,'work')},
    {id:'education',cue:'學校與科系',label:'教育經歷',title:'教育經歷',validate:d=>validateRecords(d,'edu')},
    {
      id:'links',cue:'社群與網站',label:'個人連結',title:'個人連結',
      validate:d=>{const errs={};for(const [key,label,,domains] of social){const value=text(d[key]);if(value&&!(key==='github'?githubOk(value):linkOk(value,domains)))errs[key]='請輸入有效的 '+label+' 網址';}return Object.keys(errs).length?errs:null;}
    }
  ];
  const mappedRecords=(d,kind)=>rootIds(d,kind==='work'?'workIds':'educationIds').map((id,i)=> {
    const v=field=>text(d[kind+'_'+id+'_'+field]);
    return kind==='work'?{id:i+1,job:v('job'),company:v('company'),job_period_start:v('start'),job_period_end:v('end'),industry:v('industry'),job_location:v('location'),description:v('description'),is_primary:(rootIds(d,'workIds').includes(d.primaryWork)?d.primaryWork:rootIds(d,'workIds')[0])===id}:{id:i+1,school:v('school'),subject:v('subject'),education_period_start:v('start'),education_period_end:v('end')};
  });
  function finish(d,ctx){
    if (ctx?.form) {
      const incomplete = steps.findIndex(step => step.validate(d));
      if (incomplete >= 0) {
        ctx.go(incomplete);
        return;
      }
    }
    const links=Object.fromEntries(['linkedin',...social.map(([key])=>key)].map((key,i)=>{let value=text(d[key]);const def=social.find(([k])=>k===key);if(def&&value&&!(key==='github'?githubOk(value):linkOk(value,def[3])))value='';if(key==='github'&&value&&!/^https?:\/\//i.test(value))value='https://'+value;return [key,{id:i+1,platform:key,url:value}];}));
    if(!uploadedPhoto(d))return;
    const avatarSelection=draftAvatar(d);
    const avatar=avatarSelection.url;
    const profile={is_mentor:true,onboardingEntry:ctx?.entry||'existing',externalMentee:new URLSearchParams(location.search).get('from')==='mentee',name:text(d.name),avatar,avatarKind:avatarSelection.kind,avatarSelection,location:d.location,years_of_experience:d.years_of_experience,industry:d.industry,about:d.about,guidelinesAccepted:true,statement:'',have_topic:list(d.have_topic),have_skill:list(d.have_skill),work_experiences:mappedRecords(d,'work'),educations:mappedRecords(d,'edu'),...links};
    try{sessionStorage.setItem(resultKey,JSON.stringify(profile));sessionStorage.removeItem(seedKey);}catch{}
    return profile;
  }
  window.XTOnboardingRole={
    role:'mentor',home:'/?scene=owner-filled',guestHome:'https://xtalent-explore-proposal.bonny80.chatgpt.site/?role=guest',loginHome:'/?scene=owner-filled',get existingExitHome(){try{return JSON.parse(sessionStorage.getItem(seedKey)||'null')?.exitHome||'/?account=1';}catch{return '/?account=1';}},
    initialData(params){
      if(params.get('entry')!=='existing')return params.get('method')==='google'?{photo:'google-existing'}:{};
      try {return JSON.parse(sessionStorage.getItem(seedKey)||'null')||{};}catch{return {};}
    },
    draftAvatar, uploadedPhoto,
    fieldOptions:{industries,locations,seniority,topics,skills,social,rules},
    steps, finish
  };
})();


