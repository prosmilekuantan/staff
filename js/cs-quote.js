// CS › Quotation: sebut harga dari Dr → CS hantar WhatsApp → follow up hari 7, 14, 21 → rekod jawapan pesakit.
// Data dan status datang dari Sheet Quotation Builder (Jambatan.gs). Status lead dalam CS tak disentuh.
const QT = {d: null, tab: '', ralat: ''};
const qtAda = () => !!(Sess.get() && Sess.get().sids.quotation), qtTunggu = q => q.status === 'Menunggu jawapan';
const qtKum = () => {
  const l = QT.d ? QT.d.list : [], h = QT.d ? QT.d.hari : '';
  return {hantar: l.filter(q => q.fu === 'HANTAR').sort((a, b) => a.tarikh.localeCompare(b.tarikh)), fu: l.filter(q => qtTunggu(q) && q.fu && q.bila <= h).sort((a, b) => a.bila.localeCompare(b.bila)),
    tunggu: l.filter(q => qtTunggu(q) && !(q.fu && q.bila <= h)).sort((a, b) => a.tamat.localeCompare(b.tamat)), siap: l.filter(q => !qtTunggu(q) && q.fu !== 'HANTAR')};
};
async function qtMuat(segar) {
  if (!qtAda()) return;
  if (segar) { LAJU.versi.quotation = (LAJU.versi.quotation || 0) + 1; LAJU.buang('quotation'); }
  try { QT.d = await psApi('quotation', 'getCS', []); QT.ralat = ''; } catch (e) { QT.ralat = String(e.message || e); }
  qtTampal(); if (S && (page === 'quote' || page === 'dashboard') && !$('modalroot').innerHTML) render();
}
/** Yang dah ditekan tapi belum sampai server. */
function qtTampal() { if (QT.d) GILIR.baca().filter(o => o.m === 'quotation' && o.a === 'tandaWa').forEach(o => { const q = QT.d.list.find(x => x.no === o.g[0]); if (q && q.fu === o.g[1]) qtDah(q); }); }
function qtDah(q) { q.status = 'Menunggu jawapan'; q.fu = ''; q.hantar = q.hantar || S.today; q.oleh = q.oleh || S.me.name; }
const qtRM = n => RM(Math.round(Number(n || 0)));
function qtKad(q, k) {
  const tg = {hantar: ['Baru', 'go'], fu: [q.fu.replace('FU', 'Hari ke-'), 'ye'], tunggu: ['Tunggu jawapan', 'bl']}[k] || [q.status, q.status === 'Setuju' || q.status === 'Sebahagian' ? 'gr' : 're'], lewat = k === 'fu' ? days(q.bila) : 0;
  const kirim = k === 'hantar' || k === 'fu';
  return '<section class="qt-k"><div class="qt-h"><div><b>' + esc(q.pesakit) + '</b><span>' + qtRM(q.ok) + ' · ' + q.appts + ' temujanji · ' + esc(q.dr) + '</span></div><i class="' + tg[1] + '">' + esc(tg[0]) + '</i></div>' +
    '<div class="qt-m"><span>' + esc(q.no) + '</span>' + (q.hantar ? '<span>Dihantar ' + fmt(q.hantar) + (q.oleh ? ' oleh ' + esc(q.oleh) : '') + '</span>' : '') + (lewat > 0 ? '<span class="lt">Lewat ' + lewat + ' hari</span>' : '') +
    (k === 'tunggu' && q.fu ? '<span>Follow up ' + fmt(q.bila) + '</span>' : '') + (k !== 'siap' && q.tamat ? '<span>Sah hingga ' + fmt(q.tamat) + '</span>' : '') + (k === 'siap' && q.lawatan1 ? '<span>Temujanji 1: ' + fmt(q.lawatan1) + '</span>' : '') + (k === 'siap' && q.sebab ? '<span>' + esc(q.sebab) + '</span>' : '') + '</div>' +
    (k === 'siap' && !q.pdf ? '' : '<div class="qt-g">' + (q.pdf ? '<a class="qt-b" href="' + esc(q.pdf) + '" target="_blank" rel="noopener">PDF</a>' : '') +
      (kirim ? (q.wa ? '<a class="qt-b qt-w" href="' + esc(q.wa) + '" target="_blank" rel="noopener" data-qw="' + esc(q.no) + '">WhatsApp</a>' : '<button class="qt-b qt-w" data-qp="' + esc(q.no) + '">WhatsApp</button>') : '') +
      (k === 'hantar' ? '<button class="qt-b" data-qd="' + esc(q.no) + '">Dah hantar</button>' : k !== 'siap' ? '<button class="qt-b bk" data-qj="' + esc(q.no) + '">Pesakit jawab</button>' : '') + '</div>') + '</section>';
}
function qtLukis() {
  const K = qtKum(), T = [['hantar', 'Perlu hantar'], ['fu', 'Follow up'], ['tunggu', 'Tunggu'], ['siap', 'Selesai']];
  if (!QT.tab) QT.tab = QT.d ? (T.find(t => K[t[0]].length) || T[0])[0] : '';
  const t = QT.tab || 'hantar', l = K[t], kosong = {hantar: 'Tiada quotation baru dari Dr.', fu: 'Tiada follow up hari ni.', tunggu: 'Tiada yang sedang ditunggu.', siap: 'Belum ada yang selesai.'}[t];
  $('main').innerHTML = header('Quotation', 'Dr buat sebut harga, CS hantar kepada pesakit dan rekod jawapan.') + '<div class="qt">' + (!qtAda() ? '<div class="empty">Log keluar dan login semula sekali untuk buka Quotation.' + (psSebabLogin('quotation') ? '<br><span style="color:#b42318">Sebab: ' + String(psSebabLogin('quotation')).replace(/[<>&]/g, '') + '</span>' : '') + '</div>' :
    '<div class="qt-s">' + T.map(x => '<button data-qt="' + x[0] + '" aria-pressed="' + (t === x[0]) + '"><b>' + (QT.d ? K[x[0]].length : '…') + '</b><span>' + x[1] + '</span></button>').join('') + '</div>' +
    (QT.ralat && !QT.d ? '<div class="empty">' + esc(QT.ralat) + '</div>' : !QT.d ? '<div class="empty">Memuatkan…</div>' : l.length ? '<div class="qt-l">' + l.map(q => qtKad(q, t)).join('') + '</div>' : '<div class="empty">' + kosong + '</div>')) + '</div>';
  const on = (s, f) => document.querySelectorAll('#main ' + s).forEach(b => b.onclick = () => f(b)), cari = no => QT.d.list.find(q => q.no === no);
  on('[data-qt]', b => { QT.tab = b.dataset.qt; qtLukis(); }); on('[data-qw]', b => setTimeout(() => qtTanda(cari(b.dataset.qw)), 0)); on('[data-qd]', b => qtTanda(cari(b.dataset.qd))); on('[data-qj]', b => qtJawab(cari(b.dataset.qj)));
  on('[data-qp]', async b => { const q = cari(b.dataset.qp), w = window.open('', '_blank'); try { const r = await psApi('quotation', 'waPrepare', [q.no, q.fu]); if (w) w.location = r.url; else location.href = r.url; qtTanda(q); } catch (e) { if (w) w.close(); toast(String(e.message || e)); } });
}
function qtTanda(q) {
  const asal = Object.assign({}, q), id = GILIR.tambah('quotation', 'tandaWa', [q.no, q.fu], 5000); qtDah(q); qtLukis();
  csToast(asal.pesakit + ': ditanda dah hantar', () => { if (GILIR.buang(id)) { Object.assign(q, asal); qtLukis(); } else toast('Dah sampai server, tak boleh undo'); });
}
/** Jawapan pesakit: 3 pilihan sahaja. Setuju / Sebahagian perlu tarikh temujanji pertama yang dah diset di Kumodent. */
function qtJawab(q) {
  let p = '', sb = '';
  const P = [['Setuju', 'Setuju', 'Semua rawatan', 'green'], ['Sebahagian', 'Sebahagian', 'Sebahagian rawatan dulu', 'yellow'], ['Tak teruskan', 'Tak teruskan', 'Tak jadi buat', 'red']];
  modal('<h2>' + esc(q.pesakit) + '</h2><p class="muted">' + esc(q.no) + ' · ' + qtRM(q.ok) + '</p><div class="grpbtns">' + P.map(x => '<button type="button" class="grp g-' + x[3] + '" data-qa="' + x[0] + '">' + x[1] + '<span>' + x[2] + '</span></button>').join('') + '</div><div id="qax"></div>',
    [{text: 'Batal', fn: closeModal}, {text: 'Simpan', primary: true, fn: async () => {
      if (!p) return toast('Pilih satu dulu'); const n = $('qan').value.trim(), t = $('qat') ? $('qat').value : '';
      if (p === 'Tak teruskan' && !sb) return toast('Pilih sebab'); if (p !== 'Tak teruskan' && !t) return toast('Isi tarikh temujanji pertama'); if (p !== 'Tak teruskan' && !$('qak').checked) return toast('Set di Kumodent dulu, baru tick'); if (p === 'Sebahagian' && !n) return toast('Tulis rawatan mana yang dia setuju');
      document.body.classList.add('busy');
      try { await psApi('quotation', 'setStatus', [q.no, p, sb, n, t]); q.status = p; q.sebab = sb; q.lawatan1 = t; q.fu = ''; closeModal(); qtLukis(); toast('Disimpan'); qtMuat(true); } catch (e) { toast(String(e.message || e)); } finally { document.body.classList.remove('busy'); }
    }}]);
  document.querySelectorAll('[data-qa]').forEach(b => b.onclick = () => {
    p = b.dataset.qa; sb = ''; document.querySelectorAll('[data-qa]').forEach(o => o.classList.toggle('on', o === b));
    $('qax').innerHTML = (p === 'Tak teruskan' ? '<div class="field"><label>Sebab</label><select id="qas"><option value="">Pilih</option>' + QT.d.sebab.map(x => '<option>' + esc(x) + '</option>').join('') + '</select></div>' : '<div class="field"><label>Tarikh temujanji pertama</label><input type="date" id="qat" min="' + S.today + '"></div><label class="tog"><input type="checkbox" id="qak"> Appointment dah diset di Kumodent</label>') +
      '<div class="field"><label>Nota' + (p === 'Sebahagian' ? ': rawatan yang dia setuju' : ' (pilihan)') + '</label><input id="qan" maxlength="200"></div>';
    if ($('qas')) $('qas').onchange = e => { sb = e.target.value; };
  });
}
renderDashboard = (d0 => function () {
  if (page === 'quote') { qtLukis(); setTimeout(PS.banner, 0); return; }
  d0(); const n = qtKum().hantar.length, f = qtKum().fu.length, a = document.querySelector('#main .cp-s, #main .winswitch');   // peringatan dalam Daily Dashboard
  if (a && (n || f)) { a.insertAdjacentHTML('afterend', '<button class="qt-d">' + (n ? n + ' quotation perlu dihantar' : '') + (n && f ? ' · ' : '') + (f ? f + ' perlu follow up' : '') + '<u>Buka</u></button>'); document.querySelector('.qt-d').onclick = () => { QT.tab = n ? 'hantar' : 'fu'; page = 'quote'; render(); }; }
})(renderDashboard);
GILIR.siap = (s0 => (o, d) => { if (o.m === 'quotation') { qtMuat(true); PS.semak(true); } else s0(o, d); })(GILIR.siap);
GILIR.gagal = (g0 => (o, m) => { if (o.m === 'quotation') { toast('Tak dapat disimpan: ' + m); qtMuat(true); } else g0(o, m); })(GILIR.gagal);
LAJU.segar = (l0 => (m, a, d) => { if (m === 'quotation') { QT.d = d; qtTampal(); if (S) render(); } else l0(m, a, d); })(LAJU.segar);
PS.onNoti = (o0 => n => { if (o0) o0(n); if (n.quote !== undefined && QT.d && n.quote !== qtKum().hantar.length && !GILIR.baca().some(o => o.m === 'quotation')) qtMuat(true); })(PS.onNoti);
qtMuat();
