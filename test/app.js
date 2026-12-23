var CHECK = ['Casco e guanti', 'Giacca e protezioni', 'Documenti e assicurazione', 'Pressione gomme', 'Carburante', 'Catena e luci', 'Telefono carico'];
var MANUT = [['Olio e filtro olio', 6000, 12], ['Tagliando generale', 12000, 12], ['Catena: pulizia e lubrifica', 1000, 0], ['Liquido freni', 0, 24], ['Controllo gomme', 5000, 6]];
var VOCI = [['home', 'Home'], ['viaggi', 'Viaggi'], ['giri', 'Giri'], ['moto', 'Moto'], ['conto', 'GitHub']];
var pag = 'home', sel = null, timer;
function $(s) { return document.querySelector(s); }
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function oggi() { return iso(new Date()); }
function lista(x) { return Array.isArray(x) ? x : []; }
function num(x) { x = +x; return isFinite(x) && x > 0 ? x : 0; }
function data(d) { return /^\d{4}-\d\d-\d\d$/.test(d) ? d.split('-').reverse().join('/') : 'data da decidere'; }
function giorni(d) { return /^\d{4}-\d\d-\d\d$/.test(d) ? Math.round((new Date(d + 'T12:00') - new Date(oggi() + 'T12:00')) / 864e5) : null; }
function piuMesi(d, m) { var x = new Date(d + 'T12:00'), g = x.getDate(); x.setMonth(x.getMonth() + m); if (x.getDate() !== g) x.setDate(0); return iso(x); }
function msg(t) { $('#msg').textContent = t; clearTimeout(msg.t); if (t) msg.t = setTimeout(function () { $('#msg').textContent = ''; }, 9000); }
function J(p) { return A.f[p] && !A.f[p].del ? A.f[p].j : null; }
function viaggi() { return A.elenco('viaggi/', /viaggio\.json$/).map(function (p) { return { p: p, dir: p.slice(0, -12), j: J(p) }; }); }
function moto() { return A.elenco('moto/').map(function (p) { return { p: p, j: J(p) }; }); }
function giro(i) { return GIRI.filter(function (g) { return g.id === i; })[0]; }
function maps(g) { return 'https://www.google.com/maps/dir/?api=1&origin=Busto+Arsizio&destination=Busto+Arsizio&travelmode=driving&avoid=' + encodeURIComponent('highways,tolls,ferries') + '&waypoints=' + encodeURIComponent(g.tappe); }
// Km attuali = ultima lettura del contachilometri + viaggi segnati fatti dopo quella lettura
function km(m) { return viaggi().reduce(function (s, v) { return s + (v.j.stato === 'fatto' && lista(v.j.moto).indexOf(m.id) >= 0 && num(v.j.fattoIl) > num(m.kmIl) ? num(v.j.km) : 0); }, num(m.km)); }
function salva(p, j) {
  return A.salvaDati(p, j).then(stato, function (e) { msg('Non salvato: ' + e.message); throw e; }).then(presto);
}
function presto() { clearTimeout(timer); if (G.c) timer = setTimeout(function () { sincronizza(false); }, 4000); }
function stato() {
  var n = A.daCaricare().length;
  $('#stato').textContent = !G.c ? 'Solo su questo telefono' : G.attivo ? 'Sincronizzo…' : G.errore ? 'Errore: tocca per riprovare' : n ? n + ' da caricare' : 'Sincronizzato';
}
async function sincronizza(aVoce) {
  if (!G.c) { if (aVoce) vai('conto'); return; }
  if (G.attivo) return presto();
  try {
    var att = G.sync(); stato(); var r = await att;
    if (r.conflitti.length) msg('Avete modificato entrambi la stessa scheda: ho tenuto la tua versione. L’altra è nella cronologia su GitHub.');
    else if (aVoce) msg('Tutto sincronizzato.');
    if (r.cambi && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) disegna();
  } catch (e) { if (aVoce) msg(e.message); }
  stato(); if (A.daCaricare().length && !G.errore) presto();
}
function vai(p, s) { pag = p; sel = s || null; disegna(); scrollTo(0, 0); }
function disegna() {
  $('#nav').innerHTML = VOCI.map(function (v) { return '<button data-a="vai" data-x="' + v[0] + '"' + (v[0] === pag ? ' aria-current="page"' : '') + '>' + v[1] + '</button>'; }).join('');
  $('#v').innerHTML = { home: home, viaggi: pagViaggi, giri: pagGiri, moto: pagMoto, conto: conto }[pag]();
  stato(); miniature();
}
function scad(m) {   // avvisi di una moto: livello 2 scaduto, 1 presto, 0 ok
  var o = [];
  lista(m.manut).forEach(function (i, n) {
    if (!i.fattoKm && !i.fattoIl) { o.push({ n: n, m: i.n, l: -1, t: 'da impostare' }); return; }
    var k = num(i.km) && i.fattoKm ? num(i.fattoKm) + num(i.km) - km(m) : null, g = num(i.mesi) && giorni(i.fattoIl) != null ? giorni(piuMesi(i.fattoIl, num(i.mesi))) : null, t = [];
    if (k != null) t.push(k <= 0 ? 'superato di ' + -k + ' km' : 'tra ' + k + ' km');
    if (g != null) t.push(g < 0 ? 'scaduto da ' + -g + ' giorni' : !g ? 'oggi' : 'tra ' + g + ' giorni');
    o.push({ n: n, m: i.n, t: t.join(', ') || 'fatto', l: (k != null && k <= 0) || (g != null && g < 0) ? 2 : (k != null && k < 500) || (g != null && g < 30) ? 1 : 0 });
  });
  lista(m.scadenze).forEach(function (s) { var g = giorni(s.d); if (g != null) o.push({ m: s.n, t: g < 0 ? 'scaduta da ' + -g + ' giorni' : !g ? 'oggi' : 'tra ' + g + ' giorni', l: g < 0 ? 2 : g < 30 ? 1 : 0 }); });
  return o;
}
function liv(l, t) { return '<span class="' + ({ 2: 't-ko', 1: 't-wa', 0: 't-ok' }[l] || 'mut') + '">' + esc(t) + '</span>'; }
function home() {
  var h = '', av = [];
  moto().forEach(function (m) { scad(m.j).forEach(function (s) { if (s.l > 0) av.push([s.l, m.j.nome + ': ' + s.m, s.t]); }); });
  var pr = viaggi().filter(function (v) { return v.j.stato !== 'fatto'; }).sort(function (a, b) { return (a.j.data || '9') < (b.j.data || '9') ? -1 : 1; })[0];
  if (!G.c) h += '<div class="card"><h2>Collega GitHub</h2><p>Per ora i dati restano solo su questo telefono. Collega il repository privato per condividerli.</p><button data-a="vai" data-x="conto">Collega</button></div>';
  h += '<div class="card"><h2>Prossimo viaggio</h2>' + (pr ? '<p><b>' + esc(pr.j.titolo) + '</b><br><span class="mut">' + data(pr.j.data) + '</span></p><button data-a="apri" data-x="' + esc(pr.p) + '">Apri e prepara</button>' : '<p class="mut">Niente in programma.</p><button data-a="vai" data-x="giri">Scegli un giro</button>') + '</div>';
  h += '<div class="card"><h2>Da tenere d’occhio</h2>' + (av.length ? av.sort(function (a, b) { return b[0] - a[0]; }).map(function (a) { return '<div class="voce">' + esc(a[1]) + '<br>' + liv(a[0], a[2]) + '</div>'; }).join('') : '<p class="mut">Nessuna scadenza vicina tra quelle impostate.</p>') + '<div class="wrap"><button class="g" data-a="ics">Scarica scadenze per il calendario</button></div></div>';
  return h;
}
function pagViaggi() {
  if (sel && J(sel)) return unViaggio();
  var tutti = viaggi().sort(function (a, b) { return (a.j.data || '') < (b.j.data || '') ? 1 : -1; });
  function blocco(t, l, vuoto) {
    return '<div class="card"><h2>' + t + '</h2>' + (l.map(function (v) {
      var n = A.elenco(v.dir, /\.jpg$/).length;
      return '<div class="voce row"><div class="f"><b>' + esc(v.j.titolo) + '</b><br><span class="mut">' + data(v.j.data) + (num(v.j.km) ? ', ' + num(v.j.km) + ' km' : '') + (n ? ', ' + n + ' foto' : '') + '</span></div><button class="g" data-a="apri" data-x="' + esc(v.p) + '">Apri</button></div>';
    }).join('') || '<p class="mut">' + vuoto + '</p>') + '</div>';
  }
  return '<div class="card"><h2>Nuovo viaggio</h2><label>Titolo<input id="nt" placeholder="Es. Lago Maggiore"></label><label>Data<input id="nd" type="date"></label><div class="wrap"><button data-a="nuovo">Crea viaggio</button></div></div>' +
    blocco('In programma', tutti.filter(function (v) { return v.j.stato !== 'fatto'; }).reverse(), 'Nessun viaggio in programma.') + blocco('Fatti', tutti.filter(function (v) { return v.j.stato === 'fatto'; }), 'Nessun viaggio fatto.');
}
function unViaggio() {
  var v = J(sel), dir = sel.slice(0, -12), g = giro(v.giro), fatto = v.stato === 'fatto', c = lista(v.check);
  var h = '<p><button class="g" data-a="vai" data-x="viaggi">Tutti i viaggi</button></p><div class="card"><h2>' + esc(v.titolo) + '</h2><p class="mut">' + (fatto ? 'Fatto' : 'In programma') + '</p>';
  if (g) h += '<div class="wrap"><a class="btn" href="' + esc(maps(g)) + '" target="_blank" rel="noopener">Apri percorso su Maps</a><a class="btn g" href="gpx/' + g.gpx + '" download>GPX</a></div>';
  h += '<label>Titolo<input data-c="titolo" value="' + esc(v.titolo) + '"></label><div class="row"><label class="f">Data<input type="date" data-c="data" value="' + esc(v.data) + '"></label><label class="f">Km percorsi<input type="number" inputmode="numeric" min="0" data-c="km" value="' + (num(v.km) || '') + '"></label></div>';
  h += '<label>Note, soste, com’era la strada<textarea rows="3" data-c="note">' + esc(v.note) + '</textarea></label><h3>Moto</h3>' + (moto().map(function (m) { return '<label class="spunta"><input type="checkbox" data-a="vmoto" data-x="' + esc(m.j.id) + '"' + (lista(v.moto).indexOf(m.j.id) >= 0 ? ' checked' : '') + '>' + esc(m.j.nome) + '</label>'; }).join('') || '<p class="mut">Aggiungi prima le moto nella scheda Moto.</p>');
  h += '<div class="wrap"><button data-a="fatto">' + (fatto ? 'Rimetti in programma' : 'Segna come fatto') + '</button></div></div>';
  h += '<div class="card"><h2>Foto</h2><input type="file" accept="image/*" multiple data-a="foto" aria-label="Aggiungi foto"><div class="foto">' + A.elenco(dir, /\.jpg$/).map(mini).join('') + '</div></div>';
  h += '<div class="card"><h2>Tracce GPX</h2><input type="file" accept=".gpx,application/gpx+xml" data-a="gpx" aria-label="Aggiungi GPX">' + A.elenco(dir, /\.gpx$/).map(function (p) { return '<div class="voce row"><span class="f">' + esc(p.split('/').pop()) + '</span><button class="g" data-a="scarica" data-x="' + esc(p) + '">Scarica</button><button class="ko" data-a="via" data-x="' + esc(p) + '">Elimina</button></div>'; }).join('') + '</div>';
  h += '<div class="card"><h2>Checklist di partenza</h2>' + c.map(function (x, i) { return '<label class="spunta"><input type="checkbox" data-a="ck" data-x="' + i + '"' + (x.ok ? ' checked' : '') + '>' + esc(x.n) + '</label>'; }).join('') + '<div class="row"><input class="f" id="ckn" placeholder="Altra cosa da ricordare" aria-label="Nuova voce checklist"><button data-a="ckpiu">Aggiungi</button></div></div>';
  return h + '<p><button class="ko" data-a="viaggiovia">Elimina viaggio</button></p>';
}
function mini(p) { return '<figure><img data-p="' + esc(p) + '" data-a="ingrandisci" alt="Foto"><button data-a="via" data-x="' + esc(p) + '" aria-label="Elimina foto">×</button></figure>'; }
function miniature() {
  document.querySelectorAll('img[data-p]').forEach(function (i) { G.prendi(i.dataset.p).then(function (d) { if (d) i.src = 'data:image/jpeg;base64,' + d; else i.alt = 'Foto non disponibile'; }).catch(function () { i.alt = 'Foto non disponibile senza rete'; }); });
}
function pagGiri() {
  return '<p class="mut">Partenza e arrivo a Busto Arsizio, senza autostrade. Controlla meteo e strade chiuse prima di partire.</p>' + GIRI.map(function (g) {
    var n = viaggi().filter(function (v) { return v.j.giro === g.id && v.j.stato === 'fatto'; }).length;
    return '<div class="card"><h2>' + esc(g.nome) + '</h2><p class="mut">' + esc(g.info) + '</p><p>' + esc(g.testo) + '</p>' + (n ? '<p class="t-ok">Fatto ' + (n === 1 ? 'una volta' : n + ' volte') + '</p>' : '') + '<div class="wrap"><button data-a="pianifica" data-x="' + g.id + '">Pianifica</button><a class="btn g" href="' + esc(maps(g)) + '" target="_blank" rel="noopener">Maps</a><a class="btn g" href="gpx/' + g.gpx + '" download>GPX</a></div></div>';
  }).join('');
}
function pagMoto() {
  if (sel && J(sel)) return unaMoto();
  var l = moto();
  return '<div class="card"><h2>Le moto</h2>' + (l.map(function (m) { return '<div class="voce row"><div class="f"><b>' + esc(m.j.nome) + '</b><br><span class="mut">' + km(m.j) + ' km</span></div><button class="g" data-a="aprimoto" data-x="' + esc(m.p) + '">Apri</button></div>'; }).join('') || '<p class="mut">Nessuna moto. Aggiungine una qui sotto. Se il tuo amico le ha già inserite, prima sincronizza.</p>') +
    '<div class="row"><input class="f" id="mn" list="modelli" placeholder="Nome della moto" aria-label="Nome della moto"><button data-a="motopiu">Aggiungi</button></div><datalist id="modelli"><option value="Suzuki SV7GX"><option value="Kawasaki Versys 650"></datalist></div>';
}
function unaMoto() {
  var m = J(sel), s = scad(m);
  var h = '<p><button class="g" data-a="vai" data-x="moto">Tutte le moto</button></p><div class="card"><h2>' + esc(m.nome) + '</h2><label>Nome<input data-c="nome" value="' + esc(m.nome) + '"></label><label>Contachilometri (km)<input type="number" inputmode="numeric" min="0" data-c="kmletti" value="' + km(m) + '"></label><p class="mut">Si aggiorna da solo con i km dei viaggi fatti. Correggilo quando rileggi il cruscotto.</p></div>';
  h += '<div class="card"><h2>Scadenze</h2>' + lista(m.scadenze).map(function (x, i) { return '<label>' + esc(x.n) + '<input type="date" data-c="scad" data-i="' + i + '" value="' + esc(x.d) + '"></label>'; }).join('') + '</div>';
  h += '<div class="card"><h2>Manutenzione ordinaria</h2><p class="mut">Intervalli di esempio: verificali sul libretto di uso e manutenzione.</p>' + lista(m.manut).map(function (x, i) {
    var q = s.filter(function (y) { return y.n === i; })[0];
    return '<div class="voce"><b>' + esc(x.n) + '</b><br>' + liv(q.l, q.t) + '<div class="row"><label class="f">Ogni km<input type="number" min="0" data-c="man" data-k="km" data-i="' + i + '" value="' + (num(x.km) || '') + '"></label><label class="f">Ogni mesi<input type="number" min="0" data-c="man" data-k="mesi" data-i="' + i + '" value="' + (num(x.mesi) || '') + '"></label></div><div class="row"><label class="f">Fatto a km<input type="number" min="0" data-c="man" data-k="fattoKm" data-i="' + i + '" value="' + (num(x.fattoKm) || '') + '"></label><label class="f">Fatto il<input type="date" data-c="man" data-k="fattoIl" data-i="' + i + '" value="' + esc(x.fattoIl) + '"></label></div><div class="wrap"><button class="g" data-a="manora" data-x="' + i + '">Fatto oggi</button><button class="ko" data-a="manvia" data-x="' + i + '">Elimina</button></div></div>';
  }).join('') + '<div class="row"><input class="f" id="man" placeholder="Nuova voce" aria-label="Nuova voce di manutenzione"><button data-a="manpiu">Aggiungi</button></div></div>';
  h += '<div class="card"><h2>Interventi straordinari</h2>' + lista(m.interventi).map(function (x, i) { return '<div class="voce row"><div class="f"><b>' + esc(x.n) + '</b><br><span class="mut">' + data(x.d) + ', ' + num(x.km) + ' km' + (num(x.costo) ? ', ' + num(x.costo) + ' €' : '') + '</span></div><button class="ko" data-a="intvia" data-x="' + i + '">Elimina</button></div>'; }).join('') + '<label>Cosa è stato fatto<input id="in"></label><div class="row"><label class="f">Data<input id="id" type="date" value="' + oggi() + '"></label><label class="f">Costo €<input id="ic" type="number" inputmode="decimal" min="0" step="0.01"></label></div><div class="wrap"><button data-a="intpiu">Aggiungi intervento</button></div></div>';
  h += '<div class="card"><h2>Documenti</h2><p class="mut">Restano solo su questo telefono: non vengono caricati su GitHub.</p><input type="file" accept="image/*" multiple data-a="doc" aria-label="Aggiungi foto dei documenti"><div class="foto">' + A.elenco('privato/' + m.id + '/').map(mini).join('') + '</div></div>';
  return h + '<p><button class="ko" data-a="motovia">Elimina moto</button></p>';
}
function conto() {
  if (G.c) return '<div class="card"><h2>GitHub collegato</h2><p>Repository: <b>' + esc(G.c.owner + '/' + G.c.repo) + '</b></p><p class="mut">' + (G.ultimo ? 'Ultima sincronizzazione alle ' + G.ultimo.toLocaleTimeString('it-IT') : 'Non ancora sincronizzato in questa sessione') + (G.errore ? '. ' + esc(G.errore) : '') + '</p><div class="wrap"><button data-a="sync">Sincronizza ora</button><a class="btn g" target="_blank" rel="noopener" href="https://github.com/' + encodeURIComponent(G.c.owner) + '/' + encodeURIComponent(G.c.repo) + '">Vedi i file su GitHub</a><button class="ko" data-a="scollega">Scollega</button></div></div>';
  var u = /^([\w-]+)\.github\.io$/.exec(location.hostname);
  return '<div class="card"><h2>Collega GitHub</h2><p class="mut">Serve un repository <b>privato</b> con un README e un token limitato a quel repository, con permesso Contents: Read and write.</p><label>Il tuo nome<input id="gn" autocomplete="given-name"></label><label>Proprietario (utente o organizzazione)<input id="go" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + (u ? esc(u[1]) : '') + '"></label><label>Repository dei dati<input id="gr" autocapitalize="none" autocorrect="off" spellcheck="false" value="moto-diario-test-dati"></label><label>Token<input id="gt" type="password" autocomplete="off"></label><p class="mut">Il token resta su questo telefono e viene inviato solo a GitHub.</p><div class="wrap"><button data-a="collega">Collega</button></div></div>';
}
function cartella(t, d) { var s = String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); return 'viaggi/' + (d ? d + '_' : '') + (s || 'viaggio') + '_' + id() + '/'; }
function creaViaggio(t, d, g) {
  var p = cartella(t, d) + 'viaggio.json';
  return salva(p, { titolo: t, stato: 'programma', data: d || '', moto: [], km: 0, note: '', giro: g || '', check: CHECK.map(function (n) { return { n: n, ok: false }; }) }).then(function () { vai('viaggi', p); });
}
function rimpicciolisci(f, max) {
  return new Promise(function (ok, ko) {
    var u = URL.createObjectURL(f), i = new Image();
    i.onload = function () { var s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82).split(',')[1]); };
    i.onerror = function () { URL.revokeObjectURL(u); ko(new Error('Immagine non leggibile: ' + f.name)); }; i.src = u;
  });
}
async function foto(files, dir, max) {
  msg('Salvo le foto…'); var n = 0, err = '';
  for (var f of files) try { await A.salvaBin(dir + 'foto-' + id() + '.jpg', await rimpicciolisci(f, max)); n++; } catch (e) { err = ' ' + e.message; }
  disegna(); msg((n === 1 ? '1 foto salvata.' : n + ' foto salvate.') + err); presto();
}
function b64(t) { var b = new TextEncoder().encode(t), s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
function scarica(nome, pezzi, tipo) { var u = URL.createObjectURL(new Blob(pezzi, { type: tipo })), a = document.createElement('a'); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); }
function ics() {
  var r = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Moto Diario TEST//IT'], n = 0;
  function ev(d, t, g) { if (giorni(d) == null) return; n++; t = String(t).replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, ' '); r.push('BEGIN:VEVENT', 'UID:' + d + '-' + n + '@moto-diario-test', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + d.replace(/-/g, ''), 'SUMMARY:' + t, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, 'TRIGGER:-P' + g + 'D', 'END:VALARM', 'END:VEVENT'); }
  moto().forEach(function (m) { lista(m.j.scadenze).forEach(function (s) { ev(s.d, m.j.nome + ': ' + s.n, 14); }); lista(m.j.manut).forEach(function (i) { if (num(i.mesi) && giorni(i.fattoIl) != null) ev(piuMesi(i.fattoIl, num(i.mesi)), m.j.nome + ': ' + i.n, 14); }); });
  viaggi().forEach(function (v) { if (v.j.stato !== 'fatto') ev(v.j.data, 'Moto: ' + v.j.titolo, 1); });
  if (!n) return msg('Imposta prima una scadenza o la data di un viaggio.');
  scarica('moto-diario.ics', [r.concat('END:VCALENDAR', '').join('\r\n')], 'text/calendar');
}
// Azioni dei pulsanti (data-a nel codice HTML)
var AZ = {
  vai: function (x) { vai(x); }, apri: function (x) { vai('viaggi', x); }, aprimoto: function (x) { vai('moto', x); }, ics: ics,
  sync: function () { return sincronizza(true); },
  nuovo: function () { var t = $('#nt').value.trim(); if (!t) return msg('Scrivi il titolo del viaggio.'); return creaViaggio(t, $('#nd').value); },
  pianifica: function (x) { return creaViaggio(giro(x).nome, '', x); },
  fatto: function () { var v = J(sel), f = v.stato === 'fatto'; v.stato = f ? 'programma' : 'fatto'; v.fattoIl = f ? 0 : Date.now(); if (!f && !v.data) v.data = oggi(); return salva(sel, v).then(disegna); },
  ckpiu: function () { var t = $('#ckn').value.trim(), v = J(sel); if (!t) return; v.check = lista(v.check).concat({ n: t, ok: false }); return salva(sel, v).then(disegna); },
  via: function (x) { if (confirm('Eliminare questo file?')) return A.elimina(x).then(disegna).then(presto); },
  viaggiovia: async function () { if (!confirm('Eliminare il viaggio con foto e tracce, anche per l’altro?')) return; for (var p of A.elenco(sel.slice(0, -12))) await A.elimina(p); vai('viaggi'); presto(); },
  scarica: async function (x) { var d = await G.prendi(x); if (!d) return msg('File non disponibile: controlla la connessione.'); scarica(x.split('/').pop(), [Uint8Array.from(atob(d), function (c) { return c.charCodeAt(0); })], 'application/gpx+xml'); },
  motopiu: function () { var n = $('#mn').value.trim(); if (!n) return msg('Scrivi il nome della moto.'); var i = id(), p = 'moto/' + i + '.json'; return salva(p, { id: i, nome: n, km: 0, kmIl: 0, scadenze: ['Assicurazione', 'Bollo', 'Revisione'].map(function (s) { return { n: s, d: '' }; }), manut: MANUT.map(function (m) { return { n: m[0], km: m[1], mesi: m[2], fattoKm: 0, fattoIl: '' }; }), interventi: [] }).then(function () { vai('moto', p); }); },
  motovia: async function () { if (!confirm('Eliminare la moto e i suoi dati, anche per l’altro?')) return; for (var p of A.elenco('privato/' + J(sel).id + '/')) await A.elimina(p); await A.elimina(sel); vai('moto'); presto(); },
  manora: function (i) { var m = J(sel); m.manut[i].fattoKm = km(m); m.manut[i].fattoIl = oggi(); return salva(sel, m).then(disegna); },
  manvia: function (i) { var m = J(sel); if (!confirm('Eliminare "' + m.manut[i].n + '"?')) return; m.manut.splice(i, 1); return salva(sel, m).then(disegna); },
  manpiu: function () { var t = $('#man').value.trim(), m = J(sel); if (!t) return; m.manut = lista(m.manut).concat({ n: t, km: 0, mesi: 0, fattoKm: 0, fattoIl: '' }); return salva(sel, m).then(disegna); },
  intpiu: function () { var t = $('#in').value.trim(), m = J(sel); if (!t) return msg('Scrivi cosa è stato fatto.'); m.interventi = lista(m.interventi).concat({ n: t, d: $('#id').value, km: km(m), costo: num($('#ic').value) }); return salva(sel, m).then(disegna); },
  intvia: function (i) { var m = J(sel); if (!confirm('Eliminare questo intervento?')) return; m.interventi.splice(i, 1); return salva(sel, m).then(disegna); },
  collega: async function (x, b) {
    var c = { nome: $('#gn').value.trim(), owner: $('#go').value.trim(), repo: $('#gr').value.trim(), token: $('#gt').value.trim() };
    if (!c.owner || !c.repo || !c.token) return msg('Compila proprietario, repository e token.');
    b.disabled = true; msg('Controllo l’accesso…');
    try { await G.collega(c); G.errore = ''; await sincronizza(true); disegna(); } catch (e) { msg(e.message); b.disabled = false; }
  },
  scollega: function () { if (!confirm('Scollegare GitHub? I dati restano su questo telefono e nel repository.')) return; G.scollega(); disegna(); },
  ingrandisci: function (x, i) { if (i.src) { $('#foto img').src = i.src; $('#foto').hidden = false; } }
};
var CAMBI = {   // campi che si salvano da soli
  titolo: function (v, e) { v.titolo = e.value.trim() || 'Viaggio'; }, data: function (v, e) { v.data = e.value; }, note: function (v, e) { v.note = e.value; }, km: function (v, e) { v.km = num(e.value); },
  nome: function (m, e) { m.nome = e.value.trim() || 'Moto'; }, kmletti: function (m, e) { m.km = num(e.value); m.kmIl = Date.now(); },
  scad: function (m, e) { m.scadenze[e.dataset.i].d = e.value; }, man: function (m, e) { var k = e.dataset.k; m.manut[e.dataset.i][k] = k === 'fattoIl' ? e.value : num(e.value); }
};
function esegui(p) { Promise.resolve(p).catch(function (e) { console.error(e); msg('Qualcosa non ha funzionato: ' + e.message); }); }
document.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-a],img[data-a]'); if (b) esegui((async function () { return AZ[b.dataset.a](b.dataset.x, b); })());
  if (e.target.closest('#foto')) $('#foto').hidden = true;
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#foto').hidden = true; });
document.addEventListener('change', function (e) {
  var t = e.target, a = t.dataset.a, c = t.dataset.c, d = sel && J(sel);
  if (c && d) { CAMBI[c](d, t); return esegui(salva(sel, d)); }
  if (a === 'ck') { d.check[t.dataset.x].ok = t.checked; return esegui(salva(sel, d)); }
  if (a === 'vmoto') { d.moto = lista(d.moto).filter(function (x) { return x !== t.dataset.x; }); if (t.checked) d.moto.push(t.dataset.x); return esegui(salva(sel, d)); }
  if (a === 'foto' && t.files.length) return esegui(foto(Array.from(t.files), sel.slice(0, -12), 1600));
  if (a === 'doc' && t.files.length) return esegui(foto(Array.from(t.files), 'privato/' + d.id + '/', 2200));
  if (a === 'gpx' && t.files[0]) {
    var f = t.files[0], dir = sel.slice(0, -12);
    esegui(f.text().then(function (x) {
      if (!/<gpx[\s>]/i.test(x)) throw new Error('questo non sembra un file GPX.');
      var n = f.name.replace(/\.gpx$/i, '').normalize('NFD').replace(/[^\w-]+/g, '-').slice(0, 50) || 'traccia';
      if (A.f[dir + n + '.gpx']) n += '-' + id();
      return A.salvaBin(dir + n + '.gpx', b64(x));
    }).then(function () { disegna(); msg('GPX salvato.'); presto(); }));
  }
});
document.addEventListener('visibilitychange', function () { if (!document.hidden) sincronizza(false); });
addEventListener('online', function () { sincronizza(false); });
G.carica();
A.apri().then(function () { disegna(); sincronizza(false); if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); }).catch(function (e) { $('#v').textContent = 'Archivio del telefono non disponibile (' + e.message + '). Se usi la navigazione privata, disattivala.'; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
