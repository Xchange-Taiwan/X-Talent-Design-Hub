// Preserve older shared links without booting their retired account or onboarding screens
(() => {
  const query=new URLSearchParams(location.search);
  const legacy=location.pathname.replace(/\/$/,'');
  let next;
  const oldMentorStep=/^(partial|complete|name-edit|service-open|work-(empty|filled|new)|education-(empty|filled|new)|links-empty|required-error|image-error|link-error|period-error|save-error|saving|leave)$/;
  function canonical(path,params={}){
    const url=new URL(path,location.origin);
    url.search=new URLSearchParams({...Object.fromEntries(query),...params,mode:'play'});
    return url;
  }
  if(legacy==='/pages/frontend'||legacy==='/pages/frontend.html'){
    const [route,filter]=String(query.get('route')||'').split('?');
    const flow={'/auth/signup':'signup','/auth/email-verify':'verify','/auth/email-verified':'verified'}[route];
    if(flow && !(flow==='verified' && query.get('scenario')==='failure'))next=canonical('/identity/onboarding/',{view:flow,track:'dual'});
    if(route==='/auth/onboarding') {
      const step=(query.get('scenario')||'').match(/^step-?(\d)$/)?.[1]||'1';
      next=canonical('/mentee/onboarding/',{view:'steps',role:'mentee',entry:'register',step:Math.min(Number(step),4)});
    }
    if(route==='/profile/card')next=canonical('/mentee/onboarding/',{view:'complete',role:'mentee',preview:'1'});
    if((route==='/profile/100'&&filter==='role=mentee')||route==='/profile/100/edit')next=canonical('/identity/profile/1'+(route.endsWith('/edit')?'/edit/':'/'),{account:'1'});
  }else if(legacy.startsWith('/mentor/profile/')){
    const match=legacy.match(/^\/mentor\/profile\/(1|100)(\/edit)?$/);
    if(match){
      const scene=query.get('scene');
      if(scene&&oldMentorStep.test(scene))next=canonical('/',{view:'screens',screen:'mentor-form',scenario:scene});
      else next=scene?canonical('/identity/',{scene}):canonical('/identity/profile/1'+(match[2]?'/edit/':'/'),{account:'1'});
    }
  }else if(legacy==='/mentor'){
    const scene=query.get('scene')||'';
        // Hub: standalone legacy mentor scenes lack the old screen+scenario handshake and remain hidden.
    if(!window.frameElement && scene==='plan-schedule-empty')next=canonical('/',{view:'screens',screen:'mentor-plans',scenario:scene});
    else if(!window.frameElement && /^(owner-(filled|empty|reviews|reviews-expanded)|growth-(l[1-5]|intro|empty|loading|error|updating|refund|boundary|promoted)|bookings-(upcoming|pending|history|empty|auto-cancelled)|plans-(filled|empty|migrated|availability)|plan-(schedule|new|paid|paid-no-bank|edit|custom)|income(?:-(above-ceiling|below-threshold|empty|transactions(?:-empty)?|payouts(?:-empty)?|settings(?:-missing|-reviewing|-rejected)?))?)$/.test(scene))next=canonical('/identity/',{scene:scene==='plan-schedule'?'plans-availability':scene});
    else if(scene==='fresh')next=canonical('/identity/onboarding/',{view:'signup'});
    else if(oldMentorStep.test(scene))next=canonical('/',{view:'screens',screen:'mentor-form',scenario:scene});
    else if(scene.startsWith('role-')||['welcome','card-back','mentee-profile','mentee-profile-empty','mentee-edit','mentee-avatar','owner-edit'].includes(scene))next=canonical('/identity/',{scene});
  }
  // booking49: only standalone, recognized old booking URLs; never nest the workbench.
  if(window===window.top){
    const route=(query.get('route')||'').split('?');
    const tab=new URLSearchParams(route[1]).get('tab')||query.get('tab')||query.get('scenario');
    const scene=query.get('scene')||'';
    const dest=(screen,scenario,memberRole)=>canonical('/',{view:'screens',screen,scenario,memberRole,ticket:'all'});
    if(/^\/pages\/frontend(?:\.html)?$/.test(legacy)&&/^\/reservation\/(mentee|mentor)$/.test(route[0])){
      const action=['pending','history','empty'].includes(tab)?tab:'default';
      next=route[0].endsWith('/mentee')?dest('mentee-reservations',action,'mentee'):dest('mentor-bookings','bookings-'+(action==='default'?'upcoming':action),'mentor');
    }else if(legacy==='/mentor'){
      if(/^bookings-(upcoming|pending|history|empty|auto-cancelled)$/.test(scene))next=dest('mentor-bookings',scene,'mentor');
      if(/^(mentee-(history|empty|auto-cancelled)|tip-(feedback|feedback-paid|checkout|failed|success))$/.test(scene))next=dest('feedback-tip',scene,'mentee');
    }
  }
  if(window===window.top && (legacy==='/mentor'||legacy==='/mentor/public')){
    const scene=query.get('scene')||'';
    if(!next&&/^(?:public(?:-plans|-mentor|-no-plans|-unavailable|-reviews|-no-reviews)?|booking-(?:paid|free|no-questions|success|waiting)|checkout(?:-failed|-closed|-expired|-refunded)?|payment-(?:return|processing)|mentor-search(?:-filters|-empty)?|auth-guest|support(?:-guest|-checkout|-failed|-cancelled|-timeout|-success)?)$/.test(scene)){
      const screen=/^public|^booking-(paid|free|no-questions)$/.test(scene)?'public-profile':/^support/.test(scene)?'team-support':/^mentor-search|^auth-guest/.test(scene)?'mentor-search':'booking-payment';
      const scenario=({'public-plans':'default','public-reviews':'reviews','public-no-reviews':'no-reviews','auth-guest':'guest','mentor-search':'default'})[scene]||scene;
      next=canonical('/',{view:'screens',screen,scenario,ticket:'all'});
    }
  }
  if(next)location.replace(next);
})();
