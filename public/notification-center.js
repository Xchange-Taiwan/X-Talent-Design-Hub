// Shared prototype adapter for the product header, standalone XTChrome and Hub frames.
// Only the active role is rendered. Read state is not derived from the chat inbox.
(function define(root) {
  if (!root || root.XTNotifications) return;
  const items = {
    mentor: [
      ['request','收到新的預約申請','「作品集與職涯方向」有一筆預約等你回覆','5 分鐘前','pending'],
      ['meeting','即將與學員會談','請確認「UX 模擬面試」的會談時間與連結','30 分鐘前','upcoming'],
      ['feedback','收到學員回饋','學員已留下會談回饋，前往歷史紀錄查看','昨天','history']
    ],
    mentee: [
      ['confirmed','預約已成立','到「我的預約」查看 UX 模擬面試的時間','10 分鐘前','upcoming'],
      ['review','分享這次的會談心得','告訴導師哪些建議對你有幫助','昨天','history']
    ]
  };
  const css=`
  .identity-header .fr-header-actions button.xt-bell,button.xt-bell[data-bell-role]{position:relative;overflow:visible;isolation:isolate}
  .identity-header .fr-header-actions button.xt-bell[aria-expanded=true],button.xt-bell[data-bell-role][aria-expanded=true]{background:#1e2026!important;border-color:#1e2026!important;color:white!important}
  button.xt-bell[aria-expanded=true] svg{fill:currentColor!important;color:white!important}
  button.xt-bell .xt-bell-count{position:absolute;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;inset:auto -2px -2px auto;z-index:2;border:1px solid white;border-radius:999px;background:#ee3911;color:white;padding:0 4px;height:16px;min-width:16px;font:700 11px/1 'Noto Sans TC',sans-serif;pointer-events:none}
  .xt-bell-panel,.xt-bell-panel *{box-sizing:border-box}
  .xt-bell-panel{position:fixed;inset:auto;margin:0;padding:0;z-index:2147483000;max-width:360px;display:flex;flex-direction:column;overflow:hidden;color:#1e2026;background:white;border:1px solid #e6e8ea;border-radius:16px;box-shadow:0 18px 36px -10px #151f3930,0 5px 12px -4px #151f3917;font:400 14px/1.5 'Noto Sans TC',system-ui,sans-serif;text-align:left;letter-spacing:normal;color-scheme:light}
  .xt-bell-panel:focus{outline:none}
  .xt-bell-panel .xt-bell-heading{font:700 18px/1.5 'Noto Sans TC',sans-serif;padding:17px 20px 10px;margin:0;flex:none;display:block;color:#1e2026}
  .xt-bell-panel .xt-bell-items{overflow-y:auto;min-height:0;scrollbar-width:thin;overscroll-behavior:contain;scrollbar-color:#d7dbdf transparent}
  .xt-bell-panel button{appearance:none;cursor:pointer;border:0;background:none;border-radius:0;margin:0;text-align:left;letter-spacing:normal;min-height:0;box-shadow:none;text-transform:none;white-space:normal;color:#1e2026;font:inherit;height:auto}
  .xt-bell-panel button.xt-bell-row{display:grid;grid-template-columns:16px minmax(0,1fr);align-items:start;gap:10px;width:100%;padding:12px 20px}
  .xt-bell-panel .xt-bell-row+.xt-bell-row{border-top:1px solid #e6e8ea}
  .xt-bell-row>i{width:8px;height:8px;border-radius:50%;margin:7px 4px 0}
  .xt-bell-row[data-unread=true]>i{background:#2ccbcb}
  .xt-bell-row span,.xt-bell-row strong,.xt-bell-row small{display:block;overflow-wrap:anywhere;text-align:left}
  .xt-bell-panel .xt-bell-row strong{font-size:14px;line-height:1.5;font-weight:700;color:#1e2026}
  .xt-bell-panel .xt-bell-row[data-unread=false] strong{font-weight:400;color:#474d57}
  .xt-bell-row .xt-bell-copy{font-size:13px;line-height:1.5;color:#474d57;margin-top:4px}
  .xt-bell-row small{font-size:12px;line-height:1.45;color:#697380;margin-top:5px}
  .xt-bell-panel .xt-bell-foot{border-top:1px solid #e6e8ea;padding:5px 20px 8px;flex:none;background:#fff}
  .xt-bell-panel button.xt-bell-all{padding:8px 0;font-weight:600;font-size:14px;color:#087b7b;line-height:1.6;min-height:42px;display:block;width:auto}
  .xt-bell-panel .xt-bell-all:disabled{color:#76808f;cursor:default;opacity:1}
  .xt-bell-panel .xt-bell-empty{padding:22px 20px 34px;color:#474d57;text-align:center}
  .xt-bell-panel button:focus-visible,.xt-bell:focus-visible{outline:2px solid #168080;outline-offset:-3px}
  @media(hover:hover){.xt-bell-panel .xt-bell-row:hover{background:#f5f7f8}.xt-bell-panel .xt-bell-all:hover:not(:disabled){text-decoration:underline}}
  @media print{.xt-bell-panel{display:none}}
  `;
  function attach(doc, options={}) {
    const win=doc.defaultView;
    if(!win||!doc.head||doc.URL==='about:blank')return;
    if(doc.xtBell){if(Object.keys(options).length)doc.xtBell.configure(options);return doc.xtBell}
    const node=(tag,cls,text)=>{const el=doc.createElement(tag);el.className=cls;if(text!==undefined)el.textContent=text;return el};
    doc.head.append(node('style','xt-bell-style',css));
    const selector='.identity-header button[aria-label="通知"],.identity-header button[aria-label="開啟通知選單"],button[data-xt-bell]';
    let bell,role,scope,panel,cacheKey,read=new Set(),records=[],backing={},account='',empty=false,tip=null;
    const storage=(key,value)=>{
      if(value===undefined){try{return win.sessionStorage.getItem(key)??backing[key]}catch{return backing[key]}}
      backing[key]=value;try{win.sessionStorage.setItem(key,value)}catch{}
    };
    const scopeName=()=>options.scope?.()||account||'demo';
    const roleOf=b=>b?.closest('header')?.querySelector('.identity-trigger[data-role]')?.dataset.role || b?.closest('header')?.dataset.role;
    function close(restore=false){
      if(!panel)return;
      panel.remove();panel=null;
      bell?.setAttribute('aria-expanded','false');bell?.removeAttribute('aria-controls');
      if(restore&&bell?.isConnected)bell.focus({preventScroll:true});
    }
    function position(){
      if(!panel)return;
      const r=bell.getBoundingClientRect(),h=bell.closest('header').getBoundingClientRect(),iw=doc.documentElement.clientWidth;
      const left=Math.max(0,h.left)+16,right=Math.min(iw,h.right)-16;
      const w=Math.min(360,Math.max(0,right-left));
      const top=r.bottom+8,bottom=Math.min(win.innerHeight,win.visualViewport?.height||Infinity, bell.closest('.xt-device-surface,.p3-surface')?.getBoundingClientRect().bottom||Infinity);
      Object.assign(panel.style,{top:top+'px',left:Math.round(Math.min(Math.max(left,r.right-w),right-w))+'px',width:w+'px',maxHeight:Math.max(120,bottom-top-12)+'px'});
    }
    function paint(){
      const count=records.filter(row=>!read.has(row[0])).length;
      let badge=bell.querySelector('.xt-bell-count');
      if(count){
        if(!badge){badge=node('span','xt-bell-count');bell.append(badge)}
        if(badge.textContent!==String(count))badge.textContent=String(count);
        badge.setAttribute('aria-label','有 '+count+' 則未讀通知');
      }else badge?.remove();
      const label='通知'+(count?'，'+count+' 則未讀':'');
      if(bell.title!==label)bell.title=label;
      options.onCount?.(role,count);
      if(!panel)return;
      for(const row of panel.querySelectorAll('.xt-bell-row')){
        const unread=!read.has(row.dataset.id);row.dataset.unread=String(unread);
        row.setAttribute('aria-label',(unread?'未讀，':'已讀，')+row.querySelector('strong').textContent);
      }
      const all=panel.querySelector('.xt-bell-all');
      if(all){if(!count&&all===doc.activeElement)panel.focus({preventScroll:true});all.disabled=!count;}
      panel.setAttribute('aria-label',count?'通知，'+count+' 則未讀':'通知，沒有未讀通知');
    }
    function refresh(force=false){
      const b=doc.querySelector(selector),r=roleOf(b),s=scopeName();
      if(!b||!items[r]){close();bell=null;return}
      if(!force&&b===bell&&role===r&&scope===s&&b.dataset.bellRole===r)return;
      close();bell=b;role=r;scope=s;
      cacheKey='xt-bell-v1:'+s+':'+r;
      try{read=new Set(JSON.parse(storage(cacheKey)||'[]'))}catch{read=new Set()}
      records=empty?[]:items[r];if(tip&&r==='mentor')records=[tip,...records];
      b.classList.add('xt-bell');b.dataset.bellRole=r;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');
      paint();
    }
    function mark(ids){
      if(!panel||role!==roleOf(bell)||scope!==scopeName()){refresh(true);return false}
      ids.forEach(id=>read.add(id));storage(cacheKey,JSON.stringify([...read]));paint();return true;
    }
    function open(){
      refresh(true);if(!bell)return;
      const h=bell.closest('header');h.querySelector('.identity-trigger[aria-expanded=true]')?.click();
      panel=node('section','xt-bell-panel');panel.id='xt-notification-list';panel.setAttribute('role','dialog');panel.tabIndex=-1;
      const list=node('div','xt-bell-items');panel.append(node('h2','xt-bell-heading','通知'),list);
      bell.setAttribute('aria-expanded','true');bell.setAttribute('aria-controls',panel.id);
      for(const [id,title,body,time,tab] of records){
        const row=node('button','xt-bell-row'),content=node('span','xt-bell-content');row.type='button';row.dataset.id=id;
        content.append(node('strong','',title),node('span','xt-bell-copy',body),node('small','',time));row.append(node('i',''),content);
        row.onclick=()=>{if(!mark([id]))return;const detail={role,tab,id};close(true);
          if(!win.dispatchEvent(new win.CustomEvent('xt-notification-open',{cancelable:true,detail})))return;
          if(options.navigate)options.navigate(detail);
        };
        list.append(row);
      }
      if(records.length){const foot=node('div','xt-bell-foot'),all=node('button','xt-bell-all','全部標為已讀');all.type='button';all.onclick=()=>mark(records.map(row=>row[0]));foot.append(all);panel.append(foot)}
      else list.append(node('div','xt-bell-empty','目前沒有新通知'));
      doc.body.append(panel);paint();position();panel.focus({preventScroll:true});
    }
    const outside=e=>{if(panel&&!panel.contains(e.target)&&!bell.contains(e.target))close()};
    win.addEventListener('pointerdown',outside,true);
    win.addEventListener('focusin',outside,true);
    win.addEventListener('click',e=>{
      if(e.target.closest?.(selector)!==bell||!bell||e.defaultPrevented||options.enabled?.()===false)return;
      e.stopImmediatePropagation();e.preventDefault();if(panel)close(true);else open();
    },true);
    win.addEventListener('keydown',e=>{if(!panel)return;
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
      if(e.key==='Tab'){
        const buttons=panel.querySelectorAll('button:enabled');
        if(!buttons.length || (e.shiftKey&&(e.target===panel||e.target===buttons[0])) || (!e.shiftKey&&e.target===buttons[buttons.length-1])){e.preventDefault();close(true)}
      }
    },true);
    win.addEventListener('resize',position);win.visualViewport?.addEventListener('resize',position);
    win.addEventListener('scroll',position,true);win.addEventListener('pagehide',()=>close());win.addEventListener('pageshow',e=>{if(e.persisted)refresh(true)});
    const observer=new win.MutationObserver(()=>refresh());
    observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-role']});
    doc.xtBell={open,close,configure(next){options={...options,...next};refresh(true)},
      account(id,off=false){if(account===id&&empty===off)return;account=id||'';empty=off;refresh(true)},
      setTip(id,body){if(!body&&!tip)return;tip=body?['tip-'+id,'收到學員贊助',body,'剛剛','history']:null;refresh(true)},
      reset(){for(const r of Object.keys(items))storage('xt-bell-v1:'+scopeName()+':'+r,'[]');refresh(true)}};
    refresh();return doc.xtBell;
  }
  root.XTNotifications={attach};
  if(!root.document.querySelector('#product')&&!root.document.currentScript?.hasAttribute('data-hub-notifications'))attach(root.document);
})(typeof window==='undefined'?null:window);
