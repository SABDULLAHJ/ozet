/* Özet boot. Two modes from one codebase:
   - claude.ai artifact (no config.json): loads the bundled data.js, uses claude.ai storage.
   - Self-hosted (config.json with Supabase keys): shows a sign-in gate, then loads the reader's
     content from Supabase, so nothing personal is in the public site's files. */
(async () => {
  const load = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.body.appendChild(s); });
  const $ = (s) => document.querySelector(s);
  let cfg = null;
  try { const r = await fetch('config.json', { cache: 'no-store' }); if (r.ok) cfg = await r.json(); } catch (_) { }
  if (!cfg || !cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    try { await load('data.js'); }
    catch (_) {
      /* Hosted copy whose Supabase keys are not filled in yet: say so instead of breaking. */
      document.documentElement.dataset.mode = 'web';
      $('#gate').hidden = false; $('#gform').hidden = true; $('#gintro').hidden = true;
      $('#gt').textContent = 'Özet is being set up.';
      $('#gmsg').textContent = 'Your briefing will appear here soon.';
      return;
    }
    await load('engine.js'); await load('app.js'); return;
  }

  const root = document.documentElement; root.dataset.mode = 'web';
  /* Installable app + morning notification (sw.js, push.js). Never blocks the page if either fails. */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then((r) => r.update()).catch(() => { });
  const pushJs = load('push.js').catch(() => { });
  const msg =(t, bad) => { const m = $('#gmsg'); m.textContent = t; m.style.color = bad ? 'var(--neg)' : ''; };
  const gate = (text) => { $('#gate').hidden = false; if (text) msg(text, true); };
  try { await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'); }
  catch (e) { gate('Could not reach the sign-in service. Check your connection and reload.'); return; }

  const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'ozet-auth' }
  });
  const { data: { session } } = await client.auth.getSession();
  if (/access_token|error_description/.test(location.hash)) history.replaceState(null, '', location.pathname + '#today');

  if (!session) {
    gate();
    let email = '';
    $('#gform').onsubmit = async (e) => {
      e.preventDefault();
      email = $('#gemail').value.trim(); if (!email) return;
      $('#gsend').disabled = true; msg('Sending…');
      const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } });
      $('#gsend').disabled = false;
      if (error) { msg(/not allowed|signups|not found/i.test(error.message) ? 'This email has not been invited to Özet.' : 'Could not send the email: ' + error.message, true); return; }
      msg('Check your inbox. Tap the link, or type the 6-digit code here.');
      $('#gcode').hidden = false; $('#gtoken').focus();
    };
    $('#gcode').onsubmit = async (e) => {
      e.preventDefault();
      const token = $('#gtoken').value.replace(/\D/g, '');
      if (token.length !== 6) { msg('The code has 6 digits.', true); return; }
      msg('Signing in…');
      const { error } = await client.auth.verifyOtp({ email, token, type: 'email' });
      if (error) { msg('That code did not work. It may have expired; send a new one.', true); return; }
      location.replace(location.pathname + '#today'); location.reload();
    };
    return;
  }

  const { data, error } = await client.from('content').select('key,data');
  if (error || !data) { gate('Signed in, but the edition could not be loaded. Try again in a minute.'); return; }
  const by = Object.fromEntries(data.map(r => [r.key, r.data]));
  if (!by.profile || !by.snapshot) { gate('Signed in. The first edition has not been published yet.'); return; }
  window.OZET = { ...by.profile, stories: by.snapshot.stories, today: by.snapshot.today };
  if (by.live) window.OZET_LIVE = by.live;
  window.OZET_SB = { client, user: session.user };
  root.dataset.ready = '1';
  await load('engine.js'); await load('app.js');
  await pushJs; if (window.OZET_PUSH) window.OZET_PUSH.mount(cfg).catch(() => { });
})();
