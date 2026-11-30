/* Login único da empresa (Supabase Auth) e início do app. */
(async function () {
  const C = window.TARJA_CONFIG || {};
  const $ = s => document.querySelector(s);
  const show = v => { $('#login').hidden = v !== 'login'; $('#appRoot').hidden = v !== 'app'; if (v === 'login') window.TarjaApp.demo(); };
  $('#lpShow').addEventListener('click', () => { const i = $('#lp'), s = i.type === 'password'; i.type = s ? 'text' : 'password'; $('#lpShow').textContent = s ? 'Ocultar' : 'Mostrar'; $('#lpShow').setAttribute('aria-label', s ? 'Ocultar senha' : 'Mostrar senha'); });
  const err = m => { $('#lerr').textContent = m || ''; };
  const isLocalHost = ['localhost', '127.0.0.1', ''].includes(location.hostname);

  if (!C.supabaseUrl || !C.supabaseAnonKey) {
    if (isLocalHost) { // teste no próprio computador, sem login
      show('app'); $('#logout').hidden = true; $('#pwBtn').hidden = true;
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
      if (error) err(/fetch|network/i.test(error.message) ? 'Sem conexão com o servidor. Confira a internet.' : /logins are disabled|provider_disabled/i.test(error.message + ' ' + (error.code || '')) ? 'O login por e-mail está desligado no Supabase (Authentication → Sign In / Providers → Email).' : 'Usuário ou senha incorretos.');
      else { $('#lp').value = ''; go(); }
    } catch (x) { err('Sem conexão com o servidor. Confira a internet.'); }
    finally { btn.disabled = false; btn.textContent = 'Entrar'; }
  });

  const dlg = $('#pwDlg');
  $('#pwBtn').addEventListener('click', () => { $('#pw1').value = ''; $('#pw2').value = ''; $('#pwErr').textContent = ''; dlg.showModal(); $('#pw1').focus(); });
  $('#pwCancel').addEventListener('click', () => dlg.close());
  $('#pwForm').addEventListener('submit', async e => {
    e.preventDefault();
    const a = $('#pw1').value, b = $('#pw2').value, perr = $('#pwErr');
    if (a.length < 8) return perr.textContent = 'Use pelo menos 8 caracteres.';
    if (a !== b) return perr.textContent = 'As duas senhas não são iguais.';
    const btn = $('#pwSave'); btn.disabled = true;
    try {
      const { error } = await sb.auth.updateUser({ password: a });
      if (error) perr.textContent = /weak|pwned|leak/i.test(error.message) ? 'Essa senha é fraca ou já vazou na internet. Escolha outra.' : 'Não consegui trocar: ' + error.message;
      else { dlg.close(); const t = $('#toast'); t.textContent = 'Senha trocada'; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2500); }
    } catch (x) { perr.textContent = 'Sem conexão com o servidor.'; }
    finally { btn.disabled = false; }
  });

  $('#logout').addEventListener('click', async () => {
    try { await window.TarjaApp.flush(); } catch (e) {}
    await sb.auth.signOut(); location.reload();
  });
})();
