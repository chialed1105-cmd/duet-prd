// Port of the Kotlin engine (Ephemeris, ReadingEngine, Insights, Copy, Situations, Soulmate).
// Same formulas as app/src/main/java/com/duet/app/engine/. Dates are epoch days (UTC).
const L = { zh: false };
const t = (en, zh) => (L.zh ? zh : en);
const RAD = Math.PI / 180;
const sinD = x => Math.sin(x * RAD), cosD = x => Math.cos(x * RAD), atan2D = (y, x) => Math.atan2(y, x) / RAD;
const norm = d => d - 360 * Math.floor(d / 360);
const separation = (a, b) => { const d = norm(a - b); return d > 180 ? 360 - d : d; };
const mod = (a, n) => ((a % n) + n) % n;

const BODIES = ['SUN', 'MOON', 'VENUS', 'MARS'];
const BODY_LABEL = { SUN: ['Sun', '太阳'], MOON: ['Moon', '月亮'], VENUS: ['Venus', '金星'], MARS: ['Mars', '火星'] };
const bodyLabel = b => t(...BODY_LABEL[b]);
const BODY_GLYPH = { SUN: '☉', MOON: '☽', VENUS: '♀', MARS: '♂' };
const SIGNS = [
  ['ARIES', 'Aries', '白羊座', 'FIRE'], ['TAURUS', 'Taurus', '金牛座', 'EARTH'], ['GEMINI', 'Gemini', '双子座', 'AIR'],
  ['CANCER', 'Cancer', '巨蟹座', 'WATER'], ['LEO', 'Leo', '狮子座', 'FIRE'], ['VIRGO', 'Virgo', '处女座', 'EARTH'],
  ['LIBRA', 'Libra', '天秤座', 'AIR'], ['SCORPIO', 'Scorpio', '天蝎座', 'WATER'], ['SAGITTARIUS', 'Sagittarius', '射手座', 'FIRE'],
  ['CAPRICORN', 'Capricorn', '摩羯座', 'EARTH'], ['AQUARIUS', 'Aquarius', '水瓶座', 'AIR'], ['PISCES', 'Pisces', '双鱼座', 'WATER'],
];
const signIdx = lon => Math.floor(norm(lon) / 30) % 12;
const signKey = i => SIGNS[i][0];
const signLabel = i => t(SIGNS[i][1], SIGNS[i][2]);
const signElement = i => SIGNS[i][3];
const signGlyph = i => '♈♉♊♋♌♍♎♏♐♑♒♓'[i] + '\uFE0E';

