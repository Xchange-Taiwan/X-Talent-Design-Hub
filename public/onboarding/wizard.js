import { memberCardFaces, bindMemberCard, memberNextAction } from './member-card.js?v=20261203';
import { mentee } from './mentee.js?v=20261203';
import './mentor.js?v=20261203';

const params = new URLSearchParams(location.search);
const role = params.get('role') === 'mentor' ? 'mentor' : 'mentee';
const cfg = role === 'mentor' ? window.XTOnboardingRole : mentee;
const { steps } = cfg;
const main = document.querySelector('#main');
const token = params.get('token');
const storageKey = 'xtalent-hub-onboarding:' + role + ':' + (params.get('entry') || '');
const state = {
  view: params.get('view') === 'complete' ? 'complete' : 'steps',
  step: Math.max(0, Math.min(steps.length - 1, Number.parseInt(params.get('step'), 10) - 1 || 0)),
  face: params.get('face') === 'back' ? 'back' : 'front',
};
const reset = params.get('reset') === '1';
if (reset) {
  const url = new URL(location.href);
  url.searchParams.delete('reset');
  history.replaceState(null, '', url);
}
let saved;
try {
  if (reset) sessionStorage.removeItem(storageKey);
  else saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
} catch {}
const data = { ...cfg.initialData?.(params), ...saved?.draft };
let completion = saved?.completion;
let releaseCard;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const form = () => document.querySelector('#wizard-form');
const targets = {
  mentor: { primary:['mentor-plans','plan-schedule'], profile:['mentor-calendar','owner'], edit:['mentor-form','owner-edit'] },
  mentee: { primary:['mentor-search','default'], profile:['mentee-profile','default'] },
};

function save() {
  try { sessionStorage.setItem(storageKey, JSON.stringify({draft:data, completion})); } catch {}
}

function stopOverflowing(element) {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > window.innerHeight) element.scrollIntoView({block:'nearest', inline:'nearest'});
}

function message(type, extras = {}) {
  if (window.parent === window) return;
  const { view, face, step } = state;
  const screen = role === 'mentor' ? (view === 'steps' ? 'mentor-form' : 'mentor-welcome') :
    (view === 'steps' ? 'onboarding' : 'mentee-card');
  const scenario = view === 'steps' ? 'step-' + (step + 1) :
    face === 'back' ? 'card-back' : role === 'mentor' ? 'welcome' : 'default';
  window.parent.postMessage({ channel:'xt-hub', type, token, role, view, step:step + 1, face, screen, scenario, ...extras }, location.origin);
}

function changeRoute() {
  const url = new URL(location.href);
  url.searchParams.set('view', state.view);
  if (state.view === 'steps') {
    url.searchParams.set('step', String(state.step + 1));
    url.searchParams.delete('face');
  } else {
    url.searchParams.delete('step');
    url.searchParams.set('face', state.face);
  }
  history.replaceState(null, '', url);
  message('onboarding-view');
}

function href(screen, scenario) {
  return '/?' + new URLSearchParams({view:'screens', screen, scenario});
}

function navigate(destination) {
  const [screen, scenario] = destination;
  if (window.parent === window) {
    location.assign(href(screen, scenario));
  } else {
    message('onboarding-navigate', {screen, scenario});
  }
}

function capture(current = form()) {
  if (!current) return;
  const groups = new Map();
  for (const input of current.elements) {
    if (!input.name || input.disabled || ['file','button','submit','reset'].includes(input.type)) continue;
    if (!groups.has(input.name)) groups.set(input.name, []);
    groups.get(input.name).push(input);
  }
  for (const [name, inputs] of groups) {
    const [first] = inputs;
    if (first.type === 'checkbox') {
      data[name] = inputs.length > 1 || first.hasAttribute('data-array') || Array.isArray(data[name])
        ? inputs.filter(input => input.checked).map(input => input.value)
        : first.checked;
    } else if (first.type === 'radio') {
      const selected = inputs.find(input => input.checked);
      if (selected) data[name] = selected.value;
    } else {
      data[name] = first.value;
    }
  }
  save();
}

