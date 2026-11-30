/* Login único da empresa (Supabase Auth) e início do app. */
(async function () {
  const C = window.TARJA_CONFIG || {};
  const $ = s => document.querySelector(s);
  const show = v => { $('#login').hidden = v !== 'login'; $('#appRoot').hidden = v !== 'app'; };
  const err = m => { $('#lerr').textContent = m || ''; };
  const isLocalHost = ['localhost', '127.0.0.1', ''].includes(location.hostname);

  if (!C.supabaseUrl || !C.supabaseAnonKey) {
    if (isLocalHost) { // teste no próprio computador, sem login
      show('app'); $('#logout').hidden = true;
      window.TarjaApp.start(window.TarjaStore.localStore(), 'local');
    } else {
      show('login'); $('#loginForm').querySelector('button').disabled = true;
      err('O Tarja ainda não foi configurado: preencha web/js/config.js com os dados do Supabase.');
    }
    return;
  }
  if (!window.supabase || !window.supabase.createClient) {
    show('login'); err('Não foi possível carregar o login. Confira a internet e recarregue a página.'); return;
  }

  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  let started = false;
  const go = async () => {
    show('app');
    if (!started) { started = true; await window.TarjaApp.start(window.TarjaStore.supaStore(sb), 'cloud'); }
  };

  try {
    const { data } = await sb.auth.getSession();
    if (data && data.session) go(); else { show('login'); $('#lu').focus(); }
  } catch (e) { show('login'); err('Sem conexão com o servidor. Confira a internet.'); }

  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && started) location.reload(); });

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault(); err('');
    const u = $('#lu').value.trim(), pw = $('#lp').value;
    if (!u || !pw) return err('Preencha usuário e senha.');
    const email = u.includes('@') ? u : `${u.toLowerCase()}@${C.userDomain || 'tarja.app'}`;
    const btn = e.submitter || $('#loginForm button'); btn.disabled = true; btn.textContent = 'Entrando…';
    try {
      const { error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) err(/fetch|network/i.test(error.message) ? 'Sem conexão com o servidor. Confira a internet.' : 'Usuário ou senha incorretos.');
      else { $('#lp').value = ''; go(); }
    } catch (x) { err('Sem conexão com o servidor. Confira a internet.'); }
    finally { btn.disabled = false; btn.textContent = 'Entrar'; }
  });

  $('#logout').addEventListener('click', async () => {
    try { await window.TarjaApp.flush(); } catch (e) {}
    await sb.auth.signOut(); location.reload();
  });
})();
