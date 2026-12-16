// Router, rendering and actions.
const $app = document.getElementById('app');
const norm1 = v => (typeof v === 'string' ? { html: v } : v);
const nowAdult = () => { const d = UI.draft; return validDate(d.y, d.m, d.d) && ageOK(+d.y, +d.m, +d.d); };
const gates = { bday: nowAdult, name: () => (UI.draft.name || '').trim().length > 0, person: () => { const themPath = S.step === 'person' && !S.bridging && S.goal === 'them'; return (UI.draft.pn || '').trim() && validDate(UI.draft.py, UI.draft.pm, UI.draft.pd) && (!themPath || !!UI.draft.rel); } };

function pageView() {
  const [k, a] = UI.stack[UI.stack.length - 1];
  switch (k) {
    case 'person': return { cls: 'noTab', html: personView(+a) };
    case 'report': return { cls: 'noTab', html: reportBody(person(+a), false) };
    case 'week': return { cls: 'noTab', html: weekView(+a) };
    case 'chat': return chatView(+a);
    case 'sketch': return { cls: 'noTab', ...norm1(sketchPage()) };
    case 'tarot': return { cls: 'noTab', html: tarotView() };
    case 'palm': return { cls: 'noTab', ...norm1(palmView('page')) };
    case 'chart': return { cls: 'noTab', html: chartView() };
    case 'moon': return { cls: 'noTab', html: moonView() };
    case 'addPerson': return personForm('add');
    case 'paywall': return paywallView(a);
  }
}
function modalHTML() {
  const m = UI.modal; if (!m) return '';
  if (m === 'perm') return `<div class="modal"><div class="dialog"><h3>${t('Allow <b>Duet</b> to send you notifications?', '允许 <b>Duet</b> 向你发送通知吗？')}</h3><button class="b" data-a="permYes">${t('Allow', '允许')}</button><button class="b" data-a="permNo">${t("Don't allow", '不允许')}</button></div></div>`;
  if (m.note) return `<div class="modal"><div class="sheet"><div class="eyebrow">${t('What happened today?', '今天发生了什么？')}</div><textarea class="inp" id="noteIn" maxlength="140" placeholder="${t('A line is enough', '写一句就够')}"></textarea><div class="btns"><button class="btn out sm" data-a="modalClose">${t('Cancel', '取消')}</button><button class="btn sm" data-a="noteSave" data-v="${m.note}">${t('Save note', '保存')}</button></div></div></div>`;
  if (m.photo) return `<div class="modal" data-a="modalClose"><div class="sheet center"><div class="row" style="gap:8px"><div class="grow"><img class="art sq" src="${portraitFor(S.sketch)}"><div class="small">${t('Soulmate sketch', '灵魂伴侣画像')}</div></div><div class="grow"><img class="art sq" src="${m.photo}"><div class="small">${t('Your photo', '你的照片')}</div></div></div><div class="small" style="margin-top:10px">${t('The photo stays on this phone and is not kept after you close this.', '照片只留在这部手机上，关掉后不保留。')}</div></div></div>`;
  if (m.ad) return `<div class="ad"><div class="pulse" style="font-size:44px">▶</div><div>${t('Demo ad', '演示广告')}</div><div class="small">${m.ad.left > 0 ? t(`Reward in ${m.ad.left}s`, `${m.ad.left} 秒后获得奖励`) : t('Reward earned', '已获得奖励')}</div>${m.ad.left <= 0 ? `<button class="btn" style="width:160px" data-a="adDone">${t('Close', '关闭')}</button>` : ''}</div>`;
  return '';
}
function render(isNew = false) {
  const old = $app.querySelector('.screen'), sc = old ? old.scrollTop : 0;
  let v;
  if (S.step !== 'done') { onEnter(); v = obView(); }
  else if (UI.stack.length) v = pageView();
  else v = { cls: '', html: UI.tab === 'today' ? todayView() : UI.tab === 'explore' ? exploreView() : youView(), tabs: true };
  v = norm1(v);
  let html = v.html, pin = '';
  const i = html.lastIndexOf('<div class="pinbar">');
  if (i >= 0) { pin = html.slice(i); html = html.slice(0, i); }
  const lang = html.match(/<div class="lang"[^>]*>.*?<\/div>/);
  $app.innerHTML = `<div class="screen ${v.cls || ''} ${v.tabs ? '' : 'noTab'} ${isNew ? '' : 'still'}" ${isNew ? '' : 'style="animation:none"'}>${html}</div>${pin}${v.tabs ? tabbar() : ''}${modalHTML()}`;
  const s2 = $app.querySelector('.screen'); if (!isNew) s2.scrollTop = sc;
  if (pin) { const pb = $app.querySelector('.pinbar'); pb.style.cssText = 'position:absolute'; s2.style.paddingBottom = (pb.offsetHeight + 26) + 'px'; }
}
let stepEntered = null;
function onEnter() {
  if (stepEntered === S.step) return; stepEntered = S.step;
  if (S.step === 'chart') { UI.chartRows = 0; UI.chartDone = false; UI.tmpBirth = null; [700, 1400, 2100, 2800].forEach((ms, i) => setTimeout(() => { if (S.step === 'chart') { UI.chartRows = i + 1; render(); } }, ms)); setTimeout(() => { if (S.step === 'chart') { UI.chartDone = true; render(true); } }, 3600); }
  if (S.step === 'working') { UI.workRows = 0; [600, 1300, 2000, 2700].forEach((ms, i) => setTimeout(() => { if (S.step === 'working') { UI.workRows = i; render(); } }, ms)); setTimeout(() => { if (S.step === 'working') adv(); }, 3700); }
  if (S.step === 'palm') UI.palm = { phase: 'intro' };
}

