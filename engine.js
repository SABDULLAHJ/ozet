/* Özet engine: interest model, ranking, learning, and storage.
   Seeds come from the reader's public work; learned deltas decay with a 14-day half-life. */
window.Engine = (() => {
  const D = window.OZET;
  const DAY = 864e5, HALF = 14 * DAY, LS = 'ozet.v1' + (window.OZET_SB ? '.' + window.OZET_SB.user.id : '');
  let TODAY = new Date(D.today + 'T12:00:00').getTime();
  const byId = Object.fromEntries(D.stories.map(s => [s.id, s]));
  /* Called after a live edition is loaded: new stories and a new edition date. */
  function reindex() {
    TODAY = new Date(D.today + 'T12:00:00').getTime();
    Object.keys(byId).forEach(k => delete byId[k]);
    D.stories.forEach(s => { byId[s.id] = s; });
  }
  const topicLabel = Object.fromEntries(D.interests.map(i => [i.id, i.label]));
  /* How many days a format stays fresh: analysis keeps longer than news. */
  const SHELF = { deep: 20, paper: 8, africa: 14, network: 120 };

  const fresh = () => ({
    v: 1, onboarded: false, learn: true, updated: 0,
    seeds: Object.fromEntries(D.interests.map(i => [i.id, i.w])),
    follow: Object.fromEntries(D.interests.map(i => [i.id, true])),
    delta: {}, story: {}, muted: [], saved: [], passed: 0, events: [], sent: []
  });
  let state = fresh();

  /* ---------- weights ---------- */
  const learned = (k, now = Date.now()) => {
    const d = state.delta[k];
    return d ? d.v * Math.pow(0.5, (now - d.t) / HALF) : 0;
  };
  const seed = (k) => {
    const [p, id] = [k.slice(0, 1), k.slice(2)];
    if (p === 't') return state.follow[id] ? (state.seeds[id] ?? 0) : 0;
    if (p === 'o') return D.orgs[id] ?? 0.2;
    if (p === 'k') return D.types[id] ?? 0.3;
    return 0;
  };
  const weight = (k) => Math.max(-1, Math.min(1.6, seed(k) + learned(k)));

  /* ---------- scoring ---------- */
  function score(s) {
    if (state.muted.includes(s.org)) return { v: -9, why: [] };
    const tw = s.t.map(id => ({ id, w: weight('t:' + id) })).sort((a, b) => b.w - a.w);
    const topic = 1.5 * (tw[0].w + 0.35 * (tw[1]?.w || 0) + 0.15 * (tw[2]?.w || 0));
    const org = 0.35 * weight('o:' + s.org);
    const type = 0.25 * weight('k:' + s.type);
    const age = Math.max(0, (TODAY - new Date(s.d + 'T12:00:00').getTime()) / DAY);
    const fr = 0.3 * Math.exp(-age / (SHELF[s.type] || 5));
    const pop = s.up ? 0.1 * Math.min(1, Math.log10(s.up) / 4.4) : 0.05;
    const st = state.story[s.id] || {};
    const fb = (st.like ? 0.4 : 0) - (st.dislike ? 0.9 : 0) - (st.read ? 0.12 : 0);
    const why = tw.slice(0, 2).filter(x => x.w > 0.3).map(x => {
      const l = learned('t:' + x.id);
      return { id: x.id, label: topicLabel[x.id], l };
    });
    return { v: topic + org + type + fr + pop + fb, why, age };
  }

  /* Greedy re-rank with diversity, plus one exploration slot. */
  function rank(list, opts = {}) {
    const scored = list.map(s => ({ s, ...score(s) })).filter(x => x.v > -5);
    if (opts.sort === 'latest') return scored.sort((a, b) => b.s.d.localeCompare(a.s.d) || b.v - a.v);
    if (opts.sort === 'top') return scored.sort((a, b) => (b.s.up || 0) - (a.s.up || 0));
    const pool = scored.sort((a, b) => b.v - a.v);
    const top5 = Object.keys(state.seeds).map(id => ({ id, w: weight('t:' + id) })).sort((a, b) => b.w - a.w).slice(0, 5).map(x => x.id);
    const out = [];
    while (pool.length) {
      if (opts.explore !== false && out.length === 5) {
        const i = pool.findIndex(x => !top5.includes(x.s.t[0]) && x.v > 0.4);
        if (i >= 0) { const [x] = pool.splice(i, 1); x.explore = true; out.push(x); continue; }
      }
      let best = 0, bv = -Infinity;
      for (let i = 0; i < Math.min(pool.length, 12); i++) {
        const x = pool[i]; let v = x.v;
        const prev = out.slice(-2);
        if (prev[prev.length - 1] && prev[prev.length - 1].s.t[0] === x.s.t[0]) v -= 0.25;
        if (prev.some(p => p.s.org === x.s.org)) v -= 0.15;
        if (v > bv) { bv = v; best = i; }
      }
      out.push(pool.splice(best, 1)[0]);
    }
    return out;
  }

  /* Merge near-duplicate coverage: keep the best-ranked story of each cluster. */
  function cluster(ranked) {
    const seen = {}, out = [];
    for (const x of ranked) {
      const c = x.s.cl;
      if (!c) { out.push(x); continue; }
      if (seen[c]) { seen[c].dupes.push(x.s); continue; }
      x.dupes = []; seen[c] = x; out.push(x);
    }
    return out;
  }

  /* ---------- learning ---------- */
  /* Sharing a story is the strongest thing a reader can do with it, so `pass` outweighs "More like this". */
  const FX = { open: 0.06, dwell: 0.015, deep: 0.04, like: 0.18, dislike: -0.22, save: 0.1, pass: 0.3, skip: -0.006, ask: 0.05 };
  const VERB = { open: 'Opened', dwell: 'Read for a while', deep: 'Read to the end', like: 'More like this', dislike: 'Less like this', save: 'Saved', pass: 'Shared', skip: 'Scrolled past', ask: 'Asked about', mute: 'Muted', follow: 'Changed interests', srcup: 'More from a source', srcdown: 'Less from a source', srcreset: 'Reset a source' };
  /* "More / Less from [source]": one tap moves the source weight `o:<org>` this far (within the ±1.2 clamp).
     The morning pipeline reads `state.delta['o:'+org]` and `state.muted` from profiles.state to steer its picks. */
  const SRC_STEP = 0.35;
  const sgn = (v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2);
  function bump(k, by, now) {
    const cur = learned(k, now);
    state.delta[k] = { v: Math.max(-1.2, Math.min(1.2, cur + by)), t: now };
  }
  function apply(kind, id, n = 1) {
    const s = byId[id]; if (!s) return null;
    const explicit = ['like', 'dislike', 'save', 'pass'].includes(kind);
    const st = state.story[id] = state.story[id] || {};
    if (kind === 'like') { st.like = true; st.dislike = false; }
    if (kind === 'dislike') { st.dislike = true; st.like = false; }
    if (kind === 'open') st.read = true;
    if (!state.learn && !explicit) return null;
    const now = Date.now(), w = (FX[kind] || 0) * n;
    s.t.forEach((t, i) => bump('t:' + t, w * (i ? 0.6 : 1), now));
    bump('o:' + s.org, w * 0.5, now);
    bump('k:' + s.type, w * 0.3, now);
    const fx = (w >= 0 ? '+' : '−') + Math.abs(w).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') + ' ' + (topicLabel[s.t[0]] || s.t[0]);
    log({ k: kind, id, fx });
    return fx;
  }
  function log(e) {
    state.events.unshift({ ...e, at: Date.now() });
    state.events = state.events.slice(0, 150);
    touch();
  }

  /* ---------- storage: private per-person db when available, else this browser ---------- */
  let db = null, uid = null, writing = false, pending = false, timer = 0, dirty = false;
  const listeners = [];
  let where = 'memory';
  const onChange = (f) => listeners.push(f);
  const emit = () => listeners.forEach(f => f());
  function loadLocal() {
    try { const raw = localStorage.getItem(LS); if (raw) { state = { ...fresh(), ...JSON.parse(raw) }; } where = 'browser'; } catch (e) { where = 'memory'; }
  }
  function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(state)); if (where === 'memory') where = 'browser'; } catch (e) { } }
  function touch() {
    state.updated = Date.now(); saveLocal();
    if (db) { dirty = true; clearTimeout(timer); timer = setTimeout(push, 1500); }
  }
  /* Self-hosted mode: the reader's profile row in Supabase (row-level security: only they can read it). */
  const SB = window.OZET_SB || null;
  async function push() {
    if (!db || !uid) return;
    if (writing) { pending = true; return; }
    writing = true; dirty = false; clearTimeout(timer);
    const copy = JSON.parse(JSON.stringify(state));
    try {
      if (SB) { const { error } = await SB.client.from('profiles').upsert({ user_id: uid, state: copy, updated_at: new Date().toISOString() }); if (error) throw error; }
      else await db.collection('data/users/' + uid).doc('ozet').set(copy);
    } catch (e) { }
    writing = false;
    if (pending) { pending = false; push(); }
  }
  /* Take the synced profile if another device saved a newer one. */
  async function pull() {
    const { data, error } = await SB.client.from('profiles').select('state').eq('user_id', SB.user.id).maybeSingle();
    if (error) throw error;
    if (data && data.state && (data.state.updated || 0) > (state.updated || 0)) { state = { ...fresh(), ...data.state }; saveLocal(); return true; }
    return false;
  }
  async function connect() {
    if (SB) {
      try {
        const took = await pull();
        db = SB.client; uid = SB.user.id; where = 'synced';
        if (!took && state.updated) push();
        emit();
        /* A tab left open must not overwrite what another device learned since: save before the tab is
           hidden, and fetch the newer profile when it is shown again. */
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) { if (dirty) push(); return; }
          if (dirty || writing) return;
          pull().then(took => { if (took) emit(); }).catch(() => { });
        });
      } catch (e) { }
      return;
    }
    try {
      const c = window.claude; if (!c || !c.use) return;
      const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
      if (!d || !u) return;
      const id = await u.id(); if (!id) return;
      const ref = d.collection('data/users/' + id).doc('ozet');
      const snap = await Promise.race([ref.get(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000))]);
      db = d; uid = id; where = 'cloud';
      if (snap && snap.exists) {
        const remote = snap.data();
        if ((remote.updated || 0) > (state.updated || 0)) { state = { ...fresh(), ...JSON.parse(JSON.stringify(remote)) }; saveLocal(); }
      }
      emit();
    } catch (e) { }
  }
  async function sendFeedback(entry) {
    state.sent.unshift(entry); state.sent = state.sent.slice(0, 20); touch();
    if (!db || !uid) return false;
    try {
      if (SB) {
        const { error } = await SB.client.from('feedback').insert({ rate: entry.rate, body: entry.text, edition: entry.edition, top_ids: entry.top });
        return !error;
      }
      await db.collection('feedback').doc(uid).set({ entries: state.sent, updated: Date.now() }); return true;
    } catch (e) { return false; }
  }

  return {
    get state() { return state }, byId, topicLabel, VERB, reindex,
    ageDays: (s) => Math.max(0, (TODAY - new Date(s.d + 'T12:00:00').getTime()) / DAY),
    weight, learned, seed, score, rank, cluster, apply, log, touch,
    loadLocal, connect, onChange, sendFeedback,
    where: () => where, canSend: () => !!(db && uid),
    reset(all) {
      if (all) { state = fresh(); state.onboarded = true; }
      else { state.delta = {}; state.story = {}; state.events = []; }
      touch();
    },
    setFollow(id, on) { state.follow[id] = on; log({ k: 'follow', id: null, fx: (on ? 'Following ' : 'Stopped following ') + topicLabel[id] }); },
    setSeed(id, w) { state.seeds[id] = w; touch(); },
    /* Share: the first share of a story counts as a strong `pass` signal; sharing it again is only logged. */
    share(id, via) {
      const st = state.story[id] = state.story[id] || {};
      if (st.shared) { log({ k: 'pass', id, fx: 'again, via ' + via }); return false; }
      st.shared = true; state.passed++;
      const fx = apply('pass', id);
      if (state.events[0] && state.events[0].k === 'pass') state.events[0].fx = (fx || '') + ' · via ' + via;
      touch();
      return true;
    },
    /* Source preference: dir +1 = more from org, -1 = less. Always counts, even with learning paused. */
    source(org, dir) {
      bump('o:' + org, dir * SRC_STEP, Date.now());
      log({ k: dir > 0 ? 'srcup' : 'srcdown', id: null, fx: `${dir > 0 ? 'More' : 'Less'} from ${org} (now ${sgn(learned('o:' + org))})` });
      return learned('o:' + org);
    },
    clearSource(org) {
      if (org == null) Object.keys(state.delta).filter(k => k.startsWith('o:')).forEach(k => delete state.delta[k]);
      else delete state.delta['o:' + org];
      log({ k: 'srcreset', id: null, fx: org == null ? 'Reset all sources' : 'Reset ' + org });
    },
    /* Every source with a learned lean (from taps or from reading), plus muted ones, strongest first. */
    sources() {
      const out = Object.keys(state.delta).filter(k => k.startsWith('o:')).map(k => ({ org: k.slice(2), l: learned(k) }))
        .filter(x => Math.abs(x.l) >= 0.01 && !state.muted.includes(x.org));
      out.sort((a, b) => b.l - a.l);
      return [...out, ...state.muted.map(org => ({ org, l: learned('o:' + org), muted: true }))];
    },
    SRC_STEP,
    mute(org, on) {
      state.muted = on ? [...new Set([...state.muted, org])] : state.muted.filter(o => o !== org);
      log({ k: 'mute', id: null, fx: (on ? 'Muted ' : 'Unmuted ') + org });
    },
    toggleSave(id) {
      const has = state.saved.includes(id);
      state.saved = has ? state.saved.filter(x => x !== id) : [id, ...state.saved];
      if (!has) apply('save', id); else touch();
      return !has;
    }
  };
})();
