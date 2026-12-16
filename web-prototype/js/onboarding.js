// First-run flow. Order mirrors FirstRun.order in ui/Onboarding.kt (0.12.x).
const ORDER_BASE = ['welcome', 'first', 'birthday', 'chart', 'name'];
const ORDER_TAIL = { them: ['person', 'working', 'report', 'palm'], palm: ['palm', 'sketch', 'person', 'working', 'report', 'reveal'], sketch: ['sketch', 'person', 'working', 'report', 'palm', 'reveal'] };
const order = g => [...ORDER_BASE, ...ORDER_TAIL[g || 'sketch'], 'remind'];
const skipStep = s => ((s === 'working' || s === 'report') && !S.people.length) || (s === 'reveal' && !S.sketch) || (s === 'sketch' && S.sketch) || (s === 'palm' && S.palm) || (s === 'person' && S.people.length);
function adv() {
  UI.qi = -1;
  if (S.step === 'done') return;
  if (S.bridging) { S.step = { reveal: 'person', person: 'working', working: 'report', report: 'remind', remind: 'done' }[S.step] || 'done'; if (S.step === 'working' && !S.people.length) S.step = 'remind'; }
  else { const o = order(S.goal); let i = o.indexOf(S.step); do { i++; } while (o[i] && skipStep(o[i])); S.step = o[i] || 'done'; }
  if (S.step === 'done') finishOnboarding();
  save(); render(true);
}
function prevStep() {
  const o = order(S.goal); let i = o.indexOf(S.step);
  if (!i) return; do { i--; } while (i > 0 && (skipStep(o[i]) || ['working', 'report', 'chart'].includes(o[i]) || o[i] === 'reveal')); S.step = o[i]; UI.qi = -1; save(); render(true);
}
function finishOnboarding() {
  S.step = 'done'; S.bridging = false; UI.tab = 'today'; UI.stack = [];
  if (MONETIZATION && !S.plus && (S.people.length || S.sketch || S.palm)) UI.stack = [['paywall', S.people.length ? 'welcome' : S.sketch ? 'sketch' : 'palm']];
}
function progressBar() {
  const o = order(S.goal), i = o.indexOf(S.step);
  return `<div class="row" style="margin-bottom:8px"><div class="ibtn" data-a="obBack">${ico('back')}</div><div class="prog"><i style="width:${Math.max(4, (i / (o.length - 1)) * 100)}%"></i></div></div>`;
}
const langToggle = () => `<div class="lang" data-a="lang">${L.zh ? 'English' : '中文'}</div>`;

