(function () {
  'use strict';
  const icon = (path, extra='') => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${path}</svg>`;
  const camera = icon('<path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3"/>');
  const array = (v) => Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [];
  const selected = (data) => [...new Set(array(data.directions).filter(d=>typeof d==='string'&&d.trim()))];
  function migrateDraft(draft = {}) {
    const data={...draft};
    for (const [group,field] of [['skills','want_skill'],['topics','want_topic']]) {
      const legacyKeys=Object.keys(data).filter(key=>key.startsWith(group+'-'));
      if (!Array.isArray(data[field]) && legacyKeys.length) data[field]=[...new Set(legacyKeys.flatMap(key=>array(data[key])))];
      legacyKeys.forEach(key=>delete data[key]);
    }
    return data;
  }
  function interest(profile, field, oldGroup) {
    return Array.isArray(profile[field]) ? profile[field] : [...new Set(Object.values(profile.preferences||{}).flatMap(group=>array(group?.[oldGroup])))];
  }
  const index = data => {
    const value = Number(data.avatarIndex);
    return Number.isInteger(value) && value >= 0 && value < 6 ? value : 0;
  };
  const knownMentorAvatar=typeof location==='undefined' ? './avatars/known-mentor.jpg' : new URL('./avatars/known-mentor.jpg',location.href).href;
  const validAvatarPhoto=v=>typeof v==='string' && (v===knownMentorAvatar||v==='/onboarding/avatars/known-mentor.jpg'||/^https?:\/\//i.test(v)||/^data:image\/[a-z0-9.+-]+;base64,/i.test(v));
  const avatar = data => validAvatarPhoto(data.avatarPhoto) ? data.avatarPhoto : `./avatars/default-avatar-${index(data)+1}.webp`;
  function initialData(params,ctx){
    if(params.get('entry')!=='existing'){
      return params.get('method')==='google' ? {avatarPhoto:knownMentorAvatar} : {};
    }
    const saved=ctx?.learner;
    if(!saved)return {};
    const fromMentor=!!saved.mentorLinked;
    const current={name:saved.name||'', avatarIndex:saved.avatar?.defaultIndex||0, avatarPhoto:validAvatarPhoto(saved.avatar?.url)?saved.avatar.url:'', mentorLinked:!!(fromMentor||saved.mentorLinked),region:saved.region||'',years:saved.years||'',industry:saved.industry||'',about:saved.about||'',directions:array(saved.directions),sharedJobs:saved.jobs||[],sharedEducation:saved.education||[],sharedLinks:saved.links||{},sharedSkills:saved.skills||[],sharedServices:saved.services||[]};
    current.want_skill=interest(saved,'want_skill','skills');
    current.want_topic=interest(saved,'want_topic','topics');
    return current;
  }
  function safeName(value){return typeof value==='string'?value.trim():'';}
  const steps=[
    {id:'identity',progressLabel:'頭像與姓名',label:'個人資料',title:'個人資料',subtitle:'',
      render(data,ctx) {
        return `<div class="mt-identity"><div class="mt-avatar-section"><button type="button" class="mt-avatar-leading" id="mt-avatar-edit" aria-label="編輯頭像" aria-haspopup="dialog"><img id="mt-avatar-preview" src="${ctx.attr(avatar(data))}" alt=""><span class="mt-avatar-controls"><strong>個人頭像</strong><span class="mt-upload-button">${camera}<span>編輯頭像</span></span></span></button><div id="mt-avatar-error" class="mt-inline-error" role="status"></div></div>
        <div class="xt-field field"><div class="mt-name-heading"><label for="name"><span class="mt-required" aria-hidden="true">*</span>姓名</label><span class="mt-count" id="mt-name-count">${Array.from(data.name||'').length} / 20</span></div>
          <input type="text" name="name" id="name" value="${ctx.attr(data.name||'')}" autocomplete="name" maxlength="20" placeholder="請輸入姓名" required aria-describedby="mt-name-count">
        </div></div>`;
      },
      onMount(data,ctx) {
        const form=ctx.form, image=form.querySelector('#mt-avatar-preview'), trigger=form.querySelector('#mt-avatar-edit'), name=form.querySelector('#name');
        name.addEventListener('input',()=>{form.querySelector('#mt-name-count').textContent=`${Array.from(name.value).length} / 20`;});
        trigger.addEventListener('click',async()=>{
          if(trigger.getAttribute('aria-busy')==='true'||document.querySelector('[data-avatar-editor]'))return;
          const status=form.querySelector('#mt-avatar-error');
          status.textContent='';
          trigger.setAttribute('aria-busy','true');
          try{
            const {openAvatarEditor}=ctx;
            if(!trigger.isConnected)return;
            const value=validAvatarPhoto(data.avatarPhoto)
              ? {kind:'uploaded',url:data.avatarPhoto}
              : {kind:'default',defaultIndex:index(data)};
            openAvatarEditor({trigger,role:'mentee',value,onSave:next=>{
              if(next.kind==='default'){
                ctx.set('avatarIndex',next.defaultIndex);
                ctx.set('avatarPhoto','');
              }else{
                ctx.set('avatarPhoto',next.url);
              }
              image.src=avatar(data);
            }});
          }catch{
            status.textContent='目前無法開啟頭像編輯，請再試一次';
          }finally{
            trigger.removeAttribute('aria-busy');
          }
        });
      },
      validate(data){return !safeName(data.name)||Array.from(safeName(data.name)).length>20?{name:'請填寫 1–20 字的姓名'}:null;}
    },
    {id:'background',progressLabel:'年資與產業',label:'職涯背景',title:'職涯背景',subtitle:'',
      nativeFields:true,
      validate(data){
        const errors={};
        if(!safeName(data.region))errors.region='請選擇地區';
        if(!safeName(data.years))errors.years='請選擇工作年資';
        return Object.keys(errors).length?errors:null;
      }
    },
    {id:'directions',progressLabel:'目標職位',label:'探索方向',title:'探索職位',heading:'你想探索什麼職位？',subtitle:'',nativeFields:true,
      validate(data){
        if(!selected(data).length)return {directions:'請至少選擇一個職位'};
        return array(data.directions).length>10?{directions:'最多選擇 10 個職位'}:null;
      }
    },
    {id:'preferences',progressLabel:'技能與主題',label:'交流偏好',title:'交流偏好',subtitle:'',
      nativeFields:true,
      validate(data,form,ctx){
        const errors={};
        for(const [field,label] of [['want_skill','技能'],['want_topic','主題']]){
          const choices=array(data[field]);
          if(!choices.some(safeName))errors[field]='請至少選擇一項'+label;
          else if(choices.length>10)errors[field]='最多選擇 10 項'+label;
        }
        return Object.keys(errors).length ? errors : null;
      },

    }
  ];
  async function finish(data,ctx) {
    const name=safeName(data.name), chosen=selected(data), photo=data.avatarPhoto;
    const profile={name, avatar:validAvatarPhoto(photo)?{kind:'uploaded',url:photo}:{kind:'default',defaultIndex:index(data)}, mentorLinked:!!data.mentorLinked, region:data.region||'', years:data.years||'',industry:data.industry||'',about:data.about||'',directions:chosen,want_skill:array(data.want_skill),want_topic:array(data.want_topic),jobs:data.sharedJobs||[],education:data.sharedEducation||[],links:data.sharedLinks||{},skills:array(data.sharedSkills),services:array(data.sharedServices)};
    await ctx.saveLearner(profile);
    try{localStorage.setItem('p3-profile-v1',JSON.stringify(profile));sessionStorage.setItem('p3-report-login','yes');}catch(_){}
    ctx.complete(completionFromProfile(profile));
  }

  function completionFromProfile(profile) {
    if (!profile || !safeName(profile.name)) return null;
    const jobs = Array.isArray(profile.jobs) ? profile.jobs : [];
    const job = jobs.find(item => item?.featured) || jobs[0];
    const skills=[...new Set(interest(profile,'want_skill','skills').map(item=>safeName(typeof item==='string'?item:item?.subject)).filter(Boolean))];
    const interests=skills.length?[{key:'want_skill',title:'技能',items:skills}]:[];
    return {
      variant:'member', title:'學員資料建立完成', mentorLinked:!!profile.mentorLinked,
      member:{
        role:'mentee', logo:'./assets/logo.svg', name:safeName(profile.name),
        avatar:avatar({avatarPhoto:profile.avatar?.url, avatarIndex:profile.avatar?.defaultIndex}),
        job:safeName(job?.title), company:safeName(job?.title)?safeName(job?.organization):'', about:safeName(profile.about), interests,
        location:safeName(profile.region), experience:safeName(profile.years),
        editHref:'/?scene=profile-edit'
      },
      nextHref:'https://xtalent-mentor-742.bonny80.chatgpt.site/?scene=mentor-search',
      profileHref:'/?scene=profile'
    };
  }

  function restoreCompletion() {
    try { return completionFromProfile(JSON.parse(localStorage.getItem('p3-profile-v1') || 'null')); }
    catch { return null; }
  }
  window.XTOnboardingRole={role:'mentee',migrateDraft,home:'/?scene=landing',loginHome:'/?scene=profile',existingExitHome:'https://xtalent-mentor-742.bonny80.chatgpt.site/?scene=role-missing-mentee',headerAvatar:(data,active,view)=>view==='complete'&&active==='mentee'?avatar(data):'',initialData,steps,finish,completionFromProfile,restoreCompletion};
})();

