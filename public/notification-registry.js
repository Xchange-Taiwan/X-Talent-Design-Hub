// #985 is the notification bell. Chat remains an independent indicator on #890.
(()=>{
 const data=window.HUB_DATA,component=id=>data.components.find(c=>c.id===id),role=data.screens.find(s=>s.id==='role-switch');
 const ticket=data.tickets.find(t=>t.id==='985'),date='2026-12-28';
 const fixtures=[['role-alerts-mentor','站內通知 · 導師 3 則未讀'],['role-alerts-mentee','站內通知 · 學員 2 則未讀']];
 const rules=['鈴鐺只顯示目前身分的通知和未讀數，沒有未讀時隱藏數字','開啟清單不會標為已讀，點選一則通知後可查看對應的預約','「全部標為已讀」只影響目前身分，不會清除另一個身分的通知或聊聊未讀','要看另一個身分的通知，先點頭像切換身分，再開啟鈴鐺'];
 const note='導師有 3 則未讀通知，學員有 2 則，將導師通知全部標為已讀後，從頭像切換為學員，鈴鐺仍顯示 2，切回導師後不顯示數字';
 const source=k=>window.HUB_IDENTITY_RELEASE.source+'?scene='+k+'&mode=play';
 Object.assign(ticket,{name:'站內通知依目前身分顯示',date});
 const labels={'role-notice-mentor':'外部通知連結 · 導師待回覆的預約','role-notice-mentee':'外部通知連結 · 學員即將到來的預約'};
 for(const x of role.scenarios)if(labels[x[0]])x[1]=labels[x[0]];
 role.scenarios.splice(role.scenarios.findIndex(x=>x[0]==='role-notice-mentor'),0,...fixtures);
 role.date=date;role.note=note+'\n'+role.note;
 const bell=component('notification-bell'),inbox=component('inbox-entry');
 const screens=['role-switch',...inbox.screens.filter(k=>k!=='role-switch')];
 Object.assign(bell,{date,catalogDate:date,label:'站內通知與未讀數',screens,examples:{...inbox.examples,'role-switch':fixtures[0][0]},rules,sourceUrl:source(fixtures[0][0]),prototypeFile:'app/NotificationCenter.js',selector:'button.xt-bell,.xt-bell-panel',mapping:'#985 · NotificationBell，沿用 #890 頭像選單切換身分',changes:[{date,ticket:'985',text:note},...bell.changes]});
 for(const page of data.screens)if(screens.includes(page.id)&&!page.components.includes(bell.id))page.components.push(bell.id);
 inbox.mapping='InboxButton · 聊聊未讀數獨立計算，不併入通知鈴鐺';
 const confirm=component('identity-confirmation');confirm.label='外部連結的身分切換確認';confirm.rules=['從外部連結開啟另一身分的預約時，先詢問是否切換身分，取消後留在原頁','站內鈴鐺只列出目前身分的通知，不會要求切換身分'];confirm.selector='[role=dialog]:not(.xt-bell-panel):has(h2),[role=alertdialog]';
 const header=component('mentor-header');header.changes.unshift({ticket:'985',date,text:rules[0]});
 const previous=window.hubScreenSource;
 window.hubScreenSource=(s,k)=>s.id==='role-switch'&&k?.startsWith('role-alerts-')?{...previous(s,k),version:'站內通知 · #985',source:source(k),sourceKind:'design',note,date}:previous(s,k);
 // The chat demo and #985 preview the same notification panel.
 window.hubNotificationEntry = () => ({
   target: '.xt-bell-panel',
   prepare(doc) {
     if (!doc.querySelector('.xt-bell') || !doc.xtBell) return false;
     if (!doc.querySelector('.xt-bell-panel')) doc.xtBell.open();
     return !!doc.querySelector('.xt-bell-panel');
   }
 });
 const show=window.hubEntryRule;
 window.hubEntryRule=(module,entry)=>{
   if(entry.component==='notification-bell'||(entry.screen==='role-switch'&&entry.scenario.startsWith('role-alerts-')&&!entry.component)){
      return window.hubNotificationEntry();
   }
   return show(module,entry);
 };
})();
