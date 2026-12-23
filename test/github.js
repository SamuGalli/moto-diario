// SINCRONIZZAZIONE con un repository PRIVATO di GitHub, un solo commit per volta.
var G = {
  c: null, attivo: false, ultimo: null, errore: '',
  carica: function () { try { G.c = JSON.parse(localStorage.getItem('mdt-github')); } catch (e) { G.c = null; } },
  api: function (metodo, via, corpo) {
    return fetch('https://api.github.com/repos/' + encodeURIComponent(G.c.owner) + '/' + encodeURIComponent(G.c.repo) + via, {
      method: metodo, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + G.c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      body: corpo ? JSON.stringify(corpo) : undefined
    }).catch(function () { throw new Error('Nessuna connessione: riprovo più tardi.'); }).then(function (r) {
      if (r.ok) return r.json();
      var limite = r.headers.get('x-ratelimit-remaining') === '0' || r.status === 429;
      var t = { 401: 'Token non valido o scaduto.', 403: limite ? 'Troppe richieste a GitHub: riprova tra un po’.' : 'Il token non ha il permesso Contents: Read and write.', 404: 'Repository non trovato, oppure il token non può accedervi.', 409: 'Il repository dati è vuoto: aggiungi un README da GitHub.' }[r.status] || 'GitHub ha risposto con errore ' + r.status + '.';
      var e = new Error(t); e.status = r.status; throw e;
    });
  },
  // Controlla l'accesso e rifiuta i repository pubblici
  verifica: function () {
    return G.api('GET', '').then(function (r) {
      if (r.private !== true) throw new Error('Questo repository è pubblico: per foto e dati ne serve uno privato.');
      G.ramo = r.default_branch;
    });
  },
  collega: async function (c) {
    var prima = G.c; G.c = c;
    try { await G.verifica(); await G.api('GET', '/git/ref/heads/' + G.ramo); } catch (e) { G.c = prima; throw e; }
    var qui = c.owner + '/' + c.repo, ieri = localStorage.getItem('mdt-ultimo');
    if (ieri && ieri !== qui) for (var p of Object.keys(A.f)) {   // cambio archivio: ricarico tutto quello che ho qui
      var r = A.f[p]; if (p.indexOf('privato/') === 0) continue;
      if (r.del || (!r.j && !(await A.leggiBin(p)))) { await A.togli(p); continue; }
      r.base = null; r.dirty = true; r.v++; await A.scrivi(p);
    }
    localStorage.setItem('mdt-ultimo', qui); localStorage.setItem('mdt-github', JSON.stringify(c));
  },
  scollega: function () { localStorage.removeItem('mdt-github'); G.c = null; },
  buono: function (p) { return /^(viaggi\/[\w-]+\/(viaggio\.json|foto-[\w-]+\.jpg|[\w-]+\.gpx)|moto\/[\w-]+\.json)$/.test(p); },
  blob: function (sha) { return G.api('GET', '/git/blobs/' + sha).then(function (b) { return b.content.replace(/\s/g, ''); }); },
  sync: async function () {
    if (!G.c || G.attivo) return { cambi: 0, conflitti: [] };
    G.attivo = true; G.errore = '';
    try {
      await G.verifica();
      for (var i = 0; ; i++) try { var r = await G.giro(); G.ultimo = new Date(); return r; }
      catch (e) { if ((e.status !== 422 && e.status !== 409) || i >= 3) throw e; }   // l'altro ha salvato nello stesso momento: riparto
    } catch (e) { G.errore = e.message; throw e; } finally { G.attivo = false; }
  },
  giro: async function () {
    var testa = (await G.api('GET', '/git/ref/heads/' + G.ramo)).object.sha;
    var commit = await G.api('GET', '/git/commits/' + testa);
    var albero = await G.api('GET', '/git/trees/' + commit.tree.sha + '?recursive=1');
    if (albero.truncated) throw new Error('Il repository ha troppi file: serve suddividerlo.');
    var la = {}, cambi = 0, conflitti = [], p, r, x;
    albero.tree.forEach(function (n) { if (n.type === 'blob' && G.buono(n.path)) la[n.path] = n.sha; });
    // 1. ricevo
    for (p in la) {
      r = A.f[p];
      if (r && r.base === la[p]) continue;
      if (r && r.dirty) { if (!r.del) conflitti.push(p); r.base = la[p]; await A.scrivi(p); continue; }  // vince la mia, la sua resta nella cronologia
      if (/\.json$/.test(p)) {
        var testo = new TextDecoder().decode(Uint8Array.from(atob(await G.blob(la[p])), function (c) { return c.charCodeAt(0); }));
        try { x = JSON.parse(testo); } catch (e) { x = null; }
        if (!x || typeof x !== 'object' || Array.isArray(x)) continue;
        r = A.f[p]; if (r && r.dirty) continue;      // modificato mentre scaricavo: ci penso al prossimo giro
        await A.metti(p, { j: x, base: la[p], v: r ? r.v + 1 : 1 });
      } else { if (r) await A.togli(p); await A.metti(p, { base: la[p], v: 1 }); }   // foto e gpx: si scaricano quando servono
      cambi++;
    }
    for (p of Object.keys(A.f)) { r = A.f[p]; if (p.indexOf('privato/') !== 0 && r.base && !la[p] && !r.dirty) { await A.togli(p); cambi++; } }
    // 2. invio
    var invio = A.daCaricare(), nodi = [], fatti = [];
    for (p of invio) {
      r = A.f[p]; var v = r.v;
      if (r.del) { if (la[p]) nodi.push({ path: p, mode: '100644', type: 'blob', sha: null }); fatti.push([p, v, null]); continue; }
      var corpo = r.j ? { content: JSON.stringify(r.j, null, 2) + '\n', encoding: 'utf-8' } : { content: await A.leggiBin(p), encoding: 'base64' };
      if (corpo.content == null) continue;
      var sha = (await G.api('POST', '/git/blobs', corpo)).sha;
      if (la[p] !== sha) nodi.push({ path: p, mode: '100644', type: 'blob', sha: sha });
      fatti.push([p, v, sha]);
    }
    if (nodi.length) {
      var t = await G.api('POST', '/git/trees', { base_tree: commit.tree.sha, tree: nodi });
      var k = await G.api('POST', '/git/commits', { message: (G.c.nome || 'App') + ': ' + nodi.length + (nodi.length === 1 ? ' modifica' : ' modifiche'), tree: t.sha, parents: [testa] });
      await G.api('PATCH', '/git/refs/heads/' + G.ramo, { sha: k.sha, force: false });
    }
    for (x of fatti) {
      r = A.f[x[0]]; if (!r) continue;
      if (r.v !== x[1]) { r.base = x[2]; await A.scrivi(x[0]); }        // cambiato durante l'invio: resta da caricare
      else if (r.del) await A.togli(x[0]);
      else { r.base = x[2]; r.dirty = false; await A.scrivi(x[0]); }
    }
    return { cambi: cambi, conflitti: conflitti };
  },
  // Foto o GPX: dal telefono se c'è, altrimenti da GitHub
  prendi: async function (p) {
    var d = await A.leggiBin(p); if (d) return d;
    var r = A.f[p]; if (!r || !r.base || !G.c) return null;
    d = await G.blob(r.base);
    if (A.f[p] === r && !r.del) await A.tx(function (f, b) { b.put(d, p); });
    return d;
  }
};