function obView() {
  const st = S.step, d = UI.draft;
  switch (st) {
    case 'welcome': return { cls: 'noTab pinned', html: `${langToggle()}
      <img class="art" src="assets/art_welcome.jpg" style="margin-top:30px;aspect-ratio:1.42;object-fit:cover;object-position:center 40%">
      <h1 class="display" style="font-size:31px;margin-top:22px">${t('Read the two of you, every day', '看懂你和你在意的人')}</h1>
      <div class="small" style="font-size:14px">${t('Duet reads you and the person on your mind, every day. Nobody yet? It draws your soulmate first.', '你的星盘说得出你怎么去爱。Duet 每天告诉你，你和在意的人今天怎么样。还没有那个人？先为你画出灵魂伴侣。')}</div>
      <div class="gap8" style="margin-top:18px">${[['heart', t('A reading for each person, every day', '每个人、每一天，都有一份解读'), 'rose'], ['brush', t('Your soulmate portrait, drawn free', '免费画一张灵魂伴侣肖像'), 'gold'], ['hand', t('A palm reading from one photo, kept on your phone', '拍一张照片读手相，照片不离开手机'), 'moss']].map(([i, s, c]) => `<div class="row"><div class="ibtn" style="color:var(--${c})">${ico(i)}</div><div class="small" style="color:var(--paper)">${s}</div></div>`).join('')}</div>
      <div class="pinbar">${btn(t('Begin', '开始'), 'next')}<div class="legal">${t('For adults 18 and over. For reflection and entertainment, not a prediction. By continuing you agree to the terms below.', '仅限 18 岁及以上使用。内容供自我观察和娱乐，不是预测。继续即表示你同意下方的条款。')}<br>${t('Privacy Policy', '隐私政策')} &nbsp; ${t('Terms of Use', '使用条款')}</div></div>` };
    case 'first': return { cls: 'noTab', html: `${progressBar()}<h1 class="display">${t('What brings you here?', '你最想先看什么？')}</h1><div class="small">${t('Start with what matters most to you.', '三样都会给你，这里只决定先后。')}</div>
      ${opt(t('How I fit with someone', '我和 TA 合不合'), t('You have someone in mind. Read the two of you', '加一个你在意的人，看你们的解读'), 'goal', 'them', S.goal === 'them', 'heart')}
      ${opt(t('See what my soulmate looks like', '看看我的灵魂伴侣长什么样'), t('Nobody yet? Drawn from your chart', '还没遇到那个人？按你的星盘画出来'), 'goal', 'sketch', S.goal === 'sketch', 'brush')}
      ${opt(t('What my palm says', '我的手相说了什么'), t('One photo of your hand, read on your phone', '拍一张手掌，读出你的感情线'), 'goal', 'palm', S.goal === 'palm', 'hand')}` };
    case 'birthday': {
      const ok = validDate(d.y, d.m, d.d), adult = ok && ageOK(+d.y, +d.m, +d.d);
      const si = ok && adult ? signIdx(positions(epochDay(+d.y, +d.m, +d.d)).SUN) : null;
      const blurb = si == null ? '' : `<div class="sign"><img src="${sunImg(si)}"><div><div class="eyebrow" style="margin:0">${t('Your sun sign', '你的太阳星座')}</div><div class="title">${t(`You are a ${signLabel(si)} Sun`, `你的太阳在${signLabel(si)}`)}</div><div class="small">${t(`${{ FIRE: 'A fire', EARTH: 'An earth', AIR: 'An air', WATER: 'A water' }[signElement(si)]} sign. ${SIGN_TRAITS[signKey(si)].join(', ')}.`, `${{ FIRE: '火', EARTH: '土', AIR: '风', WATER: '水' }[signElement(si)]}象星座。${SIGN_TRAITS[signKey(si)].map(x => TRAIT_ZH[x]).join('、')}。`)}</div></div></div>`;
      return { cls: 'noTab pinned', html: `${progressBar()}<img class="art small" src="assets/art_astrolabe.jpg"><h1 class="display">${t('When were you born?', '你的生日是哪天？')}</h1><div class="small">${t('Your birthday places your Sun, Moon, Venus and Mars.', '生日决定你的太阳、月亮、金星和火星落在哪里。')}</div>
      <div style="margin-top:14px">${dateSelects('', d)}</div>${blurb}${ok && !adult ? `<div class="small" style="color:var(--clay)">${t('You need to be 18 or older to use Duet.', '需要年满 18 岁才能使用 Duet。')}</div>` : ''}
      ${adult ? `<div class="card"><div class="strong">${t('Do you know your birth time?', '知道自己几点出生吗？')}</div><div class="small" style="margin:4px 0 10px">${t('Optional. Without it Duet uses noon, which gives the right Moon sign for most people.', '可以不填。不填就按中午算，大多数人的月亮星座不受影响。')}</div><div class="chips">${chip(t("I don't know", '不知道'), 'knows', 'n', d.knows !== 'y')}${chip(t('I know it', '知道'), 'knows', 'y', d.knows === 'y')}</div>${d.knows === 'y' ? `<div class="row" style="margin-top:10px"><select class="sel" data-f="hh">${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${+d.hh === i ? 'selected' : ''}>${String(i).padStart(2, '0')}</option>`).join('')}</select><b>:</b><select class="sel" data-f="mm">${Array.from({ length: 12 }, (_, i) => `<option value="${i * 5}" ${+d.mm === i * 5 ? 'selected' : ''}>${String(i * 5).padStart(2, '0')}</option>`).join('')}</select></div>` : ''}</div>` : ''}
      <div class="pinbar">${btn(t('Continue', '继续'), 'bdayNext', '', { off: !adult, gate: 'bday' })}</div>` };
    }
    case 'time': return { cls: 'noTab pinned', html: `${progressBar()}<img class="art small" src="assets/art_hourglass.jpg"><h1 class="display">${t('Do you know your birth time?', '你知道自己的出生时间吗？')}</h1><div class="small">${t('The Moon changes sign about every two and a half days, so the hour can matter.', '月亮大约两天半换一个星座，所以出生时间会有影响。')}</div>
      ${opt(t('I know it', '我知道'), t('Enter it for a more exact Moon sign', '填上它，月亮星座会更准'), 'knows', 'y', d.knows === 'y', 'clock')}
      ${d.knows === 'y' ? `<div class="row" style="margin:8px 0"><select class="sel" data-f="hh">${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${+d.hh === i ? 'selected' : ''}>${String(i).padStart(2, '0')}</option>`).join('')}</select><b>:</b><select class="sel" data-f="mm">${Array.from({ length: 12 }, (_, i) => `<option value="${i * 5}" ${+d.mm === i * 5 ? 'selected' : ''}>${String(i * 5).padStart(2, '0')}</option>`).join('')}</select></div>` : ''}
      ${opt(t("I don't know", '我不知道'), t('That is fine. Your Moon sign may be off by one.', '没关系，月亮星座可能会差一个。'), 'knows', 'n', d.knows === 'n', 'compass')}
      <div class="pinbar">${btn(t('Continue', '继续'), 'timeNext', '', { off: !d.knows })}</div>` };
    case 'chart': {
      const b = UI.tmpBirth || (UI.tmpBirth = birth(epochDay(+d.y, +d.m, +d.d), d.knows === 'y' ? (+d.hh * 60 + +d.mm - tzMin()) / 60 : null));
      const fin = UI.chartDone, pl = placements(b), n = UI.chartRows || 0;
      const rows = BODIES.map((bd, i) => `<div class="r"><span class="g">${BODY_GLYPH[bd]}</span>${bodyLabel(bd)}<b>${n > i ? place(b.pos[bd]) : '<span class="dots"></span>'}</b></div>`).join('');
      if (!fin) return { cls: 'noTab', html: `<div class="eyebrow" style="margin-top:30px">${t('Your chart', '你的星盘')}</div><h1 class="display">${t('Reading the sky you were born under', '正在读你出生那天的天空')}</h1><div class="small">✓ ${t('Planet positions within 0.1° of NASA\'s ephemeris', '行星位置与 NASA 星历偏差小于 0.1°')}</div><div class="rows">${rows}</div>` };
      return { cls: 'noTab pinned', html: `<div class="eyebrow" style="margin-top:30px">${t('Your chart', '你的星盘')}</div><h1 class="display">${t('This is you in love', '你在感情里是这样的')}</h1><div class="small">✓ ${t("Planet positions within 0.1° of NASA's ephemeris", '行星位置与 NASA 星历偏差小于 0.1°')}</div><div class="rows">${rows}</div>
      ${[2, 1, 3].map(i => `<div class="card"><div class="eyebrow" style="color:var(--${['', 'violet', 'rose', 'clay'][i]})">${pl[i].title}</div><div class="body">${pl[i].text}</div></div>`).join('')}<div class="pinbar">${btn(t('Continue', '继续'), 'next')}</div>` };
    }
    case 'name': return { cls: 'noTab pinned', html: `${progressBar()}<h1 class="display" style="margin-top:20px">${t('What should we call you?', '我们怎么称呼你？')}</h1><div class="small">${MONETIZATION ? t('It is how your readings and your advisor will speak to you.', '你的解读和顾问会用这个名字和你说话。') : t('It is how your readings will speak to you.', '你的解读会用这个名字和你说话。')}</div>
      <label class="field"><label>${t('Your first name', '你的名字')}</label><input class="inp" data-f="name" maxlength="24" value="${esc(d.name || '')}" autocomplete="off"></label><div class="pinbar">${btn(t('Continue', '继续'), 'nameNext', '', { off: !(d.name || '').trim(), gate: 'name' })}</div>` };
    case 'sketch': return sketchFlow('onb');
    case 'person': return personForm(S.bridging ? 'bridge' : 'onb');
    case 'working': {
      const p = S.people[S.people.length - 1], n = UI.workRows || 0, steps = [t(`Placing your Sun, Moon, Venus and Mars`, '放好你的太阳、月亮、金星和火星'), t(`Placing ${p.name}'s chart`, `放好${p.name}的星盘`), t('Comparing the two', '把两张盘叠在一起'), t("Reading today's sky", '读今天的天空')];
      return { cls: 'noTab', html: `<div style="text-align:center;margin-top:80px"><div class="eyebrow">${t('Reading the sky', '正在读星象')}</div><h1 class="display">${meName()} & ${esc(p.name)}</h1><div class="pulse" style="font-size:60px;margin:30px 0">☉☽</div><div class="rows" style="text-align:left">${steps.map((s, i) => `<div class="r" style="opacity:${n >= i ? 1 : .35}"><span class="g">${n > i ? '✓' : '○'}</span>${s}</div>`).join('')}</div></div>` };
    }
    case 'report': { const p = S.people[S.people.length - 1]; return { cls: 'noTab pinned', html: reportBody(p, true) + `<div class="pinbar">${btn(t('Continue', '继续'), 'next')}</div>` }; }
    case 'palm': return palmView('onb');
    case 'reveal': return revealView();
    case 'remind': return { cls: 'noTab pinned', html: `${progressBar()}<img class="art small" src="assets/art_hourglass.jpg"><h1 class="display">${t('When should Duet remind you?', '每天什么时候来看？')}</h1><div class="small">${S.people.length ? t('One line a day on how things are between you. You can turn it off any time under You.', '每天一条，告诉你今天你们之间怎么样。随时能在「我的」里关掉。') : t("One line a day on what today's sky means for you. You can turn it off any time under You.", '每天一条，告诉你今天的星象对你意味着什么。随时能在「我的」里关掉。')}</div>
      <div class="chips" style="margin:16px 0">${[['8:00 AM', '早上 8:00'], ['12:30 PM', '中午 12:30'], ['9:00 PM', '晚上 21:00']].map((x, i) => chip(t(...x), 'remindPick', i, (UI.rem ?? 2) === i)).join('')}</div>
      <div class="pinbar">${btn(t('Remind me every day', '开启每日提醒'), 'remindOn', '', { icon: 'clock' })}${link(t('Not now', '先不用'), 'remindOff')}</div>` };
  }
  return { html: '' };
}
function revealView() {
  const a = S.sketch, ready = sketchReady();
  if (!ready) { setTimeout(() => S.step === 'reveal' && render(), 1500); return { cls: 'noTab', html: `<div class="center" style="margin-top:70px"><img class="art small pulse" src="assets/art_two_cups.jpg"><h1 class="display">${t('Drawing your soulmate…', '正在画你的灵魂伴侣…')}</h1><div class="small">${t('The art is arting… a few more seconds.', '铅笔还在落笔，再等几秒。')}</div></div>` }; }
  const sk = sketch(meBirth(), a), mine = S.people.length;
  return { cls: 'noTab pinned', html: `${(S.bridging && '') || ''}<div class="eyebrow" style="margin-top:20px;color:var(--rose)">${t(`Drawn for ${esc(meName())}`, `为 ${esc(meName())} 而画`)}</div><h1 class="display" style="font-size:30px">${t('The kind of person your chart is drawn to', '你的星盘会被这类人吸引')}</h1>
  <img class="art sq" src="${portraitFor(a)}" style="max-height:56vh;object-fit:cover"><div class="small center" style="margin-top:8px">${t(`Drawn from your answers: ${[a.age, a.vibe, a.value].map(x => label(x).toLowerCase()).join(', ')}`, `按你的回答画的：${[a.age, a.vibe, a.value].map(label).join(' · ')}`)}<br>${t('An AI-imagined face, not a real person. It does not predict who you will meet or when.', '这是 AI 想象出来的脸，不是真实的人，也不预示你会在何时遇见谁。')}</div>${lookAdjust()}
  <div class="btns"><button class="btn out sm" data-a="toast" data-v="${t('Demo: the app opens the share sheet here.', '演示：这里会弹出系统分享。')}">${ico('share', 16)}${t('Save or share', '保存或分享')}</button></div>
  <div class="center strong" style="margin:16px 0 6px">${t('Does it remind you of someone?', '它让你想起谁了吗？')}</div>
  <div class="pinbar">${mine ? btn(t('Continue', '继续'), 'next') : btn(t('Add them and compare', '加上 TA，看看像不像'), 'bridge', '', { icon: 'addp' }) + link(t('Nobody. Go on', '没有，继续'), 'next')}</div>` };
}

