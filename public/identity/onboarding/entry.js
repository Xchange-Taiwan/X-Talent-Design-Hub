const params=new URLSearchParams(location.search);
const learner=params.get('role')==='mentee' && ['steps','complete'].includes(params.get('view'));
if(learner && window.xtIdentityMount){
  // The identity mount already has a native learner entry on the same origin.
  window.xtIdentityMount.replace('/onboarding/'+location.search+location.hash);
}else if(learner && params.get('view')==='complete'){
  await import('./learner/mount.js?v=0290bd660242');
}else{
  const {mountMentorSteps,mountGuestHeader,mountGuestFooter}=await import('./native-mentor.js?v=c4a9fff38c0d');
  const product=document.getElementById('mentor-product');
  const steps=params.get('view')==='steps';
  if(steps && params.get('role')!=='mentee'){
    document.title='導師資料建立 · X-Talent';
    document.body.dataset.authView='native-steps';
    document.getElementById('main').remove();
    mountMentorSteps(product);
  }else{
    document.getElementById('main').hidden=false;
    const foot=document.createElement('div');document.querySelector('.auth-footer').replaceWith(foot);mountGuestFooter(foot);
    mountGuestHeader(product);
    await import('./auth.js?v=bdb005bc2e77');
  }
}