function context() {
  return {
    data, form:form(), esc, attr:esc,
    get:key => data[key],
    set(key, value) { data[key] = value; save(); },
    error:setError,
    refresh(selector) {
      capture();
      const previous = document.activeElement?.id;
      mountStep();
      const next = selector ? form()?.querySelector(selector) : document.getElementById(previous);
      next?.focus({preventScroll:true});
      stopOverflowing(next);
    },
  };
}

function mountStep() {
  const step = steps[state.step];
  const body = document.querySelector('#step-body');
  body.innerHTML = step.render(data, context());
  step.onMount?.(data, context());
}

function clearErrors() {
  const current = form();
  current.querySelector('#form-message').textContent = '';
  current.querySelectorAll('[data-onboarding-error]').forEach(el => el.remove());
  for (const el of current.querySelectorAll('[aria-invalid=true]')) {
    const describedBy = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && !id.startsWith('onboarding-error-'));
    if (describedBy.length) el.setAttribute('aria-describedby', describedBy.join(' '));
    else el.removeAttribute('aria-describedby');
    el.removeAttribute('aria-invalid');
  }
}

function setError(key, error) {
  const current = form();
  if (!current) return;
  const fields = Array.from(current.elements).filter(el => el.name === key);
  const field = fields[0];
  const container = field?.closest('[data-field],.xt-field,fieldset') ||
    current.querySelector('[data-field="' + CSS.escape(key) + '"]');
  if (!container) {
    current.querySelector('#form-message').textContent = error;
    return;
  }
  const id = 'onboarding-error-' + key;
  const note = document.getElementById(id) || document.createElement('p');
  note.id = id;
  note.className = 'field-error';
  note.dataset.onboardingError = '';
  note.textContent = error;
  container.append(note);
  for (const element of fields) {
    element.setAttribute('aria-invalid', 'true');
    const describedBy = (element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    element.setAttribute('aria-describedby', [...new Set([...describedBy, id])].join(' '));
  }
}

function validate(current) {
  clearErrors();
  capture(current);
  const errors = steps[state.step].validate?.(data, current, context()) || {};
  for (const field of current.elements) {
    if (field.name && field.willValidate && !field.validity.valid && !errors[field.name]) {
      errors[field.name] = field.validity.typeMismatch ? '請輸入有效的網址' : '請填寫此欄位';
    }
  }
  for (const [key, error] of Object.entries(errors)) setError(key, error);
  const first = current.querySelector('[aria-invalid=true]') || current.querySelector('[data-onboarding-error]');
  if (first) {
    if (!first.matches('input,textarea,select,button')) first.tabIndex = -1;
    first.focus();
  }
  return !Object.keys(errors).length;
}

function wizardMarkup() {
  const info = steps[state.step];
  const title = esc(info.title);
  const complete = state.step === steps.length - 1;
  const greeting = role === 'mentee' && state.step && (data.name || '').trim()
    ? '<p class="greeting">Hi ' + esc(data.name.trim()) + '</p>' : '';
  const progress = steps.map((_, index) => '<span aria-hidden="true" data-progress="' + (index <= state.step) + '"></span>').join('');
  return '<article class="wizard-card centered-block" data-step-id="' + esc(info.id) + '">' +
    '<div class="step-progress" data-hub-component="onboarding-stepper" role="progressbar" aria-label="資料建立進度" aria-valuemin="1" aria-valuemax="' + steps.length + '" aria-valuenow="' + (state.step + 1) + '" aria-valuetext="第 ' + (state.step + 1) + ' 步，共 ' + steps.length + ' 步">' + progress + '</div>' +
    '<div class="step-title">' + greeting + '<h1 id="step-title" tabindex="-1">' + title + '</h1></div>' +
    '<form id="wizard-form" novalidate aria-labelledby="step-title"><p id="form-message" class="form-message" role="alert"></p><div id="step-body" data-hub-component="onboarding-fields"></div>' +
    '<div class="step-actions" data-hub-component="onboarding-navigation"><button class="action quiet" type="button" data-back' + (state.step === 0 ? ' disabled' : '') + '>上一步</button><button class="action primary" type="submit">' + (complete ? '完成建立' : '下一步') + '</button></div></form></article>';
}

function completionMarkup() {
  const options = targets[role];
  const profile = completion || cfg.completion(cfg.preview);
  const title = role === 'mentor' ? 'Mentor 資料已建立完成' : '學員資料建立完成';
  const profileText = role === 'mentor' ? '前往導師頁' : '前往個人頁';
  const nav = role === 'mentor' ?
    memberNextAction(role).replace('class="member-next-button"', 'class="member-next-button" data-destination="primary"') +
    '<footer class="member-next-footer"><a href="' + esc(href(...options.profile)) + '" data-destination="profile">' + profileText + '</a></footer>' :
    '<div class="mentee-completion-actions"><a class="action primary" href="' + esc(href(...options.primary)) + '" data-destination="primary">開始尋找導師</a><a class="action outline" href="' + esc(href(...options.profile)) + '" data-destination="profile">' + profileText + '</a></div>';
  return '<section class="member-completion centered-block" data-role="' + role + '"><div class="member-completion-heading"><span class="member-completion-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg></span><h1 tabindex="-1">' + title + '</h1>' +
    (role === 'mentee' ? '<p>接下來，找一位導師聊聊吧</p>' : '') + '</div>' +
    '<div class="xt-welcome-card-space"><div id="membership-card" class="xt-member-card xt-member-card--' + role + '" data-hub-component="' + role + '-member-card">' + memberCardFaces(profile) + '</div></div>' +
    '<section class="member-completion-next" data-hub-component="completion-actions" aria-label="下一步">' + nav + '</section></section>';
}

function render(focus = false) {
  releaseCard?.();
  main.innerHTML = state.view === 'steps' ? wizardMarkup() : completionMarkup();
  document.body.dataset.onboardingView = state.view;
  document.title = main.querySelector('h1').textContent + ' · X-Talent';
  if (state.view === 'steps') {
    mountStep();
  } else {
    releaseCard = bindMemberCard(document.querySelector('#membership-card'), {
      preview:false,
      initialBack:state.face === 'back',
      onEdit:role === 'mentor' ? () => navigate(targets.mentor.edit) : undefined,
      onFaceChange(face) {
        if (state.face === face) return;
        state.face = face;
        changeRoute();
      },
    });
  }
  if (focus) {
    window.scrollTo({top:0, behavior:'instant'});
    main.querySelector('h1')?.focus({preventScroll:true});
  }
}

main.addEventListener('submit', event => {
  if (event.target !== form()) return;
  event.preventDefault();
  if (!validate(event.target)) return;
  if (state.step === steps.length - 1) {
    const invalidStep = steps.findIndex(step => {
      const errors = step.validate?.(data, event.target, context());
      return errors && Object.keys(errors).length;
    });
    if (invalidStep !== -1) {
      state.step = invalidStep;
      render(true);
      validate(form());
      changeRoute();
      return;
    }
    completion = cfg.completion(data);
    save();
    state.view = 'complete';
    state.face = 'front';
  } else {
    state.step += 1;
  }
  render(true);
  changeRoute();
});

main.addEventListener('click', event => {
  if (event.target.closest('[data-back]') && state.view === 'steps' && state.step > 0) {
    capture();
    state.step -= 1;
    render(true);
    changeRoute();
    return;
  }
  const action = event.target.closest('[data-destination]');
  if (action) {
    event.preventDefault();
    navigate(targets[role][action.dataset.destination]);
  }
});

main.addEventListener('input', () => { if (state.view === 'steps') capture(); });
main.addEventListener('change', () => { if (state.view === 'steps') capture(); });
render();
message('onboarding-ready');
