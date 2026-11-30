/* Onde os modelos e as etiquetas salvas ficam guardados.
   - supaStore: nuvem (Supabase), usado no site publicado com login.
   - localStore: navegador, usado só para testar no próprio computador. */
(function () {
  const LS = 'tarja.cloud.v1';

  function localStore() {
    return {
      mode: 'local',
      async load() {
        try { const s = JSON.parse(localStorage.getItem(LS) || 'null'); if (s) return s; } catch (e) {}
        try { // versão antiga (arquivo único)
          const o = JSON.parse(localStorage.getItem('etq.v1') || 'null');
          if (o) return { tpls: (o.tpls || []).filter(t => !t.builtIn), saved: o.saved || [] };
        } catch (e) {}
        return { tpls: [], saved: [] };
      },
      async push(ch) { localStorage.setItem(LS, JSON.stringify(ch.all)); }
    };
  }

  function supaStore(sb) {
    const ok = r => { if (r.error) throw r.error; return r.data; };
    return {
      mode: 'cloud',
      async load() {
        const [t, l, e] = await Promise.all([
          sb.from('templates').select('id,data'),
          sb.from('labels').select('id,data').order('updated_at', { ascending: false }),
          sb.from('empresas').select('id,nome').limit(1)
        ]);
        const emp = (ok(e) || [])[0] || null;
        return { tpls: ok(t).map(r => r.data), saved: ok(l).map(r => r.data), empresa: emp };
      },
      async push(ch) {
        const now = new Date().toISOString();
        if (ch.upT.length) ok(await sb.from('templates').upsert(ch.upT.map(t => ({ id: t.id, name: t.name, data: t, updated_at: now })), { onConflict: 'empresa_id,id' }));
        if (ch.delT.length) ok(await sb.from('templates').delete().in('id', ch.delT));
        if (ch.upL.length) ok(await sb.from('labels').upsert(ch.upL.map(s => ({
          id: s.id, name: s.name, tpl_id: s.tplId, data: s,
          printed_at: s.printedAt ? new Date(s.printedAt).toISOString() : null, updated_at: now
        })), { onConflict: 'empresa_id,id' }));
        if (ch.delL.length) ok(await sb.from('labels').delete().in('id', ch.delL));
      }
    };
  }

  window.TarjaStore = { localStore, supaStore };
})();
