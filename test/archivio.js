// ARCHIVIO LOCALE: tutto viene salvato prima sul telefono, poi github.js lo sincronizza.
// Ogni file ha un percorso, lo stesso che avrà su GitHub:
//   viaggi/<cartella>/viaggio.json   dati del viaggio
//   viaggi/<cartella>/foto-xxx.jpg   foto        viaggi/<cartella>/xxx.gpx   tracce
//   moto/<id>.json                   dati della moto
//   privato/...                      documenti: NON vengono mai caricati
var A = {
  f: {},        // percorso -> {j: dati json, base: versione su GitHub, dirty: da caricare, del: da eliminare, v: contatore}
  db: null,
  apri: function () {
    return new Promise(function (ok, ko) {
      var r = indexedDB.open('moto-diario-test', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('file'); r.result.createObjectStore('bin'); };
      r.onerror = function () { ko(r.error); };
      r.onsuccess = function () {
        A.db = r.result;
        var c = A.db.transaction('file').objectStore('file').openCursor();
        c.onerror = function () { ko(c.error); };
        c.onsuccess = function () { var x = c.result; if (x) { A.f[x.key] = x.value; x.continue(); } else ok(); };
      };
    });
  },
  tx: function (lavoro) {
    return new Promise(function (ok, ko) {
      var t = A.db.transaction(['file', 'bin'], 'readwrite');
      lavoro(t.objectStore('file'), t.objectStore('bin'));
      t.oncomplete = function () { ok(); };
      t.onerror = t.onabort = function () { ko(t.error || new Error('Spazio sul telefono esaurito')); };
    });
  },
  scrivi: function (p) { return A.tx(function (f) { if (A.f[p]) f.put(A.f[p], p); else f.delete(p); }); },
  salvaDati: function (p, j) {
    var r = A.f[p] || (A.f[p] = { base: null, v: 0 });
    r.j = j; r.dirty = true; r.v++;
    return A.scrivi(p);
  },
  salvaBin: function (p, base64) {
    var r = { base: null, v: 1, dirty: p.indexOf('privato/') !== 0 };
    return A.tx(function (f, b) { f.put(r, p); b.put(base64, p); }).then(function () { A.f[p] = r; });
  },
  metti: function (p, r, base64) { A.f[p] = r; return A.tx(function (f, b) { f.put(r, p); if (base64 != null) b.put(base64, p); }); },
  leggiBin: function (p) {
    return new Promise(function (ok, ko) { var q = A.db.transaction('bin').objectStore('bin').get(p); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ko(q.error); }; });
  },
  togli: function (p) { delete A.f[p]; return A.tx(function (f, b) { f.delete(p); b.delete(p); }); },
  elimina: function (p) {
    var r = A.f[p]; if (!r) return Promise.resolve();
    if (p.indexOf('privato/') === 0) return A.togli(p);
    r.del = true; r.dirty = true; r.v++;   // resta segnato finché l'eliminazione non arriva su GitHub
    return A.tx(function (f, b) { f.put(r, p); b.delete(p); });
  },
  elenco: function (prefisso, finale) {
    return Object.keys(A.f).filter(function (p) { return p.indexOf(prefisso) === 0 && !A.f[p].del && (!finale || finale.test(p)); }).sort();
  },
  daCaricare: function () { return Object.keys(A.f).filter(function (p) { return A.f[p].dirty && p.indexOf('privato/') !== 0; }); }
};
