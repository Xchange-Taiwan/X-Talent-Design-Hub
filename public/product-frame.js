// Keep the workbench in step with the real product without replacing its document or its draft
(() => {
  window.XTalentProductRoutes={mentee:'/mentee/',mentor:'/identity/'};
  const frame=window.frameElement;
  if(!frame || frame.ownerDocument.defaultView!==window.parent)return;
  const entry=new URL(frame.src).searchParams;
  const token=entry.get('token');
  if(!token)return;
  const send=(type,details={})=>parent.postMessage({channel:'xt-hub',type,token,...details},location.origin);
  const role=location.pathname.startsWith('/mentee/')?'mentee':'mentor';
  let ready=false,last='',lastUrl='';
  // Hub: reflect the actual v103 mentor page; its React state can change without a URL change.
  let mentorAction=false,mentorOrigin='';
  function trackMentor(e){
    if(role!=='mentor')return;
    if(e.type==='keydown'&&!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const target=e.target.closest?.('button,a,[role="tab"],[role="menuitem"]');
    if(!target||target.closest('.identity-trigger,.xm-level-dialog'))return;
    const page=document.querySelector('.xt-product')?.dataset.page;
    if(page==='welcome'||page==='profile'||page==='growth')mentorOrigin=page;
    mentorAction=true;
  }
  document.addEventListener('click',trackMentor,true);
  document.addEventListener('keydown',trackMentor,true);
  function currentMentorView(scene){
    if(role!=='mentor'||!mentorAction)return;
    const app=document.querySelector('.xt-product[data-page]');
    if(!app||!app.querySelector('.identity-header[data-role="mentor"]'))return;
    const page=app.dataset.page,find=s=>app.querySelector(s),origin=entry.get('screen'),example=entry.get('scenario');
    const selected=(sel,names)=>names[Array.from(app.querySelectorAll(sel)).findIndex(el=>el.getAttribute('aria-selected')==='true')];
    if(page==='profile'&&find('.mp-owner-actions, .mp-manage-plans, .mp-backend-action')){
      const empty=!!find('.mp-plans-empty,.xc-owner-plan-rail .xc-empty')||mentorOrigin==='welcome'&&origin==='mentor-welcome';
      const reviews=find('#profile-panel-reviews:not([hidden])');
      return ['mentor-calendar',empty?'owner-empty':reviews?(example==='owner-reviews-expanded'?'owner-reviews-expanded':'owner-reviews'):'owner'];
    }
    if(page==='bookings'){
      const tab=selected('.booking-tabs [role="tab"]',['upcoming','pending','history']);
      if(!tab)return;
      const special={'bookings-empty':'upcoming','bookings-auto-cancelled':'history'};
      return ['mentor-bookings',special[example]===tab?example:'bookings-'+tab];
    }
    if(page==='income'){
      const tab=selected('main.xc-income [role="tab"]',['income','income-transactions','income-payouts','income-settings']);
      if(!tab)return;
      const base=example?.match(/^income-(transactions|payouts|settings)/)?.[0]||'income';
      return ['mentor-income',origin==='mentor-income'&&tab===base?example:tab];
    }
    if(page==='plans'){
      const editor=find('.xm-plan-editor-title');
      if(editor){
        const id=['plan-new','plan-paid','plan-paid-no-bank','plan-edit'].includes(example)?example:/編輯/.test(editor.textContent)?'plan-edit':'plan-new';
        return ['mentor-plans',id];
      }
      if(find('.xm-availability-toggle[aria-expanded="true"]'))return ['mentor-plans',example==='plan-schedule-empty'?'plan-schedule-empty':'plan-schedule'];
      return ['mentor-plans',find('.xm-plans .fr-empty')?'plans-empty':example==='plans-migrated'?'plans-migrated':'plans-filled'];
    }
    if(page==='growth'){
      if(origin==='role-switch'&&scene===entry.get('scene')&&example==='role-mentor-only'&&!last)return;
      return ['mentor-growth',origin==='mentor-growth'?example:find('.xl-empty-hours')?'growth-empty':'growth-l2'];
    }
  }
  // booking49: the standalone learner history scene hosts all three tabs.
  let initReservation=true;
  function bookingState(product,scene,start,example){
    const learner=product.dataset.page==='mentee-bookings';
    if(!learner&&product.dataset.page!=='bookings')return;
    const tabs=Array.from(product.querySelectorAll('.booking-tabs [role=tab]'));
    if(tabs.length!==3)return;
    const selected=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true');
    if(selected<0)return;
    if(initReservation){
      initReservation=false;
      if(learner&&scene==='mentee-history'&&start==='mentee-reservations'){
        const idx=['default','pending','history'].indexOf(example);
        if(idx>=0&&idx!==selected){
          requestAnimationFrame(()=>{ if(tabs[idx].isConnected)tabs[idx].click(); });
          return [start,example];
        }
      }
    }
    if(!learner){
      if(/^bookings-(upcoming|pending|history)$/.test(scene))return ['mentor-bookings',['bookings-upcoming','bookings-pending','bookings-history'][selected]];
      return;
    }
    if(scene!=='mentee-history' && !(scene==='role-mentee-only'&&start!=='role-switch') && start!=='booking-payment' && !(mentorAction&&start==='role-switch'))return;
    if(selected===2&&start==='history'&&['default','edit-feedback','unlisted-feedback'].includes(example))return [start,example];
    if(selected===2&&start==='feedback-tip'&&example==='mentee-history')return [start,example];
    return ['mentee-reservations',['default','pending','history'][selected]];
  }
  function visibleState(){
    const query=new URLSearchParams(location.search);
    const scene=query.get('scene');
    const authView=document.body?.dataset.authView||query.get('view');
    const preview=entry.get('scenario');
    if(document.querySelector('#wizardForm #stepTitle')){
      const bar=document.querySelector('[role="progressbar"][aria-valuenow]');
      const active=bar?.getAttribute('aria-valuenow')||query.get('step')||'1';
      return [role==='mentor'?'mentor-form':'onboarding','step-'+active];
    }
    const card=document.querySelector('.xt-member-card__rotator');
    if(card && role==='mentee' && entry.get('example') && card.dataset.back!=='true')return ['mentee-card',entry.get('example')];
    if(card) return [role==='mentor'?'mentor-welcome':'mentee-card',card.dataset.back==='true'?'card-back':role==='mentor'?'welcome':'default'];
    if(location.pathname.includes('/onboarding/')){
      if(authView==='choose'&&document.querySelector('input[name=role]'))return ['signup','choose'];
      if(['verify','verified','signup','login','forgot','forgot-sent','reset','reset-done'].includes(authView)&&document.querySelector('#main h1')){
        return [({verify:'verify',verified:'verified',signup:'signup',login:'signin'})[authView]||authView,'default'];
      }
      return null;
    }
    const mentorState=currentMentorView(scene);
    if(mentorState)return mentorState;
    // Explicit catalog examples keep their own fixture labels when first rendered
    if(role==='mentor'&&entry.get('screen')==='role-switch'&&scene?.startsWith('role-')&&!(mentorAction&&document.querySelector('.xt-product[data-page="mentee-bookings"]')))return null;
    if(role==='mentee'){
      const target=({profile:'mentee-profile','profile-edit':'mentee-edit','profile-empty':'mentee-profile'})[scene];
      if(target&&document.querySelector('#xtmentee main h1, .p3-product h1, .p3-main h1'))return [target,scene==='profile-empty'?'empty':'default'];
    }
    const product=document.querySelector('.xt-product[data-page]');
    if(product && scene){
      const start=entry.get('screen'),example=entry.get('scenario');
      if(product.dataset.page==='public-booking'&&start==='booking-payment'&&scene==='public-plans')return ['public-profile','default'];
      if(product.dataset.page==='growth'&&scene==='role-mentor-only'&&start!=='role-switch')return ['mentor-growth','growth-l2'];
      const booking=bookingState(product,scene,start,example);
      if(booking)return booking;
      if(scene===entry.get('scene') && start && example)return [start,example];
      if(scene==='auth-guest')return ['mentor-search','guest'];
      if(scene.startsWith('mentor-search'))return ['mentor-search',scene];
      const registry=parent.MENTOR_SCREENS||{};
      for(const id of ['mentor-calendar','mentor-form','mentor-welcome','mentee-profile','mentee-edit','mentor-plans','mentor-growth','mentor-bookings','mentor-income','team-support','feedback-tip','booking-payment','public-profile']){
        const found=Object.entries(registry[id]?.scenes||{}).find(([,v])=>v===scene);
        if(found)return [id,found[0]];
      }
    }
    const main=document.querySelector('main[data-hub-screen]');
    if(!main)return null;
    let screen=main.dataset.hubScreen;
    if(screen==='public-profile'&&main.dataset.ticket==='#830')screen='mentor-calendar';
    if(screen===entry.get('screen'))return [screen,preview||'default'];
    const defaultScenario=({'mentor-calendar':'owner','mentor-form':'owner-edit','public-profile':'default','mentee-profile':'default','mentee-edit':'default'})[screen];
    return defaultScenario ? [screen,defaultScenario] : null;
  }
  function update(){
    const state=visibleState();
    if(state && state.join('/')!==last){
      last=state.join('/');
      send('role-product-view',{screen:state[0],scenario:state[1],person:state[0]==='public-profile'?(new URL(location.href).searchParams.get('person')||document.querySelector('.xt-product')?.dataset.person):undefined});
    }
    if(lastUrl!==location.href){
      lastUrl=location.href;
      send('role-product-location');
    }
    const rendered=state||document.querySelector('.xt-product header,.identity-header, #main h1, .p3-product h1');
    if(!ready&&rendered){ready=true;send('ready');}
  }
  let scheduled=false;
  const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;update();});}});
  observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-page','aria-selected','aria-expanded','hidden','data-role','data-back','aria-valuenow','data-auth-view','data-hub-screen']});
  window.addEventListener('DOMContentLoaded',update,{once:true});
  window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
})();
