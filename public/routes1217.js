(()=>{const frame=window.frameElement,initial=frame?new URL(frame.src).searchParams:new URLSearchParams(location.search);window.XTalentProductRoutes={mentee:'/mentee/',mentor:'/identity/'};
function handle(target){if(!frame||target==null)return false;const u=new URL(target,location.href),p=u.searchParams,scene=p.get('scene'),host=u.hostname,role=p.get('role')||document.querySelector('.identity-header[data-role]:has(.identity-trigger)')?.dataset.role||initial.get('memberRole')||'guest';const go=(screen,scenario,extra={})=>{parent.postMessage({channel:'xt-hub',type:'navigate',screen,scenario,role,token:initial.get('token'),...extra},location.origin);return true};
if(host==='xtalent-explore-proposal.bonny80.chatgpt.site'&&/^\/mentors\/?$/.test(u.pathname))return go('mentor-search',role==='guest'?'guest':'default',{q:p.get('q')||'',skills:p.getAll('skills'),topics:p.getAll('topics'),industry:p.get('industry')||''});
if(host==='xtalent-explore-proposal.bonny80.chatgpt.site'||scene==='landing'&&[location.hostname,'xtalent-mentee-growth.bonny80.chatgpt.site'].includes(host))return go(u.pathname.includes('about')?'about':'home','default');
if(host==='xtalent-design-hub.bonny80.chatgpt.site'&&p.get('screen'))return go(p.get('screen'),p.get('scenario'),{person:p.get('person')});
if(![location.hostname,'xtalent-mentor-742.bonny80.chatgpt.site','xtalent-mentee-growth.bonny80.chatgpt.site'].includes(host))return false;
if(scene==='mentee-profile'||scene==='mentee-profile-empty')return go('mentee-profile',scene==='mentee-profile-empty'?'empty':'default',{role:'mentee'});
if(scene==='mentee-edit'||scene==='mentee-avatar')return go('mentee-edit',scene==='mentee-avatar'?'avatar':'default',{role:'mentee'});
if(scene==='role-mentee-only')return go('mentee-reservations','default',{role:'mentee'});
if(scene==='role-mentor-only')return go('mentor-growth','growth-l2',{role:'mentor'});
if(scene==='owner-filled'||scene==='owner-edit')return go(scene==='owner-edit'?'mentor-form':'mentor-calendar',scene==='owner-edit'?'owner-edit':'owner',{role:'mentor'});
if(role==='mentor'&&/\/profile\/1(\/edit)?\/?$/.test(u.pathname)){const edit=u.pathname.includes('/edit');return go(edit?'mentor-form':'mentor-calendar',edit?'owner-edit':'owner')}
if(u.pathname.endsWith('/profile/1/edit/')||u.pathname.endsWith('/profile/1/edit'))return go('mentee-edit','default',{role:'mentee'});
if(u.pathname.endsWith('/profile/1/')||u.pathname.endsWith('/profile/1'))return go('mentee-profile','default',{role:'mentee'});
if(p.get('destination')==='search')return go('mentor-search',role==='guest'&&p.get('account')!=='1'?'guest':'default',{role:role==='guest'?'mentee':role,q:p.get('q')||''});
if(scene==='mentor-search'||scene==='auth-guest')return go('mentor-search',scene==='auth-guest'?'guest':'default',{q:p.get('q')||''});
if(scene==='growth'&&(u.pathname.startsWith('/mentee')||host.includes('mentee-growth')))return go('mentee-growth','growth');if(scene?.startsWith('support'))return go('team-support',scene);
if(p.get('destination')==='workspace')return go(role==='mentor'?'mentor-growth':'mentee-reservations',role==='mentor'?'growth-l2':'default');
return false;}
window.hubHandleRoute=handle;window.hubProduct={assign:t=>{if(!handle(t))location.assign(t)},replace:t=>{if(!handle(t))location.replace(t)}};
})();