const epochDay = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 86400000);
const fromEpoch = e => { const d = new Date(e * 86400000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay() }; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DOWZ = ['日', '一', '二', '三', '四', '五', '六'];
const dShort = e => { const f = fromEpoch(e); return L.zh ? `${f.m}月${f.d}日` : `${MON[f.m - 1]} ${f.d}`; };
const dLong = e => { const f = fromEpoch(e); return L.zh ? `${f.m}月${f.d}日 星期${DOWZ[f.dow]}` : `${DOW[f.dow]}, ${MONTH[f.m - 1]} ${f.d}`; };
const dWeek = e => { const f = fromEpoch(e); return L.zh ? `${f.m}月${f.d}日 周${DOWZ[f.dow]}` : `${DOW[f.dow].slice(0, 3)}, ${MON[f.m - 1]} ${f.d}`; };

const dayNumber = (e, hourUt = 12) => e + 2440587.5 + hourUt / 24 - 2451543.5;
function kepler(M, e) {
  const m = norm(M);
  let E = m + (e / RAD) * sinD(m) * (1 + e * cosD(m));
  for (let i = 0; i < 8; i++) E -= (E - (e / RAD) * sinD(E) - m) / (1 - e * cosD(E));
  return E;
}
function sunState(d) {
  const w = 282.9404 + 4.70935e-5 * d, e = 0.016709 - 1.151e-9 * d, m = norm(356.047 + 0.9856002585 * d);
  const E = kepler(m, e), xv = cosD(E) - e, yv = Math.sqrt(1 - e * e) * sinD(E);
  return { lon: norm(atan2D(yv, xv) + w), r: Math.hypot(xv, yv), M: m, w };
}
function moonLon(d) {
  const n = 125.1228 - 0.0529538083 * d, i = 5.1454, w = 318.0634 + 0.1643573223 * d, a = 60.2666, e = 0.0549;
  const m = norm(115.3654 + 13.0649929509 * d), E = kepler(m, e);
  const xv = a * (cosD(E) - e), yv = a * Math.sqrt(1 - e * e) * sinD(E), v = atan2D(yv, xv), r = Math.hypot(xv, yv);
  const xh = r * (cosD(n) * cosD(v + w) - sinD(n) * sinD(v + w) * cosD(i));
  const yh = r * (sinD(n) * cosD(v + w) + cosD(n) * sinD(v + w) * cosD(i));
  let lon = atan2D(yh, xh);
  const s = sunState(d), ms = s.M, ls = ms + s.w, lm = m + w + n, dd = lm - ls, f = lm - n;
  lon += -1.274 * sinD(m - 2 * dd) + 0.658 * sinD(2 * dd) - 0.186 * sinD(ms) - 0.059 * sinD(2 * m - 2 * dd) - 0.057 * sinD(m - 2 * dd + ms) +
    0.053 * sinD(m + 2 * dd) + 0.046 * sinD(2 * dd - ms) + 0.041 * sinD(m - ms) - 0.035 * sinD(dd) - 0.031 * sinD(m + ms) -
    0.015 * sinD(2 * f - 2 * dd) + 0.011 * sinD(m - 4 * dd);
  return norm(lon);
}
function planetLon(d, n, i, w, a, e, m) {
  const E = kepler(m, e), xv = a * (cosD(E) - e), yv = a * Math.sqrt(1 - e * e) * sinD(E), v = atan2D(yv, xv), r = Math.hypot(xv, yv);
  const xh = r * (cosD(n) * cosD(v + w) - sinD(n) * sinD(v + w) * cosD(i));
  const yh = r * (sinD(n) * cosD(v + w) + cosD(n) * sinD(v + w) * cosD(i));
  const s = sunState(d);
  return norm(atan2D(yh + s.r * sinD(s.lon), xh + s.r * cosD(s.lon)));
}
function longitude(b, d) {
  if (b === 'SUN') return sunState(d).lon;
  if (b === 'MOON') return moonLon(d);
  if (b === 'VENUS') return planetLon(d, 76.6799 + 2.4659e-5 * d, 3.3946 + 2.75e-8 * d, 54.891 + 1.38374e-5 * d, 0.72333, 0.006773 - 1.302e-9 * d, 48.0052 + 1.6021302244 * d);
  return planetLon(d, 49.5574 + 2.11081e-5 * d, 1.8497 - 1.78e-8 * d, 286.5016 + 2.92961e-5 * d, 1.523688, 0.093405 + 2.516e-9 * d, 18.6021 + 0.5240207766 * d);
}
const _posCache = new Map();
function positions(e, hourUt = 12) {
  const k = e + '/' + hourUt;
  if (!_posCache.has(k)) { const d = dayNumber(e, hourUt); const o = {}; BODIES.forEach(b => (o[b] = longitude(b, d))); _posCache.set(k, o); }
  return _posCache.get(k);
}
const PHASES = ['New moon', 'Waxing crescent moon', 'First quarter moon', 'Waxing gibbous moon', 'Full moon', 'Waning gibbous moon', 'Last quarter moon', 'Waning crescent moon'];
const PHASES_ZH = ['新月', '蛾眉月', '上弦月', '盈凸月', '满月', '亏凸月', '下弦月', '残月'];
const phaseLabel = p => t(p, PHASES_ZH[PHASES.indexOf(p)]);
function moonPhase(e) {
  const p = positions(e), el = norm(p.MOON - p.SUN);
  const i = el < 22.5 || el >= 337.5 ? 0 : el < 67.5 ? 1 : el < 112.5 ? 2 : el < 157.5 ? 3 : el < 202.5 ? 4 : el < 247.5 ? 5 : el < 292.5 ? 6 : 7;
  return PHASES[i];
}

// Birth: {epoch, hourUt|null}
function birth(epoch, hourUt = null) {
  const pos = positions(epoch, hourUt ?? 12);
  return { epoch, hourUt, pos, sun: signIdx(pos.SUN), moon: signIdx(pos.MOON) };
}
const place = lon => { const w = norm(lon) % 30, deg = Math.floor(w), min = Math.floor((w - deg) * 60); return `${signLabel(signIdx(lon))} ${deg}°${String(min).padStart(2, '0')}′`; };

// Aspects and readings
const KINDS = [
  { k: 'CONJUNCTION', angle: 0, en: 'meets', zh: '合相', soft: null }, { k: 'SEXTILE', angle: 60, en: 'supports', zh: '六分相', soft: true },
  { k: 'SQUARE', angle: 90, en: 'squares', zh: '四分相', soft: false }, { k: 'TRINE', angle: 120, en: 'flows with', zh: '三分相', soft: true },
  { k: 'OPPOSITION', angle: 180, en: 'opposes', zh: '对分相', soft: false },
];
const kindVerb = k => t(k.en, k.zh);
const kindNoun = k => t(k.k.toLowerCase(), k.zh);
const maxOrb = tr => (tr === 'MOON' ? 6 : 4);
const transitWeight = tr => ({ MOON: 1, VENUS: 0.8, MARS: 0.8, SUN: 0.6 }[tr]);
const signedWeight = (tr, kind) => (kind.soft === true ? 1 : kind.soft === false ? -1 : tr === 'MARS' ? -0.8 : 0.9);
function aspects(e, you, them) {
  const sky = positions(e), out = [];
  [['YOU', you], ['THEM', them]].forEach(([owner, b]) => {
    BODIES.forEach(tr => BODIES.forEach(na => {
      const sep = separation(sky[tr], b.pos[na]);
      KINDS.forEach(kind => {
        const orb = Math.abs(sep - kind.angle), lim = maxOrb(tr);
        if (orb <= lim) {
          const share = owner === 'YOU' ? 0.35 : 1;
          const strength = transitWeight(tr) * (1 - orb / lim) * share;
          out.push({ transit: tr, natal: na, owner, kind, orb, weight: signedWeight(tr, kind) * strength });
        }
      });
    }));
  });
  return out;
}
const ELEM = ['FIRE', 'EARTH', 'AIR', 'WATER'];
function harmony(a, b) {
  if (a === b) return 1;
  const s = [a, b].sort().join();
  if (s === ['FIRE', 'AIR'].sort().join() || s === ['EARTH', 'WATER'].sort().join()) return 0.6;
  return -0.4;
}
const baseline = (you, them) => Math.max(-1, Math.min(1, harmony(signElement(you.sun), signElement(them.sun)) * 0.6 + harmony(signElement(you.moon), signElement(them.moon)) * 0.4));
const THEMES = ['TALK', 'AFFECTION', 'SPACE', 'PACE', 'PRIDE', 'PLAN', 'PLAY', 'REPAIR'];
function themeFor(a) {
  const hard = a.weight < 0;
  if (a.transit === 'MOON') {
    if (a.natal === 'SUN') return hard ? 'PRIDE' : 'TALK';
    if (a.natal === 'MOON') return hard ? 'SPACE' : 'AFFECTION';
    if (a.natal === 'VENUS') return hard ? 'REPAIR' : 'AFFECTION';
    return hard ? 'PACE' : 'PLAY';
  }
  if (a.transit === 'VENUS') return hard ? 'REPAIR' : 'AFFECTION';
  if (a.transit === 'MARS') return hard ? (a.natal === 'MOON' ? 'SPACE' : 'PACE') : 'PLAN';
  return hard ? 'PRIDE' : 'TALK';
}
const quietTheme = el => ({ FIRE: 'PLAY', EARTH: 'PLAN', AIR: 'TALK', WATER: 'AFFECTION' }[el]);
const maxBy = (arr, f) => arr.reduce((b, x) => (b === null || f(x) > f(b) ? x : b), null);
function reading(e, you, them) {
  const list = aspects(e, you, them);
  const moonSign = signIdx(positions(e).MOON);
  const mood = harmony(signElement(moonSign), signElement(you.sun)) * 0.08 + harmony(signElement(moonSign), signElement(them.sun)) * 0.25;
  const score = list.reduce((s, a) => s + a.weight, 0) + baseline(you, them) * 0.35 + mood;
  const weather = score > 0.6 ? 'EASY' : score < -0.2 ? 'TENSE' : 'EVEN';
  const lunar = list.filter(a => a.transit === 'MOON');
  const matching = weather === 'EASY' ? lunar.filter(a => a.weight > 0) : weather === 'TENSE' ? lunar.filter(a => a.weight < 0) : lunar;
  const strongest = maxBy(matching.length ? matching : weather === 'EVEN' ? lunar : [], a => Math.abs(a.weight));
  const background = strongest || weather === 'EVEN' ? null : maxBy(list.filter(a => a.transit !== 'MOON' && a.weight > 0 === (weather === 'EASY')), a => Math.abs(a.weight));
  const closeness = Math.max(0, Math.min(1, (score + 2) / 4));
  const quiet = ELEM[(ELEM.indexOf(signElement(moonSign)) + them.moon) % 4];
  return { epoch: e, weather, theme: strongest ? themeFor(strongest) : quietTheme(quiet), score, closeness, strongest, moonSign, background };
}
const WEATHER_LABEL = { EASY: ['Easy', '顺'], EVEN: ['Even', '平'], TENSE: ['Tense', '有摩擦'] };
const weatherLabel = w => t(...WEATHER_LABEL[w]);
const WEATHER_TITLE = { EASY: ['An easy day', '今天挺顺'], EVEN: ['A steady day', '今天平平稳稳'], TENSE: ['A touchy day', '今天容易有摩擦'] };
const weatherTitle = w => t(...WEATHER_TITLE[w]);
const WEATHER_COLOR = { EASY: '#7FD6C2', EVEN: '#EBC883', TENSE: '#F2876B' };

function effect(natal, soft) {
  if (soft) return { SUN: t('more open and ready to say things', '更放得开，有话愿意说'), MOON: t('calmer and easier to read', '情绪更平和，也更好懂'), VENUS: t('more willing to come closer', '更愿意靠近、示好'), MARS: t('more willing to make the first move', '更愿意主动') }[natal];
  return { SUN: t('prouder and quicker to dig in', '更要面子，容易较真'), MOON: t('more sensitive and prone to overthinking', '更敏感，容易想多'), VENUS: t('more in need of attention and quick to feel overlooked', '更需要被在乎，容易觉得被冷落'), MARS: t('more impatient and quicker to snap', '更急，容易冲') }[natal];
}
function whyPlain(r, name) {
  const a = r.strongest || r.background;
  if (!a) return { EVEN: t('The sky is quiet today. Nothing is pushing the two of you either way.', '今天星象很安静，没有什么在特别推着你们。'), EASY: t('The overall mood today is kind to both of you.', '今天整体的气氛，对你们俩都友好。'), TENSE: t('The overall mood today sits awkwardly with both of you.', '今天整体的气氛，让你们俩都有点别扭。') }[r.weather];
  const who = a.owner === 'YOU' ? t('you', '你') : name, soft = a.weight > 0;
  return r.strongest ? t(`Today's ${bodyLabel(a.transit)} leaves ${who} ${effect(a.natal, soft)}.`, `今天的${bodyLabel(a.transit)}让${who}${effect(a.natal, soft)}。`)
    : t(`These days ${bodyLabel(a.transit)} leaves ${who} ${effect(a.natal, soft)}.`, `这几天的${bodyLabel(a.transit)}让${who}${effect(a.natal, soft)}。`);
}
function evidence(r, you, them, name) {
  const a = r.strongest || r.background; if (!a) return null;
  const sky = positions(r.epoch)[a.transit], natal = (a.owner === 'YOU' ? you : them).pos[a.natal], off = a.orb.toFixed(1);
  return t(`${BODY_GLYPH[a.transit]} ${place(sky)} · ${kindNoun(a.kind)} · ${a.owner === 'YOU' ? 'your' : name + "'s"} ${BODY_GLYPH[a.natal]} ${place(natal)} · ${off}° from exact`,
    `${BODY_GLYPH[a.transit]} ${place(sky)} · ${kindNoun(a.kind)} · ${a.owner === 'YOU' ? '你的' : name + '的'} ${BODY_GLYPH[a.natal]} ${place(natal)} · 差 ${off}°`);
}
function whyAstro(r, name) {
  const a = r.strongest || (r.background && (() => {
    const b = r.background, whose = b.owner === 'YOU' ? t('your', '你的') : t(`${name}'s`, `${name}的`);
    return { __bg: t(`${bodyLabel(b.transit)} ${kindVerb(b.kind)} ${whose} ${bodyLabel(b.natal)} this week. The Moon adds nothing sharp today.`, `这一周${bodyLabel(b.transit)}和${whose}${bodyLabel(b.natal)}成${kindVerb(b.kind)}。今天月亮没有添什么明显的变化。`) };
  })());
  if (a && a.__bg) return a.__bg;
  const ms = signLabel(r.moonSign);
  if (!a) return { EVEN: t(`No close aspects today. The Moon in ${ms} sets a quiet tone.`, `今天没有紧密的相位。月亮在${ms}，整体比较安静。`), EASY: t(`No single aspect stands out. Your two charts sit easily with the Moon in ${ms}.`, `没有哪个相位特别突出。月亮在${ms}，和你们两个人的星盘都合得来。`), TENSE: t(`No single aspect stands out. The Moon in ${ms} rubs against both of your charts.`, `没有哪个相位特别突出。月亮在${ms}，和你们两个人的星盘都有点别扭。`) }[r.weather];
  const whose = a.owner === 'YOU' ? t('your', '你的') : t(`${name}'s`, `${name}的`);
  return t(`Today's ${bodyLabel(a.transit)} ${kindVerb(a.kind)} ${whose} ${bodyLabel(a.natal)}`, `今天的${bodyLabel(a.transit)}和${whose}${bodyLabel(a.natal)}成${kindVerb(a.kind)}`);
}

// Copy
// Same weather and theme on two days running gave the same line twice. Odd days read the second wording.
const LINE_ALT = {
  En: { EASY: { TALK: "Say the thing you've been saving.", AFFECTION: 'Close is easy today.', SPACE: 'Room to breathe, still close.', PACE: 'Same rhythm today.', PRIDE: 'Easy to give credit.', PLAN: 'Good day to plan together.', PLAY: 'Room for something fun.', REPAIR: 'A gentle day to mend things.' },
    EVEN: { TALK: 'Fewer words, clearer meaning.', AFFECTION: 'Small gestures count today.', SPACE: 'Let them come to you.', PACE: 'Meet them halfway.', PRIDE: 'Let the small stuff go.', PLAN: 'No big changes today.', PLAY: 'Lighten the mood first.', REPAIR: 'Leave it for another day.' },
    TENSE: { TALK: 'Say less, mean it more.', AFFECTION: 'Patience over pressure.', SPACE: 'A little distance helps.', PACE: "Don't rush them.", PRIDE: "Being right isn't the point.", PLAN: 'Double-check before you commit.', PLAY: 'Jokes can land wrong today.', REPAIR: 'Old arguments stay closed.' } },
  Zh: { EASY: { TALK: '憋着的那句话，今天可以说了。', AFFECTION: '今天靠近很自然。', SPACE: '各有空间，心还挨着。', PACE: '今天节奏合拍。', PRIDE: '今天夸对方不费劲。', PLAN: '适合一起定计划。', PLAY: '留点时间玩一玩。', REPAIR: '适合把裂缝补一补。' },
    EVEN: { TALK: '话少一点，意思清楚一点。', AFFECTION: '今天小动作就够了。', SPACE: '等对方自己靠过来。', PACE: '往中间走一步。', PRIDE: '小事就算了。', PLAN: '今天别做大调整。', PLAY: '先把气氛弄轻松。', REPAIR: '留到改天再说。' },
    TENSE: { TALK: '少说，但说到点上。', AFFECTION: '耐心比逼问管用。', SPACE: '隔开一点反而好。', PACE: '别催对方。', PRIDE: '争对错没意义。', PLAN: '答应之前再确认一遍。', PLAY: '今天玩笑容易开过头。', REPAIR: '旧账今天别翻。' } },
};
const pickC = (opts, e, key, salt) => opts[mod(e * 31 + key * 17 + salt * 7, opts.length)];
function copyText(r, name, pairKey) {
  const z = L.zh ? 'Zh' : 'En', fill = s => s.replace(/\{n\}/g, name);
  return {
    line: (mod(r.epoch, 2) ? LINE_ALT[z] : COPY['line' + z])[r.weather][r.theme],
    between: fill(pickC(COPY['between' + z][r.theme][r.weather], r.epoch, pairKey, 1)),
    doThis: pickC(COPY['doThis' + z][r.theme], r.epoch, pairKey, 2),
    skip: pickC(COPY['skip' + z][r.theme], r.epoch, pairKey, 3),
  };
}
function advice(rel, r, pairKey) {
  const a = COPY.sit[rel] && COPY.sit[rel][r.weather]; if (!a) return null;
  const th = THEMES.indexOf(r.theme), i = mod(r.epoch * 31 + pairKey * 17 + th * 5, 3), j = mod(r.epoch * 13 + pairKey * 7 + th * 3, 3);
  return L.zh ? [a[1][i], a[3][j]] : [a[0][i], a[2][j]];
}
function fullText(r, person, pairKey) {
  const base = copyText(r, person.name, pairKey), ad = advice(person.rel, r, pairKey);
  return ad ? { ...base, doThis: ad[0], skip: ad[1] } : base;
}
const selfLine = ms => COPY['selfLines' + (L.zh ? 'Zh' : 'En')][signKey(ms)];
function baselineText(you, them) {
  const tone = baseline(you, them);
  const body = tone > 0.5 ? t('You tend to understand each other without much translation. The risk is taking that ease for granted.', '你们不用多解释就能懂对方。要小心的是把这份省心当成理所当然。')
    : tone > 0 ? t('You come at things from different sides and usually meet in the middle. It works when you say what you need.', '你们看事情的角度不同，通常能各让一步。前提是把自己要什么说出来。')
      : t('You are built differently, and that is the pull and the friction both. Patience does more here than persuasion.', '你们是两种人，吸引和摩擦都来自这里。在这段关系里，耐心比讲道理管用。');
  return t(`${signLabel(you.sun)} and ${signLabel(them.sun)}. ${body}`, `${signLabel(you.sun)}和${signLabel(them.sun)}。${body}`);
}
function starters(rel) {
  if (rel === 'Partner') return [t('Why does it feel distant lately?', '最近为什么感觉有点疏远？'), t('How do I bring it up without a fight?', '怎么开口才不会吵起来？'), t('What should I avoid today?', '今天该避开什么？')];
  if (rel === 'Ex') return [t('Should I reach out today?', '今天要不要联系对方？'), t("Why can't I let it go?", '我为什么放不下？'), t('What would help me move on?', '做什么能让我往前走？')];
  if (rel === 'Crush') return [t('Should I text first?', '我该先发消息吗？'), t('What does a slow reply usually mean?', '回得慢，通常是怎么回事？'), t('Is today a good day to ask them out?', '今天适合约对方吗？')];
  return [t('Should I text first?', '我该先发消息吗？'), t('Why does it feel distant?', '为什么感觉有点疏远？'), t('What should I avoid today?', '今天该避开什么？')];
}

// Insights
function transitScore(e, b, trs, nas) {
  const sky = positions(e); let total = 0;
  trs.forEach(tr => nas.forEach(na => {
    const sep = separation(sky[tr], b.pos[na]);
    KINDS.forEach(k => { const orb = Math.abs(sep - k.angle), lim = tr === 'MOON' ? 7 : 5; if (orb <= lim) total += (k.soft === true ? 1 : k.soft === false ? -0.8 : 0.7) * (1 - orb / lim); });
  }));
  return total;
}
const toPercent = (raw, e, salt) => Math.max(28, Math.min(97, Math.round(62 + raw * 16 + (mod(e * 37 + salt * 11, 9) - 4))));
function dayScores(e, b) {
  return { love: toPercent(transitScore(e, b, ['VENUS', 'MOON'], ['VENUS', 'MOON']), e, 1), energy: toPercent(transitScore(e, b, ['MARS', 'SUN'], ['MARS', 'SUN']), e, 2), focus: toPercent(transitScore(e, b, ['SUN', 'MOON'], ['SUN', 'MARS']), e, 3) };
}
function natalLink(a, ba, b, bb) {
  const sep = separation(a.pos[ba], b.pos[bb]); let best = 0;
  KINDS.forEach(k => { const orb = Math.abs(sep - k.angle); if (orb <= 9) { const v = (k.soft === true ? 1 : k.soft === false ? -0.6 : 0.9) * (1 - orb / 9); if (Math.abs(v) > Math.abs(best)) best = v; } });
  const ea = signElement(signIdx(a.pos[ba])), eb = signElement(signIdx(b.pos[bb]));
  const s = [ea, eb].sort().join();
  const el = ea === eb ? 0.5 : s === ['FIRE', 'AIR'].sort().join() || s === ['EARTH', 'WATER'].sort().join() ? 0.3 : -0.2;
  return best + el;
}
const pct = (...l) => Math.max(35, Math.min(98, Math.round(64 + (l.reduce((a, b) => a + b, 0) / l.length) * 26)));
function compatibility(you, them, romantic = true) {
  const talk = pct(natalLink(you, 'SUN', them, 'SUN'), natalLink(you, 'MOON', them, 'SUN'), natalLink(you, 'SUN', them, 'MOON'));
  const aff = pct(natalLink(you, 'VENUS', them, 'MOON'), natalLink(you, 'MOON', them, 'VENUS'), natalLink(you, 'VENUS', them, 'VENUS'));
  const pas = pct(natalLink(you, 'VENUS', them, 'MARS'), natalLink(you, 'MARS', them, 'VENUS'), natalLink(you, 'MARS', them, 'MARS'));
  const stab = pct(natalLink(you, 'MOON', them, 'MOON'), natalLink(you, 'SUN', them, 'SUN'));
  const note = (p, h, m, l) => (p >= 78 ? h : p >= 58 ? m : l);
  const dims = [
    { name: t('Communication', '沟通'), percent: talk, note: note(talk, t('You tend to get each other quickly.', '你们通常一点就通。'), t('You meet in the middle when you both explain.', '各自多解释一句，就能说到一块去。'), t('You speak different dialects. Go slower.', '你们说话的方式不太一样，放慢一点。')) },
    { name: romantic ? t('Affection', '亲密') : t('Warmth', '亲近'), percent: aff, note: note(aff, t('Warmth flows without much effort.', '不用刻意，温情自然就有。'), t('Affection is there and needs saying out loud.', '感情是有的，只是需要说出口。'), t('You show care in different ways. Name yours.', '你们表达在乎的方式不同，把你的那种说出来。')) },
    { name: romantic ? t('Passion', '吸引力') : t('Energy together', '合拍'), percent: pas, note: romantic
      ? note(pas, t('Strong pull between you.', '你们之间的吸引很强。'), t('The spark comes and goes with the day.', '火花时有时无，看当天的状态。'), t('Chemistry builds slowly here, if at all.', '化学反应来得慢，也可能不明显。'))
      : note(pas, t('You get each other going. Things happen when you are together.', '你们凑在一起很容易来劲，事情说干就干。'), t('Some days you click, some days you are out of step.', '有时一拍即合，有时各走各的节奏。'), t('You move at different speeds. Agree on the pace first.', '你们做事的节奏不一样，先把步调说好。')) },
    { name: t('Stability', '稳定'), percent: stab, note: note(stab, t('You steady each other.', '你们能让彼此安定下来。'), t('Steady enough, with the odd wobble.', '大体稳定，偶尔有点小波动。'), t('Your rhythms differ. Routines help.', '你们的节奏不同，固定的相处习惯会有帮助。')) },
  ];
  const overall = Math.round(dims.reduce((s, d) => s + d.percent, 0) / 4);
  const headline = overall >= 80 ? t('A naturally easy match', '天生就合拍') : overall >= 68 ? t('Good ground to build on', '底子不错，值得经营') : overall >= 55 ? t('Different, in a workable way', '不一样，但磨合得来') : t('A match that asks for patience', '这段关系需要多些耐心');
  return { overall, dims, headline };
}
const bodyTitle = b => ({ SUN: t('Your core self', '你的内核'), MOON: t('Your emotional world', '你的情绪世界'), VENUS: t('How you love', '你怎么去爱'), MARS: t('How you act', '你怎么行动') }[b]);
const bodyLead = b => ({ SUN: t('At heart you are', '骨子里的你'), MOON: t('You feel safe when life is', '让你安心的生活是'), VENUS: t('In love you are', '在感情里你'), MARS: t('When you go after something you are', '想要一样东西时你') }[b]);
const signTrait = i => t(...TRAIT[signKey(i)]);
const placements = b => {
  const seen = {};
  return BODIES.map(body => {
    const lon = b.pos[body], si = signIdx(lon);
    let text = bodyLead(body) + (L.zh ? '' : ' ') + signTrait(si);
    if (seen[si] != null) text += (L.zh ? '' : ' ') + t(`With your ${bodyLabel(seen[si])} and ${bodyLabel(body)} both in ${signLabel(si)}, this side of you runs twice as deep.`, `你的${bodyLabel(seen[si])}和${bodyLabel(body)}都落在${signLabel(si)}，这个特质在你身上是双倍的。`);
    if (seen[si] == null) seen[si] = body;
    return { body, sign: si, degree: Math.floor(lon % 30), title: bodyTitle(body), text };
  });
};
const card = i => { const d = DECK[i]; return { n: d[0], name: t(d[1], d[4]), meaning: t(d[2], d[5]), advice: t(d[3], d[6]) }; };
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function dailyDraw(e, seed, redraw = 0) {
  const rnd = mulberry(e * 1000003 + seed * 7919 + redraw * 104729), a = [...Array(22).keys()];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3).map(card);
}
function moonDay(e) {
  const p = positions(e), el = norm(p.MOON - p.SUN);
  return { epoch: e, lit: (1 - Math.cos(el * RAD)) / 2, waxing: el < 180, phase: moonPhase(e), sign: signIdx(p.MOON) };
}
function nextPhase(start, phase) {
  const target = phase === 'Full moon' ? 180 : 0;
  const ft = e => { const p = positions(e); return norm(norm(p.MOON - p.SUN) - target); };
  let prev = ft(start);
  for (let i = 1; i <= 62; i++) { const day = start + i, cur = ft(day); if (cur < prev) { const pick = 360 - prev < cur ? day - 1 : day; if (pick > start) return pick; } prev = cur; }
  return null;
}
const moonNote = p => ({ 'New moon': t('A blank page. Good for naming what you want next.', '一张白纸。适合想清楚接下来要什么。'), 'Waxing crescent moon': t('Early days. Take one small step and let it be small.', '刚开头。迈一小步就好，小也没关系。'), 'First quarter moon': t('A push is needed. Decide and move.', '需要推一把。定下来，然后动手。'), 'Waxing gibbous moon': t('Nearly there. Adjust, do not start over.', '快到了。微调就行，别推倒重来。'), 'Full moon': t('Everything is lit up. Feelings run high, so go gently.', '什么都被照亮了。情绪容易上头，对自己和别人都轻一点。'), 'Waning gibbous moon': t('Time to share what you have learned.', '适合把这阵子的体会讲给别人听。'), 'Last quarter moon': t('Clear something out. Finish before you begin.', '清掉一点东西。先收尾，再开新的。') }[p] || t('Rest and quiet. Let the month close.', '安静休息。让这个月慢慢收尾。'));

