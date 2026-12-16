// PROSmile: asas untuk page yang guna server PUSAT (Arahan Dr, Log patient, Employee).
const $ = id => document.getElementById(id);
const esc = s => PS.esc(s);
const page = html => { $('root').innerHTML = html; };
const sempit = () => window.innerWidth <= 820;
function toast(msg, err) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 3500);
}
/** Panggil server + tutup skrin sekejap supaya butang tak ditekan dua kali. */
async function api(fn, ...args) {
  $('busy').classList.add('on');
  try { return await psApi('pusat', fn, args); }
  catch (e) { toast(e.message, true); throw e; }
  finally { $('busy').classList.remove('on'); }
}
// Pautan route: #nama/id
const laluan = () => location.hash.slice(1).split('/').map(decodeURIComponent);
const ke = (...p) => { const h = '#' + p.map(encodeURIComponent).join('/'); if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };

// Masa: "2026-12-17 10:12" → "Hari ni 10:12 pagi" / "12 Dis"
const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'], HRI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const ymd = d => new Date(d.getTime() + 288e5).toISOString().slice(0, 10);   // waktu Malaysia
const jam12 = m => { const h = Number(m.slice(0, 2)); return ((h + 11) % 12 + 1) + ':' + m.slice(3, 5) + (h < 12 ? ' pagi' : h < 19 ? ' petang' : ' malam'); };
const tkh = s => Number(s.slice(8, 10)) + ' ' + BLN[Number(s.slice(5, 7)) - 1] + (s.slice(0, 4) === ymd(new Date()).slice(0, 4) ? '' : ' ' + s.slice(0, 4));
function bila(s) {
  if (!s) return '';
  const t = s.slice(0, 10), h = t === ymd(new Date()) ? 'Hari ni' : t === ymd(new Date(Date.now() - 864e5)) ? 'Semalam' : tkh(t);
  return h + (s.length > 10 ? ' ' + jam12(s.slice(11)) : '');
}
const apptTeks = s => { const p = s.slice(0, 10).split('-').map(Number); return HRI[new Date(p[0], p[1] - 1, p[2]).getDay()] + ' ' + tkh(s) + ', ' + jam12(s.slice(11)); };

/** Senarai log: siapa buat apa. Paling baru di atas. */
function logHtml(l) {
  return '<ol class="log">' + l.map(x => '<li class="k-' + esc(x.k) + '"><span class="av">' + esc((x.o || '?').replace(/^Dr /, '')[0]) + '</span><div><div><b>' + esc(x.o) + '</b> ' + esc(x.a) + '</div><small>' + esc(bila(x.w)) + '</small>' + (x.x ? '<p>' + esc(x.x) + '</p>' : '') + '</div></li>').join('') + '</ol>';
}

// ---------- Senarai patient untuk kotak carian (simpan 1 jam dalam tab ni) ----------
let PT = null;
async function ptMuat() {
  if (PT) return PT;
  try { const z = JSON.parse(sessionStorage.getItem('psPt') || 'null'); if (z && Date.now() - z.t < 36e5) return PT = z.l; } catch (e) {}
  PT = await psApi('pusat', 'listPesakit', []);
  try { sessionStorage.setItem('psPt', JSON.stringify({t: Date.now(), l: PT})); } catch (e) {}
  return PT;
}
function ptTambah(p) { PT = [p].concat((PT || []).filter(x => x[0] !== p[0])); try { sessionStorage.setItem('psPt', JSON.stringify({t: Date.now(), l: PT})); } catch (e) {} }
function ptCari(q, n) {   // semua perkataan mesti ada dalam nama / nombor member
  const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return [];
  const o = []; for (const p of PT || []) { const s = (p[1] + ' ' + p[2] + ' ' + p[0]).toLowerCase(); if (w.every(x => s.indexOf(x) >= 0)) { o.push(p); if (o.length >= n) break; } }
  return o;
}
const ptSub = p => [p[2], p[3] ? 'Datang ' + tkh(p[3]) : 'Patient baru', p[4]].filter(Boolean).join(' · ');
