(()=>{
const p=new URLSearchParams(location.search), role=xtRole(), send=(type,data={})=>parent.postMessage({channel:'xt-hub',type,token:p.get('token'),...data},location.origin);
const go=(screen,scenario,more={})=>send('navigate',{role,screen,scenario,...more});
window.hubHomeGo=href=>{const u=new URL(href,location.href),x=u.searchParams,r=x.get('role')||role;
 // On the public host, an embedded page and a shared Hub link have the same origin.
 // Apply role changes to the embedded page first, even when /index.html is canonicalized to /.
 const embeddedPath=u.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'');
 if(u.origin===location.origin && (embeddedPath==='/home986'||embeddedPath==='/home986/about')){
  const about=embeddedPath.endsWith('/about');
  go(about?'about':'home',r==='guest'?'default':about?'member-'+r:r+'-cta',{role:r});
 }else if(u.hostname==='xtalent-design-hub.bonny80.chatgpt.site'&&u.pathname==='/'&&x.get('screen'))go(x.get('screen'),x.get('scenario'),{person:x.get('person')||undefined,q:x.get('q')||''});
 else if(u.hostname==='xtalent-mentor-742.bonny80.chatgpt.site'){
  if(x.get('view'))go(x.get('view')==='login'?'signin':'signup','default');
  else{const s=x.get('scene'),t={'owner-filled':['mentor-calendar','owner'],'owner-edit':['mentor-form','owner-edit'],'mentee-profile':['mentee-profile','default'],'mentee-edit':['mentee-edit','default'],'role-mentor-only':['mentor-growth','growth-l2'],'role-mentee-only':['mentee-reservations','default']}[s];if(t)go(...t);else if(s?.startsWith('support'))go('team-support',s);else return false;}
 }else if(u.hostname==='xtalent-mentee-growth.bonny80.chatgpt.site')go('mentee-growth','growth');
 else if(u.origin===location.origin&&u.pathname==='/mentors/')go('mentor-search',r==='guest'?'guest':'default',{q:x.get('q')||'',role:r});
 else if(u.origin===location.origin&&['/about',''].includes(embeddedPath)){
 const about=u.pathname.includes('/about/');go(about?'about':'home',r==='guest'?'default':about?'member-'+r:r+'-cta',{role:r});
 }else return false;return true;};
let inspect=false;document.addEventListener('click',e=>{if(inspect||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;const a=e.target.closest('a[href]');if(!a||a.getAttribute('href').startsWith('#'))return;if(window.hubHomeGo(a.href)){e.preventDefault();e.stopImmediatePropagation()}},true);
document.querySelector('.mentor-search-form')?.addEventListener('submit',e=>{e.preventDefault();go('mentor-search',role==='guest'?'guest':'default',{q:e.target.elements.q.value.trim()})});
const present=k=>{const s={quotes:'.hd-voices',cta:'#join-roles','mentor-cta':'#join-roles','mentee-cta':'#join-roles',steps:'.booking-intro',methods:'#exchange-methods',activities:'#activities'}[k];if(s)document.querySelector(s)?.scrollIntoView({block:'center',behavior:'instant'});else scrollTo(0,0)};
addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.channel!=='xt-hub')return;if(e.data.type==='mode')inspect=e.data.mode==='inspect';if(e.data.type==='scenario')present(e.data.scenario)});
requestAnimationFrame(()=>{if(p.get('screen')==='home'&&p.get('account')!=='1')present(p.get('scenario'));send('ready')});
})();
