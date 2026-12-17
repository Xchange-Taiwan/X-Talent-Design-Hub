const positions = ['前端工程師','後端工程師','全端工程師','UI/UX 設計師','產品經理','資料工程師','資料分析師','AI 工程師','數位行銷','專案經理'];
const skills = ['JavaScript','TypeScript','React','Next.js','HTML / CSS','測試與除錯','效能優化','Git','Node.js','Python','資料庫設計','API 設計','Docker','系統設計','Figma','使用者研究','互動設計','設計系統','資訊架構','原型製作','產品策略','需求分析','數據分析','使用者訪談','敏捷開發','專案管理','溝通協作','問題分析'];
const topics = ['履歷健檢','作品集檢視','模擬面試','職涯規劃','轉職經驗分享','團隊溝通技巧','技術選型','專案實作'];
const regions = ['台灣','日本','美國','新加坡','香港','其他'];
const years = ['1 年以下','1–3 年','3–5 年','5–10 年','10 年以上'];
const industries = ['軟體及網路相關業','設計及創意相關業','金融服務業','教育服務業','製造業','其他'];
const maxChoices = 10;
const values = value => Array.isArray(value) ? value : [];
const avatarFor = index => './avatars/default-avatar-' + (Math.max(0, Math.min(5, Number(index) || 0)) + 1) + '.webp';
const avatar = data => /^data:image\/(jpeg|png|webp);base64,/i.test(data.avatarPhoto || '') ? data.avatarPhoto : avatarFor(data.avatarIndex);
const check = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
const camera = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3"/></svg>';

function select(data, ctx, key, label, options) {
  return '<div class="xt-field"><label for="' + key + '">' + label + '</label><select id="' + key + '" name="' + key + '"><option value="">尚未選擇</option>' + options.map(value => '<option value="' + ctx.attr(value) + '"' + (data[key] === value ? ' selected' : '') + '>' + ctx.esc(value) + '</option>').join('') + '</select></div>';
}

function choices(data, ctx, key, label, options) {
  const name = ctx.attr(key);
  const chosen = values(data[key]);
  const tiles = options.map(value => '<label class="mentee-option"><input type="checkbox" data-array name="' + name + '" value="' + ctx.attr(value) + '"' + (chosen.includes(value) ? ' checked' : '') + '><span>' + ctx.esc(value) + '</span><span class="mentee-check">' + check + '</span></label>').join('');
  return '<fieldset class="mentee-choices"><legend>' + label + '</legend><output class="choice-count" data-choice-count="' + name + '" aria-live="polite"></output><div class="mentee-choice-grid">' + tiles + '</div></fieldset>';
}

function mountChoices(data, ctx) {
  for (const counter of ctx.form.querySelectorAll('[data-choice-count]')) {
    const options = Array.from(ctx.form.elements).filter(input => input.name === counter.dataset.choiceCount);
    const update = () => {
      const count = options.filter(input => input.checked).length;
      counter.textContent = '已選 ' + count + ' / ' + maxChoices;
      for (const input of options) input.disabled = count >= maxChoices && !input.checked;
    };
    for (const input of options) input.addEventListener('change', update);
    update();
  }
}

function identity(data, ctx) {
  const avatars = Array.from({length:6}, (_, i) => '<label class="avatar-option"><input type="radio" name="avatarIndex" value="' + i + '" aria-label="預設頭像 ' + (i + 1) + '"' + (String(data.avatarIndex || 0) === String(i) && !data.avatarPhoto ? ' checked' : '') + '><img src="' + avatarFor(i) + '" alt=""><span>' + check + '</span></label>').join('');
  return '<div class="mentee-avatar-field"><div class="mentee-avatar-leading"><img id="mentee-avatar" src="' + ctx.attr(avatar(data)) + '" alt="目前選擇的頭像"><div><strong>個人頭像</strong><label class="upload-control" for="mentee-avatar-file">' + camera + '上傳照片</label><input class="sr-only" id="mentee-avatar-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="上傳個人頭像"><p id="mentee-avatar-status" class="field-error" role="status"></p></div></div><fieldset class="avatar-options"><legend class="sr-only">預設插畫頭像</legend>' + avatars + '</fieldset></div>' +
    '<div class="xt-field"><label for="mentee-name">姓名 <span class="required" aria-hidden="true">*</span></label><input id="mentee-name" name="name" value="' + ctx.attr(data.name || '') + '" autocomplete="name" maxlength="20" placeholder="請輸入姓名" required aria-describedby="mentee-name-count"><span class="name-count" id="mentee-name-count">' + Array.from(data.name || '').length + ' / 20</span></div>';
}

function mountIdentity(data, ctx) {
  const photo = ctx.form.querySelector('#mentee-avatar');
  const file = ctx.form.querySelector('#mentee-avatar-file');
  const name = ctx.form.querySelector('#mentee-name');
  const count = ctx.form.querySelector('#mentee-name-count');
  const status = ctx.form.querySelector('#mentee-avatar-status');
  const avatars = Array.from(ctx.form.querySelectorAll('[name=avatarIndex]'));
  name.addEventListener('input', () => { count.textContent = Array.from(name.value).length + ' / 20'; });
  for (const input of avatars) input.addEventListener('change', () => {
    ctx.set('avatarIndex', input.value);
    ctx.set('avatarPhoto', '');
    photo.src = avatarFor(input.value);
    file.value = '';
    status.textContent = '';
  });
  file.addEventListener('change', async () => {
    const picked = file.files?.[0];
    if (!picked) return;
    let source;
    try {
      if (!/^image\/(jpeg|png|webp|gif)$/.test(picked.type) || picked.size > 5 * 1024 * 1024) throw new Error('Invalid image');
      source = URL.createObjectURL(picked);
      const image = new Image();
      image.src = source;
      await image.decode();
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = 384;
      canvas.height = 384;
      canvas.getContext('2d').drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, 384, 384);
      const dataUrl = canvas.toDataURL('image/jpeg', .85);
      ctx.set('avatarPhoto', dataUrl);
      photo.src = dataUrl;
      for (const input of avatars) input.checked = false;
      status.textContent = '';
    } catch {
      status.textContent = '請選擇 5 MB 以下的 JPG、PNG、WebP 或 GIF';
      file.value = '';
    } finally {
      if (source) URL.revokeObjectURL(source);
    }
  });
}

export const mentee = {
  steps: [
    { id:'identity', title:'個人資料', render:identity, onMount:mountIdentity, validate:data => {
      const length = Array.from((data.name || '').trim()).length;
      return length >= 1 && length <= 20 ? null : { name:'請填寫 1–20 字的姓名' };
    }},
    { id:'background', title:'職涯背景', render:(data, ctx) =>
      select(data, ctx, 'region', '地區', regions) + select(data, ctx, 'years', '工作年資', years) + select(data, ctx, 'industry', '產業', industries) },
    { id:'directions', title:'探索職位', render:(data, ctx) => choices(data, ctx, 'directions', '有興趣多了解的職位', positions), onMount:mountChoices },
    { id:'preferences', title:'交流偏好', render:(data, ctx) =>
      choices(data, ctx, 'skills', '想加強的技能', skills) + choices(data, ctx, 'topics', '想了解的主題', topics), onMount:mountChoices },
  ],
  completion(data) {
    return {
      role:'mentee', logo:'./assets/logo.svg', avatar:avatar(data), name:(data.name || '').trim(),
      skills:values(data.directions).slice(0, 3),
      job:data.job, company:data.company,
    };
  },
  preview: { name:'陳大明 Alex Chen', avatarIndex:0, directions:['前端工程師','產品經理','UI/UX 設計師'] },
};
