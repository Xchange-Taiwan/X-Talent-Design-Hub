// Only mount this synthetic record on the Design Hub's learner-history example.
// It is never added to account, mentor, search, or public-review data. No requests.
(() => {
  if (!window.frameElement) return;
  const entry = new URL(window.frameElement.src).searchParams;
  const scenario = entry.get('scenario');
  if (entry.get('screen') !== 'history' || !['edit-feedback','unlisted-feedback'].includes(scenario)) return;
  const id = 'demo-731-unlisted';
  const key = 'xtalent.preview.731.unlisted-feedback.v1';
  const sample = { rating: 7, comment: '這次討論幫我釐清作品集的重點，我還想練習說明設計取捨。' };
  const valid = x => x && Number.isInteger(x.rating) && x.rating >= 1 && x.rating <= 10 && typeof x.comment === 'string' && x.comment.length <= 1000;
  const record = values => ({id,person:'zahra',mentorPerson:'zahra',menteePerson:'sarah',tab:'history',date:'2026/11/09',time:'18:00–18:30',planName:'作品集討論',amount:0,feedback:{attendance:'yes',is_public:false,actor:'mentee',rating:values.rating,comment:values.comment}});
  window.hubHistory731 = {
    id,
    editing(rows, role) {
      if (role === 'mentee' && scenario === 'edit-feedback') return rows.find(row => row.id === 'h1' && row.feedback?.rating) || null;
      return null;
    },
    read() {
      if (scenario !== 'unlisted-feedback') return null;
      let v; try { v = JSON.parse(sessionStorage.getItem(key)); } catch {} return record(valid(v) ? v : sample); },
    list(rows, current, role) {
      if (!current || role !== 'mentee') return rows;
      return [current,...rows];
    },
    save(updated) {
      const v = {rating:updated.feedback.rating,comment:updated.feedback.comment};
      if (!valid(v)) return this.read();
      try { sessionStorage.setItem(key, JSON.stringify(v)); } catch {}
      return record(v);
    },
    badge(jsx,open,toggle,IconButton,ChevronUp,ChevronDown) {
      return jsx.jsxs('div',{className:'rv731-status',children:[
        jsx.jsx('span',{className:'rv731-badge',role:'status',children:'評價未公開'}),
        jsx.jsx(IconButton,{label:open?'收合評價未公開說明':'展開評價未公開說明','aria-expanded':open,'aria-controls':'rv731-private-detail',onClick:toggle,children:jsx.jsx(open?ChevronUp:ChevronDown,{size:16})})
      ]});
    },
    notice(jsx) {
      return jsx.jsxs('div',{className:'rv731-notice',role:'note',children:[jsx.jsx('strong',{children:'評價未公開'}),jsx.jsxs('p',{children:['這場會談已被標註沒有進行，因此評價不會公開；如有疑問可以透過',jsx.jsx('a',{href:'https://forms.gle/594hMVdTyoR3Pgtg9',target:'_blank',rel:'noopener noreferrer',children:'回饋表單'}),'聯繫我們。']})]});
    }
  };
})();
