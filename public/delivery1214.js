(()=>{
 const d=window.HUB_DATA,screen=id=>d.screens.find(s=>s.id===id);
 const register=(id,name,targets)=>{if(!d.tickets.some(t=>t.id===id))d.tickets.push({id,name});for(const k of targets){const s=screen(k);if(s&&!s.tickets.includes(id))s.tickets.push(id)}};
 register('986','首頁改版',['home']);
 register('1005','新手引導樣式',['onboarding','mentor-form']);register('1009','設計交接與完成小卡',['onboarding','mentor-form','mentor-welcome','mentee-card','mentee-profile','mentee-edit']);
 register('1010','共用按鈕與一般表單',['signin','signup','forgot','reset','onboarding','mentor-form','mentee-edit']);
 register('984','共用元件規格',['history','mentor-bookings','mentee-reservations','mentee-profile','mentor-calendar','growth-report']);
 register('1011','個人頁手機規格',['public-profile','mentor-calendar','mentee-profile']);register('996','職位與交流偏好選擇',['mentor-form','onboarding']);register('997','學員完成小卡',['mentee-card']);
 const home=screen('home');
 const archive=screen('mentor-reservations'),owner=screen('mentor-bookings');owner.tickets=[...new Set([...owner.tickets,...archive.tickets])];owner.components=[...new Set([...owner.components,...archive.components])]; for(const c of d.components){if(c.screens.includes(archive.id)&&!c.screens.includes(owner.id))c.screens.push(owner.id)}
 const routes={default:'bookings-upcoming',pending:'bookings-pending',history:'bookings-history',empty:'bookings-empty'}; const previous=window.hubScenarioDestination;window.hubScenarioDestination=(s,k)=>s==='mentor-reservations'&&routes[k]?{screen:'mentor-bookings',scenario:routes[k]}:previous(s,k);
 const src=window.hubScreenSource;window.hubScreenSource=(s,k)=>{const resolved=src(s,k);if(s.id==='home')return home;return resolved};
})();