// Soulmate sketch
const Q = [
  { key: 'drawnTo', en: 'Who are you drawn to?', zh: '你会被谁吸引？', opts: ['Men', 'Women', 'Everyone'] },
  { key: 'age', en: 'How old do they feel?', zh: '对方感觉上', opts: ['A little younger', 'About my age', 'A little older'] },
  { key: 'vibe', en: 'Their energy is', zh: '对方的气质是', opts: ['Calm', 'Playful', 'Intense', 'Gentle'] },
  { key: 'value', en: 'What matters most in them?', zh: '你最看重对方什么？', opts: ['Humour', 'Loyalty', 'Ambition', 'Kindness'] },
  { key: 'place', en: 'Where do you picture meeting?', zh: '你想象中会在哪里遇见？', opts: ['Through friends', 'At work', 'Somewhere new', 'Online'] },
  { key: 'look', en: 'What do you picture them looking like?', zh: '你想象 TA 长什么样？', opts: ['No preference', 'East Asian', 'South Asian', 'Black', 'Latino', 'Middle Eastern', 'White'], optional: true },
];
const LABELS = { Crush: '心动的人', Partner: '伴侣', Ex: '前任', Friend: '朋友', Family: '家人', Coworker: '同事', Men: '男生', Women: '女生', Everyone: '都可以', 'A little younger': '比我小一点', 'About my age': '和我差不多', 'A little older': '比我大一点', Calm: '沉稳', Playful: '有趣爱玩', Intense: '热烈', Gentle: '温柔', Humour: '幽默', Loyalty: '忠诚', Ambition: '上进', Kindness: '善良', 'Through friends': '朋友介绍', 'At work': '工作中', 'Somewhere new': '陌生的新地方', Online: '网上', 'No preference': '不限', 'East Asian': '东亚', 'South Asian': '南亚', Black: '黑人', Latino: '拉丁裔', 'Middle Eastern': '中东', White: '白人' };
const label = k => (L.zh ? LABELS[k] || k : k);
const SIGN_TRAITS = { ARIES: ['Direct', 'Brave', 'Restless'], TAURUS: ['Steady', 'Sensual', 'Patient'], GEMINI: ['Quick-witted', 'Curious', 'Talkative'], CANCER: ['Protective', 'Tender', 'Loyal'], LEO: ['Warm', 'Proud', 'Generous'], VIRGO: ['Thoughtful', 'Precise', 'Devoted'], LIBRA: ['Graceful', 'Fair', 'Charming'], SCORPIO: ['Intense', 'Private', 'All-in'], SAGITTARIUS: ['Adventurous', 'Honest', 'Free'], CAPRICORN: ['Driven', 'Dry-humoured', 'Reliable'], AQUARIUS: ['Original', 'Independent', 'Idealistic'], PISCES: ['Dreamy', 'Kind', 'Intuitive'] };
const TRAIT_ZH = { Direct: '直接', Brave: '勇敢', Restless: '闲不住', Steady: '稳重', Sensual: '重感官', Patient: '有耐心', 'Quick-witted': '机灵', Curious: '好奇', Talkative: '健谈', Protective: '护短', Tender: '温柔', Loyal: '忠诚', Warm: '热情', Proud: '有骄傲', Generous: '大方', Thoughtful: '细心', Precise: '讲究', Devoted: '专一', Graceful: '得体', Fair: '讲公平', Charming: '有魅力', Intense: '浓烈', Private: '不轻易示人', 'All-in': '全情投入', Adventurous: '爱冒险', Honest: '坦率', Free: '自由', Driven: '有冲劲', 'Dry-humoured': '冷幽默', Reliable: '靠谱', Original: '有想法', Independent: '独立', Idealistic: '理想主义', Dreamy: '爱幻想', Kind: '善良', Intuitive: '直觉强', Funny: '有趣', Ambitious: '上进', Calm: '沉稳', Playful: '爱玩', Gentle: '温柔' };
const VIBE_ELEMENTS = { Calm: ['EARTH'], Playful: ['AIR', 'FIRE'], Intense: ['FIRE', 'WATER'], Gentle: ['WATER', 'EARTH'] };
const VALUE_SIGNS = { Humour: ['GEMINI', 'SAGITTARIUS', 'LEO', 'AQUARIUS', 'CAPRICORN'], Loyalty: ['TAURUS', 'CANCER', 'SCORPIO', 'VIRGO', 'CAPRICORN', 'LEO'], Ambition: ['ARIES', 'CAPRICORN', 'LEO', 'SCORPIO', 'VIRGO'], Kindness: ['PISCES', 'CANCER', 'LIBRA', 'TAURUS', 'VIRGO'] };
const meetingText = el => ({ FIRE: t('Somewhere with movement and noise: a trip, a game, a crowded room.', '热闹、有动静的地方：旅途中、赛场边、人多的聚会上。'), EARTH: t('Somewhere ordinary and repeated: work, a class, the same café.', '平常又反复去的地方：公司、课堂、常去的那家咖啡店。'), AIR: t("Through conversation: a friend's introduction, a group, a long thread online.", '聊着聊着认识的：朋友介绍、一个小圈子、网上聊了很久的帖子。'), WATER: t('Somewhere quiet and close: a small gathering, by water, late in the evening.', '安静、亲近的地方：小范围的聚会、水边、夜深的时候。') }[el]);
const pullText = el => ({ FIRE: t('You are drawn to people who move first and say it straight.', '你会被主动出击、有话直说的人吸引。'), EARTH: t('You are drawn to people who show up and stay.', '你会被说到做到、留得下来的人吸引。'), AIR: t('You are drawn to people you can talk to for hours.', '你会被能聊上好几个小时的人吸引。'), WATER: t('You are drawn to people who feel things as deeply as you do.', '你会被和你一样感受很深的人吸引。') }[el]);
function sketch(b, a) {
  const venus = signIdx(b.pos.VENUS), mars = signIdx(b.pos.MARS), vi = Math.max(0, Q[2].opts.indexOf(a.vibe));
  const si = (venus + 4 + (mars % 2 === 0 ? 4 : 0) + (vi >= 2 ? 2 : 0)) % 12;
  const vibeT = a.vibe, valT = { Humour: 'Funny', Loyalty: 'Loyal', Ambition: 'Ambitious' }[a.value] || 'Kind';
  const chosen = [vibeT, valT], taken = chosen.map(x => TRAIT_ZH[x] || x);
  const own = SIGN_TRAITS[signKey(si)].find(x => !chosen.includes(x) && !taken.includes(TRAIT_ZH[x] || x));
  const traits = [...chosen, own].map(x => (L.zh ? TRAIT_ZH[x] || x : x));
  return { sign: si, traits, meeting: meetingText(signElement(venus)), pull: pullText(signElement(venus)) };
}
function resemblance(you, a, them, name) {
  const sk = sketch(you, a), sun = them.sun, alike = [], unlike = []; let pts = 0;
  const elName = e => ({ FIRE: t('fire', '火象'), EARTH: t('earth', '土象'), AIR: t('air', '风象'), WATER: t('water', '水象') }[e]);
  const elWord = e => ({ FIRE: t('direct and fiery', '直接、热烈'), EARTH: t('steady and practical', '沉稳、务实'), AIR: t('light and talkative', '轻快、爱聊'), WATER: t('sensitive and deep-feeling', '敏感、细腻') }[e]);
  if (sun === sk.sign) { pts += 2; alike.push(t(`Their Sun is in ${signLabel(sun)}, the very sign you are drawn to.`, `太阳就在${signLabel(sun)}，正是最吸引你的那个星座。`)); }
  else if (signElement(sun) === signElement(sk.sign)) { pts += 1; alike.push(t(`Their Sun is in ${signLabel(sun)}, a ${elName(signElement(sun))} sign like ${signLabel(sk.sign)}, so the base note is close.`, `太阳在${signLabel(sun)}，和${signLabel(sk.sign)}同属${elName(signElement(sun))}，底色相近。`)); }
  else unlike.push(t(`Their Sun is in ${signLabel(sun)}, a different temperament from ${signLabel(sk.sign)}.`, `太阳在${signLabel(sun)}，和吸引你的${signLabel(sk.sign)}不是一个路数。`));
  const hit = ['VENUS', 'MARS', 'MOON'].find(bd => signIdx(them.pos[bd]) === sk.sign);
  if (hit) { pts += 1; alike.push(t(`Their ${bodyLabel(hit)} falls in ${signLabel(sk.sign)}.`, `${bodyLabel(hit)}落在${signLabel(sk.sign)}。`)); }
  const vibe = label(a.vibe), ve = VIBE_ELEMENTS[a.vibe] || [];
  if (ve.includes(signElement(sun)) || ve.includes(signElement(them.moon))) { pts += 1; alike.push(t(`In manner they are the "${vibe}" kind you picked.`, `气质上是你选的「${vibe}」那一类。`)); }
  else unlike.push(t(`In manner they are less "${vibe}" and more ${elWord(signElement(sun))}.`, `气质上不太是你选的「${vibe}」，更偏${elWord(signElement(sun))}。`));
  const val = label(a.value), vs = VALUE_SIGNS[a.value] || VALUE_SIGNS.Kindness;
  if (vs.includes(signKey(sun)) || vs.includes(signKey(them.moon))) { pts += 1; alike.push(t(`"${val}", which you value most, comes easily to them.`, `你最看重的「${val}」，是${name}的长项。`)); }
  else unlike.push(t(`"${val}", which you value most, is not what comes most easily to them.`, `你最看重的「${val}」，不是${name}最拿手的。`));
  const level = pts >= 3 ? 2 : pts >= 1 ? 1 : 0;
  const headline = [t(`${name} is not much like your soulmate sketch`, `${name}和你的灵魂伴侣画像不太像`), t(`${name} is partly like your soulmate sketch`, `${name}和你的灵魂伴侣画像有几分像`), t(`${name} is a lot like your soulmate sketch`, `${name}和你的灵魂伴侣画像很像`)][level];
  const note = [t('The sketch is the type you fall for, not a verdict on who suits you.', '画像说的是你容易心动的类型，不是谁适合你。'), t('Some of what draws you is there, some is not.', '吸引你的东西，对方身上有一部分。'), t('That may be why you noticed them.', '这也许就是你会注意到对方的原因。')][level];
  return { level, headline, note, alike, unlike };
}
function portraitFor(a) {
  const g = a.drawnTo === 'Women' ? 'f' : 'm', v = { Calm: 'calm', Playful: 'play', Intense: 'intense', Gentle: 'gentle' }[a.vibe] || 'calm';
  return `assets/${g}_${v}.jpg`;
}
