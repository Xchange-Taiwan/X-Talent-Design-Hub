(()=>{
 const D=window.HUB_DATA,M=window.HUB_COMPONENT_MAP,page=id=>D.screens.find(s=>s.id===id),get=id=>D.components.find(c=>c.id===id),date='2026-12-17';
 const role=page('role-switch'),chat=page('chat'),both='role-both-unread';
 role.scenarios.splice(role.scenarios.findIndex(([k])=>k==='role-mentee-unread'),0,[both,'導師、學員都有未讀聊聊']);
 D.tickets.push({id:'985',name:'不同身分的未讀聊聊提醒',date});
 const source='https://xtalent-mentor-742.bonny80.chatgpt.site/?scene='+both+'&mode=play';
 const entries={...get('mentor-header').examples,'role-switch':both};delete entries['login-feedback'];
 const rules=['聊聊按鈕只顯示目前身分的未讀對話數，超過 99 顯示 99+。通知鈴鐺不顯示這個數字。','另一個身分有未讀聊聊時，只在頭像和身分切換鈕旁顯示紅點。','切換身分或開啟清單都不會標為已讀。只有開啟對話才會清除該筆未讀，另一個身分不受影響。'];
 const reuse=['Header/mentor-session','Header/mentee-session','UserDropdown/mentor-session','UserDropdown/mentee-session'].map(v=>{let [name,k]=v.split('/');return {name:name+' · '+(k==='mentor-session'?'導師':'學員'),url:D.storybook+'?path=/story/'+encodeURIComponent('佈局元件-header-'+name.toLowerCase()+'--'+k)}});
 const id='inbox-entry',entry={id,name:'InboxButton',label:'聊聊入口與未讀對話數',kind:'業務元件',catalogDate:date,screens:Object.keys(entries),examples:entries,selector:'.fr-message-entry,.fr-chat-fab,.p3-chat-fab,.xt-inbox-link,.chat-fab,[data-mail-entry]',rules,sourceUrl:source,code:null,prototypeFile:'app/Inbox.tsx',mapping:'#985 · InboxButton · Header 與 UserDropdown 的組合用法，沒有獨立 Story',system:{...get('chat-mobile-entry').system,parts:[],origin:'pattern',label:'無獨立案例'},changes:[]};D.components.push(entry);M.newDesigns[id]={level:entry.kind,scope:rules.join(' '),reuse};
 for(const s of entry.screens){const p=page(s);if(!p.components.includes(id))p.components.push(id);if(!p.tickets.includes('985'))p.tickets.push('985')}
 const header=get('mentor-header');if(!header.system.parts.includes(id))header.system.parts.push(id);
 for(const x of [entry,header,get('identity-switch'),get('identity-trigger'),get('chat-unread')]){x.catalogDate=date;x.changes??=[];x.changes.unshift({ticket:'985',date,text:x.id==='chat-unread'?rules[2]:x.id==='identity-trigger'||x.id==='identity-switch'?rules[1]:rules[0]});
  if(x.id==='identity-trigger'||x.id==='identity-switch'){x.examples['role-switch']=both;x.sourceUrl=source;x.rules=[rules[1],rules[2]];x.mapping='導師站 v106 · app/MentorHeader.tsx ／ #985';M.newDesigns[x.id].scope=x.rules.join(' ');if(x.id==='identity-switch')M.newDesigns[x.id].reuse=reuse.slice(2)}
 }
 role.note=role.note+'。'+rules.join('');chat.note=rules[2]+chat.note;
 chat.version='聊聊站 v'+chat.version;
 chat.sourceKind='design';
 const prev=window.hubScreenSource;
 const rev=s=>typeof s==='string'?s.replace(/導師站 v10[345]/g,'導師站 v106').replace(/學員站 v3[234]/g,'學員站 v35').replace(/首頁 v2[123]/g,'首頁 v24').replace(/三站共用 · v10[345]/g,'三站共用 · v106'):s;
 window.hubScreenSource=(s,k)=>{
   const info=prev(s,k);
   const r={...info,version:rev(info.version),note:rev(info.note)};
   if(s.id==='role-switch'&&k===both)return {...r,version:'導師站 v106',source,sourceKind:'design',note:role.note,date};
   if(s.id==='chat' && info.source?.startsWith('https://xtalent-chat-654.bonny80.chatgpt.site/')){
     r.version=chat.version;
     r.date=chat.date;
     if(k==='list')return {...r,source:'https://xtalent-chat-654.bonny80.chatgpt.site/?scene=list',note:chat.note};
   }
   return r;
 };
 for(const p of D.screens){p.version=rev(p.version);p.note=rev(p.note)}for(const c of D.components){c.mapping=rev(c.mapping)}
})();
(()=>{
 const previous=window.hubEntryRule;
 window.hubEntryRule=function(module,entry){
   if(entry.component!=='inbox-entry')return previous.call(this,module,entry);
   const selector=window.HUB_DATA.components.find(x=>x.id===entry.component).selector;
   const shown=(d,s)=>[...d.querySelectorAll(s)].find(n=>n.getClientRects().length&&!n.closest('[hidden],[inert]')&&n.checkVisibility({checkVisibilityCSS:true}));
   const fallback=previous.call(this,module,{...entry,component:'mentor-header'});let opened=false;
   return {target:d=>shown(d,selector),prepare(d){
      const overlay=d.querySelector('.xm-level-dialog,.p2-support-dialog');if(overlay){if(fallback?.prepare)fallback.prepare(d);else (overlay.querySelector('.xl-intro-cta,button[aria-label="關閉"]')||[...overlay.querySelectorAll('button')].find(e=>e.textContent.trim()==='關閉'))?.click();return false}
      if(shown(d,selector))return true;
      const button=shown(d,'.identity-trigger');if(button&&!opened&&button.getAttribute('aria-expanded')!=='true'){opened=true;button.click()}
      return !!shown(d,selector);
   }}
 };
})();

