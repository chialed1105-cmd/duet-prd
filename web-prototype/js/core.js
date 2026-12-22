// State, helpers and shared widgets for the Duet web prototype.
const KEY = 'duet-proto-v1';
const defaults = () => ({ lang: 'en', step: 'welcome', goal: null, me: null, people: [], nextId: 1, sketch: null, sketchAt: 0, sketchVariant: 0, sketchDraws: 1, palm: false, palmUnlocked: [], plus: false, remind: null, notes: {}, fb: {}, chat: {}, chatConsent: false, chatUsed: {}, chatBonus: {}, tarot: {}, offset: 0, bridging: false, pwSeen: false, sketchConsent: false });
let S = (() => { try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return defaults(); } })();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
L.zh = S.lang === 'zh';
const UI = { tab: 'today', stack: [], draft: {}, qi: 0, flash: null, dismissed: {} };
// 1.0.0: monetization is split out to 1.0.1 — every gate is open and all paywall/ad UI is hidden.
// Append ?m101 to the URL to preview the 1.0.1 paywalled behaviour.
const MONETIZATION = /[?&]m101\b/.test(location.href);
const plus = () => !MONETIZATION || S.plus;
const realToday = () => { const n = new Date(); return epochDay(n.getFullYear(), n.getMonth() + 1, n.getDate()); };
const today = () => realToday() + S.offset;
const tzMin = () => -new Date().getTimezoneOffset();
const meBirth = () => S.me && birth(epochDay(S.me.y, S.me.m, S.me.d), S.me.minutes != null ? (S.me.minutes - tzMin()) / 60 : null);
const personBirth = p => birth(epochDay(p.y, p.m, p.d));
const person = id => S.people.find(p => p.id === id);
const romantic = rel => ['Crush', 'Partner', 'Ex'].includes(rel);
const comparable = rel => rel !== 'Family';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ageOK = (y, m, d) => { const n = new Date(); let a = n.getFullYear() - y; if (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) a--; return a >= 18; };
const validDate = (y, m, d) => { if (!y || !m || !d) return false; const f = fromEpoch(epochDay(y, m, d)); return f.y === +y && f.m === +m && f.d === +d && epochDay(y, m, d) <= realToday(); };
const sketchReady = () => S.sketch && Date.now() - S.sketchAt > 9000;

