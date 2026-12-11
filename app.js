{
  const D = window.OZET, E = window.Engine;
  const R = D.reader || {}, NAME = R.name || 'there', BUILDER = R.builder || 'the builder';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const markup = (text, hl = []) => { let h = esc(text); for (const p of hl || []) { const e = esc(p); if (e && h.includes(e)) h = h.split(e).join('<mark>' + e + '</mark>'); } return h; };
  const safeUrl = (u) => /^https:\/\//.test(u || '') ? esc(u) : '#';
  const ageLabel = (d) => {
    const n = Math.round((new Date(D.today + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5);
    if (n <= 0) return 'Today'; if (n === 1) return 'Yesterday'; if (n < 7) return n + 'd ago';
    return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };
  const timeAgo = (t) => {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  /* ---------- icons ---------- */
  const P = {
    up: '<path d="M7 11v9H4v-9zM7 11l4-8a2.2 2.2 0 0 1 3.4 2.3L13.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/>',
    down: '<path d="M7 13V4H4v9zM7 13l4 8a2.2 2.2 0 0 0 3.4-2.3L13.6 14H19a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 17.8 4H7"/>',
    save: '<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>',
    pass: '<path d="M4 12h14M13 6l6 6-6 6"/>',
    mute: '<path d="M3 3l18 18M9.9 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3.2 4.3M6.1 6.1C3.9 7.6 2.5 9.8 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.9-2.1M10.6 10.6a2 2 0 0 0 2.8 2.8"/>',
    play: '<path d="M8 5v14l11-7z"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
    spark: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    eye: '<path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z"/><circle cx="12" cy="12" r="3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
    more: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'
  };
  const ico = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;

  /* ---------- sharing: the story's original link with Özet's headline, never a link to Özet itself (it is private) ---------- */
  const BRAND = {
    whatsapp: '<path d="M12 3.6a8.4 8.4 0 0 0-7.2 12.7L3.6 20.4l4.2-1.1A8.4 8.4 0 1 0 12 3.6z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.3 8.1c.2-.3.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.1.2-.1.4 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.5-.4.7-.6.5-1.4.7-2.2.5-2.6-.7-4.6-2.7-5.3-5.3-.2-.8 0-1.6.4-2.2z" fill="#fff"/>',
    instagram: '<rect x="4.5" y="4.5" width="15" height="15" rx="4.6" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="16.7" cy="7.3" r="1.15" fill="#fff"/>',
    facebook: '<path d="M13.4 20.5v-7h2.3l.4-2.8h-2.7V9c0-.8.3-1.4 1.4-1.4h1.4V5.2c-.3 0-1.1-.1-2.1-.1-2 0-3.5 1.3-3.5 3.6v2H8.4v2.8h2.2v7z" fill="#fff"/>',
    gmail: '<path d="M3.5 8v9.6a1 1 0 0 0 1 1h2.6V10.2z" fill="#4285F4"/><path d="M20.5 8v9.6a1 1 0 0 1-1 1h-2.6v-8.4z" fill="#34A853"/><path d="M7.1 10.2 12 13.8l4.9-3.6V6.6L12 10.2 7.1 6.6z" fill="#EA4335"/><path d="M3.5 8c0-1.5 1.7-2.3 2.8-1.4l.8.6v3z" fill="#C5221F"/><path d="M20.5 8c0-1.5-1.7-2.3-2.8-1.4l-.8.6v3z" fill="#FBBC04"/>'
  };
  const canNative = typeof navigator.share === 'function';
  const touchy = () => matchMedia('(pointer: coarse)').matches;
  const TARGETS = [
    ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['gmail', 'Gmail'], ['copy', 'Copy link'],
    ...(canNative ? [['more', 'More…']] : [])
  ];
  const shareMsg = (s) => `${s.title}\n${s.src.u}\n\nvia Özet`;
  function shareRow(id) {
    const s = E.byId[id];
    return `<div class="share" data-shrow="${id}" role="group" aria-label="Share “${esc(s.title)}”">${TARGETS.map(([k, l]) => {
      const g = BRAND[k] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${BRAND[k]}</svg>` : ico(k === 'copy' ? 'link' : 'more');
      return `<button type="button" class="sh sh-${k}" data-sto="${k}" data-id="${id}"><span class="g">${g}</span><span class="l">${l}</span></button>`;
    }).join('')}</div>`;
  }
  /* Runs synchronously inside the click so pop-up blockers and navigator.share accept it. */
  function shareTo(k, id) {
    const s = E.byId[id]; if (!s || !/^https:\/\//.test(s.src.u || '')) { toast('This story has no link to share', 'link'); return; }
    const u = s.src.u, msg = shareMsg(s), enc = encodeURIComponent;
    const open = (url) => { const w = window.open(url, '_blank'); if (w) { try { w.opener = null; } catch (_) { } } else location.href = url; };
    const done = (via, note) => {
      E.share(id, via); toast(note || `Shared via ${via}`, 'share');
      const b = cur === id && $('#rfoot [data-share]'); if (b) b.classList.add('on');
    };
    const native = (via) => navigator.share({ title: s.title, text: `${s.title}\n\nvia Özet`, url: u })
      .then(() => done(via)).catch(e => { if (!e || e.name !== 'AbortError') toast('Could not open the share menu', 'share'); });
    if (k === 'whatsapp') { open('https://wa.me/?text=' + enc(msg)); done('WhatsApp'); }
    else if (k === 'facebook') { open('https://www.facebook.com/sharer/sharer.php?u=' + enc(u)); done('Facebook'); }
    else if (k === 'gmail') { open(`https://mail.google.com/mail/?view=cm&fs=1&su=${enc(s.title)}&body=${enc(`${s.title}\n\n${s.hook}\n\n${u}\n\nvia Özet`)}`); done('Gmail'); }
    else if (k === 'more' && canNative) native('the share menu');
    else if (k === 'instagram' && canNative && touchy()) native('Instagram');
    else copy(k === 'instagram' ? u : msg).then(ok => {
      if (!ok) { toast('Could not copy. Use the source link at the bottom of the story.', 'copy'); return; }
      done(k === 'instagram' ? 'Instagram' : 'a copied link', k === 'instagram' ? 'Link copied. Paste it into Instagram.' : 'Title and link copied');
    });
  }
  /* Toggle the share row under a card (or in the reader); only one is open at a time. */
  function toggleShare(btn, id) {
    const inReader = !!btn.closest('#reader');
    const host = inReader ? $('#sharebox') : btn.closest('[data-card]')?.querySelector('.cb');
    if (!host) return;
    const open = host.querySelector('[data-shrow]');
    $$('[data-shrow]').forEach(r => r.remove()); $$('[data-share]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (open) return;
    host.insertAdjacentHTML('beforeend', shareRow(id)); btn.setAttribute('aria-expanded', 'true');
    host.querySelector('[data-shrow]').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- covers: one generated artwork per story, coloured by its main topic ---------- */
  const TC = {
    memory: ['#3b5bdb', '#15aabf'], aidev: ['#1864ab', '#66d9e8'], langs: ['#d9480f', '#fcc419'], talent: ['#2b8a3e', '#c0eb75'],
    open: ['#0b7285', '#63e6be'], funding: ['#e67700', '#e03131'], voice: ['#c2255c', '#ff922b'], startups: ['#a61e4d', '#f76707'],
    evals: ['#087f5b', '#4dabf7'], policy: ['#343a40', '#868e96'], search: ['#364fc7', '#91a7ff'], health: ['#c92a2a', '#ffa8a8'],
    frontier: ['#212529', '#5c7cfa'], science: ['#0c8599', '#748ffc'], image: ['#862e9c', '#ffd43b'], robotics: ['#343a40', '#fa5252']
  };
  const G = {
    memory: '<rect x="-30" y="-24" width="60" height="14" rx="5"/><rect x="-30" y="-6" width="60" height="14" rx="5"/><rect x="-30" y="12" width="60" height="14" rx="5"/>',
    aidev: '<path d="M-14-22-32 0l18 22M14-22 32 0 14 22M6-28-6 28"/>',
    langs: '<path d="M-30-24h60a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H-6l-14 12V14h-10a6 6 0 0 1-6-6v-26a6 6 0 0 1 6-6z"/><path d="M-16 0l7-14 7 14M-13-5h8M6-10h14M13-14v4M8-2c6 0 11-4 12-8"/>',
    talent: '<path d="M0-22 36-6 0 10-36-6zM-20 2v16c10 8 30 8 40 0V2M36-6v20"/>',
    open: '<rect x="-22" y="-2" width="44" height="32" rx="6"/><path d="M-12-2v-12a12 12 0 0 1 23-5"/>',
    funding: '<path d="M-27 26V10M-9 26V-2M9 26v-24M27 26v-38M-30-8 0-22l10 8 20-16"/>',
    voice: '<path d="M-30 0v0M-20-10v20M-10-22v44M0-14v28M10-26v52M20-8v16M30-2v4"/>',
    startups: '<path d="M-22 22 22-22M-6-22h28V6"/>',
    evals: '<path d="M-30 16a30 30 0 0 1 60 0M0 16 16-10"/><circle cx="0" cy="16" r="4"/>',
    policy: '<path d="M-32-12 0-28l32 16M-26-8v30M-9-8v30M9-8v30M26-8v30M-34 26h68"/>',
    search: '<circle cx="-6" cy="-6" r="20"/><path d="M8 8l22 22"/>',
    health: '<path d="M-36 2h18l8-18 12 36 8-18h26"/>',
    frontier: '<path d="M0-30v60M-30 0h60M-20-20l40 40M20-20l-40 40"/>',
    science: '<ellipse rx="34" ry="12"/><ellipse rx="34" ry="12" transform="rotate(60)"/><ellipse rx="34" ry="12" transform="rotate(-60)"/>',
    image: '<rect x="-30" y="-24" width="60" height="48" rx="6"/><path d="M-26 20-8 0 4 12 14 4 30 20"/><circle cx="12" cy="-10" r="5"/>',
    robotics: '<path d="M0-30 28-20V0c0 18-12 28-28 34-16-6-28-16-28-34v-20z"/>'
  };
  let covN = 0;
  function seeded(id) { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296); }
  function cover(s) {
    const t = s.t[0], [a, b] = TC[t] || TC.frontier, r = seeded(s.id), id = 'c' + (covN++);
    const glow = (cx, cy, rr, o) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="url(#${id}r)" opacity="${o}"/>`;
    const gx = 112 + r() * 18, gy = 48 + r() * 8, rot = (r() - .5) * 14;
    const lines = Array.from({ length: 7 }, (_, i) => `<path d="M${-20 + i * 30} 110 L${40 + i * 30} -10" stroke="#fff" stroke-opacity=".06" stroke-width="10"/>`).join('');
    return `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <radialGradient id="${id}r"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="160" height="100" fill="url(#${id}g)"/>${lines}
      ${glow(20 + r() * 50, 10 + r() * 30, 50, .7)}${glow(100 + r() * 50, 70 + r() * 30, 40, .45)}
      <g transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(.9)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${G[t] || G.frontier}</g>
      <rect width="160" height="100" fill="url(#${id}s)"/></svg>`;
  }
  const tdot = (t) => `background:linear-gradient(135deg,${(TC[t] || TC.frontier)[0]},${(TC[t] || TC.frontier)[1]})`;

  /* ---------- shared bits ---------- */
  let toastT = 0;
  const toast = (m, k = 'check') => { const t = $('#toast'); t.innerHTML = ico(k) + '<span></span>'; t.lastChild.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); };
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) { } ta.remove(); return ok;
    }
  }
  const typeShort = { news: 'News', paper: 'Paper', repo: 'Repo', model: 'Model', deep: 'Deep dive', africa: 'Africa', network: 'Network' };
  function meta(s, x) {
    const n = x && x.dupes && x.dupes.length ? `<span class="n" title="Coverage merged from several sources">${x.dupes.length + 1} sources</span>` : '';
    return `<div class="meta"><span class="org">${esc(s.org)}</span><span>${ageLabel(s.d)}</span>${s.up ? `<span>${s.up.toLocaleString('en-US')} upvotes</span>` : ''}${n}</div>`;
  }
  function because(x) {
    if (x.explore) return `<span class="because ex"><i style="${tdot(x.s.t[0])}"></i>Something new for you</span>`;
    const w = (x.why || [])[0]; if (!w) return '<span class="because"></span>';
    const d = w.l > 0.03 ? ` <span class="up">+${w.l.toFixed(2)}</span>` : w.l < -0.03 ? ` <span class="down">−${Math.abs(w.l).toFixed(2)}</span>` : '';
    return `<span class="because" title="${w.l > 0.03 ? 'Your reading raised this interest' : 'Matched one of your interests'}"><i style="${tdot(w.id)}"></i>${esc(w.label)}${d}</span>`;
  }
  function acts(s) {
    const st = E.state.story[s.id] || {}, sv = E.state.saved.includes(s.id);
    return `<div class="acts"><button class="ib ${st.like ? 'on' : ''}" data-act="like" data-id="${s.id}" aria-pressed="${!!st.like}" title="More like this" aria-label="More like this">${ico('up')}</button><button class="ib ${st.dislike ? 'on' : ''}" data-act="dislike" data-id="${s.id}" aria-pressed="${!!st.dislike}" title="Less like this" aria-label="Less like this">${ico('down')}</button><button class="ib ${sv ? 'on' : ''}" data-act="save" data-id="${s.id}" aria-pressed="${sv}" title="${sv ? 'Saved' : 'Save'}" aria-label="${sv ? 'Saved' : 'Save'}">${ico('save')}</button><button class="ib" type="button" data-share="${s.id}" aria-expanded="false" title="Share" aria-label="Share">${ico('share')}</button></div>`;
  }
  const pill = (s) => `<span class="pill ${s.type === 'africa' ? 'af' : ''}">${esc(typeShort[s.type])}</span>`;
  function cardHtml(x, i, row) {
    const s = x.s;
    return `<article class="card ${row ? 'row' : ''}" data-card data-id="${s.id}" tabindex="-1" style="--i:${i}"><a class="cov" href="#" data-open="${s.id}" tabindex="-1" aria-hidden="true">${cover(s)}${row ? '' : pill(s)}</a>
      <div class="cb">${meta(s, x)}<h3><a href="#" data-open="${s.id}">${markup(s.title, s.hl)}</a></h3><p class="hook">${markup(s.hook, s.hl)}</p><div class="cf">${because(x)}${acts(s)}</div></div></article>`;
  }
  function heroHtml(x) {
    const s = x.s;
    return `<article class="card hero" data-card data-id="${s.id}" tabindex="-1"><a class="cov" href="#" data-open="${s.id}" aria-label="Open the top pick">${cover(s)}<div class="over"><div class="meta"><span class="n">Top pick</span><span class="org">${esc(s.org)}</span><span>${ageLabel(s.d)}</span>${s.up ? `<span>${s.up.toLocaleString('en-US')} upvotes</span>` : ''}</div><h2>${markup(s.title, s.hl)}</h2></div></a>
      <div class="cb"><p class="lede">${markup(s.hook, s.hl)}</p>${s.get ? `<ul class="bul">${s.get.slice(0, 3).map(g => `<li>${markup(g, s.hl)}</li>`).join('')}</ul>` : ''}${s.why ? `<div class="for"><b>${ico('spark')}Why it's in your Özet</b>${esc(s.why)}</div>` : ''}
      <div class="cf">${because(x)}<div style="display:flex;gap:6px;align-items:center">${acts(s)}<button class="btn pri sm" type="button" data-open="${s.id}">Read</button></div></div></div></article>`;
  }
  const miniHtml = (x) => `<li data-card data-id="${x.s.id}"><a href="#" data-open="${x.s.id}"><span class="th">${cover(x.s)}</span><span><b>${markup(x.s.title, x.s.hl)}</b><span class="meta"><span class="org">${esc(x.s.org)}</span><span>${ageLabel(x.s.d)}</span>${x.s.pitch ? '<span class="tag">Pitch line</span>' : ''}</span></span></a></li>`;

  /* ---------- today ---------- */
  const PAT = {
    memory: 'The pattern? Retrieval was never the hard part. Getting agents to act on what they already know is.',
    aidev: 'The pattern? The harness keeps shrinking and the judgment moves to you: the agent builds, you evaluate.',
    open: 'The pattern? Capability keeps getting cheaper. What you build on top of it is the moat.',
    langs: 'The pattern? Voice and language are the last mile, and the last mile is where your users are.',
    funding: 'The pattern? The money and the rules are being written now, and they favour whoever shows up with proof.',
    evals: 'The pattern? The headline metric passed. The behaviour underneath is what you should check.'
  };
  PAT.voice = PAT.langs; PAT.policy = PAT.talent = PAT.funding;
  let todayRank = { picks: new Set(), rail: new Set(), lead: null };
  function noteHtml(picks, af) {
    const pulses = [...picks, ...af].filter(x => x.s.pulse).slice(0, 3).map(x => x.s.pulse);
    const tally = {};
    picks.slice(0, 5).forEach((x, i) => x.s.t.forEach((t, j) => { tally[t] = (tally[t] || 0) + (j ? 0.5 : 1) * (5 - i); }));
    const pat = PAT[Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0]] || 'The pattern? Less scaffolding, more signal.';
    const joined = pulses.length > 1 ? pulses.slice(0, -1).join(', ') + ', and ' + pulses[pulses.length - 1] : (pulses[0] || 'a quieter week');
    const q = pat.indexOf('?') + 1;
    return `Three threads for you today: ${esc(joined)}. <strong>${esc(pat.slice(0, q))}</strong>${esc(pat.slice(q))}`;
  }
  function renderTry(s) {
    $('#try').innerHTML = `<h2 class="sec">Try this week</h2><a href="#" data-open="${s.id}" style="font-weight:600;font-size:14.5px;line-height:1.35;display:block">${esc(s.title)}</a>
      <dl><div><dt>What you noticed</dt><dd>${esc(s.tr.n)}</dd></div><div><dt>What the user should be able to do</dt><dd>${esc(s.tr.c)}</dd></div><div><dt>How you will check</dt><dd>${esc(s.tr.k)}</dd></div></dl>
      <button class="btn sm" type="button" data-copytask="${s.id}" style="margin-top:12px">${ico('copy')}Copy as a task</button>`;
  }
  function renderToday() {
    covN = 0;
    const all = D.stories;
    const ranked = E.cluster(E.rank(all.filter(s => s.type !== 'africa' && s.type !== 'network')));
    const picks = ranked.slice(0, 7);
    const af = E.rank(all.filter(s => s.type === 'africa'), { explore: false }).slice(0, 5);
    const nw = E.rank(all.filter(s => s.type === 'network'), { explore: false });
    $('#picks').innerHTML = heroHtml(picks[0]) + picks.slice(1).map((x, i) => cardHtml(x, i + 1)).join('');
    $('#africa').innerHTML = af.map(miniHtml).join('');
    $('#afn').textContent = all.filter(s => s.type === 'africa' && E.ageDays(s) <= 7).length + ' this week';
    $('#network').innerHTML = nw.map(miniHtml).join('');
    const tryX = [...picks, ...af].find(x => x.s.tr) || E.rank(all.filter(s => s.tr), { explore: false })[0];
    if (tryX) renderTry(tryX.s);
    $('#note').innerHTML = noteHtml(picks, af);
    $('#kf-n').textContent = picks.length;
    $('#kf-of').textContent = all.filter(s => E.ageDays(s) <= 7).length;
    const ls = picks[0].s;
    const words = [ls.hook, ...(ls.get || []), ls.why || '', ...picks.slice(1).map(x => x.s.title + ' ' + x.s.hook), ...af.map(x => x.s.title)].join(' ').split(/\s+/).length;
    $('#kf-s').textContent = Math.max(3, Math.round(words / 200)) + ' min read';
    todayRank = { picks: new Set(picks.map(x => x.s.id)), rail: new Set([...af, ...nw].map(x => x.s.id)), lead: ls.id };
    drawStrip();
  }

  /* ---------- signal bar ---------- */
  function drawStrip() {
    const svg = $('#sigsvg'); const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H || !todayRank.lead) return;
    const xs = D.stories.map(s => ({ s, v: E.score(s).v })).filter(x => x.v > -5).sort((a, b) => a.v - b.v);
    const mn = xs[0].v, mx = xs[xs.length - 1].v, B = 2, span = H - B - 6;
    const X = (v) => 4 + (v - mn) / ((mx - mn) || 1) * (W - 8);
    const base = `<defs><linearGradient id="sgb" x1="0" x2="1"><stop offset="0" stop-color="var(--faint)" stop-opacity=".15"/><stop offset="1" stop-color="var(--hl)" stop-opacity=".35"/></linearGradient></defs><rect x="0" y="${H - B - 2}" width="${W}" height="3" rx="1.5" fill="url(#sgb)"/>`;
    const ticks = xs.map(x => {
      const id = x.s.id, pick = todayRank.picks.has(id), rail = todayRank.rail.has(id), cx = X(x.v);
      const h = pick ? span : rail ? span * .72 : span * .42, w = pick ? 6 : rail ? 4 : 2.5, y = H - B - h;
      const glow = pick ? `<rect x="${(cx - 7).toFixed(1)}" y="${(y - 4).toFixed(1)}" width="14" height="${(h + 4).toFixed(1)}" rx="7" fill="var(--hl)" opacity=".28"/>` : '';
      return `<g class="tick" data-open="${id}"><title>${esc(x.s.title)}</title>${glow}<rect x="${(cx - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="${w / 2}" fill="${pick ? 'var(--hl)' : rail ? 'var(--surf)' : 'var(--faint)'}" stroke="${rail ? 'var(--ink)' : 'none'}" stroke-width="1.2" opacity="${pick || rail ? 1 : .5}"/></g>`;
    }).join('');
    svg.innerHTML = base + ticks;
  }

  /* ---------- feed ---------- */
  const feed = { sort: 'foryou', type: 'all', topic: 'all', q: '' };
  const TYPES = ['all', 'news', 'paper', 'repo', 'model', 'deep', 'africa', 'network'];
  function renderFeedControls() {
    $('#ftype').innerHTML = TYPES.map(t => `<button class="chip" data-ftype="${t}" aria-pressed="${feed.type === t}">${t === 'all' ? 'Everything' : esc(D.typeLabel[t])}</button>`).join('');
    $('#ftopic').innerHTML = ['all', ...D.interests.map(i => i.id)].map(t => `<button class="chip" data-ftopic="${t}" aria-pressed="${feed.topic === t}">${t === 'all' ? 'All topics' : `<i style="${tdot(t)}"></i>${esc(E.topicLabel[t])}`}</button>`).join('');
    $$('[data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === feed.sort));
  }
  function renderFeed() {
    covN = 0; renderFeedControls();
    let list = D.stories;
    if (feed.type !== 'all') list = list.filter(s => s.type === feed.type);
    if (feed.topic !== 'all') list = list.filter(s => s.t.includes(feed.topic));
    if (feed.q) { const q = feed.q.toLowerCase(); list = list.filter(s => [s.title, s.hook, s.org, ...(s.get || [])].join(' ').toLowerCase().includes(q)); }
    const plain = feed.type === 'all' && feed.topic === 'all' && !feed.q;
    const ranked = E.cluster(E.rank(list, { sort: feed.sort, explore: plain && feed.sort === 'foryou' }));
    const merged = ranked.reduce((n, x) => n + (x.dupes ? x.dupes.length : 0), 0), muted = E.state.muted.length;
    $('#feedcount').textContent = `${ranked.length} ${ranked.length === 1 ? 'story' : 'stories'}` + (merged ? `, ${merged} repeats merged` : '') + (muted ? `, ${muted} muted ${muted === 1 ? 'source' : 'sources'} hidden` : '');
    $('#feedlist').innerHTML = ranked.length ? ranked.map((x, i) => cardHtml(x, Math.min(i, 8), true)).join('') : '<p class="empty">Nothing matches. Clear a filter or the search.</p>';
    observeCards();
  }

  /* ---------- what Özet knows ---------- */
  const pct = (v) => Math.max(0, Math.min(100, v / 1.6 * 100));
  function meterHtml(id) {
    const st = E.state, on = st.follow[id], s = on ? st.seeds[id] : 0, l = E.learned('t:' + id);
    const seg = Math.abs(l) < 0.005 ? '' : l > 0 ? `<s class="p" style="left:${pct(s)}%;width:${pct(l)}%"></s>` : `<s class="n" style="left:${pct(Math.max(0, s + l))}%;width:${pct(Math.min(s, -l))}%"></s>`;
    return `<i style="width:${pct(s)}%;${tdot(id)}"></i>${seg}`;
  }
  const numTxt = (id) => { const l = E.learned('t:' + id); return E.state.seeds[id].toFixed(2) + (Math.abs(l) >= 0.005 ? ` ${l > 0 ? '+' : '−'} ${Math.abs(l).toFixed(2)}` : ''); };
  const LOGI = { open: 'eye', dwell: 'eye', deep: 'check', like: 'up', dislike: 'down', save: 'save', pass: 'share', skip: 'down', ask: 'spark', mute: 'mute', follow: 'gear', srcup: 'plus', srcdown: 'minus', srcreset: 'undo' };
  /* Source preferences: a centred bar from "less" (left, red) to "more" (right, yellow); ±1.2 fills a side. */
  function sourcesHtml() {
    const list = E.sources();
    $('#srcreset').hidden = !list.some(x => !x.muted);
    if (!list.length) return `<p class="small sub">No sources yet. Open a story and use <b>More from</b> or <b>Less from</b> under it.</p>`;
    return list.map(({ org, l, muted }) => {
      const o = esc(org), w = Math.min(50, Math.abs(l) / 1.2 * 50);
      const bar = muted ? '' : `<s class="${l >= 0 ? 'p' : 'n'}" style="${l >= 0 ? 'left:50%' : `left:${50 - w}%`};width:${w}%"></s>`;
      const ctl = muted
        ? `<button class="btn sm" type="button" data-unmute="${o}">Unmute</button>`
        : `<button class="ib" type="button" data-srcadj="${o}" data-dir="-1" title="Less from ${o}" aria-label="Less from ${o}">${ico('minus')}</button><button class="ib" type="button" data-srcadj="${o}" data-dir="1" title="More from ${o}" aria-label="More from ${o}">${ico('plus')}</button><button class="ib" type="button" data-srcclear="${o}" title="Reset ${o}" aria-label="Reset ${o}">${ico('undo')}</button>`;
      return `<div class="srow"><span class="lab">${o}</span><span class="num">${muted ? 'Muted' : (l >= 0 ? '+' : '−') + Math.abs(l).toFixed(2)}</span><span class="ctl">${ctl}</span><div class="meter mid" aria-hidden="true">${bar}</div></div>`;
    }).join('');
  }
  function renderYou() {
    covN = 0;
    const st = E.state;
    $('#learn').checked = st.learn;
    $('#ilist').innerHTML = D.interests.map(i => `<div class="irow">
      <input type="checkbox" data-follow="${i.id}" ${st.follow[i.id] ? 'checked' : ''} aria-label="Follow ${esc(i.label)}">
      <span class="lab">${esc(i.label)}</span><span class="num" id="n-${i.id}">${numTxt(i.id)}</span>
      <div class="meter" id="m-${i.id}" aria-hidden="true">${meterHtml(i.id)}</div>
      <input type="range" min="0" max="1" step="0.05" value="${st.seeds[i.id]}" data-seed="${i.id}" aria-label="Starting weight for ${esc(i.label)}" ${st.follow[i.id] ? '' : 'disabled'}>
      <span class="src">From ${esc(i.src)}</span></div>`).join('');
    const c = (k) => st.events.filter(e => e.k === k).length;
    $('#counts').textContent = `${c('open')} opened, ${st.saved.length} saved, ${st.passed} shared`;
    $('#sources').innerHTML = sourcesHtml();
    $('#log').innerHTML = st.events.slice(0, 40).map(e => {
      const s = E.byId[e.id];
      return `<li><span class="li">${ico(LOGI[e.k] || 'spark')}</span><span>${s ? esc(E.VERB[e.k] || e.k) + ': ' + esc(s.title) : esc(e.fx || E.VERB[e.k] || e.k)}<time>${timeAgo(e.at)}</time></span><span class="fx">${esc(s ? e.fx : '')}</span></li>`;
    }).join('') || '<li><span></span><span class="sub">Nothing yet. Open a story and it appears here, with exactly how it moved your interests.</span><span></span></li>';
    const w = E.where();
    $('#where').textContent = w === 'synced' ? `Synced across your devices, signed in as ${window.OZET_SB.user.email}. It is kept in Özet's private database, where no other reader can see it; ${BUILDER} runs that database and does not look at it.` : w === 'cloud' ? `Stored in your private claude.ai space. Nobody else can read it, including ${BUILDER}.` : w === 'browser' ? 'Stored only in this browser, on this device.' : 'Not stored: this view cannot save, so it starts over when you close it.';
    $('#saved').innerHTML = st.saved.length ? st.saved.map(id => E.byId[id]).filter(Boolean).map(s => miniHtml({ s })).join('') : '<li class="sub small">Nothing saved yet. Tap the bookmark on any story.</li>';
  }

  /* ---------- reader ---------- */
  let cur = null, openedAt = 0, maxScroll = 0, lastFocus = null, sample = null, mode = 'full';
  try { mode = localStorage.getItem('ozet.mode') || 'full'; } catch (_) { }
  function setMode(m) {
    mode = m; $('#rbody').dataset.mode = m;
    $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
    try { localStorage.setItem('ozet.mode', m); } catch (_) { }
  }
  function rfoot(s) {
    const st = E.state.story[s.id] || {}, sv = E.state.saved.includes(s.id);
    const l = E.learned('o:' + s.org), o = esc(s.org);
    return `<div class="rrow"><button class="btn sm ${st.shared ? 'on' : ''}" type="button" data-share="${s.id}" aria-expanded="false">${ico('share')}Share</button><button class="btn sm ${st.like ? 'on' : ''}" data-act="like" data-id="${s.id}">${ico('up')}More like this</button><button class="btn sm ${st.dislike ? 'on' : ''}" data-act="dislike" data-id="${s.id}">${ico('down')}Less</button><button class="btn sm ${sv ? 'on' : ''}" data-act="save" data-id="${s.id}">${ico('save')}${sv ? 'Saved' : 'Save'}</button></div>`
      + `<div class="rrow"><span class="rlab">From ${o}</span><button class="btn sm ${l >= 0.3 ? 'on' : ''}" data-act="srcup" data-id="${s.id}" title="Pick more stories from ${o}">${ico('plus')}More from ${o}</button><button class="btn sm ${l <= -0.3 ? 'on' : ''}" data-act="srcdown" data-id="${s.id}" title="Pick fewer stories from ${o}">${ico('minus')}Less from ${o}</button><button class="btn sm" data-act="mute" data-id="${s.id}">${ico('mute')}Mute ${o}</button></div>`;
  }
  function openReader(id) {
    const s = E.byId[id]; if (!s) return;
    if (cur) closeReader(true);
    lastFocus = document.activeElement; cur = id; openedAt = Date.now(); maxScroll = 0;
    E.apply('open', id);
    const x = { ...E.score(s), s };
    $('#rbody').innerHTML = `<div class="rcov">${cover(s)}</div>${meta(s)}<h2 id="rtitle">${markup(s.title, s.hl)}</h2><p class="lede">${markup(s.hook, s.hl)}</p>`
      + (s.get ? `<section class="x-full"><h3>What you actually get</h3><ul class="bul">${s.get.map(g => `<li>${markup(g, s.hl)}</li>`).join('')}</ul></section>` : '')
      + (s.catch ? `<section class="x-full"><h3>The catch</h3><p>${esc(s.catch)}</p></section>` : '')
      + `<section class="x-me"><div class="for"><b>${ico('spark')}Why it's in your Özet</b>${esc(s.why || 'It matches interests you follow.')}<div style="margin-top:8px">${because(x)}</div></div></section>`
      + (s.pitch ? `<section class="x-me pitch"><b>Pitch line${R.org ? ' for ' + esc(R.org) : ''}</b><p>${esc(s.pitch)}</p><button class="btn sm" type="button" data-copypitch="${s.id}">${ico('copy')}Copy pitch line</button></section>` : '')
      + (s.tr ? `<section class="x-me pitch"><b>Try this week</b><p><b>Noticed:</b> ${esc(s.tr.n)}<br><b>User can:</b> ${esc(s.tr.c)}<br><b>Check:</b> ${esc(s.tr.k)}</p><button class="btn sm" type="button" data-copytask="${s.id}">${ico('copy')}Copy as a task</button></section>` : '')
      + `<div id="sharebox"></div><div id="askbox" class="x-me"></div><p class="small" style="margin-top:22px">${ico('link')} <a href="${safeUrl(s.src.u)}" target="_blank" rel="noopener">${esc(s.src.l)}</a></p>`;
    $('#rfoot').innerHTML = rfoot(s);
    setMode(mode);
    $('#shade').hidden = false; $('#reader').hidden = false;
    const b = $('#rbody'); b.scrollTop = 0; $('#prog').style.width = '0';
    requestAnimationFrame(() => { maxScroll = b.scrollHeight <= b.clientHeight + 4 ? 1 : 0; });
    renderAsk(); $('#rclose').focus({ preventScroll: true });
  }
  function closeReader(silent) {
    if (!cur) return;
    const secs = (Date.now() - openedAt) / 1000, n = Math.min(6, Math.floor(secs / 10));
    if (n > 0) E.apply('dwell', cur, n);
    if (maxScroll >= 0.7 && secs > 8) E.apply('deep', cur);
    cur = null; $('#reader').hidden = true; $('#shade').hidden = true;
    if (!silent) { if (view === 'you') renderYou(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  }
  $('#rbody').addEventListener('scroll', (e) => {
    const b = e.target, p = (b.scrollTop + b.clientHeight) / b.scrollHeight;
    maxScroll = Math.max(maxScroll, p); $('#prog').style.width = (Math.min(1, b.scrollTop / Math.max(1, b.scrollHeight - b.clientHeight)) * 100) + '%';
  }, { passive: true });
  function renderAsk() {
    const box = $('#askbox'); if (!box || !sample) return;
    box.innerHTML = `<section class="pitch"><b>Ask Claude about this story</b><textarea id="askq" style="min-height:64px;margin-top:8px" placeholder="${esc(R.askHint || 'What should I do with this?')}" aria-label="Your question"></textarea><button class="btn sm pri" type="button" id="askgo" style="margin-top:8px">${ico('spark')}Ask</button><p class="answer" id="askout"></p></section>`;
    $('#askgo').onclick = ask;
  }
  async function ask() {
    const s = E.byId[cur]; if (!s || !sample) return;
    const q = $('#askq').value.trim() || 'What should I do with this this week?';
    const out = $('#askout'); out.textContent = 'Thinking…'; $('#askgo').disabled = true;
    E.apply('ask', s.id);
    const prompt = `You are Özet, a personal AI-news assistant. ${R.context || ''}\n\nStory: ${s.title}\n${s.hook}\n${(s.get || []).join('\n')}\n${s.catch ? 'Catch: ' + s.catch : ''}\n\nHis question: ${q}\n\nAnswer in under 120 words of plain text. Be concrete and say what you are unsure about.`;
    try { const r = await sample(prompt, { modelTier: 'quick', onText: ({ text }) => { out.textContent = text; } }); if (r && r.text) out.textContent = r.text; }
    catch (e) {
      if (e && e.code === 'not_granted') { sample = null; out.textContent = 'Asking Claude is not available in this view.'; }
      else out.textContent = e && e.code === 'rate_limited' ? 'Too many questions just now. Try again in a minute.' : 'Could not get an answer just now.';
    }
    const g = $('#askgo'); if (g) g.disabled = false;
  }

  /* ---------- skip detection (feed only) ---------- */
  const seenAt = new Map(), skipped = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const en of entries) {
      const id = en.target.dataset.id; if (!id) continue;
      if (en.isIntersecting) { if (!seenAt.has(id)) seenAt.set(id, Date.now()); continue; }
      if (!seenAt.has(id)) continue;
      const dt = Date.now() - seenAt.get(id); seenAt.delete(id);
      const st = E.state.story[id] || {};
      if (dt >= 1500 && !st.read && !skipped.has(id) && cur !== id && !E.state.saved.includes(id)) { skipped.add(id); E.apply('skip', id); }
    }
  }, { threshold: 0.6 }) : null;
  function observeCards() { if (!io) return; io.disconnect(); seenAt.clear(); if (view !== 'feed') return; $$('#feedlist [data-card]').forEach(el => io.observe(el)); }

  /* ---------- routing, with a view transition where supported ---------- */
  const VIEWS = ['today', 'feed', 'you'];
  let view = 'today', ready = false;
  function render() { if (!ready) return; if (view === 'today') renderToday(); else if (view === 'feed') renderFeed(); else renderYou(); }
  function route() {
    const v = location.hash.slice(1);
    const go = () => {
      view = VIEWS.includes(v) ? v : 'today';
      if (io) { io.disconnect(); seenAt.clear(); }
      VIEWS.forEach(x => { $('#v-' + x).hidden = x !== view; });
      $$('[data-v]').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      render();
    };
    if (document.startViewTransition && ready && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(go); else go();
  }

  /* ---------- events ---------- */
  function rerenderKeepScroll() { const y = window.scrollY; render(); window.scrollTo(0, y); }
  function act(kind, id) {
    const s = E.byId[id]; if (!s) return;
    if (kind === 'like' || kind === 'dislike') { const fx = E.apply(kind, id); toast((kind === 'like' ? 'More like this  ' : 'Less like this  ') + (fx || ''), kind === 'like' ? 'up' : 'down'); }
    else if (kind === 'save') { toast(E.toggleSave(id) ? 'Saved. Find it in What Özet knows.' : 'Removed from saved', 'save'); }
    else if (kind === 'srcup' || kind === 'srcdown') {
      const up = kind === 'srcup', l = E.source(s.org, up ? 1 : -1);
      toast(`${up ? 'More' : 'Less'} from ${s.org} (${l >= 0 ? '+' : '−'}${Math.abs(l).toFixed(2)}). Shapes tomorrow's picks too.`, up ? 'plus' : 'minus');
    }
    else if (kind === 'mute') { E.mute(s.org, true); toast(`Muted ${s.org}. Undo it in What Özet knows.`, 'mute'); closeReader(true); }
    if (cur === id) $('#rfoot').innerHTML = rfoot(s);
    rerenderKeepScroll();
  }
  document.addEventListener('click', async (e) => {
    const t = e.target;
    const o = t.closest('[data-open]'); if (o) { e.preventDefault(); openReader(o.dataset.open); return; }
    const a = t.closest('[data-act]'); if (a) { act(a.dataset.act, a.dataset.id); return; }
    const sh = t.closest('[data-share]'); if (sh) { toggleShare(sh, sh.dataset.share); return; }
    const sto = t.closest('[data-sto]'); if (sto) {
      shareTo(sto.dataset.sto, sto.dataset.id); return;
    }
    const sa = t.closest('[data-srcadj]'); if (sa) { const up = sa.dataset.dir === '1', l = E.source(sa.dataset.srcadj, up ? 1 : -1); toast(`${up ? 'More' : 'Less'} from ${sa.dataset.srcadj} (${l >= 0 ? '+' : '−'}${Math.abs(l).toFixed(2)})`, up ? 'plus' : 'minus'); renderYou(); return; }
    const sc = t.closest('[data-srcclear]'); if (sc) { E.clearSource(sc.dataset.srcclear); toast('Reset ' + sc.dataset.srcclear, 'undo'); renderYou(); return; }
    if (t.closest('#srcreset')) { E.clearSource(null); toast('All sources reset', 'undo'); renderYou(); return; }
    const md = t.closest('[data-mode]'); if (md) { setMode(md.dataset.mode); return; }
    const ct = t.closest('[data-copytask]'); if (ct) { const s = E.byId[ct.dataset.copytask]; toast(await copy(`Task: ${s.title}\nNoticed: ${s.tr.n}\nUser can: ${s.tr.c}\nCheck: ${s.tr.k}`) ? 'Task copied' : 'Could not copy', 'copy'); return; }
    const cp = t.closest('[data-copypitch]'); if (cp) { toast(await copy(E.byId[cp.dataset.copypitch].pitch) ? 'Pitch line copied' : 'Could not copy', 'copy'); return; }
    const ft = t.closest('[data-ftype]'); if (ft) { feed.type = ft.dataset.ftype; renderFeed(); return; }
    const fp = t.closest('[data-ftopic]'); if (fp) { feed.topic = fp.dataset.ftopic; renderFeed(); return; }
    const so = t.closest('[data-sort]'); if (so) { feed.sort = so.dataset.sort; renderFeed(); return; }
    const um = t.closest('[data-unmute]'); if (um) { E.mute(um.dataset.unmute, false); toast('Unmuted ' + um.dataset.unmute); renderYou(); return; }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.follow) { E.setFollow(t.dataset.follow, t.checked); renderYou(); }
    else if (t.dataset.seed) renderYou();
    else if (t.id === 'learn') { E.state.learn = t.checked; E.touch(); toast(t.checked ? 'Learning is on' : 'Learning paused. Your buttons still count.', 'gear'); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.seed) { const id = t.dataset.seed; E.setSeed(id, +t.value); $('#m-' + id).innerHTML = meterHtml(id); $('#n-' + id).textContent = numTxt(id); }
    if (t.id === 'fq') { feed.q = t.value.trim(); renderFeed(); }
  });
  /* keyboard: j/k move between stories, o or Enter opens, s saves, l likes, / searches, Esc closes */
  let focusIx = -1;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (cur) closeReader(); return; }
    if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const cards = $$('#v-' + view + ' [data-card]').filter(c => c.tagName === 'ARTICLE');
    if (e.key === '/') { e.preventDefault(); location.hash = '#feed'; setTimeout(() => $('#fq').focus(), 60); return; }
    if ((e.key === 'j' || e.key === 'k') && !cur && cards.length) {
      focusIx = Math.max(0, Math.min(cards.length - 1, focusIx + (e.key === 'j' ? 1 : -1)));
      cards[focusIx].focus({ preventScroll: true }); cards[focusIx].scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    const target = cur || document.activeElement?.closest?.('[data-card]')?.dataset.id;
    if (!target) return;
    if ((e.key === 'o' || e.key === 'Enter') && !cur) { e.preventDefault(); openReader(target); }
    else if (e.key === 's') act('save', target);
    else if (e.key === 'l') act('like', target);
  });
  $('#rclose').onclick = () => closeReader();
  $('#shade').onclick = () => closeReader();
  $('#copydata').onclick = async () => toast(await copy(JSON.stringify(E.state, null, 2)) ? 'Your data is on the clipboard as JSON' : 'Could not copy', 'copy');
  $('#resetlearn').onclick = () => { E.reset(false); toast('Learning reset. Your starting interests are unchanged.', 'gear'); renderYou(); };
  $('#wipe').onclick = () => { $('#wipeask').hidden = false; };
  $('#wipeno').onclick = () => { $('#wipeask').hidden = true; };
  $('#wipeyes').onclick = () => { E.reset(true); $('#wipeask').hidden = true; toast('Everything deleted', 'check'); renderYou(); };

  /* feedback */
  let rate = null;
  $$('[data-rate]').forEach(b => b.onclick = () => { rate = b.dataset.rate; $$('[data-rate]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#fb').onsubmit = async (e) => {
    e.preventDefault();
    const text = $('#fbtext').value.trim();
    if (!rate && !text) { toast('Pick a rating or write a line first', 'spark'); return; }
    const ok = await E.sendFeedback({ rate, text, at: Date.now(), edition: D.today, top: [...todayRank.picks].slice(0, 3) });
    if (ok) { toast('Sent. Thank you.'); $('#fbtext').value = ''; $('#fbnote').textContent = `Sent to ${BUILDER}, with today's top 3 picks for context. Nothing else was attached.`; }
    else { $('#fbnote').textContent = `This view cannot send messages. Copy your feedback and send it to ${BUILDER} directly.`; $('#fbcopy').hidden = false; }
  };
  $('#fbsend').textContent = `Send to ${BUILDER}`;
  $('#fbnote').textContent = `Only what you send here reaches ${BUILDER}, who built Özet. Reading never signs you up for anything.`;
  if (window.OZET_SB) {
    const so = $('#signout'); so.hidden = false;
    so.onclick = async () => { try { await window.OZET_SB.client.auth.signOut(); } catch (_) { } location.replace(location.pathname); };
  }
  $('#fbcopy').onclick = async () => toast(await copy(`Özet feedback (${D.today}): ${rate || ''}\n${$('#fbtext').value}`) ? 'Feedback copied' : 'Could not copy', 'copy');

  /* listen */
  if ('speechSynthesis' in window) {
    const lb = $('#listen'); lb.hidden = false;
    lb.onclick = () => {
      const ss = window.speechSynthesis;
      if (ss.speaking) { ss.cancel(); lb.innerHTML = ico('play'); return; }
      const items = [...todayRank.picks].map(id => E.byId[id]).filter(Boolean);
      const u = new SpeechSynthesisUtterance([`Good morning, ${NAME}.`, $('#note').textContent, ...items.map(s => s.title + '. ' + s.hook)].join(' '));
      u.lang = 'en-GB'; u.rate = 1.05; u.onend = u.onerror = () => { lb.innerHTML = ico('play'); };
      try { ss.speak(u); lb.innerHTML = ico('stop'); } catch (_) { lb.hidden = true; }
    };
  }

  /* greeting, city clocks, and a background glow that follows Ankara's time of day */
  const CITIES = [['Ankara', 'Europe/Istanbul'], ['Kigali', 'Africa/Kigali'], ['London', 'Europe/London'], ['Palo Alto', 'America/Los_Angeles']];
  const hourIn = (z) => { try { return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: z }).format(new Date()); } catch (_) { return new Date().getHours(); } };
  const sky = (h) => h < 5 || h >= 21 ? ['#3b4cca', '#0b1a4a'] : h < 8 ? ['#ff9a8b', '#ffd84a'] : h < 17 ? ['#ffd84a', '#7cc4ff'] : ['#ff8c42', '#a05cff'];
  function tick() {
    $('#clocks').innerHTML = CITIES.map(([c, z]) => { let t = ''; try { t = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: z }).format(new Date()); } catch (_) { } const [a, b] = sky(hourIn(z)); return `<li><i style="background:linear-gradient(135deg,${a},${b})"></i>${c}<b>${t}</b></li>`; }).join('');
    const h = hourIn('Europe/Istanbul'), [a, b] = sky(h);
    document.documentElement.style.setProperty('--aur1', a); document.documentElement.style.setProperty('--aur2', b);
    const hello = h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
    $('#greet').innerHTML = `${hello}, <em>${esc(NAME)}</em>`;
    $('#obt').innerHTML = `${hello}, ${esc(NAME)}. Özet starts from <em>your</em> work.`;
  }

  /* onboarding */
  function renderOnboard() {
    $('#seedgrid').innerHTML = D.interests.filter(i => i.w >= 0.5).map(i => `<label class="seed"><input type="checkbox" data-ob="${i.id}" ${E.state.follow[i.id] ? 'checked' : ''}><span class="sw2" style="${tdot(i.id)}"><svg class="ico" viewBox="0 0 24 24" style="width:15px;height:15px;stroke-width:3">${P.check}</svg></span><span><b>${esc(i.label)}</b><span>${esc(i.src)}</span></span></label>`).join('');
    $('#oblearn').checked = E.state.learn;
    $('#onboard').hidden = false; $('#obgo').focus({ preventScroll: true }); $('.sheet').scrollTop = 0;
  }
  $('#obgo').onclick = () => {
    $$('[data-ob]').forEach(c => { E.state.follow[c.dataset.ob] = c.checked; });
    E.state.learn = $('#oblearn').checked; E.state.onboarded = true;
    E.log({ k: 'follow', id: null, fx: 'Started from your public work' });
    $('#onboard').hidden = true; render();
  };

  /* live edition: app/live.json is rewritten each morning by the ingestion pipeline (see ingest/EDITOR.md).
     Without it, the page runs on the built-in snapshot. */
  function setEdition() {
    const d = new Date(D.today + 'T12:00:00'), e = D.edition;
    $('#edition').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (e ? ' · live edition' : ' edition');
    $('#srcnote').textContent = e
      ? `Live edition: ${e.stories.length} new stories, written ${new Date(e.generated).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} from ${Object.keys(e.sources || {}).length} sources.`
      : 'Stories summarised from public sources.';
  }
  async function loadLive() {
    try {
      let ed = window.OZET_LIVE;
      if (!ed && !window.OZET_SB) { const r = await fetch('live.json', { cache: 'no-store' }); if (!r.ok) return; ed = await r.json(); }
      if (!ed || !Array.isArray(ed.stories) || !/^\d{4}-\d{2}-\d{2}$/.test(ed.date || '')) return;
      const ok = ed.stories
        .filter(s => s && s.id && s.title && s.hook && /^\d{4}-\d{2}-\d{2}$/.test(s.d || '') && Array.isArray(s.t) && D.typeLabel[s.type] && s.src && /^https:\/\//.test(s.src.u || ''))
        .map(s => ({ ...s, t: s.t.filter(t => E.topicLabel[t]) })).filter(s => s.t.length);
      if (!ok.length) return;
      const ids = new Set(ok.map(s => s.id));
      D.stories = [...ok, ...D.stories.filter(s => !ids.has(s.id))];
      D.today = ed.date; D.edition = { ...ed, stories: ok };
      E.reindex();
      if (ready) { setEdition(); render(); }
    } catch (_) { }
  }

  /* boot: show skeletons briefly while today's edition loads, then render once */
  E.loadLocal();
  tick(); setInterval(tick, 30000);
  route();
  window.addEventListener('hashchange', () => { closeReader(true); route(); window.scrollTo({ top: 0 }); });
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => drawStrip()); ro.observe($('#sig')); }
  Promise.race([loadLive(), new Promise(r => setTimeout(r, 1200))]).then(() => {
    ready = true; setEdition(); render();
    if (!E.state.onboarded) renderOnboard();
  });
  E.onChange(() => { if (E.state.onboarded) $('#onboard').hidden = true; render(); });
  E.connect();
  /* A tab left open overnight: when it is shown again and a newer edition is out, reload to show it. */
  if (window.OZET_SB) {
    let hiddenAt = 0;
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      if (Date.now() - hiddenAt < 60000) return;
      try {
        const { data } = await window.OZET_SB.client.from('content').select('date:data->>date').eq('key', 'live').maybeSingle();
        if (data && data.date && data.date !== D.today) location.reload();
      } catch (_) { }
    });
  }
  (async () => { try { const c = window.claude; if (c && c.use) { sample = await c.use('sample'); if (sample && cur) renderAsk(); } } catch (_) { sample = null; } })();
}
