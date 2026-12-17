// Arahan Dr → CS: senarai. #masuk = CS / Manager / Owner · #saya = Dr · #baru · #log
const AR = {me: null, list: null, tapis: 'Semua', id: '', d: null};
const ST = {Baru: ['Belum diambil', 'r'], Diambil: ['Tengah buat', 'y'], Appt: ['Appointment set', 'g'], Cancel: ['Cancel, perlu set semula', 'p'], Siap: ['Siap', 'x']};
const chipS = s => '<span class="cs ' + ST[s][1] + '">' + ST[s][0] + '</span>';
const drWin = () => PS.win() === 'dr';
function arNav() {
  const p = laluan()[0];
  if (p === 'log') return [drWin() ? 'arahan' : 'cs', 'Log patient'];
  return drWin() ? ['arahan', p === 'baru' ? 'Arahan baru' : 'Arahan saya'] : ['cs', 'Arahan Dr'];
}
LAJU.segar = (m, a, d) => { if (a === 'listArahan' && ['log', 'baru'].indexOf(laluan()[0]) < 0) { AR.me = d.me; AR.list = d.list; arPilih(laluan()[1] || ''); } };
async function arMula() { window.addEventListener('hashchange', arLaluan); arLaluan(); }
function arLaluan() {
  const p = laluan();
  if (p[0] === 'log') return lgBuka(p[1] || '');
  if (p[0] === 'baru' && drWin()) return brBuka(p[1] || '');
  arBuka(p[1] || '');
}
async function arMuat(senyap) {
  const r = senyap ? await psApi('pusat', 'listArahan', [drWin()]) : await api('listArahan', drWin());
  AR.me = r.me; AR.list = r.list; return r;
}
async function arBuka(id) {
  if (!AR.list) { page('<div class="view"><div class="empty">Memuatkan…</div></div>'); try { await arMuat(); } catch (e) { return page('<div class="view"><div class="empty">' + esc(e.message) + '</div></div>'); } }
  if (id && !AR.list.some(a => a.id === id)) { try { await arMuat(); } catch (e) {} }
  arPilih(id); window.scrollTo(0, 0);
}
function arTapis() {
  const n = AR.me.nama, f = AR.tapis;
  return AR.list.filter(a => f === 'Semua' || (f === 'Baru' ? a.status === 'Baru' : drWin() ? !!a.oleh : a.oleh === n));
}
/** Laptop: senarai + butiran sebelah. Phone: satu skrin satu masa. */
function arPilih(id) {
  const l = arTapis();
  if (!id && !sempit() && l.length) id = l[0].id;
  if (id !== AR.id) AR.d = null;
  AR.id = AR.list.some(a => a.id === id) ? id : '';
  arLukis(); if (AR.id) btMuat();
}
function arLukis() {
  const dr = drWin(), l = arTapis(), b = f => AR.list.filter(f).length, n = AR.me.nama;
  const F = dr ? [['Semua', 'Semua', AR.list.length], ['Baru', 'Belum diambil', b(a => a.status === 'Baru')], ['Saya', 'Dah diambil', b(a => a.oleh)]]
    : [['Semua', 'Semua', AR.list.length], ['Baru', 'Baru', b(a => a.status === 'Baru')], ['Saya', 'Saya pegang', b(a => a.oleh === n && a.status !== 'Siap')]];
  const kad = a => '<a class="kad' + (a.id === AR.id ? ' on' : '') + (a.status === 'Baru' ? ' baru' : '') + '" href="#' + (dr ? 'saya' : 'masuk') + '/' + esc(a.id) + '"><span class="cps">' + chipS(a.status) + (a.urgent && a.status !== 'Siap' ? '<span class="cs u">Urgent</span>' : '') +
    ((dr ? a.drBaru : a.oleh === n && a.csBaru) ? '<span class="cs r">' + (dr ? a.drBaru : a.csBaru) + ' baru</span>' : '') + '</span><b>' + esc(a.nama) + '</b><span>' + esc(a.teks) + '</span><small>' + esc((dr ? a.jenis : a.dr) + ' · ' + bila(a.dibuat)) + '</small>' + (a.oleh ? '<em>Dipegang: ' + esc(a.oleh) + '</em>' : '') + '</a>';
  const senarai = '<div class="kiri"><div><h1 class="h1">' + (dr ? 'Arahan saya' : 'Arahan Dr') + '</h1><div class="sb">' + (dr ? 'Nampak siapa ambil dan apa yang dah dibuat.' : 'Ambil task dulu, baru buat. Nama direkod sendiri.') + '</div></div>' +
    (dr ? '<a class="btn gold ct" href="#baru">+ Arahan baru ke CS</a>' : '') +
    '<div class="pills">' + F.map(x => '<button class="pill dk' + (AR.tapis === x[0] ? ' on' : '') + '" data-f="' + x[0] + '">' + x[1] + ' · ' + x[2] + '</button>').join('') + '</div>' +
    (l.length ? l.map(kad).join('') : '<div class="empty">Tiada arahan dalam senarai ni.</div>') + '</div>';
  page('<div class="view dua">' + (sempit() && AR.id ? '' : senarai) + (AR.id ? '<div class="kanan">' + (sempit() ? '<a class="blk" href="#' + (dr ? 'saya' : 'masuk') + '">‹ Semua arahan</a>' : '') + '<section class="card bt" id="bt">' + btHtml() + '</section></div>' : '') + '</div>');
  document.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { AR.tapis = x.dataset.f; arPilih(''); });
  btPasang();
}
// Server kata ada benda baru (semakan setiap 30 saat) → segarkan senarai kalau tak tengah menaip.
PS.onNoti = async () => {
  const p = laluan()[0]; if (p === 'log' || p === 'baru' || !AR.list) return;
  const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return;
  try { await arMuat(true); arLukis(); if (AR.id) btMuat(); } catch (e) {}
};
let arLebar = sempit(); window.addEventListener('resize', () => { if (sempit() !== arLebar) { arLebar = sempit(); if (AR.list && ['log', 'baru'].indexOf(laluan()[0]) < 0) arPilih(laluan()[1] || ''); } });