function startAd(kind) { UI.modal = { ad: { kind, left: 3 } }; render(); const iv = setInterval(() => { if (!UI.modal || !UI.modal.ad) return clearInterval(iv); UI.modal.ad.left--; render(); if (UI.modal.ad.left <= 0) clearInterval(iv); }, 1000); }
function palmRun() {
  const ph = UI.palm = { phase: 'scan', tok: Date.now() }, tok = ph.tok, live = () => UI.palm && UI.palm.tok === tok;
  render();
  setTimeout(() => { if (live()) { ph.hold = true; render(); } }, 1800);
  setTimeout(() => { if (live()) { ph.flash = true; render(); } }, 3000);
  setTimeout(() => { if (live()) { ph.phase = 'trace'; render(true); } }, 3250);
  setTimeout(() => { if (live()) { ph.phase = 'result'; S.palm = true; save(); render(true); } }, 7600);
}
function sendQ(q) {
  const id = +UI.stack[UI.stack.length - 1][1], e = today(), p = person(id); q = (q || '').trim(); if (!q) return;
  const left = 3 + (S.chatBonus[e] || 0) - (S.chatUsed[e] || 0); if (left <= 0 && !plus()) return;
  S.chatUsed[e] = (S.chatUsed[e] || 0) + 1; const arr = S.chat[id] || (S.chat[id] = []); arr.push({ r: 'u', text: q }, { r: 'a', typing: true }); save(); render();
  setTimeout(() => { const m = arr.find(x => x.typing); if (m) { delete m.typing; m.text = demoAnswer(p, q); save(); render(); document.querySelector('.screen').scrollTop = 1e6; } }, 1100);
}
function goNav(v) {
  const [k, a] = v.split(':');
  if (k === 'addPerson' && S.people.length >= 2 && !plus()) return pushPage('paywall', 'people');
  UI.draft = k === 'addPerson' ? {} : UI.draft; if (k === 'sketch') { UI.qi = -1; UI.draft.ans = {}; } if (k === 'palm') UI.palm = S.palm ? { phase: 'result' } : { phase: 'intro' };
  pushPage(k, a);
}
function pushPage(k, a) { UI.stack.push([k, a]); render(true); document.querySelector('.screen').scrollTop = 0; }

