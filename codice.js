/* Codice da incollare in Google Apps Script: tiene i dati in un foglio Google dell'utente */
const CODICE=k=>`// Registro cantieri: salva i dati in un tuo foglio Google.
// Non condividere questo codice: la chiave qui sotto apre il tuo registro.
const CHIAVE = '${k}';
const PEZZO = 45000;

function doGet() {
  return ContentService.createTextOutput('Registro cantieri: il collegamento funziona.');
}

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, err: 'formato' }); }
  if (q.k !== CHIAVE) return out({ ok: false, err: 'chiave' });
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return out(sincronizza(q)); } finally { lock.releaseLock(); }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function foglio() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('foglio');
  if (id) return SpreadsheetApp.openById(id);
  const f = SpreadsheetApp.create('Registro cantieri');
  f.getSheets()[0].setName('Ore');
  f.insertSheet('dati (non toccare)');
  p.setProperty('foglio', f.getId());
  return f;
}

function sincronizza(q) {
  const f = foglio();
  const s = f.getSheetByName('dati (non toccare)');
  const tutto = {};
  let rev = 0;
  if (s.getLastRow() > 0) s.getDataRange().getValues().forEach(function (r) {
    if (!r[0]) return;
    tutto[r[0]] = { u: Number(r[1]), rev: Number(r[2]), j: r.slice(3).join('') };
    rev = Math.max(rev, Number(r[2]));
  });
  const nuovi = (q.ch || []).filter(function (c) { return !tutto[c.id] || c.u > tutto[c.id].u; });
  if (nuovi.length) {
    rev++;
    nuovi.forEach(function (c) { tutto[c.id] = { u: c.u, rev: rev, j: JSON.stringify(c.d) }; });
    const righe = Object.keys(tutto).map(function (id) {
      const x = tutto[id], r = [id, String(x.u), String(x.rev)];
      for (let i = 0; i < x.j.length; i += PEZZO) r.push(x.j.slice(i, i + PEZZO));
      return r;
    });
    const n = Math.max.apply(null, righe.map(function (r) { return r.length; }));
    righe.forEach(function (r) { while (r.length < n) r.push(''); });
    s.clearContents();
    s.getRange(1, 1, righe.length, n).setNumberFormat('@').setValues(righe);
    leggibile(f, tutto);
  }
  const da = q.since || 0;
  return { ok: true, rev: rev, ch: Object.keys(tutto).filter(function (id) { return tutto[id].rev > da; })
    .map(function (id) { return { id: id, u: tutto[id].u, d: JSON.parse(tutto[id].j) }; }) };
}

// Pagina "Ore": una copia da leggere. Le modifiche fatte qui non tornano nell'app.
function leggibile(f, tutto) {
  const nomi = {}, voci = [];
  Object.keys(tutto).forEach(function (id) {
    const d = JSON.parse(tutto[id].j);
    if (id.indexOf('s/') === 0) nomi[id.slice(2)] = d.name;
    if (id.indexOf('v/') === 0 && !d.del) voci.push(d);
  });
  voci.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  const t = function (x) { x = String(x || ''); return /^[=+\\-@']/.test(x) ? "'" + x : x; };
  const stati = { fatturata: 'Inviata', pagata: 'Pagata' };
  const righe = [['Data', 'Cantiere', 'Descrizione', 'Ore', 'Spesa in euro', 'Stato']].concat(voci.map(function (v) {
    return [v.date, t(nomi[v.siteId]), t(v.description), v.type === 'expense' ? '' : (v.seconds || 0) / 3600,
      v.type === 'expense' ? (v.amountCents || 0) / 100 : '', stati[v.stato] || 'Da inviare'];
  }));
  const s = f.getSheetByName('Ore');
  if (!s) return;
  s.clearContents();
  s.getRange(1, 1, righe.length, 6).setValues(righe);
}
`;
if(typeof module!=='undefined')module.exports={CODICE};