window.XT985_CSS="body :is(.identity-trigger,.identity-track) .identity-dot[hidden]{display:none!important}\nbody .identity-header .fr-message-entry{position:relative;overflow:visible}\nbody .identity-header .fr-message-entry[data-mail-entry]::after{content:none!important}\nbody [data-mail-entry] .xt-inbox-count:not([hidden]){position:absolute;box-sizing:border-box;inset:-4px -4px auto auto;display:inline-flex!important;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 4px;border-radius:99px;border:2px solid white;background:#c92f0b!important;color:white!important;font:600 12px/16px system-ui;pointer-events:none;font-variant-numeric:tabular-nums}\nbody [data-mail-entry] .xt-inbox-count[hidden]{display:none!important}\nbody .identity-menu [data-mail-entry] .xt-inbox-count:not([hidden]){position:static;margin-left:auto;border:none}\nbody .identity-trigger .identity-dot,body .identity-track .identity-dot{position:absolute;top:2px;right:3px;display:block;width:8px;height:8px;background:#ee3911;box-shadow:0 0 0 2px white;z-index:3;pointer-events:none;border-radius:50%}\nbody .identity-options .identity-track{position:relative}\nbody :is(.fr-chat-fab,.p3-chat-fab,.chat-fab)[data-mail-entry]{background:#08787a!important;color:white!important}\nbody:has(.identity-trigger[data-state=open]) :is(.fr-chat-fab,.p3-chat-fab,.chat-fab)[data-mail-entry]{display:none!important}\nbody :is([data-mail-entry],.identity-track,.identity-trigger):focus-visible{outline:2px solid #155d60!important;outline-offset:2px}\n@media(forced-colors:active){body .identity-trigger .identity-dot,body .identity-track .identity-dot{border:4px solid Highlight}body [data-mail-entry] .xt-inbox-count{border:1px solid CanvasText}}\nbody .identity-header .identity-portrait>img{display:block;box-sizing:border-box;height:100%!important;width:100%!important;object-fit:cover!important;aspect-ratio:1;border-radius:50%}\n/* #985 Place the visual label inside the existing feedback slot. */\n@media(min-width:768px){\n  body .conversation-list .list-search-row .list-back.icon-button[data-tooltip]::after{top:calc(100% + 3px);bottom:auto;left:0;transform:none;box-sizing:border-box;padding:2px 7px;line-height:16px;font-size:12px;border-radius:5px;white-space:nowrap;pointer-events:none}\n  body .conversation-list .list-tools:has(>.search-hint) .list-back.icon-button[data-tooltip]::after{display:none}\n}\n";
