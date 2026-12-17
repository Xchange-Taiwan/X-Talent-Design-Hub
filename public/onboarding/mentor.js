(() => {
  'use strict';
  // D-1 form fields follow #830/#961 and the existing Mentor profile contract.
  // The wizard stores mock profile records only in this browser; no account or API is connected.
  const industries = [['software','軟體及網路相關業'],['design','設計及創意相關業']];
  const locations = [['TWN','臺灣']];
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
  const rules = [['真實身分','使用真人照片與真實經歷。'],['準時出席','無法出席時，請於開始前 24 小時取消。'],['尊重隱私','未經學員許可，不公開對談細節到社群媒體。'],['成長計畫','成為導師即為 L1，累積服務時數可升級至 L5。']];
  const text = v => typeof v === 'string' ? v.trim() : '';
  const selected = (v, item) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : []).includes(item);
  const list = v => Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [];
  const e = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const field = (name,label,contents,hint='',required=true) => `<div class="xt-field mentor-field" data-field="${e(name)}"><label for="f-${e(name)}" class="xt-field-label">${e(label)}${required?'<span class="mentor-required" aria-label="必填">*</span>':''}</label>${contents}${hint?`<p class="xt-field-hint" id="hint-${e(name)}">${e(hint)}</p>`:''}</div>`;
  const input = (d,name,label,{type='text',placeholder='',hint='',required=true,auto='',max=undefined,attrs=''}={}) => field(name,label,
    `<input id="f-${e(name)}" name="${e(name)}" type="${type}" value="${e(d[name])}" placeholder="${e(placeholder)}"${max?' maxlength="'+max+'"':''}${auto?' autocomplete="'+auto+'"':''}${required?' required':''}${hint?' aria-describedby="hint-'+e(name)+'"':''} ${attrs}>`,hint,required);
  const select = (d,name,label,options,placeholder='請選擇') => field(name,label,
    `<select id="f-${e(name)}" name="${e(name)}" required><option value="">${e(placeholder)}</option>${options.map(([v,l])=>`<option value="${e(v)}"${d[name]===v?' selected':''}>${e(l)}</option>`).join('')}</select>`);
  const textarea = (d,name,label,placeholder,hint='',rows=4) => field(name,label,
    `<textarea id="f-${e(name)}" name="${e(name)}" placeholder="${e(placeholder)}" rows="${rows}" required${hint?' aria-describedby="hint-'+e(name)+'"':''}>${e(d[name])}</textarea>`,hint);
  const years = Array.from({length:67},(_,i)=>[String(new Date().getFullYear()+1-i),String(new Date().getFullYear()+1-i)]);
  const plusYears = [['now','至今'],...years];
  const linkOk = (value, domains) => {
    try { const url = new URL(value);return ['https:','http:'].includes(url.protocol) && !url.username && !url.password && (!domains.length || domains.some(domain => url.hostname.toLowerCase()===domain || url.hostname.toLowerCase().endsWith('.'+domain))); }
    catch { return false; }
  };
  const linkedinOk=value=>{if(!linkOk(value,['linkedin.com']))return false;try{return /^\/(in|pub)\/[^/]+/i.test(new URL(value).pathname)}catch{return false;}};
  const githubOk = value => {try { const url=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);return url.protocol==='https:'&&url.hostname==='github.com'&&!url.username&&!url.password&&!url.port; }catch{return false;}};
  const requireFields = (d, entries) => Object.fromEntries(entries.filter(([key]) => !text(d[key])).map(([key,msg])=>[key,msg]));
  function optionSet(d,name,label,options) {
    const n = list(d[name]).length;
    return `<fieldset class="mentor-choice-group" data-field="${name}" aria-describedby="hint-${name}"><legend>${label}<span class="mentor-required" aria-label="必填">*</span></legend><div class="mentor-choice-meta" id="hint-${name}"><span class="sr-only">至少選擇 1 項 最多 10 項</span><span data-count="${name}" aria-live="polite">${n} / 10</span></div><div class="mentor-choice-grid">${options.map(([v,l])=>`<label class="mentor-choice"><input type="checkbox" name="${name}" value="${e(v)}"${selected(d[name],v)?' checked':''}><span>${e(l)}</span><svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18"><path d="m5 10 3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></label>`).join('')}</div></fieldset>`;
  }
  const rootIds=(d,key)=>Array.isArray(d[key])?d[key]:['first'];
  function records(d,kind) {
    const isWork = kind==='work', key=isWork?'workIds':'educationIds', ids=rootIds(d,key);
    return `<div class="mentor-record-stack" data-field="${key}">${ids.map((id,i)=>{
      const n=fieldName=>kind+'_'+id+'_'+fieldName;
      const activePrimary=ids.includes(d.primaryWork)?d.primaryWork:ids[0];
      return `<section class="mentor-record-card"><header><h3 tabindex="-1" id="record-${e(id)}">${isWork?'工作經驗':'教育經歷'} ${i+1}</h3><button class="mentor-remove" type="button" data-remove="${e(id)}" aria-label="移除${isWork?'工作經驗':'教育經歷'} ${i+1}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6m4-6v6"/></svg>移除</button></header><div class="xt-fields-grid mentor-two">${isWork?input(d,n('job'),'職稱',{placeholder:'Senior UX Designer'})+input(d,n('company'),'公司名稱',{placeholder:'CreativeUX Design Studio'}):input(d,n('school'),'學校',{placeholder:'國立臺灣科技大學',max:100})+input(d,n('subject'),'主修',{placeholder:'設計系'})}${select(d,n('start'),'開始年份',years,'選擇年份')}${select(d,n('end'),'結束年份',plusYears,'選擇年份')}${isWork?select(d,n('industry'),'產業類別',industries)+select(d,n('location'),'工作地點',locations):''}</div>${isWork?textarea(d,n('description'),'工作內容','請輸入工作內容','',3)+`<label class="mentor-radio"><input type="radio" name="primaryWork" value="${e(id)}"${activePrimary===id?' checked':''}>顯示職稱</label>`:''}</section>`;
    }).join('')}<button type="button" data-add class="mentor-add-record"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg> 新增${isWork?'工作經驗':'教育經歷'}</button></div>`;
  }
  function recordMount(kind) {
    return (d,ctx) => {
      const key=kind==='work'?'workIds':'educationIds', form=ctx.form;
      form.querySelector('[data-add]').addEventListener('click',()=>{
        const id='r'+Date.now().toString(36);
        ctx.set(key,[...rootIds(ctx.data,key),id]);
        ctx.refresh('#record-'+id);
        document.getElementById('record-'+id)?.closest('.mentor-record-card')?.classList.add('is-new');
      });
      form.querySelectorAll('[data-remove]').forEach(button=>button.addEventListener('click',()=>{
        const id=button.dataset.remove, ids=rootIds(ctx.data,key);
        const remaining=ids.filter(v=>v!==id);
        ctx.set(key,remaining); if(kind==='work'&&ctx.get('primaryWork')===id)ctx.set('primaryWork',remaining[0]||'');
        const adjacent=remaining[Math.min(ids.indexOf(id),remaining.length-1)];
        ctx.refresh(adjacent?'#record-'+CSS.escape(adjacent):'[data-add]');
      }));
    };
  }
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
  async function imageData(file){
    if(!file||!file.type.startsWith('image/')||file.type==='image/svg+xml')throw new Error('請選擇 JPG、PNG 或 WebP 照片');
    const url=URL.createObjectURL(file);
    try {
      const img=new Image();img.src=url;await img.decode();
      const sz=Math.min(img.naturalWidth,img.naturalHeight), canvas=document.createElement('canvas');canvas.width=320;canvas.height=320;
      canvas.getContext('2d').drawImage(img,(img.naturalWidth-sz)/2,(img.naturalHeight-sz)/2,sz,sz,0,0,320,320);
      return canvas.toDataURL('image/jpeg',.86);
    } finally {URL.revokeObjectURL(url)}
  }
  const photoSource = d => d.photo==='google-existing'?'./assets/mentor-google-demo.jpg':d.photo?.startsWith('data:image/')?d.photo:'';
  const photoMarkup=d=>`<div class="mentor-photo-field" data-field="photo"><div class="mentor-photo-preview">${photoSource(d)?`<img src="${e(photoSource(d))}" alt="個人頭像預覽">`:'<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>'}</div><div class="mentor-photo-content"><strong>真人頭像<span class="mentor-required" aria-label="必填">*</span></strong><label class="mentor-upload" for="f-photo"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 6h8l2 3h3v12H3V9h3z"/><circle cx="12" cy="14" r="3"/></svg>${d.photo?'更換照片':'選擇照片'}</label><input class="mentor-file" id="f-photo" type="file" name="photo" accept="image/jpeg,image/png,image/webp" aria-label="上傳真人照片"><span class="mentor-photo-status sr-only" aria-live="polite">${d.photo?'已選擇照片':''}</span></div></div>${d.photo==='google-existing'?`<label class="mentor-radio mentor-photo-confirm" data-field="photoConfirmed"><input name="photoConfirmed" type="checkbox"${d.photoConfirmed?' checked':''} required><span>我確認照片為本人<span class="mentor-required" aria-label="必填">*</span></span></label>`:''}`;
  const steps=[
    {
      id:'identity',label:'身分資料',title:'身分資料',
      render:d=>input(d,'name','姓名',{placeholder:'請輸入姓名',auto:'name',max:20})+input(d,'linkedin','LinkedIn 個人頁連結',{type:'url',auto:'url',placeholder:'https://www.linkedin.com/in/yourname',attrs:'inputmode="url"'}),
      validate:d=>{const errs={};if(!text(d.name))errs.name='請輸入姓名';else if(Array.from(text(d.name)).length>20)errs.name='姓名最多 20 字';if(!text(d.linkedin))errs.linkedin='請輸入 LinkedIn 連結';else if(!linkedinOk(text(d.linkedin)))errs.linkedin='請輸入 LinkedIn 個人頁連結';return Object.keys(errs).length?errs:null;}
    },
    {
      id:'profile',label:'基本資料',title:'基本資料',
      render:d=>photoMarkup(d)+`<div class="xt-fields-grid mentor-two">${select(d,'location','地區',locations)}${select(d,'years_of_experience','工作年資',seniority)}${select(d,'industry','產業',industries)}</div>`+textarea(d,'about','關於我','請輸入自我介紹','',5)+`<section class="mentor-guidelines" data-field="guidelinesAccepted"><label class="mentor-guideline-agree"><input type="checkbox" name="guidelinesAccepted"${d.guidelinesAccepted?' checked':''} required><span>我已閱讀並同意導師規範<span class="mentor-required" aria-label="必填">*</span></span></label><details><summary>查看導師規範</summary><dl>${rules.map(([label,desc])=>`<div><dt>${label}</dt><dd>${desc}</dd></div>`).join('')}</dl></details></section>`,
      onMount:(d,ctx)=>{const file=ctx.form.querySelector('#f-photo');file.addEventListener('change',async()=>{if(!file.files?.length)return;const status=ctx.form.querySelector('.mentor-photo-status');status.textContent='正在讀取照片…';try{const url=await imageData(file.files[0]);ctx.set('photo',url);ctx.refresh()}catch(err){ctx.error('photo',err.message);status.textContent='照片無法讀取，請重新選擇。';}});},
      validate:d=>{const errs=requireFields(d,[['location','請選擇地區'],['years_of_experience','請選擇工作年資'],['industry','請選擇產業'],['about','請填寫關於我']]);if(!photoSource(d))errs.photo='請上傳真人照片';if(d.photo==='google-existing'&&!d.photoConfirmed)errs.photoConfirmed='請確認本人照片';if(!d.guidelinesAccepted)errs.guidelinesAccepted='請同意導師規範';return Object.keys(errs).length?errs:null;}
    },
    {
      id:'expertise',label:'服務與專長',title:'服務與專長',
      render:d=>optionSet(d,'have_topic','我能提供的服務',topics)+optionSet(d,'have_skill','專業能力',skills),
      onMount:(d,ctx)=>{for(const key of ['have_topic','have_skill']){const boxes=Array.from(ctx.form.querySelectorAll('input[name="'+key+'"]'));const update=()=>{const n=boxes.filter(x=>x.checked).length;ctx.form.querySelector('[data-count="'+key+'"]').textContent=n+' / 10';for(const el of boxes)el.disabled=n>=10&&!el.checked;};for(const el of boxes)el.addEventListener('change',update);update();}},
      validate:d=>{const errs={};if(list(d.have_topic).length<1)errs.have_topic='請至少選擇一項服務';if(list(d.have_topic).length>10)errs.have_topic='最多選擇 10 項服務';if(list(d.have_skill).length<1)errs.have_skill='請至少選擇一項專業能力';if(list(d.have_skill).length>10)errs.have_skill='最多選擇 10 項專業能力';return Object.keys(errs).length?errs:null;}
    },
    {id:'work',label:'工作經驗',title:'工作經驗',render:d=>records(d,'work'),onMount:recordMount('work'),validate:d=>validateRecords(d,'work')},
    {id:'education',label:'教育經歷',title:'教育經歷',render:d=>records(d,'edu'),onMount:recordMount('edu'),validate:d=>validateRecords(d,'edu')},
    {
      id:'links',label:'個人連結',title:'個人連結',
      render:d=>social.map(([key,label,placeholder])=>input(d,key,label,{type:key==='github'?'text':'url',required:false,placeholder,auto:'off',attrs:'inputmode="url"'})).join(''),
      validate:d=>{const errs={};for(const [key,label,,domains] of social){const value=text(d[key]);if(value&&!(key==='github'?githubOk(value):linkOk(value,domains)))errs[key]='請輸入有效的 '+label+' 網址';}return Object.keys(errs).length?errs:null;}
    }
  ];
  function completion(data) {
    const work = rootIds(data, 'workIds');
    const primary = work.includes(data.primaryWork) ? data.primaryWork : work[0];
    const workValue = field => text(data['work_' + primary + '_' + field]);
    const labels = (key, catalogue) => list(data[key]).map(value => catalogue.find(row => row[0] === value)?.[1] || value);
    const experience = seniority.find(row => row[0] === data.years_of_experience)?.[1];
    return {
      role:'mentor', logo:'./assets/logo.svg', avatar:photoSource(data), name:text(data.name),
      job:workValue('job'), company:workValue('company'), about:text(data.about),
      services:labels('have_topic', topics), skills:labels('have_skill', skills),
      location:locations.find(row => row[0] === data.location)?.[1],
      experience:experience ? experience + '經驗' : '',
    };
  }

  window.XTOnboardingRole = {
    steps, completion,
    initialData(params) {
      if (params.get('method') === 'google') {
        return {name:'林小安', photo:'google-existing', photoConfirmed:false};
      }
      return params.get('entry') === 'existing' ? {name:'Zahra Mirzakhani'} : {};
    },
    preview: {
      name:'Zahra Mirzakhani', photo:'google-existing', location:'TWN', years_of_experience:'FIVE_TO_TEN',
      about:'陪你梳理作品集故事，找到適合自己的下一步',
      have_topic:['portfolio','career'], have_skill:['ui','ux','design'],
      work_first_job:'Senior UX Designer', work_first_company:'CreativeUX Design Studio',
    },
  };
})();
