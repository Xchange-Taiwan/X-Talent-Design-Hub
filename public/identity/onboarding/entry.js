const params=new URLSearchParams(location.search);
const learner=params.get('role')==='mentee' && ['steps','complete'].includes(params.get('view'));
if(learner){
  // The Hub serves both learner steps and the completion card under the same origin.
  window.hubProduct.replace('/mentee/onboarding/'+location.search+location.hash);
}else{
  const {mountMentorSteps,mountGuestHeader,mountGuestFooter}=await import('./native-mentor.js?v=4a2359727718');
  const product=document.getElementById('mentor-product');
  const steps=params.get('view')==='steps';
  if(steps && params.get('role')!=='mentee'){
    document.title='導師資料建立 · X-Talent';
    document.body.dataset.authView='native-steps';
    document.getElementById('main').remove();
    document.querySelector('footer.auth-footer')?.remove();
    mountMentorSteps(product);
  }else{
    document.getElementById('main').hidden=false;
    const foot=document.createElement('div');document.querySelector('.auth-footer').replaceWith(foot);mountGuestFooter(foot);
    mountGuestHeader(product);
    await import('./auth.js?v=bdb005bc2e77');
  }
}
