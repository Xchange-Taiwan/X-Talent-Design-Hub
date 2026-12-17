const positionLabels={design:'UI/UX 設計師',product:'產品經理',frontend:'前端工程師',backend:'後端工程師',data:'資料分析師',marketing:'數位行銷',project:'專案經理',research:'使用者研究',mobile:'行動應用工程',qa:'品質保證'};
const regionLabels={TWN:'台灣',JPN:'日本',USA:'美國',SGP:'新加坡',HKG:'香港',other:'其他'};
const yearLabels={LESS_THAN_ONE:'1 年以下',ONE_TO_THREE:'1–3 年',THREE_TO_FIVE:'3–5 年',FIVE_TO_TEN:'5–10 年',MORE_THAN_TEN:'10 年以上'};
const industryLabels={software:'軟體及網路相關業',design:'設計及創意相關業',finance:'金融服務業',education:'教育服務業',manufacturing:'製造業',other:'其他'};
const links=['linkedin','facebook','instagram','twitter','youtube','github','website'];
const label=(options,key)=>options[key]??key??'';
const key=(options,value)=>Object.keys(options).find(k=>options[k]===value)??value??'';
const preset=index=>({kind:'default',defaultIndex:Number.isInteger(index)&&index>=0&&index<6?index:0});
const personAvatar=profile=>profile?.avatarSelection || (profile?.avatarKind==='uploaded' && profile.avatar ? {kind:'uploaded',url:profile.avatar} : undefined);

function fromRows(rows,education) {
  return rows.map((row,i)=>({id:String(row.id??i+1),title:(education?row.subject:row.job)||'',organization:(education?row.school:row.company)||'',
    start:String((education?row.education_period_start:row.job_period_start)||''),end:String((education?row.education_period_end:row.job_period_end)||'').replace(/^now$/,''),
    current:(education?row.education_period_end:row.job_period_end)==='now',description:row.description||'',featured:!!row.is_primary,
    industry:label(industryLabels,row.industry),location:label(regionLabels,row.job_location)}));
}
function toRows(rows,education,prior=[]) {
  return (rows||[]).map((row,i)=>{
    const old=prior.find(item=>String(item.id)===String(row.id));
    // Tutor form accepts numeric identifiers; user-created P3 jobs use UUIDs
    const id=Number.isFinite(Number(old?.id??row.id)) ? Number(old?.id??row.id) : Math.max(0,...prior.map(r=>Number(r.id)||0))+i+1;
    const end=row.current?'now':row.end||'';
    return education ? {...old,id,subject:row.title,school:row.organization,education_period_start:row.start,education_period_end:end}
      : {...old,id,job:row.title,company:row.organization,job_period_start:row.start,job_period_end:end,description:row.description,is_primary:row.featured,industry:key(industryLabels,row.industry),job_location:key(regionLabels,row.location)};
  });
}
// Flat API values (including an explicit empty list) take precedence over older
// prototype profiles that stored the same choices grouped under each position
const list = values => [...new Set((Array.isArray(values) ? values : []).filter(value => typeof value === 'string' && value.trim()))];
export function learnerInterests(profile, field, saved = {}) {
  if (Array.isArray(profile?.[field])) return list(profile[field]);
  if (Array.isArray(saved[field])) return list(saved[field]);
  const group = field === 'want_skill' ? 'skills' : 'topics';
  const legacy = [profile?.preferences, saved.preferences].filter(Boolean);
  return list(legacy.flatMap(map => Object.values(map).flatMap(item => item?.[group] || [])));
}
export function learnerFromAccount(record) {
  if (!record) return null;
  const saved=record.learner||{}, p=record.mentee||{}, mentor=record.mentor||{};
  const directions=p.want_position?.map(id=>label(positionLabels,id))??saved.directions??[];
  const {preferences: oldPreferences, ...stored} = saved;
  const sharedAvatar=personAvatar(mentor);
  return {...stored,name:p.name??mentor.name??saved.name??'',avatar:personAvatar(p)??(sharedAvatar?.kind==='uploaded' ? sharedAvatar : saved.avatar??preset(p.rolePresetIndex)),
    mentorLinked:!!record.identity?.mentorReady,region:label(regionLabels,p.location??saved.region),years:label(yearLabels,p.years_of_experience??saved.years),industry:label(industryLabels,p.industry??saved.industry),
    about:p.about??mentor.about??saved.about??'',directions,want_skill:learnerInterests(p,'want_skill',saved),want_topic:learnerInterests(p,'want_topic',saved),skills:saved.skills||[],services:saved.services||[],
    jobs:p.work_experiences?fromRows(p.work_experiences,false):saved.jobs||[],education:p.educations?fromRows(p.educations,true):saved.education||[],
    links:Object.fromEntries(links.map(platform=>[platform,p[platform]?.url??mentor[platform]?.url??saved.links?.[platform]??'']))};
}
export function withLearnerProfile(record,profile) {
  const prior=record?.mentee||{}, other=record?.mentor||{};
  const selected=profile.avatar || preset(prior.rolePresetIndex);
  const mentorPreset=other.rolePresetIndex??(other.avatarSelection?.kind==='default'?other.avatarSelection.defaultIndex:0);
  const otherAvatar=selected.kind==='uploaded'?selected:preset(mentorPreset);
  const shared={name:profile.name,about:profile.about||'',...Object.fromEntries(links.map((platform,i)=>[platform,{...prior[platform],id:prior[platform]?.id??i,platform,url:profile.links?.[platform]||''}]))};
  const ids=profile.directions.map(name=>key(positionLabels,name));
  const {preferences: legacyPreferences, ...rest} = profile;
  const flat = {want_skill:learnerInterests(profile,'want_skill'),want_topic:learnerInterests(profile,'want_topic')};
  return {learner:{...rest,...flat},mentee:{...shared,is_mentor:false,avatarSelection:selected,rolePresetIndex:selected.kind==='default'?selected.defaultIndex:prior.rolePresetIndex??0,avatarKind:selected.kind,avatar:selected.url||'',
    location:key(regionLabels,profile.region),years_of_experience:key(yearLabels,profile.years),industry:key(industryLabels,profile.industry),
    want_position:ids,...flat,work_experiences:toRows(profile.jobs,false,prior.work_experiences),educations:toRows(profile.education,true,prior.educations)},
    mentor:{...shared,avatarSelection:otherAvatar,rolePresetIndex:mentorPreset,avatarKind:otherAvatar.kind,avatar:otherAvatar.url||''}};
}
