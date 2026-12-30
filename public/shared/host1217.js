// Bridge the released header and footer into Hub-only review fixtures.
(()=>{
 const entry=new URLSearchParams(location.search),token=entry.get('token');
 function navigate(screen,scenario,role,extra={}){const detail={screen,scenario,role,...extra};if(parent!==window)return parent.postMessage({channel:'xt-hub',type:'navigate',token,...detail},location.origin);const q=new URLSearchParams({screen,view:'screens',mode:'play'});if(scenario)q.set('scenario',scenario);if(role&&role!=='guest')q.set('memberRole',role);location.assign('/?'+q)}
 const homeLink=(role,about=false)=>'/?'+new URLSearchParams({screen:about?'about':'home',scenario:role==='guest'?'default':about?'member-'+role:role+'-cta',mode:'play',...(role==='guest'?{}:{memberRole:role})});
 function mount(el,options,source){
  let o=options,disposed=false,widget,sentOpen=false;
  const role=()=>o.guest?'guest':o.role||'mentee',go=(s,k,r=role(),x={})=>navigate(s,k,r,x);
  const login=()=>{if(source==='guest'&&!el.dispatchEvent(new CustomEvent('guest-navigate',{detail:{screen:'signin',scenario:'default',role:'guest'},bubbles:true,cancelable:true})))return;go('signin','default','guest')};
  const props=()=>{let r=role(),mentor=r==='mentor';const act=(a,f)=>o.onAction?o.onAction(a):f();return {footer:o.footer,role:r,avatar:o.avatar,unread:o.unread,
   homeHref:homeLink(r),aboutHref:homeLink(r,true),onNavigate:u=>{const s=new URL(u,location.href).searchParams.get('screen');act(s,()=>go(s,'default'))},
   onProfile:()=>act('profile',()=>mentor?go('mentor-calendar','owner'):go('mentee-profile','default')),
   onComplete:()=>mentor?go('mentor-form','owner-edit'):go('mentee-edit','default'),
   onWorkspace:()=>act('workspace',()=>mentor?go('mentor-growth','growth-l2'):go('mentee-reservations','default')),
   onFavorites:()=>act('favorites',()=>go('favorites','default')),onGrowth:()=>act('growth',()=>go('mentee-growth','growth')),
   onSearch:()=>act('search',()=>go('mentor-search',r==='guest'?'guest':'default')),onLogin:login,onSignup:()=>go('signup','default','guest'),
   onLogout:()=>act('logout',()=>go('home','default','guest')),onSwitch:next=>o.onSwitch?o.onSwitch(next):go('mentor-search','default',next),
   onNotice:()=>act('notice',()=>o.onNotice?o.onNotice():go('chat','notifications')),onSupport:()=>go('team-support',r==='guest'?'support-guest':'support')
  }};
  const chat=e=>{if(e.defaultPrevented||!e.target.closest('a[href*="xtalent-chat-654.bonny80.chatgpt.site"]'))return;if(o.onAction){e.preventDefault();e.stopPropagation();o.onAction('chat')}};
  el.addEventListener('click',chat,true);
  function setup(){if(disposed||!el.isConnected||o.footer)return;const h=el.querySelector('header.identity-header');if(!h)return;
   if(source==='special')h.dataset.hubComponent='favorites-header';
   const msg=h.querySelector('.fr-message-entry');if(msg){const count=Number(o.chatCount)||0;if(count){msg.dataset.count=count>99?'99+':String(count);if(!msg.hasAttribute('data-mail-entry'))msg.setAttribute('aria-label','站內聊聊，'+count+' 則未讀訊息')}else{delete msg.dataset.count;if(!msg.hasAttribute('data-mail-entry'))msg.setAttribute('aria-label','站內聊聊')}if(o.chatActive)msg.setAttribute('aria-current','page');else msg.removeAttribute('aria-current')}
   const notice=h.querySelector('[aria-label="通知"]');if(notice&&o.noticeOpen!=null)notice.setAttribute('aria-expanded',String(!!o.noticeOpen));
   if(o.open&&!sentOpen&&h.querySelector('.identity-trigger')){sentOpen=true;const btn=h.querySelector('.identity-trigger');if(btn.getAttribute('aria-expanded')!=='true')btn.click()}
  }
  const observer=new MutationObserver(setup);observer.observe(el,{childList:true,subtree:true});widget=window.XTChrome.mount(el,props());if(!o.footer)requestAnimationFrame(setup);
  return {update(p){o={...o,...p};widget.update(props());requestAnimationFrame(setup)},open(){o.open=true;sentOpen=false;setup()},destroy(){disposed=true;observer.disconnect();el.removeEventListener('click',chat,true);widget.destroy()}};
 }
 window.releasedChrome=mount;
 window.HubAccountHeader={mount(el,o){el.classList.add('hub-account-host');return mount(el,o,'account')}};
 if(!customElements.get('xt-guest-header'))customElements.define('xt-guest-header',class extends HTMLElement{connectedCallback(){this.dataset.hubHeader='guest';this.widget=mount(this,{guest:true},'guest')}disconnectedCallback(){this.widget?.destroy()}});
})();
