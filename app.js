/* Kira — makan first, then move. Vanilla JS, no build step. Data stays on the phone (localStorage). */
(function () {
  'use strict';

  const D = window.KIRA_DISHES, PORT = window.KIRA_PORTIONS, MODS = window.KIRA_MODS, ADDS = window.KIRA_ADDONS;
  const ACTS = window.KIRA_ACTS, SRC = window.KIRA_SOURCES, CFG = window.KIRA_CONFIG || {};
  const food = window.kiraFood, tupat = window.kiraTupat;
  const dishById = Object.fromEntries(D.map((d) => [d.id, d]));
  const actById = Object.fromEntries(ACTS.map((a) => [a.id, a]));
  const GROUPS = {
    Hawker: { bg: '#FBE3DC', fg: '#9C2A14' }, Mamak: { bg: '#F1E2D2', fg: '#6B4423' }, Kopitiam: { bg: '#FCEFC7', fg: '#6E5200' },
    Kuih: { bg: '#FBE1E8', fg: '#8E2E4D' }, Malay: { bg: '#DDEFE2', fg: '#14502C' },
    Indonesia: { bg: '#FDE2E4', fg: '#A4161A' },
    "McDonald's": { bg: '#FFF0B8', fg: '#A11B12' }, KFC: { bg: '#FBDCDC', fg: '#9E1B1B' }, Marrybrown: { bg: '#FDE6D2', fg: '#9A3B0C' },
    'Pizza Hut': { bg: '#F9DEDA', fg: '#8E1C14' }, 'Burger King': { bg: '#FCE7CF', fg: '#7A3A12' }, 'A&W': { bg: '#F6E1D3', fg: '#7B2F12' },
    '4Fingers': { bg: '#E7E2DC', fg: '#2A1A12' }, "Domino's": { bg: '#DCE8F6', fg: '#0B4B8C' }
  };
  // Chain items come as served: count-based portions, no kuah/sweetness/tambah options.
  const kind = (d) => (d.chain ? (d.cat === 'slice' ? 'slice' : 'item') : d.cat);
  const COUNTRIES = window.KIRA_COUNTRIES || [], CHAINS = window.KIRA_CHAINS || [];
  const inFilter = (d) => (ui.country === 'all' || d.country.indexOf(ui.country) >= 0) && (ui.country !== 'FF' || !ui.chain || d.chain === ui.chain);
  const GOALS = [{ id: 'lose', label: 'Lose', name: 'lose weight', adj: -400 }, { id: 'maintain', label: 'Maintain', name: 'maintain', adj: 0 }, { id: 'gain', label: 'Gain', name: 'gain weight', adj: 300 }];
  const DURS = [10, 15, 20, 30, 45, 60, 90];
  const LS_KEY = 'kira.v1';
  const app = document.getElementById('app');
  const cam = document.getElementById('cam');

  /* ---------------- storage ---------------- */
  function load() {
    try { const j = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (j && j.v === 1) return j; } catch (e) { /* ignore */ }
    return { v: 1, profile: null, days: {}, settings: { aiEndpoint: '' } };
  }
  let db = load();
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(db)); return true; } catch (e) {
      // Out of space: drop photo thumbnails from older days, then retry once.
      const today = dayKey(new Date());
      Object.keys(db.days).forEach((k) => { if (k !== today) db.days[k].meals.forEach((m) => { delete m.thumb; }); });
      try { localStorage.setItem(LS_KEY, JSON.stringify(db)); return true; } catch (e2) { toast('Phone storage is full. Export your data in Settings.'); return false; }
    }
  }

  /* ---------------- helpers ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtN = (n) => Math.round(n).toLocaleString('en-US');
  const fmtMin = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : ''));
  const kpm = (met, w) => met * 3.5 * w / 200;
  const minsFor = (kcal, met, w) => Math.max(1, Math.round(kcal / kpm(met, w)));
  const joinAnd = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' & ' + xs[xs.length - 1]);
  function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function keyToDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
  function day(k) { if (!db.days[k]) db.days[k] = { meals: [], acts: [], steps: 0 }; return db.days[k]; }
  function nowLabel() { try { return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); } catch (e) { return 'now'; } }
  function lev(a, b) {
    const dp = []; for (let i = 0; i <= a.length; i++) dp[i] = [i]; for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }
  function aiEndpoint() { return (db.settings.aiEndpoint || CFG.AI_ENDPOINT || '').trim(); }
  function deviceId() {
    let id = '';
    try { id = localStorage.getItem('kira.device') || ''; } catch (e) { /* ignore */ }
    if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      try { localStorage.setItem('kira.device', id); } catch (e) { /* ignore */ }
    }
    return id;
  }

  function budget(p) {
    const bmr = Math.round(10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161));
    const base = Math.round(bmr * 1.2);
    const g = GOALS.find((x) => x.id === p.goal) || GOALS[1];
    const floor = p.sex === 'm' ? 1500 : 1200;
    let target = Math.round((base + g.adj) / 10) * 10;
    const floored = target < floor;
    if (floored) target = floor;
    return { bmr, base, goal: g, target, floored, floor };
  }
  /* ---------------- step sync (iPhone Shortcut / Android Kira Steps) ---------------- */
  const STEPS_EP = (CFG.STEPS_ENDPOINT || '').trim();
  function makeStepKey() {
    const abc = 'abcdefghijkmnpqrstuvwxyz23456789', a = new Uint8Array(24);
    crypto.getRandomValues(a);
    return 'kira-' + Array.from(a, (x) => abc[x % abc.length]).join('');
  }
  const stepLink = () => STEPS_EP + '?key=' + db.settings.stepKey + '&steps=';
  function timeLabel(iso) { try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); } catch (e) { return ''; } }
  let syncing = false;
  async function syncSteps(loud) {
    if (!STEPS_EP || !db.settings.stepKey || syncing) return;
    syncing = true;
    try {
      const r = await fetch(STEPS_EP + '?key=' + encodeURIComponent(db.settings.stepKey), { cache: 'no-store' });
      if (!r.ok) throw new Error('status ' + r.status);
      const j = await r.json(); let changed = 0, latest = null;
      Object.keys(j.days || {}).forEach((k) => {
        const v = j.days[k], dd = day(k);
        if (!latest || k > latest.k) latest = { k, v };
        // A new number from the phone replaces the day's steps. A number typed by hand stays until the next sync.
        if (dd.stepsSync !== v.steps || dd.stepsAt !== v.at) { if (dd.stepsSync !== v.steps) dd.steps = v.steps; dd.stepsSync = v.steps; dd.stepsAt = v.at; changed++; }
      });
      db.settings.stepsChecked = new Date().toISOString();
      save(); if (changed || ui.screen === 'stepsync') render();
      if (loud) toast(latest ? `Last sync: ${fmtN(latest.v.steps)} steps (${latest.k === today() ? 'today' : latest.k}) at ${timeLabel(latest.v.at)}` : 'Nothing from your phone yet. Sync it, then check again.');
    } catch (e) { if (loud) toast("Couldn't reach the step sync. Check your internet and try again."); }
    finally { syncing = false; }
  }
  function stepsKcal(steps, w) { return Math.round(steps * 0.04 * w / 70); }

  /* ---------------- ui state ---------------- */
  const today = () => dayKey(new Date());
  const ui = {
    screen: db.profile ? 'dash' : 'welcome',
    draft: db.profile ? Object.assign({}, db.profile) : { goal: 'lose', sex: 'f', age: 28, height: 160, weight: 62, picks: ['badminton', 'walk', 'swim'] },
    view: today(), query: '', country: (db.settings.logTab || {}).country || 'all', chain: (db.settings.logTab || {}).chain || '', photo: null, thumb: null, ai: { state: 'idle', matches: [], isFood: true, msg: '' },
    sel: null, last: null, act: { id: 'badminton', intense: false, dur: 60 }, banner: '', undo: null,
    logStart: 0, editSteps: false, confirmReset: false, from: 'dash'
  };
  function go(screen) { ui.screen = screen; render(); window.scrollTo(0, 0); }
  function toast(msg) {
    const t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* ---------------- small UI pieces ---------------- */
  const ICON = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    fwd: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    cam: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
    sync: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4v5l3-2"/><path d="M5 20l3-7 3 3 3-6 5 10"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>'
  };
  const tile = (id, h) => `<svg class="tileband" width="100%" height="${h}" aria-hidden="true"><defs><pattern id="${id}" width="${h}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${h}" height="${h}" fill="#0F6E6B"/><circle cx="0" cy="0" r="${h / 4}" fill="#F2B632"/><circle cx="${h}" cy="0" r="${h / 4}" fill="#F2B632"/><circle cx="0" cy="${h}" r="${h / 4}" fill="#F2B632"/><circle cx="${h}" cy="${h}" r="${h / 4}" fill="#F2B632"/><g fill="#FBF4E4" transform="scale(${h / 48})"><path d="M24 8 C30 15 30 19 24 24 C18 19 18 15 24 8Z"/><path d="M24 8 C30 15 30 19 24 24 C18 19 18 15 24 8Z" transform="rotate(90 24 24)"/><path d="M24 8 C30 15 30 19 24 24 C18 19 18 15 24 8Z" transform="rotate(180 24 24)"/><path d="M24 8 C30 15 30 19 24 24 C18 19 18 15 24 8Z" transform="rotate(270 24 24)"/><circle cx="24" cy="24" r="4.5" fill="#E58BA3"/></g></pattern></defs><rect width="100%" height="${h}" fill="url(#${id})"/></svg>`;
  const songket = (id) => `<svg class="songket" width="100%" height="12" aria-hidden="true"><defs><pattern id="${id}" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 L8 0 L16 12 Z" fill="#F2B632"/><path d="M4 12 L8 5 L12 12 Z" fill="#C8361D"/></pattern></defs><rect width="100%" height="12" fill="url(#${id})"/></svg>`;
  const pill = (label, on, a, v, sub, extra) => `<button class="pill${on ? ' on' : ''}" data-a="${a}" data-v="${esc(v)}" aria-pressed="${on}" ${extra || ''}><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  const topbar = (back, title, right) => `<div class="topbar"><button class="iconbtn" data-a="${back}" aria-label="Back">${ICON.back}</button><span class="toptitle">${esc(title || '')}</span>${right || '<span class="spacer44"></span>'}</div>`;
  const progress = (n) => `<div class="topbar"><button class="iconbtn" data-a="${['', 'goWelcome', 'goBio', 'goActs'][n]}" aria-label="Back">${ICON.back}</button><svg width="96" height="22" viewBox="0 0 96 22" role="img" aria-label="Step ${n} of 3">${[0, 1, 2].map((i) => `<path d="M${2 + i * 34} 20 L${14 + i * 34} 2 L${26 + i * 34} 20 Z" fill="${i < n ? '#C8361D' : '#FFFDF7'}" stroke="#2A1A12" stroke-width="2" stroke-linejoin="round"/>`).join('')}</svg><span class="stepnote">Step ${n} of 3</span></div>`;
  const srcBadge = (d) => {
    const s = SRC[d.src];
    return `<a class="srcbadge" href="${s.url}" target="_blank" rel="noopener">${esc(s.short)}${d.ref && d.ref !== '—' ? ' · ' + esc(d.ref) : ''}</a>`;
  };

  /* ---------------- screens ---------------- */
  const S = {};

  S.welcome = () => {
    const w = ui.draft.weight;
    const hook = ['teh-tarik', 'karipap', 'nasi-lemak-ayam'].map((id) => dishById[id]);
    return `<div class="screen welcome">
      <div class="hero">${tile('tW', 48)}<div class="logo">kira</div>
        <div class="plate"><div class="bob">${tupat('wave', 138, 'Tupat the ketupat waving hello')}</div></div>
        <div class="heroband">${songket('sW')}</div></div>
      <div class="pad col gap12 grow">
        <h1 class="display">Makan first.<br><span class="chili">Then move, your way.</span></h1>
        <p class="lede">Log hawker, mamak, kopitiam and warung meals in seconds. See them as minutes of the sport you love.</p>
        <div class="menuboard"><div class="mbhead"><span>TODAY'S MENU</span><small>priced in badminton</small></div>
          ${hook.map((d) => `<div class="mbrow"><span class="mbicon">${food(d.icon, 24)}</span><span class="mbname">${esc(d.name)}</span><span class="dots"></span><span class="mbmins">${fmtMin(minsFor(d.kcal, 5.5, w))}</span></div>`).join('')}
        </div>
        <div class="grow"></div>
        <button class="btn chili" data-a="goBio">Jom, get started</button>
        <p class="fine center">Everything stays on your phone. No account needed.</p>
      </div></div>`;
  };

  S.bio = () => {
    const d = ui.draft;
    const bmi = d.weight / Math.pow(d.height / 100, 2);
    const cat = bmi < 18.5 ? 'Underweight' : bmi < 23 ? 'Healthy range' : bmi < 25 ? 'At risk' : 'Obese range';
    const field = (k, label, unit) => `<div class="stepper"><span class="slabel">${label}</span><button class="round kaya" data-a="dec" data-v="${k}" aria-label="Decrease ${label}">−</button><span class="sval">${d[k]} <small>${unit}</small></span><button class="round kaya" data-a="inc" data-v="${k}" aria-label="Increase ${label}">+</button></div>`;
    return `<div class="screen col">${progress(1)}
      <div class="scroll pad col gap18">
        <div class="col gap6"><h2 class="display h2">About you</h2><p class="lede">Used for your daily budget and to personalise every exercise equivalent.</p></div>
        <div class="col gap10"><span class="label">Goal</span><div class="grid3">${GOALS.map((g) => pill(g.label, d.goal === g.id, 'setGoal', g.id)).join('')}</div></div>
        <div class="col gap10"><span class="label">Sex (for the calorie formula)</span><div class="grid2">${pill('Female', d.sex === 'f', 'setSex', 'f')}${pill('Male', d.sex === 'm', 'setSex', 'm')}</div></div>
        <div class="col gap10">${field('age', 'Age', 'yrs')}${field('height', 'Height', 'cm')}${field('weight', 'Weight', 'kg')}</div>
        <div class="note green"><b>BMI ${bmi.toFixed(1)} · ${cat}</b><span>Asia-Pacific ranges: healthy is 18.5–22.9, lower than the global cut-off.</span></div>
        <p class="fine">Kira is for adults 18+. It gives estimates for general wellness, not medical advice.</p>
      </div>
      <div class="foot"><button class="btn green" data-a="goActs">Continue</button></div></div>`;
  };

  S.acts = () => {
    const picks = ui.draft.picks;
    return `<div class="screen col">${progress(2)}
      <div class="scroll pad col gap16">
        <div class="col gap6"><h2 class="display h2">Pick your top 3 moves</h2><p class="lede">Every meal gets translated into these. Air-con counts.</p></div>
        <div class="grid2">${ACTS.map((a) => {
          const i = picks.indexOf(a.id), on = i >= 0;
          return `<button class="actcard${on ? ' on' : ''}" style="${on ? `background:${a.col};color:${a.fg}` : ''}" data-a="togglePick" data-v="${a.id}" aria-pressed="${on}">
            <span class="row between"><b>${esc(a.name)}</b>${on ? `<span class="rank">${i + 1}</span>` : ''}</span><small>${esc(a.tag)} · MET ${a.met}</small></button>`;
        }).join('')}</div>
      </div>
      <div class="foot col gap10"><span class="fine center">${picks.length} of 3 picked</span>
        ${picks.length === 3 ? '<button class="btn green" data-a="goTarget">Continue</button>' : '<button class="btn off" disabled>Pick 3 to continue</button>'}</div></div>`;
  };

  S.target = () => {
    const b = budget(ui.draft);
    const top = actById[ui.draft.picks[0]] || ACTS[0];
    return `<div class="screen col">${progress(3)}
      <div class="scroll pad col gap18">
        <h2 class="display h2">Your daily budget</h2>
        <div class="signwrap"><div class="sign"><div class="signin"><span class="signnum">${fmtN(b.target)}</span><span class="signsub">kcal a day</span></div></div><div class="signtupat bob">${tupat('hold', 90, 'Tupat holding up your budget')}</div></div>
        <div class="card list">
          <div class="li"><span>Resting burn (BMR, Mifflin-St Jeor)</span><b>${fmtN(b.bmr)}</b></div>
          <div class="li"><span>Everyday baseline ×1.2</span><b>${fmtN(b.base)}</b></div>
          <div class="li"><span>Goal: ${esc(b.goal.name)}</span><b>${b.goal.adj > 0 ? '+' : b.goal.adj < 0 ? '−' : '±'}${Math.abs(b.goal.adj)}</b></div>
          ${b.floored ? `<div class="li"><span>Safety floor</span><b>${fmtN(b.floor)}</b></div>` : ''}
        </div>
        <p class="lede">Steps, ${esc(top.name.toLowerCase())} and every workout you log get added back on top of this.</p>
        ${b.floored ? `<p class="fine">Kira never sets a budget below ${fmtN(b.floor)} kcal. Check with a doctor before eating less than that.</p>` : ''}
      </div>
      <div class="foot"><button class="btn chili" data-a="finishOnboarding">Go to my day</button></div></div>`;
  };

  function dayTotals(k) {
    const p = db.profile, dd = day(k), b = budget(p);
    const sk = stepsKcal(dd.steps || 0, p.weight);
    const ak = dd.acts.reduce((t, a) => t + a.kcal, 0);
    const eaten = dd.meals.reduce((t, m) => t + m.kcal, 0);
    const active = sk + ak, bud = b.target + active, left = bud - eaten;
    return { b, sk, ak, eaten, active, bud, left, dd };
  }

  S.dash = () => {
    const p = db.profile, k = ui.view, t = dayTotals(k);
    const top = actById[p.picks[0]] || ACTS[0];
    const isToday = k === today();
    const yest = dayKey(new Date(Date.now() - 864e5));
    const dlabel = isToday ? 'Today' : k === yest ? 'Yesterday' : keyToDate(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const hr = new Date().getHours();
    const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const C = 2 * Math.PI * 74, frac = Math.max(0, Math.min(1, t.eaten / t.bud));
    const meals = t.dd.meals.map((m, i) => `<div class="mrow">
        <span class="micon" style="background:${(GROUPS[(dishById[m.dishId] || {}).group] || GROUPS.Malay).bg}">${m.thumb ? `<img src="${m.thumb}" alt="">` : food((dishById[m.dishId] || {}).icon, 40)}</span>
        <span class="col grow min0"><b>${esc(m.name)}</b><small>${esc(m.time)} · ${esc(m.detail)}</small></span>
        <span class="col end"><b>${fmtN(m.kcal)} kcal</b><small class="green">≈ ${fmtMin(minsFor(m.kcal, top.met, p.weight))}</small></span>
        <button class="del" data-a="delMeal" data-v="${i}" aria-label="Delete ${esc(m.name)}">${ICON.close}</button></div>`).join('');
    const acts = t.dd.acts.map((a, i) => { const ac = actById[a.id] || ACTS[0]; return `<div class="mrow">
        <span class="aicon" style="background:${ac.col};color:${ac.fg}">${esc(a.name.charAt(0))}</span>
        <span class="col grow min0"><b>${esc(a.name)}</b><small>${esc(a.detail)}</small></span>
        <b class="green">+${fmtN(a.kcal)} kcal</b>
        <button class="del" data-a="delAct" data-v="${i}" aria-label="Delete ${esc(a.name)}">${ICON.close}</button></div>`; }).join('');
    return `<div class="screen dash">
      <div class="scroll">
        <div class="dhead">${tile('tD', 24)}
          <div class="row between gap12 dheadin">
            <div class="col gap4"><span class="dsub">${esc(keyToDate(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }))}</span><span class="display dgreet">${isToday ? greet : dlabel}</span>
              <div class="row gap8 daynav"><button class="chipbtn" data-a="prevDay" aria-label="Previous day">${ICON.back}</button><span class="daylabel">${esc(dlabel)}</span><button class="chipbtn" data-a="nextDay" aria-label="Next day" ${isToday ? 'disabled' : ''}>${ICON.fwd}</button></div></div>
            <div class="col center gap6"><div class="bob">${tupat('wave', 82, 'Tupat waving')}</div><button class="chipbtn" data-a="openSettings" aria-label="Settings">${ICON.gear}</button></div>
          </div></div>
        <div class="dbody col gap14">
          <div class="card ringcard">
            <div class="ring"><svg width="150" height="150" viewBox="0 0 180 180" role="img" aria-label="${fmtN(t.eaten)} of ${fmtN(t.bud)} kcal eaten"><circle cx="90" cy="90" r="74" fill="none" stroke="#F1E9D6" stroke-width="18"/><circle cx="90" cy="90" r="74" fill="none" stroke="#2A1A12" stroke-width="1.5" stroke-dasharray="3 6"/><circle cx="90" cy="90" r="74" fill="none" stroke="${t.left < 0 ? '#C8361D' : '#1E6B3C'}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 90 90)"/></svg>
              <div class="ringin"><span class="display ringnum">${fmtN(Math.abs(t.left))}</span><small>${t.left < 0 ? 'kcal over' : 'kcal left'}</small></div></div>
            <div class="col gap10"><div class="stat"><small>Eaten</small><b>${fmtN(t.eaten)}</b></div><div class="stat"><small>Daily budget</small><b>${fmtN(t.b.target)}</b></div><div class="stat"><small>Active burn</small><b class="green">+${fmtN(t.active)}</b></div></div>
          </div>
          ${ui.banner ? `<div class="banner"><span class="bcheck">${ICON.check}</span><span class="col grow"><small>Tupat says</small><b>${esc(ui.banner)}</b></span><button class="del" data-a="dismissBanner" aria-label="Dismiss">${ICON.close}</button></div>` : ''}
          ${ui.undo ? `<div class="banner undo"><span class="grow">Deleted ${esc(ui.undo.item.name)}.</span><button class="linkbtn" data-a="undo">Undo</button></div>` : ''}
          <div class="card stepcard">
            <span class="sicon">${ICON.sync}</span>
            ${ui.editSteps ? `<label class="col grow gap4"><small>Steps ${isToday ? 'today' : 'that day'}</small><input id="stepsIn" type="number" inputmode="numeric" min="0" max="100000" value="${t.dd.steps || ''}" placeholder="e.g. 6500"></label><button class="btn small green" data-a="saveSteps">Save</button>`
              : `<span class="col grow"><b>${fmtN(t.dd.steps || 0)} steps · ${fmtN(t.sk)} kcal</b>${t.dd.stepsAt && t.dd.stepsSync === t.dd.steps ? `<small>From your phone · synced ${esc(timeLabel(t.dd.stepsAt))}</small>` : `<small>Type in from your phone's step counter</small>`}${STEPS_EP && !db.settings.stepKey ? '<button class="linkbtn left" data-a="openStepSync">Sync from my phone</button>' : ''}</span><button class="btn small ghost" data-a="editSteps">Edit</button>`}
          </div>
          <div class="sechead"><span class="display">Makan ${isToday ? 'today' : ''}</span><small>in ${esc(top.name.toLowerCase())} minutes</small></div>
          <div class="card list">${meals || '<p class="empty">Nothing logged yet. Tap Log meal to start.</p>'}</div>
          <div class="sechead"><span class="display">Movement</span></div>
          <div class="card list">${acts || '<p class="empty">No workouts yet. Played badminton without a watch? Log it below.</p>'}</div>
          <button class="linkbtn center" data-a="openSources">Where the numbers come from</button>
        </div>
      </div>
      <div class="bottombar">${songket('sD')}<div class="row gap10 bbin">
        <button class="btn ghost" data-a="openAct">${ICON.plus}Activity</button>
        <button class="btn chili grow" data-a="openLog">${ICON.plus}Log meal</button></div></div>
    </div>`;
  };

  function searchResults(q) {
    q = q.trim().toLowerCase();
    if (!q) return null;
    return D.filter(inFilter).map((d) => {
      const nm = d.name.toLowerCase(), terms = [nm].concat(d.aliases);
      let score = 99, hit = '';
      terms.forEach((t) => {
        const i = t.indexOf(q);
        if (i >= 0) { const sc = i === 0 ? 0 : 1; if (sc < score) score = sc; if (t !== nm && nm.indexOf(q) < 0 && !hit) hit = t; }
        else if (q.length >= 3) {
          // typo tolerance: compare to each word and to the start of the term
          const words = t.split(/\s+/).concat([t.slice(0, q.length)]);
          if (words.some((wd) => lev(q, wd.slice(0, Math.max(q.length, wd.length))) <= 1 || lev(q, wd.slice(0, q.length)) <= 1)) { if (score > 2) score = 2; if (!hit && nm.indexOf(q) < 0) hit = t; }
        }
      });
      return { d, hit, score };
    }).filter((r) => r.score < 99).sort((a, b) => a.score - b.score || a.d.name.length - b.d.name.length);
  }
  function dishRow(d, hit) {
    const g = GROUPS[d.group] || GROUPS.Malay;
    return `<button class="drow" data-a="pickDish" data-v="${d.id}">
      <span class="dicon" style="background:${g.bg}">${food(d.icon, 38)}</span>
      <span class="col grow min0"><b>${esc(d.name)}</b><span class="row gap6 wrap"><span class="gchip" style="background:${g.bg};color:${g.fg}">${esc(d.group)}</span><small>${esc(d.serving)}</small>${d.src === 'est' ? '<span class="gchip est">Not official</span>' : ''}</span>${hit ? `<small class="hit">Matched “${esc(hit)}”</small>` : ''}</span>
      <b class="nowrap">${fmtN(d.kcal)} kcal</b></button>`;
  }
  function resultsHTML() {
    const res = searchResults(ui.query);
    if (res) {
      if (!res.length) return ui.country !== 'all' ? `<div class="empty col gap10"><span>No dish matches “${esc(ui.query)}” in this tab.</span><button class="btn small ghost" data-a="setCountry" data-v="all">Search all dishes</button></div>` : `<p class="empty">No dish matches “${esc(ui.query)}” yet. Try another spelling.</p>`;
      return `<span class="label up">${res.length} match${res.length === 1 ? '' : 'es'}</span>` + res.map((r) => dishRow(r.d, r.hit)).join('');
    }
    const recent = recentIds();
    const rec = ui.country === 'all' ? recent.slice(0, 6).map((id) => dishById[id]) : [];
    const pop = D.filter((d) => rec.indexOf(d) < 0 && inFilter(d));
    const head = ui.country === 'all' ? 'All dishes' : ui.country === 'FF' ? (ui.chain || 'All chains') : (COUNTRIES.find((c) => c.id === ui.country) || {}).label;
    const est = ui.country === 'FF' && pop.some((d) => d.src === 'est') ? `<small class="fine">Dishes marked “Not official” use rough numbers because that chain doesn’t publish Malaysian calories.</small>` : '';
    return (rec.length ? `<span class="label up">Recent</span>${rec.map((d) => dishRow(d)).join('')}` : '') + `<span class="label up">${esc(head)} · ${pop.length}</span>${est}${pop.map((d) => dishRow(d)).join('')}`;
  }

  S.log = () => {
    const a = ui.ai, has = !!ui.photo, ep = aiEndpoint();
    let panel;
    if (!has) {
      panel = `<button class="snap" data-a="snap"><span class="snapicon">${ICON.cam}</span><b>Snap your plate</b><small>${ep ? 'Tupat will guess the dish' : 'Then pick the dish below'}</small></button>`;
    } else {
      let status = '';
      if (a.state === 'busy') status = '<div class="aistat pulse">Tupat is checking your plate…</div>';
      else if (a.state === 'done' && !a.isFood) status = '<div class="aistat">Tupat can’t see food in this photo. Pick it below.</div>';
      else if (a.state === 'done' && a.matches.length) status = `<div class="aires"><span class="label">Tupat thinks it’s…</span>${a.matches.map((m) => { const d = dishById[m.id]; return d ? `<button class="aimatch" data-a="pickDish" data-v="${d.id}"><span class="dicon small">${food(d.icon, 30)}</span><b class="grow">${esc(d.name)}</b><small>${Math.round((m.confidence || 0) * 100)}%</small></button>` : ''; }).join('')}<small class="fine">Not right? Search below.${a.remaining != null ? ` · ${a.remaining} photo guess${a.remaining === 1 ? '' : 'es'} left today` : ''}</small></div>`;
      else if (a.state === 'limit') status = `<div class="aistat">You’ve used today’s ${a.limit || 10} free photo guesses. Pick the dish below. Tupat’s back tomorrow!</div>`;
      else if (a.state === 'error') status = `<div class="aistat">${esc(a.msg || 'Couldn’t reach the AI.')} Pick it below.</div>`;
      else if (a.state === 'off') status = '<div class="aistat">Photo added. Now pick the dish below.</div>';
      panel = `<div class="photo"><img src="${ui.photo}" alt="Your meal photo"><button class="retake" data-a="snap">Retake</button></div>${status}`;
    }
    return `<div class="screen col">
      ${topbar('goDash', 'Log a meal')}
      <div class="scroll col">
        <div class="pad col gap12">${panel}
          ${ep && !has ? '<p class="fine center">Photos are sent to Google Gemini to identify the dish, then discarded by Kira.</p>' : ''}
          <label class="label" for="q">Or search, slang welcome</label>
          <div class="searchbox">${ICON.search}<input id="q" type="search" autocomplete="off" placeholder="ckt, nasgor, teh peng…" value="${esc(ui.query)}" data-in="query"></div>
          ${ui.query ? '' : (() => {
            // Your last few dishes become one-tap chips (opened the way you had them). New phones get slang examples.
            const again = recentIds().slice(0, 6).map((id) => dishById[id]);
            return again.length
              ? `<span class="label">Again?</span><div class="hscroll">${again.map((d) => `<button class="chip again" data-a="pickDish" data-v="${d.id}">${food(d.icon, 26)}${esc(d.name.length > 22 ? d.name.slice(0, 21) + '…' : d.name)}</button>`).join('')}</div>`
              : `<div class="hscroll">${['ckt', 'nasgor', 'roti', 'bakso', 'teh tarik', 'big mac'].map((c) => `<button class="chip" data-a="quick" data-v="${c}">${c}</button>`).join('')}</div>`;
          })()}
        </div>
        <div class="tabs" role="tablist" aria-label="Filter by country">${COUNTRIES.map((c) => `<button class="tab${ui.country === c.id ? ' on' : ''}" role="tab" aria-selected="${ui.country === c.id}" data-a="setCountry" data-v="${c.id}">${c.id === 'all' || c.id === 'FF' ? '' : `<span class="flag f${c.id}"></span>`}${esc(c.label)}</button>`).join('')}</div>
        ${ui.country === 'FF' ? `<div class="tabs sub">${[''].concat(CHAINS).map((ch) => `<button class="chip${ui.chain === ch ? ' on' : ''}" data-a="setChain" data-v="${esc(ch)}">${esc(ch || 'All chains')}</button>`).join('')}</div>` : ''}
        <div class="pad col" id="results">${resultsHTML()}</div>
      </div></div>`;
  };

  function selCalc() {
    const s = ui.sel, d = dishById[s.dishId];
    const portions = PORT[kind(d)] || PORT.main, p = portions[s.pIdx] || portions[0];
    const mods = MODS[kind(d)] || null, md = mods ? mods.opts[s.mIdx] : null;
    const adds = (ADDS[kind(d)] || []).filter((x) => s.adds.indexOf(x.id) >= 0);
    const base = Math.round(d.kcal * p.m);
    const addK = adds.reduce((t, x) => t + x.d, 0);
    const total = Math.max(5, base + (md ? md.d : 0) + addK);
    return { d, p, portions, mods, md, adds, base, addK, total };
  }

  S.cal = () => {
    const c = selCalc(), d = c.d, w = db.profile.weight, top = actById[db.profile.picks[0]] || ACTS[0];
    const parts = [`${d.kcal} × ${c.p.m}`];
    if (c.md && c.md.d) parts.push((c.md.d > 0 ? '+ ' : '− ') + Math.abs(c.md.d));
    c.adds.forEach((x) => parts.push('+ ' + x.d));
    return `<div class="screen col">${topbar('backToLog', 'Quick adjust', `<button class="iconbtn" data-a="shareSel" aria-label="Share this combo">${ICON.share}</button>`)}
      <div class="scroll pad col gap18">
        <div class="col center"><div class="bigicon">${ui.photo && ui.sel.fromPhoto ? `<img src="${ui.photo}" alt="">` : food(d.icon, 74)}</div>
          <div class="stall"><div class="stallin"><small>${esc(d.chain || d.group + ' stall')}</small><span class="display">${esc(d.name)}</span><small>${esc(d.serving)}</small></div></div></div>
        <div class="card col gap6 calbox">
          <div class="row gap6 base"><span class="display calnum">${fmtN(c.total)}</span><span class="unit">kcal</span></div>
          <small class="mono">${parts.join(' ')} = ${fmtN(c.total)} kcal</small>
          <div class="row gap6 wrap">${srcBadge(d)}<span class="eq">≈ ${fmtMin(minsFor(c.total, top.met, w))} of ${esc(top.name.toLowerCase())}</span></div>
          ${d.note ? `<small class="fine">${esc(d.note)}</small>` : ''}
        </div>
        ${ui.sel.shared ? '<p class="hint">Opened from a shared link. Change anything before you log it.</p>' : ui.sel.usual ? '<p class="hint">Set to how you had it last time.</p>' : ''}
        <div class="col gap10"><span class="label">Portion</span><div class="grid3">${c.portions.map((p, i) => pill(p.label, i === ui.sel.pIdx, 'setPortion', i, '×' + p.m)).join('')}</div></div>
        ${c.mods ? `<div class="col gap10"><span class="label">${esc(c.mods.title)}</span><div class="grid2">${c.mods.opts.map((o, i) => pill(o.label, i === ui.sel.mIdx, 'setMod', i, (o.d > 0 ? '+' : o.d < 0 ? '−' : '±') + Math.abs(o.d) + ' kcal')).join('')}</div>${c.md && c.md.note ? `<small class="fine">${esc(c.md.label)}: ${esc(c.md.note)}</small>` : ''}</div>` : ''}
        ${(ADDS[kind(d)] || []).length ? `<div class="col gap10"><span class="label">Tambah (MOH values)</span><div class="row gap8 wrap">${ADDS[kind(d)].map((x) => `<button class="chip${ui.sel.adds.indexOf(x.id) >= 0 ? ' on' : ''}" data-a="toggleAdd" data-v="${x.id}" aria-pressed="${ui.sel.adds.indexOf(x.id) >= 0}">${esc(x.label)} · ${x.d}</button>`).join('')}</div></div>` : ''}
        <p class="fine">Restaurant portions vary. Treat these as good estimates, not exact counts.</p>
      </div>
      <div class="foot"><button class="btn chili" data-a="saveMeal">Log it · ${fmtN(c.total)} kcal</button></div></div>`;
  };

  S.pay = () => {
    const L = ui.last, p = db.profile, w = p.weight;
    const d = dishById[L.dishId];
    const picks = p.picks.map((id) => actById[id]).filter(Boolean), top = picks[0] || ACTS[0];
    let tip = '';
    if (d && d.swap) {
      const to = d.swap.to ? dishById[d.swap.to] : null;
      const saved = to ? d.kcal - to.kcal : 0;
      tip = `<div class="tipcard"><small>Tupat's tip for next time</small><b>${esc(d.swap.text)}.</b>${saved > 0 ? `<span>Saves ~${saved} kcal (MOH values), about ${fmtMin(minsFor(saved, top.met, w))} of ${esc(top.name.toLowerCase())}.</span>` : ''}</div>`;
    }
    const secs = L.secs;
    return `<div class="screen pay">
      ${tile('tP', 28)}
      <div class="paytupat bob">${tupat('cheer', 118, 'Tupat cheering')}</div>
      <div class="scroll pad col gap16 payin">
        <div class="row gap12 center-y"><span class="payicon">${L.thumb ? `<img src="${L.thumb}" alt="">` : food(d ? d.icon : 'kandar', 50)}</span>${secs ? `<span class="kaya-pill">Logged in ${secs < 60 ? secs + 's' : Math.floor(secs / 60) + 'm ' + (secs % 60) + 's'}</span>` : ''}</div>
        <div class="col gap4 payhead"><span class="paysub">${esc(L.name)} · ${esc(L.detail)}</span><div class="row gap8 base"><span class="display paynum">${fmtN(L.kcal)}</span><span class="paysub">kcal</span></div></div>
        <div class="col gap8"><span class="display payh">Same as about…</span>
          ${picks.map((a) => `<div class="eqrow"><b>${esc(a.name)}</b><span class="display">${fmtMin(minsFor(L.kcal, a.met, w))}</span></div>`).join('')}
          <span class="paysub">or roughly ${fmtN(minsFor(L.kcal, 4.3, w) * 100)} brisk steps</span></div>
        ${tip}
        <div class="grow"></div>
        <div class="grid2"><button class="btn ghost light" data-a="shareLast">${ICON.share}Share</button><button class="btn cream" data-a="goDash">Done</button></div>
      </div></div>`;
  };

  S.act = () => {
    const p = db.profile, s = ui.act, a = actById[s.id] || ACTS[0];
    const order = p.picks.map((id) => actById[id]).filter(Boolean).concat(ACTS.filter((x) => p.picks.indexOf(x.id) < 0));
    const burn = Math.round(kpm(s.intense ? a.hi : a.met, p.weight) * s.dur);
    return `<div class="screen col">${topbar('goDash', 'Log activity')}
      <div class="scroll pad col gap18">
        <h2 class="display h2">What did you play?</h2>
        <div class="col gap8">${order.map((x) => `<button class="actrow${x.id === s.id ? ' on' : ''}" data-a="setAct" data-v="${x.id}" aria-pressed="${x.id === s.id}">
          <span class="aicon" style="background:${x.col};color:${x.fg}">${esc(x.name.charAt(0))}</span>
          <span class="col grow"><b>${esc(x.name)}</b><small>${esc(x.tag)} · ~${Math.round(kpm(x.met, p.weight) * 30)} kcal per 30 min</small></span>${p.picks.indexOf(x.id) >= 0 ? '<small class="up">Top 3</small>' : ''}</button>`).join('')}</div>
        <div class="col gap10"><span class="label">Intensity</span><div class="grid2">${pill('Casual', !s.intense, 'setIntense', '0', 'MET ' + a.met)}${pill('Intense', s.intense, 'setIntense', '1', 'MET ' + a.hi)}</div><small class="fine">${esc(a.name)}: ${esc(a.metNote)} (Compendium of Physical Activities)</small></div>
        <div class="col gap10"><span class="label">Duration</span><div class="durgrid">${DURS.map((m) => pill(m + 'm', m === s.dur, 'setDur', m)).join('')}</div></div>
      </div>
      <div class="foot"><button class="btn green" data-a="saveAct">Log it · +${fmtN(burn)} kcal</button></div></div>`;
  };

  S.settings = () => {
    const d = ui.draft, ep = db.settings.aiEndpoint || '';
    const field = (k, label, unit) => `<div class="stepper"><span class="slabel">${label}</span><button class="round kaya" data-a="dec" data-v="${k}" aria-label="Decrease ${label}">−</button><span class="sval">${d[k]} <small>${unit}</small></span><button class="round kaya" data-a="inc" data-v="${k}" aria-label="Increase ${label}">+</button></div>`;
    const b = budget(d);
    return `<div class="screen col">${topbar('saveSettings', 'Settings')}
      <div class="scroll pad col gap18">
        <h2 class="display h2">You</h2>
        <div class="grid3">${GOALS.map((g) => pill(g.label, d.goal === g.id, 'setGoal', g.id)).join('')}</div>
        <div class="grid2">${pill('Female', d.sex === 'f', 'setSex', 'f')}${pill('Male', d.sex === 'm', 'setSex', 'm')}</div>
        <div class="col gap10">${field('age', 'Age', 'yrs')}${field('height', 'Height', 'cm')}${field('weight', 'Weight', 'kg')}</div>
        <p class="fine">Daily budget: <b>${fmtN(b.target)} kcal</b>${b.floored ? ' (safety floor)' : ''}</p>
        <div class="col gap10"><span class="label">Top 3 moves (${d.picks.length}/3)</span><div class="row gap8 wrap">${ACTS.map((a) => `<button class="chip${d.picks.indexOf(a.id) >= 0 ? ' on' : ''}" data-a="togglePick" data-v="${a.id}" aria-pressed="${d.picks.indexOf(a.id) >= 0}">${esc(a.name)}</button>`).join('')}</div></div>
        <h2 class="display h2">AI photo recognition</h2>
        <p class="lede">${aiEndpoint() ? 'On. Photos go to your AI function to guess the dish.' : 'Off. Paste your Supabase function URL to turn it on for this phone.'}</p>
        <label class="col gap6"><span class="label">Function URL</span><input id="epIn" class="textin" type="url" placeholder="https://xxxx.supabase.co/functions/v1/identify-dish" value="${esc(ep)}"></label>
        <button class="btn small green" data-a="saveEndpoint">Save URL</button>
        ${STEPS_EP ? `<h2 class="display h2">Step sync</h2>
        <p class="lede">${db.settings.stepKey ? 'On. Your phone sends its step count to Kira.' : 'Let your iPhone or Android phone send its step count to Kira, so you don\u2019t type it in.'}</p>
        <button class="btn ghost" data-a="openStepSync">${db.settings.stepKey ? 'Step sync settings' : 'Set up step sync'}</button>` : ''}
        <h2 class="display h2">Your data</h2>
        <p class="lede">Everything is saved only on this phone.</p>
        <button class="btn ghost" data-a="exportData">Download my data (.json)</button>
        ${ui.confirmReset ? '<button class="btn chili" data-a="resetAll">Tap again to delete everything</button>' : '<button class="btn ghost" data-a="resetAsk">Delete all my data</button>'}
        <button class="linkbtn" data-a="openSources">Sources &amp; disclaimer</button>
      </div>
      <div class="foot"><button class="btn green" data-a="saveSettings">Save &amp; back</button></div></div>`;
  };

  S.stepsync = () => {
    const k = db.settings.stepKey, link = k ? stepLink() : '';
    const back = ui.from === 'settings' ? 'openSettings' : 'goDash';
    const last = Object.keys(db.days).filter((d) => db.days[d].stepsAt).sort().pop();
    const os = ui.stepOs || (/android/i.test(navigator.userAgent) ? 'android' : 'iphone');
    const apk = 'https://github.com/mirwan-max/kira/releases/latest/download/kira-steps.apk';
    // Opens Kira Steps with the code filled in; if it isn't installed, Chrome goes to the download instead.
    const connect = k ? `intent://setup?key=${encodeURIComponent(k)}#Intent;scheme=kirasteps;package=io.github.mirwanmax.kirasteps;S.browser_fallback_url=${encodeURIComponent(apk)};end` : '';
    const iphone = `<div class="card col gap8 srccard"><b>1. Copy your link</b>
          <span class="codebox">${esc(link)}</span>
          <button class="btn small green" data-a="copyStepLink">Copy link</button>
          <small class="fine">This link is your private key. Anyone with it can change your step count, so don’t share it.</small></div>
        <div class="card col gap6 srccard"><b>2. Build the Shortcut (once, about 3 minutes)</b>
          <ol class="howto">
            <li>Open the <b>Shortcuts</b> app, tap <b>+</b> and name it <b>Kira steps</b>.</li>
            <li>Add <b>Find Health Samples</b>. Set the type to <b>Steps</b>, then <b>Add Filter</b> → <b>Start Date</b> <b>is today</b>.</li>
            <li>Add <b>Calculate Statistics</b> and choose <b>Sum</b>.</li>
            <li>Add <b>Text</b>. Paste your link, then tap <b>Statistics</b> in the bar above the keyboard so it sits right after <b>steps=</b>.</li>
            <li>Add <b>Get Contents of URL</b>.</li>
            <li>Add <b>Show Notification</b> with <b>Contents of URL</b>, so you see “Kira got … steps”.</li>
            <li>Tap ▶ to run it. Allow Health access and allow it to connect when asked.</li>
          </ol>
          <small class="fine">Wear an Apple Watch and the number looks about double? In step 2, add a second filter: <b>Source</b> <b>is</b> your watch.</small></div>
        <div class="card col gap6 srccard"><b>3. Make it run by itself</b>
          <ol class="howto">
            <li>In Shortcuts, open <b>Automation</b> → <b>+</b> → <b>Time of Day</b>.</li>
            <li>Pick a time you’re usually on your phone, like <b>9:00 pm</b>, <b>Daily</b>, then <b>Run Immediately</b>.</li>
            <li>Choose <b>Kira steps</b>. Add a second time, like 11:30 pm, to catch late walks.</li>
          </ol>
          <small class="fine">iPhone keeps Health locked while the phone is locked, so a run at a locked moment may get nothing. You can always tap the Shortcut by hand, or add it to your Home Screen.</small></div>`;
    const android = `<div class="card col gap8 srccard"><b>1. Install Kira Steps</b>
          <span>A small free helper app. It reads your step total from Health Connect and sends it to Kira about once an hour.</span>
          <a class="btn small green" href="${apk}">Download Kira Steps (.apk)</a>
          <small class="fine">It isn’t on the Play Store yet, so Android will ask you to allow installing from your browser. Only download it from this button.</small></div>
        <div class="card col gap8 srccard"><b>2. Connect it to Kira</b>
          <a class="btn small chili" href="${connect}">Connect Kira Steps</a>
          <span>This opens Kira Steps with your code filled in. Then tap <b>Allow step access</b> and turn on <b>Steps</b> and <b>Access data in the background</b>.</span>
          <small class="fine">Button doesn’t open the app? Copy your link below and paste it in Kira Steps instead.</small>
          <span class="codebox">${esc(link)}</span>
          <button class="btn small ghost" data-a="copyStepLink">Copy link</button></div>
        <div class="card col gap6 srccard"><b>Good to know</b>
          <ul class="howto">
            <li>On Android 13 or older, Kira Steps will ask you to install <b>Health Connect</b> from the Play Store first.</li>
            <li>Samsung Health: open its <b>Settings → Health Connect</b> and allow it to share <b>Steps</b>.</li>
            <li>Some phones only let it read steps while it’s open. Then open Kira Steps now and then, and it syncs straight away.</li>
          </ul></div>`;
    return `<div class="screen col">${topbar(back, 'Step sync')}
      <div class="scroll pad col gap14">
        <h2 class="display h2">Steps from your phone</h2>
        <p class="lede">Kira is a website, so it can’t read your phone’s step counter by itself. A Shortcut (iPhone) or the Kira Steps helper (Android) sends today’s step total to Kira. Only that number is sent.</p>
        <div class="grid2" role="tablist">${pill('iPhone', os === 'iphone', 'setStepOs', 'iphone')}${pill('Android', os === 'android', 'setStepOs', 'android')}</div>
        ${!k ? `<button class="btn green" data-a="stepKeyNew">Start: make my sync link</button>`
        : `${os === 'android' ? android : iphone}
        <div class="card col gap8 srccard"><b>${os === 'android' ? '3' : '4'}. Check it worked</b>
          <span>${last ? `Last sync: <b>${fmtN(db.days[last].stepsSync)} steps</b> for ${last === today() ? 'today' : esc(last)}, sent at ${esc(timeLabel(db.days[last].stepsAt))}.` : `Nothing received yet. ${os === 'android' ? 'Tap Sync now in Kira Steps' : 'Run the Shortcut'}, then tap below.`}</span>
          <button class="btn small ghost" data-a="checkSteps">Check for steps now</button></div>
        <p class="fine">Kira checks for new steps each time you open it. Steps you type in by hand stay until the next sync replaces them.</p>
        ${ui.confirmStepOff ? '<button class="btn chili" data-a="stepKeyOff">Tap again to turn off step sync</button>' : '<button class="linkbtn" data-a="stepOffAsk">Turn off step sync</button>'}`}
      </div></div>`;
  };

  S.sources = () => `<div class="screen col">${topbar(ui.from === 'settings' ? 'openSettings' : 'goDash', 'Sources')}
    <div class="scroll pad col gap14">
      <h2 class="display h2">Where the numbers come from</h2>
      ${['moh', 'astar', 'tkpi', 'built', 'mcd', 'est', 'healthhub', 'compendium'].map((k) => `<div class="card col gap4 srccard"><b>${esc(SRC[k].short)}</b><span>${esc(SRC[k].long)}</span><a href="${SRC[k].url}" target="_blank" rel="noopener">Open source</a></div>`).join('')}
      <div class="card col gap6 srccard"><b>How Kira calculates</b>
        <span>Meal = standard serving kcal × portion + sweetness/kuah adjustment + add-ons.</span>
        <span>Exercise minutes = meal kcal ÷ (MET × 3.5 × your weight ÷ 200).</span>
        <span>Daily budget = Mifflin-St Jeor resting burn × 1.2, plus your goal, plus everything you burn.</span>
        <span>Steps ≈ 0.04 kcal per step at 70 kg, scaled to your weight (estimate).</span></div>
      <div class="note green"><b>Not medical advice</b><span>Kira gives estimates for general wellness. If you have a health condition, are pregnant, or are under 18, talk to a doctor or dietitian before changing how you eat.</span></div>
    </div></div>`;

  /* ---------------- remembered choices & links ---------------- */
  function recentIds() {
    const recent = [];
    Object.keys(db.days).sort().reverse().forEach((k) => db.days[k].meals.slice().reverse().forEach((m) => { if (m.dishId && recent.indexOf(m.dishId) < 0 && dishById[m.dishId]) recent.push(m.dishId); }));
    return recent;
  }
  function rememberTab() { db.settings.logTab = { country: ui.country, chain: ui.chain }; save(); }
  // Keep only choices that exist for this dish, so an old or hand-typed link can't break the screen.
  function cleanSel(d, u) {
    const k = kind(d), P = PORT[k] || PORT.main, M = MODS[k], ADD = (ADDS[k] || []).map((x) => x.id);
    const p = Number(u.p), m = Number(u.m);
    return {
      pIdx: Number.isInteger(p) && p >= 0 && p < P.length ? p : (k === 'main' || k === 'drink' || k === 'sate' ? 1 : 0),
      mIdx: M && Number.isInteger(m) && m >= 0 && m < M.opts.length ? m : (M ? M.def : 0),
      adds: (Array.isArray(u.a) ? u.a : String(u.a || '').split(',')).filter((x, i, arr) => ADD.indexOf(x) >= 0 && arr.indexOf(x) === i)
    };
  }
  const validTab = (t) => COUNTRIES.some((c) => c.id === t);
  // The address bar mirrors what's on screen, so any screen can be bookmarked or shared.
  function stateQuery() {
    if (ui.screen === 'log') {
      const q = new URLSearchParams(); q.set('tab', ui.country); if (ui.country === 'FF' && ui.chain) q.set('chain', ui.chain);
      return '?' + q.toString();
    }
    if (ui.screen === 'cal' && ui.sel) return comboQuery(ui.sel);
    return '';
  }
  function comboQuery(sel) {
    const q = new URLSearchParams(); q.set('dish', sel.dishId);
    q.set('p', sel.pIdx); if (MODS[kind(dishById[sel.dishId])]) q.set('m', sel.mIdx); if (sel.adds && sel.adds.length) q.set('a', sel.adds.join(','));
    return '?' + q.toString().replace(/%2C/g, ',');
  }
  function syncUrl() {
    try { const want = location.pathname + stateQuery(); if (want !== location.pathname + location.search) history.replaceState(null, '', want); } catch (e) { /* ignore */ }
  }
  function applyUrl() {
    let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    if (q.has('dish') && dishById[q.get('dish')]) {
      const d = dishById[q.get('dish')];
      ui.pending = Object.assign({ dishId: d.id, fromPhoto: false, usual: false, shared: true }, cleanSel(d, { p: q.get('p'), m: q.get('m'), a: q.get('a') || '' }));
    } else if (q.has('tab') || q.has('log')) {
      const t = q.get('tab');
      ui.pendingTab = { country: validTab(t) ? t : ui.country, chain: CHAINS.indexOf(q.get('chain')) >= 0 ? q.get('chain') : '' };
    }
    openPending();
  }
  function openPending() {
    if (!db.profile) return; // finish setup first; the link opens right after
    if (ui.pending) { ui.sel = ui.pending; ui.pending = null; ui.logStart = Date.now(); ui.screen = 'cal'; }
    else if (ui.pendingTab) { ui.country = ui.pendingTab.country; ui.chain = ui.country === 'FF' ? ui.pendingTab.chain : ''; ui.pendingTab = null; rememberTab(); ui.logStart = Date.now(); ui.screen = 'log'; }
  }
  function shareCombo(sel, kcal, name) {
    const top = actById[db.profile.picks[0]] || ACTS[0];
    const url = location.origin + location.pathname + comboQuery(sel);
    const text = `${name}: ${fmtN(kcal)} kcal ≈ ${fmtMin(minsFor(kcal, top.met, db.profile.weight))} of ${top.name.toLowerCase()}, on Kira`;
    if (navigator.share) { navigator.share({ title: 'Kira', text, url }).catch(() => {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(() => toast('Link copied. Paste it anywhere.'), () => toast('Couldn\u2019t copy. Use the address bar instead.'));
    else toast('Use the address bar to copy this link.');
  }

  /* ---------------- render ---------------- */
  let lastScreen = null;
  function render() {
    const sc = app.querySelector('.scroll');
    const keep = sc && lastScreen === ui.screen ? sc.scrollTop : 0;
    app.innerHTML = (S[ui.screen] || S.dash)();
    const sc2 = app.querySelector('.scroll'); if (sc2) sc2.scrollTop = keep;
    lastScreen = ui.screen;
    syncUrl();
    app.querySelectorAll('.tabs').forEach((row) => { const on = row.querySelector('.on'); if (on && (on.offsetLeft + on.offsetWidth > row.scrollLeft + row.clientWidth || on.offsetLeft < row.scrollLeft)) row.scrollLeft = on.offsetLeft - 20; });
  }
  function renderResults() { const r = document.getElementById('results'); if (r) r.innerHTML = resultsHTML(); }

  /* ---------------- photo + AI ---------------- */
  function loadImage(file) {
    return new Promise((res, rej) => { const url = URL.createObjectURL(file); const img = new Image(); img.onload = () => { URL.revokeObjectURL(url); res(img); }; img.onerror = rej; img.src = url; });
  }
  function shrink(img, max, q) {
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  }
  async function handlePhoto(file) {
    if (!file) return;
    try {
      const img = await loadImage(file);
      ui.photo = shrink(img, 768, 0.8);
      ui.thumb = shrink(img, 128, 0.6);
    } catch (e) { toast('Could not read that photo.'); return; }
    const ep = aiEndpoint();
    ui.ai = { state: ep ? 'busy' : 'off', matches: [], isFood: true, msg: '' };
    render();
    if (!ep) { const q = document.getElementById('q'); if (q) q.focus(); return; }
    try {
      const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 25000);
      const r = await fetch(ep, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ image: ui.photo.split(',')[1], mime: 'image/jpeg', deviceId: deviceId(), dishes: D.map((d) => ({ id: d.id, name: d.chain ? d.chain + ' ' + d.name : d.name, aliases: d.aliases.slice(0, 3) })) })
      });
      clearTimeout(to);
      const j = await r.json().catch(() => ({}));
      if (r.status === 429 && j.error === 'daily_limit') { ui.ai = { state: 'limit', matches: [], isFood: true, msg: '', limit: j.limit }; if (ui.screen === 'log') render(); return; }
      if (!r.ok) throw new Error(j.error === 'gemini_error' && j.status === 429 ? 'The free AI limit is used up for now.' : 'The AI didn’t answer.');
      ui.ai = { state: 'done', matches: (j.matches || []).filter((m) => dishById[m.id]).slice(0, 3), isFood: j.isFood !== false, msg: '', remaining: typeof j.remaining === 'number' ? j.remaining : null };
    } catch (e) {
      ui.ai = { state: 'error', matches: [], isFood: true, msg: e.name === 'AbortError' ? 'The AI took too long.' : (e.message || 'Couldn’t reach the AI.') };
    }
    if (ui.screen === 'log') render();
  }
  cam.addEventListener('change', () => { const f = cam.files && cam.files[0]; cam.value = ''; handlePhoto(f); });

  /* ---------------- actions ---------------- */
  const clampDraft = { age: [18, 90], height: [130, 210], weight: [35, 200] };
  const A = {
    goWelcome: () => go('welcome'), goBio: () => go('bio'), goActs: () => go('acts'), goTarget: () => go('target'),
    goDash: () => { ui.photo = null; ui.thumb = null; ui.query = ''; go('dash'); },
    setGoal: (v) => { ui.draft.goal = v; render(); },
    setSex: (v) => { ui.draft.sex = v; render(); },
    dec: (k) => { ui.draft[k] = Math.max(clampDraft[k][0], ui.draft[k] - 1); render(); },
    inc: (k) => { ui.draft[k] = Math.min(clampDraft[k][1], ui.draft[k] + 1); render(); },
    togglePick: (id) => {
      const p = ui.draft.picks;
      if (p.indexOf(id) >= 0) ui.draft.picks = p.filter((x) => x !== id);
      else if (p.length < 3) ui.draft.picks = p.concat([id]);
      else ui.draft.picks = p.slice(1).concat([id]);
      render();
    },
    finishOnboarding: () => { db.profile = Object.assign({}, ui.draft); save(); ui.view = today(); ui.screen = 'dash'; openPending(); go(ui.screen); },
    prevDay: () => { const d = keyToDate(ui.view); d.setDate(d.getDate() - 1); ui.view = dayKey(d); ui.banner = ''; ui.undo = null; render(); },
    nextDay: () => { const d = keyToDate(ui.view); d.setDate(d.getDate() + 1); const k = dayKey(d); if (k <= today()) { ui.view = k; ui.banner = ''; ui.undo = null; render(); } },
    openLog: () => { ui.query = ''; ui.photo = null; ui.thumb = null; ui.ai = { state: 'idle', matches: [], isFood: true, msg: '' }; ui.logStart = Date.now(); ui.banner = ''; ui.undo = null; go('log'); },
    snap: () => cam.click(),
    quick: (v) => { ui.query = v; render(); },
    setCountry: (v) => { ui.country = v; ui.chain = ''; rememberTab(); render(); },
    setChain: (v) => { ui.chain = v; rememberTab(); render(); },
    pickDish: (id) => {
      const d = dishById[id]; if (!d) return;
      const k = kind(d), mods = MODS[k];
      ui.sel = { dishId: id, pIdx: k === 'main' || k === 'drink' || k === 'sate' ? 1 : 0, mIdx: mods ? mods.def : 0, adds: [], fromPhoto: !!ui.photo, usual: false };
      const u = (db.settings.usual || {})[id];
      if (u) Object.assign(ui.sel, cleanSel(d, u), { usual: true });
      go('cal');
    },
    backToLog: () => { ui.logStart = ui.logStart || Date.now(); go('log'); },
    shareSel: () => { const c = selCalc(); shareCombo(ui.sel, c.total, c.d.name + ' (' + c.p.label + ')'); },
    shareLast: () => { const L = ui.last; if (L && L.sel) shareCombo(L.sel, L.kcal, L.name + ' (' + L.detail + ')'); },
    setPortion: (i) => { ui.sel.pIdx = Number(i); render(); },
    setMod: (i) => { ui.sel.mIdx = Number(i); render(); },
    toggleAdd: (id) => { const a = ui.sel.adds; ui.sel.adds = a.indexOf(id) >= 0 ? a.filter((x) => x !== id) : a.concat([id]); render(); },
    saveMeal: () => {
      const c = selCalc();
      const detail = [c.p.label].concat(c.md && c.md.d ? [c.md.label] : []).concat(c.adds.map((x) => x.label.replace('+ ', '+'))).join(' · ');
      const meal = { dishId: c.d.id, name: c.d.name, detail, kcal: c.total, time: nowLabel(), at: Date.now() };
      if (ui.sel.fromPhoto && ui.thumb) meal.thumb = ui.thumb;
      day(ui.view).meals.push(meal);
      db.settings.usual = db.settings.usual || {};
      db.settings.usual[c.d.id] = { p: ui.sel.pIdx, m: ui.sel.mIdx, a: ui.sel.adds.slice() };
      save();
      ui.last = Object.assign({ sel: Object.assign({}, ui.sel), secs: ui.logStart ? Math.max(1, Math.round((Date.now() - ui.logStart) / 1000)) : 0 }, meal);
      ui.photo = null; ui.thumb = null; ui.query = '';
      go('pay');
    },
    openAct: () => { ui.act = { id: db.profile.picks[0] || 'badminton', intense: false, dur: 60 }; ui.banner = ''; ui.undo = null; go('act'); },
    setAct: (id) => { ui.act.id = id; render(); },
    setIntense: (v) => { ui.act.intense = v === '1'; render(); },
    setDur: (m) => { ui.act.dur = Number(m); render(); },
    saveAct: () => {
      const p = db.profile, s = ui.act, a = actById[s.id] || ACTS[0], dd = day(ui.view);
      const burn = Math.round(kpm(s.intense ? a.hi : a.met, p.weight) * s.dur);
      let sum = 0; const covered = [];
      for (let i = dd.meals.length - 1; i >= 0; i--) { if (sum + dd.meals[i].kcal <= burn) { sum += dd.meals[i].kcal; covered.unshift(dd.meals[i].name); } else break; }
      if (covered.length) ui.banner = `Your ${a.name.toLowerCase()} session just covered your ${joinAnd(covered)}!`;
      else if (dd.meals.length) { const last = dd.meals[dd.meals.length - 1]; ui.banner = `That ${a.name.toLowerCase()} session burned ${burn} kcal, about ${Math.round(burn / last.kcal * 100)}% of your ${last.name}.`; }
      else ui.banner = `Nice. ${burn} kcal banked for later.`;
      dd.acts.push({ id: a.id, name: a.name, detail: `${s.intense ? 'Intense' : 'Casual'} · ${s.dur} min · ${nowLabel()}`, kcal: burn, at: Date.now() });
      save(); go('dash');
    },
    delMeal: (i) => { const dd = day(ui.view); const item = dd.meals.splice(Number(i), 1)[0]; ui.undo = { type: 'meals', idx: Number(i), item, key: ui.view }; ui.banner = ''; save(); render(); },
    delAct: (i) => { const dd = day(ui.view); const item = dd.acts.splice(Number(i), 1)[0]; ui.undo = { type: 'acts', idx: Number(i), item, key: ui.view }; ui.banner = ''; save(); render(); },
    undo: () => { const u = ui.undo; if (!u) return; day(u.key)[u.type].splice(u.idx, 0, u.item); ui.undo = null; save(); render(); },
    dismissBanner: () => { ui.banner = ''; render(); },
    editSteps: () => { ui.editSteps = true; render(); const el = document.getElementById('stepsIn'); if (el) el.focus(); },
    saveSteps: () => { const el = document.getElementById('stepsIn'); const n = Math.max(0, Math.min(100000, parseInt(el && el.value, 10) || 0)); day(ui.view).steps = n; ui.editSteps = false; save(); render(); },
    openSettings: () => { ui.draft = Object.assign({}, db.profile, { picks: db.profile.picks.slice() }); ui.confirmReset = false; go('settings'); },
    saveSettings: () => {
      if (ui.draft.picks.length !== 3) { toast('Pick exactly 3 moves first.'); return; }
      db.profile = Object.assign({}, ui.draft); save(); go('dash');
    },
    saveEndpoint: () => {
      const v = (document.getElementById('epIn') || {}).value || '';
      if (v && !/^https:\/\//i.test(v.trim())) { toast('The URL should start with https://'); return; }
      db.settings.aiEndpoint = v.trim(); save(); toast(v.trim() ? 'AI photo recognition is on.' : 'AI photo recognition is off.'); render();
    },
    exportData: () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kira-data-' + today() + '.json';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    resetAsk: () => { ui.confirmReset = true; render(); },
    resetAll: () => { localStorage.removeItem(LS_KEY); db = load(); ui.draft = { goal: 'lose', sex: 'f', age: 28, height: 160, weight: 62, picks: ['badminton', 'walk', 'swim'] }; ui.confirmReset = false; go('welcome'); },
    openSources: () => { ui.from = ui.screen; go('sources'); },
    openStepSync: () => { ui.from = ui.screen; ui.confirmStepOff = false; go('stepsync'); },
    stepKeyNew: () => { db.settings.stepKey = makeStepKey(); save(); render(); },
    copyStepLink: () => {
      const link = stepLink();
      const done = () => toast('Link copied. Paste it into the Shortcut\u2019s Text action.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, () => toast('Press and hold the link to copy it.'));
      else toast('Press and hold the link to copy it.');
    },
    checkSteps: () => syncSteps(true),
    setStepOs: (v) => { ui.stepOs = v === 'android' ? 'android' : 'iphone'; render(); },
    stepOffAsk: () => { ui.confirmStepOff = true; render(); },
    stepKeyOff: () => { delete db.settings.stepKey; ui.confirmStepOff = false; save(); toast('Step sync is off. Also delete the Kira steps Shortcut (iPhone) or uninstall Kira Steps (Android).'); go(ui.from === 'settings' ? 'settings' : 'dash'); }
  };

  app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a]');
    if (!t || t.disabled) return;
    const fn = A[t.dataset.a];
    if (fn) fn(t.dataset.v, t);
  });
  app.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.in === 'query') { ui.query = t.value; renderResults(); }
  });
  app.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'stepsIn') A.saveSteps();
    if (e.key === 'Enter' && e.target.id === 'q') { const first = document.querySelector('#results .drow'); if (first) first.click(); }
  });

  applyUrl();
  render();
  syncSteps(false);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncSteps(false); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