const IC = {
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  brush: 'M4 20c3 0 4-1 4-3a2.5 2.5 0 0 1 5 0c0 2-1 3-3 3H4zM12 14L20 4',
  hand: 'M8 13V6a1.5 1.5 0 0 1 3 0v5m0-6.5a1.5 1.5 0 0 1 3 0V11m0-4a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.5-1.5L8 14',
  chat: 'M4 5h16v11H9l-5 4V5z',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  block: 'M5.6 5.6l12.8 12.8M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',
  cal: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
  moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  addp: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-4 3-6 7-6M18 8v6M15 11h6',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z',
  cards: 'M7 4h10v16H7zM3 7v11M21 7v11',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  play: 'M8 5l11 7-11 7z',
  note: 'M5 4h14v16H5zM8 9h8M8 13h5',
  flag: 'M6 21V4h11l-2 4 2 4H6',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  edit: 'M4 20l4-1L19 8l-3-3L5 16z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  family: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c4 0 8 1 8 5',
  work: 'M4 8h16v11H4zM9 8V5h6v3',
  self: 'M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 21l2-7h10l2 7M8 14l4-3 4 3',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
};
const ico = (n, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const btn = (label, a, v = '', o = {}) => `<button class="btn ${o.cls || ''}" data-a="${a}" data-v="${esc(v)}" ${o.gate ? `data-gate="${o.gate}"` : ''} ${o.off ? 'disabled' : ''}>${o.icon ? ico(o.icon, 18) : ''}${label}</button>`;
const link = (label, a, v = '', cls = '') => `<button class="link ${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const eyebrow = (s, c) => `<div class="eyebrow" ${c ? `style="color:${c}"` : ''}>${s}</div>`;
const backRow = (label, a = 'back') => `<div class="back" data-a="${a}"><div class="ibtn">${ico('back')}</div><span>${label}</span></div>`;
const chip = (label, a, v, on) => `<span class="chip ${on ? 'on' : ''}" data-a="${a}" data-v="${esc(v)}">${label}</span>`;
const pill = (s, c = '') => `<span class="pill ${c}">${s}</span>`;
const opt = (title, sub, a, v, on, icon) => `<div class="opt ${on ? 'on' : ''}" data-a="${a}" data-v="${esc(v)}">${icon ? `<div class="ic">${ico(icon)}</div>` : ''}<div class="grow"><div class="strong">${title}</div>${sub ? `<div class="small">${sub}</div>` : ''}</div><div class="radio"></div></div>`;
const legalLine = () => `<div class="legal">${t('For reflection and entertainment. Not a prediction, and not medical, legal or financial advice.', '供自我观察和娱乐，不预测事件，也不构成医疗、法律或财务建议。')}</div>`;

function dateSelects(prefix, d, noDay = false) {
  const yNow = new Date().getFullYear();
  const mo = (L.zh ? Array.from({ length: 12 }, (_, i) => `${i + 1}月`) : MON).map((m, i) => `<option value="${i + 1}" ${+d[prefix + 'm'] === i + 1 ? 'selected' : ''}>${m}</option>`).join('');
  const dy = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${+d[prefix + 'd'] === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('');
  const yr = Array.from({ length: 90 }, (_, i) => `<option value="${yNow - 14 - i}" ${+d[prefix + 'y'] === yNow - 14 - i ? 'selected' : ''}>${yNow - 14 - i}</option>`).join('');
  return `<div class="sel3" ${noDay ? 'style="grid-template-columns:1fr 1fr"' : ''}><div><div class="cap">${t('Month', '月')}</div><select class="sel" data-f="${prefix}m"><option value="">${t('Month', '月')}</option>${mo}</select></div>
  ${noDay ? '' : `<div><div class="cap">${t('Day', '日')}</div><select class="sel" data-f="${prefix}d"><option value="">${t('Day', '日')}</option>${dy}</select></div>`}
  <div><div class="cap">${t('Year', '年')}</div><select class="sel" data-f="${prefix}y"><option value="">${t('Year', '年')}</option>${yr}</select></div></div>`;
}

// SVG widgets
function ring(pctv, labelTxt, color, size = 92) {
  const r = size / 2 - 7, c = 2 * Math.PI * r;
  return `<div style="text-align:center"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c * pctv / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="#f4eeff" font-size="${size / 3.2}" font-family="Fraunces,serif">${pctv}</text></svg><div class="small" style="margin-top:-2px">${labelTxt}</div></div>`;
}
function twoBodies(closeness, weather, w = 118) {
  const r = 24, mid = w / 2, d = weather === 'EVEN' ? 2 * r : 64 - 44 * closeness + (weather === 'TENSE' ? 10 : 0), x1 = mid - d / 2, x2 = mid + d / 2;
  const extra = weather === 'EASY' ? `<clipPath id="cp"><circle cx="${x1}" cy="30" r="${r}"/></clipPath><circle cx="${x2}" cy="30" r="${r}" fill="#EBC883" clip-path="url(#cp)" opacity=".85"/>`
    : weather === 'EVEN' ? `<defs><radialGradient id="eg"><stop offset="0%" stop-color="rgba(201,194,232,.30)"/><stop offset="100%" stop-color="rgba(201,194,232,0)"/></radialGradient></defs><circle cx="${mid}" cy="30" r="${r * 0.55}" fill="url(#eg)"/>`
      : `<path d="M${mid - 4} 20l4 8-4 4 5 8" stroke="#F2876B" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return `<svg width="${w}" height="60" viewBox="0 0 ${w} 60"><circle cx="${x1}" cy="30" r="${r}" fill="rgba(148,131,255,.28)" stroke="#F4EEFF" stroke-width="1.4"/><circle cx="${x2}" cy="30" r="${r}" fill="rgba(238,143,180,.28)" stroke="#F4EEFF" stroke-width="1.4"/>${extra}</svg>`;
}
function moonSVG(size, lit, waxing) {
  const r = size / 2 - 2, c = size / 2, rx = Math.abs(1 - 2 * lit) * r;
  const sweep = lit > 0.5 ? 1 : 0;
  const path = lit < 0.015 ? '' : `<path d="M${c} ${c - r}A${r} ${r} 0 0 1 ${c} ${c + r}A${rx} ${r} 0 0 ${sweep} ${c} ${c - r}Z" fill="#E9DDB4" ${waxing ? '' : `transform="translate(${size} 0) scale(-1 1)"`}/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="#1d1940" stroke="rgba(235,200,131,.35)"/>${path}</svg>`;
}
function wheel(b, size = 300) {
  const c = size / 2, R = c - 6, ang = lon => Math.PI + (lon * Math.PI) / 180, P = (lon, rr) => [c + rr * Math.cos(ang(lon)), c - rr * Math.sin(ang(lon))];
  let s = `<svg viewBox="0 0 ${size} ${size}" width="100%"><circle cx="${c}" cy="${c}" r="${R}" fill="rgba(20,16,50,.7)" stroke="rgba(235,200,131,.5)"/><circle cx="${c}" cy="${c}" r="${R - 30}" fill="none" stroke="rgba(235,200,131,.3)"/><circle cx="${c}" cy="${c}" r="${R - 78}" fill="none" stroke="rgba(255,255,255,.08)"/>`;
  for (let i = 0; i < 12; i++) { const [x1, y1] = P(i * 30, R), [x2, y2] = P(i * 30, R - 30), [gx, gy] = P(i * 30 + 15, R - 15); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(235,200,131,.35)"/><text x="${gx}" y="${gy}" fill="#EBC883" font-size="14" text-anchor="middle" dominant-baseline="middle">${signGlyph(i)}</text>`; }
  const colors = { SUN: '#EBC883', MOON: '#C9C2E8', VENUS: '#EE8FB4', MARS: '#F2876B' };
  BODIES.forEach((bd, k) => { const [x, y] = P(b.pos[bd], R - 52 - (k % 2) * 14); s += `<circle cx="${x}" cy="${y}" r="11" fill="#0c0a20" stroke="${colors[bd]}"/><text x="${x}" y="${y}" fill="${colors[bd]}" font-size="12" text-anchor="middle" dominant-baseline="middle">${BODY_GLYPH[bd]}︎</text>`; });
  return s + '</svg>';
}
function toast(msg) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.getElementById('phone').appendChild(el); setTimeout(() => el.remove(), 2600);
}
const sunImg = i => `assets/zodiac_${signKey(i).toLowerCase()}.jpg`;
const meName = () => (S.me && S.me.name) || '';
const hour = () => new Date().getHours();
const lineOf = (p, r) => fullText(r, p, p.id);
