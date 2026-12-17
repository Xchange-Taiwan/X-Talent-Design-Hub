// A visit owns its draft. A new registration starts on step one, while a
// refresh or a Back entry can restore only the visit named in its URL/history.
export function startWizardVisit({url, historyState, storage, key, total, createId}) {
  const p=url.searchParams;
  const read=k=>{ try {return JSON.parse(storage.getItem(k)||'null');} catch {return null;} };
  const latest=read(key);
  const latestDraft=latest?.run ? read(key+':'+latest.run) : latest;
  const inHistory=historyState?.view==='steps' && (!historyState.draftKey || historyState.draftKey===key);
  const fresh=p.get('fresh')==='1';
  const resume=!fresh && p.get('resume')==='1';
  const requestedRun=!fresh && p.get('run');
  const knownRun=requestedRun && /^[a-z0-9-]{1,80}$/i.test(requestedRun) ? requestedRun : null;
  const run=knownRun || (resume && latest?.run) || createId();
  const runKey=key+':'+run;
  let draft=null;
  if(knownRun) draft=read(runKey);
  else if(!fresh && (resume || inHistory)) draft=latestDraft;
  if(!draft && !fresh && !knownRun && inHistory && !historyState.draftKey && p.get('entry')!=='existing'){
    draft=read(key.split(':').slice(0,3).join(':'));
  }
  const rawStep=p.get('step');
  const explicitStep=rawStep && /^\d+$/.test(rawStep) ? Number(rawStep)-1 : null;
  const start=fresh ? 0 : (explicitStep ?? draft?.step ?? 0);
  const index=Number.isInteger(start)? Math.max(0,Math.min(total-1,start)):0;
  p.set('run',run);
  p.set('step',String(index+1));
  p.delete('fresh');
  p.delete('resume');
  // Keep at most this visit and its immediate predecessor for browser Back.
  function save(data, step) {
    try {
      const head=read(key)||{};
      const previous=head.run===run ? head.previous : head.run||head.previous;
      if(head.previous && head.previous!==previous && head.previous!==run)storage.removeItem(key+':'+head.previous);
      const payload=JSON.stringify({data,step});
      try {
        storage.setItem(runKey,payload);
        storage.setItem(key,JSON.stringify({run,previous:previous===run?undefined:previous}));
      } catch {
        if(!previous || previous===run)return false;
        storage.removeItem(key+':'+previous);
        storage.setItem(runKey,payload);
        storage.setItem(key,JSON.stringify({run}));
      }
      return true;
    } catch { return false; }
  }
  function finish() {
    try {
      const head=read(key)||{};
      if(head.previous && head.previous!==run)storage.removeItem(key+':'+head.previous);
      storage.setItem(key,JSON.stringify({run:head.run===run?undefined:head.run,previous:run}));
    } catch {}
  }
  // Keep an older unversioned draft until this visit is actually edited.
  if(draft && !knownRun) save(draft.data,index);
  const canResume=index===0 && !draft && latestDraft?.data!=null && (!latest?.run || latest.run!==run);
  const resumeUrl=new URL(url);
  if(latest?.run)resumeUrl.searchParams.set('run',latest.run);
  else resumeUrl.searchParams.delete('run');
  resumeUrl.searchParams.delete('step');
  resumeUrl.searchParams.set('resume','1');
  return {data:draft?.data,index,run,save,finish,resumeHref:canResume?resumeUrl.href:null};
}