const STAGES = () => [['Crush', t('Still figuring it out', '还在暧昧')], ['Partner', t('Together', '在一起了')], ['Ex', t('We broke up', '已经分开')]];
// The look question used to sit in the quiz as a pick-a-race menu. It is now a correction after the reveal.
function lookAdjust() {
  if (L.zh) return '';
  if (!UI.lookOpen) return `<div class="center" style="margin-top:6px">${link(t('Not who you pictured? Adjust their look', '不像你想的？调整长相'), 'lookOpen')}</div>`;
  return `<div class="card"><div class="strong">${t('Adjust their look', '调整长相')}</div><div class="small" style="margin:4px 0 8px">${t('Redraws the portrait. Counts as one of your 3 new portraits today.', '会重画一张，占用今天 3 张新画像中的一张。')}</div><div class="chips">${Q[5].opts.map(o => chip(label(o), 'lookPick', o, (S.sketch.look || 'No preference') === o)).join('')}</div></div>`;
}
function personForm(ctx) {
  const d = UI.draft, bridge = ctx === 'bridge', addp = ctx === 'add';
  const themPath = ctx === 'onb' && !bridge && S.goal === 'them';
  const ok = (d.pn || '').trim() && validDate(d.py, d.pm, d.pd) && (!themPath || d.rel);
  const title = bridge ? t('Who does it remind you of?', '它让你想起谁？') : addp ? t('Who else?', '还有谁？') : themPath ? t('Tell us about them', '说说 TA') : t('Who is on your mind?', '你心里在想着谁？');
  const sub = bridge ? t('Add them to see how close they come, and how the two of you are doing each day.', '加上 TA，看看有多像，以及你们每天怎么样。') : themPath ? '' : t('Their birthday is enough. You can add more people later.', '只要对方的生日就够了。以后还可以再加人。');
  const rels = ['Crush', 'Partner', 'Ex', 'Friend', 'Family', 'Coworker'];
  return { cls: (addp ? '' : 'noTab ') + 'pinned', html: `${addp ? backRow(t('Add a person', '添加一个人')) : progressBar()}<img class="art small" src="${bridge ? 'assets/art_letter.jpg' : 'assets/art_two_cups.jpg'}" style="aspect-ratio:2/1;object-fit:cover"><h1 class="display">${title}</h1>${sub ? `<div class="small">${sub}</div>` : ''}
  <label class="field"><label>${t('Their first name', '对方的名字')}</label><input class="inp" data-f="pn" maxlength="24" value="${esc(d.pn || '')}" autocomplete="off" placeholder="${t('Name', '名字')}"></label>
  ${themPath ? `<div class="small" style="margin-top:12px">${t('Where are you two?', '你们现在是')}</div><div class="chips">${STAGES().map(([r, l]) => chip(l, 'rel', r, d.rel === r)).join('')}</div>` : `<div class="small" style="margin-top:12px">${t('They are your', '对方是你的')}</div><div class="chips">${rels.map(r => chip(label(r), 'rel', r, (d.rel || 'Crush') === r)).join('')}</div>`}
  <div style="margin-top:6px">${dateSelects('p', d, !!d.papprox)}</div>
  <div class="small" style="margin-top:8px">${d.papprox ? `${t("No problem. Duet uses the middle of the month for now. Their Sun sign is usually right; their Moon sign may not be, so daily readings stay rough until you add the exact day. Asking for it is a good excuse to talk.", '没关系，先按当月中旬算。太阳星座通常不受影响，月亮星座可能会偏，所以每日解读在补上确切日期前是粗略的。问 TA 生日，本身就是个聊天的好理由。')} <span class="link" style="display:inline;padding:0" data-a="approx">${t('I know the day', '我知道具体日期')}</span>` : `<span class="link" style="display:inline;padding:0" data-a="approx">${t('Not sure of the exact day?', '不确定具体哪天？')}</span>`}</div>
  <div class="pinbar">${btn(t('Read our sky', '看看我们的星象'), 'personNext', ctx, { off: !ok, gate: 'person' })}${!addp ? link(bridge ? t('Never mind. Go on', '算了，继续') : t('Nobody in particular. Skip', '现在没有特别想看的人，跳过'), 'personSkip') : ''}</div>` };
}

