// ChemQuest • Supabase Auth + PostgREST. No elevated key is used here.
(() => {
  'use strict';
  if (location.protocol === 'file:') return;
  const base = 'https://xuonuamedtodqegbwxvg.supabase.co';
  const publicKey = 'sb_publishable_7FIByFypCjs4qjXTI2JThQ_LwsOB1rW';
  const sessionKey = 'cq-supabase-v1';
  const usernameRule = /^[a-z0-9_]{3,24}$/;
  const questions = new Map(bank.map(q => [q.id,q]));
  const accountButton = $('#account');
  const active = () => $('#inside [data-dashboard]') && $('dialog').open;
  let owner = null;
  let formVersion = 0;
  const error = (status,code) => Object.assign(new Error('Request failed'),{status,code});

  async function request(path, body, token, prefer) {
    const headers = {apikey:publicKey, 'Content-Type':'application/json'};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (prefer) headers.Prefer = prefer;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(base + path, {
        headers, method:body === undefined ? 'GET' : 'POST',
        body:JSON.stringify(body), signal:controller.signal,
        credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer'
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw error(response.status,data?.error_code || data?.code);
      return data;
    } finally { clearTimeout(timer) }
  }
  function remember(a, data) {
    if (a !== owner || !data.access_token || !data.refresh_token) throw error(401);
    a.access = data.access_token;
    a.refresh = data.refresh_token;
    try { sessionStorage.setItem(sessionKey, JSON.stringify({id:a.id,access:a.access,refresh:a.refresh})) } catch {}
  }
  async function db(a, path, body, prefer) {
    if (a !== owner) throw error(401);
    const send = () => request('/rest/v1/' + path,body,a.access,prefer);
    try { return await send() } catch (err) {
      if (err.status !== 401 || a !== owner) throw err;
      a.renew ??= request('/auth/v1/token?grant_type=refresh_token',{refresh_token:a.refresh})
        .then(data => {
          if (data.user.id !== a.id) throw error(401);
          remember(a,data);
        }).finally(() => { a.renew = null });
      try { await a.renew } catch (e) {
        if (a === owner && [400,401,403].includes(e.status)) {
          leave();
          toast('Session expired. Sign in again to sync.');
        }
        throw e;
      }
      if (a !== owner) throw error(401);
      return send();
    }
  }
  function guest() {
    try { return JSON.parse(localStorage.getItem('cq1') || '{}') } catch { return {} }
  }
  function resetWorkspace(state = {}) {
    drafts = {};
    historyMap = state.historyMap || {};
    bookmarks = state.bookmarks || [];
    session = []; idx = 0; chosen = -1; keyOpen = false; trailIndex = null;
    if ($('#lab').open) $('#lab').close();
    if ($('dialog').open) $('dialog').close();
    navigate('bank');
  }
  function leave() {
    const old = owner;
    owner = null;
    try { sessionStorage.removeItem(sessionKey) } catch {}
    resetWorkspace(guest());
    updateStatus();
    if (old) request('/auth/v1/logout?scope=local',{},old.access).catch(() => {});
  }

  // Each queued item belongs to exactly one Auth UUID. Only remove confirmed events.
  const keyFor = row => 'cq-pending:' + row.user_id + ':' + row.event_id;
  function enter(id, tokens) {
    const a = owner = {id, pending:new Map(), status:'Syncing…', name:'', latest:[], ready:false};
    remember(a,tokens);
    resetWorkspace();
    try {
      for (let i=0; i<localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith('cq-pending:' + id + ':')) continue;
        const row = JSON.parse(localStorage.getItem(key));
        if (row?.user_id === id && keyFor(row) === key && questions.has(row.question_id))
          a.pending.set(row.event_id,row);
      }
    } catch {}
    rebuild(a);
    updateStatus();
    return sync(a);
  }
  function queue(a, kind, id, mark, date = new Date()) {
    const row = {user_id:a.id,event_id:crypto.randomUUID(),question_id:id,kind,
      value:kind === 'answer' ? !!mark.correct : !!mark,
      pick:Number.isInteger(mark.pick) ? mark.pick : null, self_marked:!!mark.self,
      happened_at:date.toISOString()};
    a.pending.set(row.event_id,row);
    try { localStorage.setItem(keyFor(row),JSON.stringify(row)) } catch { a.volatile = true }
  }
  function record(kind,id) {
    if (!owner || !questions.has(id)) return;
    queue(owner,kind,id,kind === 'answer' ? historyMap[id] : bookmarks.includes(id));
    sync(owner);
  }
  function rebuild(a) {
    const marks = {}, saved = new Set();
    const rows = [...a.latest,...a.pending.values()].sort((x,y)=>Date.parse(x.happened_at)-Date.parse(y.happened_at));
    for (const row of rows) {
      const id = row.question_id;
      if (!questions.has(id)) continue;
      if (row.kind === 'bookmark') row.value ? saved.add(id) : saved.delete(id);
      else marks[id] = {correct:row.value,pick:row.pick,self:row.self_marked,
        at:row.happened_at,total:Number(row.total) || (marks[id]?.total || 0)+1};
    }
    historyMap = marks;
    bookmarks = [...saved];
    render();
  }
  async function sync(a) {
    if (!a || a !== owner) return;
    if (a.busy) { a.again = true; return a.busy }
    a.status = 'Syncing…'; updateStatus();
    a.busy = (async () => {
      do {
        a.again = false;
        const outgoing = [...a.pending.values()];
        for (let i=0; i<outgoing.length; i+=100) {
          await db(a,'cq_events',outgoing.slice(i,i+100),'resolution=ignore-duplicates,return=minimal');
        }
        const snapshot = await db(a,'rpc/cq_snapshot',{});
        if (owner !== a) return;
        if (!Array.isArray(snapshot?.latest)) throw error(502);
        for (const row of outgoing) {
          a.pending.delete(row.event_id);
          try { localStorage.removeItem(keyFor(row)) } catch {}
        }
        a.latest = snapshot.latest;
        a.name = usernameRule.test(snapshot.username || '') ? snapshot.username : '';
        a.ready = true;
        rebuild(a);
      } while (a.again && a === owner);
      a.status = 'Synced';
    })().catch(() => {
      a.status = a.pending.size ? (a.volatile ? 'Unsynced · Keep this tab open' : 'Saved locally · Sync pending') : 'Sync unavailable';
    }).finally(() => {
      a.busy = null;
      if (a !== owner) return;
      updateStatus();
      if (active()) progress();
    });
    return a.busy;
  }
  function updateStatus() {
    accountButton.textContent = owner ? (owner.name ? '@' + owner.name : 'Account') : 'Sign in';
    accountButton.title = owner ? owner.status + ' · My account' : 'Sign in or create an account';
    accountButton.classList.toggle('pending',!!owner && !owner.busy && owner.status !== 'Synced' && owner.status !== 'Syncing…');
    document.querySelectorAll('[data-sync]').forEach(el => el.textContent = owner?.status || '');
  }
  function importable(a) {
    const data = guest(), seen = new Set(a.latest.map(r=>r.kind + ':' + r.question_id)), rows = [];
    for (const [id,mark] of Object.entries(data.historyMap || {})) {
      if (questions.has(id) && !seen.has('answer:' + id) && typeof mark?.correct === 'boolean')
        rows.push(['answer',id,mark]);
    }
    for (const id of data.bookmarks || []) {
      if (questions.has(id) && !seen.has('bookmark:' + id)) rows.push(['bookmark',id,true]);
    }
    return rows;
  }
  function panel() {
    if (!owner) return `<section class="identity"><div><b>Guest practice</b><small>Sign in to sync answers, saved questions and lessons.</small></div><button class="secondary" data-do="signin">Sign in</button></section>`;
    const a = owner;
    const count = a.ready && !a.pending.size && !a.busy ? importable(a).length : 0;
    const total = Object.values(historyMap).reduce((sum,r)=>sum+(r.total||1),0);
    const lessons = paths.filter(([, ,ids])=>ids.every(id=>historyMap[id]?.correct)).length;
    return `<section class="identity" data-dashboard>
      <div><b>${a.name ? '@'+a.name : 'My account'}</b><small data-sync></small></div>
      <button data-do="sync" class="light" ${a.busy?'disabled':''}>Sync now</button>
      <button data-do="logout">Sign out</button></section>
      ${a.ready && !a.name ? '<p class="account-hint">Choose an available username to enable username sign-in.</p><button class="secondary" data-do="claim">Choose username</button>' : ''}
      ${count ? `<div class="guest-import">${count} guest record${count===1?'':'s'} on this browser can be copied to your account. Import only your own work. Existing cloud marks stay unchanged.<button data-do="importGuest">Import guest progress</button></div>` : ''}
      <div class="activity"><span><b>${total}</b> submission${total===1?'':'s'}</span><span><b>${bookmarks.length}</b> saved</span><button data-do="paths">${lessons} / ${paths.length} lessons ›</button></div>`;
  }

  function authForm(mode) {
    const create = mode === 'signup', claim = mode === 'claim';
    const title = claim ? 'Choose a username' : create ? 'Create account' : 'Sign in';
    const version = ++formVersion;
    $('dialog').className = 'auth-dialog';
    show(`<div class="box"><h2>${title}</h2>${closeBtn}</div>
      <p>${claim ? 'Your email sign-in is ready. Pick a unique username to sign in either way.' : 'Keep your answers, mistakes and lessons in sync across devices.'}</p>
      <form id="auth-form">
        ${create ? '<label>Email<input type="email" name="email" required autocomplete="email" maxlength="254" placeholder="you@example.com"></label>' : ''}
        ${create || claim ? '<label>Username<input name="username" required autocomplete="username" pattern="[A-Za-z0-9_]{3,24}" minlength="3" maxlength="24" autocapitalize="none" spellcheck="false"><small>3–24 letters, numbers or underscores. Case insensitive.</small></label>' : '<label>Email or username<input name="identifier" required autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254"></label>'}
        ${claim ? '' : `<label>Password<input type="password" name="password" required minlength="${create?8:1}" maxlength="256" autocomplete="${create?'new-password':'current-password'}" ${create?'placeholder="At least 8 characters"':''}></label>`}
        ${create ? '<small>Use your own email. No verification email will be sent. ChemQuest stores your account, answers, timestamps and bookmarks in Supabase. Working notes stay on this device.</small>' : ''}
        <div role="alert" id="auth-error"></div>
        <button class="primary" type="submit">${claim?'Save username':title}</button>
      </form>
      ${claim ? '' : `<div class="auth-swap">${create?'Already registered?':'New to ChemQuest?'}<button data-do="${create?'signin':'signup'}">${create?'Sign in':'Create account'}</button></div>`}`);
    const form = $('#auth-form');
    form.onsubmit = async event => {
      event.preventDefault();
      const submit = form.querySelector('[type=submit]');
      if (submit.disabled) return;
      const input = new FormData(form);
      const valid = () => version === formVersion && form.isConnected && $('dialog').open;
      const msg = $('#auth-error');
      msg.textContent = '';
      submit.disabled = true; submit.textContent = 'Please wait…';
      try {
        const username = input.get('username')?.trim().toLowerCase();
        if (claim) {
          const a = owner;
          await db(a,'cq_profiles',{username});
          await sync(a);
          if (a === owner && valid()) progress();
          return;
        }
        const password = input.get('password');
        const id = (input.get('identifier') || input.get('email')).trim().toLowerCase();
        let data;
        if (create) {
          data = await request('/auth/v1/signup',{email:id,password,data:{username}});
          if (!data?.access_token) {
            msg.textContent = 'Check your email for a confirmation link or sign in if you already have an account.';
            return;
          }
        } else if (id.includes('@')) {
          data = await request('/auth/v1/token?grant_type=password',{email:id,password});
        } else {
          if (!usernameRule.test(id)) throw error(401);
          data = await request('/functions/v1/username-login',{username:id,password});
          data.user = await request('/auth/v1/user',undefined,data.access_token);
        }
        if (!data?.user?.id || !data.access_token || !data.refresh_token) throw error(503);
        if (!valid()) return;
        const task = enter(data.user.id,data);
        const signedIn = owner;
        toast(create ? 'Account created' : 'Signed in');
        await task;
        if (owner === signedIn && !$('dialog').open && !$('#lab').open) {
          if (owner.ready && !owner.name) authForm('claim');
          else progress();
        }
      } catch (err) {
        if (!valid()) return;
        msg.textContent = err.status === 429 ? 'Too many requests. Please wait and try again.'
          : !err.status || err.status >= 500 ? 'Unable to reach the account service. Please try again.'
          : claim ? 'That username is unavailable. Choose another.'
          : create ? 'Could not register. Check your email and password, or sign in if you already have an account.'
          : 'Check your email or username and password. You can also try signing in with your email.';
      } finally {
        submit.disabled = false; submit.textContent = claim ? 'Save username' : title;
      }
    };
  }
  function action(key) {
    if (key === 'account') return owner ? progress() : authForm('signin');
    if (key === 'signup' || key === 'signin') return !owner && authForm(key);
    const a = owner;
    if (!a) return;
    if (key === 'claim') return authForm('claim');
    if (key === 'sync') return sync(a);
    if (key === 'logout') {
      if (a.pending.size && !confirm(a.volatile ? 'Some answers could not be saved. Sign out and lose unsynced changes?' : 'Some answers are waiting to sync. Sign in again in this browser to upload them. Sign out now?')) return;
      leave(); toast('Signed out · Guest practice');
    }
    if (key === 'importGuest' && a.ready && !a.pending.size && !a.busy) {
      // Earlier than any normal submission, including concurrently synced answers.
      for (const [kind,id,value] of importable(a)) queue(a,kind,id,value,new Date(0));
      sync(a);
    }
  }
  window.cqAccount = {get id(){return owner?.id},record,panel,action,updateStatus};
  accountButton.hidden = false;
  $('#privacy').textContent = 'Guests practise locally. Signed-in answers and bookmarks sync with Supabase. Notes remain in this browser.';
  window.addEventListener('online',()=>sync(owner));
  document.addEventListener('visibilitychange',()=>{if (!document.hidden && owner) sync(owner)});
  setInterval(()=>{if (owner && !document.hidden && owner.pending.size && !owner.busy) sync(owner)},30000);
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    if (saved?.id && saved.access && saved.refresh) enter(saved.id,{access_token:saved.access,refresh_token:saved.refresh});
  } catch {}
})();
