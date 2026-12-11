/* Özet on the phone: the "Add to home screen" hint and the "Morning notification" switch.
   Loaded by boot.js on the hosted site only. The switch is drawn into <div id="pushbox">, which it adds inside
   the settings slot <div id="prefs"> of "What Özet knows";
   the hint is a small card of its own. Uses the page's existing classes (.sw, .btn, .small, .sub). */
(() => {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const HINT = 'ozet-install-hint';
  let installEvt = null;

  /* ---------- 1. "Add Özet to your home screen" ---------- */
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; const b = document.getElementById('ozinstall'); if (b) b.hidden = false; });
  addEventListener('appinstalled', () => { try { localStorage.setItem(HINT, 'done'); } catch (_) { } closeHint(); });

  function closeHint() { const c = document.getElementById('ozhint'); if (c) c.remove(); }

  let waiting = null;
  function showHint() {
    if (!(isIOS || isAndroid) || standalone() || document.getElementById('ozhint')) return;
    try { if (localStorage.getItem(HINT)) return; } catch (_) { }
    // Wait while the first-visit interests sheet or a story is open, so the card never covers them.
    const busy = ['onboard', 'reader'].some((id) => { const el = document.getElementById(id); return el && !el.hidden; });
    if (busy || !document.body) { if (!waiting) waiting = setInterval(() => { clearInterval(waiting); waiting = null; showHint(); }, 2000); return; }
    const signedIn = !!document.documentElement.dataset.ready;  // the bottom tab bar shows only once signed in
    const c = document.createElement('div');
    c.id = 'ozhint'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Add Özet to your home screen');
    c.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(' + (signedIn ? 84 : 12) + 'px + env(safe-area-inset-bottom));z-index:35;' +
      'background:var(--surf);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:14px 16px;' +
      'box-shadow:var(--lift);display:grid;grid-template-columns:44px 1fr;gap:12px;align-items:start;max-width:520px;margin:0 auto;font-size:14px;line-height:1.45';
    const how = isIOS
      ? 'In Safari, tap <b>Share</b> <span aria-hidden="true">(the square with an arrow)</span>, then <b>Add to Home Screen</b>. Open Özet from your home screen and sign in once with the 6-digit code.'
      : 'Tap <b>⋮</b> in Chrome, then <b>Install app</b> (or <b>Add to Home screen</b>).';
    c.innerHTML = '<img src="icons/icon-192.png" alt="" width="44" height="44" style="border-radius:11px">' +
      '<div><b style="display:block;font-size:15px;margin-bottom:2px">Add Özet to your home screen</b>' +
      '<span class="sub">It opens like an app, and you can get a short note each morning when the new edition is ready. ' + how + '</span>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm pri" type="button" id="ozinstall" hidden>Install</button>' +
      '<button class="btn sm" type="button" id="ozhintok">Got it</button></div></div>';
    document.body.appendChild(c);
    const done = () => { try { localStorage.setItem(HINT, 'done'); } catch (_) { } closeHint(); };
    document.getElementById('ozhintok').onclick = done;
    const ib = document.getElementById('ozinstall');
    ib.hidden = !installEvt;
    ib.onclick = async () => { if (!installEvt) return; installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); installEvt = null; if (r && r.outcome === 'accepted') done(); };
  }

  /* ---------- 2. Morning notification ---------- */
  const b64ToBytes = (s) => { const p = '='.repeat((4 - s.length % 4) % 4); const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, (ch) => ch.charCodeAt(0)); };
  const sameKey = (a, b) => { if (!a) return true; const x = new Uint8Array(a); return x.length === b.length && x.every((v, i) => v === b[i]); };
  const device = () => (isIOS ? 'iPhone/iPad' : isAndroid ? 'Android' : 'Computer') + (standalone() ? ' app' : ' browser');
  const within = (p, ms, why) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(why)), ms))]);
  const swReady = () => within(navigator.serviceWorker.ready, 8000, 'The app helper did not start. Reload and try again');

  async function saveRow(client, sub) {
    const j = sub.toJSON();
    const { data, error } = await client.from('push_subscriptions').select('endpoint').eq('endpoint', j.endpoint);
    if (error) throw error;
    if (data && data.length) return;
    const ins = await client.from('push_subscriptions').insert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, device: device() });
    if (ins.error) throw ins.error;
  }

  async function mount(cfg) {
    showHint();
    const sb = window.OZET_SB;
    const slot = document.getElementById('prefs');  // settings slot in "What Özet knows" (session A's markup)
    if (!sb || !cfg || !cfg.vapidPublicKey || !(slot || document.getElementById('pushbox'))) return;
    let box = document.getElementById('pushbox');
    if (!box) { box = document.createElement('div'); box.id = 'pushbox'; slot.appendChild(box); }
    const key = b64ToBytes(cfg.vapidPublicKey);
    box.innerHTML = '<label class="sw"><input type="checkbox" id="pushon"> Morning notification</label>' +
      '<p class="small sub" id="pushnote">A short note on this device when today\'s edition is ready, around 06:45 Ankara time.</p>';
    const cb = document.getElementById('pushon'), note = document.getElementById('pushnote');
    const say = (t, bad) => { note.textContent = t; note.style.color = bad ? 'var(--neg)' : ''; };

    if (isIOS && !standalone()) { cb.disabled = true; say('On iPhone, first add Özet to your home screen (Share, then Add to Home Screen), open it from there, and turn this on.'); return; }
    if (!canPush) { cb.disabled = true; say('This browser cannot show notifications.'); return; }
    if (Notification.permission === 'denied') { cb.disabled = true; say('Notifications are blocked for Özet. Allow them in this browser\'s or phone\'s settings, then reload.', true); return; }

    let reg;
    try { reg = await swReady(); } catch (e) { cb.disabled = true; say(e.message, true); return; }
    let sub = await reg.pushManager.getSubscription().catch(() => null);
    if (sub && !sameKey(sub.options && sub.options.applicationServerKey, key)) { await sub.unsubscribe().catch(() => { }); sub = null; }
    cb.checked = !!sub && Notification.permission === 'granted';
    if (cb.checked) saveRow(sb.client, sub).catch(() => { });  // heal: make sure the database still has this device

    cb.onchange = async () => {
      cb.disabled = true;
      try {
        if (cb.checked) {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') { cb.checked = false; say(perm === 'denied' ? 'Notifications are blocked. Allow them in settings, then reload.' : 'Not turned on: notifications were not allowed.', perm === 'denied'); return; }
          say('Turning on…');
          sub = await within(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }), 20000, 'the phone\'s notification service did not answer');
          await saveRow(sb.client, sub);
          say('On. You\'ll get one note each morning when the new edition is ready.');
          reg.showNotification('Morning notification is on', { body: 'Özet will tell you here when today\'s edition is ready.', icon: 'icons/icon-192.png', tag: 'ozet-welcome' }).catch(() => { });
        } else {
          sub = await reg.pushManager.getSubscription();
          if (sub) {
            const endpoint = sub.endpoint;
            await sub.unsubscribe().catch(() => { });
            await sb.client.from('push_subscriptions').delete().eq('endpoint', endpoint);
          }
          sub = null;
          say('Off on this device.');
        }
      } catch (e) {
        cb.checked = !!sub;
        say('Could not change it: ' + ((e && e.message) || e) + '. Try again in a minute.', true);
      } finally { cb.disabled = false; }
    };
  }

  window.OZET_PUSH = { mount, showHint };
  if (document.readyState !== 'loading') showHint(); else addEventListener('DOMContentLoaded', showHint);
})();