function sketchFlow(ctx) {
  const ans = UI.draft.ans || (UI.draft.ans = {}), qs = Q.slice(0, 5), qi = UI.qi;
  const wrap = h => ({ cls: ctx === 'onb' ? 'noTab pinned' : 'pinned', html: h });
  if (qi < 0) return wrap(`${ctx === 'onb' ? progressBar() : backRow(t('Soulmate sketch', '灵魂伴侣画像'))}<img class="art small" src="assets/${ctx === 'onb' ? 'art_portrait_sample' : 'art_portrait_sample'}.jpg" style="aspect-ratio:3/4;object-fit:cover;object-position:top"><h1 class="display">${t('See what your soulmate looks like', '看看你的灵魂伴侣长什么样')}</h1><div class="small">${t(`Your Venus, Mars and Moon describe the kind of person you fall for. Answer five questions and Duet draws one.`, `你的金星、火星和月亮，说的是你会爱上什么样的人。回答 ${qs.length} 个问题，Duet 把 TA 画出来。`)}</div>
    <div class="rows">${[t('A pencil portrait, free', '一张铅笔画像，免费'), t('The sign and character you go for', '你会被哪个星座、什么性格吸引'), t('Why you are drawn to them', '为什么会被 TA 吸引')].map(s => `<div class="r"><span class="g">✦</span>${s}</div>`).join('')}</div>
    <div class="small" style="font-size:11.5px">${t('Your answers are turned into a short description and sent to an AI image model to draw the portrait. Your name and birthday are not sent.', '你的回答会变成一段描述，发给 AI 绘图模型来画像。你的名字和生日不会发送。')}</div>
    <div class="pinbar">${btn(t('Agree and start', '同意并开始'), 'qStart')}<div class="legal">${t('An imagined face for entertainment. Not a real person and not a prediction.', '想象出来的脸，供娱乐，不是真人，也不是预测。')}</div></div>`);
  const q = qs[qi], last = qi === qs.length - 1;
  return wrap(`<div class="row" style="margin-bottom:8px"><div class="ibtn" data-a="qBack">${ico('back')}</div><div class="small">${t(`Question ${qi + 1} of ${qs.length}`, `第 ${qi + 1} / ${qs.length} 题`)}</div></div><div class="prog" style="margin-bottom:18px"><i style="width:${((qi + 1) / qs.length) * 100}%;background:var(--rose)"></i></div>
    <h1 class="display">${t(q.en, q.zh)}</h1>${q.optional ? `<div class="small">${t('Optional. Used only to draw the portrait.', '可不选。只用来画这张像。')}</div>` : ''}
    ${q.opts.map(o => `<div class="opt simple ${(ans[q.key] || (q.optional && o === 'No preference' ? 'No preference' : '')) === o ? 'on' : ''}" data-a="qPick" data-v="${o}">${label(o)}</div>`).join('')}
    <div class="pinbar">${btn(last ? t('Draw my sketch', '画出我的灵魂伴侣') : t('Next', '下一步'), 'qNext', '', { off: !ans[q.key] && !q.optional })}</div>`);
}