const A = {
  next: () => adv(),
  lang: () => { S.lang = L.zh ? 'en' : 'zh'; L.zh = S.lang === 'zh'; save(); render(); },
  setLang: v => { S.lang = v; L.zh = v === 'zh'; save(); render(); },
  goal: v => { S.goal = v; save(); render(); setTimeout(adv, 220); },
  obBack: () => (UI.qi >= 0 && S.step === 'sketch' ? ((UI.qi = -1), render()) : prevStep()),
  bdayNext: () => { UI.tmpBirth = null; adv(); },
  knows: v => { UI.draft.knows = v; if (v === 'y') { UI.draft.hh ??= 12; UI.draft.mm ??= 0; } render(); },
  timeNext: () => { UI.tmpBirth = null; adv(); },
  nameNext: () => { const d = UI.draft; S.me = { name: d.name.trim(), y: +d.y, m: +d.m, d: +d.d, minutes: d.knows === 'y' ? +d.hh * 60 + +d.mm : null }; save(); adv(); },
  qStart: () => { S.sketchConsent = true; UI.qi = 0; render(); },
  qBack: () => { UI.qi--; render(); },
  qPick: v => { const qs = Q.slice(0, 5); UI.draft.ans[qs[UI.qi].key] = v; render(); },
  qNext: () => {
    const qs = Q.slice(0, 5), ans = UI.draft.ans;
    if (UI.qi < qs.length - 1) { UI.qi++; render(true); return; }
    S.sketch = { drawnTo: ans.drawnTo, age: ans.age, vibe: ans.vibe, value: ans.value, place: ans.place, look: ans.look && ans.look !== 'No preference' ? ans.look : '' }; S.sketchAt = Date.now(); S.sketchVariant = 0; S.sketchDraws = 1; save();
    if (S.step === 'sketch') adv(); else { UI.qi = -1; render(true); }
  },
  bridge: () => { S.bridging = true; S.step = 'person'; UI.draft = {}; save(); render(true); },
  rel: v => { UI.draft.rel = v; render(); },
  approx: () => { const d = UI.draft; if (d.papprox) { delete d.papprox; d.pd = ''; } else { d.papprox = true; d.pd = '15'; } render(); },
  lookOpen: () => { UI.lookOpen = true; render(); },
  lookPick: v => {
    if (!S.sketch) return;
    S.sketch.look = v === 'No preference' ? '' : v; UI.lookOpen = false;
    if (S.sketchDraws >= 3) { save(); toast(t('That was 3 new portraits today.', '今天的 3 张新画像用完了。')); return render(); }
    S.sketchVariant++; S.sketchDraws++; save(); render();
  },
  personNext: ctx => {
    if (S.people.length >= 2 && !plus()) return pushPage('paywall', 'people');
    const d = UI.draft, rel = d.rel || (ctx === 'onb' && !S.bridging && S.goal === 'them' ? 'Partner' : 'Crush'), p = { id: S.nextId++, name: d.pn.trim(), rel, y: +d.py, m: +d.pm, d: +d.pd, added: today(), approx: !!d.papprox }; S.people.push(p); UI.draft = { ...UI.draft, pn: '', pm: '', pd: '', py: '', rel: undefined }; delete UI.draft.papprox; save();
    if (ctx === 'add') { UI.stack = [['report', p.id]]; render(true); } else adv();
  },
  personSkip: () => { if (S.bridging) { S.step = 'remind'; save(); render(true); } else adv(); },
  remindPick: v => { UI.rem = +v; render(); },
  remindOn: () => { UI.modal = 'perm'; render(); },
  remindOff: () => { S.remind = null; adv(); },
  permYes: () => { UI.modal = null; S.remind = UI.rem ?? 2; adv(); },
  permNo: () => { UI.modal = null; S.remind = null; adv(); },
  remindSet: v => { S.remind = +v < 0 ? null : +v; save(); render(); },
  toast: v => toast(v),
  tab: v => { UI.tab = v; UI.stack = []; render(true); },
  nav: v => goNav(v),
  back: () => { UI.stack.pop(); UI.confirmRemove = false; render(true); },
  paywall: v => pushPage('paywall', v),
  plan: v => { UI.plan = v; render(); },
  buy: () => { S.plus = true; save(); toast(t('Demo purchase. Plus is on.', '演示购买成功，Plus 已开通。')); UI.stack.pop(); render(true); },
  plusOff: () => { S.plus = false; save(); render(); },
  fb: v => { const [pid, e, r] = v.split(':'); const k = pid + ':' + e; S.fb[k] = r === '1'; save(); render(); },
  note: id => { UI.modal = { note: +id }; render(); },
  noteSave: id => { const v = document.getElementById('noteIn').value.trim(); if (v) { (S.notes[id] = S.notes[id] || []).push({ e: today(), text: v }); save(); } UI.modal = null; render(); },
  modalClose: () => { UI.modal = null; render(); },
  chatConsent: () => { S.chatConsent = true; save(); render(true); },
  ask: v => sendQ(v),
  send: () => sendQ(document.getElementById('chatIn').value),
  ad: kind => startAd(kind),
  adDone: () => { const k = UI.modal.ad.kind, e = today(); UI.modal = null; if (k === 'chat') { S.chatBonus[e] = (S.chatBonus[e] || 0) + 2; save(); } if (k.startsWith('palm:')) { S.palmUnlocked = [...new Set([...(S.palmUnlocked || []), k.slice(5)])]; save(); } render(); },
  addAnother: () => goNav('addPerson'),
  removeAsk: () => { UI.confirmRemove = true; render(); }, removeNo: () => { UI.confirmRemove = false; render(); },
  removeYes: id => { S.people = S.people.filter(p => p.id !== +id); delete S.chat[id]; delete S.notes[id]; save(); UI.stack = []; UI.confirmRemove = false; render(true); },
  another: () => { if (!plus()) return pushPage('paywall', 'sketch'); if (S.sketchDraws >= 3) return toast(t('That was 3 new portraits today.', '今天的 3 张新画像用完了。')); S.sketchVariant++; S.sketchDraws++; save(); toast(t('Demo: a new face each time.', '演示：每次画一张新的。')); render(); },
  photo: () => document.getElementById('photoIn').click(),
  flip: v => {
    const e = today(), tt = S.tarot[e], i = +v;
    if (i === 2 && !plus()) return pushPage('paywall', 'tarot');
    if (tt.flipped.includes(i)) return; tt.flipped.push(i); save(); document.querySelectorAll('.flip')[i].classList.add('on'); setTimeout(() => render(), 750);
  },
  redraw: () => { const tt = S.tarot[today()]; if (tt.redraw >= 5) return; tt.redraw++; tt.flipped = []; save(); render(); },
  palmGo: () => palmRun(),
  palmAgain: () => { UI.palm = { phase: 'intro' }; render(); },
  palmDone: () => { S.palm = true; adv(); },
  editMe: () => { UI.editMe = !UI.editMe; UI.draft = { en: meName(), em: S.me.m, ed: S.me.d, ey: S.me.y }; render(); },
  saveMe: () => { const d = UI.draft; if ((d.en || '').trim() && validDate(d.ey, d.em, d.ed) && ageOK(+d.ey, +d.em, +d.ed)) { S.me = { ...S.me, name: d.en.trim(), y: +d.ey, m: +d.em, d: +d.ed }; save(); UI.editMe = false; render(); } else toast(t('Check your name and birthday (18+).', '请检查名字和生日（需年满 18 岁）。')); },
  day: v => { S.offset = +v === 0 ? 0 : S.offset + +v; save(); render(); },
  addDay: id => { UI.dayEdit = +id; render(); },
  saveDay: id => { const p = person(+id), nd = +UI.draft.ndd; if (!p || !nd || nd < 1 || nd > 31) return; p.d = nd; delete p.approx; delete UI.dayEdit; UI.draft.ndd = ''; save(); render(); },
  delAsk: () => { UI.confirmDel = true; render(); }, delNo: () => { UI.confirmDel = false; render(); },
  delYes: () => { const l = S.lang; S = defaults(); S.lang = l; save(); UI.stack = []; UI.draft = {}; UI.tab = 'today'; UI.confirmDel = false; stepEntered = null; render(true); },
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el || (UI.modal && UI.modal.ad && el.dataset.a !== 'adDone')) return;
  if (el.classList.contains('modal') && ev.target !== el) return;
  const fn = A[el.dataset.a]; if (fn) fn(el.dataset.v);
});
document.addEventListener('input', ev => {
  const f = ev.target.dataset.f; if (!f) return; UI.draft[f] = ev.target.value;
  document.querySelectorAll('[data-gate]').forEach(b => { b.disabled = !gates[b.dataset.gate](); });
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'photoIn') { const fl = ev.target.files[0]; if (fl) { UI.modal = { photo: URL.createObjectURL(fl) }; render(); } return; }
  const f = ev.target.dataset.f; if (f) { UI.draft[f] = ev.target.value; render(); }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'chatIn') A.send(); });
if (location.search.includes('reset')) { localStorage.removeItem(KEY); S = defaults(); L.zh = false; }
if (location.search.includes('zh')) { S.lang = 'zh'; L.zh = true; }
render(true);
